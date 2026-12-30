import { describe, expect, it } from 'vitest';
import {
  detectSubtitleFormat,
  isSupportedSubtitleFile,
} from '../src/lib/parseFormat.ts';
import { isStaleResponse } from '../src/workers/subtitleWorkerClient.ts';

describe('detectSubtitleFormat', () => {
  it('detects format from file extension', () => {
    expect(detectSubtitleFormat('movie.vtt', '')).toBe('vtt');
    expect(detectSubtitleFormat('MOVIE.SRT', 'WEBVTT\n\n')).toBe('srt');
  });

  it('falls back to inspecting the WEBVTT signature when extension is ambiguous', () => {
    expect(detectSubtitleFormat('track.txt', 'WEBVTT\n\n00:00:01.000 --> 00:00:02.000\nHi')).toBe('vtt');
    expect(detectSubtitleFormat('track.txt', '\uFEFFWEBVTT - Demo')).toBe('vtt');
    expect(detectSubtitleFormat('track.txt', '1\n00:00:01,000 --> 00:00:02,000\nHi')).toBe('srt');
  });
});

describe('isSupportedSubtitleFile', () => {
  it('accepts only .srt and .vtt files', () => {
    expect(isSupportedSubtitleFile('demo.srt')).toBe(true);
    expect(isSupportedSubtitleFile('captions.VTT')).toBe(true);
    expect(isSupportedSubtitleFile('video.mp4')).toBe(false);
    expect(isSupportedSubtitleFile('notes.txt')).toBe(false);
  });
});

describe('isStaleResponse (request-ID race guard)', () => {
  it('flags responses older than the latest request ID as stale', () => {
    expect(isStaleResponse(1, 2)).toBe(true);
    expect(isStaleResponse(2, 2)).toBe(false);
    expect(isStaleResponse(3, 2)).toBe(false);
  });
});
