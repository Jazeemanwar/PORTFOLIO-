import { describe, expect, it } from 'vitest';
import {
  formatSectionHash,
  isValidSection,
  parseSectionFromHash,
} from '../../src/utils/hashRouting';

describe('hashRouting utils', () => {
  it('validates registered section IDs', () => {
    expect(isValidSection('hub')).toBe(true);
    expect(isValidSection('about')).toBe(true);
    expect(isValidSection('projects')).toBe(true);
    expect(isValidSection('skills')).toBe(true);
    expect(isValidSection('resume')).toBe(true);
    expect(isValidSection('contact')).toBe(true);
    expect(isValidSection('unknown')).toBe(false);
  });

  it('parses hashes cleanly and falls back to hub for invalid inputs', () => {
    expect(parseSectionFromHash('#projects')).toBe('projects');
    expect(parseSectionFromHash('#/Skills')).toBe('skills');
    expect(parseSectionFromHash('')).toBe('hub');
    expect(parseSectionFromHash('#invalid-route')).toBe('hub');
  });

  it('formats hashes properly for sections', () => {
    expect(formatSectionHash('hub')).toBe('');
    expect(formatSectionHash('contact')).toBe('#contact');
  });
});
