import { UI_COPY } from '../data/sections';
import type { RenderMode } from '../store/useAppStore';
import { CubeIcon, LayoutIcon } from './Icons';

interface ModeToggleProps {
  mode: RenderMode;
  onSelectMode: (mode: RenderMode) => void;
  webglSupported: boolean;
}

export function ModeToggle({ mode, onSelectMode, webglSupported }: ModeToggleProps) {
  return (
    <div
      role="group"
      aria-label={UI_COPY.nav.modeToggleAria}
      className="inline-flex items-center rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--card-bg)] p-0.5 text-xs font-medium"
    >
      <button
        type="button"
        disabled={!webglSupported}
        onClick={() => onSelectMode('3d')}
        aria-pressed={mode === '3d'}
        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 transition ${
          mode === '3d'
            ? 'bg-primary text-white shadow-sm'
            : 'text-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-45'
        }`}
      >
        <CubeIcon className="h-3.5 w-3.5" />
        <span>{UI_COPY.nav.mode3D}</span>
      </button>
      <button
        type="button"
        onClick={() => onSelectMode('2d')}
        aria-pressed={mode === '2d'}
        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 transition ${
          mode === '2d' ? 'bg-primary text-white shadow-sm' : 'text-muted hover:text-ink'
        }`}
      >
        <LayoutIcon className="h-3.5 w-3.5" />
        <span>{UI_COPY.nav.mode2D}</span>
      </button>
    </div>
  );
}
