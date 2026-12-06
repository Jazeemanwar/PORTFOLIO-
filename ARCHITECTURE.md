# ARCHITECTURE — 3D Portfolio

## 1. Tech Stack
| Layer | Choice | Why |
|---|---|---|
| Build | Vite + TypeScript | Fast dev, typed |
| UI | React 18 | Component model |
| 3D | three.js + @react-three/fiber + @react-three/drei | Declarative 3D, helpers |
| Animation | GSAP (camera) + Framer Motion (UI) | Smooth timelines |
| State | Zustand | Tiny, works across canvas/DOM |
| Styling | Tailwind CSS + CSS variables | Fast, themeable |
| Routing | React Router (hash/section based) | Deep links |
| Deploy | Vercel / Netlify | Free, CDN |
| Quality | ESLint, Prettier, Vitest, Playwright | Consistency |

## 2. High-Level Diagram
```
 index.html
    └─ main.tsx
        └─ <App>
            ├─ <Canvas>  (R3F)         ← 3D layer
            │    ├─ <Scene>
            │    │    ├─ <Room/>  (GLTF)
            │    │    ├─ <Interactives/>  (hover/click)
            │    │    ├─ <Particles/>
            │    │    └─ <CameraRig/>
            │    └─ <Effects/> (optional, desktop only)
            ├─ <UIOverlay>            ← DOM layer
            │    ├─ <Navbar/>
            │    ├─ <SectionPanel/>
            │    └─ <Loader/>
            └─ <Fallback2D/>          ← no-WebGL / low-power
```

## 3. Folder Structure
```
3d-portfolio/
├─ public/
│  ├─ models/        # .glb (Draco)
│  ├─ textures/
│  ├─ resume.pdf
│  └─ og-image.png
├─ src/
│  ├─ main.tsx
│  ├─ App.tsx
│  ├─ three/
│  │  ├─ Scene.tsx
│  │  ├─ Room.tsx
│  │  ├─ Interactives.tsx
│  │  ├─ CameraRig.tsx
│  │  ├─ Particles.tsx
│  │  └─ cameraPresets.ts
│  ├─ ui/
│  │  ├─ Navbar.tsx
│  │  ├─ SectionPanel.tsx
│  │  ├─ ProjectCard.tsx
│  │  └─ Loader.tsx
│  ├─ fallback/Fallback2D.tsx
│  ├─ data/
│  │  ├─ profile.ts
│  │  ├─ projects.ts
│  │  ├─ skills.ts
│  │  └─ links.ts
│  ├─ store/useAppStore.ts
│  ├─ hooks/ (useDeviceTier, useReducedMotion)
│  ├─ styles/ (globals.css, tokens.css)
│  └─ utils/
├─ tests/
├─ docs/ (these .md files)
└─ vite.config.ts
```

## 4. State Model (Zustand)
```ts
type SectionId = 'hub' | 'about' | 'projects' | 'skills' | 'resume' | 'contact';
interface AppState {
  section: SectionId;
  mode: '3d' | '2d';
  theme: 'dark' | 'light';
  muted: boolean;
  hovered: string | null;
  setSection(s: SectionId): void;
  setMode(m: '3d' | '2d'): void;
  toggleTheme(): void;
}
```
Single source of truth: `section` drives both camera target and panel content.

## 5. Data Flow
1. User clicks 3D object **or** nav item → `setSection(id)`.
2. `CameraRig` subscribes to `section` → GSAP tweens to `cameraPresets[id]`.
3. `SectionPanel` subscribes → renders content from `src/data/*`.
4. URL hash updates (`#projects`) for shareable links.

## 6. Performance Strategy
- Lazy-load Canvas and models (`React.lazy`, `useGLTF.preload` for hub only).
- Device tiering (`useDeviceTier`): cap `dpr` (1–1.5 on low tier), disable post-processing, reduce particles.
- Use `frameloop="demand"` when idle, instancing for particles, baked lighting.
- Dispose geometries/materials on unmount; avoid per-frame allocations.
- Compress: Draco (geometry), KTX2/WebP (textures), gzip/brotli via host.

## 7. Fallback Logic
```
if (!webglSupported || prefersReducedMotion || tier === 'low' || userChose2D) → <Fallback2D/>
else → <Canvas/>
```
Both modes read the same `data/` files.

## 8. Testing
- Unit: store, utils, data validators (Vitest).
- E2E: nav flow, fallback mode, contact links (Playwright).
- Manual: real-device FPS check, Lighthouse CI.

## 9. Deployment
- GitHub → Vercel auto-deploy on `main`; preview deploys on PRs.
- Env: none required in v1. Analytics via Plausible/Umami script (optional).

## 10. Future Extensions
- Blog (MDX), project detail routes, notebook/chart embeds, CMS (Sanity/Notion).
