# 3D Portfolio — Jazeem Anwar V.P.

An interactive 3D portfolio built with React, TypeScript, and three.js (React Three Fiber). Explore a small "data desk" room where each object opens a section: About, Projects, Skills, Resume, Contact. Includes a lightweight 2D fallback.

**Live demo:** https://your-domain.com
**Repo:** https://github.com/your-username/3d-portfolio

## Features
- Scroll/click-driven 3D scene with smooth camera transitions
- Data-driven content (edit text in `src/data/`, no code changes)
- 2D fallback for mobile, low-power, and reduced-motion users
- Dark/light theme, keyboard navigation, accessible overlays
- Optimised assets (Draco + KTX2) and device-tier performance scaling

## Tech Stack
React · TypeScript · Vite · three.js · @react-three/fiber · drei · GSAP · Framer Motion · Zustand · Tailwind CSS

## Getting Started
```bash
# 1. Clone
git clone https://github.com/your-username/3d-portfolio.git
cd 3d-portfolio

# 2. Install
npm install

# 3. Run dev server
npm run dev

# 4. Build / preview
npm run build
npm run preview
```
Requires Node 20+.

## Scripts
| Command | Description |
|---|---|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview build |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |
| `npm run test` | Vitest unit tests |
| `npm run e2e` | Playwright tests |

## Customising Content
Edit files in `src/data/`:
- `profile.ts` — name, tagline, bio, education
- `projects.ts` — title, description, stack, links, image
- `skills.ts` — grouped skills
- `links.ts` — email, GitHub, LinkedIn

Replace `public/resume.pdf` with your resume.

## 3D Assets
Place `.glb` files in `public/models/`. Node names must match section IDs (`monitor`, `notebook`, `shelf`, `folder`, `phone`). See `DESIGN.md` for asset limits.

## Project Docs
`PRD.md` · `DESIGN.md` · `ARCHITECTURE.md` · `RULES.md` · `TODO.md` · `AGENTS.md`

## Deployment
Connect the repo to Vercel or Netlify. Build command: `npm run build`, output: `dist`.

## License
MIT © Jazeem Anwar V.P.
