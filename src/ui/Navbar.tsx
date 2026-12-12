import { useState } from 'react';
import { PROFILE } from '../data/profile';
import { PANEL_SECTIONS, UI_COPY, type SectionId } from '../data/sections';
import { useAppStore, type RenderMode } from '../store/useAppStore';
import { CloseIcon, MenuIcon, MoonIcon, SunIcon, VolumeOffIcon, VolumeOnIcon } from './Icons';
import { ModeToggle } from './ModeToggle';

interface NavbarProps {
  webglSupported: boolean;
  onUserModeChange: (mode: RenderMode) => void;
}

export function Navbar({ webglSupported, onUserModeChange }: NavbarProps) {
  const section = useAppStore((s) => s.section);
  const mode = useAppStore((s) => s.mode);
  const theme = useAppStore((s) => s.theme);
  const muted = useAppStore((s) => s.muted);
  const setSection = useAppStore((s) => s.setSection);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const toggleMuted = useAppStore((s) => s.toggleMuted);

  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelectSection = (id: SectionId) => {
    setSection(id);
    setMobileOpen(false);
    if (mode === '2d') {
      const target = document.getElementById(`section-${id}`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  return (
    <header className="fixed left-0 right-0 top-0 z-20 px-4 pt-3 sm:px-6">
      <nav
        aria-label="Primary Navigation"
        className="glass-panel mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-2xl px-4 py-2.5"
      >
        <button
          type="button"
          onClick={() => handleSelectSection('hub')}
          className="flex items-center gap-2.5 rounded-xl px-1.5 py-1 text-left transition hover:bg-[color:var(--card-hover)]"
        >
          <span
            aria-hidden="true"
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-[color:var(--pill-bg)] font-mono text-xs font-semibold text-primary-ink"
          >
            {PROFILE.initials}
          </span>
          <div className="leading-tight">
            <span className="block font-display text-sm font-bold text-ink">{PROFILE.name}</span>
            <span className="hidden font-mono text-[11px] text-muted sm:block">
              {PROFILE.shortName}
            </span>
          </div>
        </button>

        {/* Desktop section links */}
        <ul className="hidden items-center gap-1 md:flex">
          {PANEL_SECTIONS.map((item) => {
            const active = section === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleSelectSection(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-xl px-3 py-1.5 text-sm font-medium transition ${
                    active
                      ? 'border border-[color:var(--glass-border-strong)] bg-[color:var(--card-hover)] text-ink shadow-sm'
                      : 'border border-transparent text-muted hover:bg-[color:var(--card-hover)] hover:text-ink'
                  }`}
                >
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <ModeToggle mode={mode} onSelectMode={onUserModeChange} webglSupported={webglSupported} />

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? UI_COPY.nav.themeToLight : UI_COPY.nav.themeToDark}
            title={theme === 'dark' ? UI_COPY.nav.themeToLight : UI_COPY.nav.themeToDark}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--card-bg)] text-ink transition hover:border-primary"
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>

          <button
            type="button"
            onClick={toggleMuted}
            aria-label={muted ? UI_COPY.nav.unmuteAria : UI_COPY.nav.muteAria}
            title={muted ? UI_COPY.nav.unmuteAria : UI_COPY.nav.muteAria}
            className={`flex h-8 w-8 items-center justify-center rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--card-bg)] transition hover:border-primary ${
              muted ? 'text-muted' : 'text-accent-ink'
            }`}
          >
            {muted ? <VolumeOffIcon /> : <VolumeOnIcon />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? UI_COPY.nav.menuCloseLabel : UI_COPY.nav.menuOpenLabel}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--card-bg)] text-ink md:hidden"
          >
            {mobileOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </nav>

      {/* Mobile collapsible menu */}
      {mobileOpen ? (
        <div className="glass-panel mx-auto mt-2 max-w-6xl rounded-2xl p-3 md:hidden">
          <ul className="grid grid-cols-2 gap-2">
            {PANEL_SECTIONS.map((item) => {
              const active = section === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectSection(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full rounded-xl px-3 py-2 text-left text-sm font-medium transition ${
                      active
                        ? 'bg-[color:var(--pill-bg)] text-primary-ink'
                        : 'bg-[color:var(--card-bg)] text-ink hover:bg-[color:var(--card-hover)]'
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </header>
  );
}
