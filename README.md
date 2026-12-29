<a href="https://goker.dev">
  <img align="right" src="https://raw.githubusercontent.com/gokerDEV/stamp/main/assets/logo-animation.svg" width="44" alt="goker" />
</a>

[![License: MIT](https://img.shields.io/badge/license-MIT-111113.svg)](./LICENSE)
[![3D Engine: Manifold 3D](https://img.shields.io/badge/engine-Manifold%203D-111113.svg)](#)
[![MCP Ready](https://img.shields.io/badge/MCP-stdio%20%2B%20HTTP-111113.svg)](#mcp-server)

# stamp

Browser-based **3D printable stamp & mold generator** powered by **Potrace**, **Manifold 3D**, and **React Three Fiber** — structured with an isolated geometry engine, an **MCP server** for AI-assisted 3D generation, and an embeddable studio module for **[goker.art](https://goker.art)**.

---

## Isolated Architecture (3 Reusable Surfaces)

| Entrypoint | Purpose | Runtime |
| :--- | :--- | :--- |
| `@goker/stamp/core` (`src/core/index.ts`) | Manifold 3D CSG solids, validation & binary STL export pipeline | Browser Worker / Bun / Node |
| `@goker/stamp/mcp` (`mcp/server.ts`) | JSON-RPC 2.0 MCP server (`stdio` + `handleMcpRequest`) | Bun / Next.js API |
| `@goker/stamp/embed` (`src/embed/index.ts`) | Embeddable React Three Fiber studio & quota host contract for `goker.art` | React 19 / Next.js 16 |

---

## MCP Server

```bash
bun run mcp
```

Exposed MCP capabilities:
- **Resource:** `stamp://spec` — millimeter tolerances, relief depth, and printability rules
- **Tool:** `get_stamp_spec` — returns default `StampConfiguration` and design guidelines
- **Tool:** `validate_stamp_config({ configuration, svg? })` — verifies printable dimensions & SVG viewBox sanity
- **Tool:** `generate_stamp_stl({ polygons, svgBounds, configuration? })` — generates watertight binary STL via Manifold 3D

---

## Features

- Raster image tracing (Potrace) or direct SVG upload
- Stamp mode (raised mirrored relief) & Mold mode (recessed cavity)
- Live WebGL 3D preview via React Three Fiber + Three.js
- Off-main-thread geometry generation in Web Workers (`src/workers/geometry.worker.ts`)
- Watertight manifold validation & binary `.stl` download

## Development

```bash
bun install
bun dev            # http://localhost:3000
bun run test       # MCP & config validation tests
bun run typecheck
bun run build
```

---

If you love free and open source software, [support me on GitHub](https://github.com/sponsors/gokerDEV).

---
<p>
  <a href="https://goker.dev">
    <img src="https://raw.githubusercontent.com/gokerDEV/stamp/main/assets/logo.svg" height="28" alt="goker" align="right" />
  </a>
</p>
