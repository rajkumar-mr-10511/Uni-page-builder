export type DeviceKey = "desktop" | "tablet" | "mobile";
export type BuilderSlotName = string;
export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };

export type StyleMap = Record<string, string | number>;

export interface ResponsiveStyle {
  desktop?: StyleMap;
  tablet?: StyleMap;
  mobile?: StyleMap;
}

export interface BuilderNodeMeta {
  locked?: boolean;
  visible?: boolean;
  label?: string;
}

export interface BuilderNode {
  id: string;
  type: string;
  version: string;
  props: Record<string, JsonValue>;
  styleRef?: string;
  slots: Record<BuilderSlotName, string[]>;
  bindings?: Record<string, JsonValue>;
  meta?: BuilderNodeMeta;
}

export interface BuilderPage {
  id: string;
  name: string;
  rootNodeId: string;
}

export interface BuilderDocument {
  schemaVersion: string;
  page: BuilderPage;
  nodes: Record<string, BuilderNode>;
  styles: Record<string, ResponsiveStyle>;
  tokens: Record<string, string | number | boolean>;
  actions: unknown[];
  dataSources: unknown[];
}

export type PageNode = BuilderNode;
export type PageDocument = BuilderDocument;
export type SlotName = BuilderSlotName;
