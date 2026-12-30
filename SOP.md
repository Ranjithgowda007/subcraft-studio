# Standard Operating Procedure (SOP): `subcraft-studio`

| Field | Value |
| :--- | :--- |
| **Project** | Subcraft Studio (V1 Local-First Subtitle Editor) |
| **Repository** | `https://github.com/Ranjithgowda007/subcraft-studio` |
| **Core Engine** | [`subcraft`](https://www.npmjs.com/package/subcraft) (`^0.2.1`) |
| **Maintainer** | Ranjith Gowda (`ranjithg0507@gmail.com`) |
| **V1 Target** | Ship live on Vercel by Sunday, Jan 3 |

---

## 1. Purpose

This SOP keeps development smooth, predictable, and easy to understand while building **Subcraft Studio V1**:
1. Ship a fast, **local-first** subtitle editor powered by `subcraft` inside a Web Worker.
2. Maintain strict TypeScript safety across UI, state, and worker boundaries.
3. Document *why* each architectural choice was made in `docs/DECISIONS.md`.
4. Defer non-essential V2 features (video sync, Canvas timeline, IndexedDB) until V1 is live.

---

## 2. Prerequisites

| Tool | Minimum Version | Check |
| :--- | :--- | :--- |
| Node.js | `>= 20.0.0` | `node -v` |
| npm | `>= 10.0.0` | `npm -v` |
| Git | `>= 2.40.0` | `git --version` |

---

## 3. Available Scripts

* `npm run dev` — Start Vite dev server with HMR.
* `npm run typecheck` — Run strict TypeScript check (`tsc --noEmit`).
* `npm test` — Run Vitest unit tests once.
* `npm run test:watch` — Run Vitest in watch mode.
* `npm run build` — Production build (`dist/`).
* `npm run preview` — Preview production build locally.

---

## 4. Coding & TypeScript Rules

1. **Strict TypeScript:** `strict: true`, `noUncheckedIndexedAccess: true`, `noUnusedLocals: true`, `noUnusedParameters: true`.
2. **No `any`:** Use `unknown` with type guards or discriminated unions instead.
3. **Immutable state updates:** Never mutate `SubtitleCue[]` directly inside React components or Zustand actions.
4. **Heavy work off the main thread:** Parsing, linting, and bulk timing ops run via the Web Worker (`subcraft`).
5. **Small, focused files:** Each module does one job cleanly.

---

## 5. Git Commit Convention

Use **Conventional Commits**:
* `feat:` new feature (e.g., `feat: add typed subtitle web worker`)
* `fix:` bug fix (e.g., `fix: guard stale worker lint response`)
* `docs:` documentation updates
* `test:` unit tests
* `chore:` scaffolding, config, dependency updates

---

## 6. Phase Definition of Done (V1)

A phase is complete only when:
- [ ] Code builds cleanly (`npm run build`)
- [ ] Strict typecheck passes (`npm run typecheck`)
- [ ] Relevant tests pass (`npm test`)
- [ ] `docs/` updated (`ARCHITECTURE.md`, `DECISIONS.md`, `GLOSSARY.md`)
- [ ] 1-sentence interview check completed in our own words
- [ ] Clean git commit made
