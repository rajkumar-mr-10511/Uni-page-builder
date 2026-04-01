import type { BuilderDocument, BuilderNode, BuilderSlotName } from "../schema/types";

export type InsertNodePayload = {
  parentId: string;
  slotName?: BuilderSlotName;
  index?: number;
  node: Omit<BuilderNode, "id"> & { id?: string };
};

export type MoveNodePayload = {
  nodeId: string;
  toParentId: string;
  toSlotName?: BuilderSlotName;
  toIndex?: number;
};

export type UpdateNodePropsPayload = {
  nodeId: string;
  patch: Record<string, unknown>;
};

export type DeleteNodePayload = {
  nodeId: string;
};

export type RestoreSubtreePayload = {
  parentId: string;
  slotName: BuilderSlotName;
  index: number;
  rootNodeId: string;
  snapshots: Record<string, BuilderNode>;
};

export type BuilderCommand =
  | { type: "INSERT_NODE"; payload: InsertNodePayload }
  | { type: "MOVE_NODE"; payload: MoveNodePayload }
  | { type: "UPDATE_NODE_PROPS"; payload: UpdateNodePropsPayload }
  | { type: "DELETE_NODE"; payload: DeleteNodePayload }
  | { type: "RESTORE_SUBTREE"; payload: RestoreSubtreePayload };

export type DocumentState = BuilderDocument;

export type CommandResult = {
  next: BuilderDocument;
  inverse: BuilderCommand;
};
