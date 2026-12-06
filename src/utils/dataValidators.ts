import type { LinksData } from '../data/links';
import type { ProfileData } from '../data/profile';
import type { ProjectEntry } from '../data/projects';
import type { SkillGroupData } from '../data/skills';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Validates portfolio profile data completeness.
 */
export function validateProfile(profile: ProfileData): ValidationResult {
  const errors: string[] = [];

  if (!profile.name.trim()) errors.push('Profile name must not be empty.');
  if (!profile.role.trim()) errors.push('Profile role must not be empty.');
  if (profile.bio.length === 0) errors.push('Profile bio requires at least one paragraph.');
  if (!profile.education.degree.trim()) errors.push('Profile education degree is required.');

  return { valid: errors.length === 0, errors };
}

/**
 * Validates project list entries against RULES.md requirements:
 * each project needs a title, one-line summary, stack, and at least one link.
 */
export function validateProjects(projects: readonly ProjectEntry[]): ValidationResult {
  const errors: string[] = [];

  if (projects.length === 0) {
    errors.push('Projects array must contain at least one entry.');
  }

  projects.forEach((project, idx) => {
    if (!project.id.trim()) errors.push(`Project[${idx}] missing id.`);
    if (!project.title.trim()) errors.push(`Project[${idx}] missing title.`);
    if (!project.summary.trim()) errors.push(`Project[${idx}] missing summary.`);
    if (project.stack.length === 0) errors.push(`Project[${idx}] needs at least one stack item.`);
    if (project.links.length === 0) errors.push(`Project[${idx}] needs at least one link.`);
  });

  return { valid: errors.length === 0, errors };
}

/**
 * Validates grouped skills data.
 */
export function validateSkills(groups: readonly SkillGroupData[]): ValidationResult {
  const errors: string[] = [];

  if (groups.length === 0) {
    errors.push('Skill groups must not be empty.');
  }

  groups.forEach((group, idx) => {
    if (!group.category.trim()) errors.push(`SkillGroup[${idx}] missing category.`);
    if (group.items.length === 0) errors.push(`SkillGroup[${idx}] needs at least one skill.`);
  });

  return { valid: errors.length === 0, errors };
}

/**
 * Validates contact links and resume location.
 */
export function validateLinks(links: LinksData): ValidationResult {
  const errors: string[] = [];

  if (!links.emailHref.startsWith('mailto:')) {
    errors.push('emailHref must begin with "mailto:".');
  }
  if (!links.resumeUrl.trim()) {
    errors.push('resumeUrl must not be empty.');
  }
  if (links.socials.length === 0) {
    errors.push('At least one social link is required.');
  }

  return { valid: errors.length === 0, errors };
}
