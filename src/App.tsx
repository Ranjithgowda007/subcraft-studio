import { useEffect } from 'react';
import { CueGrid } from './components/cues/CueGrid.tsx';
import { ImportScreen } from './components/import/ImportScreen.tsx';
import { TopBar } from './components/layout/TopBar.tsx';
import { QaSidebar } from './components/qa/QaSidebar.tsx';
import { useEditorStore } from './store/useEditorStore.ts';

export default function App() {
  const isOpen = useEditorStore((s) => s.isOpen);
  const isLoading = useEditorStore((s) => s.isLoading);
  const errorMessage = useEditorStore((s) => s.errorMessage);
  const importTrack = useEditorStore((s) => s.importTrack);
  const loadSample = useEditorStore((s) => s.loadSample);
  const startBlank = useEditorStore((s) => s.startBlank);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);

  // Global Undo / Redo shortcut wired to Zustand coalesced history so text edits,
  // timing changes, inserts, and deletes share one predictable undo stack.
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const mod = event.ctrlKey || event.metaKey;
      if (!mod) return;

      const key = event.key.toLowerCase();
      if (key === 'z' && !event.shiftKey) {
        event.preventDefault();
        undo();
      } else if ((key === 'z' && event.shiftKey) || key === 'y') {
        event.preventDefault();
        redo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, undo, redo]);

  return (
    <div className="flex h-full flex-col bg-studio-bg text-studio-text">
      <TopBar />

      {!isOpen ? (
        <ImportScreen
          isLoading={isLoading}
          errorMessage={errorMessage}
          onImportFile={(fileName, rawText) => {
            void importTrack(fileName, rawText);
          }}
          onLoadSample={() => {
            void loadSample();
          }}
          onStartBlank={startBlank}
        />
      ) : (
        <main className="flex min-h-0 flex-1 flex-col lg:flex-row">
          <QaSidebar />
          <CueGrid />
        </main>
      )}
    </div>
  );
}
