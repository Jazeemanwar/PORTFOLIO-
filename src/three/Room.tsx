import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { UI_COPY } from '../data/sections';
import { useAppStore, type ThemeMode } from '../store/useAppStore';
import { Tooltip3D } from './Tooltip3D';
import {
  createBotanicalArtTexture,
  createCityViewTexture,
  createHerringboneTexture,
  createRugTexture,
  createWorldMapTexture,
} from './roomTextures';

interface RoomProps {
  theme: ThemeMode;
  reducedMotion: boolean;
}

interface LeafSpec {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: [number, number, number];
}

const WINDOW_PLANT_LEAVES: LeafSpec[] = [
  { pos: [0, 0.16, 0], rot: [0.05, 0, 0.1], scale: [0.075, 0.14, 0.055] },
  { pos: [-0.07, 0.13, 0.04], rot: [0.35, 0.4, 0.4], scale: [0.065, 0.12, 0.05] },
  { pos: [0.07, 0.14, -0.04], rot: [-0.25, 0.2, -0.4], scale: [0.065, 0.12, 0.05] },
  { pos: [0.02, 0.12, 0.08], rot: [0.42, -0.2, 0.1], scale: [0.06, 0.11, 0.045] },
  { pos: [-0.03, 0.12, -0.07], rot: [-0.38, 0.1, 0.18], scale: [0.06, 0.11, 0.045] },
];

const CHAIR_SPOKE_ANGLES = [0, 1.256, 2.513, 3.77, 5.026];

