import type {
  LintDiagnostic,
  LintProfile,
  ParseResult,
  SubtitleCue,
  TimecodeFormat,
} from 'subcraft';

/**
 * Discriminated union of messages sent from the Main Thread -> Web Worker.
 * Every request carries a unique `requestId` so responses can be matched safely
 * and stale responses from older edits can be ignored.
 */
export type WorkerRequest =
  | {
      type: 'parse';
      requestId: number;
      format: TimecodeFormat;
      rawText: string;
      profile?: Partial<LintProfile>;
    }
  | {
      type: 'lint';
      requestId: number;
      cues: SubtitleCue[];
      profile?: Partial<LintProfile>;
    };

/**
 * Discriminated union of messages sent from the Web Worker -> Main Thread.
 */
export type WorkerResponse =
  | {
      type: 'parse-result';
      requestId: number;
      format: TimecodeFormat;
      parseResult: ParseResult;
      diagnostics: LintDiagnostic[];
      durationMs: number;
    }
  | {
      type: 'lint-result';
      requestId: number;
      diagnostics: LintDiagnostic[];
      durationMs: number;
    }
  | {
      type: 'error';
      requestId: number;
      message: string;
    };
