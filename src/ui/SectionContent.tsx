import { LINKS } from '../data/links';
import { PROFILE } from '../data/profile';
import { PROJECTS } from '../data/projects';
import { UI_COPY, type SectionId } from '../data/sections';
import { SKILL_GROUPS } from '../data/skills';
import { ContactLinks } from './ContactLinks';
import { DownloadIcon, ExternalLinkIcon } from './Icons';
import { ProjectCard } from './ProjectCard';
import { SkillGroup } from './SkillGroup';

interface SectionContentProps {
  sectionId: Exclude<SectionId, 'hub'>;
}

export function SectionContent({ sectionId }: SectionContentProps) {
  switch (sectionId) {
    case 'about':
      return (
        <div className="space-y-5">
          <div className="space-y-3 text-sm leading-relaxed text-ink">
            {PROFILE.bio.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <div className="rounded-2xl border border-[color:var(--glass-border)] bg-[color:var(--card-bg)] p-4">
            <h3 className="font-display text-sm font-semibold text-ink">
              {UI_COPY.about.educationTitle}
            </h3>
            <p className="mt-1 text-sm font-medium text-primary-ink">{PROFILE.education.degree}</p>
            {PROFILE.education.institution || PROFILE.education.period ? (
              <p className="mt-0.5 font-mono text-xs text-muted">
                {[PROFILE.education.institution, PROFILE.education.period]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            ) : null}
            <ul className="mt-2.5 list-disc space-y-1 pl-4 text-xs text-muted">
              {PROFILE.education.highlights.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[color:var(--glass-border)] bg-[color:var(--card-bg)] p-4">
            <h3 className="font-display text-sm font-semibold text-ink">
              {UI_COPY.about.goalsTitle}
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-muted">
              {PROFILE.goals.map((goal, idx) => (
                <li key={idx}>{goal}</li>
              ))}
            </ul>
          </div>
        </div>
      );

    case 'projects':
      return (
        <div className="space-y-3.5">
          {PROJECTS.length === 0 ? (
            <p className="text-sm text-muted">{UI_COPY.projects.emptyMessage}</p>
          ) : (
            PROJECTS.map((project) => <ProjectCard key={project.id} project={project} />)
          )}
        </div>
      );

    case 'skills':
      return (
        <div className="space-y-3.5">
          <p className="text-xs text-muted">{UI_COPY.skills.subtitle}</p>
          <div className="grid gap-3">
            {SKILL_GROUPS.map((group) => (
              <SkillGroup key={group.id} group={group} />
            ))}
          </div>
        </div>
      );

    case 'resume':
      return (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[color:var(--glass-border)] bg-[color:var(--card-bg)] p-5">
            <h3 className="font-display text-base font-semibold text-ink">
              {UI_COPY.resume.cardTitle}
            </h3>
            <p className="mt-1.5 text-sm text-muted">{UI_COPY.resume.previewHint}</p>
            <p className="mt-2 font-mono text-xs text-accent-ink">{LINKS.resumeSummary}</p>

            <div className="mt-4 flex flex-wrap gap-3">
              <a
                href={LINKS.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
              >
                <ExternalLinkIcon className="h-3.5 w-3.5" />
                <span>{UI_COPY.resume.viewButton}</span>
              </a>

              <a
                href={LINKS.resumeUrl}
                download={LINKS.resumeFileName}
                className="inline-flex items-center gap-2 rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--pill-bg)] px-4 py-2 text-xs font-semibold text-primary-ink transition hover:border-primary"
              >
                <DownloadIcon className="h-3.5 w-3.5" />
                <span>{UI_COPY.resume.downloadButton}</span>
              </a>
            </div>
          </div>
        </div>
      );

    case 'contact':
      return <ContactLinks />;
  }
}
