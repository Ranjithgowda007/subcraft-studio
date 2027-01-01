import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  XCircle,
} from 'lucide-react';
import { useMemo } from 'react';
import { useEditorStore, type QaFilter } from '../../store/useEditorStore.ts';

export function QaSidebar() {
  const cues = useEditorStore((s) => s.history.present);
  const diagnostics = useEditorStore((s) => s.diagnostics);
  const parseErrors = useEditorStore((s) => s.parseErrors);
  const workerDurationMs = useEditorStore((s) => s.workerDurationMs);
  const isLinting = useEditorStore((s) => s.isLinting);
  const qaFilter = useEditorStore((s) => s.qaFilter);
  const locale = useEditorStore((s) => s.locale);
  const setLocale = useEditorStore((s) => s.setLocale);
  const setQaFilter = useEditorStore((s) => s.setQaFilter);
  const jumpToCue = useEditorStore((s) => s.jumpToCue);

  const { errorCount, warningCount, visibleIssues } = useMemo(() => {
    let errors = 0;
    let warnings = 0;
    for (const d of diagnostics) {
      if (d.severity === 'error') errors++;
      else warnings++;
    }

    const filtered =
      qaFilter === 'error'
        ? diagnostics.filter((d) => d.severity === 'error')
        : qaFilter === 'warning'
          ? diagnostics.filter((d) => d.severity === 'warning')
          : qaFilter === 'ok'
            ? []
            : diagnostics;

    return { errorCount: errors, warningCount: warnings, visibleIssues: filtered };
  }, [diagnostics, qaFilter]);

  const filterChips: { id: QaFilter; label: string; count?: number }[] = [
    { id: 'all', label: 'All', count: diagnostics.length },
    { id: 'error', label: 'Errors', count: errorCount },
    { id: 'warning', label: 'Warnings', count: warningCount },
    { id: 'ok', label: 'OK Cues' },
  ];

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-studio-border bg-studio-panel lg:h-full lg:w-80 lg:border-r lg:border-b-0">
      {/* Metrics Summary */}
      <div className="border-b border-studio-border p-3">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-xs font-semibold tracking-wide text-studio-muted uppercase">
            QA Inspector
          </h2>
          <span className="flex items-center gap-1 font-mono text-[11px] text-studio-muted tabular-nums">
            <Cpu className={`h-3 w-3 ${isLinting ? 'animate-pulse text-amber-400' : 'text-emerald-400'}`} />
            {isLinting ? 'linting…' : `${workerDurationMs.toFixed(1)} ms`}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-md border border-studio-border bg-studio-panel-alt px-2.5 py-2">
            <p className="text-[10px] text-studio-muted">Cues</p>
            <p className="font-mono text-base font-semibold tabular-nums">
              {cues.length}
            </p>
          </div>
          <div className="rounded-md border border-studio-border bg-studio-panel-alt px-2.5 py-2">
            <p className="text-[10px] text-studio-muted">Errors</p>
            <p className="font-mono text-base font-semibold text-rose-400 tabular-nums">
              {errorCount}
            </p>
          </div>
          <div className="rounded-md border border-studio-border bg-studio-panel-alt px-2.5 py-2">
            <p className="text-[10px] text-studio-muted">Warnings</p>
            <p className="font-mono text-base font-semibold text-amber-400 tabular-nums">
              {warningCount}
            </p>
          </div>
        </div>

        {/* Mobile QA Profile Toggle */}
        <div className="mt-2.5 flex items-center gap-1 md:hidden">
          <button
            type="button"
            onClick={() => setLocale('en')}
            className={`flex-1 rounded border py-1 font-mono text-[11px] font-medium transition ${
              locale === 'en'
                ? 'border-sky-500/40 bg-sky-500/20 text-sky-300'
                : 'border-studio-border bg-studio-panel-alt text-studio-muted'
            }`}
          >
            EN 20/42
          </button>
          <button
            type="button"
            onClick={() => setLocale('kn')}
            className={`flex-1 rounded border py-1 font-mono text-[11px] font-medium transition ${
              locale === 'kn'
                ? 'border-sky-500/40 bg-sky-500/20 text-sky-300'
                : 'border-studio-border bg-studio-panel-alt text-studio-muted'
            }`}
          >
            KN 15/35
          </button>
        </div>

        {/* Filter Chips */}
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {filterChips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setQaFilter(chip.id)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                qaFilter === chip.id
                  ? 'bg-sky-500/20 text-sky-300 ring-1 ring-sky-500/40'
                  : 'bg-studio-panel-alt text-studio-muted hover:text-studio-text'
              }`}
            >
              {chip.label}
              {chip.count !== undefined && (
                <span className="ml-1 font-mono opacity-80">{chip.count}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Parse Errors Notice */}
      {parseErrors.length > 0 && (
        <div className="border-b border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-200">
          Skipped {parseErrors.length} malformed block(s) during import.
        </div>
      )}

      {/* Diagnostics List */}
      <div className="max-h-48 overflow-y-auto p-2 lg:max-h-none lg:flex-1">
        {visibleIssues.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-6 text-center text-xs text-studio-muted">
            <CheckCircle2 className="mb-1.5 h-5 w-5 text-emerald-400" />
            <span>
              {qaFilter === 'ok'
                ? 'Showing compliant cues in the editor.'
                : diagnostics.length === 0
                  ? 'All cues pass active QA rules!'
                  : 'No issues match this filter.'}
            </span>
          </div>
        ) : (
          <ul className="space-y-1.5">
            {visibleIssues.map((issue, idx) => {
              const isError = issue.severity === 'error';
              return (
                <li key={`${issue.cueId}-${issue.rule}-${idx}`}>
                  <button
                    type="button"
                    onClick={() => jumpToCue(issue.cueId)}
                    className="flex w-full items-start gap-2 rounded-md border border-studio-border bg-studio-panel-alt px-2.5 py-2 text-left transition hover:border-sky-500/50 hover:bg-studio-panel-alt/80"
                  >
                    {isError ? (
                      <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                    ) : (
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-medium text-studio-text">
                          Cue #{issue.cueId}
                        </span>
                        <span
                          className={`font-mono text-[10px] ${
                            isError ? 'text-rose-400' : 'text-amber-400'
                          }`}
                        >
                          {issue.rule}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-studio-muted">
                        {issue.message}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Shortcuts Hint */}
      <div className="hidden border-t border-studio-border px-3 py-2 text-[11px] text-studio-muted lg:block">
        <span className="font-mono text-studio-text">Ctrl+Z</span> Undo ·{' '}
        <span className="font-mono text-studio-text">Ctrl+Shift+Z</span> Redo
      </div>
    </aside>
  );
}
