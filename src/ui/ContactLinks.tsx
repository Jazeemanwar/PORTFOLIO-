import { useState } from 'react';
import { LINKS } from '../data/links';
import { UI_COPY } from '../data/sections';
import { CheckIcon, CopyIcon, ExternalLinkIcon, GitHubIcon, LinkedInIcon, MailIcon } from './Icons';

export function ContactLinks() {
  const [copied, setCopied] = useState(false);

  const rawEmail = LINKS.email.replace(/^TODO:\s*/i, '').trim();

  const handleCopy = async () => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(rawEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[color:var(--glass-border)] bg-[color:var(--card-bg)] p-4">
        <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
          {UI_COPY.contact.emailLabel}
        </span>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <a
            href={LINKS.emailHref}
            className="inline-flex items-center gap-2 text-sm font-medium text-primary-ink hover:underline"
          >
            <MailIcon />
            <span>{LINKS.email}</span>
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[color:var(--glass-border)] px-3 py-1.5 text-xs font-medium text-ink transition hover:border-primary"
          >
            {copied ? (
              <CheckIcon className="h-3.5 w-3.5 text-accent-ink" />
            ) : (
              <CopyIcon className="h-3.5 w-3.5" />
            )}
            <span>{copied ? UI_COPY.contact.copiedEmail : UI_COPY.contact.copyEmail}</span>
          </button>
        </div>
      </div>

      <div className="space-y-2.5">
        <span className="block font-mono text-[11px] uppercase tracking-wider text-muted">
          {UI_COPY.contact.profilesLabel}
        </span>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {LINKS.socials.map((social) => (
            <a
              key={social.id}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-2xl border border-[color:var(--glass-border)] bg-[color:var(--card-bg)] p-3.5 transition hover:border-primary"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[color:var(--pill-bg)] text-primary-ink">
                  {social.id === 'github' ? <GitHubIcon /> : <LinkedInIcon />}
                </span>
                <div>
                  <div className="font-display text-sm font-semibold text-ink">{social.label}</div>
                  <div className="font-mono text-xs text-muted">{social.handle}</div>
                </div>
              </div>
              <ExternalLinkIcon className="h-4 w-4 text-muted" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
