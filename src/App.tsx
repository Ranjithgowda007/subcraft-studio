import { Subtitles, CheckCircle2 } from 'lucide-react';

const STACK_PILLS = [
  'React 19',
  'TypeScript (strict)',
  'Vite',
  'Tailwind v4',
  'subcraft@^0.2.1',
  'Zustand',
  'Web Worker',
];

export default function App() {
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
          <span className="rounded bg-studio-panel-alt px-1.5 py-0.5 font-mono text-[10px] font-medium text-studio-muted">
            v0.1.0
          </span>
        </div>
        <span className="text-xs text-studio-muted">
          Local-first · Powered by{' '}
          <span className="font-mono text-sky-400">subcraft</span>
        </span>
      </header>

      {/* Phase 0 Placeholder Canvas */}
      <main className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-lg rounded-xl border border-studio-border bg-studio-panel p-6 shadow-xl">
          <div className="flex items-center gap-2 text-emerald-400">
            <CheckCircle2 className="h-5 w-5" />
            <h1 className="text-base font-semibold">
              Phase 0 Scaffold Ready
            </h1>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-studio-muted">
            Project structure, strict TypeScript configuration, Tailwind CSS v4,
            and living documentation (<code className="font-mono text-studio-text">SOP.md</code>,{' '}
            <code className="font-mono text-studio-text">docs/DECISIONS.md</code>,{' '}
            <code className="font-mono text-studio-text">docs/GLOSSARY.md</code>) are set up.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {STACK_PILLS.map((label) => (
              <span
                key={label}
                className="rounded-md border border-studio-border-strong bg-studio-panel-alt px-2.5 py-1 font-mono text-xs text-studio-text"
              >
                {label}
              </span>
            ))}
          </div>

          <p className="mt-5 border-t border-studio-border pt-4 text-xs text-studio-muted">
            Next up: <span className="font-medium text-studio-text">Phase 1</span> — Typed
            Web Worker wrapping <code className="font-mono text-sky-400">subcraft</code> +
            drag-and-drop SRT/VTT import &amp; EN/Kannada sample track.
          </p>
        </div>
      </main>
    </div>
  );
}
