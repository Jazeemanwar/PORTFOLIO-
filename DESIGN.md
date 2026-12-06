# DESIGN — 3D Portfolio

## 1. Concept
**"The Data Desk"** — a cozy low-poly workspace floating in a soft gradient void. Each object is a portfolio section:

| Object | Section |
|---|---|
| Monitor / laptop | Projects |
| Notebook + pen | About |
| Shelf with badges/books | Skills |
| Paper stack / folder | Resume |
| Phone / mailbox | Contact |
| Plant / lamp | Ambient, mood, theme toggle |

## 2. Visual Style
- Stylised low-poly with soft baked lighting; clean, not realistic.
- Subtle floating data particles (points) in the background to hint at data science.
- Glassmorphism panels for HTML overlays.

## 3. Color Palette
| Token | Hex | Use |
|---|---|---|
| `--bg-deep` | `#0B1020` | Background |
| `--bg-soft` | `#151B33` | Panels |
| `--primary` | `#6C8CFF` | Links, highlights |
| `--accent` | `#FFB86B` | Hover glow, CTAs |
| `--text` | `#E8ECFF` | Body text |
| `--muted` | `#9AA3C7` | Secondary text |
Light theme: invert backgrounds to `#F4F6FF` / `#FFFFFF`, keep primary/accent.

## 4. Typography
- Headings: **Space Grotesk** (600–700)
- Body: **Inter** (400–500)
- Code/tags: **JetBrains Mono**
- Scale: 14 / 16 / 20 / 28 / 40 / 64 px; line-height 1.5 body.

## 5. Layout
- Full-viewport `<canvas>` behind; HTML UI above (z-index layers: canvas 0, panels 10, nav 20, modal 30).
- Top nav: logo/name left; Sections, 2D/3D toggle, theme, mute right.
- Section panel: slides in from right on desktop (max 480 px), bottom sheet on mobile.

## 6. Camera & Motion
- Intro: dolly from far to hub position (2 s, ease-out).
- Click object → camera eases to preset position/target (1.2 s, `power2.inOut`).
- Idle: slow orbit sway (±3°) and floating objects.
- Hover: object scales 1.05 + emissive glow + cursor pointer + tooltip label.
- Esc / Back returns camera to hub.
- Reduced motion: no sway, instant cuts with fade.

## 7. Lighting
- 1 hemisphere light + 1 directional (soft shadow) + baked AO. Max 3 real-time lights.

## 8. Components (UI)
`Navbar`, `Loader`, `SectionPanel`, `ProjectCard`, `SkillGroup`, `ContactLinks`, `ModeToggle`, `Tooltip3D`, `Footer`.

## 9. Accessibility
- All 3D interactions mirrored in nav + keyboard.
- Visible focus rings; contrast ≥ 4.5:1.
- `aria-live` announcement when a section opens.
- Alt text / labels for every interactive object.

## 10. Responsive
| Breakpoint | Behavior |
|---|---|
| ≥ 1024 px | Full 3D, side panels |
| 640–1023 px | 3D with reduced effects, bottom sheet |
| < 640 px | Default to lightweight 3D or 2D fallback |

## 11. Asset Guidelines
- Models: `.glb`, Draco-compressed, < 1.5 MB each, < 50k tris total scene.
- Textures: 1024² max, KTX2/WebP.
- Naming: `object_name.glb`, nodes named to match section IDs (`monitor`, `notebook`…).
