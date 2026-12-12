import { LINKS } from '../data/links';
import { PROFILE } from '../data/profile';
import { PANEL_SECTIONS, UI_COPY } from '../data/sections';
import { useAppStore, type ModeReason } from '../store/useAppStore';
import { CubeIcon } from '../ui/Icons';
import { SectionContent } from '../ui/SectionContent';

interface Fallback2DProps {
  webglSupported: boolean;
  onEnable3D: () => void;
}

function getReasonNotice(reason: ModeReason): string | null {
  switch (reason) {
    case 'auto-reduced-motion':
      return UI_COPY.fallback.autoNoticeReducedMotion;
    case 'auto-no-webgl':
      return UI_COPY.fallback.autoNoticeNoWebGL;
    case 'auto-low-tier':
      return UI_COPY.fallback.autoNoticeLowTier;
    default:
      return null;
  }
}

export function Fallback2D({ webglSupported, onEnable3D }: Fallback2DProps) {
  const modeReason = useAppStore((s) => s.modeReason);
  const setSection = useAppStore((s) => s.setSection);

  const notice = getReasonNotice(modeReason);
  const year = new Date().getFullYear();

  return (
    <main id="main-content" className="void-backdrop min-h-screen px-4 pb-16 pt-24 sm:px-6">
      <div className="mx-auto max-w-4xl space-y-8">
        {/* Hero Card */}
        <section className="glass-panel rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="rounded-lg bg-[color:var(--accent-bg)] px-2.5 py-1 font-mono text-xs font-medium text-accent-ink">
              {UI_COPY.fallback.badge}
            </span>

            {webglSupported ? (
              <button
                type="button"
                onClick={onEnable3D}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white transition hover:opacity-90"
              >
                <CubeIcon className="h-4 w-4" />
                <span>{UI_COPY.fallback.switchTo3D}</span>
              </button>
            ) : null}
          </div>

          {notice ? <p className="mt-3 font-mono text-xs text-muted">{notice}</p> : null}

          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl">
            {PROFILE.name}
          </h1>
          <p className="mt-2 text-base font-medium text-primary-ink sm:text-lg">{PROFILE.role}</p>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            {PROFILE.tagline}
          </p>

          <div className="mt-5 flex flex-wrap gap-2 text-xs text-muted">
            {PROFILE.location ? (
              <span className="rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--card-bg)] px-3 py-1 font-mono">
                {PROFILE.location}
              </span>
            ) : null}
            <span className="rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--card-bg)] px-3 py-1 font-mono">
              {PROFILE.availability}
            </span>
          </div>
        </section>

        {/* All portfolio sections driven by src/data/* */}
        {PANEL_SECTIONS.map((sec) => {
          if (sec.id === 'hub') return null;
          return (
            <section
              key={sec.id}
              id={`section-${sec.id}`}
              aria-labelledby={`heading-${sec.id}`}
              className="glass-panel scroll-mt-24 rounded-3xl p-6 sm:p-8"
              onFocus={() => setSection(sec.id)}
            >
              <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-[color:var(--glass-border)] pb-3">
                <div>
                  <h2 id={`heading-${sec.id}`} className="font-display text-2xl font-bold text-ink">
                    {sec.label}
                  </h2>
                  <p className="mt-0.5 text-xs text-muted">{sec.description}</p>
                </div>
                {sec.objectLabel ? (
                  <span className="rounded-lg bg-[color:var(--pill-bg)] px-2.5 py-0.5 font-mono text-[11px] text-primary-ink">
                    {sec.objectLabel}
                  </span>
                ) : null}
              </div>

              <SectionContent sectionId={sec.id} />
            </section>
          );
        })}

        <footer className="pb-4 text-center font-mono text-xs text-muted">
          © {year} {LINKS.copyrightName} · {UI_COPY.footer.builtWith}
        </footer>
      </div>
    </main>
  );
}
