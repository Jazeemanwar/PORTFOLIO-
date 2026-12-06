import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { DeviceTier } from '../hooks/useDeviceTier';
import type { ThemeMode } from '../store/useAppStore';

interface ParticlesProps {
  tier: DeviceTier;
  theme: ThemeMode;
  reducedMotion: boolean;
}

interface ParticleSeed {
  x: number;
  y: number;
  z: number;
  speed: number;
  phase: number;
  scale: number;
}

export function Particles({ tier, theme, reducedMotion }: ParticlesProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = tier === 'high' ? 32 : tier === 'medium' ? 20 : 10;

  // Reusable Object3D avoids per-frame allocations inside useFrame
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const seeds = useMemo<ParticleSeed[]>(() => {
    const items: ParticleSeed[] = [];
    for (let i = 0; i < count; i += 1) {
      // Gentle dust motes floating inside the sunlit window beam and room interior
      items.push({
        x: 0.2 + ((i * 7) % 11) * 0.22,
        y: 0.65 + ((i * 13) % 10) * 0.21,
        z: -1.35 + ((i * 5) % 9) * 0.28,
        speed: 0.22 + ((i * 3) % 5) * 0.06,
        phase: i * 0.9,
        scale: 0.011 + ((i * 4) % 3) * 0.004,
      });
    }
    return items;
  }, [count]);

  const geometry = useMemo(() => new THREE.OctahedronGeometry(1, 0), []);
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: theme === 'dark' ? '#FFB86B' : '#6C8CFF',
        emissive: theme === 'dark' ? '#FFB86B' : '#6C8CFF',
        emissiveIntensity: theme === 'dark' ? 0.6 : 0.35,
        roughness: 0.4,
        transparent: true,
        opacity: theme === 'dark' ? 0.55 : 0.42,
      }),
    [theme],
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    seeds.forEach((seed, idx) => {
      dummy.position.set(seed.x, seed.y, seed.z);
      dummy.rotation.set(seed.phase, seed.phase * 0.5, 0);
      dummy.scale.setScalar(seed.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [dummy, seeds]);

  useFrame((state) => {
    if (reducedMotion) return;
    const mesh = meshRef.current;
    if (!mesh) return;

    const elapsed = state.clock.elapsedTime;
    for (let i = 0; i < seeds.length; i += 1) {
      const seed = seeds[i];
      const bob = Math.sin(elapsed * seed.speed + seed.phase) * 0.09;
      dummy.position.set(seed.x, seed.y + bob, seed.z);
      dummy.rotation.set(elapsed * 0.2 + seed.phase, elapsed * 0.3 + seed.phase, 0);
      dummy.scale.setScalar(seed.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={meshRef} args={[geometry, material, count]} frustumCulled={false} />;
}
