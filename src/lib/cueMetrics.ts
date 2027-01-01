import {
  countGraphemes,
  getCueDuration,
  stripFormattingTags,
  type SubtitleCue,
} from 'subcraft';

export interface CueMetrics {
  durationMs: number;
  maxCpl: number;
  cps: number;
}

/**
 * Computes live, grapheme-safe readability metrics for a single cue row
 * so users see instant feedback while typing before the debounced worker
 * re-lint finishes.
 */
export function getCueMetrics(
  cue: SubtitleCue,
  locale: string = 'en'
): CueMetrics {
  const durationMs = getCueDuration(cue);
  const cleanText = stripFormattingTags(cue.text || '');
  const lines = cleanText.split(/\r?\n/);

  let maxCpl = 0;
  for (const line of lines) {
    const lineCount = countGraphemes(line, locale);
    if (lineCount > maxCpl) {
      maxCpl = lineCount;
    }
  }

  const textWithoutNewlines = cleanText.replace(/\r?\n/g, '');
  const totalGraphemes = countGraphemes(textWithoutNewlines, locale);
  const cps =
    durationMs > 0
      ? Number(((totalGraphemes / durationMs) * 1000).toFixed(1))
      : 0;

  return { durationMs, maxCpl, cps };
}
