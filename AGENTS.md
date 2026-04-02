# AGENTS.md

## Cursor Cloud specific instructions

### Overview

Uni-Page-Builder is a TypeScript monorepo (npm workspaces) with two library packages:

| Package | Path | Purpose |
|---|---|---|
| `@uni-page-builder/core` | `packages/core` | Document schema, validation (Zod), component registry, command reducer, undo/redo history |
| `@uni-page-builder/renderer-react` | `packages/renderer-react` | React renderer for the JSON document tree |

This is a **library-only** codebase — no server, no database, no Docker.

### Key commands

All commands are defined in the root `package.json`:

- `npm install` — install all workspace dependencies
- `npm run build` — build core first, then renderer-react (sequential `tsc`)
- `npm run typecheck` — typecheck both packages (builds core first so renderer-react can resolve its dependency)
- `npm run clean` — remove `dist/` in all packages

### Non-obvious caveats

- **Build order matters**: `renderer-react` depends on `core`'s compiled output. The root `build` and `typecheck` scripts handle this by running core first. If you only build one package, build core before renderer-react.
- **ESM + Bundler moduleResolution**: The compiled `.js` files use extensionless imports (e.g., `"./schema/types"` not `"./schema/types.js"`). Running compiled output directly with `node` will fail with `ERR_MODULE_NOT_FOUND`. Use `npx tsx` to execute `.ts`/`.mjs` files that import from these packages.
- **No test framework yet**: There are no automated tests or test runner configured. Verification is done via `npm run typecheck` and `npm run build`.
- **No lint/format tooling configured**: No ESLint/Prettier is set up in this repo.
- **Demo app**: `packages/demo` is a Vite + React app that renders the page builder in the browser. Run `npm run -w @uni-page-builder/demo dev` from the repo root (or `npx vite` from `packages/demo/`). It starts on port 5173. Build core + renderer first (`npm run build`) before running the demo.
