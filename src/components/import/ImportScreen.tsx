import { useCallback, useRef, useState } from 'react';
import { FilePlus2, Sparkles, Subtitles, Upload, AlertCircle } from 'lucide-react';
import { isSupportedSubtitleFile } from '../../lib/parseFormat.ts';

interface ImportScreenProps {
  isLoading: boolean;
  errorMessage: string | null;
  onImportFile: (fileName: string, rawText: string) => void;
  onLoadSample: () => void;
  onStartBlank: () => void;
}

export function ImportScreen({
  isLoading,
  errorMessage,
  onImportFile,
  onLoadSample,
  onStartBlank,
}: ImportScreenProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const readFile = useCallback(
    async (file: File) => {
      setLocalError(null);
      if (!isSupportedSubtitleFile(file.name)) {
        setLocalError('Please choose a .srt or .vtt subtitle file.');
        return;
      }
      try {
        const text = await file.text();
        onImportFile(file.name, text);
      } catch (err) {
        setLocalError(
          err instanceof Error ? err.message : 'Failed to read selected file.'
        );
      }
    },
    [onImportFile]
  );

  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setIsDragging(false);
      const file = event.dataTransfer.files[0];
      if (file) {
        void readFile(file);
      }
    },
    [readFile]
  );

  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        void readFile(file);
      }
      // Reset value so selecting the same file again still triggers onChange.
      event.target.value = '';
    },
    [readFile]
  );

  const visibleError = localError ?? errorMessage;

  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-400">
            <Subtitles className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-studio-text">
            Subcraft Studio
          </h1>
          <p className="mt-2 text-sm text-studio-muted">
            Review, lint, and edit SRT / WebVTT subtitles locally — powered by{' '}
            <code className="font-mono text-sky-400">subcraft</code> inside a Web Worker.
          </p>
        </div>

        {/* Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
            isDragging
              ? 'border-sky-400 bg-sky-500/10'
              : 'border-studio-border-strong bg-studio-panel hover:border-slate-500'
          }`}
        >
          <Upload
            className={`h-8 w-8 ${
              isDragging ? 'text-sky-400' : 'text-studio-muted'
            }`}
          />
          <p className="mt-3 text-sm font-medium text-studio-text">
            Drop your <span className="font-mono text-sky-400">.srt</span> or{' '}
            <span className="font-mono text-sky-400">.vtt</span> file here
          </p>
          <p className="mt-1 text-xs text-studio-muted">
            Files stay on your device — parsing and linting run off the main thread.
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".srt,.vtt,text/plain,text/vtt"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            disabled={isLoading}
            onClick={() => fileInputRef.current?.click()}
            className="mt-5 rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? 'Parsing in Web Worker…' : 'Browse Subtitle File'}
          </button>
        </div>

        {visibleError && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{visibleError}</span>
          </div>
        )}

        {/* Quick-Start Actions */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            disabled={isLoading}
            onClick={onLoadSample}
            className="flex items-center justify-center gap-2 rounded-lg border border-studio-border-strong bg-studio-panel px-4 py-3 text-sm font-medium text-studio-text transition hover:border-sky-500/60 hover:bg-studio-panel-alt disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4 text-amber-400" />
            <span>Try Sample (EN + Kannada)</span>
          </button>

          <button
            type="button"
            disabled={isLoading}
            onClick={onStartBlank}
            className="flex items-center justify-center gap-2 rounded-lg border border-studio-border-strong bg-studio-panel px-4 py-3 text-sm font-medium text-studio-text transition hover:border-slate-500 hover:bg-studio-panel-alt disabled:opacity-60"
          >
            <FilePlus2 className="h-4 w-4 text-emerald-400" />
            <span>Start Blank Track</span>
          </button>
        </div>
      </div>
    </main>
  );
}
