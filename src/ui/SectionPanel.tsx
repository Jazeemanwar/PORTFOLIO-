import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { isComputerSection, SECTIONS, UI_COPY } from '../data/sections';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useAppStore } from '../store/useAppStore';
import { ArrowLeftIcon, CloseIcon } from './Icons';
import { SectionContent } from './SectionContent';

export function SectionPanel() {
  const section = useAppStore((s) => s.section);
  const setSection = useAppStore((s) => s.setSection);
  const reducedMotion = useReducedMotion();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const activeMeta = SECTIONS.find(
    (item) => item.id === section && item.id !== 'hub' && item.id !== 'projects',
  );
  const showSideDrawer = Boolean(activeMeta && section !== 'hub' && !isComputerSection(section));

  useEffect(() => {
    if (showSideDrawer) {
      closeButtonRef.current?.focus();
    }
  }, [section, showSideDrawer]);

  const liveMessage = activeMeta
    ? `${UI_COPY.panel.openedAnnouncementPrefix} ${activeMeta.label}`
    : UI_COPY.panel.returnedToDeskAnnouncement;

  return (
    <>
      <div className="sr-only" aria-live="polite">
        {liveMessage}
      </div>

      <AnimatePresence>
        {showSideDrawer && activeMeta && section !== 'hub' ? (
          <motion.aside
            key={section}
            role="dialog"
            aria-modal="false"
            aria-labelledby="section-panel-title"
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: 28, scale: 0.97, filter: 'blur(6px)' }
            }
            animate={
              reducedMotion ? { opacity: 1 } : { opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }
            }
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: 28, scale: 0.96, filter: 'blur(8px)' }
            }
            transition={{ duration: reducedMotion ? 0.05 : 0.34, ease: 'easeOut' }}
            className="glass-panel fixed bottom-0 left-0 right-0 z-10 flex max-h-[78vh] flex-col rounded-t-3xl md:bottom-10 md:left-auto md:right-6 md:top-20 md:max-h-none md:w-[410px] md:max-w-[calc(100vw-3rem)] md:rounded-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-[color:var(--glass-border)] px-5 py-4">
              <div>
                <div className="flex items-center gap-2">
                  {activeMeta.objectLabel ? (
                    <span className="rounded-lg bg-[color:var(--accent-bg)] px-2 py-0.5 font-mono text-[10px] font-medium text-accent-ink">
                      {activeMeta.objectLabel}
                    </span>
                  ) : null}
                </div>
                <h2
                  id="section-panel-title"
                  className="mt-1.5 font-display text-xl font-bold text-ink"
                >
                  {activeMeta.label}
                </h2>
                <p className="mt-0.5 text-xs text-muted">{activeMeta.description}</p>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setSection('hub')}
                aria-label={UI_COPY.panel.closePanelAria}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--card-bg)] text-ink transition hover:border-primary"
              >
                <CloseIcon />
              </button>
            </div>

            {/* Scrollable body */}
            <div data-panel-scroll="true" className="flex-1 overflow-y-auto px-5 py-4">
              <SectionContent sectionId={section} />
            </div>

            {/* Footer actions */}
            <div className="border-t border-[color:var(--glass-border)] px-5 py-3">
              <button
                type="button"
                onClick={() => setSection('hub')}
                className="inline-flex items-center gap-2 rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--card-bg)] px-3.5 py-1.5 text-xs font-medium text-ink transition hover:border-primary"
              >
                <ArrowLeftIcon className="h-3.5 w-3.5" />
                <span>{UI_COPY.panel.backToDesk}</span>
                <kbd className="rounded bg-[color:var(--pill-bg)] px-1.5 py-0.5 font-mono text-[10px] text-primary-ink">
                  Esc
                </kbd>
              </button>
            </div>
          </motion.aside>
        ) : null}
      </AnimatePresence>
    </>
  );
}
