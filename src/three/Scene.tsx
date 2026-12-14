import { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { PROJECTS } from '../data/projects';
import { useDeviceTier } from '../hooks/useDeviceTier';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useAppStore } from '../store/useAppStore';
import { CameraRig } from './CameraRig';
import { ComputerInterior } from './ComputerInterior';
import { HologramStage } from './HologramStage';
import { Interactives } from './Interactives';
import { Particles } from './Particles';
import { PROJECT_ORBITS, getPlanetPosition, type PlanetPose } from './galaxyOrbits';
import { MonitorWarpPortal } from './MonitorWarpPortal';
import { ProjectsGalaxy } from './ProjectsGalaxy';
import { Room } from './Room';

export default function Scene() {
  const section = useAppStore((s) => s.section);
  const theme = useAppStore((s) => s.theme);
  const setSection = useAppStore((s) => s.setSection);
  const setSelectedProjectId = useAppStore((s) => s.setSelectedProjectId);
  const setHovered = useAppStore((s) => s.setHovered);

  const tier = useDeviceTier();
  const reducedMotion = useReducedMotion();

  const [galaxyActive, setGalaxyActive] = useState(false);
  const planetPositionsRef = useRef<PlanetPose[]>(
    PROJECTS.slice(0, PROJECT_ORBITS.length).map((_, idx) => getPlanetPosition(idx, 0)),
  );

  const isDark = theme === 'dark';
  const dpr: [number, number] = tier === 'low' ? [1, 1.5] : [1, 2];

  // Brief monitor warp dive before switching into the 3D Projects Solar System
  useEffect(() => {
    if (section !== 'projects') {
      setGalaxyActive(false);
      return;
    }

    if (reducedMotion) {
      setGalaxyActive(true);
      return;
    }

    const timer = window.setTimeout(() => {
      setGalaxyActive(true);
    }, 520);

    return () => window.clearTimeout(timer);
  }, [reducedMotion, section]);

  const isWarpingToProjects = section === 'projects' && !galaxyActive;

  return (
    <div className="void-backdrop fixed inset-0 z-0 cursor-grab active:cursor-grabbing">
      <Canvas
        dpr={dpr}
        frameloop={reducedMotion ? 'demand' : 'always'}
        camera={{ fov: 40, near: 0.1, far: 140, position: [-0.28, -0.12, 1.75] }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: isDark ? 1.0 : 1.15,
        }}
        onPointerMissed={() => {
          setHovered(null);
          if (galaxyActive) {
            setSelectedProjectId(null);
          } else {
            setSection('hub');
          }
        }}
      >
        {/* Real-time light #1: low starlight hemisphere in space so planet night-sides stay dramatic */}
        <hemisphereLight
          args={[
            galaxyActive ? '#7da6ff' : isDark ? '#b8cde0' : '#ffffff',
            galaxyActive ? '#050812' : isDark ? '#3a2c22' : '#9aa3c7',
            galaxyActive ? 0.18 : isDark ? 0.6 : 0.95,
          ]}
        />

        {/* Real-time light #2: subtle rim fill */}
        <directionalLight
          position={[4, 3, 2]}
          intensity={galaxyActive ? 0.14 : isDark ? 0.95 : 1.2}
          color={isDark ? '#e6eff8' : '#ffffff'}
        />

        {galaxyActive ? (
          <ProjectsGalaxy
            tier={tier}
            reducedMotion={reducedMotion}
            planetPositionsRef={planetPositionsRef}
          />
        ) : (
          <>
            <Room theme={theme} reducedMotion={reducedMotion} />
            <ComputerInterior tier={tier} theme={theme} reducedMotion={reducedMotion} />
            <Interactives theme={theme} reducedMotion={reducedMotion} />
            <MonitorWarpPortal active={isWarpingToProjects} />
            <HologramStage reducedMotion={reducedMotion} />
            <Particles tier={tier} theme={theme} reducedMotion={reducedMotion} />
          </>
        )}

        <CameraRig
          reducedMotion={reducedMotion}
          galaxyActive={galaxyActive}
          planetPositionsRef={planetPositionsRef}
        />
      </Canvas>
    </div>
  );
}
