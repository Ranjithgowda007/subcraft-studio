import { useEffect, useMemo, useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Plus } from 'lucide-react';
import type { LintDiagnostic } from 'subcraft';
import { useEditorStore } from '../../store/useEditorStore.ts';
import { CueRow } from './CueRow.tsx';

const EMPTY_ISSUES: readonly LintDiagnostic[] = [];

export function CueGrid() {
  const cues = useEditorStore((s) => s.history.present);
  const diagnostics = useEditorStore((s) => s.diagnostics);
  const format = useEditorStore((s) => s.format);
  const locale = useEditorStore((s) => s.locale);
  const qaFilter = useEditorStore((s) => s.qaFilter);
  const selectedCueId = useEditorStore((s) => s.selectedCueId);
  const jumpRequest = useEditorStore((s) => s.jumpRequest);

  const setSelectedCueId = useEditorStore((s) => s.setSelectedCueId);
  const updateCueText = useEditorStore((s) => s.updateCueText);
  const updateCueTime = useEditorStore((s) => s.updateCueTime);
  const addCue = useEditorStore((s) => s.addCue);
  const deleteCue = useEditorStore((s) => s.deleteCue);

  const scrollParentRef = useRef<HTMLDivElement>(null);

  // Index diagnostics by cueId in O(n) so each row gets instant O(1) lookup.
  const issuesByCue = useMemo(() => {
    const map = new Map<string, LintDiagnostic[]>();
    for (const diag of diagnostics) {
      const existing = map.get(diag.cueId);
      if (existing) existing.push(diag);
      else map.set(diag.cueId, [diag]);
    }
    return map;
  }, [diagnostics]);

  const filteredCues = useMemo(() => {
    if (qaFilter === 'all') return cues;
    return cues.filter((cue) => {
      const issues = issuesByCue.get(cue.id) ?? EMPTY_ISSUES;
      if (qaFilter === 'error') return issues.some((d) => d.severity === 'error');
      if (qaFilter === 'warning') {
        return issues.some((d) => d.severity === 'warning');
      }
      return issues.length === 0;
    });
  }, [cues, issuesByCue, qaFilter]);

  const virtualizer = useVirtualizer({
    count: filteredCues.length,
    getScrollElement: () => scrollParentRef.current,
    estimateSize: () => 136,
    overscan: 6,
  });

  // Scroll smoothly when jumping from QA sidebar or inserting a new cue.
  useEffect(() => {
    if (!jumpRequest) return;
    const targetIdx = filteredCues.findIndex((c) => c.id === jumpRequest.cueId);
    if (targetIdx !== -1) {
      virtualizer.scrollToIndex(targetIdx, { align: 'center' });
    }
  }, [jumpRequest, filteredCues, virtualizer]);

  return (
    <section className="flex min-h-0 flex-1 flex-col bg-studio-bg">
      {/* Toolbar */}
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-studio-border bg-studio-panel/60 px-3 sm:px-4">
        <span className="text-xs text-studio-muted">
          Showing{' '}
          <strong className="font-mono text-studio-text tabular-nums">
            {filteredCues.length}
          </strong>{' '}
          of{' '}
          <strong className="font-mono text-studio-text tabular-nums">
            {cues.length}
          </strong>{' '}
          cue(s)
          {qaFilter !== 'all' && (
            <span className="ml-1.5 rounded bg-sky-500/15 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
              filter: {qaFilter}
            </span>
          )}
        </span>

        <button
          type="button"
          onClick={() => addCue(selectedCueId ?? undefined)}
          className="flex items-center gap-1 rounded-md border border-studio-border-strong bg-studio-panel-alt px-2.5 py-1 text-xs font-medium text-studio-text transition hover:border-sky-500/50 hover:text-sky-300"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Cue
        </button>
      </div>

      {/* Virtualized Scroll Viewport */}
      {filteredCues.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center p-8 text-center text-sm text-studio-muted">
          <p>No cues match the current filter.</p>
          {cues.length === 0 && (
            <button
              type="button"
              onClick={() => addCue()}
              className="mt-3 flex items-center gap-1.5 rounded-md bg-sky-500 px-3 py-1.5 text-xs font-medium text-slate-950 hover:bg-sky-400"
            >
              <Plus className="h-3.5 w-3.5" />
              Create First Cue
            </button>
          )}
        </div>
      ) : (
        <div ref={scrollParentRef} className="flex-1 overflow-y-auto">
          <div
            className="relative w-full"
            style={{ height: `${virtualizer.getTotalSize()}px` }}
          >
            {virtualizer.getVirtualItems().map((virtualRow) => {
              const cue = filteredCues[virtualRow.index];
              if (!cue) return null;

              return (
                <div
                  key={virtualRow.key}
                  data-index={virtualRow.index}
                  ref={virtualizer.measureElement}
                  className="absolute top-0 left-0 w-full"
                  style={{
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  <CueRow
                    cue={cue}
                    format={format}
                    locale={locale}
                    issues={issuesByCue.get(cue.id) ?? EMPTY_ISSUES}
                    isSelected={selectedCueId === cue.id}
                    onSelect={setSelectedCueId}
                    onChangeText={updateCueText}
                    onChangeTime={updateCueTime}
                    onInsertAfter={addCue}
                    onDelete={deleteCue}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
