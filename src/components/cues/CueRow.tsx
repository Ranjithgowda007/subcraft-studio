import { memo, useEffect, useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  DEFAULT_PROFILES,
  msToTimecode,
  timecodeToMs,
  type LintDiagnostic,
  type SubtitleCue,
  type TimecodeFormat,
} from 'subcraft';
import { getCueMetrics } from '../../lib/cueMetrics.ts';
import type { SupportedLocale } from '../../store/useEditorStore.ts';

interface CueRowProps {
  cue: SubtitleCue;
  format: TimecodeFormat;
  locale: SupportedLocale;
  issues: readonly LintDiagnostic[];
  isSelected: boolean;
  onSelect: (cueId: string) => void;
  onChangeText: (cueId: string, text: string) => void;
  onChangeTime: (cueId: string, field: 'start' | 'end', ms: number) => void;
  onInsertAfter: (cueId: string) => void;
  onDelete: (cueId: string) => void;
}

export const CueRow = memo(function CueRow({
  cue,
  format,
  locale,
  issues,
  isSelected,
  onSelect,
  onChangeText,
  onChangeTime,
  onInsertAfter,
  onDelete,
}: CueRowProps) {
  const [startDraft, setStartDraft] = useState(() =>
    msToTimecode(cue.start, format)
  );
  const [endDraft, setEndDraft] = useState(() => msToTimecode(cue.end, format));
  const [startInvalid, setStartInvalid] = useState(false);
  const [endInvalid, setEndInvalid] = useState(false);

  // Sync local timecode drafts whenever external updates (undo/redo/format) change cue timestamps.
  useEffect(() => {
    setStartDraft(msToTimecode(cue.start, format));
    setStartInvalid(false);
  }, [cue.start, format]);

  useEffect(() => {
    setEndDraft(msToTimecode(cue.end, format));
    setEndInvalid(false);
  }, [cue.end, format]);

  const metrics = useMemo(
    () => getCueMetrics(cue, locale),
    [cue, locale]
  );

  const profile =
    locale === 'kn'
      ? DEFAULT_PROFILES['indicKannada']!
      : DEFAULT_PROFILES['standardLatin']!;

  const hasError = issues.some((d) => d.severity === 'error');
  const hasWarning = issues.some((d) => d.severity === 'warning');

  const commitTime = (field: 'start' | 'end', raw: string) => {
    try {
      const parsedMs = timecodeToMs(raw);
      if (field === 'start') setStartInvalid(false);
      else setEndInvalid(false);
      onChangeTime(cue.id, field, parsedMs);
    } catch {
      if (field === 'start') setStartInvalid(true);
      else setEndInvalid(true);
    }
  };

  const handleTimeKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    field: 'start' | 'end'
  ) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur();
    } else if (e.key === 'Escape') {
      if (field === 'start') {
        setStartDraft(msToTimecode(cue.start, format));
        setStartInvalid(false);
      } else {
        setEndDraft(msToTimecode(cue.end, format));
        setEndInvalid(false);
      }
      e.currentTarget.blur();
    }
  };

  const statusBorder = hasError
    ? 'border-l-rose-500'
    : hasWarning
      ? 'border-l-amber-400'
      : 'border-l-emerald-500/70';

  const lineCount = Math.max(1, (cue.text.match(/\n/g)?.length ?? 0) + 1);

  return (
    <div
      onClick={() => onSelect(cue.id)}
      className={`border-b border-l-2 border-b-studio-border px-3 py-3 transition-colors sm:px-4 ${statusBorder} ${
        isSelected ? 'bg-sky-500/8' : 'bg-studio-bg hover:bg-studio-panel/60'
      }`}
    >
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[44px_128px_1fr_auto] sm:items-start sm:gap-3">
        {/* Cue ID + Mobile Status */}
        <div className="flex items-center justify-between sm:block">
          <span className="font-mono text-xs font-medium text-studio-muted tabular-nums">
            #{cue.id}
          </span>
          <span
            className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-medium sm:hidden ${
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

        {/* Editable Start / End Timecodes */}
        <div className="flex gap-2 sm:flex-col sm:gap-1.5">
          <input
            type="text"
            aria-label={`Cue ${cue.id} start timecode`}
            value={startDraft}
            onChange={(e) => {
              setStartDraft(e.target.value);
              setStartInvalid(false);
            }}
            onBlur={() => commitTime('start', startDraft)}
            onKeyDown={(e) => handleTimeKeyDown(e, 'start')}
            className={`w-full rounded border bg-studio-panel px-2 py-1 font-mono text-xs tabular-nums outline-none transition ${
              startInvalid
                ? 'border-rose-500 text-rose-300'
                : 'border-studio-border text-studio-text focus:border-sky-500'
            }`}
          />
          <input
            type="text"
            aria-label={`Cue ${cue.id} end timecode`}
            value={endDraft}
            onChange={(e) => {
              setEndDraft(e.target.value);
              setEndInvalid(false);
            }}
            onBlur={() => commitTime('end', endDraft)}
            onKeyDown={(e) => handleTimeKeyDown(e, 'end')}
            className={`w-full rounded border bg-studio-panel px-2 py-1 font-mono text-xs tabular-nums outline-none transition ${
              endInvalid
                ? 'border-rose-500 text-rose-300'
                : 'border-studio-border text-studio-muted focus:border-sky-500 focus:text-studio-text'
            }`}
          />
        </div>

        {/* Editable Subtitle Text + Diagnostics */}
        <div className="min-w-0">
          <textarea
            aria-label={`Cue ${cue.id} text`}
            rows={Math.min(Math.max(lineCount, 2), 5)}
            value={cue.text}
            placeholder="Type subtitle text…"
            onChange={(e) => onChangeText(cue.id, e.target.value)}
            onFocus={() => onSelect(cue.id)}
            className="w-full resize-y rounded border border-studio-border bg-studio-panel px-2.5 py-1.5 text-sm leading-relaxed text-studio-text outline-none transition placeholder:text-slate-600 focus:border-sky-500"
          />

          {/* Live Grapheme-Safe Readability Pills */}
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 font-mono text-[11px] tabular-nums">
            <span
              className={`rounded px-1.5 py-0.5 ${
                metrics.cps > profile.maxCps
                  ? 'bg-amber-500/15 text-amber-300'
                  : 'bg-studio-panel-alt text-studio-muted'
              }`}
            >
              {metrics.cps.toFixed(1)}/{profile.maxCps} CPS
            </span>
            <span
              className={`rounded px-1.5 py-0.5 ${
                metrics.maxCpl > profile.maxCpl
                  ? 'bg-amber-500/15 text-amber-300'
                  : 'bg-studio-panel-alt text-studio-muted'
              }`}
            >
              {metrics.maxCpl}/{profile.maxCpl} CPL
            </span>
            <span
              className={`rounded px-1.5 py-0.5 ${
                metrics.durationMs <= 0
                  ? 'bg-rose-500/15 text-rose-300'
                  : metrics.durationMs < profile.minDurationMs ||
                      metrics.durationMs > profile.maxDurationMs
                    ? 'bg-amber-500/15 text-amber-300'
                    : 'bg-studio-panel-alt text-studio-muted'
              }`}
            >
              {(metrics.durationMs / 1000).toFixed(2)}s
            </span>
          </div>

          {issues.length > 0 && (
            <ul className="mt-1.5 space-y-0.5 text-xs">
              {issues.map((issue, idx) => (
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

        {/* Row Actions */}
        <div className="flex items-center justify-end gap-1 sm:flex-col sm:items-end">
          <span
            className={`mb-1 hidden rounded-full px-2 py-0.5 font-mono text-[10px] font-medium sm:inline-block ${
              hasError
                ? 'bg-rose-500/15 text-rose-400'
                : hasWarning
                  ? 'bg-amber-500/15 text-amber-400'
                  : 'bg-emerald-500/15 text-emerald-400'
            }`}
          >
            {hasError ? 'ERR' : hasWarning ? 'WARN' : 'OK'}
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onInsertAfter(cue.id);
              }}
              title="Insert cue below"
              aria-label={`Insert cue after ${cue.id}`}
              className="rounded p-1.5 text-studio-muted transition hover:bg-studio-panel-alt hover:text-sky-400"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(cue.id);
              }}
              title="Delete cue"
              aria-label={`Delete cue ${cue.id}`}
              className="rounded p-1.5 text-studio-muted transition hover:bg-rose-500/15 hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});
