import { useEffect, useMemo, useRef, useState } from 'react';
import { useTexture } from '@react-three/drei';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { isComputerSection, UI_COPY } from '../data/sections';
import { useAppStore, type ThemeMode } from '../store/useAppStore';
import { Tooltip3D } from './Tooltip3D';

interface RoomProps {
  theme: ThemeMode;
  reducedMotion: boolean;
}

const BACKDROP_WIDTH = 11.4;
const BACKDROP_HEIGHT = 7.6;

export function Room({ theme, reducedMotion }: RoomProps) {
  const section = useAppStore((s) => s.section);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const setHovered = useAppStore((s) => s.setHovered);
  const setSceneReady = useAppStore((s) => s.setSceneReady);
  const [lampHovered, setLampHovered] = useState(false);

  const { camera, gl, invalidate } = useThree();
  const backdropMeshRef = useRef<THREE.Mesh>(null);
  const backdropMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const lampBeaconRef = useRef<THREE.Group>(null);
  const isDark = theme === 'dark';
  const insideProjects = isComputerSection(section);

  const roomTexture = useTexture('/images/room-bg.jpg');
  const maxAnisotropy = useMemo(() => Math.min(16, gl.capabilities.getMaxAnisotropy()), [gl]);

  // Preserve full native texture resolution without mipmap blurring and mark scene ready
  useEffect(() => {
    roomTexture.colorSpace = THREE.SRGBColorSpace;
    roomTexture.generateMipmaps = false;
    roomTexture.minFilter = THREE.LinearFilter;
    roomTexture.magFilter = THREE.LinearFilter;
    roomTexture.anisotropy = maxAnisotropy;
    roomTexture.needsUpdate = true;
    setSceneReady(true);

    return () => {
      setSceneReady(false);
    };
  }, [maxAnisotropy, roomTexture, setSceneReady]);

  // Gently curve the backdrop edges forward so camera parallax & drag feel genuinely 3D
  const curvedBackdropGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(BACKDROP_WIDTH, BACKDROP_HEIGHT, 36, 8);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const curveZ = 0.036 * x * x;
      pos.setZ(i, curveZ);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      curvedBackdropGeo.dispose();
    };
  }, [curvedBackdropGeo]);

  useEffect(() => {
    document.body.style.cursor = lampHovered && !insideProjects ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [insideProjects, lampHovered]);

  useEffect(() => {
    if (!backdropMatRef.current || !backdropMeshRef.current) return;
    if (reducedMotion || (insideProjects && camera.position.z < -2.1)) {
      backdropMatRef.current.opacity = insideProjects ? 0 : 1;
      backdropMeshRef.current.visible = !insideProjects;
      invalidate();
    }
  }, [camera, insideProjects, invalidate, reducedMotion]);

  useFrame((state) => {
    if (backdropMatRef.current && backdropMeshRef.current) {
      const shouldHideBackdrop = insideProjects && state.camera.position.z < -2.1;
      const targetOpacity = shouldHideBackdrop ? 0 : 1;
      const nextOpacity = reducedMotion
        ? targetOpacity
        : THREE.MathUtils.lerp(backdropMatRef.current.opacity, targetOpacity, 0.18);
      backdropMatRef.current.opacity = nextOpacity;
      backdropMeshRef.current.visible = nextOpacity > 0.02;
    }

    if (!lampBeaconRef.current || reducedMotion || insideProjects) return;
    const targetScale = lampHovered ? 1.15 : 1;
    const next = THREE.MathUtils.lerp(lampBeaconRef.current.scale.x, targetScale, 0.16);
    lampBeaconRef.current.scale.setScalar(next);
    lampBeaconRef.current.rotation.y = state.clock.elapsedTime * 0.6;
  });

  const handleLampClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (event.delta > 5) return;
    toggleTheme();
  };

  return (
    <group name="room">
      {/* Un-tonemapped high-res backdrop preserves native sharpness and contrast */}
      <mesh
        ref={backdropMeshRef}
        name="room-backdrop"
        position={[0, 0, -4.5]}
        geometry={curvedBackdropGeo}
      >
        <meshBasicMaterial
          ref={backdropMatRef}
          map={roomTexture}
          toneMapped={false}
          transparent
          opacity={1}
          color={isDark ? '#f6f8ff' : '#ffffff'}
        />
      </mesh>

      {/* Interactive Desk Lamp beacon (toggles dark/light lighting mood) */}
      <group
        ref={lampBeaconRef}
        name="lamp"
        visible={!insideProjects}
        position={[-2.45, -0.35, -3.95]}
        onPointerOver={(e) => {
          if (insideProjects) return;
          e.stopPropagation();
          setLampHovered(true);
          setHovered('lamp');
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setLampHovered(false);
          setHovered(null);
        }}
        onClick={(e) => {
          if (insideProjects) return;
          handleLampClick(e);
        }}
      >
        <mesh>
          <octahedronGeometry args={[0.1, 0]} />
          <meshStandardMaterial
            color="#FFB86B"
            emissive="#FFB86B"
            emissiveIntensity={lampHovered ? 1.6 : 0.9}
            roughness={0.25}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.16, 0.014, 10, 24]} />
          <meshStandardMaterial
            color="#FFB86B"
            emissive="#FFB86B"
            emissiveIntensity={lampHovered ? 1.2 : 0.45}
            transparent
            opacity={0.75}
          />
        </mesh>

        {/* Real-time light #3: warm accent glow at the desk lamp */}
        <pointLight
          position={[0, 0, 0.4]}
          color="#FFB86B"
          intensity={insideProjects ? 0 : isDark ? 1.8 : 0.6}
          distance={5}
          decay={2}
        />

        <Tooltip3D
          visible={lampHovered && !insideProjects}
          label={UI_COPY.nav.lampTooltip}
          subtitle={isDark ? 'Switch to Light' : 'Switch to Dark'}
          position={[0, 0.34, 0]}
        />
      </group>
    </group>
  );
}
