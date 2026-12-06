# TODO — 3D Portfolio

Legend: `[ ]` todo · `[~]` in progress · `[x]` done

## Phase 0 — Planning
- [ ] Finalise name, tagline, bio, and project list
- [ ] Collect links (GitHub, LinkedIn, email) and resume PDF
- [ ] Sketch room layout and section-to-object mapping
- [ ] Choose domain name

## Phase 1 — Setup
- [ ] Init Vite + React + TS repo
- [ ] Add Tailwind, R3F, drei, GSAP, Framer Motion, Zustand
- [ ] Configure ESLint, Prettier, Husky, lint-staged
- [ ] Create folder structure from ARCHITECTURE.md
- [ ] Add `tokens.css` with design palette + fonts
- [ ] Set up GitHub repo + CI (lint, test, build)

## Phase 2 — 3D Foundation
- [ ] Base `<Canvas>` with lighting and background
- [ ] Loader with progress (`useProgress`)
- [ ] Model or block-out the room (Blender → `.glb`, Draco)
- [ ] Place interactive objects with named nodes
- [ ] Hover glow + tooltip + cursor change
- [ ] `CameraRig` with presets and GSAP transitions
- [ ] Floating data-particle background

## Phase 3 — UI & Content
- [ ] Zustand store (`section`, `mode`, `theme`, `muted`)
- [ ] Navbar + hash routing sync
- [ ] `SectionPanel` shell (desktop side / mobile sheet)
- [ ] About section
- [ ] Projects section + `ProjectCard`
- [ ] Skills section
- [ ] Resume section (view/download)
- [ ] Contact section

## Phase 4 — Fallback & Polish
- [ ] `useDeviceTier`, `useReducedMotion`, WebGL detection
- [ ] `Fallback2D` using same data files
- [ ] 2D/3D toggle in navbar
- [ ] Dark/light theme
- [ ] Optional ambient audio + mute
- [ ] Page transitions and micro-interactions

## Phase 5 — Quality
- [ ] Keyboard navigation + focus management
- [ ] Accessibility audit (axe, screen reader pass)
- [ ] Performance pass: compress assets, lazy-load, check FPS
- [ ] Unit tests (store, utils) + Playwright E2E
- [ ] Cross-browser + real-device testing

## Phase 6 — Launch
- [ ] SEO: title, meta, Open Graph image, favicon
- [ ] Deploy to Vercel/Netlify, connect domain
- [ ] Add analytics (optional)
- [ ] Share on LinkedIn, GitHub profile README, resume

## Backlog
- [ ] Project detail pages with charts/notebook previews
- [ ] Blog (MDX)
- [ ] Easter eggs / mini interactions
- [ ] Localisation
