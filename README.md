<a href="https://goker.dev">
  <img align="right" src="https://raw.githubusercontent.com/gokerDEV/stamp/main/assets/logo-animation.svg" width="44" alt="goker" />
</a>

[![License: MIT](https://img.shields.io/badge/license-MIT-111113.svg)](./LICENSE)
[![Engine: Manifold 3D](https://img.shields.io/badge/engine-Manifold%203D-111113.svg)](#package-surfaces)
[![AI Entry: llms.txt](https://img.shields.io/badge/AI-llms.txt-111113.svg)](./llms.txt)
[![MCP Ready](https://img.shields.io/badge/MCP-stdio%20%2B%20HTTP-111113.svg)](#mcp-server)

# stamp

Headless **Manifold 3D** printable stamp & mold geometry engine, **MCP server**, and reusable **React / shadcn / Tailwind + Three.js** studio components.

> **Looking for the live hosted studio?** Use it directly at **[goker.art/stamp](https://goker.art/stamp)**.
> This repository intentionally ships **no standalone web app runner** — it is a clean, isolated geometry library, MCP server, and embeddable component package for host applications.

---

## Package Surfaces

| Entrypoint | Purpose | Runtime |
| :--- | :--- | :--- |
| `@goker/stamp/core` (`src/core/index.ts`) | Headless Manifold 3D CSG solids, printability validator & binary STL export | Browser Worker / Bun / Node |
| `@goker/stamp/mcp` (`mcp/server.ts`) | JSON-RPC 2.0 MCP server (`stdio` + `handleMcpRequest`) | Bun / Next.js API |
| `@goker/stamp/embed` (`src/embed/index.ts`) | Reusable React Three Fiber + shadcn/Tailwind `<StampEditor />` + host quota contract | React 19 / Tailwind 4 |

- Compact AI entry point & 3D printability spec: [`llms.txt`](./llms.txt)
- Static printable handle asset: [`assets/stamp-handle.stl`](./assets/stamp-handle.stl)

---

## MCP Server

```bash
bun run mcp
```

- **Resource:** `stamp://spec`
- **Tools:** `get_stamp_spec`, `validate_stamp_config`, `generate_stamp_stl`

## Embedding in a React / shadcn / Tailwind App

```tsx
import { StampEditor } from "@goker/stamp/embed";

export function StampPage() {
  return <StampEditor />;
}
```

## Verification

```bash
bun install
bun run verify   # Typecheck + MCP & printability validation tests
```

---

If you love free and open source software, [support me on GitHub](https://github.com/sponsors/gokerDEV).

---
<p>
  <a href="https://goker.dev">
    <img src="https://raw.githubusercontent.com/gokerDEV/stamp/main/assets/logo.svg" height="28" alt="goker" align="right" />
  </a>
</p>
