import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { isComputerSection } from '../data/sections';
import { useAppStore } from '../store/useAppStore';

interface HologramStageProps {
  reducedMotion: boolean;
}

export function HologramStage({ reducedMotion }: HologramStageProps) {
  const section = useAppStore((s) => s.section);
  const auxHologramRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;

    if (
      auxHologramRef.current &&
      (section === 'about' || section === 'resume' || section === 'contact')
    ) {
      auxHologramRef.current.rotation.y = t * 0.65;
      auxHologramRef.current.position.y = Math.sin(t * 1.6) * 0.03;
    }
  });

  if (section === 'hub' || section === 'projects' || isComputerSection(section)) return null;

  return (
    <group name="hologram-stage">
      {/* ABOUT / RESUME / CONTACT: Compact section-anchored holographic accents */}
      {section === 'about' && (
        <group position={[-3.02, -0.68, -3.52]}>
          <group ref={auxHologramRef}>
            <mesh>
              <octahedronGeometry args={[0.14, 0]} />
              <meshStandardMaterial
                color="#7BE0FF"
                emissive="#6C8CFF"
                emissiveIntensity={1.2}
                wireframe
              />
            </mesh>
          </group>
        </group>
      )}

      {section === 'resume' && (
        <group position={[-3.48, -0.45, -3.48]}>
          <group ref={auxHologramRef}>
            {[-0.06, 0, 0.06].map((zOff, i) => (
              <mesh key={i} position={[i * 0.04, i * 0.03, zOff]} rotation={[0, 0.25, 0]}>
                <boxGeometry args={[0.2, 0.26, 0.012]} />
                <meshStandardMaterial
                  color="#6C8CFF"
                  emissive="#7BE0FF"
                  emissiveIntensity={0.85}
                  transparent
                  opacity={0.55}
                />
              </mesh>
            ))}
          </group>
        </group>
      )}

      {section === 'contact' && (
        <group position={[-0.52, -0.38, -3.45]}>
          <group ref={auxHologramRef}>
            {[0.24, 0.36].map((radius, i) => (
              <mesh key={i} rotation={[Math.PI / 2 - 0.3, 0, 0]}>
                <torusGeometry args={[radius, 0.008, 8, 36]} />
                <meshBasicMaterial
                  color={i === 0 ? '#FFB86B' : '#7BE0FF'}
                  transparent
                  opacity={0.72}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                />
              </mesh>
            ))}
          </group>
        </group>
      )}
    </group>
  );
}
