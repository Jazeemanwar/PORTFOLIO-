import { useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import { useDeviceTier } from '../hooks/useDeviceTier';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useAppStore } from '../store/useAppStore';
import { CameraRig } from './CameraRig';
import { Interactives } from './Interactives';
import { Particles } from './Particles';
import { Room } from './Room';

export default function Scene() {
  const theme = useAppStore((s) => s.theme);
  const setSection = useAppStore((s) => s.setSection);
  const setHovered = useAppStore((s) => s.setHovered);
  const setSceneReady = useAppStore((s) => s.setSceneReady);
  const tier = useDeviceTier();
  const reducedMotion = useReducedMotion();

  const isDark = theme === 'dark';
  const dpr: [number, number] = tier === 'low' ? [1, 1.5] : [1, 2];

  useEffect(() => {
    setSceneReady(true);
    return () => setSceneReady(false);
  }, [setSceneReady]);

  return (
    <div className="void-backdrop fixed inset-0 z-0">
      <Canvas
        shadows
        dpr={dpr}
        frameloop={reducedMotion ? 'demand' : 'always'}
        camera={{ fov: 42, near: 0.1, far: 60, position: [4.2, 3.25, 5.4] }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onPointerMissed={() => {
          setHovered(null);
          setSection('hub');
        }}
      >
        <fog attach="fog" args={[isDark ? '#0B1020' : '#F4F6FF', 10, 24]} />

        {/* Real-time light #1: soft ambient hemisphere */}
        <hemisphereLight
          args={[
            isDark ? '#8FA9FF' : '#FFFFFF',
            isDark ? '#151B33' : '#CBD4FA',
            isDark ? 0.72 : 0.95,
          ]}
        />

        {/* Real-time light #2: soft key directional shadow */}
        <directionalLight
          position={[4.8, 7.5, 5.2]}
          intensity={isDark ? 1.15 : 1.35}
          color={isDark ? '#E8ECFF' : '#FFFDF8'}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-near={1}
          shadow-camera-far={20}
          shadow-camera-left={-4.5}
          shadow-camera-right={4.5}
          shadow-camera-top={4.5}
          shadow-camera-bottom={-4.5}
          shadow-bias={-0.0005}
        />

        <Room theme={theme} reducedMotion={reducedMotion} />
        <Interactives theme={theme} reducedMotion={reducedMotion} />
        <Particles tier={tier} theme={theme} reducedMotion={reducedMotion} />

        {/* Baked-once contact shadow for soft grounding */}
        <ContactShadows
          position={[0, 0.006, 0]}
          frames={1}
          scale={8.5}
          blur={2.2}
          opacity={isDark ? 0.45 : 0.25}
          resolution={256}
          color={isDark ? '#040712' : '#25315c'}
        />

        <CameraRig reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}
