# Architecture Overview — Subcraft Studio (V1)

> Living document updated at each phase checkpoint.

## High-Level Data Flow (V1)

```mermaid
flowchart LR
    U["User Action\n(Import / Edit / Profile Toggle)"] --> UI["React UI\n(ImportScreen / CueGrid / TopBar)"]
    UI --> S["Zustand Store\n(cues + coalesced undo/redo)"]
    S -->|"debounced lint / parse"| WC["subtitleWorkerClient.ts\n(Request-ID Race Guard)"]
    WC -->|"postMessage"| W["subtitle.worker.ts\n(Web Worker)"]
    W -->|"imports"| PKG["subcraft@^0.2.1\n(parseSRT / parseVTT / lintCues)"]
    W -->|"typed result"| WC
    WC -->|"ignore stale IDs"| S
    S -->|"virtualized rows"| VG["@tanstack/react-virtual\nCue Grid"]
    UI -->|"stringifySRT / stringifyVTT"| EX["Blob Download\n(.srt / .vtt)"]
```

## Planned V1 Folder Structure

```text
subcraft-studio/
├── docs/
│   ├── ARCHITECTURE.md      # This file
│   ├── DECISIONS.md         # ADRs explaining why we chose each tool
│   └── GLOSSARY.md          # Plain-English TypeScript & Web API guide
├── src/
│   ├── components/          # UI split by feature (import, layout, cues, qa)
│   ├── workers/             # Typed worker protocol + subcraft Web Worker (Phase 1)
│   ├── store/               # Zustand store + coalesced undo/redo (Phase 2)
│   ├── lib/                 # Sample fixture & .srt/.vtt download helper
│   ├── App.tsx              # Root workspace shell
│   ├── main.tsx             # React entry point
│   └── index.css            # Tailwind v4 + dark studio tokens
├── SOP.md
├── README.md
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## V2 Extension Points (Not Built Yet)

The V1 architecture leaves clean slots for V2 without rewriting core state:
* **V2.1 — Video Preview & Sync:** Read `cues` from Zustand and use `O(log n)` binary search on `video.currentTime` via `requestVideoFrameCallback`.
* **V2.2 — Localization & Bulk Tools:** Add optional `sourceCues[]` column plus `shiftTimecodes` / `retime` modals calling the existing Web Worker.
* **V2.3 — Canvas Timeline & IndexedDB:** Add HiDPI `<canvas>` timeline and IndexedDB draft persistence subscribed to Zustand state.
