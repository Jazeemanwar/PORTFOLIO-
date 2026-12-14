import { describe, expect, it } from 'vitest';
import {
  STARFIELD_MAX_RADIUS,
  STARFIELD_MIN_RADIUS,
  buildStarfieldBuffers,
  getStarCountForTier,
} from '../../src/three/starfield';

describe('ProjectsGalaxy deep-space starfield generator', () => {
  it('scales star counts cleanly across device tiers', () => {
    expect(getStarCountForTier('low')).toBe(6000);
    expect(getStarCountForTier('medium')).toBe(14000);
    expect(getStarCountForTier('high')).toBe(24000);
    expect(getStarCountForTier('high')).toBeGreaterThan(getStarCountForTier('medium'));
    expect(getStarCountForTier('medium')).toBeGreaterThan(getStarCountForTier('low'));
  });

  it('produces valid GPU buffers strictly outside the planetary orbits', () => {
    const count = 500;
    const buffers = buildStarfieldBuffers(count);

    expect(buffers.count).toBe(count);
    expect(buffers.positions.length).toBe(count * 3);
    expect(buffers.colors.length).toBe(count * 3);
    expect(buffers.sizes.length).toBe(count);
    expect(buffers.brightness.length).toBe(count);
    expect(buffers.phases.length).toBe(count);

    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3;
      const x = buffers.positions[i3];
      const y = buffers.positions[i3 + 1];
      const z = buffers.positions[i3 + 2];
      const radius = Math.hypot(x, y, z);

      expect(Number.isFinite(radius)).toBe(true);
      expect(radius).toBeGreaterThanOrEqual(STARFIELD_MIN_RADIUS - 1e-4);
      expect(radius).toBeLessThanOrEqual(STARFIELD_MAX_RADIUS + 1e-4);

      expect(buffers.colors[i3]).toBeGreaterThanOrEqual(0);
      expect(buffers.colors[i3]).toBeLessThanOrEqual(1);
      expect(buffers.colors[i3 + 1]).toBeGreaterThanOrEqual(0);
      expect(buffers.colors[i3 + 1]).toBeLessThanOrEqual(1);
      expect(buffers.colors[i3 + 2]).toBeGreaterThanOrEqual(0);
      expect(buffers.colors[i3 + 2]).toBeLessThanOrEqual(1);

      expect(buffers.sizes[i]).toBeGreaterThan(1);
      expect(buffers.brightness[i]).toBeGreaterThan(0);
      expect(buffers.brightness[i]).toBeLessThanOrEqual(1);
    }
  });
});
