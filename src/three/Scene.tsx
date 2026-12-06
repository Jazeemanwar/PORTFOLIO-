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
        camera={{ fov: 44, near: 0.1, far: 50, position: [-0.82, 1.55, 2.75] }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onPointerMissed={() => {
          setHovered(null);
          setSection('hub');
        }}
      >
        <fog attach="fog" args={[isDark ? '#0B1020' : '#F4F6FF', 8, 22]} />

        {/* Real-time light #1: cool window sky fill + warm oak floor bounce */}
        <hemisphereLight
          args={[
            isDark ? '#9db3c9' : '#e6f0fa',
            isDark ? '#5a3d27' : '#8d6240',
            isDark ? 0.68 : 1.05,
          ]}
        />

        {/* Real-time light #2: cool daylight streaming from the right paned window */}
        <directionalLight
          position={[6.2, 4.4, 1.8]}
          intensity={isDark ? 1.35 : 1.65}
          color={isDark ? '#dce8f5' : '#fffdf8'}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-near={1}
          shadow-camera-far={18}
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
          position={[-0.25, 0.004, 0]}
          frames={1}
          scale={8.5}
          blur={2.2}
          opacity={isDark ? 0.42 : 0.24}
          resolution={256}
          color={isDark ? '#06080f' : '#25315c'}
        />

        <CameraRig reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}
