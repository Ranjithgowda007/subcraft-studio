# Subcraft Studio — V1 Ship Tracker

> **Target:** Ship V1 live on Vercel by **Sunday, Jan 3, 2027**

## V1 Phases

- [x] **Phase 0 — Scaffold & Docs Foundation** (`7bf6921`)
  - Vite + React 19 + TypeScript (strict) + Tailwind CSS v4 + Vitest + `subcraft@^0.2.1`
  - `SOP.md`, `README.md`, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`, `docs/GLOSSARY.md`
  - Verified: `typecheck` (0 errors), `build` (228.76 kB / 71.22 kB gzip)
- [x] **Phase 1 — Typed Web Worker & Import Screen** (`5fffdcb`)
  - Discriminated-union protocol (`src/workers/messages.ts`)
  - `subtitle.worker.ts` running `parseSRT`, `parseVTT`, `lintCues` off main thread
  - Request-ID race-condition guard (`isStaleResponse`)
  - Drag-and-drop import + built-in EN/Kannada sample with defects
  - Verified: `typecheck` (0 errors), `test` (4/4), `build` (worker chunk 6.87 kB)
- [x] **GitHub Repo & CI Setup** (pending push to `origin/main`)
  - Branch renamed to `main`
  - `.github/workflows/ci.yml` configured (Node 20 & 22)
- [ ] **Phase 2 — Zustand Store, Coalesced Undo/Redo, Virtualized Cue Grid & Export**
  - Zustand store with `past / present / future` history (~500ms typing coalescing)
  - `@tanstack/react-virtual` cue grid with inline text/timecode editing
  - Live CPS/CPL pills + `en`/`kn` QA profile toggle + filterable issue panel
  - `.srt` / `.vtt` Blob download export
- [ ] **V1 Launch — Deploy & Verify**
  - Connect GitHub repo to Vercel (auto-deploys on push to `main`)
  - Run `npm audit` check on dependencies
  - Smoke-test deployed URL (sample EN/Kannada track, edit, undo/redo, export)
  - Add live demo URL to `README.md` and resume

## V2 Backlog (Post-V1 Launch)

- [ ] **V2.1:** Video preview + `O(log n)` binary-search sync + `requestVideoFrameCallback` + click-to-jump
- [ ] **V2.2:** Side-by-side Source/Target localization mode + Shift/FPS Retime modals + Find & Replace + Split/Merge + keyboard shortcuts
- [ ] **V2.3:** HiDPI Canvas timeline (drag/resize cues) + IndexedDB auto-save + 5,000-cue stress test + `docs/INTERVIEW_NOTES.md`

## 1-Sentence Interview Check Log

### Phase 0
1. **Why Vite + React over Next.js?** Local-first interactive workstation relying on browser APIs with no SSR/SEO requirement.
2. **What does `noUncheckedIndexedAccess` protect against?** Accessing array items like `cues[0]` returns `SubtitleCue | undefined`, forcing a null check before reading properties.

### Phase 1
1. **Why run `subcraft` in a Web Worker?** *(To be answered in your own words)*
2. **What problem does `requestId` solve?** *(To be answered in your own words)*
