export interface PlanetPose {
  x: number;
  y: number;
  z: number;
}

export interface PlanetOrbitConfig {
  radius: number;
  speed: number;
  startAngle: number;
  yOffset: number;
  planetScale: number;
  kind: 'city' | 'cyber' | 'earth';
}

export const SUN_CENTER: readonly [number, number, number] = [-2.5, 0.2, -1.2];

export const PROJECT_ORBITS: readonly PlanetOrbitConfig[] = [
  { radius: 2.65, speed: 0.14, startAngle: 0.55, yOffset: 0.05, planetScale: 0.56, kind: 'city' },
  {
    radius: 4.15,
    speed: 0.095,
    startAngle: -0.62,
    yOffset: 0.55,
    planetScale: 0.48,
    kind: 'cyber',
  },
  {
    radius: 5.35,
    speed: 0.072,
    startAngle: 0.16,
    yOffset: -0.25,
    planetScale: 0.58,
    kind: 'earth',
  },
];

/**
 * Computes deterministic orbital coordinates for a project planet around the Sun.
 */
export function getPlanetPosition(index: number, elapsedSeconds: number): PlanetPose {
  const orbit = PROJECT_ORBITS[index] ?? PROJECT_ORBITS[0];
  const angle = orbit.startAngle + elapsedSeconds * orbit.speed;
  return {
    x: SUN_CENTER[0] + Math.cos(angle) * orbit.radius,
    y: SUN_CENTER[1] + orbit.yOffset + Math.sin(angle * 2) * 0.08,
    z: SUN_CENTER[2] + Math.sin(angle) * orbit.radius,
  };
}
