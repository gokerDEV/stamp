#!/usr/bin/env bun
/**
 * Zero-dependency MCP Server for Stamp (3D Printable Stamp & Mold Generator).
 * Supports both stdio transport and reusable JSON-RPC handling via `handleMcpRequest`.
 */

import {
  DEFAULT_STAMP_CONFIG,
  STAMP_MCP_SPEC,
  generateStampStlFromPolygons,
  validateStampConfiguration,
  type PolygonContours,
  type StampConfiguration,
} from "../src/core";

export interface JsonRpcRequest {
  jsonrpc: "2.0";
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

export interface JsonRpcResponse {
  jsonrpc: "2.0";
  id: string | number | null;
  result?: unknown;
  error?: { code: number; message: string; data?: unknown };
}

export const MCP_SERVER_INFO = {
  name: "@goker/stamp-mcp",
  version: "1.0.0",
} as const;

export const MCP_TOOLS = [
  {
    name: "get_stamp_spec",
    description:
      "Return 3D-printable stamp/mold tolerances, configuration schema, and default millimeter dimensions.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "validate_stamp_config",
    description:
      "Validate stamp/mold millimeter configuration and optional SVG artwork before running Manifold 3D CSG.",
    inputSchema: {
      type: "object",
      properties: {
        configuration: { type: "object", description: "Partial StampConfiguration in millimeters." },
        svg: { type: "string", description: "Optional SVG string to inspect for root/viewBox sanity." },
      },
    },
  },
  {
    name: "generate_stamp_stl",
    description:
      "Generate a watertight 3D-printable binary STL stamp or mold from 2D polygon contours using Manifold 3D.",
    inputSchema: {
      type: "object",
      required: ["polygons", "svgBounds"],
      properties: {
        polygons: {
          type: "array",
          description: "Array of shapes -> contours -> [x, y] points.",
        },
        svgBounds: {
          type: "object",
          required: ["width", "height", "minX", "minY"],
          properties: {
            width: { type: "number" },
            height: { type: "number" },
            minX: { type: "number" },
            minY: { type: "number" },
          },
        },
        configuration: { type: "object", description: "Optional StampConfiguration overrides." },
      },
    },
  },
] as const;

export const MCP_RESOURCES = [
  {
    uri: "stamp://spec",
    name: "Stamp 3D Printability Specification",
    description: "Dimensions, wall thickness tolerances, and Manifold 3D stamp/mold guide.",
    mimeType: "text/markdown",
  },
] as const;

export async function handleMcpRequest(req: JsonRpcRequest): Promise<JsonRpcResponse | null> {
  const id = req.id ?? null;

  if (req.method === "notifications/initialized") return null;

  if (req.method === "initialize") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2024-11-05",
        serverInfo: MCP_SERVER_INFO,
        capabilities: { tools: {}, resources: {} },
      },
    };
  }

  if (req.method === "ping") return { jsonrpc: "2.0", id, result: {} };

  if (req.method === "resources/list") {
    return { jsonrpc: "2.0", id, result: { resources: MCP_RESOURCES } };
  }

  if (req.method === "resources/read") {
    const uri = String(req.params?.uri ?? "");
    if (uri === "stamp://spec") {
      return {
        jsonrpc: "2.0",
        id,
        result: { contents: [{ uri, mimeType: "text/markdown", text: STAMP_MCP_SPEC }] },
      };
    }
    return { jsonrpc: "2.0", id, error: { code: -32602, message: `Unknown resource URI: ${uri}` } };
  }

  if (req.method === "tools/list") {
    return { jsonrpc: "2.0", id, result: { tools: MCP_TOOLS } };
  }

  if (req.method === "tools/call") {
    const name = String(req.params?.name ?? "");
    const args = (req.params?.arguments ?? {}) as Record<string, unknown>;

    if (name === "get_stamp_spec") {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          content: [
            {
              type: "text",
              text: `${STAMP_MCP_SPEC}\nDefault configuration:\n${JSON.stringify(DEFAULT_STAMP_CONFIG, null, 2)}`,
            },
          ],
        },
      };
    }

    if (name === "validate_stamp_config") {
      const cfg = (args.configuration ?? {}) as Partial<StampConfiguration>;
      const svg = typeof args.svg === "string" ? args.svg : undefined;
      const check = validateStampConfiguration(cfg, svg);
      return {
        jsonrpc: "2.0",
        id,
        result: {
          isError: !check.ok,
          content: [{ type: "text", text: JSON.stringify(check, null, 2) }],
        },
      };
    }

    if (name === "generate_stamp_stl") {
      const polygons = (args.polygons ?? []) as readonly PolygonContours[];
      const svgBounds = args.svgBounds as { width: number; height: number; minX: number; minY: number };
      const cfg = (args.configuration ?? {}) as Partial<StampConfiguration>;
      const check = validateStampConfiguration(cfg);
      if (!check.ok) {
        return {
          jsonrpc: "2.0",
          id,
          result: { isError: true, content: [{ type: "text", text: JSON.stringify(check, null, 2) }] },
        };
      }
      const generated = await generateStampStlFromPolygons(polygons, svgBounds, check.normalized);
      const stlBase64 = generated.stl ? Buffer.from(generated.stl).toString("base64") : null;
      return {
        jsonrpc: "2.0",
        id,
        result: {
          isError: !generated.ok,
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  ok: generated.ok,
                  byteLength: generated.byteLength,
                  validationIssues: generated.validationIssues,
                  stlBase64,
                },
                null,
                2,
              ),
            },
          ],
        },
      };
    }

    return { jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown tool: ${name}` } };
  }

  return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${req.method}` } };
}

const isDirectEntry =
  typeof process !== "undefined" &&
  typeof process.argv[1] === "string" &&
  import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/"));

if (isDirectEntry) {
  let buffer = "";
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", async (chunk: string) => {
    buffer += chunk;
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      try {
        const req = JSON.parse(trimmed) as JsonRpcRequest;
        const res = await handleMcpRequest(req);
        if (res) process.stdout.write(`${JSON.stringify(res)}\n`);
      } catch (err) {
        const errRes: JsonRpcResponse = {
          jsonrpc: "2.0",
          id: null,
          error: { code: -32700, message: err instanceof Error ? err.message : "Parse error" },
        };
        process.stdout.write(`${JSON.stringify(errRes)}\n`);
      }
    }
  });
}
