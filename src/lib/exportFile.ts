import {
  stringifySRT,
  stringifyVTT,
  type StringifyVTTOptions,
  type SubtitleCue,
  type TimecodeFormat,
} from 'subcraft';

/**
 * Serializes cues into standard SRT or WebVTT text using `subcraft`.
 */
export function serializeCues(
  cues: readonly SubtitleCue[],
  format: TimecodeFormat,
  vttOptions?: StringifyVTTOptions
): string {
  if (format === 'vtt') {
    return stringifyVTT(cues, vttOptions);
  }
  return stringifySRT(cues);
}

/**
 * Replaces a filename's subtitle extension with the requested export format.
 */
export function buildExportFileName(
  originalName: string,
  targetFormat: TimecodeFormat
): string {
  const cleaned = originalName.trim() || 'subtitles';
  const baseName = cleaned.replace(/\.(srt|vtt)$/i, '');
  return `${baseName}.${targetFormat}`;
}

/**
 * Triggers a client-side file download for SRT/VTT without any backend,
 * and revokes the temporary ObjectURL afterward to prevent memory leaks.
 */
export function downloadSubtitleFile(
  cues: readonly SubtitleCue[],
  originalName: string,
  targetFormat: TimecodeFormat,
  vttOptions?: StringifyVTTOptions
): string {
  const content = serializeCues(cues, targetFormat, vttOptions);
  const fileName = buildExportFileName(originalName, targetFormat);
  const mimeType =
    targetFormat === 'vtt'
      ? 'text/vtt;charset=utf-8'
      : 'text/plain;charset=utf-8';

  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Release memory on the next tick once the browser starts the download.
  setTimeout(() => URL.revokeObjectURL(url), 0);
  return fileName;
}
