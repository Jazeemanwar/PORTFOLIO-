import { describe, expect, it } from 'vitest';
import { stepSection } from '../../src/utils/sectionStepper';

describe('sectionStepper', () => {
  it('steps forward through hub and all portfolio items in order', () => {
    expect(stepSection('hub', 1)).toBe('about');
    expect(stepSection('about', 1)).toBe('projects');
    expect(stepSection('projects', 1)).toBe('skills');
    expect(stepSection('skills', 1)).toBe('resume');
    expect(stepSection('resume', 1)).toBe('contact');
    expect(stepSection('contact', 1)).toBe('contact');
  });

  it('steps backward cleanly and clamps at hub', () => {
    expect(stepSection('contact', -1)).toBe('resume');
    expect(stepSection('about', -1)).toBe('hub');
    expect(stepSection('hub', -1)).toBe('hub');
  });
});
