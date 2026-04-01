import type { BuilderCommand } from "../commands/types";
import type { BuilderDocument } from "../schema/types";
import { applyCommand } from "../commands/documentReducer";

export interface HistoryState {
  readonly document: BuilderDocument;
  readonly undoStack: BuilderCommand[];
  readonly redoStack: BuilderCommand[];
}

export interface HistoryManager {
  execute: (command: BuilderCommand) => HistoryState;
  undo: () => HistoryState;
  redo: () => HistoryState;
  clear: () => HistoryState;
  getState: () => HistoryState;
}

export function createHistoryManager(initial: BuilderDocument): HistoryManager {
  let state: HistoryState = {
    document: initial,
    undoStack: [],
    redoStack: [],
  };

  return {
    execute(command) {
      const result = applyCommand(state.document, command);
      state = {
        document: result.next,
        undoStack: [...state.undoStack, result.inverse],
        redoStack: [],
      };
      return state;
    },

    undo() {
      const inverse = state.undoStack[state.undoStack.length - 1];
      if (!inverse) {
        return state;
      }

      const trimmedUndo = state.undoStack.slice(0, -1);
      const result = applyCommand(state.document, inverse);

      state = {
        document: result.next,
        undoStack: trimmedUndo,
        redoStack: [...state.redoStack, result.inverse],
      };
      return state;
    },

    redo() {
      const redoCommand = state.redoStack[state.redoStack.length - 1];
      if (!redoCommand) {
        return state;
      }

      const trimmedRedo = state.redoStack.slice(0, -1);
      const result = applyCommand(state.document, redoCommand);

      state = {
        document: result.next,
        undoStack: [...state.undoStack, result.inverse],
        redoStack: trimmedRedo,
      };

      return state;
    },

    clear() {
      state = {
        ...state,
        undoStack: [],
        redoStack: [],
      };
      return state;
    },

    getState() {
      return state;
    },
  };
}
