import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Billboard, Html } from '@react-three/drei';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { PROJECTS, type ProjectEntry } from '../data/projects';
import type { DeviceTier } from '../hooks/useDeviceTier';
import { useAppStore } from '../store/useAppStore';
import {
  createAsteroidSeeds,
  createCraggyAsteroidGeometry,
  getAsteroidCountsForTier,
  updateAsteroidInstancedMesh,
} from './asteroids';
import {
  COMPANION_PLANETS,
  PROJECT_ORBITS,
  SUN_CENTER,
  getOrbitPose,
  getPlanetPosition,
  type PlanetPose,
} from './galaxyOrbits';
import {
  createAsteroidRockTexture,
  createEarthCloudsTexture,
  createGasGiantTexture,
  createPlanetaryRingTexture,
  createRealisticEarthTexture,
  createRockyPlanetTexture,
  createSunCoronaTexture,
  createSunTexture,
} from './solarTextures';
import {
  SPACE_DOME_FRAGMENT_SHADER,
  SPACE_DOME_RADIUS,
  SPACE_DOME_VERTEX_SHADER,
  STARFIELD_FRAGMENT_SHADER,
  STARFIELD_VERTEX_SHADER,
  createStarfieldGeometry,
  getStarCountForTier,
} from './starfield';

interface ProjectsGalaxyProps {
  tier: DeviceTier;
  reducedMotion: boolean;
  planetPositionsRef: React.MutableRefObject<PlanetPose[]>;
}

