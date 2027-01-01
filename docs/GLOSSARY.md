# Plain-English Glossary

Technical terms, TypeScript patterns, and Web APIs used in **Subcraft Studio**, explained simply as we introduce them.

---

## Phase 0 — Setup & Configuration

| Term | Plain-English Meaning |
| :--- | :--- |
| **Vite** | A fast build tool and dev server. During development it serves files instantly using native browser ES modules; for production it bundles everything cleanly into `dist/`. |
| **HMR (Hot Module Replacement)** | Updates your changed code in the browser without refreshing the whole page or losing your current state. |
| **SPA (Single-Page Application)** | One `index.html` loaded once; React updates the UI dynamically in the browser without full page reloads. |
| **`strict: true` (TypeScript)** | Turns on TypeScript's strictest safety checks (no implicit `any`, catches `null`/`undefined` bugs before runtime). |
| **`noUncheckedIndexedAccess`** | When you write `const cue = cues[0]`, TypeScript treats `cue` as `SubtitleCue \| undefined` instead of assuming element `0` always exists. Prevents silent runtime crashes on empty arrays. |
| **ADR (Architecture Decision Record)** | A short note explaining *what* you decided, *why*, and what trade-off you accepted (`docs/DECISIONS.md`). |
| **Local-First** | Your app processes and stores data right inside the user's browser instead of waiting on a remote server for every action. |
| **Grapheme Cluster (`Intl.Segmenter`)** | A user-perceived character unit (from `subcraft`). Prevents Kannada/Indic words from being over-counted as UTF-16 code units by JavaScript's `.length`. |
| **CPS / CPL** | **Characters Per Second** (reading speed) and **Characters Per Line** (line width). Broadcaster quality limits enforced by `subcraft`. |

---

## Phase 1 — Web Worker & Typed Messaging

| Term | Plain-English Meaning |
| :--- | :--- |
| **Web Worker** | A separate background JavaScript thread in the browser. It cannot touch the DOM directly, so heavy work (parsing/linting) won't freeze typing or scrolling. |
| **`postMessage` & Structured Clone** | How the main thread and Web Worker talk to each other. Data passed through `postMessage` is automatically copied safely between threads. |
| **Discriminated Union** | A TypeScript pattern where every object in a union shares a literal `type` field (`'parse' \| 'lint'`). Inside a `switch (req.type)`, TypeScript automatically narrows all other fields safely. |
| **Exhaustiveness Check (`never`)** | Assigning the `default` branch of a `switch` to type `never`. If you add a new message type later and forget to handle it, TypeScript refuses to compile. |
| **Race Condition / Stale Response** | When Request #1 finishes *after* Request #2 and accidentally overwrites newer UI data. Guarded by tagging every message with a `requestId` and ignoring responses where `requestId < latestId`. |

---

## Phase 2 — State, Undo/Redo, Virtualization & Export

| Term | Plain-English Meaning |
| :--- | :--- |
| **Zustand** | A lightweight React state library. Components subscribe to tiny slices of state (`useEditorStore((s) => s.locale)`) so unrelated parts don't re-render. |
| **Immutability** | Never changing an array/object directly (no `cues[0].text = ...`); always create a new copy. Makes undo/redo and React re-render checks reliable. |
| **Coalescing vs. Debouncing** | **Debouncing** delays running a task until typing pauses (used for our 180ms worker re-lint). **Coalescing** merges rapid updates into one undo step (`Ctrl+Z` undoes a word/phrase, not one letter). |
| **List Virtualization** | Rendering only the ~10–15 cue rows currently visible in the viewport instead of thousands of hidden DOM nodes. |
| **`React.memo`** | Tells React to skip re-rendering a `CueRow` if its props haven't changed when you edit a different cue. |
| **Blob & `URL.revokeObjectURL`** | Lets the browser generate and download a `.srt`/`.vtt` file locally in memory, then frees that temporary URL afterward to avoid memory leaks. |
