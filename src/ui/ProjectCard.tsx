import type { ProjectEntry } from '../data/projects';
import { ExternalLinkIcon } from './Icons';

interface ProjectCardProps {
  project: ProjectEntry;
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <article className="rounded-2xl border border-[color:var(--glass-border)] bg-[color:var(--card-bg)] p-4 transition hover:border-primary">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-display text-base font-semibold text-ink">{project.title}</h3>
        <span className="shrink-0 font-mono text-[11px] text-muted">{project.year}</span>
      </div>

      <p className="mt-1.5 text-sm text-muted">{project.summary}</p>

      <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Technology stack">
        {project.stack.map((tech) => (
          <li
            key={tech}
            className="rounded-lg bg-[color:var(--pill-bg)] px-2 py-0.5 font-mono text-[11px] text-primary-ink"
          >
            {tech}
          </li>
        ))}
      </ul>

      <div className="mt-3.5 flex flex-wrap gap-3">
        {project.links.map((link) => (
          <a
            key={`${project.id}-${link.label}`}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-ink underline-offset-4 hover:underline"
          >
            <span>{link.label}</span>
            <ExternalLinkIcon className="h-3.5 w-3.5" />
          </a>
        ))}
      </div>
    </article>
  );
}
