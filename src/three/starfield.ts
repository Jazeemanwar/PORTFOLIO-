import * as THREE from 'three';
import type { DeviceTier } from '../hooks/useDeviceTier';

export const GALACTIC_TILT_X = 0.46;
export const GALACTIC_TILT_Z = -0.32;
export const STARFIELD_MIN_RADIUS = 22;
export const STARFIELD_MAX_RADIUS = 52;
export const SPACE_DOME_RADIUS = 58;

export interface StarfieldBuffers {
  count: number;
  positions: Float32Array;
  colors: Float32Array;
  sizes: Float32Array;
  brightness: Float32Array;
  phases: Float32Array;
}

// Planckian / spectral star palette: O/B blue-white, A white-blue, F white, G solar, K gold, M orange-red
const SPECTRAL_PALETTE: ReadonlyArray<readonly [number, number, number]> = [
  [0.62, 0.74, 1.0], // O/B blue giant
  [0.79, 0.85, 1.0], // A white-blue
  [0.97, 0.97, 1.0], // F crisp white
  [1.0, 0.95, 0.88], // G solar warm white
  [1.0, 0.84, 0.65], // K golden orange
  [1.0, 0.71, 0.46], // M amber-red dwarf
];

/**
 * Returns the 3D parallax star count scaled to device capability tier.
 */
export function getStarCountForTier(tier: DeviceTier): number {
  if (tier === 'high') return 24000;
  if (tier === 'medium') return 14000;
  return 6000;
}

/**
 * Deterministic PRNG (Mulberry32) so the celestial sphere is reproducible across renders.
 */
function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Rotates a galactic-plane vector by GALACTIC_TILT_X then GALACTIC_TILT_Z to match the sky dome.
 */
function rotateGalacticToWorld(x: number, y: number, z: number): [number, number, number] {
  const cx = Math.cos(GALACTIC_TILT_X);
  const sx = Math.sin(GALACTIC_TILT_X);
  const y1 = y * cx - z * sx;
  const z1 = y * sx + z * cx;

  const cz = Math.cos(GALACTIC_TILT_Z);
  const sz = Math.sin(GALACTIC_TILT_Z);
  const x2 = x * cz - y1 * sz;
  const y2 = x * sz + y1 * cz;

  return [x2, y2, z1];
}

/**
 * Picks a realistic stellar spectral RGB triple weighted toward cooler F/G/K stars with hot O/B accents.
 */
function pickSpectralColor(u: number): readonly [number, number, number] {
  if (u < 0.14) return SPECTRAL_PALETTE[0];
  if (u < 0.3) return SPECTRAL_PALETTE[1];
  if (u < 0.56) return SPECTRAL_PALETTE[2];
  if (u < 0.76) return SPECTRAL_PALETTE[3];
  if (u < 0.91) return SPECTRAL_PALETTE[4];
  return SPECTRAL_PALETTE[5];
}

/**
 * Builds GPU-ready typed attribute buffers for a multi-spectral 3D parallax starfield.
 * 60% of stars concentrate along the tilted Milky Way galactic plane; 40% fill the full sky sphere.
 */
export function buildStarfieldBuffers(count: number, seed = 42019): StarfieldBuffers {
  const safeCount = Math.max(1, Math.floor(count));
  const positions = new Float32Array(safeCount * 3);
  const colors = new Float32Array(safeCount * 3);
  const sizes = new Float32Array(safeCount);
  const brightness = new Float32Array(safeCount);
  const phases = new Float32Array(safeCount);

  const rand = createRng(seed);
  const radiusSpan = STARFIELD_MAX_RADIUS - STARFIELD_MIN_RADIUS;

  for (let i = 0; i < safeCount; i += 1) {
    const inGalacticPlane = rand() < 0.6;
    const lon = rand() * Math.PI * 2;

    let dirX: number;
    let dirY: number;
    let dirZ: number;

    if (inGalacticPlane) {
      // Approximate Gaussian galactic latitude thickness using Box-Muller transform
      const u1 = Math.max(1e-6, rand());
      const u2 = rand();
      const gauss = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
      const lat = Math.max(-1.15, Math.min(1.15, gauss * 0.22));
      const cosLat = Math.cos(lat);
      const gx = cosLat * Math.cos(lon);
      const gy = Math.sin(lat);
      const gz = cosLat * Math.sin(lon);
      [dirX, dirY, dirZ] = rotateGalacticToWorld(gx, gy, gz);
    } else {
      const cosTheta = rand() * 2 - 1;
      const sinTheta = Math.sqrt(Math.max(0, 1 - cosTheta * cosTheta));
      dirX = sinTheta * Math.cos(lon);
      dirY = cosTheta;
      dirZ = sinTheta * Math.sin(lon);
    }

    const r = STARFIELD_MIN_RADIUS + Math.pow(rand(), 0.72) * radiusSpan;
    const i3 = i * 3;
    positions[i3] = dirX * r;
    positions[i3 + 1] = dirY * r;
    positions[i3 + 2] = dirZ * r;

    const col = pickSpectralColor(rand());
    colors[i3] = col[0];
    colors[i3 + 1] = col[1];
    colors[i3 + 2] = col[2];

    // Power-law stellar magnitude distribution: mostly faint pinpoints, rare brilliant beacons
    const mag = Math.pow(rand(), 4.3);
    sizes[i] = 1.15 + mag * 8.4;
    brightness[i] = 0.22 + mag * 0.78;
    phases[i] = rand() * Math.PI * 2;
  }

  return { count: safeCount, positions, colors, sizes, brightness, phases };
}

