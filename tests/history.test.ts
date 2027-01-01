import { describe, expect, it } from 'vitest';
import {
  canRedo,
  canUndo,
  createHistory,
  pushHistory,
  redoHistory,
  undoHistory,
} from '../src/store/history.ts';

describe('history (coalesced undo/redo)', () => {
  it('pushes and undoes/redoes discrete snapshots', () => {
    let h = createHistory('a');
    expect(canUndo(h)).toBe(false);
    expect(canRedo(h)).toBe(false);

    h = pushHistory(h, 'b', { now: 100 });
    h = pushHistory(h, 'c', { now: 200 });
    expect(h.present).toBe('c');
    expect(h.past).toEqual(['a', 'b']);

    h = undoHistory(h);
    expect(h.present).toBe('b');
    expect(canRedo(h)).toBe(true);

    h = redoHistory(h);
    expect(h.present).toBe('c');
    expect(canRedo(h)).toBe(false);
  });

  it('coalesces rapid edits with the same key inside the time window', () => {
    let h = createHistory('H');
    h = pushHistory(h, 'He', { coalesceKey: 'text:1', now: 1000, coalesceWindowMs: 500 });
    h = pushHistory(h, 'Hel', { coalesceKey: 'text:1', now: 1200, coalesceWindowMs: 500 });
    h = pushHistory(h, 'Hell', { coalesceKey: 'text:1', now: 1400, coalesceWindowMs: 500 });
    h = pushHistory(h, 'Hello', { coalesceKey: 'text:1', now: 1600, coalesceWindowMs: 500 });

    // Entire typing burst should undo back to "H" in one step.
    expect(h.past).toEqual(['H']);
    expect(h.present).toBe('Hello');

    h = undoHistory(h);
    expect(h.present).toBe('H');
  });

  it('splits undo steps when the coalesce window expires or key changes', () => {
    let h = createHistory('start');
    h = pushHistory(h, 'cue1-a', { coalesceKey: 'text:1', now: 1000, coalesceWindowMs: 500 });
    h = pushHistory(h, 'cue1-b', { coalesceKey: 'text:1', now: 2000, coalesceWindowMs: 500 });
    h = pushHistory(h, 'cue2-a', { coalesceKey: 'text:2', now: 2100, coalesceWindowMs: 500 });

    expect(h.past).toEqual(['start', 'cue1-a', 'cue1-b']);
    expect(h.present).toBe('cue2-a');
  });

  it('clears redo future on a new edit and enforces maxDepth', () => {
    let h = createHistory(0);
    h = pushHistory(h, 1, { maxDepth: 2, now: 1 });
    h = pushHistory(h, 2, { maxDepth: 2, now: 2 });
    h = pushHistory(h, 3, { maxDepth: 2, now: 3 });
    expect(h.past).toEqual([1, 2]);

    h = undoHistory(h);
    expect(h.future).toEqual([3]);

    h = pushHistory(h, 99, { maxDepth: 2, now: 4 });
    expect(h.future).toEqual([]);
    expect(h.present).toBe(99);
  });
});
