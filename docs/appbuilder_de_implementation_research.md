# AppBuilder-style platform research (analysis-first)

## 1) Objective

Build a web app builder similar to `my.appbuilder.de`, using Lyte framework for runtime apps, and support sample/demo apps (similar to SAP UI5 demo apps).

This document covers:
- What can be inferred from public App Builder material.
- How such platforms typically store data.
- How SAP UI5 demo-app style publishing works.
- A practical architecture and implementation plan for this repo.

---

## 2) What was actually verifiable

### Direct access status
- `https://my.appbuilder.de` was not directly inspectable from this environment (server error).
- `https://lyte.csez.zohocorpin.com/` timed out in this environment.

### Publicly available evidence used
- App Builder public docs/blog (`appbuilder.dev`) describe:
  - Visual drag-drop editor
  - A unified "Common App Model"
  - Code generation for Angular/React/Web Components/Blazor
  - One-click export/deploy
  - Sample apps/templates and app download/restore
- SAP UI5 docs describe:
  - `manifest.json`-driven dependencies
  - async loading
  - `Component-preload.js` bundling
  - model preload for OData

Important: storage internals for `my.appbuilder.de` are not public; storage design below is a technically grounded inferred model, not a reverse-engineered internal schema.

---

## 3) Inferred implementation model of AppBuilder-like systems

Most modern no-code/low-code builders follow a split architecture:

1. **Design-time editor**
   - Drag-drop canvas, property panel, data binding panel, action flow editor.
2. **Canonical app model**
   - JSON graph representing pages, components, layout, props, bindings, actions, data sources, theme tokens.
3. **Runtime renderer**
   - Reads the model and renders executable app UI.
4. **Code generator (optional but common)**
   - Converts canonical model to framework-specific source code.
5. **Deployment/export service**
   - Publishes runtime artifact or exports source repo/zip.

This aligns strongly with what App Builder publicly calls a "Common App Model".

---

## 4) How data is typically stored

## 4.1 Primary entities

- `tenant`
- `user`
- `workspace`
- `application`
- `application_version` (immutable snapshot)
- `page`
- `builder_document` (JSON model, versioned)
- `component_library` (catalog metadata + versioning)
- `datasource` (connector config + schema cache)
- `action_flow` (trigger/condition/effect graph)
- `asset` (images/files/icons)
- `deployment` (env + artifact refs + status)

## 4.2 Storage pattern

Use hybrid storage:

- **Relational DB** for metadata/indexing:
  - app id, tenant id, owner, status, timestamps, version pointers, permissions.
- **JSON document storage** (in DB JSONB or object storage):
  - full `builder_document` per version (immutable snapshots).
- **Object storage** for binaries:
  - uploaded assets, generated bundles, downloadable zip exports.
- **Search index** (optional):
  - global search across apps/components/actions.

## 4.3 Versioning strategy

Recommended:

- Save **immutable snapshots** for publish/checkpoints.
- Save **incremental ops** for autosave and collaboration replay.
- Keep pointer tables:
  - `draft_version_id`
  - `published_version_id`
  - `last_preview_version_id`

This gives safe rollback + efficient collaboration.

## 4.4 Collaboration & audit

- Operation log (append-only): `insert/move/update/remove` commands with user/time.
- Audit trail per app (who changed what, when).
- Optional CRDT/OT if true multi-user simultaneous editing is required.

---

## 5) How SAP UI5 demo-app approach works (and how to reuse the idea)

SAP UI5 demo apps are effectively a **catalog of sample applications** with clear manifest/module structure. Key ideas to borrow:

1. **Declarative app descriptor** (`manifest.json` style)
   - dependencies, routing, models, i18n, app metadata.
2. **Async module loading**
   - faster startup and parallel resource fetch.
3. **Preload bundling**
   - bundle modules into fewer requests (like `Component-preload.js`).
4. **Model preload for remote data**
   - fetch metadata/data in parallel to UI boot.
5. **Catalog-first onboarding**
   - users start from sample apps and customize.

For your builder, the equivalent is:
- Keep a `sample_app_catalog` table.
- Store each sample as an immutable `builder_document` + preview media + tags.
- On "Use sample", clone model into user workspace as a new app draft.

---

## 6) Current repo fit: what you already have

Your repository already has the core for a canonical model engine:

- `BuilderDocument` schema with nodes/styles/tokens/actions/dataSources
- reducer + command model (`INSERT_NODE`, `MOVE_NODE`, `UPDATE_NODE_PROPS`, `DELETE_NODE`)
- undo/redo history manager
- component registry with type+version and prop validation/migration
- JSON renderer adapter (currently React)

This is a strong foundation for an AppBuilder-like platform.

---

## 7) Gaps to close for full AppBuilder-style product

## 7.1 Schema maturity

Currently `actions` and `dataSources` are `unknown[]`.  
Need typed schema:

