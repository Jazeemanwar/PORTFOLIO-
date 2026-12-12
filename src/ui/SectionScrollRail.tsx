import { SECTIONS, UI_COPY } from '../data/sections';
import { useAppStore } from '../store/useAppStore';

export function SectionScrollRail() {
  const section = useAppStore((s) => s.section);
  const introPhase = useAppStore((s) => s.introPhase);
  const setSection = useAppStore((s) => s.setSection);

  if (introPhase !== 'done') return null;

  return (
    <>
      {/* Left vertical step rail showing scroll progress across the room items */}
      <nav
        aria-label={UI_COPY.scrollRail.ariaLabel}
        className="glass-panel fixed left-4 top-1/2 z-10 hidden -translate-y-1/2 flex-col gap-2 rounded-2xl p-2 md:flex"
      >
        {SECTIONS.map((item) => {
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              aria-current={active ? 'step' : undefined}
              title={item.label}
              className={`group flex items-center gap-2 rounded-xl px-2.5 py-1 text-left transition ${
                active
                  ? 'border border-[color:var(--glass-border-strong)] bg-[color:var(--card-hover)] text-ink'
                  : 'border border-transparent text-muted hover:bg-[color:var(--card-hover)] hover:text-ink'
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full transition ${
                  active
                    ? 'scale-125 bg-accent shadow-[0_0_8px_var(--accent)]'
                    : 'bg-muted/50 group-hover:bg-primary'
                }`}
              />
              <span className="font-mono text-[11px] font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom-right scroll cue on hub (non-overlapping with HeroOverlay) */}
      {section === 'hub' ? (
        <div className="pointer-events-none fixed bottom-3 left-1/2 z-10 -translate-x-1/2 sm:bottom-10 sm:left-auto sm:right-6 sm:translate-x-0">
          <button
            type="button"
            onClick={() => setSection('about')}
            className="glass-panel pointer-events-auto flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-xs font-medium text-ink transition hover:border-primary"
          >
            <span>{UI_COPY.hero.scrollPrompt}</span>
            <span aria-hidden="true" className="animate-bounce text-accent-ink">
              ↓
            </span>
          </button>
        </div>
      ) : null}
    </>
  );
}
