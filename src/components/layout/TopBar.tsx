import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Download,
  Redo2,
  Subtitles,
  Undo2,
} from 'lucide-react';
import type { TimecodeFormat } from 'subcraft';
import { downloadSubtitleFile } from '../../lib/exportFile.ts';
import { canRedo, canUndo } from '../../store/history.ts';
import { useEditorStore } from '../../store/useEditorStore.ts';

export function TopBar() {
  const isOpen = useEditorStore((s) => s.isOpen);
  const fileName = useEditorStore((s) => s.fileName);
  const isDirty = useEditorStore((s) => s.isDirty);
  const locale = useEditorStore((s) => s.locale);
  const history = useEditorStore((s) => s.history);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const setLocale = useEditorStore((s) => s.setLocale);
  const closeProject = useEditorStore((s) => s.closeProject);
  const markExported = useEditorStore((s) => s.markExported);

  const [exportOpen, setExportOpen] = useState(false);
  const [exportedLabel, setExportedLabel] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!exportOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setExportOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [exportOpen]);

  const handleExport = (targetFormat: TimecodeFormat) => {
    const savedName = downloadSubtitleFile(
      history.present,
      fileName,
      targetFormat,
      targetFormat === 'vtt' ? { header: fileName } : undefined
    );
    markExported();
    setExportOpen(false);
    setExportedLabel(savedName);
    setTimeout(() => setExportedLabel(null), 2200);
  };

  const undoEnabled = canUndo(history);
  const redoEnabled = canRedo(history);

  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-studio-border bg-studio-panel px-3 sm:px-4">
      {/* Left: Brand + Active File */}
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-sky-500/15 text-sky-400">
          <Subtitles className="h-4 w-4" />
        </div>
        <span className="hidden text-sm font-semibold tracking-tight sm:inline">
          Subcraft Studio
        </span>

        {isOpen && (
          <div className="flex min-w-0 items-center gap-1.5 rounded-md border border-studio-border bg-studio-panel-alt px-2 py-0.5">
            <span className="truncate font-mono text-xs text-studio-text">
              {fileName}
            </span>
            {isDirty && (
              <span
                title="Unsaved changes"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400"
              />
            )}
          </div>
        )}
      </div>

      {/* Right: Actions */}
      {isOpen ? (
        <div className="flex shrink-0 items-center gap-2">
          {/* Undo / Redo */}
          <div className="flex items-center rounded-md border border-studio-border bg-studio-panel-alt p-0.5">
            <button
              type="button"
              onClick={undo}
              disabled={!undoEnabled}
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
              className="rounded p-1 text-studio-muted transition hover:bg-studio-panel hover:text-studio-text disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={!redoEnabled}
              title="Redo (Ctrl+Shift+Z)"
              aria-label="Redo"
              className="rounded p-1 text-studio-muted transition hover:bg-studio-panel hover:text-studio-text disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* QA Locale Profile Toggle */}
          <div
            className="hidden items-center rounded-md border border-studio-border bg-studio-panel-alt p-0.5 md:flex"
            role="group"
            aria-label="QA Profile"
          >
            <button
              type="button"
              onClick={() => setLocale('en')}
              className={`rounded px-2 py-1 font-mono text-[11px] font-medium transition ${
                locale === 'en'
                  ? 'bg-sky-500/20 text-sky-300'
                  : 'text-studio-muted hover:text-studio-text'
              }`}
              title="Standard Latin: 20 CPS / 42 CPL"
            >
              EN 20/42
            </button>
            <button
              type="button"
              onClick={() => setLocale('kn')}
              className={`rounded px-2 py-1 font-mono text-[11px] font-medium transition ${
                locale === 'kn'
                  ? 'bg-sky-500/20 text-sky-300'
                  : 'text-studio-muted hover:text-studio-text'
              }`}
              title="Indic Kannada: 15 CPS / 35 CPL"
            >
              KN 15/35
            </button>
          </div>

          {/* Export Dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setExportOpen((prev) => !prev)}
              className="flex items-center gap-1.5 rounded-md bg-sky-500 px-2.5 py-1.5 text-xs font-medium text-slate-950 transition hover:bg-sky-400"
            >
              {exportedLabel ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Exported</span>
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Export</span>
                  <ChevronDown className="h-3 w-3" />
                </>
              )}
            </button>

            {exportOpen && (
              <div className="absolute right-0 z-30 mt-1.5 w-44 overflow-hidden rounded-lg border border-studio-border-strong bg-studio-panel shadow-xl">
                <button
                  type="button"
                  onClick={() => handleExport('srt')}
                  className="flex w-full items-center justify-between px-3 py-2 text-left text-xs text-studio-text transition hover:bg-studio-panel-alt"
                >
                  <span>Download SubRip</span>
                  <span className="font-mono text-[11px] text-sky-400">.srt</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExport('vtt')}
                  className="flex w-full items-center justify-between border-t border-studio-border px-3 py-2 text-left text-xs text-studio-text transition hover:bg-studio-panel-alt"
                >
                  <span>Download WebVTT</span>
                  <span className="font-mono text-[11px] text-sky-400">.vtt</span>
                </button>
              </div>
            )}
          </div>

          {/* Back to Import */}
          <button
            type="button"
            onClick={closeProject}
            title="Import another file"
            className="flex items-center gap-1 rounded-md border border-studio-border-strong bg-studio-panel-alt px-2 py-1.5 text-xs text-studio-muted transition hover:border-slate-500 hover:text-studio-text"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Open</span>
          </button>
        </div>
      ) : (
        <span className="text-xs text-studio-muted">
          Local-first · Powered by{' '}
          <span className="font-mono text-sky-400">subcraft</span>
        </span>
      )}
    </header>
  );
}
