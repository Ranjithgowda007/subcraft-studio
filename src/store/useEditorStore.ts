import { create } from 'zustand';
import {
  DEFAULT_PROFILES,
  type LintDiagnostic,
  type LintProfile,
  type ParseError,
  type SubtitleCue,
  type TimecodeFormat,
} from 'subcraft';
import { detectSubtitleFormat } from '../lib/parseFormat.ts';
import { SAMPLE_EN_KN_SRT } from '../lib/samples.ts';
import { subtitleWorkerClient } from '../workers/subtitleWorkerClient.ts';
import {
  createHistory,
  pushHistory,
  redoHistory,
  undoHistory,
  type HistoryState,
} from './history.ts';

export type SupportedLocale = 'en' | 'kn';
export type QaFilter = 'all' | 'error' | 'warning' | 'ok';

export interface JumpRequest {
  cueId: string;
  nonce: number;
}

const LINT_DEBOUNCE_MS = 180;
const NEW_CUE_DURATION_MS = 2500;
const NEW_CUE_GAP_MS = 100;

let lintDebounceTimer: ReturnType<typeof setTimeout> | null = null;
let jumpNonce = 1;

function getProfileForLocale(locale: SupportedLocale): LintProfile {
  return locale === 'kn'
    ? DEFAULT_PROFILES['indicKannada']!
    : DEFAULT_PROFILES['standardLatin']!;
}

function getNextNumericId(cues: readonly SubtitleCue[]): string {
  let maxId = 0;
  for (const cue of cues) {
    const parsed = Number.parseInt(cue.id, 10);
    if (!Number.isNaN(parsed) && parsed > maxId) {
      maxId = parsed;
    }
  }
  return String(Math.max(maxId + 1, cues.length + 1));
}

function clearPendingLintTimer(): void {
  if (lintDebounceTimer !== null) {
    clearTimeout(lintDebounceTimer);
    lintDebounceTimer = null;
  }
}

interface EditorState {
  isOpen: boolean;
  isLoading: boolean;
  isLinting: boolean;
  errorMessage: string | null;

  fileName: string;
  format: TimecodeFormat;
  locale: SupportedLocale;
  isDirty: boolean;

  history: HistoryState<SubtitleCue[]>;
  diagnostics: LintDiagnostic[];
  parseErrors: ParseError[];
  workerDurationMs: number;

  selectedCueId: string | null;
  qaFilter: QaFilter;
  jumpRequest: JumpRequest | null;

  // Actions
  importTrack: (
    fileName: string,
    rawText: string,
    preferredLocale?: SupportedLocale
  ) => Promise<void>;
  loadSample: () => Promise<void>;
  startBlank: () => void;
  closeProject: () => void;

  updateCueText: (cueId: string, text: string) => void;
  updateCueTime: (cueId: string, field: 'start' | 'end', ms: number) => void;
  addCue: (afterCueId?: string) => void;
  deleteCue: (cueId: string) => void;

  undo: () => void;
  redo: () => void;

  setLocale: (locale: SupportedLocale) => void;
  setSelectedCueId: (cueId: string | null) => void;
  setQaFilter: (filter: QaFilter) => void;
  jumpToCue: (cueId: string) => void;
  markExported: () => void;

  runLintNow: () => Promise<void>;
  scheduleLint: () => void;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  isOpen: false,
  isLoading: false,
  isLinting: false,
  errorMessage: null,

  fileName: 'untitled.srt',
  format: 'srt',
  locale: 'en',
  isDirty: false,

  history: createHistory<SubtitleCue[]>([]),
  diagnostics: [],
  parseErrors: [],
  workerDurationMs: 0,

  selectedCueId: null,
  qaFilter: 'all',
  jumpRequest: null,

  importTrack: async (fileName, rawText, preferredLocale = 'en') => {
    clearPendingLintTimer();
    const format = detectSubtitleFormat(fileName, rawText);
    const profile = getProfileForLocale(preferredLocale);

    set({ isLoading: true, errorMessage: null });

    try {
      const result = await subtitleWorkerClient.parse(rawText, format, profile);
      // Request-ID race guard: discard stale parse responses.
      if (result.isStale) return;

      const firstCueId = result.parseResult.cues[0]?.id ?? null;

      set({
        isOpen: true,
        isLoading: false,
        isLinting: false,
        fileName,
        format: result.format,
        locale: preferredLocale,
        isDirty: false,
        history: createHistory(result.parseResult.cues),
        diagnostics: result.diagnostics,
        parseErrors: result.parseResult.errors,
        workerDurationMs: result.durationMs,
        selectedCueId: firstCueId,
        qaFilter: 'all',
        jumpRequest: null,
      });
    } catch (err) {
      set({
        isLoading: false,
        errorMessage:
          err instanceof Error ? err.message : 'Failed to parse subtitle file.',
      });
    }
  },

  loadSample: async () => {
    await get().importTrack(
      SAMPLE_EN_KN_SRT.fileName,
      SAMPLE_EN_KN_SRT.rawText,
      SAMPLE_EN_KN_SRT.locale
    );
  },

