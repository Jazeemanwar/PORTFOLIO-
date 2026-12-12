import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PROFILE } from '../data/profile';
import { UI_COPY } from '../data/sections';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useAppStore } from '../store/useAppStore';

const MIN_CURTAIN_HOLD_MS = 1350;
const SAFETY_RELEASE_MS = 2600;

export function IntroOverlay() {
  const section = useAppStore((s) => s.section);
  const mode = useAppStore((s) => s.mode);
  const introPhase = useAppStore((s) => s.introPhase);
  const introRunId = useAppStore((s) => s.introRunId);
  const sceneReady = useAppStore((s) => s.sceneReady);
  const startIntroReveal = useAppStore((s) => s.startIntroReveal);
  const completeIntro = useAppStore((s) => s.completeIntro);
  const skipIntro = useAppStore((s) => s.skipIntro);

  const reducedMotion = useReducedMotion();
  const [holdDoneRunId, setHoldDoneRunId] = useState(-1);
  const [safetyDoneRunId, setSafetyDoneRunId] = useState(-1);

  const shouldShowCurtain =
    mode === '3d' && section === 'hub' && introPhase === 'curtain' && !reducedMotion;

  // Ensure reduced-motion, 2D mode, or non-hub landings never stay stuck behind the intro
  useEffect(() => {
    if (introPhase !== 'done' && (reducedMotion || mode !== '3d' || section !== 'hub')) {
      completeIntro();
    }
  }, [completeIntro, introPhase, mode, reducedMotion, section]);

  // Hold title reveal long enough to read cleanly before lifting into the 3D fly-in
  useEffect(() => {
    if (!shouldShowCurtain) return;

    const holdTimer = window.setTimeout(() => {
      setHoldDoneRunId(introRunId);
    }, MIN_CURTAIN_HOLD_MS);

    const safetyTimer = window.setTimeout(() => {
      setSafetyDoneRunId(introRunId);
    }, SAFETY_RELEASE_MS);

    return () => {
      window.clearTimeout(holdTimer);
      window.clearTimeout(safetyTimer);
    };
  }, [introRunId, shouldShowCurtain]);

  useEffect(() => {
    if (!shouldShowCurtain) return;
    const minHoldElapsed = holdDoneRunId === introRunId;
    const safetyElapsed = safetyDoneRunId === introRunId;
    if (minHoldElapsed && (sceneReady || safetyElapsed)) {
      startIntroReveal();
    }
  }, [holdDoneRunId, introRunId, safetyDoneRunId, sceneReady, shouldShowCurtain, startIntroReveal]);

  const statusText = sceneReady ? UI_COPY.intro.statusEntering : UI_COPY.intro.statusPreparing;

  return (
    <AnimatePresence>
      {shouldShowCurtain ? (
        <motion.div
          key={`intro-${introRunId}`}
          role="region"
          aria-label={UI_COPY.intro.kicker}
          initial={introRunId === 0 ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.025,
            filter: 'blur(10px)',
            transition: { duration: 0.65, ease: 'easeInOut' },
          }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="void-backdrop pointer-events-none fixed inset-0 z-[25] flex items-center justify-center overflow-hidden px-6"
        >
          {/* Ambient orbital accents */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary opacity-15 blur-3xl sm:h-[28rem] sm:w-[28rem]" />
            <div className="absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/3 -translate-y-2/3 rounded-full bg-accent opacity-10 blur-3xl" />
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 24, ease: 'linear', repeat: Infinity }}
              className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[color:var(--glass-border)] opacity-55 sm:h-[26rem] sm:w-[26rem]"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 32, ease: 'linear', repeat: Infinity }}
              className="absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-primary opacity-30 sm:h-80 sm:w-80"
            />
          </div>

          <div className="relative z-10 flex max-w-xl flex-col items-center text-center">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05, ease: 'easeOut' }}
              className="inline-flex items-center gap-2 rounded-full border border-[color:var(--glass-border)] bg-[color:var(--card-bg)] px-3.5 py-1 font-mono text-[11px] font-medium tracking-wider text-accent-ink"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_8px_var(--accent)]" />
              <span>{UI_COPY.intro.kicker}</span>
              <span className="text-muted">·</span>
              <span className="text-primary-ink">{UI_COPY.intro.badge}</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16, ease: 'easeOut' }}
              className="mt-5 font-display text-4xl font-bold tracking-tight text-ink sm:text-6xl"
            >
              {PROFILE.name}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.28, ease: 'easeOut' }}
              className="mt-3 font-display text-base font-medium text-primary-ink sm:text-xl"
            >
              {PROFILE.role}
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.38, ease: 'easeOut' }}
              className="mt-2.5 max-w-md text-xs leading-relaxed text-muted sm:text-sm"
            >
              {PROFILE.tagline}
            </motion.p>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.46 }}
              className="mt-7 flex flex-col items-center gap-3"
            >
              <div className="h-0.5 w-48 overflow-hidden rounded-full bg-[color:var(--glass-border)]">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1.25, delay: 0.1, ease: 'easeInOut' }}
                  style={{ transformOrigin: 'left' }}
                  className="h-full w-full bg-gradient-to-r from-primary via-accent to-primary"
                />
              </div>

              <p aria-live="polite" className="font-mono text-[11px] text-muted">
                {statusText}
              </p>

              <button
                type="button"
                onClick={skipIntro}
                aria-label={UI_COPY.intro.skipAria}
                className="glass-panel pointer-events-auto mt-1 inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 font-mono text-xs font-medium text-ink transition hover:border-primary"
              >
                <span>{UI_COPY.intro.skipButton}</span>
                <kbd className="rounded bg-[color:var(--pill-bg)] px-1.5 py-0.5 text-[10px] text-primary-ink">
                  Esc
                </kbd>
              </button>
            </motion.div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
