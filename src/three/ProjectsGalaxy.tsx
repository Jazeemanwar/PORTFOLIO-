import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { PROJECTS, type ProjectEntry } from '../data/projects';
import type { DeviceTier } from '../hooks/useDeviceTier';
import { useAppStore } from '../store/useAppStore';
import { PROJECT_ORBITS, SUN_CENTER, getPlanetPosition, type PlanetPose } from './galaxyOrbits';

const CITY_BUILDING_SEEDS = [
  { x: 0, z: 0, h: 0.48, w: 0.12, color: '#7BE0FF' },
  { x: -0.18, z: 0.06, h: 0.34, w: 0.1, color: '#6C8CFF' },
  { x: 0.17, z: 0.08, h: 0.38, w: 0.1, color: '#FFB86B' },
  { x: -0.12, z: -0.15, h: 0.28, w: 0.09, color: '#7BE0FF' },
  { x: 0.13, z: -0.14, h: 0.3, w: 0.09, color: '#9CB6FF' },
  { x: -0.28, z: -0.04, h: 0.22, w: 0.08, color: '#7BE0FF' },
  { x: 0.28, z: -0.05, h: 0.24, w: 0.08, color: '#FFB86B' },
  { x: 0.02, z: 0.2, h: 0.25, w: 0.09, color: '#6C8CFF' },
] as const;

function createSunGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
    grad.addColorStop(0, 'rgba(255, 252, 230, 1)');
    grad.addColorStop(0.22, 'rgba(255, 206, 118, 0.92)');
    grad.addColorStop(0.5, 'rgba(255, 146, 62, 0.38)');
    grad.addColorStop(1, 'rgba(255, 120, 30, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createEarthTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#144c8a';
    ctx.fillRect(0, 0, 256, 128);

    const continents: Array<[number, number, number, number, string]> = [
      [62, 46, 28, 22, '#3d8f58'],
      [74, 82, 16, 24, '#4aa366'],
      [148, 42, 42, 24, '#469c5d'],
      [142, 74, 22, 24, '#56ab6a'],
      [205, 86, 18, 14, '#6ab36c'],
    ];
    continents.forEach(([x, y, rx, ry, color]) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0.25, 0, Math.PI * 2);
      ctx.fill();
    });

    // Soft cloud wisps
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    for (let i = 0; i < 14; i += 1) {
      ctx.beginPath();
      ctx.ellipse((i * 37) % 240, 22 + ((i * 19) % 86), 24, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWarpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#060c1a';
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 72; i += 1) {
      const angle = (i / 72) * Math.PI * 2;
      const r1 = 22 + (i % 4) * 10;
      const r2 = 122;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(255, 184, 107, 0.8)' : 'rgba(123, 224, 255, 0.9)';
      ctx.lineWidth = i % 2 === 0 ? 2.2 : 1.3;
      ctx.beginPath();
      ctx.moveTo(128 + Math.cos(angle) * r1, 128 + Math.sin(angle) * r1);
      ctx.lineTo(128 + Math.cos(angle) * r2, 128 + Math.sin(angle) * r2);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Glowing warp-portal effect projected onto the iMac monitor right before flying into the Projects galaxy.
 */
export function MonitorWarpPortal({ active }: { active: boolean }) {
  const ringRef = useRef<THREE.Mesh>(null);
  const warpTex = useMemo(() => createWarpTexture(), []);

  useEffect(() => {
    return () => {
      warpTex.dispose();
    };
  }, [warpTex]);

  useFrame((state) => {
    if (!active || !ringRef.current) return;
    ringRef.current.rotation.z = -state.clock.elapsedTime * 3.4;
  });

  if (!active) return null;

  return (
    <group position={[-1.42, -0.56, -3.82]}>
      <mesh ref={ringRef}>
        <planeGeometry args={[1.38, 0.78]} />
        <meshBasicMaterial
          map={warpTex}
          transparent
          opacity={0.95}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

interface ProjectsGalaxyProps {
  tier: DeviceTier;
  reducedMotion: boolean;
  planetPositionsRef: React.MutableRefObject<PlanetPose[]>;
}

export function ProjectsGalaxy({ tier, reducedMotion, planetPositionsRef }: ProjectsGalaxyProps) {
  const selectedProjectId = useAppStore((s) => s.selectedProjectId);
  const setSelectedProjectId = useAppStore((s) => s.setSelectedProjectId);
  const setHovered = useAppStore((s) => s.setHovered);

  const starMeshRef = useRef<THREE.InstancedMesh>(null);
  const asteroidMeshRef = useRef<THREE.InstancedMesh>(null);
  const flareMeshRef = useRef<THREE.InstancedMesh>(null);
  const cityInstancedRef = useRef<THREE.InstancedMesh>(null);
  const planetGroupRefs = useRef<Array<THREE.Group | null>>([]);
  const planetSpinRefs = useRef<Array<THREE.Group | null>>([]);
  const sunCoronaRef = useRef<THREE.Mesh>(null);
  const burstRingRef = useRef<THREE.Mesh>(null);

  const frozenTimeRef = useRef(0);
  const burstScaleRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const starCount = tier === 'high' ? 420 : tier === 'medium' ? 260 : 140;
  const asteroidCount = tier === 'high' ? 140 : tier === 'medium' ? 85 : 40;
  const flareCount = tier === 'high' ? 56 : 28;

  const sunGlowTex = useMemo(() => createSunGlowTexture(), []);
  const earthTex = useMemo(() => createEarthTexture(), []);

  const starGeo = useMemo(() => new THREE.SphereGeometry(1, 5, 5), []);
  const starMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#e8f1ff',
        transparent: true,
        opacity: 0.9,
      }),
    [],
  );

  const rockGeo = useMemo(() => new THREE.DodecahedronGeometry(1, 0), []);
  const rockMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#8f8b84', roughness: 0.85, metalness: 0.1 }),
    [],
  );

  const flareGeo = useMemo(() => new THREE.SphereGeometry(1, 6, 6), []);
  const flareMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#FFD796',
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  );

  const towerGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const towerMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        roughness: 0.25,
        metalness: 0.35,
        emissive: '#4da8ff',
        emissiveIntensity: 0.72,
      }),
    [],
  );

  const starSeeds = useMemo(
    () =>
      Array.from({ length: starCount }, (_, i) => {
        const theta = (i * 2.39996) % (Math.PI * 2);
        const phi = Math.acos(1 - (2 * (((i * 17) % starCount) + 0.5)) / starCount);
        const r = 16 + (i % 7) * 2.1;
        return {
          x: r * Math.sin(phi) * Math.cos(theta),
          y: r * Math.cos(phi),
          z: r * Math.sin(phi) * Math.sin(theta) - 2,
          scale: 0.022 + (i % 4) * 0.014,
        };
      }),
    [starCount],
  );

  const asteroidSeeds = useMemo(
    () =>
      Array.from({ length: asteroidCount }, (_, i) => ({
        angle: (i / asteroidCount) * Math.PI * 2,
        radius: 6.1 + ((i * 7) % 10) * 0.09,
        y: (((i * 13) % 9) - 4) * 0.045,
        scale: 0.028 + (i % 4) * 0.012,
        speed: 0.03 + (i % 5) * 0.006,
      })),
    [asteroidCount],
  );

  const flareSeeds = useMemo(
    () =>
      Array.from({ length: flareCount }, (_, i) => ({
        angle: (i / flareCount) * Math.PI * 2,
        radius: 1.05 + (i % 6) * 0.16,
        y: (((i * 11) % 11) - 5) * 0.11,
        scale: 0.018 + (i % 3) * 0.01,
        speed: 0.45 + (i % 4) * 0.12,
      })),
    [flareCount],
  );

  useEffect(() => {
    return () => {
      sunGlowTex.dispose();
      earthTex.dispose();
      starGeo.dispose();
      starMat.dispose();
      rockGeo.dispose();
      rockMat.dispose();
      flareGeo.dispose();
      flareMat.dispose();
      towerGeo.dispose();
      towerMat.dispose();
    };
  }, [
    sunGlowTex,
    earthTex,
    starGeo,
    starMat,
    rockGeo,
    rockMat,
    flareGeo,
    flareMat,
    towerGeo,
    towerMat,
  ]);

  useLayoutEffect(() => {
    const stars = starMeshRef.current;
    if (stars) {
      starSeeds.forEach((s, idx) => {
        dummy.position.set(s.x, s.y, s.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(s.scale);
        dummy.updateMatrix();
        stars.setMatrixAt(idx, dummy.matrix);
      });
      stars.instanceMatrix.needsUpdate = true;
    }

    const city = cityInstancedRef.current;
    if (city) {
      const color = new THREE.Color();
      CITY_BUILDING_SEEDS.forEach((b, idx) => {
        dummy.position.set(b.x, 0.34 + b.h / 2, b.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(b.w, b.h, b.w);
        dummy.updateMatrix();
        city.setMatrixAt(idx, dummy.matrix);
        color.set(b.color);
        city.setColorAt(idx, color);
      });
      city.instanceMatrix.needsUpdate = true;
      if (city.instanceColor) city.instanceColor.needsUpdate = true;
    }
  }, [dummy, starSeeds]);

  // Trigger radial particle burst when a project planet is clicked
  useEffect(() => {
    if (selectedProjectId) {
      burstScaleRef.current = 0.25;
    } else {
      burstScaleRef.current = 0;
    }
  }, [selectedProjectId]);

  useFrame((state, delta) => {
    const pauseOrbit = selectedProjectId !== null || reducedMotion;
    if (!pauseOrbit) {
      frozenTimeRef.current += delta;
    }
    const orbitTime = frozenTimeRef.current;
    const elapsed = state.clock.elapsedTime;

    // Update interactive Project Planets along their orbits
    PROJECTS.slice(0, PROJECT_ORBITS.length).forEach((_, idx) => {
      const pose = getPlanetPosition(idx, orbitTime);
      planetPositionsRef.current[idx] = pose;

      const grp = planetGroupRefs.current[idx];
      if (grp) {
        grp.position.set(pose.x, pose.y, pose.z);
      }
      const spin = planetSpinRefs.current[idx];
      if (spin && !reducedMotion) {
        spin.rotation.y += delta * (idx === 0 ? 0.22 : 0.32);
      }
    });

    if (sunCoronaRef.current && !reducedMotion) {
      const pulse = 1 + Math.sin(elapsed * 2.2) * 0.06;
      sunCoronaRef.current.scale.setScalar(pulse);
    }

    // Orbit asteroid belt
    const asteroids = asteroidMeshRef.current;
    if (asteroids && !reducedMotion) {
      for (let i = 0; i < asteroidSeeds.length; i += 1) {
        const a = asteroidSeeds[i];
        const ang = a.angle + elapsed * a.speed;
        dummy.position.set(
          SUN_CENTER[0] + Math.cos(ang) * a.radius,
          SUN_CENTER[1] + a.y,
          SUN_CENTER[2] + Math.sin(ang) * a.radius,
        );
        dummy.rotation.set(ang, ang * 0.7, 0);
        dummy.scale.setScalar(a.scale);
        dummy.updateMatrix();
        asteroids.setMatrixAt(i, dummy.matrix);
      }
      asteroids.instanceMatrix.needsUpdate = true;
    }

    // Swirl golden particles around the Sun
    const flares = flareMeshRef.current;
    if (flares && !reducedMotion) {
      for (let i = 0; i < flareSeeds.length; i += 1) {
        const f = flareSeeds[i];
        const ang = f.angle + elapsed * f.speed;
        dummy.position.set(
          SUN_CENTER[0] + Math.cos(ang) * f.radius,
          SUN_CENTER[1] + f.y + Math.sin(elapsed * 1.4 + i) * 0.06,
          SUN_CENTER[2] + Math.sin(ang) * f.radius,
        );
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(f.scale);
        dummy.updateMatrix();
        flares.setMatrixAt(i, dummy.matrix);
      }
      flares.instanceMatrix.needsUpdate = true;
    }

    // Radial highlight burst when selecting a planet
    if (burstRingRef.current && selectedProjectId) {
      const idx = PROJECTS.findIndex((p) => p.id === selectedProjectId);
      const pose = planetPositionsRef.current[idx >= 0 ? idx : 0];
      if (pose) {
        burstRingRef.current.position.set(pose.x, pose.y, pose.z);
        burstScaleRef.current = THREE.MathUtils.lerp(burstScaleRef.current, 1.35, 0.09);
        burstRingRef.current.scale.setScalar(burstScaleRef.current);
      }
    }
  });

  const handleSelectPlanet = (project: ProjectEntry) => (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (event.delta > 5) return;
    setSelectedProjectId(project.id);
  };

  return (
    <group name="projects-galaxy">
      <color attach="background" args={['#040711']} />

      {/* Real-time light #3: blazing Sun pointLight illuminating all planets */}
      <pointLight
        position={[SUN_CENTER[0], SUN_CENTER[1], SUN_CENTER[2]]}
        color="#FFCA7A"
        intensity={4.2}
        distance={26}
        decay={1.1}
      />

      {/* Starfield */}
      <instancedMesh ref={starMeshRef} args={[starGeo, starMat, starCount]} frustumCulled={false} />

      {/* Blazing Golden Sun */}
      <group position={[SUN_CENTER[0], SUN_CENTER[1], SUN_CENTER[2]]}>
        <mesh>
          <sphereGeometry args={[0.88, 28, 28]} />
          <meshBasicMaterial color="#FFE7A8" />
        </mesh>
        <mesh ref={sunCoronaRef}>
          <planeGeometry args={[4.4, 4.4]} />
          <meshBasicMaterial
            map={sunGlowTex}
            transparent
            opacity={0.92}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>

      <instancedMesh
        ref={flareMeshRef}
        args={[flareGeo, flareMat, flareCount]}
        frustumCulled={false}
      />

      {/* Orbital track rings centered on the Sun */}
      {PROJECT_ORBITS.map((orbit, idx) => (
        <mesh
          key={idx}
          position={[SUN_CENTER[0], SUN_CENTER[1] + orbit.yOffset, SUN_CENTER[2]]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[orbit.radius, 0.012, 8, 96]} />
          <meshBasicMaterial
            color={idx === 0 ? '#FFB86B' : '#6C8CFF'}
            transparent
            opacity={0.28}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* Instanced Asteroid Belt */}
      <instancedMesh
        ref={asteroidMeshRef}
        args={[rockGeo, rockMat, asteroidCount]}
        frustumCulled={false}
      />

      {/* Background decorative gas giant + ringed planet */}
      <group position={[-5.4, 0.2, -1.8]}>
        <mesh>
          <sphereGeometry args={[0.38, 20, 20]} />
          <meshStandardMaterial color="#c99563" roughness={0.75} />
        </mesh>
      </group>
      <group position={[-0.6, 1.35, -4.6]} rotation={[0.4, 0.2, -0.25]}>
        <mesh>
          <sphereGeometry args={[0.32, 20, 20]} />
          <meshStandardMaterial color="#d9b47e" roughness={0.7} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.45, 0.72, 36]} />
          <meshStandardMaterial
            color="#c4a678"
            side={THREE.DoubleSide}
            transparent
            opacity={0.65}
          />
        </mesh>
      </group>

      {/* Radial golden burst ring when focusing a planet */}
      {selectedProjectId ? (
        <mesh ref={burstRingRef} rotation={[Math.PI / 2 - 0.3, 0, 0]}>
          <torusGeometry args={[0.92, 0.018, 10, 48]} />
          <meshBasicMaterial
            color="#FFB86B"
            transparent
            opacity={0.78}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ) : null}

      {/* Interactive 3D Project Planets driven by src/data/projects.ts */}
      {PROJECTS.slice(0, PROJECT_ORBITS.length).map((project, idx) => {
        const orbit = PROJECT_ORBITS[idx];
        const initialPose = getPlanetPosition(idx, 0);
        const isSelected = selectedProjectId === project.id;

        return (
          <group
            key={project.id}
            ref={(el) => {
              planetGroupRefs.current[idx] = el;
            }}
            position={[initialPose.x, initialPose.y, initialPose.z]}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
              setHovered(project.id);
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              document.body.style.cursor = '';
              setHovered(null);
            }}
            onClick={handleSelectPlanet(project)}
          >
            <group
              ref={(el) => {
                planetSpinRefs.current[idx] = el;
              }}
              scale={isSelected ? 1.15 : 1}
            >
              {/* Planet Type 1: 3D Metropolis City-Globe */}
              {orbit.kind === 'city' && (
                <>
                  <mesh>
                    <sphereGeometry args={[orbit.planetScale * 0.72, 24, 24]} />
                    <meshStandardMaterial
                      color="#16284a"
                      emissive="#4da8ff"
                      emissiveIntensity={0.45}
                      roughness={0.45}
                    />
                  </mesh>
                  <instancedMesh
                    ref={cityInstancedRef}
                    args={[towerGeo, towerMat, CITY_BUILDING_SEEDS.length]}
                  />
                  <mesh rotation={[Math.PI / 2 - 0.16, 0.1, 0]}>
                    <torusGeometry args={[0.85, 0.014, 10, 48]} />
                    <meshBasicMaterial
                      color="#FFB86B"
                      transparent
                      opacity={0.85}
                      blending={THREE.AdditiveBlending}
                      depthWrite={false}
                    />
                  </mesh>
                </>
              )}

              {/* Planet Type 2: Cyber Tech Engine Core */}
              {orbit.kind === 'cyber' && (
                <>
                  <mesh>
                    <icosahedronGeometry args={[orbit.planetScale * 0.78, 1]} />
                    <meshStandardMaterial
                      color="#202b40"
                      emissive="#6C8CFF"
                      emissiveIntensity={0.45}
                      roughness={0.3}
                      metalness={0.65}
                    />
                  </mesh>
                  <mesh>
                    <sphereGeometry args={[orbit.planetScale * 0.56, 16, 16]} />
                    <meshBasicMaterial color="#7BE0FF" wireframe />
                  </mesh>
                  <mesh rotation={[Math.PI / 3, 0.4, 0]}>
                    <torusGeometry args={[0.66, 0.018, 10, 42]} />
                    <meshBasicMaterial color="#FFB86B" />
                  </mesh>
                </>
              )}

              {/* Planet Type 3: Eco Terrain Earth Planet */}
              {orbit.kind === 'earth' && (
                <>
                  <mesh>
                    <sphereGeometry args={[orbit.planetScale * 0.85, 28, 28]} />
                    <meshStandardMaterial map={earthTex} roughness={0.68} metalness={0.05} />
                  </mesh>
                  <mesh>
                    <sphereGeometry args={[orbit.planetScale * 0.91, 24, 24]} />
                    <meshBasicMaterial
                      color="#7BE0FF"
                      transparent
                      opacity={0.14}
                      blending={THREE.AdditiveBlending}
                      depthWrite={false}
                    />
                  </mesh>
                </>
              )}
            </group>

            {!isSelected ? (
              <Html
                position={[0, orbit.planetScale + 0.34, 0]}
                center
                distanceFactor={8}
                zIndexRange={[15, 0]}
              >
                <button
                  type="button"
                  onClick={() => setSelectedProjectId(project.id)}
                  className="glass-panel whitespace-nowrap rounded-full px-3 py-1 font-display text-xs font-semibold text-ink transition hover:scale-105 hover:border-accent"
                >
                  {project.title}
                </button>
              </Html>
            ) : null}
          </group>
        );
      })}
    </group>
  );
}
