/**
 * Immutable undo/redo history container with optional burst coalescing.
 *
 * Coalescing keeps `Ctrl+Z` feeling natural: rapid keystrokes with the same
 * `coalesceKey` within `coalesceWindowMs` update `present` in place instead of
 * creating a separate undo snapshot for every single letter.
 */
export interface HistoryState<T> {
  past: T[];
  present: T;
  future: T[];
  lastCommitKey: string | null;
  lastCommitAt: number;
}

export interface PushHistoryOptions {
  coalesceKey?: string;
  coalesceWindowMs?: number;
  maxDepth?: number;
  now?: number;
}

const DEFAULT_COALESCE_WINDOW_MS = 500;
const DEFAULT_MAX_DEPTH = 100;

export function createHistory<T>(initial: T): HistoryState<T> {
  return {
    past: [],
    present: initial,
    future: [],
    lastCommitKey: null,
    lastCommitAt: 0,
  };
}

export function pushHistory<T>(
  state: HistoryState<T>,
  next: T,
  options: PushHistoryOptions = {}
): HistoryState<T> {
  const {
    coalesceKey,
    coalesceWindowMs = DEFAULT_COALESCE_WINDOW_MS,
    maxDepth = DEFAULT_MAX_DEPTH,
    now = Date.now(),
  } = options;

  const canCoalesce =
    coalesceKey !== undefined &&
    state.lastCommitKey === coalesceKey &&
    now - state.lastCommitAt <= coalesceWindowMs &&
    state.past.length > 0;

  if (canCoalesce) {
    return {
      ...state,
      present: next,
      future: [],
      lastCommitAt: now,
    };
  }

  const nextPast = [...state.past, state.present];
  const trimmedPast =
    nextPast.length > maxDepth
      ? nextPast.slice(nextPast.length - maxDepth)
      : nextPast;

  return {
    past: trimmedPast,
    present: next,
    future: [],
    lastCommitKey: coalesceKey ?? null,
    lastCommitAt: now,
  };
}

export function undoHistory<T>(state: HistoryState<T>): HistoryState<T> {
  if (state.past.length === 0) return state;

  const previous = state.past[state.past.length - 1];
  if (previous === undefined) return state;

  return {
    past: state.past.slice(0, -1),
    present: previous,
    future: [state.present, ...state.future],
    // Break coalescing so the next edit creates a fresh undo step.
    lastCommitKey: null,
    lastCommitAt: 0,
  };
}

export function redoHistory<T>(state: HistoryState<T>): HistoryState<T> {
  if (state.future.length === 0) return state;

  const next = state.future[0];
  if (next === undefined) return state;

  return {
    past: [...state.past, state.present],
    present: next,
    future: state.future.slice(1),
    lastCommitKey: null,
    lastCommitAt: 0,
  };
}

export function canUndo<T>(state: HistoryState<T>): boolean {
  return state.past.length > 0;
}

export function canRedo<T>(state: HistoryState<T>): boolean {
  return state.future.length > 0;
}
