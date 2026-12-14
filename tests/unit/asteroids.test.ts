import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  computeAsteroidPosition,
  createAsteroidSeeds,
  createCraggyAsteroidGeometry,
  getAsteroidCountsForTier,
} from '../../src/three/asteroids';
import { SUN_CENTER } from '../../src/three/galaxyOrbits';

describe('ProjectsGalaxy realistic Keplerian asteroids', () => {
  it('scales hero and belt asteroid counts across device tiers', () => {
    const low = getAsteroidCountsForTier('low');
    const med = getAsteroidCountsForTier('medium');
    const high = getAsteroidCountsForTier('high');

    expect(high.hero).toBeGreaterThan(med.hero);
    expect(med.hero).toBeGreaterThan(low.hero);
    expect(high.belt).toBeGreaterThan(med.belt);
    expect(med.belt).toBeGreaterThan(low.belt);
  });

  it('populates main-belt, trojan, kuiper, and eccentric populations with finite Keplerian orbits', () => {
    const seeds = createAsteroidSeeds(240, 'hero');
    const populations = new Set(seeds.map((s) => s.population));

    expect(populations.has('main-belt')).toBe(true);
    expect(populations.has('trojan')).toBe(true);
    expect(populations.has('kuiper')).toBe(true);
    expect(populations.has('eccentric')).toBe(true);

    const posA = new THREE.Vector3();
    const posB = new THREE.Vector3();

    seeds.forEach((seed) => {
      computeAsteroidPosition(seed, 0, posA);
      computeAsteroidPosition(seed, 10, posB);

      expect(Number.isFinite(posA.x)).toBe(true);
      expect(Number.isFinite(posA.y)).toBe(true);
      expect(Number.isFinite(posA.z)).toBe(true);
      expect(posA.distanceTo(posB)).toBeGreaterThan(0.01);

      const radialDist = Math.hypot(posA.x - SUN_CENTER[0], posA.z - SUN_CENTER[2]);
      const minPerihelion =
        seed.semiMajor * (1 - seed.eccentricity) * Math.min(seed.zScale, 1) * 0.85;
      const maxAphelion = seed.semiMajor * (1 + seed.eccentricity) * 1.1;
      expect(radialDist).toBeGreaterThan(minPerihelion);
      expect(radialDist).toBeLessThan(maxAphelion);
    });
  });

  it('builds watertight craggy asteroid geometry with vertex normals', () => {
    const geo = createCraggyAsteroidGeometry(1, 17);
    const pos = geo.attributes.position;
    const norm = geo.attributes.normal;

    expect(pos.count).toBeGreaterThan(20);
    expect(norm.count).toBe(pos.count);

    let minR = Infinity;
    let maxR = 0;
    for (let i = 0; i < pos.count; i += 1) {
      const r = Math.hypot(pos.getX(i), pos.getY(i), pos.getZ(i));
      minR = Math.min(minR, r);
      maxR = Math.max(maxR, r);
    }
    expect(maxR).toBeGreaterThan(minR + 0.15);
    geo.dispose();
  });
});
