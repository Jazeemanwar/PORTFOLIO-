import { describe, expect, it } from 'vitest';
import { LINKS } from '../../src/data/links';
import { PROFILE } from '../../src/data/profile';
import { PROJECTS } from '../../src/data/projects';
import { PROJECT_ORBITS } from '../../src/three/galaxyOrbits';
import { SKILL_GROUPS } from '../../src/data/skills';
import {
  validateLinks,
  validateProfile,
  validateProjects,
  validateSkills,
} from '../../src/utils/dataValidators';

describe('portfolio data validators', () => {
  it('validates PROFILE data', () => {
    const result = validateProfile(PROFILE);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('validates PROJECTS data against RULES.md requirements', () => {
    const result = validateProjects(PROJECTS);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(PROJECT_ORBITS.length).toBeGreaterThanOrEqual(PROJECTS.length);

    const invalid = validateProjects([
      { id: '', title: '', summary: '', stack: [], links: [], year: '' },
    ]);
    expect(invalid.valid).toBe(false);
    expect(invalid.errors.length).toBeGreaterThanOrEqual(4);
  });

  it('validates SKILL_GROUPS data', () => {
    const result = validateSkills(SKILL_GROUPS);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('validates LINKS data', () => {
    const result = validateLinks(LINKS);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });
});
