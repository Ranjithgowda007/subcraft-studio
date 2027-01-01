import { describe, expect, it } from 'vitest';
import type { SubtitleCue } from 'subcraft';
import { getCueMetrics } from '../src/lib/cueMetrics.ts';
import { buildExportFileName, serializeCues } from '../src/lib/exportFile.ts';

describe('exportFile helpers', () => {
  const cues: SubtitleCue[] = [
    { id: '1', start: 1000, end: 4000, text: 'Hello world' },
    { id: '2', start: 5000, end: 8000, text: 'Second line' },
  ];

  it('swaps subtitle extension cleanly for export', () => {
    expect(buildExportFileName('demo.srt', 'vtt')).toBe('demo.vtt');
    expect(buildExportFileName('movie.VTT', 'srt')).toBe('movie.srt');
    expect(buildExportFileName('untitled', 'vtt')).toBe('untitled.vtt');
  });

  it('serializes SRT and WebVTT using subcraft', () => {
    const srt = serializeCues(cues, 'srt');
    expect(srt).toContain('00:00:01,000 --> 00:00:04,000');

    const vtt = serializeCues(cues, 'vtt', { header: 'Demo Track' });
    expect(vtt).toContain('WEBVTT - Demo Track');
    expect(vtt).toContain('00:00:01.000 --> 00:00:04.000');
  });
});

describe('getCueMetrics (grapheme-safe live metrics)', () => {
  it('strips HTML tags and counts Kannada graphemes accurately', () => {
    // 'ವಿದ್ಯಾರ್ಥಿ': 10 UTF-16 code units, 5 graphemes
    const cue: SubtitleCue = {
      id: '1',
      start: 1000,
      end: 2000,
      text: '<i>ವಿದ್ಯಾರ್ಥಿ</i>',
    };

    const metrics = getCueMetrics(cue, 'kn');
    expect(metrics.durationMs).toBe(1000);
    expect(metrics.maxCpl).toBe(5);
    expect(metrics.cps).toBe(5);
  });

  it('excludes line breaks when calculating CPS across multiple lines', () => {
    const cue: SubtitleCue = {
      id: '1',
      start: 0,
      end: 1000,
      text: '12345\n67890',
    };

    const metrics = getCueMetrics(cue, 'en');
    expect(metrics.maxCpl).toBe(5);
    expect(metrics.cps).toBe(10);
  });
});
