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

*(New entries for Web Workers, Discriminated Unions, Zustand, Virtualization, and Undo/Redo Coalescing will be added in Phases 1 & 2.)*
