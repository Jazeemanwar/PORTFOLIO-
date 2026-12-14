import * as THREE from 'three';
import type { DeviceTier } from '../hooks/useDeviceTier';
import { PROJECT_ORBITS, SUN_CENTER } from './galaxyOrbits';

export type AsteroidPopulation = 'main-belt' | 'trojan' | 'kuiper' | 'eccentric';

export interface AsteroidSeed {
  population: AsteroidPopulation;
  semiMajor: number;
  eccentricity: number;
  periapsis: number;
  zScale: number;
  inclination: number;
  nodeAngle: number;
  yJitter: number;
  angle: number;
  speed: number;
  librationAmp: number;
  librationFreq: number;
  librationPhase: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  rotX0: number;
  rotY0: number;
  rotZ0: number;
  spinX: number;
  spinY: number;
  spinZ: number;
  colorHex: string;
}

export interface AsteroidCounts {
  hero: number;
  belt: number;
}

// Spectral asteroid mineral palettes (C-type dark carbon, S-type silicate, M-type iron, Kuiper ice)
const CARBON_COLORS = ['#5d5956', '#6b6661', '#514d4a'] as const;
const SILICATE_COLORS = ['#988877', '#8a7a6a', '#a89682'] as const;
const METALLIC_COLORS = ['#8d929b', '#a0a5af', '#7d838d'] as const;
const KUIPER_COLORS = ['#8f9cad', '#a4b1c2', '#7e8b9c'] as const;

/**
 * Returns hero and belt instanced asteroid counts scaled to device capability tier.
 */
export function getAsteroidCountsForTier(tier: DeviceTier): AsteroidCounts {
  if (tier === 'high') return { hero: 85, belt: 360 };
  if (tier === 'medium') return { hero: 50, belt: 210 };
  return { hero: 24, belt: 96 };
}

function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickFrom<T>(items: readonly T[], u: number): T {
  const idx = Math.min(items.length - 1, Math.floor(u * items.length));
  return items[idx];
}

function pickAsteroidColor(population: AsteroidPopulation, rand: () => number): string {
  if (population === 'kuiper') return pickFrom(KUIPER_COLORS, rand());
  const u = rand();
  if (u < 0.45) return pickFrom(CARBON_COLORS, rand());
  if (u < 0.82) return pickFrom(SILICATE_COLORS, rand());
  return pickFrom(METALLIC_COLORS, rand());
}

/**
 * Generates deterministic Keplerian asteroid orbital parameters across four real populations:
 * Main Belt (Mars-Jupiter), Jupiter L4/L5 Trojans, Outer Kuiper Belt, and eccentric inclined grazers.
 */
