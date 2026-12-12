export interface PlanetPose {
  x: number;
  y: number;
  z: number;
}

export interface PlanetOrbitConfig {
  radiusX: number;
  radiusZ: number;
  speed: number;
  startAngle: number;
  inclination: number;
  planetScale: number;
  kind: 'earth-city' | 'mars-tech' | 'saturn-ring';
}

export interface CompanionPlanetConfig {
  id: string;
  radiusX: number;
  radiusZ: number;
  speed: number;
  startAngle: number;
  inclination: number;
  scale: number;
  kind: 'mercury' | 'venus' | 'jupiter' | 'neptune';
}

export const SUN_CENTER: readonly [number, number, number] = [-2.6, 0.15, -1.3];

// Interactive Project Planets (mapped to PROJECTS[0..2]) on realistic slightly elliptical orbits
export const PROJECT_ORBITS: readonly PlanetOrbitConfig[] = [
  {
    radiusX: 3.1,
    radiusZ: 2.85,
    speed: 0.11,
    startAngle: 0.58,
    inclination: 0.04,
    planetScale: 0.54,
    kind: 'earth-city',
  },
  {
    radiusX: 4.55,
    radiusZ: 4.2,
    speed: 0.075,
    startAngle: -0.52,
    inclination: -0.07,
    planetScale: 0.46,
    kind: 'mars-tech',
  },
  {
    radiusX: 6.85,
    radiusZ: 6.3,
    speed: 0.048,
    startAngle: 0.24,
    inclination: 0.05,
    planetScale: 0.62,
    kind: 'saturn-ring',
  },
];

// Non-interactive astronomical companion planets filling out the Solar System
export const COMPANION_PLANETS: readonly CompanionPlanetConfig[] = [
  {
    id: 'mercury',
    radiusX: 1.65,
    radiusZ: 1.52,
    speed: 0.22,
    startAngle: 2.35,
    inclination: 0.08,
    scale: 0.19,
    kind: 'mercury',
  },
  {
    id: 'venus',
    radiusX: 2.32,
    radiusZ: 2.2,
    speed: 0.15,
    startAngle: -2.05,
    inclination: -0.04,
    scale: 0.3,
    kind: 'venus',
  },
  {
    id: 'jupiter',
    radiusX: 5.75,
    radiusZ: 5.4,
    speed: 0.056,
    startAngle: 2.65,
    inclination: -0.03,
    scale: 0.72,
    kind: 'jupiter',
  },
  {
    id: 'neptune',
    radiusX: 8.1,
    radiusZ: 7.6,
    speed: 0.034,
    startAngle: -1.45,
    inclination: 0.06,
    scale: 0.42,
    kind: 'neptune',
  },
];

/**
 * Computes elliptical orbital coordinates with subtle orbital inclination around the Sun.
 */
export function getOrbitPose(
  radiusX: number,
  radiusZ: number,
  startAngle: number,
  speed: number,
  inclination: number,
  elapsedSeconds: number,
): PlanetPose {
  const angle = startAngle + elapsedSeconds * speed;
  const x = Math.cos(angle) * radiusX;
  const z = Math.sin(angle) * radiusZ;
  const y = Math.sin(angle) * radiusX * Math.sin(inclination);
  return {
    x: SUN_CENTER[0] + x,
    y: SUN_CENTER[1] + y,
    z: SUN_CENTER[2] + z,
  };
}

/**
 * Computes orbital coordinates for an interactive Project Planet around the Sun.
 */
export function getPlanetPosition(index: number, elapsedSeconds: number): PlanetPose {
  const orbit = PROJECT_ORBITS[index] ?? PROJECT_ORBITS[0];
  return getOrbitPose(
    orbit.radiusX,
    orbit.radiusZ,
    orbit.startAngle,
    orbit.speed,
    orbit.inclination,
    elapsedSeconds,
  );
}
