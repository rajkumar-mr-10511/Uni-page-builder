import { generateNodeId } from "../utils/id";
import type { BuilderCommand, CommandResult } from "./types";
import type { BuilderDocument, BuilderNode, BuilderSlotName } from "../schema/types";

function cloneNode(node: BuilderNode): BuilderNode {
  return {
    ...node,
    props: { ...node.props },
    slots: Object.fromEntries(Object.entries(node.slots).map(([k, v]) => [k, [...v]])),
    bindings: node.bindings ? { ...node.bindings } : {},
    meta: node.meta ? { ...node.meta } : undefined,
  };
}

function cloneDocument(doc: BuilderDocument): BuilderDocument {
  return {
    ...doc,
    nodes: Object.fromEntries(Object.entries(doc.nodes).map(([id, node]) => [id, cloneNode(node)])),
    styles: doc.styles ? JSON.parse(JSON.stringify(doc.styles)) : {},
    tokens: doc.tokens ? { ...doc.tokens } : {},
  };
}

function ensureNode(doc: BuilderDocument, nodeId: string): BuilderNode {
  const node = doc.nodes[nodeId];
  if (!node) {
    throw new Error(`Node not found: ${nodeId}`);
  }
  return node;
}

function insertAt(list: string[], index: number | undefined, value: string): string[] {
  const safe = Math.max(0, Math.min(index ?? list.length, list.length));
  return [...list.slice(0, safe), value, ...list.slice(safe)];
}

function removeFromSlots(doc: BuilderDocument, nodeId: string): {
  parentId: string;
  slotName: BuilderSlotName;
  index: number;
} | null {
  for (const [parentId, node] of Object.entries(doc.nodes)) {
    for (const [slotName, children] of Object.entries(node.slots)) {
      const index = children.indexOf(nodeId);
      if (index >= 0) {
        node.slots[slotName] = children.filter((id) => id !== nodeId);
        return { parentId, slotName, index };
      }
    }
  }
  return null;
}

function collectDescendantIds(doc: BuilderDocument, nodeId: string, out: Set<string>): void {
  if (out.has(nodeId)) return;
  out.add(nodeId);
  const node = doc.nodes[nodeId];
  if (!node) return;
  Object.values(node.slots).forEach((children) => {
    children.forEach((childId) => collectDescendantIds(doc, childId, out));
  });
}

function cloneSnapshots(snapshots: Record<string, BuilderNode>): Record<string, BuilderNode> {
  return Object.fromEntries(
    Object.entries(snapshots).map(([id, node]) => [id, cloneNode(node)]),
  );
}

function createInsertInverse(nodeId: string): BuilderCommand {
  return {
    type: "DELETE_NODE",
    payload: { nodeId },
  };
}

export function applyCommand(doc: BuilderDocument, command: BuilderCommand): CommandResult {
  const next = cloneDocument(doc);

  switch (command.type) {
    case "INSERT_NODE": {
      const parent = ensureNode(next, command.payload.parentId);
      const slotName = command.payload.slotName ?? "children";
      const nodeId = command.payload.node.id ?? generateNodeId();
      const current = parent.slots[slotName] ?? [];
      const createdNode: BuilderNode = {
        ...command.payload.node,
        id: nodeId,
        props: { ...command.payload.node.props },
        slots: command.payload.node.slots ?? { children: [] },
      };

      if (next.nodes[nodeId]) {
        throw new Error(`Node already exists: ${nodeId}`);
      }

      next.nodes[nodeId] = createdNode;
      parent.slots[slotName] = insertAt(current, command.payload.index, nodeId);

      return {
        next,
        inverse: createInsertInverse(nodeId),
      };
    }

    case "MOVE_NODE": {
      ensureNode(next, command.payload.nodeId);
      const targetParent = ensureNode(next, command.payload.toParentId);
      const targetSlot = command.payload.toSlotName ?? "children";

      const previous = removeFromSlots(next, command.payload.nodeId);
      if (!previous) {
        throw new Error(`Cannot move node without parent slot: ${command.payload.nodeId}`);
      }

      const targetChildren = targetParent.slots[targetSlot] ?? [];
      targetParent.slots[targetSlot] = insertAt(
        targetChildren,
        command.payload.toIndex,
        command.payload.nodeId,
      );

      return {
        next,
        inverse: {
          type: "MOVE_NODE",
          payload: {
            nodeId: command.payload.nodeId,
            toParentId: previous.parentId,
            toSlotName: previous.slotName,
            toIndex: previous.index,
          },
        },
      };
    }

    case "UPDATE_NODE_PROPS": {
      const node = ensureNode(next, command.payload.nodeId);
      const previousPatch = Object.fromEntries(
        Object.keys(command.payload.patch).map((k) => [k, node.props[k]]),
      );
      node.props = {
        ...node.props,
        ...command.payload.patch,
      } as BuilderNode["props"];

      return {
        next,
        inverse: {
          type: "UPDATE_NODE_PROPS",
          payload: {
            nodeId: command.payload.nodeId,
            patch: previousPatch,
          },
        },
      };
    }

    case "DELETE_NODE": {
      if (command.payload.nodeId === next.page.rootNodeId) {
        throw new Error("Cannot remove root node");
      }

      const previous = removeFromSlots(next, command.payload.nodeId);
      if (!previous) {
        throw new Error(`Cannot remove node without parent slot: ${command.payload.nodeId}`);
      }

      const rootNode = doc.nodes[command.payload.nodeId];
      if (!rootNode) {
        throw new Error(`Cannot remove unknown node: ${command.payload.nodeId}`);
      }

      const idsToDelete = new Set<string>();
      collectDescendantIds(next, command.payload.nodeId, idsToDelete);
      const snapshots: Record<string, BuilderNode> = {};
      idsToDelete.forEach((id) => {
        const snap = doc.nodes[id];
        if (snap) {
          snapshots[id] = cloneNode(snap);
        }
      });
      idsToDelete.forEach((id) => {
        delete next.nodes[id];
      });

      return {
        next,
        inverse: {
          type: "RESTORE_SUBTREE",
          payload: {
            parentId: previous.parentId,
            slotName: previous.slotName,
            index: previous.index,
            rootNodeId: rootNode.id,
            snapshots,
          },
        },
      };
    }

    case "RESTORE_SUBTREE": {
      const parent = ensureNode(next, command.payload.parentId);
      const targetSlot = command.payload.slotName;
      const current = parent.slots[targetSlot] ?? [];
      const snapshots = cloneSnapshots(command.payload.snapshots);

      if (!snapshots[command.payload.rootNodeId]) {
        throw new Error(`Missing subtree root snapshot: ${command.payload.rootNodeId}`);
      }

      Object.entries(snapshots).forEach(([id, node]) => {
        next.nodes[id] = node;
      });

      parent.slots[targetSlot] = insertAt(current, command.payload.index, command.payload.rootNodeId);

      return {
        next,
        inverse: {
          type: "DELETE_NODE",
          payload: { nodeId: command.payload.rootNodeId },
        },
      };
    }

    default: {
      const exhaustive: never = command;
      throw new Error(`Unsupported command ${(exhaustive as { type: string }).type}`);
    }
  }
}