  startBlank: () => {
    clearPendingLintTimer();
    const initialCues: SubtitleCue[] = [
      {
        id: '1',
        start: 0,
        end: NEW_CUE_DURATION_MS,
        text: 'Your first subtitle cue.',
      },
    ];

    set({
      isOpen: true,
      isLoading: false,
      isLinting: false,
      errorMessage: null,
      fileName: 'untitled.srt',
      format: 'srt',
      locale: 'en',
      isDirty: false,
      history: createHistory(initialCues),
      diagnostics: [],
      parseErrors: [],
      workerDurationMs: 0,
      selectedCueId: '1',
      qaFilter: 'all',
      jumpRequest: null,
    });
  },

  closeProject: () => {
    clearPendingLintTimer();
    set({
      isOpen: false,
      errorMessage: null,
      isDirty: false,
    });
  },

  updateCueText: (cueId, text) => {
    const state = get();
    const current = state.history.present;
    const idx = current.findIndex((c) => c.id === cueId);
    if (idx === -1) return;

    const existing = current[idx];
    if (!existing || existing.text === text) return;

    const nextCues = current.slice();
    nextCues[idx] = { ...existing, text };

    set({
      history: pushHistory(state.history, nextCues, {
        coalesceKey: `text:${cueId}`,
      }),
      isDirty: true,
    });

    get().scheduleLint();
  },

  updateCueTime: (cueId, field, ms) => {
    const safeMs = Math.max(0, Math.round(ms));
    const state = get();
    const current = state.history.present;
    const idx = current.findIndex((c) => c.id === cueId);
    if (idx === -1) return;

    const existing = current[idx];
    if (!existing || existing[field] === safeMs) return;

    const nextCues = current.slice();
    nextCues[idx] = { ...existing, [field]: safeMs };

    set({
      history: pushHistory(state.history, nextCues),
      isDirty: true,
    });

    get().scheduleLint();
  },

  addCue: (afterCueId) => {
    const state = get();
    const current = state.history.present;
    const id = getNextNumericId(current);

    let insertIndex = current.length;
    if (afterCueId !== undefined) {
      const targetIdx = current.findIndex((c) => c.id === afterCueId);
      if (targetIdx !== -1) {
        insertIndex = targetIdx + 1;
      }
    }

    const prevCue = insertIndex > 0 ? current[insertIndex - 1] : undefined;
    const start = prevCue ? prevCue.end + NEW_CUE_GAP_MS : 0;
    const end = start + NEW_CUE_DURATION_MS;

    const newCue: SubtitleCue = { id, start, end, text: '' };
    const nextCues = [
      ...current.slice(0, insertIndex),
      newCue,
      ...current.slice(insertIndex),
    ];

    set({
      history: pushHistory(state.history, nextCues),
      selectedCueId: id,
      isDirty: true,
      jumpRequest: { cueId: id, nonce: jumpNonce++ },
    });

    get().scheduleLint();
  },

  deleteCue: (cueId) => {
    const state = get();
    const current = state.history.present;
    const idx = current.findIndex((c) => c.id === cueId);
    if (idx === -1) return;

    const nextCues = current.filter((c) => c.id !== cueId);
    const nextSelected =
      state.selectedCueId === cueId
        ? (nextCues[idx]?.id ?? nextCues[idx - 1]?.id ?? null)
        : state.selectedCueId;

    set({
      history: pushHistory(state.history, nextCues),
      selectedCueId: nextSelected,
      isDirty: true,
    });

    get().scheduleLint();
  },

  undo: () => {
    const state = get();
    const nextHistory = undoHistory(state.history);
    if (nextHistory === state.history) return;

    set({ history: nextHistory, isDirty: true });
    get().scheduleLint();
  },

  redo: () => {
    const state = get();
    const nextHistory = redoHistory(state.history);
    if (nextHistory === state.history) return;

    set({ history: nextHistory, isDirty: true });
    get().scheduleLint();
  },

  setLocale: (locale) => {
    if (get().locale === locale) return;
    set({ locale });
    void get().runLintNow();
  },

  setSelectedCueId: (cueId) => set({ selectedCueId: cueId }),

  setQaFilter: (qaFilter) => set({ qaFilter }),

  jumpToCue: (cueId) => {
    set({
      selectedCueId: cueId,
      jumpRequest: { cueId, nonce: jumpNonce++ },
    });
  },

  markExported: () => set({ isDirty: false }),

  runLintNow: async () => {
    clearPendingLintTimer();
    const { history, locale, isOpen } = get();
    if (!isOpen) return;

    set({ isLinting: true });
    try {
      const result = await subtitleWorkerClient.lint(
        history.present,
        getProfileForLocale(locale)
      );
      if (result.isStale) return;

      set({
        diagnostics: result.diagnostics,
        workerDurationMs: result.durationMs,
        isLinting: false,
      });
    } catch {
      set({ isLinting: false });
    }
  },

  scheduleLint: () => {
    clearPendingLintTimer();
    set({ isLinting: true });
    lintDebounceTimer = setTimeout(() => {
      lintDebounceTimer = null;
      void get().runLintNow();
    }, LINT_DEBOUNCE_MS);
  },
}));
