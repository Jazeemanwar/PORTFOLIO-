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
  const count = tier === 'high' ? 48 : tier === 'medium' ? 28 : 14;

  // Reusable Object3D avoids per-frame allocations inside useFrame
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const seeds = useMemo<ParticleSeed[]>(() => {
    const items: ParticleSeed[] = [];
    for (let i = 0; i < count; i += 1) {
      // Deterministic pseudo-random distribution around the floating desk void
      const angle = (i * 2.39996) % (Math.PI * 2);
      const radius = 3.2 + ((i * 7) % 10) * 0.36;
      items.push({
        x: Math.cos(angle) * radius,
        y: 0.3 + ((i * 13) % 14) * 0.24,
        z: Math.sin(angle) * radius - 0.5,
        speed: 0.3 + ((i * 3) % 7) * 0.08,
        phase: i * 0.85,
        scale: 0.03 + ((i * 5) % 4) * 0.014,
      });
    }
    return items;
  }, [count]);

  const geometry = useMemo(() => new THREE.OctahedronGeometry(1, 0), []);
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: theme === 'dark' ? '#6C8CFF' : '#4C6EF5',
        emissive: theme === 'dark' ? '#6C8CFF' : '#6C8CFF',
        emissiveIntensity: theme === 'dark' ? 0.65 : 0.35,
        roughness: 0.35,
        metalness: 0.1,
        transparent: true,
        opacity: theme === 'dark' ? 0.72 : 0.55,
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
      const bob = Math.sin(elapsed * seed.speed + seed.phase) * 0.16;
      dummy.position.set(seed.x, seed.y + bob, seed.z);
      dummy.rotation.set(elapsed * 0.25 + seed.phase, elapsed * 0.35 + seed.phase, 0);
      dummy.scale.setScalar(seed.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={meshRef} args={[geometry, material, count]} frustumCulled={false} />;
}
