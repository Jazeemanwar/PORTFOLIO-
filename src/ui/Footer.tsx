import { LINKS } from '../data/links';
import { UI_COPY } from '../data/sections';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="pointer-events-none fixed bottom-2 left-0 right-0 z-10 hidden px-6 sm:block">
      <div className="mx-auto flex max-w-6xl items-center justify-between font-mono text-[11px] text-muted">
        <span>{UI_COPY.footer.keyboardHint}</span>
        <span>
          © {year} {LINKS.copyrightName} · {UI_COPY.footer.builtWith}
        </span>
      </div>
    </footer>
  );
}
