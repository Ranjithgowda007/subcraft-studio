import type { TimecodeFormat } from 'subcraft';

/**
 * Detects subtitle format ('srt' | 'vtt') from filename extension first,
 * falling back to checking for the standard "WEBVTT" file header.
 */
export function detectSubtitleFormat(
  fileName: string,
  rawText: string
): TimecodeFormat {
  const lowerName = fileName.trim().toLowerCase();
  if (lowerName.endsWith('.vtt')) return 'vtt';
  if (lowerName.endsWith('.srt')) return 'srt';

  const stripped = rawText.replace(/^\uFEFF/, '').trimStart();
  if (stripped.startsWith('WEBVTT')) return 'vtt';

  return 'srt';
}

/**
 * Checks whether a dropped or selected file has a supported subtitle extension.
 */
export function isSupportedSubtitleFile(fileName: string): boolean {
  const lower = fileName.trim().toLowerCase();
  return lower.endsWith('.srt') || lower.endsWith('.vtt');
}
