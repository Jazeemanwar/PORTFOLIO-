import { useState } from 'react';
import { motion } from 'framer-motion';
import { PROFILE } from '../data/profile';
import { UI_COPY } from '../data/sections';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useAppStore } from '../store/useAppStore';
import { CloseIcon, ReplayIcon } from './Icons';

export function HeroOverlay() {
  const section = useAppStore((s) => s.section);
  const introPhase = useAppStore((s) => s.introPhase);
  const setSection = useAppStore((s) => s.setSection);
  const replayIntro = useAppStore((s) => s.replayIntro);
  const reducedMotion = useReducedMotion();
  const [minimized, setMinimized] = useState(false);

  if (section !== 'hub' || introPhase !== 'done') return null;

  if (minimized) {
    return (
      <div className="pointer-events-none fixed bottom-14 left-4 z-10 sm:bottom-10 sm:left-6">
        <button
          type="button"
          onClick={() => setMinimized(false)}
          className="glass-panel pointer-events-auto rounded-xl px-3.5 py-2 font-mono text-xs font-medium text-ink transition hover:border-primary"
        >
          {PROFILE.name} · {UI_COPY.hero.showCardLabel}
        </button>
      </div>
    );
  }

  return (
    <motion.div
      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0.01 : 0.45, ease: 'easeOut' }}
      className="pointer-events-none fixed inset-x-0 bottom-14 z-10 px-4 sm:bottom-10 sm:px-6"
    >
      <div className="mx-auto max-w-6xl">
        <div className="glass-panel pointer-events-auto relative max-w-xs rounded-2xl p-4 sm:max-w-sm sm:p-5">
          <div className="absolute right-3 top-3 flex items-center gap-1.5">
            {!reducedMotion ? (
              <button
                type="button"
                onClick={replayIntro}
                aria-label={UI_COPY.intro.replayAria}
                title={UI_COPY.intro.replayLabel}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-[color:var(--glass-border)] bg-[color:var(--card-bg)] text-muted transition hover:border-primary hover:text-ink"
              >
                <ReplayIcon className="h-3.5 w-3.5" />
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setMinimized(true)}
              aria-label={UI_COPY.hero.hideCardAria}
              title={UI_COPY.hero.hideCardAria}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-[color:var(--glass-border)] bg-[color:var(--card-bg)] text-muted transition hover:border-primary hover:text-ink"
            >
              <CloseIcon className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 pr-16">
            <span className="rounded-lg bg-[color:var(--accent-bg)] px-2 py-0.5 font-mono text-[10px] font-medium text-accent-ink">
              {UI_COPY.hero.kicker}
            </span>
            <span className="font-mono text-[10px] text-muted">{PROFILE.availability}</span>
          </div>

          <h1 className="mt-2.5 font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
            {PROFILE.name}
          </h1>
          <p className="mt-0.5 text-xs font-medium text-primary-ink sm:text-sm">{PROFILE.role}</p>
          <p className="mt-1.5 text-xs text-muted">{PROFILE.tagline}</p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSection('projects')}
              className="rounded-xl bg-primary px-3.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
            >
              {UI_COPY.hero.primaryCta}
            </button>
            <button
              type="button"
              onClick={() => setSection('about')}
              className="rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--card-bg)] px-3.5 py-1.5 text-xs font-semibold text-ink transition hover:border-primary"
            >
              {UI_COPY.hero.secondaryCta}
            </button>
          </div>

          <p className="mt-2.5 font-mono text-[10px] text-muted">{UI_COPY.hero.exploreHint}</p>
        </div>
      </div>
    </motion.div>
  );
}