- `DataSourceDefinition`
  - id, type (REST/GraphQL/OData/SQL proxy), auth mode, base URL, endpoints, schema cache.
- `ActionDefinition`
  - trigger (`onClick`, `onLoad`, route change, timer)
  - steps (setState, callApi, navigate, showToast, condition, loop)
  - error branch handling.

## 7.2 Design-time services

- Layout engine (flex/grid/absolute constraints)
- Property panel generation from component metadata
- Binding expression editor
- Action flow editor
- Theme/token editor

## 7.3 Runtime targets

You currently have React renderer.  
To support Lyte runtime, add `renderer-lyte` package:

- map canonical nodes -> Lyte components
- map data bindings -> Lyte data layer
- map navigation -> Lyte router

## 7.4 Persistence & publish pipeline

- Autosave drafts
- immutable publish snapshots
- preview build
- production publish artifact
- rollback

## 7.5 Multi-tenancy & enterprise

- tenant-level component policies
- role-based access (viewer/editor/admin/publisher)
- secret manager integration for datasource credentials
- audit and compliance logs

---

## 8) Recommended target architecture for your Lyte-based builder

## 8.1 Services

1. **Builder API**
   - CRUD apps/pages/documents, save ops, versioning.
2. **Model Validation Service**
   - schema validation + component compatibility checks.
3. **Preview Runtime Service**
   - serves draft app preview using runtime renderer.
4. **Codegen Service (optional phase-2)**
   - exports Lyte project scaffold + generated files.
5. **Asset Service**
   - upload/sign/CDN for media.
6. **Connector Service**
   - secure proxy for external APIs; credential vault integration.

## 8.2 Data model approach

- `application` table (metadata)
- `application_versions` table (snapshot pointer + hash)
- `application_ops` table (command log for autosave)
- `documents` JSONB (canonical model by version)
- `assets` table + object storage key
- `datasource_definitions` table (with encrypted secret refs)

## 8.3 Runtime flow

1. User edits in canvas -> command emitted.
2. Command applies in client reducer (optimistic UI).
3. Command batch sent to backend operation log.
4. Periodic server compaction -> immutable snapshot version.
5. Preview endpoint serves latest draft snapshot.
6. Publish freezes version and promotes to runtime environment.

---

## 9) Concrete build plan (analysis mode)

## Phase A: strengthen core model (this repo)
- Type `actions` and `dataSources`.
- Add model migration layer (`schemaVersion` upgrades).
- Add document hash + integrity checks.

## Phase B: persistence & backend API
- Implement app/version/op storage.
- Draft autosave + conflict handling.
- Publish snapshot and rollback endpoints.

## Phase C: Lyte runtime
- Add `renderer-lyte`.
- Build component adapter layer (core schema -> Lyte UI components).
- Build binding runtime for expressions + datasource outputs.

## Phase D: sample app ecosystem (SAP UI5-style onboarding)
- sample catalog APIs
- clone sample into workspace
- preview thumbnails + tags + difficulty levels

## Phase E: generator/export
- export Lyte project zip/repo
- optional one-click deploy integration

---

## 10) Suggested MVP scope (to deliver quickly but solid)

MVP should include:
- single-user editor
- page/node CRUD
- typed datasource config for REST
- basic action flow (`onClick -> call API -> set component props`)
- Lyte preview runtime
- save/publish versions
- sample app cloning

Do not include in MVP:
- real-time multi-user collaboration
- complex workflow/orchestration engine
- broad multi-framework codegen (focus Lyte first)

---

## 11) Practical next steps for your repository

1. Extend `packages/core/src/schema/types.ts`:
   - add strong `ActionDefinition` and `DataSourceDefinition`.
2. Extend validation zod schema accordingly.
3. Add a persistence package (`packages/storage`):
   - interfaces first, then DB adapter.
4. Add `packages/renderer-lyte`:
   - start with small component set (container/text/button/input/table).
5. Add `sample catalog` JSON and clone utility.
6. Add contract tests:
   - schema validation
   - command replay determinism
   - draft->publish snapshot reproducibility.

---

## 12) Risks and mitigations

- **Risk:** model drift between editor and runtime  
  **Mitigation:** canonical schema + strict contract tests + version migrations.

- **Risk:** insecure datasource credential handling  
  **Mitigation:** never store plain secrets in document JSON; store secret references only.

- **Risk:** performance degradation for large pages  
  **Mitigation:** command batching, virtualized canvas, lazy node rendering, snapshot compaction.

- **Risk:** Lyte-specific integration unknowns  
  **Mitigation:** build thin adapter and validate early with 3 reference sample apps.

---

## 13) Bottom line

You can build an `appbuilder.de`-like platform on top of this repo.  
You already have the right "core model + command + renderer" direction; the main missing pieces are typed data/action schemas, persistence/versioning services, and a Lyte runtime adapter plus sample-app catalog.
