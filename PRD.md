# PRD — 3D Portfolio

## 1. Overview
An interactive 3D portfolio website that presents Jazeem Anwar V.P. as an aspiring data scientist / software engineer. Visitors explore a small 3D scene (a "desk room") where each object opens a portfolio section. A fast 2D fallback guarantees the content is always accessible.

## 2. Goals
- Make a memorable first impression for recruiters and internship reviewers.
- Show real projects, skills, and contact info within 60 seconds of landing.
- Demonstrate front-end, 3D, and performance skills through the site itself.

## 3. Non-Goals
- No CMS, no user accounts, no backend in v1.
- No heavy game-like mechanics (physics, multiplayer).

## 4. Target Users
| User | Need |
|---|---|
| Recruiter / hiring manager | Skim skills, projects, resume, contact quickly |
| Professor / mentor | See depth of project work |
| Peers / hackathon teams | Discover collaboration and links |

## 5. Core Features (MVP)
1. **Landing scene** — loader, camera intro, name + role headline.
2. **Hub scene** — 3D room; hover highlights objects, click moves camera to them.
3. **Sections** (HTML overlay panels):
   - About — short bio, education (B.Tech CSE, Data Science), goals
   - Projects — cards with title, stack, description, repo/demo links
   - Skills — grouped (Languages, Data/ML, Web, Tools)
   - Resume — view/download PDF
   - Contact — email, GitHub, LinkedIn
4. **Navigation** — click objects, top nav, keyboard (Tab/Enter/Esc).
5. **2D fallback mode** — auto for mobile/low-power/reduced-motion; toggle in UI.
6. **Audio** — optional, off by default, mute toggle.

## 6. Nice-to-Have (v1.1)
- Project detail pages with charts/notebook previews
- Dark/light scene lighting
- Easter egg interactions
- Analytics (privacy-friendly)

## 7. Functional Requirements
- FR1: Every section's content must be reachable without WebGL.
- FR2: Camera transitions < 1.5 s and interruptible.
- FR3: Content is data-driven from `src/data/*.ts` (no hard-coded text in components).
- FR4: Contact links open correctly (mailto, external in new tab).

## 8. Non-Functional Requirements
- Lighthouse: Performance ≥ 85 desktop / ≥ 70 mobile; Accessibility ≥ 95.
- Initial load < 3 s on 4G; 3D assets total < 5 MB (Draco/KTX2 compressed).
- 60 fps desktop, ≥ 30 fps mid-range mobile.
- Respects `prefers-reduced-motion`.
- Works on latest Chrome, Edge, Safari, Firefox.

## 9. Success Metrics
- Avg. session > 60 s; > 40% of visitors open Projects.
- Resume downloads / contact clicks tracked monthly.
- Zero critical accessibility issues.

## 10. Milestones
| Phase | Deliverable |
|---|---|
| M1 | Repo, tooling, base scene, routing |
| M2 | Room model + interactions + camera system |
| M3 | Content panels + data files |
| M4 | 2D fallback, a11y, performance pass |
| M5 | Deploy, domain, analytics, launch |

## 11. Risks
| Risk | Mitigation |
|---|---|
| Heavy assets slow load | Compress, lazy-load, LOD, fallback mode |
| Mobile GPU limits | Cap DPR, fewer lights, baked textures |
| Scope creep | Strict MVP list above |
