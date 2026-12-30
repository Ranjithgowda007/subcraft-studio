import { lintCues, parseSRT, parseVTT } from 'subcraft';
import type { WorkerRequest, WorkerResponse } from './messages.ts';

// Narrow `self` to DedicatedWorkerGlobalScope since tsconfig includes both DOM and WebWorker libs.
const workerScope = self as unknown as DedicatedWorkerGlobalScope;

function post(message: WorkerResponse): void {
  workerScope.postMessage(message);
}

workerScope.onmessage = (event: MessageEvent<WorkerRequest>): void => {
  const req = event.data;
  const startedAt = performance.now();

  try {
    switch (req.type) {
      case 'parse': {
        const parseResult =
          req.format === 'vtt' ? parseVTT(req.rawText) : parseSRT(req.rawText);
        const diagnostics = lintCues(parseResult.cues, req.profile);
        post({
          type: 'parse-result',
          requestId: req.requestId,
          format: req.format,
          parseResult,
          diagnostics,
          durationMs: Math.round((performance.now() - startedAt) * 100) / 100,
        });
        break;
      }

      case 'lint': {
        const diagnostics = lintCues(req.cues, req.profile);
        post({
          type: 'lint-result',
          requestId: req.requestId,
          diagnostics,
          durationMs: Math.round((performance.now() - startedAt) * 100) / 100,
        });
        break;
      }

      default: {
        // Exhaustiveness check: TypeScript errors if a new WorkerRequest type is unhandled.
        const _exhaustive: never = req;
        throw new Error(`Unhandled worker request: ${JSON.stringify(_exhaustive)}`);
      }
    }
  } catch (err) {
    post({
      type: 'error',
      requestId: req.requestId,
      message: err instanceof Error ? err.message : String(err),
    });
  }
};
