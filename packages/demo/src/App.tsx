import React, { useCallback, useMemo, useReducer } from "react";
import {
  ComponentRegistry,
  createEmptyDocument,
  createHistoryManager,
  type BuilderDocument,
  type HistoryManager,
} from "@uni-page-builder/core";
import { JsonRenderer } from "@uni-page-builder/renderer-react";
import {
  rootPageDef,
  sectionDef,
  headingDef,
  textDef,
  buttonDef,
  cardDef,
} from "./components";

function buildRegistry(): ComponentRegistry {
  const r = new ComponentRegistry();
  r.register(rootPageDef);
  r.register(sectionDef);
  r.register(headingDef);
  r.register(textDef);
  r.register(buttonDef);
  r.register(cardDef);
  return r;
}

function buildInitialDocument(): { doc: BuilderDocument; history: HistoryManager } {
  const doc = createEmptyDocument("Root.Page", "1.0.0");
  const history = createHistoryManager(doc);

  history.execute({
    type: "INSERT_NODE",
    payload: {
      parentId: "n_root",
      node: {
        id: "n_hero_section",
        type: "Layout.Section",
        version: "1.0.0",
        props: { maxWidth: 900, padding: 48 },
        slots: { children: [] },
      },
    },
  });

  history.execute({
    type: "INSERT_NODE",
    payload: {
      parentId: "n_hero_section",
      node: {
        id: "n_hero_heading",
        type: "Content.Heading",
        version: "1.0.0",
        props: { text: "Uni Page Builder", level: 1, color: "#16213e" },
        slots: {},
      },
    },
  });

  history.execute({
    type: "INSERT_NODE",
    payload: {
      parentId: "n_hero_section",
      node: {
        id: "n_hero_subtitle",
        type: "Content.Text",
        version: "1.0.0",
        props: {
          text: "A production-grade, framework-agnostic page builder engine. Build pages with a JSON document tree, component registry, command reducer, and undo/redo history.",
          fontSize: 18,
          color: "#555",
        },
        slots: {},
      },
    },
  });

  history.execute({
    type: "INSERT_NODE",
    payload: {
      parentId: "n_root",
      node: {
        id: "n_cards_section",
        type: "Layout.Section",
        version: "1.0.0",
        props: { maxWidth: 900, padding: 32 },
        slots: { children: [] },
      },
    },
  });

  history.execute({
    type: "INSERT_NODE",
    payload: {
      parentId: "n_cards_section",
      node: {
        id: "n_card_1",
        type: "Layout.Card",
        version: "1.0.0",
        props: { borderColor: "#4361ee" },
        slots: { children: [] },
      },
    },
  });

  history.execute({
    type: "INSERT_NODE",
    payload: {
      parentId: "n_card_1",
      node: {
        id: "n_card_1_heading",
        type: "Content.Heading",
        version: "1.0.0",
        props: { text: "JSON Document Schema", level: 2, color: "#4361ee" },
        slots: {},
      },
    },
  });

  history.execute({
    type: "INSERT_NODE",
    payload: {
      parentId: "n_card_1",
      node: {
        id: "n_card_1_text",
        type: "Content.Text",
        version: "1.0.0",
        props: {
          text: "Normalized node graph with typed slots, responsive styles, and schema validation via Zod.",
          fontSize: 15,
          color: "#555",
        },
        slots: {},
      },
    },
  });

  history.execute({
    type: "INSERT_NODE",
    payload: {
      parentId: "n_cards_section",
      node: {
        id: "n_card_2",
        type: "Layout.Card",
        version: "1.0.0",
        props: { borderColor: "#7209b7" },
        slots: { children: [] },
      },
    },
  });

  history.execute({
    type: "INSERT_NODE",
    payload: {
      parentId: "n_card_2",
      node: {
        id: "n_card_2_heading",
        type: "Content.Heading",
        version: "1.0.0",
        props: { text: "Command + Undo/Redo", level: 2, color: "#7209b7" },
        slots: {},
      },
    },
  });

  history.execute({
    type: "INSERT_NODE",
    payload: {
      parentId: "n_card_2",
      node: {
        id: "n_card_2_text",
        type: "Content.Text",
        version: "1.0.0",
        props: {
          text: "INSERT, MOVE, UPDATE, DELETE commands with automatic inverse generation. Full undo/redo support.",
          fontSize: 15,
          color: "#555",
        },
        slots: {},
      },
    },
  });

  history.execute({
    type: "INSERT_NODE",
    payload: {
      parentId: "n_cards_section",
      node: {
        id: "n_card_3",
        type: "Layout.Card",
        version: "1.0.0",
        props: { borderColor: "#f72585" },
        slots: { children: [] },
      },
    },
  });

  history.execute({
    type: "INSERT_NODE",
    payload: {
      parentId: "n_card_3",
      node: {
        id: "n_card_3_heading",
        type: "Content.Heading",
        version: "1.0.0",
        props: { text: "React Renderer", level: 2, color: "#f72585" },
        slots: {},
      },
    },
  });

  history.execute({
    type: "INSERT_NODE",
    payload: {
      parentId: "n_card_3",
      node: {
        id: "n_card_3_text",
        type: "Content.Text",
        version: "1.0.0",
        props: {
          text: "Renders the JSON document tree to React components using the component registry. What you see on this page!",
          fontSize: 15,
          color: "#555",
        },
        slots: {},
      },
    },
  });

  history.execute({
    type: "INSERT_NODE",
    payload: {
      parentId: "n_root",
      node: {
        id: "n_actions_section",
        type: "Layout.Section",
        version: "1.0.0",
        props: { maxWidth: 900, padding: 32 },
        slots: { children: [] },
      },
    },
  });

  history.execute({
    type: "INSERT_NODE",
    payload: {
      parentId: "n_actions_section",
      node: {
        id: "n_actions_heading",
        type: "Content.Heading",
        version: "1.0.0",
        props: { text: "Try It: Interactive Commands", level: 2, color: "#16213e" },
        slots: {},
      },
    },
  });

  history.execute({
    type: "INSERT_NODE",
    payload: {
      parentId: "n_actions_section",
      node: {
        id: "n_actions_text",
        type: "Content.Text",
        version: "1.0.0",
        props: {
          text: "Use the toolbar below to add nodes, undo/redo changes, and see the live document JSON.",
          fontSize: 15,
          color: "#666",
        },
        slots: {},
      },
    },
  });

  history.clear();
  return { doc: history.getState().document, history };
}

