# RULES — Engineering & Contribution Rules

## 1. Code Style
- TypeScript strict mode; no `any` without a comment explaining why.
- Functional React components and hooks only.
- File naming: components `PascalCase.tsx`, hooks `useThing.ts`, utils `camelCase.ts`.
- Prettier + ESLint must pass before commit (Husky + lint-staged).

## 2. 3D / Performance Rules
- Never allocate objects (`new Vector3`, etc.) inside `useFrame`; reuse refs.
- Max 3 real-time lights; prefer baked lighting.
- Cap `dpr` at `[1, 1.5]` on low tier, `[1, 2]` otherwise.
- Every model < 1.5 MB, scene < 50k triangles, textures ≤ 1024² (user-approved exception: `public/images/room-bg.jpg` at 1248×832, < 700 KB).
- Dispose of geometries, materials, and textures on unmount.
- Use instancing for repeated meshes (particles, books).
- No post-processing on low-tier devices.

## 3. Content Rules
- All visible text lives in `src/data/`; no hard-coded copy in components.
- Every project entry needs: title, one-line summary, stack, at least one link.
- Use real, verifiable claims only; no inflated metrics.

## 4. Accessibility Rules
- Every 3D interaction must have a keyboard/DOM equivalent.
- Contrast ≥ 4.5:1; visible focus states.
- Respect `prefers-reduced-motion`.
- Images need alt text; interactive objects need labels.

## 5. Git Rules
- Branches: `feat/…`, `fix/…`, `chore/…`, `docs/…`.
- Conventional Commits: `feat: add monitor hover glow`.
- Small PRs; each PR must pass lint, tests, and build.
- Never commit secrets, `.env`, or unoptimised assets > 2 MB.

## 6. Testing Rules
- New logic in store/utils requires a unit test.
- Core flows (open section, switch mode, contact links) covered by E2E.

## 7. Dependency Rules
- Justify every new dependency in the PR; prefer drei helpers over new libs.
- Pin major versions; run `npm audit` before release.

## 8. Definition of Done
- [ ] Works in 3D and 2D modes
- [ ] Mobile checked on a real device
- [ ] Lighthouse thresholds met (see PRD)
- [ ] Docs/data updated
- [ ] No console errors/warnings