export function ProjectsGalaxy({ tier, reducedMotion, planetPositionsRef }: ProjectsGalaxyProps) {
  const selectedProjectId = useAppStore((s) => s.selectedProjectId);
  const setSelectedProjectId = useAppStore((s) => s.setSelectedProjectId);
  const setHovered = useAppStore((s) => s.setHovered);
  const gl = useThree((s) => s.gl);

  const heroAsteroidMeshRef = useRef<THREE.InstancedMesh>(null);
  const beltAsteroidMeshRef = useRef<THREE.InstancedMesh>(null);
  const flareMeshRef = useRef<THREE.InstancedMesh>(null);
  const planetGroupRefs = useRef<Array<THREE.Group | null>>([]);
  const planetSpinRefs = useRef<Array<THREE.Group | null>>([]);
  const earthCloudsRef = useRef<THREE.Mesh>(null);
  const moonPivotRef = useRef<THREE.Group>(null);
  const companionRefs = useRef<Array<THREE.Group | null>>([]);
  const companionSpinRefs = useRef<Array<THREE.Mesh | null>>([]);
  const sunSphereRef = useRef<THREE.Mesh>(null);
  const sunCoronaRef = useRef<THREE.Mesh>(null);
  const burstRingRef = useRef<THREE.Mesh>(null);

  const frozenTimeRef = useRef(0);
  const burstScaleRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorScratch = useMemo(() => new THREE.Color(), []);

  const starCount = getStarCountForTier(tier);
  const { hero: heroAsteroidCount, belt: beltAsteroidCount } = getAsteroidCountsForTier(tier);
  const flareCount = tier === 'high' ? 64 : 32;

  // Procedural astronomical textures (all <= 1024x512)
  const asteroidTex = useMemo(() => createAsteroidRockTexture(), []);
  const sunTex = useMemo(() => createSunTexture(), []);
  const sunCoronaTex = useMemo(() => createSunCoronaTexture(), []);
  const earthTex = useMemo(() => createRealisticEarthTexture(), []);
  const earthCloudsTex = useMemo(() => createEarthCloudsTexture(), []);
  const marsTex = useMemo(() => createRockyPlanetTexture('#9b4628', '#682b17', 0.36), []);
  const mercuryTex = useMemo(() => createRockyPlanetTexture('#827d77', '#5a5652', 0.42), []);
  const moonTex = useMemo(() => createRockyPlanetTexture('#a3a09b', '#6d6b68', 0.45), []);
  const venusTex = useMemo(
    () => createGasGiantTexture(['#c99c62', '#e2c28b', '#b5844c', '#d8b47b']),
    [],
  );
  const jupiterTex = useMemo(
    () =>
      createGasGiantTexture(
        ['#9e7b5a', '#d9c4a3', '#b8764c', '#e6d3b8', '#96613d', '#ccb38f', '#826347'],
        true,
      ),
    [],
  );
  const saturnTex = useMemo(
    () => createGasGiantTexture(['#b39c74', '#dfd0ad', '#c4ae82', '#e8dbb9', '#a68d64']),
    [],
  );
  const neptuneTex = useMemo(
    () => createGasGiantTexture(['#1e4796', '#2e64c4', '#2452a8', '#3c77d6', '#193b80']),
    [],
  );
  const ringTex = useMemo(() => createPlanetaryRingTexture(), []);

  // Seamless 360° Milky Way sky dome + multi-scale procedural star layers
  const spaceDomeGeo = useMemo(() => new THREE.SphereGeometry(SPACE_DOME_RADIUS, 32, 24), []);
  const spaceDomeMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SPACE_DOME_VERTEX_SHADER,
        fragmentShader: SPACE_DOME_FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 0 },
          uReducedMotion: { value: 0 },
        },
        side: THREE.BackSide,
        depthWrite: false,
        toneMapped: false,
      }),
    [],
  );

  // High-density 3D parallax starfield (0 triangles, single GPU draw call)
  const starPointsGeo = useMemo(() => createStarfieldGeometry(starCount), [starCount]);
  const starPointsMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: STARFIELD_VERTEX_SHADER,
        fragmentShader: STARFIELD_FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: 1 },
          uReducedMotion: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [],
  );

  const heroRockGeo = useMemo(() => createCraggyAsteroidGeometry(1, 17), []);
  const beltRockGeo = useMemo(() => createCraggyAsteroidGeometry(0, 43), []);
  const rockMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ffffff',
        map: asteroidTex,
        bumpMap: asteroidTex,
        bumpScale: 0.018,
        roughness: 0.92,
        metalness: 0.12,
      }),
    [asteroidTex],
  );
  const flareGeo = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  const flareMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#FFD28A',
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  );

  // Build radial UV RingGeometry so planetary ring texture maps radially from inner to outer edge
  const saturnRingGeo = useMemo(() => {
    const geo = new THREE.RingGeometry(0.84, 1.56, 72);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i += 1) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const r = Math.sqrt(vx * vx + vy * vy);
      const u = (r - 0.84) / (1.56 - 0.84);
      uv.setXY(i, u, 0.5);
    }
    uv.needsUpdate = true;
    return geo;
  }, []);

  const heroAsteroidSeeds = useMemo(
    () => createAsteroidSeeds(heroAsteroidCount, 'hero'),
    [heroAsteroidCount],
  );
  const beltAsteroidSeeds = useMemo(
    () => createAsteroidSeeds(beltAsteroidCount, 'belt'),
    [beltAsteroidCount],
  );

  const flareSeeds = useMemo(
    () =>
      Array.from({ length: flareCount }, (_, i) => ({
        angle: (i / flareCount) * Math.PI * 2,
        radius: 1.02 + (i % 6) * 0.14,
        y: (((i * 11) % 11) - 5) * 0.1,
        scale: 0.015 + (i % 3) * 0.008,
        speed: 0.4 + (i % 4) * 0.1,
      })),
    [flareCount],
  );

  useEffect(() => {
    spaceDomeMat.uniforms.uReducedMotion.value = reducedMotion ? 1 : 0;
    starPointsMat.uniforms.uReducedMotion.value = reducedMotion ? 1 : 0;
    starPointsMat.uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2);
  }, [gl, reducedMotion, spaceDomeMat, starPointsMat, tier]);

  useEffect(() => {
    return () => {
      starPointsGeo.dispose();
    };
  }, [starPointsGeo]);

  useLayoutEffect(() => {
    const heroMesh = heroAsteroidMeshRef.current;
    if (heroMesh) {
      updateAsteroidInstancedMesh(heroMesh, heroAsteroidSeeds, 0, dummy);
      for (let i = 0; i < heroAsteroidSeeds.length; i += 1) {
        colorScratch.set(heroAsteroidSeeds[i].colorHex);
        heroMesh.setColorAt(i, colorScratch);
      }
      if (heroMesh.instanceColor) heroMesh.instanceColor.needsUpdate = true;
    }

    const beltMesh = beltAsteroidMeshRef.current;
    if (beltMesh) {
      updateAsteroidInstancedMesh(beltMesh, beltAsteroidSeeds, 0, dummy);
      for (let i = 0; i < beltAsteroidSeeds.length; i += 1) {
        colorScratch.set(beltAsteroidSeeds[i].colorHex);
        beltMesh.setColorAt(i, colorScratch);
      }
      if (beltMesh.instanceColor) beltMesh.instanceColor.needsUpdate = true;
    }
  }, [beltAsteroidSeeds, colorScratch, dummy, heroAsteroidSeeds]);

  useEffect(() => {
    return () => {
      spaceDomeGeo.dispose();
      spaceDomeMat.dispose();
      starPointsMat.dispose();
      asteroidTex.dispose();
      sunTex.dispose();
      sunCoronaTex.dispose();
      earthTex.dispose();
      earthCloudsTex.dispose();
      marsTex.dispose();
      mercuryTex.dispose();
      moonTex.dispose();
      venusTex.dispose();
      jupiterTex.dispose();
      saturnTex.dispose();
      neptuneTex.dispose();
      ringTex.dispose();
      heroRockGeo.dispose();
      beltRockGeo.dispose();
      rockMat.dispose();
      flareGeo.dispose();
      flareMat.dispose();
      saturnRingGeo.dispose();
    };
  }, [
    spaceDomeGeo,
    spaceDomeMat,
    starPointsMat,
    asteroidTex,
    sunTex,
    sunCoronaTex,
    earthTex,
    earthCloudsTex,
    marsTex,
    mercuryTex,
    moonTex,
    venusTex,
    jupiterTex,
    saturnTex,
    neptuneTex,
    ringTex,
    heroRockGeo,
    beltRockGeo,
    rockMat,
    flareGeo,
    flareMat,
    saturnRingGeo,
  ]);

  useEffect(() => {
    burstScaleRef.current = selectedProjectId ? 0.25 : 0;
  }, [selectedProjectId]);

  useFrame((state, delta) => {
    const pauseOrbit = selectedProjectId !== null || reducedMotion;
    if (!pauseOrbit) {
      frozenTimeRef.current += delta;
    }
    const orbitTime = frozenTimeRef.current;
    const elapsed = state.clock.elapsedTime;
    const shaderTime = reducedMotion ? 0 : elapsed;

    spaceDomeMat.uniforms.uTime.value = shaderTime;
    starPointsMat.uniforms.uTime.value = shaderTime;
    starPointsMat.uniforms.uPixelRatio.value = Math.min(state.gl.getPixelRatio(), 2);

    // Update interactive Project Planets along their elliptical inclined orbits
    PROJECTS.slice(0, PROJECT_ORBITS.length).forEach((_, idx) => {
      const pose = getPlanetPosition(idx, orbitTime);
      planetPositionsRef.current[idx] = pose;

      const grp = planetGroupRefs.current[idx];
      if (grp) {
        grp.position.set(pose.x, pose.y, pose.z);
      }
      const spin = planetSpinRefs.current[idx];
      if (spin && !reducedMotion) {
        spin.rotation.y += delta * (idx === 0 ? 0.18 : 0.24);
      }
    });

    // Update Earth cloud drift & Moon orbit
    if (earthCloudsRef.current && !reducedMotion) {
      earthCloudsRef.current.rotation.y += delta * 0.24;
    }
    if (moonPivotRef.current && !reducedMotion) {
      moonPivotRef.current.rotation.y += delta * 0.55;
    }

    // Update companion planets (Mercury, Venus, Neptune)
    COMPANION_PLANETS.forEach((planet, idx) => {
      const pose = getOrbitPose(
        planet.radiusX,
        planet.radiusZ,
        planet.startAngle,
        planet.speed,
        planet.inclination,
        orbitTime,
      );
      const grp = companionRefs.current[idx];
      if (grp) {
        grp.position.set(pose.x, pose.y, pose.z);
      }
      const mesh = companionSpinRefs.current[idx];
      if (mesh && !reducedMotion) {
        mesh.rotation.y += delta * 0.25;
      }
    });

    // Animate churning Sun photosphere & subtle corona breath
    if (!reducedMotion) {
      sunTex.offset.x = (elapsed * 0.014) % 1;
      if (sunSphereRef.current) {
        sunSphereRef.current.rotation.y = elapsed * 0.05;
      }
      if (sunCoronaRef.current) {
        const pulse = 1 + Math.sin(elapsed * 2.1) * 0.045;
        sunCoronaRef.current.scale.setScalar(pulse);
      }
    }

    // Keplerian inclined Main Belt, Jupiter Trojans, Kuiper Belt & eccentric crossing asteroids
    if (!reducedMotion) {
      if (heroAsteroidMeshRef.current) {
        updateAsteroidInstancedMesh(heroAsteroidMeshRef.current, heroAsteroidSeeds, elapsed, dummy);
      }
      if (beltAsteroidMeshRef.current) {
        updateAsteroidInstancedMesh(beltAsteroidMeshRef.current, beltAsteroidSeeds, elapsed, dummy);
      }
    }

    // Solar flare particles
    const flares = flareMeshRef.current;
    if (flares && !reducedMotion) {
      for (let i = 0; i < flareSeeds.length; i += 1) {
        const f = flareSeeds[i];
        const ang = f.angle + elapsed * f.speed;
        dummy.position.set(
          SUN_CENTER[0] + Math.cos(ang) * f.radius,
          SUN_CENTER[1] + f.y + Math.sin(elapsed * 1.4 + i) * 0.05,
          SUN_CENTER[2] + Math.sin(ang) * f.radius,
        );
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(f.scale);
        dummy.updateMatrix();
        flares.setMatrixAt(i, dummy.matrix);
      }
      flares.instanceMatrix.needsUpdate = true;
    }

    if (burstRingRef.current && selectedProjectId) {
      const idx = PROJECTS.findIndex((p) => p.id === selectedProjectId);
      const pose = planetPositionsRef.current[idx >= 0 ? idx : 0];
      if (pose) {
        burstRingRef.current.position.set(pose.x, pose.y, pose.z);
        burstScaleRef.current = THREE.MathUtils.lerp(burstScaleRef.current, 1.32, 0.09);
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
      <color attach="background" args={['#010308']} />

      {/* Seamless 360° Milky Way galactic dust & nested multi-scale star sky dome */}
      <mesh geometry={spaceDomeGeo} material={spaceDomeMat} renderOrder={-10} />

      {/* Real-time light #3: blazing Sun casting authentic day/night terminator shadows across all planets */}
      <pointLight
        position={[SUN_CENTER[0], SUN_CENTER[1], SUN_CENTER[2]]}
        color="#FFD699"
        intensity={6.2}
        distance={38}
        decay={0.78}
      />

      {/* High-density multi-spectral 3D parallax starfield (1 draw call, 0 triangles) */}
      <points
        geometry={starPointsGeo}
        material={starPointsMat}
        frustumCulled={false}
        renderOrder={-5}
      />

      {/* Blazing Animated Sun + Camera-facing Billboard Corona */}
      <group position={[SUN_CENTER[0], SUN_CENTER[1], SUN_CENTER[2]]}>
        <mesh ref={sunSphereRef}>
          <sphereGeometry args={[0.92, 36, 36]} />
          <meshBasicMaterial map={sunTex} toneMapped={false} />
        </mesh>
        {/* Soft chromosphere rim */}
        <mesh>
          <sphereGeometry args={[0.98, 28, 28]} />
          <meshBasicMaterial
            color="#ff9933"
            transparent
            opacity={0.28}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <Billboard>
          <mesh ref={sunCoronaRef}>
            <planeGeometry args={[5.2, 5.2]} />
            <meshBasicMaterial
              map={sunCoronaTex}
              transparent
              opacity={0.92}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </Billboard>
      </group>

      <instancedMesh
        ref={flareMeshRef}
        args={[flareGeo, flareMat, flareCount]}
        frustumCulled={false}
      />

      {/* Elliptical orbital track rings for both Project & Companion planets */}
      {PROJECT_ORBITS.map((orbit, idx) => (
        <group
          key={`proj-track-${idx}`}
          position={[SUN_CENTER[0], SUN_CENTER[1], SUN_CENTER[2]]}
          rotation={[0, 0, orbit.inclination]}
        >
          <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1, orbit.radiusZ / orbit.radiusX, 1]}>
            <torusGeometry args={[orbit.radiusX, 0.011, 6, 96]} />
            <meshBasicMaterial
              color="#7FA4FF"
              transparent
              opacity={0.24}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}

      {COMPANION_PLANETS.map((planet) => (
        <group
          key={`comp-track-${planet.id}`}
          position={[SUN_CENTER[0], SUN_CENTER[1], SUN_CENTER[2]]}
          rotation={[0, 0, planet.inclination]}
        >
          <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1, planet.radiusZ / planet.radiusX, 1]}>
            <torusGeometry args={[planet.radiusX, 0.007, 6, 84]} />
            <meshBasicMaterial
              color="#7888a8"
              transparent
              opacity={0.12}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}

      {/* Instanced craggy asteroids: Main Belt, L4/L5 Trojans, Kuiper Belt & eccentric grazers */}
      <instancedMesh
        key={`hero-asteroids-${heroAsteroidCount}`}
        ref={heroAsteroidMeshRef}
        args={[heroRockGeo, rockMat, heroAsteroidCount]}
        frustumCulled={false}
      />
      <instancedMesh
        key={`belt-asteroids-${beltAsteroidCount}`}
        ref={beltAsteroidMeshRef}
        args={[beltRockGeo, rockMat, beltAsteroidCount]}
        frustumCulled={false}
      />

      {/* Companion Planets (Mercury, Venus, Neptune) */}
      {COMPANION_PLANETS.map((planet, idx) => {
        const init = getOrbitPose(
          planet.radiusX,
          planet.radiusZ,
          planet.startAngle,
          planet.speed,
          planet.inclination,
          0,
        );
        const tex =
          planet.kind === 'mercury' ? mercuryTex : planet.kind === 'venus' ? venusTex : neptuneTex;

        return (
          <group
            key={planet.id}
            ref={(el) => {
              companionRefs.current[idx] = el;
            }}
            position={[init.x, init.y, init.z]}
          >
            <mesh
              ref={(el) => {
                companionSpinRefs.current[idx] = el;
              }}
              rotation={[0, 0, 0.2]}
            >
              <sphereGeometry args={[planet.scale, 28, 28]} />
              <meshStandardMaterial
                map={tex}
                bumpMap={planet.kind === 'mercury' ? tex : undefined}
                bumpScale={0.015}
                roughness={planet.kind === 'mercury' ? 0.92 : 0.72}
                metalness={0.04}
              />
            </mesh>
          </group>
        );
      })}

      {/* Radial golden highlight ring around selected Project Planet */}
      {selectedProjectId ? (
        <mesh ref={burstRingRef} rotation={[Math.PI / 2 - 0.3, 0, 0]}>
          <torusGeometry args={[0.92, 0.016, 10, 48]} />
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
              {/* Planet 0: Realistic Terra/Earth with Rotating Cloud Layer, Rayleigh Rim & Orbiting Moon */}
              {orbit.kind === 'earth-city' && (
                <group rotation={[0, 0, 0.41]}>
                  <mesh>
                    <sphereGeometry args={[orbit.planetScale, 36, 36]} />
                    <meshStandardMaterial
                      map={earthTex}
                      bumpMap={earthTex}
                      bumpScale={0.012}
                      roughness={0.62}
                      metalness={0.08}
                    />
                  </mesh>
                  <mesh ref={earthCloudsRef}>
                    <sphereGeometry args={[orbit.planetScale * 1.022, 32, 32]} />
                    <meshStandardMaterial
                      map={earthCloudsTex}
                      transparent
                      opacity={0.85}
                      depthWrite={false}
                      roughness={0.9}
                    />
                  </mesh>
                  <mesh>
                    <sphereGeometry args={[orbit.planetScale * 1.055, 28, 28]} />
                    <meshBasicMaterial
                      color="#6cb8ff"
                      transparent
                      opacity={0.14}
                      blending={THREE.AdditiveBlending}
                      depthWrite={false}
                    />
                  </mesh>
                  {/* Orbiting Moon */}
                  <group ref={moonPivotRef} rotation={[0.18, 0, 0.1]}>
                    <mesh position={[orbit.planetScale * 1.75, 0, 0]}>
                      <sphereGeometry args={[0.12, 20, 20]} />
                      <meshStandardMaterial
                        map={moonTex}
                        bumpMap={moonTex}
                        bumpScale={0.012}
                        roughness={0.94}
                      />
                    </mesh>
                  </group>
                </group>
              )}

              {/* Planet 1: Cratered Red Mars-Class World + Orbital Telemetry Ring */}
              {orbit.kind === 'mars-tech' && (
                <group rotation={[0, 0, 0.44]}>
                  <mesh>
                    <sphereGeometry args={[orbit.planetScale, 32, 32]} />
                    <meshStandardMaterial
                      map={marsTex}
                      bumpMap={marsTex}
                      bumpScale={0.02}
                      roughness={0.88}
                      metalness={0.04}
                    />
                  </mesh>
                  <mesh>
                    <sphereGeometry args={[orbit.planetScale * 1.04, 24, 24]} />
                    <meshBasicMaterial
                      color="#ff8c5a"
                      transparent
                      opacity={0.1}
                      blending={THREE.AdditiveBlending}
                      depthWrite={false}
                    />
                  </mesh>
                  <mesh rotation={[Math.PI / 2 - 0.15, 0.12, 0]}>
                    <torusGeometry args={[orbit.planetScale * 1.38, 0.008, 8, 48]} />
                    <meshBasicMaterial
                      color="#7BE0FF"
                      transparent
                      opacity={0.55}
                      blending={THREE.AdditiveBlending}
                      depthWrite={false}
                    />
                  </mesh>
                </group>
              )}

              {/* Planet 2: Jupiter-Class Banded Gas Giant with Great Red Spot */}
              {orbit.kind === 'jupiter-giant' && (
                <group rotation={[0.04, 0, 0.05]}>
                  <mesh>
                    <sphereGeometry args={[orbit.planetScale, 36, 36]} />
                    <meshStandardMaterial map={jupiterTex} roughness={0.68} metalness={0.04} />
                  </mesh>
                  <mesh>
                    <sphereGeometry args={[orbit.planetScale * 1.035, 24, 24]} />
                    <meshBasicMaterial
                      color="#f3be8a"
                      transparent
                      opacity={0.09}
                      blending={THREE.AdditiveBlending}
                      depthWrite={false}
                    />
                  </mesh>
                </group>
              )}

              {/* Planet 3: Realistic Ringed Saturn-Class Gas Giant with Cassini Division */}
              {orbit.kind === 'saturn-ring' && (
                <group rotation={[0.16, 0, 0.46]}>
                  <mesh>
                    <sphereGeometry args={[orbit.planetScale, 36, 36]} />
                    <meshStandardMaterial map={saturnTex} roughness={0.7} metalness={0.05} />
                  </mesh>
                  <mesh geometry={saturnRingGeo} rotation={[Math.PI / 2, 0, 0]}>
                    <meshStandardMaterial
                      map={ringTex}
                      transparent
                      side={THREE.DoubleSide}
                      roughness={0.75}
                      depthWrite={false}
                    />
                  </mesh>
                </group>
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