export function createAsteroidSeeds(
  count: number,
  sizeMode: 'hero' | 'belt',
  rngSeed = 91827,
): AsteroidSeed[] {
  const safeCount = Math.max(1, Math.floor(count));
  const rand = createRng(sizeMode === 'hero' ? rngSeed : rngSeed + 4099);

  // Jupiter orbit reference (PROJECT_ORBITS[2]) for realistic Trojan L4/L5 co-orbiting clusters
  const jupiterOrbit = PROJECT_ORBITS[2] ?? PROJECT_ORBITS[0];
  const jupiterSpeed = jupiterOrbit.speed;
  const jupiterStart = jupiterOrbit.startAngle;
  const jupiterZRatio = jupiterOrbit.radiusZ / jupiterOrbit.radiusX;

  return Array.from({ length: safeCount }, () => {
    const roll = rand();
    let population: AsteroidPopulation;
    if (roll < 0.64) {
      population = 'main-belt';
    } else if (roll < 0.77) {
      population = 'trojan';
    } else if (roll < 0.93) {
      population = 'kuiper';
    } else {
      population = 'eccentric';
    }

    let semiMajor = 5.18;
    let eccentricity = 0.04;
    let inclination = 0;
    let nodeAngle = rand() * Math.PI * 2;
    let angle = rand() * Math.PI * 2;
    let speed = 0.05;
    let zScale = 0.923;
    let yJitter = (rand() - 0.5) * 0.14;
    let librationAmp = 0;
    let librationFreq = 0;
    let librationPhase = 0;

    if (population === 'main-belt') {
      // Two subtle Kirkwood-like bands between Mars (4.55) and Jupiter (5.85)
      const bandPick = rand();
      const baseRadius = bandPick < 0.52 ? 4.98 + rand() * 0.2 : 5.22 + rand() * 0.22;
      semiMajor = baseRadius;
      eccentricity = 0.015 + rand() * 0.045;
      inclination = (rand() - 0.5) * 0.16;
      // Kepler's 3rd Law angular speed: omega ~ a^(-1.5), anchored near Jupiter's 0.056 at a=5.85
      speed = 0.056 * Math.pow(5.85 / semiMajor, 1.5);
    } else if (population === 'trojan') {
      // L4 (+60°) and L5 (-60°) Lagrange swarms sharing Jupiter's orbital period
      const isLeading = rand() < 0.5;
      const lagrangeOffset = isLeading ? Math.PI / 3 : -Math.PI / 3;
      semiMajor = jupiterOrbit.radiusX + (rand() - 0.5) * 0.26;
      eccentricity = 0.02 + rand() * 0.05;
      zScale = jupiterZRatio;
      inclination = jupiterOrbit.inclination + (rand() - 0.5) * 0.14;
      nodeAngle = 0;
      angle = jupiterStart + lagrangeOffset + (rand() - 0.5) * 0.38;
      speed = jupiterSpeed;
      librationAmp = 0.06 + rand() * 0.08;
      librationFreq = 0.18 + rand() * 0.12;
      librationPhase = rand() * Math.PI * 2;
    } else if (population === 'kuiper') {
      // Distant icy/rocky outer belt beyond Saturn's rings
      semiMajor = 7.75 + rand() * 1.3;
      eccentricity = 0.03 + rand() * 0.09;
      zScale = 0.935;
      inclination = (rand() - 0.5) * 0.22;
      speed = 0.056 * Math.pow(5.85 / semiMajor, 1.5);
      yJitter = (rand() - 0.5) * 0.26;
    } else {
      // Eccentric inclined Apollo/Amor-class crossing asteroids diving toward inner system
      semiMajor = 4.2 + rand() * 1.6;
      eccentricity = 0.26 + rand() * 0.18;
      inclination = (rand() < 0.5 ? 1 : -1) * (0.2 + rand() * 0.16);
      speed = 0.065 * Math.pow(5.0 / semiMajor, 1.5);
      yJitter = (rand() - 0.5) * 0.12;
    }

    const baseSize =
      sizeMode === 'hero'
        ? population === 'eccentric'
          ? 0.042 + rand() * 0.028
          : 0.036 + Math.pow(rand(), 1.5) * 0.042
        : 0.015 + Math.pow(rand(), 1.8) * 0.022;

    return {
      population,
      semiMajor,
      eccentricity,
      periapsis: rand() * Math.PI * 2,
      zScale,
      inclination,
      nodeAngle,
      yJitter,
      angle,
      speed,
      librationAmp,
      librationFreq,
      librationPhase,
      scaleX: baseSize * (0.8 + rand() * 0.65),
      scaleY: baseSize * (0.58 + rand() * 0.55),
      scaleZ: baseSize * (0.78 + rand() * 0.62),
      rotX0: rand() * Math.PI * 2,
      rotY0: rand() * Math.PI * 2,
      rotZ0: rand() * Math.PI * 2,
      spinX: (rand() - 0.5) * (sizeMode === 'hero' ? 0.9 : 1.5),
      spinY: (rand() - 0.5) * (sizeMode === 'hero' ? 1.1 : 1.7),
      spinZ: (rand() - 0.5) * (sizeMode === 'hero' ? 0.8 : 1.3),
      colorHex: pickAsteroidColor(population, rand),
    };
  });
}

