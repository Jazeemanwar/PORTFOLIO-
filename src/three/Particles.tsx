import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { isComputerSection } from '../data/sections';
import type { DeviceTier } from '../hooks/useDeviceTier';
import { useAppStore, type ThemeMode } from '../store/useAppStore';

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
  const section = useAppStore((s) => s.section);
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = tier === 'high' ? 64 : tier === 'medium' ? 38 : 16;

  // Reusable Object3D avoids per-frame allocations inside useFrame
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const seeds = useMemo<ParticleSeed[]>(() => {
    const items: ParticleSeed[] = [];
    for (let i = 0; i < count; i += 1) {
      items.push({
        x: -3.2 + ((i * 7) % 19) * 0.34,
        y: -1.4 + ((i * 11) % 15) * 0.22,
        z: -3.5 + ((i * 5) % 9) * 0.18,
        speed: 0.3 + ((i * 3) % 6) * 0.06,
        phase: i * 0.75,
        scale: 0.008 + ((i * 4) % 3) * 0.004,
      });
    }
    return items;
  }, [count]);

  const geometry = useMemo(() => new THREE.SphereGeometry(1, 6, 6), []);
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: theme === 'dark' ? '#FFD796' : '#6C8CFF',
        transparent: true,
        opacity: theme === 'dark' ? 0.72 : 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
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
      const bob = Math.sin(elapsed * seed.speed + seed.phase) * 0.1;
      const pulse = 0.75 + Math.sin(elapsed * 1.8 + seed.phase) * 0.25;
      dummy.position.set(seed.x, seed.y + bob, seed.z);
      dummy.scale.setScalar(seed.scale * pulse);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      visible={!isComputerSection(section)}
      args={[geometry, material, count]}
      frustumCulled={false}
    />
  );
}
