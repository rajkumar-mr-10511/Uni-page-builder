import React from "react";
import type { ReactNode } from "react";
import { z } from "zod";
import type { ComponentDefinition } from "@uni-page-builder/core";

// ── Root Page ──────────────────────────────────────────────────────

type RootProps = { background: string };

const RootPage: React.FC<RootProps & { children?: ReactNode }> = ({
  background,
  children,
}) => (
  <div
    style={{
      minHeight: "100vh",
      background,
      fontFamily:
        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      color: "#1a1a2e",
    }}
  >
    {children}
  </div>
);

export const rootPageDef: ComponentDefinition<RootProps> = {
  type: "Root.Page",
  version: "1.0.0",
  displayName: "Page Root",
  category: "Root",
  canHaveChildren: true,
  slots: ["children"],
  defaultProps: { background: "#f0f4f8" },
  propsSchema: z.object({ background: z.string().default("#f0f4f8") }),
  render: RootPage as unknown as ComponentDefinition<RootProps>["render"],
};

// ── Section ────────────────────────────────────────────────────────

type SectionProps = { maxWidth: number; padding: number };

const Section: React.FC<SectionProps & { children?: ReactNode }> = ({
  maxWidth,
  padding,
  children,
}) => (
  <section
    style={{
      maxWidth,
      margin: "0 auto",
      padding,
    }}
  >
    {children}
  </section>
);

export const sectionDef: ComponentDefinition<SectionProps> = {
  type: "Layout.Section",
  version: "1.0.0",
  displayName: "Section",
  category: "Layout",
  canHaveChildren: true,
  slots: ["children"],
  defaultProps: { maxWidth: 900, padding: 32 },
  propsSchema: z.object({
    maxWidth: z.number().default(900),
    padding: z.number().default(32),
  }),
  render: Section as unknown as ComponentDefinition<SectionProps>["render"],
};

// ── Heading ────────────────────────────────────────────────────────

type HeadingProps = { text: string; level: number; color: string };

const Heading: React.FC<HeadingProps> = ({ text, level, color }) => {
  const Tag = (`h${Math.min(Math.max(level, 1), 6)}`) as keyof JSX.IntrinsicElements;
  return <Tag style={{ color, margin: "16px 0 8px" }}>{text}</Tag>;
};

export const headingDef: ComponentDefinition<HeadingProps> = {
  type: "Content.Heading",
  version: "1.0.0",
  displayName: "Heading",
  category: "Content",
  canHaveChildren: false,
  slots: [],
  defaultProps: { text: "Heading", level: 1, color: "#16213e" },
  propsSchema: z.object({
    text: z.string().default("Heading"),
    level: z.number().min(1).max(6).default(1),
    color: z.string().default("#16213e"),
  }),
  render: Heading as unknown as ComponentDefinition<HeadingProps>["render"],
};

// ── Text ───────────────────────────────────────────────────────────

type TextProps = { text: string; fontSize: number; color: string };

const Text: React.FC<TextProps> = ({ text, fontSize, color }) => (
  <p style={{ fontSize, color, lineHeight: 1.6, margin: "8px 0" }}>{text}</p>
);

export const textDef: ComponentDefinition<TextProps> = {
  type: "Content.Text",
  version: "1.0.0",
  displayName: "Text",
  category: "Content",
  canHaveChildren: false,
  slots: [],
  defaultProps: { text: "Some text", fontSize: 16, color: "#333" },
  propsSchema: z.object({
    text: z.string().default("Some text"),
    fontSize: z.number().default(16),
    color: z.string().default("#333"),
  }),
  render: Text as unknown as ComponentDefinition<TextProps>["render"],
};

// ── Button ─────────────────────────────────────────────────────────

type ButtonProps = { label: string; variant: string };

const Button: React.FC<ButtonProps> = ({ label, variant }) => (
  <button
    style={{
      padding: "12px 28px",
      border: "none",
      borderRadius: 8,
      cursor: "pointer",
      fontWeight: 600,
      fontSize: 15,
      background: variant === "primary" ? "#4361ee" : "#e0e0e0",
      color: variant === "primary" ? "#fff" : "#333",
      marginTop: 12,
    }}
  >
    {label}
  </button>
);

export const buttonDef: ComponentDefinition<ButtonProps> = {
  type: "Content.Button",
  version: "1.0.0",
  displayName: "Button",
  category: "Content",
  canHaveChildren: false,
  slots: [],
  defaultProps: { label: "Click me", variant: "primary" },
  propsSchema: z.object({
    label: z.string().default("Click me"),
    variant: z.enum(["primary", "secondary"]).default("primary"),
  }),
  render: Button as unknown as ComponentDefinition<ButtonProps>["render"],
};

// ── Card ───────────────────────────────────────────────────────────

type CardProps = { borderColor: string };

const Card: React.FC<CardProps & { children?: ReactNode }> = ({
  borderColor,
  children,
}) => (
  <div
    style={{
      background: "#fff",
      borderRadius: 12,
      padding: 24,
      marginBottom: 16,
      boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
      borderLeft: `4px solid ${borderColor}`,
    }}
  >
    {children}
  </div>
);

export const cardDef: ComponentDefinition<CardProps> = {
  type: "Layout.Card",
  version: "1.0.0",
  displayName: "Card",
  category: "Layout",
  canHaveChildren: true,
  slots: ["children"],
  defaultProps: { borderColor: "#4361ee" },
  propsSchema: z.object({
    borderColor: z.string().default("#4361ee"),
  }),
  render: Card as unknown as ComponentDefinition<CardProps>["render"],
};
