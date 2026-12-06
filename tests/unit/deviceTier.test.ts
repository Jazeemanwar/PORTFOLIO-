import { afterEach, describe, expect, it } from 'vitest';
import { detectDeviceTier } from '../../src/hooks/useDeviceTier';

describe('detectDeviceTier', () => {
  const originalWidth = window.innerWidth;

  afterEach(() => {
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: originalWidth,
    });
  });

  it('returns low tier on narrow viewports (< 640px)', () => {
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: 390,
    });
    expect(detectDeviceTier()).toBe('low');
  });

  it('returns medium or high tier on wide desktop viewports', () => {
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: 1440,
    });
    const tier = detectDeviceTier();
    expect(['medium', 'high']).toContain(tier);
  });
});