/**
 * Computes instantaneous 3D Keplerian coordinates (Equation of Center + inclined orbital plane)
 * and writes into the provided THREE.Vector3 without allocating.
 */
export function computeAsteroidPosition(
  seed: AsteroidSeed,
  timeSeconds: number,
  out: THREE.Vector3,
): THREE.Vector3 {
  const libOffset =
    seed.librationAmp > 0
      ? seed.librationAmp * Math.sin(timeSeconds * seed.librationFreq + seed.librationPhase)
      : 0;
  const meanAngle = seed.angle + timeSeconds * seed.speed + libOffset;

  const e = seed.eccentricity;
  const meanAnomaly = meanAngle - seed.periapsis;
  // Two-term Equation of Center so eccentric asteroids speed up near perihelion & slow near aphelion
  const trueAngle =
    meanAngle +
    (2 * e - 0.25 * e * e * e) * Math.sin(meanAnomaly) +
    1.25 * e * e * Math.sin(2 * meanAnomaly);

  const radius = (seed.semiMajor * (1 - e * e)) / (1 + e * Math.cos(trueAngle - seed.periapsis));

  const u = trueAngle - seed.nodeAngle;
  const xOrb = Math.cos(u) * radius;
  const zOrb = Math.sin(u) * radius * seed.zScale;

  const yTilted = zOrb * Math.sin(seed.inclination) + seed.yJitter;
  const zTilted = zOrb * Math.cos(seed.inclination);

  const cn = Math.cos(seed.nodeAngle);
  const sn = Math.sin(seed.nodeAngle);

  out.set(
    SUN_CENTER[0] + xOrb * cn - zTilted * sn,
    SUN_CENTER[1] + yTilted,
    SUN_CENTER[2] + xOrb * sn + zTilted * cn,
  );
  return out;
}

/**
 * Updates all matrices in an asteroid InstancedMesh at a given simulation time with zero allocations.
 */
export function updateAsteroidInstancedMesh(
  mesh: THREE.InstancedMesh,
  seeds: readonly AsteroidSeed[],
  timeSeconds: number,
  dummy: THREE.Object3D,
): void {
  for (let i = 0; i < seeds.length; i += 1) {
    const a = seeds[i];
    computeAsteroidPosition(a, timeSeconds, dummy.position);
    dummy.rotation.set(
      a.rotX0 + timeSeconds * a.spinX,
      a.rotY0 + timeSeconds * a.spinY,
      a.rotZ0 + timeSeconds * a.spinZ,
    );
    dummy.scale.set(a.scaleX, a.scaleY, a.scaleZ);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
}

/**
 * Builds a watertight, faceted craggy asteroid BufferGeometry by smoothly displacing
 * icosahedron vertices by direction so coincident seam vertices stay welded.
 */
export function createCraggyAsteroidGeometry(
  detail: 0 | 1,
  variantSeed = 17,
): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(1, detail);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i += 1) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const len = Math.hypot(vx, vy, vz) || 1;
    const nx = vx / len;
    const ny = vy / len;
    const nz = vz / len;

    // Direction-only deterministic displacement keeps all shared corners watertight
    const ridge1 = Math.sin(nx * 3.1 + variantSeed) * Math.cos(ny * 2.7 - variantSeed * 0.5);
    const ridge2 = Math.cos(nz * 4.3 + nx * 2.1 + variantSeed * 1.3);
    const crater = Math.sin((nx + ny - nz) * 6.2 + variantSeed * 2.1);

    const radialScale = 1 + ridge1 * 0.24 + ridge2 * 0.14 - Math.max(0, crater) * 0.15;
    pos.setXYZ(i, nx * radialScale, ny * radialScale * 0.86, nz * radialScale);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}
