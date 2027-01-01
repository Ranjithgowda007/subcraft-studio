# Architecture Decision Records (ADRs)

Short records explaining **why** we chose each technical decision (and what we rejected). Useful both as engineering documentation and interview talking points.

---

## ADR-001: React + TypeScript + Vite (Instead of Next.js)
* **Status:** Accepted (Phase 0)
* **Context:** Subcraft Studio is a local-first, interactive subtitle workstation relying on browser APIs (Web Workers, File drag-and-drop, Blobs, and in V2: `<video>`, Canvas, IndexedDB).
* **Decision:** Use **React + TypeScript + Vite**.
* **Why:**
  * No SSR/SEO requirement for an interactive editing workspace.
  * Almost every component in Next.js would require `"use client"`.
  * Vite bundles TypeScript Web Workers natively via `new URL(..., import.meta.url)` with minimal config and fast HMR.
  * Keeps **Next.js App Router** reserved for our **Job Portal**, where SSR/SEO/PostgreSQL actually matter.
* **Trade-off:** No built-in server rendering or API routes (not needed for V1).

---

## ADR-002: Local-First V1 Scope (Instead of Node API + MySQL)
* **Status:** Accepted (Phase 0)
* **Context:** We have a hard V1 ship target (Sunday, Jan 3) and want recruiters to test the live app immediately with zero login friction.
* **Decision:** Run all parsing, linting, editing, and `.srt`/`.vtt` export in the browser. Defer any backend/database layer to later if cloud-saved projects or shared review links are needed.
* **Why:**
  * Faster user experience (zero network latency, works offline).
  * Better privacy (subtitle files never leave the user's device).
  * Zero sleeping free-tier backend or login wall on the portfolio demo.
* **Trade-off:** Drafts live in browser memory in V1 (IndexedDB auto-save planned in V2.3).

---

## ADR-003: Zustand + Custom Coalesced Undo/Redo (Instead of Redux Toolkit)
* **Status:** Accepted (Phase 0)
* **Context:** Subtitle editing triggers frequent state updates (typing inside cues, future timeline drags) and needs reliable `Ctrl+Z` / `Ctrl+Shift+Z` undo/redo.
* **Decision:** Use **Zustand** with a small custom `past / present / future` history helper (implemented in Phase 2).
* **Why:**
  * Existing enterprise experience (IFMIS / BEL) already demonstrates Redux Toolkit + RTK Query.
  * Zustand has minimal boilerplate and handles fast, granular selector subscriptions cleanly.
  * Writing a small coalesced history helper lets typing bursts merge into one undo step instead of undoing letter-by-letter.
* **Trade-off:** Less built-in opinionated tooling than RTK, so we write focused unit tests for history behavior.

---

## ADR-004: Strict TypeScript Flags & Tailwind CSS v4
* **Status:** Accepted (Phase 0)
* **Context:** Catching null/undefined bugs at compile time matters when indexing into subtitle cue arrays (`cues[i]`) and handling optional WebVTT `settings`.
* **Decision:** Enable `strict: true` and `noUncheckedIndexedAccess: true` in `tsconfig.json`, and use Tailwind CSS v4 (`@tailwindcss/vite`) for fast dark-studio styling.
* **Why:** Forces explicit checks whenever accessing array elements or optional properties—matching the strict standards already used in `subcraft`.

---

## ADR-005: Dedicated Web Worker with Request-ID Race Protection
* **Status:** Accepted (Phase 1)
* **Context:** Parsing large `.srt`/`.vtt` files and repeatedly running `lintCues` (which segments Unicode grapheme clusters via `Intl.Segmenter`) can block the browser's main UI thread and cause typing lag or dropped frames.
* **Decision:** Execute `parseSRT`, `parseVTT`, and `lintCues` inside a dedicated ES module **Web Worker** (`src/workers/subtitle.worker.ts`), communicating via **discriminated union** messages (`src/workers/messages.ts`) stamped with incrementing `requestId` values.
* **Why:**
  * Keeps scrolling, typing, and animations smooth (60fps) on the main thread.
  * Discriminated unions guarantee compile-time type safety across `postMessage` and catch unhandled message types via `never` exhaustiveness checking.
  * Tracking `latestParseId` / `latestLintId` prevents a slow earlier response from overwriting a newer edit (race condition).
* **Trade-off:** Async message-passing adds slight serialization overhead (`structured clone`), which is negligible for subtitle cue arrays.

---

## ADR-006: Virtualized Cue Grid with `@tanstack/react-virtual` & `React.memo`
* **Status:** Accepted (Phase 2)
* **Context:** Feature-film subtitle files routinely have 1,500–5,000+ cues. Rendering every row with inputs, textareas, and diagnostic badges into the DOM causes sluggish scrolling and expensive re-renders.
* **Decision:** Render only visible cue rows (plus a small `overscan: 6` buffer) via `@tanstack/react-virtual` (`measureElement` for variable-height multi-line rows), and wrap `CueRow` in `React.memo`.
* **Why:**
  * Keeps DOM node count small and constant regardless of track length.
  * Smooth scrolling and instant `scrollToIndex` when clicking issues in the QA Inspector.
  * Pre-indexing `diagnostics` into a `Map<cueId, LintDiagnostic[]>` gives O(1) per-row lookup instead of O(n) filtering on every render.
* **Trade-off:** Slightly more setup than `.map()`, and row heights are measured dynamically by the virtualizer.
