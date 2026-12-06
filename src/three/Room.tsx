import { useEffect, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { UI_COPY } from '../data/sections';
import { useAppStore, type ThemeMode } from '../store/useAppStore';
import { Tooltip3D } from './Tooltip3D';

interface RoomProps {
  theme: ThemeMode;
  reducedMotion: boolean;
}

interface LeafSpec {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: [number, number, number];
}

const PLANT_LEAVES: LeafSpec[] = [
  { pos: [0, 0.34, 0], rot: [0.05, 0, 0.08], scale: [0.14, 0.65, 0.06] },
  { pos: [-0.14, 0.26, 0.08], rot: [0.35, 0.4, 0.45], scale: [0.13, 0.52, 0.05] },
  { pos: [0.15, 0.28, -0.06], rot: [-0.25, 0.2, -0.45], scale: [0.13, 0.55, 0.05] },
  { pos: [0.04, 0.24, 0.15], rot: [0.45, -0.2, 0.1], scale: [0.12, 0.48, 0.05] },
  { pos: [-0.06, 0.24, -0.14], rot: [-0.42, 0.1, 0.18], scale: [0.12, 0.48, 0.05] },
];

export function Room({ theme, reducedMotion }: RoomProps) {
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const setHovered = useAppStore((s) => s.setHovered);
  const [lampHovered, setLampHovered] = useState(false);
  const lampGroupRef = useRef<THREE.Group>(null);
  const plantGroupRef = useRef<THREE.Group>(null);

  const isDark = theme === 'dark';

  const palette = {
    floor: isDark ? '#18203c' : '#e6ebff',
    floorTrim: isDark ? '#25315c' : '#cbd4fa',
    wall: isDark ? '#131932' : '#eef1ff',
    rug: isDark ? '#212b52' : '#d6dfff',
    deskTop: isDark ? '#2a345c' : '#d8c3a5',
    deskEdge: isDark ? '#3a487a' : '#bfa582',
    metal: isDark ? '#4a5580' : '#586284',
    chair: isDark ? '#232c50' : '#4a588a',
    pot: isDark ? '#c47b5a' : '#d4845f',
    leaf: isDark ? '#47b881' : '#359c6b',
    mug: isDark ? '#e8ecff' : '#ffffff',
  };

  useEffect(() => {
    document.body.style.cursor = lampHovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [lampHovered]);

  useFrame((state) => {
    if (reducedMotion) return;
    if (lampGroupRef.current) {
      const targetScale = lampHovered ? 1.05 : 1;
      const next = THREE.MathUtils.lerp(lampGroupRef.current.scale.x, targetScale, 0.14);
      lampGroupRef.current.scale.setScalar(next);
    }
    if (plantGroupRef.current) {
      plantGroupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 1.1) * 0.02;
    }
  });

  const handleLampClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    toggleTheme();
  };

  return (
    <group name="room">
      {/* Floating low-poly room platform */}
      <mesh position={[0, -0.14, 0]} receiveShadow>
        <boxGeometry args={[6.2, 0.28, 4.4]} />
        <meshStandardMaterial color={palette.floor} roughness={0.85} metalness={0.05} />
      </mesh>
      <mesh position={[0, -0.3, 0]}>
        <boxGeometry args={[6.36, 0.06, 4.56]} />
        <meshStandardMaterial color={palette.floorTrim} roughness={0.75} metalness={0.15} />
      </mesh>

      {/* Corner backdrop walls */}
      <mesh position={[0, 1.32, -2.06]} receiveShadow>
        <boxGeometry args={[6.2, 2.64, 0.14]} />
        <meshStandardMaterial color={palette.wall} roughness={0.9} />
      </mesh>
      <mesh position={[-3.03, 1.32, 0]} receiveShadow>
        <boxGeometry args={[0.14, 2.64, 4.26]} />
        <meshStandardMaterial color={palette.wall} roughness={0.9} />
      </mesh>

      {/* Wall accent strip */}
      <mesh position={[0.1, 2.45, -1.98]}>
        <boxGeometry args={[5.4, 0.05, 0.03]} />
        <meshStandardMaterial
          color="#6C8CFF"
          emissive="#6C8CFF"
          emissiveIntensity={isDark ? 0.55 : 0.25}
        />
      </mesh>

      {/* Cozy circular desk rug */}
      <mesh position={[0.15, 0.015, 0.15]} receiveShadow>
        <cylinderGeometry args={[1.75, 1.78, 0.03, 24]} />
        <meshStandardMaterial color={palette.rug} roughness={0.95} />
      </mesh>

      {/* Desk surface & legs */}
      <group name="desk" position={[0.15, 0, -0.45]}>
        <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 0.12, 1.52]} />
          <meshStandardMaterial color={palette.deskTop} roughness={0.65} metalness={0.08} />
        </mesh>
        <mesh position={[0, 0.85, 0]}>
          <boxGeometry args={[3.32, 0.04, 1.44]} />
          <meshStandardMaterial color={palette.deskEdge} roughness={0.6} metalness={0.2} />
        </mesh>

        {/* Four tapered desk legs */}
        {(
          [
            [-1.5, 0.43, -0.62],
            [1.5, 0.43, -0.62],
            [-1.5, 0.43, 0.62],
            [1.5, 0.43, 0.62],
          ] as const
        ).map(([x, y, z], index) => (
          <mesh key={index} position={[x, y, z]} castShadow receiveShadow>
            <cylinderGeometry args={[0.055, 0.038, 0.86, 8]} />
            <meshStandardMaterial color={palette.metal} roughness={0.45} metalness={0.45} />
          </mesh>
        ))}

        {/* Desk mat + keyboard + mouse */}
        <mesh position={[0, 0.985, 0.2]} receiveShadow>
          <boxGeometry args={[1.25, 0.012, 0.52]} />
          <meshStandardMaterial color={isDark ? '#141a31' : '#313a5e'} roughness={0.85} />
        </mesh>
        <mesh position={[-0.08, 1.0, 0.2]} castShadow>
          <boxGeometry args={[0.68, 0.025, 0.24]} />
          <meshStandardMaterial color={isDark ? '#242e55' : '#4a5788'} roughness={0.5} />
        </mesh>
        <mesh position={[0.42, 1.0, 0.21]} castShadow>
          <boxGeometry args={[0.12, 0.025, 0.18]} />
          <meshStandardMaterial color="#6C8CFF" roughness={0.4} />
        </mesh>

        {/* Coffee mug */}
        <group position={[-0.78, 1.05, 0.34]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.07, 0.06, 0.14, 10]} />
            <meshStandardMaterial color={palette.mug} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.062, 0]}>
            <cylinderGeometry args={[0.058, 0.058, 0.015, 10]} />
            <meshStandardMaterial color="#5c3a21" roughness={0.4} />
          </mesh>
        </group>
      </group>

      {/* Low-poly ergonomic desk chair */}
      <group position={[0.2, 0, 0.78]} rotation={[0, 0.22, 0]}>
        <mesh position={[0, 0.08, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.36, 0.05, 5]} />
          <meshStandardMaterial color={palette.metal} roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.28, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.045, 0.38, 8]} />
          <meshStandardMaterial color={palette.metal} roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.66, 0.09, 0.62]} />
          <meshStandardMaterial color={palette.chair} roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.88, 0.27]} rotation={[-0.1, 0, 0]} castShadow>
          <boxGeometry args={[0.58, 0.68, 0.08]} />
          <meshStandardMaterial color={palette.chair} roughness={0.75} />
        </mesh>
      </group>

      {/* Interactive Desk Lamp (toggles light/dark theme) */}
      <group
        ref={lampGroupRef}
        name="lamp"
        position={[-1.22, 0.98, -0.86]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setLampHovered(true);
          setHovered('lamp');
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setLampHovered(false);
          setHovered(null);
        }}
        onClick={handleLampClick}
      >
        <mesh position={[0, 0.025, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.18, 0.05, 10]} />
          <meshStandardMaterial color={palette.metal} roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[-0.04, 0.25, -0.02]} rotation={[0.15, 0, -0.18]} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 0.46, 8]} />
          <meshStandardMaterial color={palette.metal} roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[0.08, 0.52, 0.04]} rotation={[0.25, 0, 0.45]} castShadow>
          <cylinderGeometry args={[0.02, 0.02, 0.34, 8]} />
          <meshStandardMaterial color={palette.metal} roughness={0.4} metalness={0.5} />
        </mesh>
        <group position={[0.2, 0.56, 0.1]} rotation={[0.35, 0, 0.65]}>
          <mesh castShadow>
            <coneGeometry args={[0.14, 0.22, 10]} />
            <meshStandardMaterial
              color={isDark ? '#FFB86B' : '#4a5580'}
              emissive="#FFB86B"
              emissiveIntensity={lampHovered ? 0.55 : isDark ? 0.22 : 0.05}
              roughness={0.4}
            />
          </mesh>
          <mesh position={[0, -0.09, 0]}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshStandardMaterial
              color="#FFB86B"
              emissive="#FFB86B"
              emissiveIntensity={isDark ? 1.8 : 0.4}
            />
          </mesh>
        </group>

        {/* Real-time light #3: warm lamp glow */}
        <pointLight
          position={[0.2, 0.42, 0.14]}
          color="#FFB86B"
          intensity={isDark ? 2.4 : 0.55}
          distance={4.2}
          decay={2}
        />

        <Tooltip3D
          visible={lampHovered}
          label={UI_COPY.nav.lampTooltip}
          subtitle={isDark ? 'Switch to Light' : 'Switch to Dark'}
          position={[0.16, 0.9, 0.08]}
        />
      </group>

      {/* Low-poly floor plant */}
      <group name="plant" position={[-2.35, 0, -1.25]}>
        <mesh position={[0, 0.26, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.26, 0.19, 0.52, 8]} />
          <meshStandardMaterial color={palette.pot} roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.04, 8]} />
          <meshStandardMaterial color="#3c2a21" roughness={0.95} />
        </mesh>
        <group ref={plantGroupRef} position={[0, 0.52, 0]}>
          {PLANT_LEAVES.map((leaf, idx) => (
            <mesh key={idx} position={leaf.pos} rotation={leaf.rot} scale={leaf.scale} castShadow>
              <dodecahedronGeometry args={[1, 0]} />
              <meshStandardMaterial color={palette.leaf} roughness={0.65} flatShading />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}