let counter = 0;

export default function App() {
  const registry = useMemo(() => buildRegistry(), []);
  const { history } = useMemo(() => buildInitialDocument(), []);
  const [, forceUpdate] = useReducer((x: number) => x + 1, 0);
  const state = history.getState();

  const addTextNode = useCallback(() => {
    counter += 1;
    history.execute({
      type: "INSERT_NODE",
      payload: {
        parentId: "n_actions_section",
        node: {
          id: `n_dynamic_${counter}`,
          type: "Content.Text",
          version: "1.0.0",
          props: {
            text: `Dynamically added text block #${counter}`,
            fontSize: 15,
            color: "#4361ee",
          },
          slots: {},
        },
      },
    });
    forceUpdate();
  }, [history]);

  const addButton = useCallback(() => {
    counter += 1;
    history.execute({
      type: "INSERT_NODE",
      payload: {
        parentId: "n_actions_section",
        node: {
          id: `n_btn_${counter}`,
          type: "Content.Button",
          version: "1.0.0",
          props: {
            label: `Button #${counter}`,
            variant: counter % 2 === 0 ? "primary" : "secondary",
          },
          slots: {},
        },
      },
    });
    forceUpdate();
  }, [history]);

  const undo = useCallback(() => {
    history.undo();
    forceUpdate();
  }, [history]);

  const redo = useCallback(() => {
    history.redo();
    forceUpdate();
  }, [history]);

  const [showJson, setShowJson] = React.useState(false);

  return (
    <div>
      {/* Toolbar */}
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 100,
          background: "#16213e",
          padding: "12px 24px",
          display: "flex",
          gap: 12,
          alignItems: "center",
          boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
        }}
      >
        <span style={{ color: "#fff", fontWeight: 700, fontSize: 16, marginRight: 16 }}>
          Uni Page Builder
        </span>
        <ToolbarBtn onClick={addTextNode} label="+ Text" />
        <ToolbarBtn onClick={addButton} label="+ Button" />
        <div style={{ width: 1, height: 28, background: "#ffffff30", margin: "0 4px" }} />
        <ToolbarBtn
          onClick={undo}
          label={`Undo (${state.undoStack.length})`}
          disabled={state.undoStack.length === 0}
        />
        <ToolbarBtn
          onClick={redo}
          label={`Redo (${state.redoStack.length})`}
          disabled={state.redoStack.length === 0}
        />
        <div style={{ flex: 1 }} />
        <ToolbarBtn
          onClick={() => setShowJson((v) => !v)}
          label={showJson ? "Hide JSON" : "Show JSON"}
        />
        <span style={{ color: "#ffffffaa", fontSize: 13 }}>
          {Object.keys(state.document.nodes).length} nodes
        </span>
      </div>

      {/* Rendered page */}
      <JsonRenderer document={state.document} registry={registry} mode="runtime" />

      {/* JSON panel */}
      {showJson && (
        <div
          style={{
            position: "fixed",
            right: 0,
            top: 56,
            bottom: 0,
            width: 420,
            background: "#1a1a2e",
            color: "#a5d6a7",
            padding: 16,
            overflow: "auto",
            fontSize: 12,
            fontFamily: "monospace",
            boxShadow: "-4px 0 16px rgba(0,0,0,0.3)",
          }}
        >
          <pre>{JSON.stringify(state.document, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}

function ToolbarBtn({
  onClick,
  label,
  disabled,
}: {
  onClick: () => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: "6px 16px",
        borderRadius: 6,
        border: "1px solid #ffffff30",
        background: disabled ? "#ffffff10" : "#ffffff20",
        color: disabled ? "#ffffff50" : "#fff",
        cursor: disabled ? "not-allowed" : "pointer",
        fontSize: 13,
        fontWeight: 500,
      }}
    >
      {label}
    </button>
  );
}
