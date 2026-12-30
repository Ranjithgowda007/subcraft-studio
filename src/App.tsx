import { useCallback, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Cpu,
  Subtitles,
  XCircle,
} from 'lucide-react';
import {
  DEFAULT_PROFILES,
  msToTimecode,
  type LintDiagnostic,
  type ParseError,
  type SubtitleCue,
  type TimecodeFormat,
} from 'subcraft';
import { ImportScreen } from './components/import/ImportScreen.tsx';
import { detectSubtitleFormat } from './lib/parseFormat.ts';
import { SAMPLE_EN_KN_SRT } from './lib/samples.ts';
import { subtitleWorkerClient } from './workers/subtitleWorkerClient.ts';

interface LoadedProject {
  fileName: string;
  format: TimecodeFormat;
  locale: 'en' | 'kn';
  cues: SubtitleCue[];
  parseErrors: ParseError[];
  diagnostics: LintDiagnostic[];
  workerDurationMs: number;
}

export default function App() {
  const [project, setProject] = useState<LoadedProject | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const runParseJob = useCallback(
    async (
      fileName: string,
      rawText: string,
      format: TimecodeFormat,
      locale: 'en' | 'kn'
    ) => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const profile =
          locale === 'kn'
            ? DEFAULT_PROFILES['indicKannada']
            : DEFAULT_PROFILES['standardLatin'];
        const result = await subtitleWorkerClient.parse(rawText, format, profile);

        // Request-ID race guard: discard stale parse responses if a newer import started.
        if (result.isStale) return;

        setProject({
          fileName,
          format: result.format,
          locale,
          cues: result.parseResult.cues,
          parseErrors: result.parseResult.errors,
          diagnostics: result.diagnostics,
          workerDurationMs: result.durationMs,
        });
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : 'Failed to parse subtitle file.'
        );
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const handleImportFile = useCallback(
    (fileName: string, rawText: string) => {
      const format = detectSubtitleFormat(fileName, rawText);
      void runParseJob(fileName, rawText, format, 'en');
    },
    [runParseJob]
  );

  const handleLoadSample = useCallback(() => {
    void runParseJob(
      SAMPLE_EN_KN_SRT.fileName,
      SAMPLE_EN_KN_SRT.rawText,
      SAMPLE_EN_KN_SRT.format,
      SAMPLE_EN_KN_SRT.locale
    );
  }, [runParseJob]);

  const handleStartBlank = useCallback(() => {
    setErrorMessage(null);
    setProject({
      fileName: 'untitled.srt',
      format: 'srt',
      locale: 'en',
      cues: [
        {
          id: '1',
          start: 0,
          end: 2500,
          text: 'Your first subtitle cue.',
        },
      ],
      parseErrors: [],
      diagnostics: [],
      workerDurationMs: 0,
    });
  }, []);

  const errorCount =
    project?.diagnostics.filter((d) => d.severity === 'error').length ?? 0;
  const warningCount =
    project?.diagnostics.filter((d) => d.severity === 'warning').length ?? 0;

  return (
    <div className="flex h-full flex-col bg-studio-bg text-studio-text">
      {/* Top Studio Bar */}
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-studio-border bg-studio-panel px-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-sky-500/15 text-sky-400">
            <Subtitles className="h-4 w-4" />
          </div>
          <span className="text-sm font-semibold tracking-tight">
            Subcraft Studio
          </span>
          {project && (
            <span className="rounded bg-studio-panel-alt px-2 py-0.5 font-mono text-xs text-studio-muted">
              {project.fileName}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {project && (
            <button
              type="button"
              onClick={() => setProject(null)}
              className="flex items-center gap-1.5 rounded-md border border-studio-border-strong bg-studio-panel-alt px-2.5 py-1 text-xs font-medium text-studio-text transition hover:border-slate-500"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Import Another
            </button>
          )}
          <span className="hidden items-center gap-1 text-xs text-studio-muted sm:flex">
            <Cpu className="h-3.5 w-3.5 text-sky-400" />
            Web Worker ready
          </span>
        </div>
      </header>

      {/* Content */}
      {!project ? (
        <ImportScreen
          isLoading={isLoading}
          errorMessage={errorMessage}
          onImportFile={handleImportFile}
          onLoadSample={handleLoadSample}
          onStartBlank={handleStartBlank}
        />
      ) : (
        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 overflow-y-auto p-6">
          {/* Summary Bar */}
          <div className="grid gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-studio-border bg-studio-panel p-4">
              <p className="text-xs text-studio-muted">Parsed Cues</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">
                {project.cues.length}
              </p>
            </div>
            <div className="rounded-lg border border-studio-border bg-studio-panel p-4">
              <p className="text-xs text-studio-muted">Lint Errors</p>
              <p className="mt-1 flex items-center gap-1.5 font-mono text-2xl font-semibold tabular-nums text-rose-400">
                <XCircle className="h-5 w-5" />
                {errorCount}
              </p>
            </div>
            <div className="rounded-lg border border-studio-border bg-studio-panel p-4">
              <p className="text-xs text-studio-muted">Lint Warnings</p>
              <p className="mt-1 flex items-center gap-1.5 font-mono text-2xl font-semibold tabular-nums text-amber-400">
                <AlertTriangle className="h-5 w-5" />
                {warningCount}
              </p>
            </div>
            <div className="rounded-lg border border-studio-border bg-studio-panel p-4">
              <p className="text-xs text-studio-muted">Worker Time</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-400">
                {project.workerDurationMs.toFixed(1)}
                <span className="ml-1 text-sm font-normal text-studio-muted">ms</span>
              </p>
            </div>
          </div>

          {project.parseErrors.length > 0 && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
              {project.parseErrors.length} malformed syntax block(s) skipped during resilient parse.
            </div>
          )}

          {/* Phase 1 Read-Only Preview Table (Upgrades to Virtualized Editor in Phase 2) */}
          <div className="overflow-hidden rounded-lg border border-studio-border bg-studio-panel">
            <div className="flex items-center justify-between border-b border-studio-border px-4 py-2.5 text-xs text-studio-muted">
              <span>
                Phase 1 Worker Preview — Format:{' '}
                <strong className="font-mono uppercase text-studio-text">
                  {project.format}
                </strong>{' '}
                · Profile:{' '}
                <strong className="font-mono text-studio-text">
                  {project.locale}
                </strong>
              </span>
              <span className="flex items-center gap-1 text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Parsed off main thread
              </span>
            </div>

            <div className="divide-y divide-studio-border">
              {project.cues.map((cue) => {
                const cueIssues = project.diagnostics.filter(
                  (d) => d.cueId === cue.id
                );
                const hasError = cueIssues.some((d) => d.severity === 'error');
                const hasWarning = cueIssues.some((d) => d.severity === 'warning');

                return (
                  <div
                    key={cue.id}
                    className="grid grid-cols-[44px_132px_1fr_auto] items-start gap-3 px-4 py-3 text-sm"
                  >
                    <span className="font-mono text-xs text-studio-muted tabular-nums">
                      #{cue.id}
                    </span>
                    <div className="font-mono text-xs leading-relaxed text-studio-muted tabular-nums">
                      <div>{msToTimecode(cue.start, project.format)}</div>
                      <div>{msToTimecode(cue.end, project.format)}</div>
                    </div>
                    <div className="min-w-0">
                      <p className="whitespace-pre-line text-studio-text">
                        {cue.text}
                      </p>
                      {cueIssues.length > 0 && (
                        <ul className="mt-1.5 space-y-0.5 text-xs">
                          {cueIssues.map((issue, idx) => (
                            <li
                              key={`${issue.cueId}-${issue.rule}-${idx}`}
                              className={
                                issue.severity === 'error'
                                  ? 'text-rose-400'
                                  : 'text-amber-400'
                              }
                            >
                              [{issue.rule}] {issue.message}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-medium ${
                        hasError
                          ? 'bg-rose-500/15 text-rose-400'
                          : hasWarning
                            ? 'bg-amber-500/15 text-amber-400'
                            : 'bg-emerald-500/15 text-emerald-400'
                      }`}
                    >
                      {hasError ? 'ERR' : hasWarning ? 'WARN' : 'OK'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-xs text-studio-muted">
            Next up: <strong className="text-studio-text">Phase 2</strong> upgrades this
            preview into the full Zustand + coalesced Undo/Redo +{' '}
            <code className="font-mono">@tanstack/react-virtual</code> editable cue grid with{' '}
            <code className="font-mono">.srt</code>/<code className="font-mono">.vtt</code> export.
          </p>
        </main>
      )}
    </div>
  );
}
