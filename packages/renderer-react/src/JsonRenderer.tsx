import React from "react";
import type { ComponentType, ReactNode } from "react";
import {
  ComponentRegistry,
  BuilderDocument,
  BuilderNode,
  JsonValue,
} from "@uni-page-builder/core";

export interface JsonRendererProps {
  document: BuilderDocument;
  registry: ComponentRegistry;
  className?: string;
  mode?: "editor" | "runtime";
}

function getChildrenFromSlot(
  node: BuilderNode,
  slot: string,
  renderNode: (id: string) => ReactNode,
): ReactNode {
  const childIds = node.slots?.[slot] ?? [];
  if (!childIds.length) return null;

  return childIds.map((childId: string) => (
    <React.Fragment key={childId}>{renderNode(childId)}</React.Fragment>
  ));
}

export function JsonRenderer({
  document,
  registry,
  className,
  mode = "runtime",
}: JsonRendererProps) {
  const renderNode = (nodeId: string): ReactNode => {
    const node = document.nodes[nodeId];
    if (!node) return null;

    const definition = registry.resolve(node.type, node.version);
    const Component = definition.render as ComponentType<Record<string, unknown>>;
    const children = getChildrenFromSlot(node, "children", renderNode);
    const mergedProps: Record<string, JsonValue> = {
      ...definition.defaultProps,
      ...node.props,
      nodeId: node.id,
      mode,
    };

    return <Component {...(mergedProps as Record<string, unknown>)}>{children}</Component>;
  };

  return <div className={className}>{renderNode(document.page.rootNodeId)}</div>;
}