export function Room({ theme, reducedMotion }: RoomProps) {
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const setHovered = useAppStore((s) => s.setHovered);
  const [lampHovered, setLampHovered] = useState(false);

  const lampGroupRef = useRef<THREE.Group>(null);
  const plantGroupRef = useRef<THREE.Group>(null);

  const isDark = theme === 'dark';

  const floorTex = useMemo(() => createHerringboneTexture(isDark), [isDark]);
  const rugTex = useMemo(() => createRugTexture(isDark), [isDark]);
  const botanicalTex = useMemo(() => createBotanicalArtTexture(), []);
  const worldMapTex = useMemo(() => createWorldMapTexture(), []);
  const cityTex = useMemo(() => createCityViewTexture(isDark), [isDark]);

  useEffect(() => {
    return () => {
      floorTex.dispose();
      rugTex.dispose();
      cityTex.dispose();
    };
  }, [floorTex, rugTex, cityTex]);

  useEffect(() => {
    return () => {
      botanicalTex.dispose();
      worldMapTex.dispose();
    };
  }, [botanicalTex, worldMapTex]);

  const palette = {
    wall: isDark ? '#585c58' : '#b7bdb7',
    trim: isDark ? '#3c4244' : '#7c8588',
    windowFrame: isDark ? '#4a555b' : '#808f96',
    woodMain: isDark ? '#784c2d' : '#94623d',
    woodDark: isDark ? '#54331d' : '#6c4428',
    woodFrame: isDark ? '#8b5c38' : '#a8744a',
    leather: isDark ? '#8c5d3c' : '#a6714c',
    darkMetal: isDark ? '#1e2228' : '#323842',
    brass: isDark ? '#9a7b45' : '#b59254',
    pot: isDark ? '#c6bfb0' : '#ddd6c7',
    leaf: isDark ? '#3f7640' : '#4a8a4b',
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
      {/* Herringbone oak wood floor */}
      <mesh position={[-0.25, -0.1, 0.3]} receiveShadow>
        <boxGeometry args={[5.9, 0.2, 5.0]} />
        <meshStandardMaterial map={floorTex} roughness={0.72} metalness={0.05} />
      </mesh>

      {/* Woven floor rug under desk chair */}
      <mesh position={[-0.35, 0.008, 0.25]} receiveShadow>
        <boxGeometry args={[2.75, 0.016, 2.35]} />
        <meshStandardMaterial map={rugTex} roughness={0.95} />
      </mesh>

      {/* Main desk wall (back wall along -Z) */}
      <mesh position={[-0.25, 1.55, -2.14]} receiveShadow>
        <boxGeometry args={[5.9, 3.1, 0.14]} />
        <meshStandardMaterial color={palette.wall} roughness={0.9} />
      </mesh>
      {/* Back wall baseboard, chair rail & crown molding */}
      <mesh position={[-0.25, 0.09, -2.05]} receiveShadow>
        <boxGeometry args={[5.8, 0.18, 0.04]} />
        <meshStandardMaterial color={palette.trim} roughness={0.75} />
      </mesh>
      <mesh position={[-0.25, 1.04, -2.05]} receiveShadow>
        <boxGeometry args={[5.8, 0.05, 0.04]} />
        <meshStandardMaterial color={palette.trim} roughness={0.75} />
      </mesh>
      <mesh position={[-0.25, 3.04, -2.04]} receiveShadow>
        <boxGeometry args={[5.8, 0.12, 0.06]} />
        <meshStandardMaterial color={palette.trim} roughness={0.75} />
      </mesh>

      {/* Right window wall (+X) constructed around a true recessed tall paned window */}
      {/* Below window sill */}
      <mesh position={[2.64, 0.36, 0.3]} receiveShadow>
        <boxGeometry args={[0.14, 0.72, 5.0]} />
        <meshStandardMaterial color={palette.wall} roughness={0.9} />
      </mesh>
      {/* Above window */}
      <mesh position={[2.64, 2.94, 0.3]} receiveShadow>
        <boxGeometry args={[0.14, 0.32, 5.0]} />
        <meshStandardMaterial color={palette.wall} roughness={0.9} />
      </mesh>
      {/* Wall section behind window */}
      <mesh position={[2.64, 1.75, -1.425]} receiveShadow>
        <boxGeometry args={[0.14, 2.06, 1.55]} />
        <meshStandardMaterial color={palette.wall} roughness={0.9} />
      </mesh>
      {/* Wall section in front of window */}
      <mesh position={[2.64, 1.75, 1.875]} receiveShadow>
        <boxGeometry args={[0.14, 2.06, 1.85]} />
        <meshStandardMaterial color={palette.wall} roughness={0.9} />
      </mesh>

      {/* Window wall baseboard, chair rail & crown molding */}
      <mesh position={[2.55, 0.09, 0.3]} receiveShadow>
        <boxGeometry args={[0.04, 0.18, 4.9]} />
        <meshStandardMaterial color={palette.trim} roughness={0.75} />
      </mesh>
      <mesh position={[2.55, 1.04, -1.42]} receiveShadow>
        <boxGeometry args={[0.04, 0.05, 1.5]} />
        <meshStandardMaterial color={palette.trim} roughness={0.75} />
      </mesh>
      <mesh position={[2.55, 1.04, 1.88]} receiveShadow>
        <boxGeometry args={[0.04, 0.05, 1.82]} />
        <meshStandardMaterial color={palette.trim} roughness={0.75} />
      </mesh>
      <mesh position={[2.54, 3.04, 0.3]} receiveShadow>
        <boxGeometry args={[0.06, 0.12, 4.9]} />
        <meshStandardMaterial color={palette.trim} roughness={0.75} />
      </mesh>

      {/* Deep window alcove, trim, sill, muntin grid & city view */}
      <group name="window-alcove" position={[2.62, 0, 0.15]}>
        {/* Outer window casing */}
        <mesh position={[-0.08, 1.75, -0.84]} castShadow>
          <boxGeometry args={[0.06, 2.2, 0.1]} />
          <meshStandardMaterial color={palette.windowFrame} roughness={0.7} />
        </mesh>
        <mesh position={[-0.08, 1.75, 0.84]} castShadow>
          <boxGeometry args={[0.06, 2.2, 0.1]} />
          <meshStandardMaterial color={palette.windowFrame} roughness={0.7} />
        </mesh>
        <mesh position={[-0.08, 2.82, 0]} castShadow>
          <boxGeometry args={[0.08, 0.1, 1.82]} />
          <meshStandardMaterial color={palette.windowFrame} roughness={0.7} />
        </mesh>
        {/* Deep window sill + apron box */}
        <mesh position={[0.08, 0.71, 0]} receiveShadow castShadow>
          <boxGeometry args={[0.42, 0.05, 1.78]} />
          <meshStandardMaterial color={palette.windowFrame} roughness={0.65} />
        </mesh>
        <mesh position={[-0.04, 0.36, 0]} receiveShadow>
          <boxGeometry args={[0.16, 0.68, 1.72]} />
          <meshStandardMaterial color={palette.windowFrame} roughness={0.75} />
        </mesh>
        {/* Recessed shutter reveals */}
        <mesh position={[0.14, 1.75, -0.78]} receiveShadow>
          <boxGeometry args={[0.32, 2.06, 0.05]} />
          <meshStandardMaterial color={palette.windowFrame} roughness={0.7} />
        </mesh>
        <mesh position={[0.14, 1.75, 0.78]} receiveShadow>
          <boxGeometry args={[0.32, 2.06, 0.05]} />
          <meshStandardMaterial color={palette.windowFrame} roughness={0.7} />
        </mesh>
        <mesh position={[0.14, 2.76, 0]}>
          <boxGeometry args={[0.32, 0.05, 1.6]} />
          <meshStandardMaterial color={palette.windowFrame} roughness={0.7} />
        </mesh>

        {/* Window grid muntin bars (3 vertical, 4 horizontal) */}
        {[-0.38, 0, 0.38].map((zOff, i) => (
          <mesh key={`v-${i}`} position={[0.26, 1.75, zOff]}>
            <boxGeometry args={[0.03, 2.04, 0.035]} />
            <meshStandardMaterial color={palette.windowFrame} roughness={0.6} />
          </mesh>
        ))}
        {[1.1, 1.52, 1.94, 2.36].map((yPos, i) => (
          <mesh key={`h-${i}`} position={[0.26, yPos, 0]}>
            <boxGeometry args={[0.03, 0.035, 1.56]} />
            <meshStandardMaterial color={palette.windowFrame} roughness={0.6} />
          </mesh>
        ))}

        {/* Subtle curtain rod above window */}
        <mesh position={[-0.14, 2.94, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.014, 0.014, 1.98, 8]} />
          <meshStandardMaterial color={palette.darkMetal} roughness={0.4} metalness={0.5} />
        </mesh>

        {/* Hazy city skyline outside window */}
        <mesh position={[0.34, 1.75, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[1.65, 2.1]} />
          <meshStandardMaterial
            map={cityTex}
            emissiveMap={cityTex}
            emissive="#ffffff"
            emissiveIntensity={isDark ? 0.85 : 1.05}
            roughness={1}
          />
        </mesh>
      </group>

      {/* Potted green plant sitting on window sill */}
      <group name="plant" position={[2.58, 0.735, -0.24]}>
        <mesh position={[0, 0.085, 0]} castShadow>
          <cylinderGeometry args={[0.095, 0.075, 0.17, 10]} />
          <meshStandardMaterial color={palette.pot} roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.082, 0.082, 0.02, 10]} />
          <meshStandardMaterial color="#3b291e" roughness={0.95} />
        </mesh>
        <group ref={plantGroupRef} position={[0, 0.17, 0]}>
          {WINDOW_PLANT_LEAVES.map((leaf, idx) => (
            <mesh key={idx} position={leaf.pos} rotation={leaf.rot} scale={leaf.scale} castShadow>
              <dodecahedronGeometry args={[1, 0]} />
              <meshStandardMaterial color={palette.leaf} roughness={0.7} flatShading />
            </mesh>
          ))}
        </group>
      </group>

      {/* Two framed wall artworks above desk */}
      {/* Left vertical botanical frame */}
      <group position={[-1.78, 1.98, -2.05]}>
        <mesh castShadow>
          <boxGeometry args={[0.68, 0.86, 0.035]} />
          <meshStandardMaterial color={palette.woodFrame} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[0.6, 0.78]} />
          <meshStandardMaterial map={botanicalTex} roughness={0.85} />
        </mesh>
      </group>

      {/* Right horizontal vintage world map frame */}
      <group position={[-0.58, 1.98, -2.05]}>
        <mesh castShadow>
          <boxGeometry args={[1.18, 0.78, 0.035]} />
          <meshStandardMaterial color={palette.woodFrame} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[1.1, 0.7]} />
          <meshStandardMaterial map={worldMapTex} roughness={0.85} />
        </mesh>
      </group>

      {/* Brass floor lamp on left */}
      <group name="floor-lamp" position={[-2.62, 0, -1.2]}>
        <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.2, 0.22, 0.04, 14]} />
          <meshStandardMaterial color={palette.brass} roughness={0.35} metalness={0.65} />
        </mesh>
        <mesh position={[0, 0.82, 0]} castShadow>
          <cylinderGeometry args={[0.022, 0.026, 1.6, 8]} />
          <meshStandardMaterial color={palette.brass} roughness={0.35} metalness={0.65} />
        </mesh>
        <mesh position={[0.1, 1.64, 0.03]} rotation={[0.2, 0, -0.55]} castShadow>
          <cylinderGeometry args={[0.018, 0.018, 0.28, 8]} />
          <meshStandardMaterial color={palette.brass} roughness={0.35} metalness={0.65} />
        </mesh>
        <group position={[0.21, 1.62, 0.07]} rotation={[0.25, 0, -0.78]}>
          <mesh castShadow>
            <coneGeometry args={[0.13, 0.2, 12]} />
            <meshStandardMaterial color={palette.brass} roughness={0.35} metalness={0.6} />
          </mesh>
          <mesh position={[0, -0.07, 0]}>
            <sphereGeometry args={[0.05, 10, 10]} />
            <meshStandardMaterial
              color="#FFB86B"
              emissive="#FFB86B"
              emissiveIntensity={isDark ? 1.6 : 0.45}
            />
          </mesh>
        </group>
      </group>

      {/* Warm oak executive desk */}
      <group name="desk" position={[-0.88, 0, -1.42]}>
        {/* Desktop slab */}
        <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.35, 0.06, 0.98]} />
          <meshStandardMaterial color={palette.woodMain} roughness={0.62} />
        </mesh>

        {/* Left 3-drawer pedestal */}
        <group position={[-0.84, 0.36, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.56, 0.72, 0.86]} />
            <meshStandardMaterial color={palette.woodMain} roughness={0.68} />
          </mesh>
          {[0.21, 0, -0.21].map((dy, i) => (
            <group key={i} position={[0, dy, 0.435]}>
              <mesh>
                <boxGeometry args={[0.48, 0.17, 0.015]} />
                <meshStandardMaterial color={palette.woodDark} roughness={0.7} />
              </mesh>
              <mesh position={[0, 0, 0.016]}>
                <boxGeometry args={[0.12, 0.018, 0.018]} />
                <meshStandardMaterial color={palette.darkMetal} roughness={0.4} metalness={0.5} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Right pedestal */}
        <group position={[0.84, 0.36, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.56, 0.72, 0.86]} />
            <meshStandardMaterial color={palette.woodMain} roughness={0.68} />
          </mesh>
          {[0.14, -0.14].map((dy, i) => (
            <group key={i} position={[0, dy, 0.435]}>
              <mesh>
                <boxGeometry args={[0.48, 0.24, 0.015]} />
                <meshStandardMaterial color={palette.woodDark} roughness={0.7} />
              </mesh>
              <mesh position={[0, 0, 0.016]}>
                <boxGeometry args={[0.12, 0.018, 0.018]} />
                <meshStandardMaterial color={palette.darkMetal} roughness={0.4} metalness={0.5} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Modesty back panel */}
        <mesh position={[0, 0.44, -0.36]} receiveShadow>
          <boxGeometry args={[1.18, 0.56, 0.04]} />
          <meshStandardMaterial color={palette.woodDark} roughness={0.75} />
        </mesh>

        {/* Wireless keyboard & mouse on desk */}
        <mesh position={[0.08, 0.788, 0.24]} castShadow>
          <boxGeometry args={[0.38, 0.014, 0.14]} />
          <meshStandardMaterial color="#e6e9f0" roughness={0.4} />
        </mesh>
        <mesh position={[0.36, 0.788, 0.25]} castShadow>
          <boxGeometry args={[0.07, 0.016, 0.1]} />
          <meshStandardMaterial color="#e6e9f0" roughness={0.4} />
        </mesh>
      </group>

      {/* Interactive Desk Lamp (left of monitor — toggles light/dark theme) */}
      <group
        ref={lampGroupRef}
        name="lamp"
        position={[-1.38, 0.78, -1.52]}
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
        <mesh position={[0, 0.015, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.095, 0.03, 12]} />
          <meshStandardMaterial color={palette.darkMetal} roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[-0.02, 0.18, -0.02]} rotation={[0.12, 0, -0.15]} castShadow>
          <cylinderGeometry args={[0.012, 0.012, 0.34, 8]} />
          <meshStandardMaterial color={palette.darkMetal} roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[0.05, 0.36, 0.02]} rotation={[0.25, 0, 0.42]} castShadow>
          <cylinderGeometry args={[0.011, 0.011, 0.22, 8]} />
          <meshStandardMaterial color={palette.darkMetal} roughness={0.4} metalness={0.5} />
        </mesh>
        <group position={[0.12, 0.38, 0.06]} rotation={[0.32, 0, 0.58]}>
          <mesh castShadow>
            <coneGeometry args={[0.095, 0.15, 12]} />
            <meshStandardMaterial
              color={palette.darkMetal}
              emissive="#FFB86B"
              emissiveIntensity={lampHovered ? 0.55 : isDark ? 0.2 : 0.05}
              roughness={0.4}
            />
          </mesh>
          <mesh position={[0, -0.06, 0]}>
            <sphereGeometry args={[0.038, 10, 10]} />
            <meshStandardMaterial
              color="#FFB86B"
              emissive="#FFB86B"
              emissiveIntensity={isDark ? 2.1 : 0.6}
            />
          </mesh>
        </group>

        {/* Real-time light #3: warm tungsten pool onto back wall & desk */}
        <pointLight
          position={[0.12, 0.32, 0.08]}
          color="#FFB86B"
          intensity={isDark ? 3.2 : 1.05}
          distance={4.8}
          decay={2}
        />

        <Tooltip3D
          visible={lampHovered}
          label={UI_COPY.nav.lampTooltip}
          subtitle={isDark ? 'Switch to Light' : 'Switch to Dark'}
          position={[0.1, 0.65, 0.04]}
        />
      </group>

      {/* Mid-century cognac leather swivel task chair */}
      <group name="chair" position={[-0.52, 0, -0.45]} rotation={[0, -0.58, 0]}>
        {/* Center pneumatic column */}
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.032, 0.036, 0.36, 8]} />
          <meshStandardMaterial color={palette.darkMetal} roughness={0.35} metalness={0.6} />
        </mesh>
        {/* 5-star caster spokes */}
        {CHAIR_SPOKE_ANGLES.map((angle, idx) => (
          <group key={idx} rotation={[0, angle, 0]}>
            <mesh position={[0.16, 0.075, 0]} rotation={[0, 0, -0.14]} castShadow>
              <boxGeometry args={[0.32, 0.025, 0.032]} />
              <meshStandardMaterial color={palette.darkMetal} roughness={0.35} metalness={0.6} />
            </mesh>
            <mesh position={[0.3, 0.032, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.032, 0.032, 0.025, 10]} />
              <meshStandardMaterial color="#14171c" roughness={0.5} />
            </mesh>
          </group>
        ))}

        {/* Upholstered cognac seat */}
        <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.52, 0.09, 0.48]} />
          <meshStandardMaterial color={palette.leather} roughness={0.68} />
        </mesh>
        {/* Curved backrest */}
        <mesh position={[0, 0.74, 0.22]} rotation={[-0.12, 0, 0]} castShadow>
          <boxGeometry args={[0.48, 0.52, 0.07]} />
          <meshStandardMaterial color={palette.leather} roughness={0.68} />
        </mesh>
        {/* Dark metal armrest frame */}
        <mesh position={[-0.27, 0.58, 0.04]} castShadow>
          <boxGeometry args={[0.035, 0.035, 0.36]} />
          <meshStandardMaterial color={palette.darkMetal} roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[0.27, 0.58, 0.04]} castShadow>
          <boxGeometry args={[0.035, 0.035, 0.36]} />
          <meshStandardMaterial color={palette.darkMetal} roughness={0.4} metalness={0.5} />
        </mesh>
      </group>

      {/* Bottom-right foreground rolling AV utility cart & retro CRT monitor */}
      <group name="av-cart" position={[2.12, 0, 1.65]} rotation={[0, -0.35, 0]}>
        {/* 4 vertical legs */}
        {(
          [
            [-0.28, 0.36, -0.2],
            [0.28, 0.36, -0.2],
            [-0.28, 0.36, 0.2],
            [0.28, 0.36, 0.2],
          ] as const
        ).map(([lx, ly, lz], i) => (
          <mesh key={i} position={[lx, ly, lz]} castShadow>
            <cylinderGeometry args={[0.018, 0.018, 0.72, 8]} />
            <meshStandardMaterial color={palette.darkMetal} roughness={0.45} metalness={0.55} />
          </mesh>
        ))}
        {/* 3 cart tiers */}
        {[0.12, 0.42, 0.72].map((sy, i) => (
          <mesh key={i} position={[0, sy, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.62, 0.03, 0.46]} />
            <meshStandardMaterial color={palette.darkMetal} roughness={0.55} metalness={0.3} />
          </mesh>
        ))}
        {/* Storage box on bottom tier */}
        <mesh position={[0, 0.24, 0]} castShadow>
          <boxGeometry args={[0.42, 0.2, 0.32]} />
          <meshStandardMaterial color="#181b21" roughness={0.8} />
        </mesh>
        {/* Boxy retro studio monitor on top tier */}
        <group position={[0, 0.94, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.44, 0.38, 0.38]} />
            <meshStandardMaterial color="#20252e" roughness={0.55} />
          </mesh>
          <mesh position={[-0.222, 0.02, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[0.3, 0.26]} />
            <meshStandardMaterial color="#11151d" roughness={0.25} metalness={0.2} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
