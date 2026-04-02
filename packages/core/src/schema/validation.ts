import { z } from "zod";
import type { BuilderDocument } from "./types";

const id = z.string().min(1);
const stringOrNumberOrBoolean = z.union([z.string(), z.number(), z.boolean(), z.null()]);

const jsonValue: z.ZodType<unknown> = z.lazy(() =>
  z.union([stringOrNumberOrBoolean, z.array(jsonValue), z.record(z.string(), jsonValue)]),
);

export const styleSchema = z.object({
  desktop: z.record(z.string(), z.union([z.string(), z.number()])).default({}),
  tablet: z.record(z.string(), z.union([z.string(), z.number()])).default({}),
  mobile: z.record(z.string(), z.union([z.string(), z.number()])).default({}),
});

export const nodeSchema = z.object({
  id,
  type: z.string().min(1),
  version: z.string().min(1),
  props: z.record(z.string(), jsonValue).default({}),
  styleRef: z.string().optional(),
  slots: z.record(z.string(), z.array(id)).default({}),
  bindings: z.record(z.string(), jsonValue).default({}),
  meta: z
    .object({
      locked: z.boolean().optional(),
      visible: z.boolean().optional(),
    })
    .default({}),
});

export const pageMetaSchema = z.object({
  id,
  name: z.string().min(1),
  rootNodeId: id,
});

export const documentSchema = z.object({
  schemaVersion: z.string().min(1),
  page: pageMetaSchema,
  nodes: z.record(z.string(), nodeSchema),
  styles: z.record(z.string(), styleSchema).default({}),
  tokens: z
    .record(z.string(), z.union([z.string(), z.number(), z.boolean()]))
    .default({}),
  actions: z.array(z.unknown()).default([]),
  dataSources: z.array(z.unknown()).default([]),
});

export type ValidationIssue = {
  path: string;
  message: string;
};

export function validateBuilderDocument(input: unknown): {
  success: true;
  data: BuilderDocument;
} | {
  success: false;
  issues: ValidationIssue[];
} {
  const result = documentSchema.safeParse(input);
  if (result.success) {
    return { success: true, data: result.data as BuilderDocument };
  }

  return {
    success: false,
    issues: result.error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    })),
  };
}

export function createEmptyDocument(
  rootNodeType = "Root.Page",
  rootNodeVersion = "1.0.0",
): BuilderDocument {
  return {
    schemaVersion: "1.0.0",
    page: {
      id: "page_home",
      name: "Home",
      rootNodeId: "n_root",
    },
    nodes: {
      n_root: {
        id: "n_root",
        type: rootNodeType,
        version: rootNodeVersion,
        props: {},
        slots: { children: [] },
        bindings: {},
        meta: {},
      },
    },
    styles: {},
    tokens: {},
    actions: [],
    dataSources: [],
  };
}