/**
 * Builds a Three.js BufferGeometry from precomputed 3D starfield attribute buffers.
 */
export function createStarfieldGeometry(count: number): THREE.BufferGeometry {
  const data = buildStarfieldBuffers(count);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
  geometry.setAttribute('aColor', new THREE.BufferAttribute(data.colors, 3));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(data.sizes, 1));
  geometry.setAttribute('aBrightness', new THREE.BufferAttribute(data.brightness, 1));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(data.phases, 1));
  geometry.computeBoundingSphere();
  return geometry;
}

export const STARFIELD_VERTEX_SHADER = /* glsl */ `
attribute vec3 aColor;
attribute float aSize;
attribute float aBrightness;
attribute float aPhase;

varying vec3 vColor;
varying float vBrightness;
varying float vTwinkle;

uniform float uTime;
uniform float uPixelRatio;
uniform float uReducedMotion;

void main() {
  vColor = aColor;
  vBrightness = aBrightness;

  float speed = 1.15 + fract(aPhase * 1.73) * 2.25;
  float twinkle = mix(1.0, 0.82 + 0.18 * sin(uTime * speed + aPhase), 1.0 - uReducedMotion);
  vTwinkle = twinkle;

  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  float dist = max(1.0, -mvPosition.z);
  float perspectiveSize = aSize * uPixelRatio * (34.0 / dist);
  gl_PointSize = clamp(
    perspectiveSize * (0.94 + 0.06 * twinkle),
    1.35 * uPixelRatio,
    26.0 * uPixelRatio
  );
}
`;

export const STARFIELD_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

varying vec3 vColor;
varying float vBrightness;
varying float vTwinkle;

void main() {
  vec2 uv = gl_PointCoord - vec2(0.5);
  float r = length(uv) * 2.0;
  if (r > 1.0) discard;

  float core = exp(-r * r * 14.0);
  float halo = exp(-r * 4.5) * 0.32;

  float spikeWeight = smoothstep(0.74, 1.0, vBrightness);
  float spikeX = exp(-abs(uv.y) * 34.0) * exp(-abs(uv.x) * 5.2);
  float spikeY = exp(-abs(uv.x) * 34.0) * exp(-abs(uv.y) * 5.2);
  float spikes = (spikeX + spikeY) * 0.55 * spikeWeight;

  float intensity = (core + halo + spikes) * vBrightness * vTwinkle;
  vec3 tint = mix(vColor, vec3(1.0), core * 0.56);

  gl_FragColor = vec4(tint * intensity, clamp(intensity, 0.0, 1.0));
}
`;

export const SPACE_DOME_VERTEX_SHADER = /* glsl */ `
varying vec3 vWorldDir;

