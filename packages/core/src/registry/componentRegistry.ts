import { z, ZodSchema } from "zod";

export type ComponentRenderMode = "editor" | "runtime";

export type ComponentRenderInput<Props extends Record<string, unknown>> = {
  props: Props;
  nodeId: string;
  mode: ComponentRenderMode;
};

export type ComponentDefinition<Props extends Record<string, unknown> = Record<string, unknown>> = {
  type: string;
  version: string;
  displayName: string;
  category: string;
  canHaveChildren?: boolean;
  slots?: string[];
  defaultProps: Props;
  propsSchema: ZodSchema<Props>;
  /**
   * Render returns framework-agnostic output token.
   * Runtime-specific adapters convert this to JSX / HTML / native views.
   */
  render: (input: ComponentRenderInput<Props>) => unknown;
  migrate?: (fromVersion: string, rawProps: unknown) => Props;
};

export class ComponentRegistry {
  private readonly defsByKey = new Map<string, ComponentDefinition>();
  private readonly latestByType = new Map<string, ComponentDefinition>();

  register<Props extends Record<string, unknown>>(def: ComponentDefinition<Props>): void {
    const key = this.getKey(def.type, def.version);
    if (this.defsByKey.has(key)) {
      throw new Error(`Component already registered: ${key}`);
    }

    // Validate defaults during registration to fail fast.
    def.propsSchema.parse(def.defaultProps);

    this.defsByKey.set(key, def as ComponentDefinition);
    const latest = this.latestByType.get(def.type);
    if (!latest || compareVersions(latest.version, def.version) < 0) {
      this.latestByType.set(def.type, def as ComponentDefinition);
    }
  }

  resolve(type: string, version?: string): ComponentDefinition {
    if (!version) {
      const latest = this.latestByType.get(type);
      if (!latest) {
        throw new Error(`Component not found: ${type}`);
      }
      return latest;
    }

    const key = this.getKey(type, version);
    const def = this.defsByKey.get(key);
    if (!def) {
      throw new Error(`Component not found: ${key}`);
    }
    return def;
  }

  has(type: string, version?: string): boolean {
    if (!version) {
      return this.latestByType.has(type);
    }
    return this.defsByKey.has(this.getKey(type, version));
  }

  list(): ComponentDefinition[] {
    return [...this.defsByKey.values()];
  }

  parseProps(type: string, version: string | undefined, props: unknown): Record<string, unknown> {
    const def = this.resolve(type, version);
    const parsed = def.propsSchema.safeParse(props);
    if (parsed.success) {
      return parsed.data;
    }

    if (def.migrate) {
      const migrated = def.migrate(version ?? def.version, props);
      return def.propsSchema.parse(migrated);
    }

    // Fallback: merge defaults over invalid props-like objects
    if (props && typeof props === "object") {
      return def.propsSchema.parse({
        ...def.defaultProps,
        ...(props as Record<string, unknown>),
      });
    }

    return def.propsSchema.parse(def.defaultProps);
  }

  private getKey(type: string, version: string): string {
    return `${type}@${version}`;
  }
}

function compareVersions(a: string, b: string): number {
  const parse = (v: string) => v.split(".").map((x) => Number.parseInt(x, 10) || 0);
  const pa = parse(a);
  const pb = parse(b);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i += 1) {
    const ai = pa[i] ?? 0;
    const bi = pb[i] ?? 0;
    if (ai > bi) return 1;
    if (ai < bi) return -1;
  }
  return 0;
}

export const textComponentPropsSchema = z.object({
  text: z.string().default("Text"),
  as: z.enum(["p", "h1", "h2", "h3", "span"]).default("p"),
});

export const containerComponentPropsSchema = z.object({
  className: z.string().optional(),
});

