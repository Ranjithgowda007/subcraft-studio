# Subcraft Studio

> **Local-first subtitle review, linting, and editing workspace powered by [`subcraft`](https://www.npmjs.com/package/subcraft) (npm).**

Built with **React 19, TypeScript (strict), Vite, Tailwind CSS v4, Zustand, `@tanstack/react-virtual`, and Web Workers**.

---

## V1 Roadmap

- [x] **Phase 0:** Project scaffold, strict TypeScript config, dark studio shell, and living documentation (`SOP.md`, ADRs, Glossary).
- [ ] **Phase 1:** Typed Web Worker running `subcraft` (`parseSRT`, `parseVTT`, `lintCues`) with request-ID race protection + drag-and-drop import & EN/Kannada sample project.
- [ ] **Phase 2:** Zustand state + coalesced Undo/Redo + virtualized cue grid (`@tanstack/react-virtual`) with live CPS/CPL badges, `en`/`kn` QA profiles, and `.srt`/`.vtt` export.

## V2 Backlog (Post-V1 Launch)
- Video preview with `O(log n)` binary-search caption sync & `requestVideoFrameCallback`
- Side-by-side Source/Target localization view, Shift/FPS Retime modals, Find & Replace, Split/Merge, hotkeys
- HiDPI Canvas timeline (drag/resize cues) & IndexedDB auto-save

---

## Documentation
* [`SOP.md`](./SOP.md) — Engineering workflow, scripts, and phase checklist
* [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — Data flow diagram & folder map
* [`docs/DECISIONS.md`](./docs/DECISIONS.md) — Architecture Decision Records (ADRs)
* [`docs/GLOSSARY.md`](./docs/GLOSSARY.md) — Plain-English guide to concepts used

---

## Local Development

```bash
npm install
npm run dev
```

Verification:
```bash
npm run typecheck
npm test
npm run build
```

---

## License

MIT © 2026 [Ranjith Gowda](https://github.com/Ranjithgowda007)