void main() {
  vWorldDir = normalize(position);
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mvPosition;
}
`;

export const SPACE_DOME_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

varying vec3 vWorldDir;

uniform float uTime;
uniform float uReducedMotion;

vec3 hash33(vec3 p3) {
  p3 = fract(p3 * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yxz + 33.33);
  return fract((p3.xxy + p3.yxx) * p3.zyx);
}

float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}

float noise3(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);

  float n000 = hash13(i + vec3(0.0, 0.0, 0.0));
  float n100 = hash13(i + vec3(1.0, 0.0, 0.0));
  float n010 = hash13(i + vec3(0.0, 1.0, 0.0));
  float n110 = hash13(i + vec3(1.0, 1.0, 0.0));
  float n001 = hash13(i + vec3(0.0, 0.0, 1.0));
  float n101 = hash13(i + vec3(1.0, 0.0, 1.0));
  float n011 = hash13(i + vec3(0.0, 1.0, 1.0));
  float n111 = hash13(i + vec3(1.0, 1.0, 1.0));

  float nx00 = mix(n000, n100, f.x);
  float nx10 = mix(n010, n110, f.x);
  float nx01 = mix(n001, n101, f.x);
  float nx11 = mix(n011, n111, f.x);

  float nxy0 = mix(nx00, nx10, f.y);
  float nxy1 = mix(nx01, nx11, f.y);

  return mix(nxy0, nxy1, f.z);
}

float fbm(vec3 p) {
  float value = 0.0;
  float amp = 0.52;
  for (int i = 0; i < 4; i++) {
    value += amp * noise3(p);
    p = p * 2.07 + vec3(13.1, 7.7, 5.3);
    amp *= 0.5;
  }
  return value;
}

vec3 toGalactic(vec3 d) {
  // Inverse of GALACTIC_TILT_X (0.46) then GALACTIC_TILT_Z (-0.32)
  float cz = cos(0.32);
  float sz = sin(0.32);
  d = vec3(d.x * cz - d.y * sz, d.x * sz + d.y * cz, d.z);

  float cx = cos(-0.46);
  float sx = sin(-0.46);
  d = vec3(d.x, d.y * cx - d.z * sx, d.y * sx + d.z * cx);

  return normalize(d);
}

vec3 starLayer(
  vec3 dir,
  float scale,
  float density,
  float maxRadius,
  float baseIntensity,
  float twinkleAmp
) {
  vec3 p = dir * scale;
  vec3 cell = floor(p);
  vec3 local = fract(p) - 0.5;
  vec3 rnd = hash33(cell);

  if (rnd.x > density) return vec3(0.0);

  // Bounded jitter + radius prevents any star disc from clipping cell boundaries
  vec3 offset = (hash33(cell + vec3(19.37, 7.13, 41.59)) - 0.5) * 0.44;
  float d = length(local - offset);

  float radius = maxRadius * (0.45 + 0.55 * rnd.y);
  if (d > radius) return vec3(0.0);

  float falloff = exp(-(d * d) / (radius * radius * 0.24));
  float mag = pow(max(rnd.z, 0.0001), 2.6);

  float phase = rnd.x * 62.8318 + rnd.y * 17.3;
  float tw = mix(
    1.0,
    0.85 + 0.15 * sin(uTime * (1.1 + rnd.z * 2.1) + phase),
    twinkleAmp * (1.0 - uReducedMotion)
  );

  float temp = fract(rnd.x * 7.13 + rnd.z * 3.71);
  vec3 col = temp < 0.20 ? vec3(0.66, 0.79, 1.00) :
             temp < 0.52 ? vec3(0.93, 0.96, 1.00) :
             temp < 0.80 ? vec3(1.00, 0.93, 0.82) :
                           vec3(1.00, 0.78, 0.56);

  return col * falloff * mag * baseIntensity * tw;
}

void main() {
  vec3 dir = normalize(vWorldDir);
  vec3 gDir = toGalactic(dir);

  float galLat = abs(gDir.y);
  float planeMask = exp(-galLat * 5.6);
  float wideBand = exp(-galLat * 2.2);
  float coreFocus = pow(max(0.0001, dot(gDir, normalize(vec3(0.62, 0.0, -0.78)))), 2.8);

  float cloud1 = fbm(gDir * 3.3 + vec3(1.2, 0.4, -0.8));
  float cloud2 = fbm(gDir * 7.5 + vec3(cloud1 * 1.35));
  float dustRift = smoothstep(0.42, 0.72, fbm(gDir * 5.1 + vec3(-2.3, 1.1, 3.7)));
  float riftMask = 1.0 - 0.72 * dustRift * exp(-galLat * 11.5);

  // Deep cosmological void base
  vec3 color = vec3(0.004, 0.007, 0.018);

  // Milky Way outer starlight haze & warm galactic core star clouds
  color += vec3(0.045, 0.085, 0.19) * wideBand * (0.35 + 0.65 * cloud1);
  color += vec3(0.28, 0.21, 0.145) * planeMask * (0.32 + 0.95 * coreFocus) * cloud2 * riftMask;

  // Subdued emission nebula accents along spiral star-forming regions
  float nebulaPatch = smoothstep(0.55, 0.84, cloud2) * planeMask * riftMask;
  color += vec3(0.06, 0.11, 0.22) * nebulaPatch * 0.55;
  color += vec3(0.15, 0.055, 0.13) * nebulaPatch * coreFocus * 0.65;

  // Subtle distant spiral galaxy glow in the deep extragalactic sky
  vec3 galaxyAxis = normalize(vec3(-0.62, 0.54, -0.57));
  vec3 gDelta = dir - galaxyAxis * dot(dir, galaxyAxis);
  float gEllip = length(vec2(gDelta.x * 2.4 + gDelta.z * 1.1, gDelta.y * 1.0 - gDelta.z * 0.8));
  float distantGalaxy = exp(-gEllip * 22.0) * step(0.0, dot(dir, galaxyAxis));
  color += vec3(0.16, 0.18, 0.26) * distantGalaxy * 0.42;

  // 4 nested 3D procedural star layers (~2M celestial cells across the sky sphere)
  float bandDensity = clamp(0.22 + 0.78 * planeMask * (0.45 + 0.55 * cloud1), 0.18, 1.0);
  float starDustOcclude = mix(0.32, 1.0, riftMask);

  color += starLayer(dir, 340.0, 0.92 * bandDensity, 0.22, 0.42, 0.0) * starDustOcclude;
  color += starLayer(dir, 205.0, 0.72 * (0.34 + 0.66 * planeMask), 0.20, 0.58, 0.25) * starDustOcclude;
  color += starLayer(dir, 118.0, 0.46 * (0.45 + 0.55 * planeMask), 0.18, 0.76, 0.45);
  color += starLayer(dir, 58.0, 0.22, 0.16, 0.95, 0.65);

  gl_FragColor = vec4(color, 1.0);
}
`;
