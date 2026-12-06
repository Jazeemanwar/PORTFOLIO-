# AGENTS.md — Instructions for AI Coding Agents

This file tells AI assistants (Claude Code, Copilot, Cursor, etc.) how to work in this repo. Read `PRD.md`, `DESIGN.md`, `ARCHITECTURE.md`, `RULES.md`, and `TODO.md` before making changes.

## Project Summary
A React + TypeScript + three.js (React Three Fiber) 3D portfolio. Content is data-driven from `src/data/`. A 2D fallback must always work.

## Commands
```bash
npm install        # install deps
npm run dev        # dev server
npm run build      # production build (must pass)
npm run lint       # must pass
npm run test       # unit tests (must pass)
npm run e2e        # Playwright
```

## Working Agreement
1. **Plan first.** Pick one unchecked item from `TODO.md`; state your plan briefly before coding.
2. **Small changes.** One feature/fix per change; keep diffs focused.
3. **Follow the docs.** Folder layout from `ARCHITECTURE.md`, visuals from `DESIGN.md`, constraints from `RULES.md`.
4. **Update docs.** Tick `TODO.md` items; update README/docs if behavior changes.
5. **Verify.** Run lint, tests, and build before declaring done.

## Do
- Keep text in `src/data/*`, not in components.
- Reuse refs/vectors inside `useFrame`.
- Mirror every 3D interaction with a DOM/keyboard path.
- Use design tokens (`tokens.css`) — no hard-coded colors.
- Add unit tests for new store/util logic.
- Ask the user before adding a new dependency.

## Don't
- Don't add heavy assets (> 1.5 MB models, > 1024² textures) without compression.
- Don't add post-processing for low-tier devices.
- Don't remove or break the 2D fallback.
- Don't commit secrets, large binaries, or generated `dist/`.
- Don't invent portfolio content (projects, metrics, experience) — use placeholders marked `TODO:` and ask the user.
- Don't change the palette, fonts, or core concept without approval.

## Key Files
| Purpose | Path |
|---|---|
| App state | `src/store/useAppStore.ts` |
| Camera presets | `src/three/cameraPresets.ts` |
| 3D scene | `src/three/Scene.tsx` |
| Section panels | `src/ui/SectionPanel.tsx` |
| Content | `src/data/*.ts` |
| Fallback | `src/fallback/Fallback2D.tsx` |

## Section IDs (must stay consistent)
`hub`, `about`, `projects`, `skills`, `resume`, `contact` — used in store, URL hash, camera presets, and GLB node names.

## Commit Style
Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`).

## When Unsure
Stop and ask. Prefer a clarifying question over a large speculative change.
