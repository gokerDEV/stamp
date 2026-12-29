// @ts-expect-error bun:test runtime module
import { describe, expect, test } from "bun:test";
import { handleMcpRequest } from "../mcp/server";

describe("@goker/stamp-mcp", () => {
  test("validates stamp configuration bounds and SVG presence", async () => {
    const okRes = await handleMcpRequest({
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: {
        name: "validate_stamp_config",
        arguments: {
          configuration: { type: "stamp", width: 50, height: 50, reliefHeight: 2.2 },
          svg: '<svg viewBox="0 0 100 100"><rect width="80" height="80"/></svg>',
        },
      },
    });
    const okPayload = JSON.parse((okRes?.result as { content: Array<{ text: string }> }).content[0].text);
    expect(okPayload.ok).toBe(true);

    const badRes = await handleMcpRequest({
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: {
        name: "validate_stamp_config",
        arguments: { configuration: { width: 500, reliefHeight: 0.1 }, svg: "not-svg" },
      },
    });
    const badPayload = JSON.parse((badRes?.result as { content: Array<{ text: string }> }).content[0].text);
    expect(badPayload.ok).toBe(false);
    expect(badPayload.issues.length).toBeGreaterThanOrEqual(3);
  });

  test("returns printable 3D specification resource", async () => {
    const res = await handleMcpRequest({
      jsonrpc: "2.0",
      id: 3,
      method: "resources/read",
      params: { uri: "stamp://spec" },
    });
    const text = (res?.result as { contents: Array<{ text: string }> }).contents[0].text;
    expect(text).toContain("Manifold 3D");
  });
});
