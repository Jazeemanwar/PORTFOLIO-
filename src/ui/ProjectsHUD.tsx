import { AnimatePresence, motion } from 'framer-motion';
import { PROJECTS } from '../data/projects';
import { UI_COPY } from '../data/sections';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useAppStore } from '../store/useAppStore';
import { PROJECT_ORBITS } from '../three/galaxyOrbits';
import { ArrowLeftIcon, CloseIcon, ExternalLinkIcon } from './Icons';

export function ProjectsHUD() {
  const section = useAppStore((s) => s.section);
  const introPhase = useAppStore((s) => s.introPhase);
  const selectedProjectId = useAppStore((s) => s.selectedProjectId);
  const setSelectedProjectId = useAppStore((s) => s.setSelectedProjectId);
  const setSection = useAppStore((s) => s.setSection);
  const reducedMotion = useReducedMotion();

  if (section !== 'projects' || introPhase !== 'done') return null;

  const activeProject = PROJECTS.find((p) => p.id === selectedProjectId) ?? null;

  return (
    <>
      <div className="sr-only" aria-live="polite">
        {activeProject
          ? `${UI_COPY.projectsGalaxy.projectLabelPrefix} ${activeProject.title}`
          : UI_COPY.projectsGalaxy.overviewButton}
      </div>

      {/* Floating Frosted Glass Project Modal beside the zoomed-in 3D planet */}
      <AnimatePresence>
        {activeProject ? (
          <motion.div
            key={activeProject.id}
            role="dialog"
            aria-modal="false"
            aria-labelledby="galaxy-project-title"
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: 24, scale: 0.96, filter: 'blur(6px)' }
            }
            animate={
              reducedMotion ? { opacity: 1 } : { opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }
            }
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: 24, scale: 0.96, filter: 'blur(6px)' }
            }
            transition={{ duration: reducedMotion ? 0.05 : 0.3, ease: 'easeOut' }}
            className="glass-panel fixed bottom-28 left-4 right-4 z-20 rounded-2xl p-5 text-left md:bottom-auto md:left-auto md:right-10 md:top-1/2 md:w-96 md:-translate-y-1/2"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-accent-ink">
                    {UI_COPY.projectsGalaxy.projectLabelPrefix}
                  </span>
                  <span className="font-mono text-[10px] text-muted">{activeProject.year}</span>
                </div>
                <h2
                  id="galaxy-project-title"
                  className="mt-1 font-display text-lg font-bold text-ink"
                >
                  {activeProject.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProjectId(null)}
                aria-label={UI_COPY.projectsGalaxy.closeProjectAria}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[color:var(--glass-border)] bg-[color:var(--card-bg)] text-ink transition hover:border-primary"
              >
                <CloseIcon className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="mt-2.5 text-sm leading-relaxed text-muted">{activeProject.summary}</p>

            <ul className="mt-3.5 flex flex-wrap gap-1.5" aria-label="Technology stack">
              {activeProject.stack.map((tech) => (
                <li
                  key={tech}
                  className="rounded-lg bg-[color:var(--pill-bg)] px-2.5 py-0.5 font-mono text-[11px] text-primary-ink"
                >
                  {tech}
                </li>
              ))}
            </ul>

            <div className="mt-4 flex flex-wrap gap-2.5">
              {activeProject.links.map((link) => (
                <a
                  key={link.label}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                    link.kind === 'demo'
                      ? 'bg-primary text-white hover:opacity-90'
                      : 'border border-[color:var(--glass-border-strong)] bg-[color:var(--card-bg)] text-ink hover:border-primary'
                  }`}
                >
                  <span>{link.label}</span>
                  <ExternalLinkIcon className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Bottom Planet Selector & Exit Dock */}
      <div className="pointer-events-none fixed inset-x-0 bottom-10 z-10 flex flex-col items-center gap-2 px-4">
        <div className="glass-panel pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 rounded-2xl p-1.5">
          <button
            type="button"
            onClick={() => setSelectedProjectId(null)}
            className={`rounded-xl px-3 py-1 font-mono text-xs font-medium transition ${
              selectedProjectId === null
                ? 'bg-primary text-white'
                : 'text-muted hover:bg-[color:var(--card-hover)] hover:text-ink'
            }`}
          >
            {UI_COPY.projectsGalaxy.overviewButton}
          </button>

          {PROJECTS.slice(0, PROJECT_ORBITS.length).map((project) => {
            const active = selectedProjectId === project.id;
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => setSelectedProjectId(project.id)}
                className={`max-w-[160px] truncate rounded-xl px-3 py-1 font-display text-xs font-medium transition ${
                  active
                    ? 'border border-[color:var(--glass-border-strong)] bg-[color:var(--accent-bg)] text-accent-ink'
                    : 'text-muted hover:bg-[color:var(--card-hover)] hover:text-ink'
                }`}
              >
                {project.title}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setSection('hub')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--card-bg)] px-3 py-1 text-xs font-medium text-ink transition hover:border-primary"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            <span>{UI_COPY.projectsGalaxy.backToDeskButton}</span>
          </button>
        </div>

        <p className="font-mono text-[10px] text-muted">{UI_COPY.projectsGalaxy.exploreHint}</p>
      </div>
    </>
  );
}
