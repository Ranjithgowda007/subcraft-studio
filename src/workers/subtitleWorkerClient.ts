import type {
  LintDiagnostic,
  LintProfile,
  ParseResult,
  SubtitleCue,
  TimecodeFormat,
} from 'subcraft';
import type { WorkerRequest, WorkerResponse } from './messages.ts';

export interface ParseJobResult {
  format: TimecodeFormat;
  parseResult: ParseResult;
  diagnostics: LintDiagnostic[];
  durationMs: number;
  isStale: boolean;
}

export interface LintJobResult {
  diagnostics: LintDiagnostic[];
  durationMs: number;
  isStale: boolean;
}

interface PendingJob {
  resolve: (response: WorkerResponse) => void;
  reject: (error: Error) => void;
}

/**
 * Pure helper to determine whether a response for `responseId` is stale
 * compared to the newest request ID sent for the same operation category.
 */
export function isStaleResponse(responseId: number, latestId: number): boolean {
  return responseId < latestId;
}

/**
 * Typed client wrapper around `subtitle.worker.ts`.
 *
 * Uses monotonically increasing `requestId` values so:
 * 1. Concurrent jobs never mix up responses.
 * 2. Out-of-order/stale lint or parse responses are flagged (`isStale: true`)
 *    and can be safely discarded by callers.
 */
export class SubtitleWorkerClient {
  private worker: Worker | null = null;
  private nextRequestId = 1;
  private latestParseId = 0;
  private latestLintId = 0;
  private readonly pending = new Map<number, PendingJob>();

  private ensureWorker(): Worker {
    if (!this.worker) {
      this.worker = new Worker(
        new URL('./subtitle.worker.ts', import.meta.url),
        { type: 'module' }
      );

      this.worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
        const res = event.data;
        const job = this.pending.get(res.requestId);
        if (!job) return;
        this.pending.delete(res.requestId);

        if (res.type === 'error') {
          job.reject(new Error(res.message));
          return;
        }
        job.resolve(res);
      };

      this.worker.onerror = (event: ErrorEvent) => {
        const err = new Error(event.message || 'Subtitle worker crashed.');
        for (const [, job] of this.pending) {
          job.reject(err);
        }
        this.pending.clear();
        this.terminate();
      };
    }

    return this.worker;
  }

  private send(request: WorkerRequest): Promise<WorkerResponse> {
    const worker = this.ensureWorker();
    return new Promise<WorkerResponse>((resolve, reject) => {
      this.pending.set(request.requestId, { resolve, reject });
      worker.postMessage(request);
    });
  }

  async parse(
    rawText: string,
    format: TimecodeFormat,
    profile?: Partial<LintProfile>
  ): Promise<ParseJobResult> {
    const requestId = this.nextRequestId++;
    this.latestParseId = requestId;

    const response = await this.send({
      type: 'parse',
      requestId,
      format,
      rawText,
      profile,
    });

    if (response.type !== 'parse-result') {
      throw new Error(`Unexpected worker response type: ${response.type}`);
    }

    return {
      format: response.format,
      parseResult: response.parseResult,
      diagnostics: response.diagnostics,
      durationMs: response.durationMs,
      isStale: isStaleResponse(requestId, this.latestParseId),
    };
  }

  async lint(
    cues: SubtitleCue[],
    profile?: Partial<LintProfile>
  ): Promise<LintJobResult> {
    const requestId = this.nextRequestId++;
    this.latestLintId = requestId;

    const response = await this.send({
      type: 'lint',
      requestId,
      cues,
      profile,
    });

    if (response.type !== 'lint-result') {
      throw new Error(`Unexpected worker response type: ${response.type}`);
    }

    return {
      diagnostics: response.diagnostics,
      durationMs: response.durationMs,
      isStale: isStaleResponse(requestId, this.latestLintId),
    };
  }

  terminate(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.pending.clear();
  }
}

export const subtitleWorkerClient = new SubtitleWorkerClient();
