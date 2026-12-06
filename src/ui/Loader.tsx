import { UI_COPY } from '../data/sections';

interface LoaderProps {
  onSwitchTo2D?: () => void;
}

export function Loader({ onSwitchTo2D }: LoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="void-backdrop fixed inset-0 z-30 flex flex-col items-center justify-center px-6 text-center"
    >
      <div className="glass-panel max-w-sm rounded-2xl p-6">
        <div
          aria-hidden="true"
          className="mx-auto mb-4 h-10 w-10 animate-spin rounded-xl border-2 border-primary border-t-accent"
        />
        <h2 className="font-display text-lg font-semibold text-ink">{UI_COPY.loader.heading}</h2>
        <p className="mt-1 text-sm text-muted">{UI_COPY.loader.subheading}</p>

        {onSwitchTo2D ? (
          <button
            type="button"
            onClick={onSwitchTo2D}
            className="mt-4 rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--card-bg)] px-4 py-2 text-xs font-medium text-primary-ink transition hover:border-primary"
          >
            {UI_COPY.loader.switchTo2D}
          </button>
        ) : null}
      </div>
    </div>
  );
}
