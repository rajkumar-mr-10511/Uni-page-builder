# Uni-page-builder

Production-oriented foundation for a scalable page/app builder.

## Implemented in this iteration

- Monorepo workspace with two packages:
  - `@uni-page-builder/core`
  - `@uni-page-builder/renderer-react`
- JSON page schema (`BuilderDocument`) with normalized node graph
- Runtime schema validation (`zod`)
- Component registry (`type@version` with per-component prop validation)
- Command + reducer layer:
  - `INSERT_NODE`
  - `MOVE_NODE`
  - `PATCH_NODE_PROPS`
  - `REMOVE_NODE`
- Undo/redo history manager with inverse commands
- React JSON renderer that renders page trees from schema + registry

## Structure

```text
packages/
  core/
    src/
      commands/
      history/
      registry/
      schema/
      utils/
  renderer-react/
    src/
```

## Install

```bash
npm install
```

## Verify

```bash
npm run typecheck
npm run build
```

## Example usage

```ts
import { z } from "zod";
import {
  ComponentRegistry,
  createEmptyDocument,
  createHistoryManager,
  type ComponentDefinition,
} from "@uni-page-builder/core";

const registry = new ComponentRegistry();

type SectionProps = { maxWidth: number };

registry.register<SectionProps>({
  type: "Layout.Section",
  version: "1.0.0",
  displayName: "Section",
  category: "Layout",
  canHaveChildren: true,
  slots: ["children"],
  defaultProps: { maxWidth: 1200 },
  propsSchema: z.object({ maxWidth: z.number().default(1200) }),
  render: ({ props }) => props,
} satisfies ComponentDefinition<SectionProps>);

const doc = createEmptyDocument();
const history = createHistoryManager(doc);

history.execute({
  type: "INSERT_NODE",
  payload: {
    parentId: doc.page.rootNodeId,
    node: {
      id: "n_section_1",
      type: "Layout.Section",
      version: "1.0.0",
      props: { maxWidth: 960 },
      slots: { children: [] },
    },
  },
});
```