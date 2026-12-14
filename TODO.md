# TODO — 3D Portfolio

Legend: `[ ]` todo · `[~]` in progress · `[x]` done

## Phase 0 — Planning
- [~] Finalise name, tagline, bio, and project list (`src/data/profile.ts`, `src/data/projects.ts`) (`profile.ts` intro copy and `projects.ts` populated from GitHub; `location`/`institution` in `profile.ts` still have `TODO:` items)
- [ ] Collect links (GitHub, LinkedIn, email) and replace `public/resume.pdf`
- [x] Sketch room layout and section-to-object mapping
- [ ] Choose domain name

## Phase 1 — Setup
- [x] Init Vite + React + TS repo
- [x] Add Tailwind, R3F, drei, GSAP, Framer Motion, Zustand
- [~] Configure ESLint, Prettier, Husky, lint-staged (ESLint + Prettier configured)
- [x] Create folder structure from ARCHITECTURE.md
- [x] Add `tokens.css` with design palette + fonts
- [ ] Set up GitHub repo + CI (lint, test, build)

## Phase 2 — 3D Foundation
- [x] Base `<Canvas>` with lighting and background
- [x] Loader fallback (`Loader.tsx` for lazy 3D Canvas without pulling Three into 2D bundle)
- [x] Model or block-out the room (procedural low-poly "Data Desk" in `Room.tsx` + `Interactives.tsx`)
- [x] Place interactive objects with named nodes (`monitor`, `notebook`, `shelf`, `folder`, `phone`, `lamp`)
- [x] Hover glow + tooltip + cursor change
- [x] `CameraRig` with presets and GSAP transitions
- [x] Floating data-particle background (`Particles.tsx` using `InstancedMesh`)

## Phase 3 — UI & Content
- [x] Zustand store (`section`, `mode`, `theme`, `muted`)
- [x] Navbar + hash routing sync
- [x] `SectionPanel` shell (desktop side / mobile sheet)
- [x] About section
- [x] Projects section + `ProjectCard`
- [x] Skills section
- [x] Resume section (view/download)
- [x] Contact section

## Phase 4 — Fallback & Polish
- [x] `useDeviceTier`, `useReducedMotion`, WebGL detection
- [x] `Fallback2D` using same data files
- [x] 2D/3D toggle in navbar
- [x] Dark/light theme
- [x] Optional ambient audio + mute
- [x] Page transitions and micro-interactions
- [x] Website intro title reveal + camera fly-in (`IntroOverlay.tsx`, `CameraRig.tsx`)
- [x] Inside-computer 3D projects & skills video reel (`ComputerInterior.tsx`, `MonitorTheater.tsx`)

## Phase 5 — Quality
- [x] Keyboard navigation + focus management
- [~] Accessibility audit (axe, screen reader pass) (`aria-live`, landmarks, focus states added)
- [~] Performance pass: compress assets, lazy-load, check FPS (3D chunk lazy-loaded, instanced meshes; real-device FPS pending)
- [~] Unit tests (store, utils) + Playwright E2E (Vitest passing; Playwright spec added)
- [ ] Cross-browser + real-device testing

## Phase 6 — Launch
- [~] SEO: title, meta, Open Graph image, favicon (`og-image.svg`, `favicon.svg`, meta tags added)
- [ ] Deploy to Vercel/Netlify, connect domain
- [ ] Add analytics (optional)
- [ ] Share on LinkedIn, GitHub profile README, resume

## Backlog
- [ ] Project detail pages with charts/notebook previews
- [ ] Blog (MDX)
- [ ] Easter eggs / mini interactions
- [ ] Localisation
