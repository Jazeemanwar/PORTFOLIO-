import { PROFILE } from '../data/profile';
import { UI_COPY } from '../data/sections';
import { useAppStore } from '../store/useAppStore';

export function HeroOverlay() {
  const section = useAppStore((s) => s.section);
  const setSection = useAppStore((s) => s.setSection);

  if (section !== 'hub') return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-12 z-10 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="glass-panel pointer-events-auto max-w-md rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-[color:var(--accent-bg)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-accent-ink">
              {UI_COPY.hero.kicker}
            </span>
            <span className="font-mono text-[11px] text-muted">{PROFILE.availability}</span>
          </div>

          <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {PROFILE.name}
          </h1>
          <p className="mt-1 text-sm font-medium text-primary-ink">{PROFILE.role}</p>
          <p className="mt-2 text-sm text-muted">{PROFILE.tagline}</p>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSection('projects')}
              className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
            >
              {UI_COPY.hero.primaryCta}
            </button>
            <button
              type="button"
              onClick={() => setSection('about')}
              className="rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--card-bg)] px-4 py-2 text-xs font-semibold text-ink transition hover:border-primary"
            >
              {UI_COPY.hero.secondaryCta}
            </button>
          </div>

          <p className="mt-3 font-mono text-[11px] text-muted">{UI_COPY.hero.exploreHint}</p>
        </div>
      </div>
    </div>
  );
}
