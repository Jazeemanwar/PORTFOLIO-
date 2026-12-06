import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { SECTIONS, type SectionId } from '../data/sections';
import { useAppStore, type ThemeMode } from '../store/useAppStore';
import { Tooltip3D } from './Tooltip3D';
import { createMonitorScreenTexture } from './roomTextures';

interface InteractivesProps {
  theme: ThemeMode;
  reducedMotion: boolean;
}

const BOOK_SPECS = [
  // Top of bookcase stack
  { pos: [-0.34, 2.24, 0.02], size: [0.06, 0.2, 0.22], rotZ: 0, color: '#2b3340' },
  { pos: [-0.27, 2.24, 0.02], size: [0.05, 0.2, 0.22], rotZ: 0, color: '#465466' },
  { pos: [-0.2, 2.23, 0.02], size: [0.05, 0.18, 0.21], rotZ: 0, color: '#6b4d34' },
  { pos: [0.18, 2.18, 0.02], size: [0.24, 0.05, 0.2], rotZ: 0, color: '#394652' },
  { pos: [0.18, 2.23, 0.02], size: [0.21, 0.045, 0.18], rotZ: 0, color: '#9c7852' },

  // Upper open shelf (y ≈ 1.72)
  { pos: [-0.38, 1.81, 0], size: [0.05, 0.22, 0.22], rotZ: 0, color: '#8f4f38' },
  { pos: [-0.32, 1.82, 0], size: [0.05, 0.24, 0.23], rotZ: 0, color: '#d4cab8' },
  { pos: [-0.26, 1.8, 0], size: [0.05, 0.2, 0.21], rotZ: 0, color: '#3b4a59' },
  { pos: [0.12, 1.74, 0.02], size: [0.26, 0.06, 0.2], rotZ: 0, color: '#6C8CFF' },
  { pos: [0.12, 1.8, 0.02], size: [0.22, 0.05, 0.18], rotZ: 0, color: '#c4b89f' },

  // Middle open shelf (y ≈ 1.24)
  { pos: [-0.12, 1.35, 0], size: [0.05, 0.24, 0.22], rotZ: 0, color: '#d8d0c0' },
  { pos: [-0.06, 1.34, 0], size: [0.05, 0.22, 0.22], rotZ: 0, color: '#4d5d6b' },
  { pos: [0, 1.35, 0], size: [0.06, 0.24, 0.23], rotZ: 0, color: '#7a5236' },
  { pos: [0.07, 1.33, 0], size: [0.05, 0.21, 0.21], rotZ: 0, color: '#c49d68' },
  { pos: [0.14, 1.35, 0], size: [0.05, 0.24, 0.22], rotZ: 0, color: '#2b3340' },
  { pos: [-0.32, 1.27, 0.02], size: [0.22, 0.06, 0.2], rotZ: 0, color: '#a89f8e' },

  // Lower open shelf (y ≈ 0.78)
  { pos: [0.22, 0.89, 0], size: [0.06, 0.22, 0.22], rotZ: 0, color: '#424e5e' },
  { pos: [0.29, 0.88, 0], size: [0.05, 0.2, 0.21], rotZ: 0, color: '#7d5233' },
  { pos: [0.36, 0.89, 0], size: [0.05, 0.22, 0.22], rotZ: 0, color: '#FFB86B' },
] as const;

function getSectionMeta(id: SectionId) {
  return SECTIONS.find((s) => s.id === id);
}

export function Interactives({ theme, reducedMotion }: InteractivesProps) {
  const section = useAppStore((s) => s.section);
  const hovered = useAppStore((s) => s.hovered);
  const setSection = useAppStore((s) => s.setSection);
  const setHovered = useAppStore((s) => s.setHovered);

  const monitorRef = useRef<THREE.Group>(null);
  const notebookRef = useRef<THREE.Group>(null);
  const shelfRef = useRef<THREE.Group>(null);
  const folderRef = useRef<THREE.Group>(null);
  const phoneRef = useRef<THREE.Group>(null);
  const booksInstancedRef = useRef<THREE.InstancedMesh>(null);

  const isDark = theme === 'dark';

  const monitorTexture = useMemo(() => createMonitorScreenTexture(isDark), [isDark]);
  const bookGeometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const bookMaterial = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.65 }), []);

  useEffect(() => {
    return () => {
      monitorTexture.dispose();
    };
  }, [monitorTexture]);

  useEffect(() => {
    return () => {
      bookGeometry.dispose();
      bookMaterial.dispose();
    };
  }, [bookGeometry, bookMaterial]);

  useLayoutEffect(() => {
    const mesh = booksInstancedRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    BOOK_SPECS.forEach((book, idx) => {
      dummy.position.set(book.pos[0], book.pos[1], book.pos[2]);
      dummy.rotation.set(0, 0, book.rotZ);
      dummy.scale.set(book.size[0], book.size[1], book.size[2]);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);

      color.set(book.color);
      mesh.setColorAt(idx, color);
    });

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, []);

  useEffect(() => {
    const isInteractiveHover =
      hovered === 'projects' ||
      hovered === 'about' ||
      hovered === 'skills' ||
      hovered === 'resume' ||
      hovered === 'contact' ||
      hovered === 'lamp';
    document.body.style.cursor = isInteractiveHover ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  const animateGroupHover = (group: THREE.Group | null, active: boolean, baseY: number) => {
    if (!group) return;
    const targetScale = active ? 1.04 : 1;
    const nextScale = reducedMotion
      ? targetScale
      : THREE.MathUtils.lerp(group.scale.x, targetScale, 0.16);
    group.scale.setScalar(nextScale);
    group.position.y = baseY;
  };

  useFrame(() => {
    animateGroupHover(monitorRef.current, hovered === 'projects' || section === 'projects', 0.78);
    animateGroupHover(notebookRef.current, hovered === 'about' || section === 'about', 0.78);
    animateGroupHover(shelfRef.current, hovered === 'skills' || section === 'skills', 0);
    animateGroupHover(folderRef.current, hovered === 'resume' || section === 'resume', 0.78);
    animateGroupHover(phoneRef.current, hovered === 'contact' || section === 'contact', 0.78);
  });

  const makeHandlers = (id: SectionId) => ({
    onPointerOver: (event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation();
      setHovered(id);
    },
    onPointerOut: (event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation();
      setHovered(null);
    },
    onClick: (event: ThreeEvent<MouseEvent>) => {
      event.stopPropagation();
      setSection(id);
    },
  });

  const aboutMeta = getSectionMeta('about');
  const projectsMeta = getSectionMeta('projects');
  const skillsMeta = getSectionMeta('skills');
  const resumeMeta = getSectionMeta('resume');
  const contactMeta = getSectionMeta('contact');

  const isHighlighted = (id: SectionId) => hovered === id || section === id;

  const woodShelf = isDark ? '#6c4327' : '#8a5937';
  const woodShelfDark = isDark ? '#4a2c18' : '#653e23';

  return (
    <group name="interactives">
      {/* 1. iMac-style Desktop Monitor -> Projects */}
      <group
        ref={monitorRef}
        name="monitor"
        position={[-0.78, 0.78, -1.46]}
        {...makeHandlers('projects')}
      >
        {/* Aluminum base & tilted neck */}
        <mesh position={[0, 0.008, 0.02]} castShadow>
          <boxGeometry args={[0.24, 0.016, 0.18]} />
          <meshStandardMaterial color="#cfd5de" roughness={0.3} metalness={0.65} />
        </mesh>
        <mesh position={[0, 0.12, -0.04]} rotation={[0.18, 0, 0]} castShadow>
          <boxGeometry args={[0.11, 0.24, 0.022]} />
          <meshStandardMaterial color="#cfd5de" roughness={0.3} metalness={0.65} />
        </mesh>
        {/* Aluminum chin + back shell */}
        <mesh position={[0, 0.36, 0]} castShadow>
          <boxGeometry args={[0.88, 0.56, 0.032]} />
          <meshStandardMaterial
            color="#d8dde6"
            emissive="#6C8CFF"
            emissiveIntensity={isHighlighted('projects') ? 0.25 : 0.02}
            roughness={0.3}
            metalness={0.5}
          />
        </mesh>
        {/* Black bezel */}
        <mesh position={[0, 0.39, 0.017]}>
          <boxGeometry args={[0.84, 0.45, 0.006]} />
          <meshStandardMaterial color="#121622" roughness={0.25} />
        </mesh>
        {/* Display screen */}
        <mesh position={[0, 0.39, 0.021]}>
          <planeGeometry args={[0.8, 0.41]} />
          <meshStandardMaterial
            map={monitorTexture}
            emissiveMap={monitorTexture}
            emissive="#ffffff"
            emissiveIntensity={isHighlighted('projects') ? 1.15 : 0.72}
            roughness={0.2}
          />
        </mesh>

        <Tooltip3D
          visible={hovered === 'projects'}
          label={projectsMeta?.objectLabel ?? 'Desktop Monitor'}
          subtitle={projectsMeta?.label}
          position={[0, 0.82, 0]}
        />
      </group>

      {/* 2. Open Notebook & Pen -> About */}
      <group
        ref={notebookRef}
        name="notebook"
        position={[-1.44, 0.78, -1.1]}
        rotation={[0, 0.16, 0]}
        {...makeHandlers('about')}
      >
        <mesh position={[0, 0.01, 0]} castShadow>
          <boxGeometry args={[0.34, 0.02, 0.24]} />
          <meshStandardMaterial
            color="#2b3346"
            emissive="#6C8CFF"
            emissiveIntensity={isHighlighted('about') ? 0.4 : 0.06}
            roughness={0.6}
          />
        </mesh>
        <mesh position={[-0.075, 0.022, 0]} castShadow>
          <boxGeometry args={[0.14, 0.014, 0.21]} />
          <meshStandardMaterial color="#f5f1e8" roughness={0.85} />
        </mesh>
        <mesh position={[0.075, 0.022, 0]} castShadow>
          <boxGeometry args={[0.14, 0.014, 0.21]} />
          <meshStandardMaterial color="#ece7dc" roughness={0.85} />
        </mesh>
        <mesh position={[0.21, 0.016, 0.01]} rotation={[Math.PI / 2, 0, -0.22]} castShadow>
          <cylinderGeometry args={[0.009, 0.008, 0.2, 8]} />
          <meshStandardMaterial color="#FFB86B" roughness={0.35} metalness={0.5} />
        </mesh>

        <Tooltip3D
          visible={hovered === 'about'}
          label={aboutMeta?.objectLabel ?? 'Notebook & Pen'}
          subtitle={aboutMeta?.label}
          position={[0, 0.28, 0]}
        />
      </group>

      {/* 3. Tall Corner Wooden Bookcase with Instanced Books -> Skills */}
      <group ref={shelfRef} name="shelf" position={[1.18, 0, -1.76]} {...makeHandlers('skills')}>
        {/* Left & right side panels */}
        <mesh position={[-0.53, 1.07, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.05, 2.14, 0.46]} />
          <meshStandardMaterial
            color={woodShelf}
            emissive="#6C8CFF"
            emissiveIntensity={isHighlighted('skills') ? 0.18 : 0}
            roughness={0.65}
          />
        </mesh>
        <mesh position={[0.53, 1.07, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.05, 2.14, 0.46]} />
          <meshStandardMaterial
            color={woodShelf}
            emissive="#6C8CFF"
            emissiveIntensity={isHighlighted('skills') ? 0.18 : 0}
            roughness={0.65}
          />
        </mesh>
        {/* Back panel */}
        <mesh position={[0, 1.07, -0.21]} receiveShadow>
          <boxGeometry args={[1.04, 2.12, 0.03]} />
          <meshStandardMaterial color={woodShelfDark} roughness={0.78} />
        </mesh>
        {/* Top crown & open shelf planks */}
        {[2.13, 1.7, 1.22, 0.76].map((yPos, i) => (
          <mesh key={i} position={[0, yPos, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.08, 0.04, 0.46]} />
            <meshStandardMaterial color={woodShelf} roughness={0.65} />
          </mesh>
        ))}

        {/* Lower closed cabinet & 2 drawers */}
        <mesh position={[0, 0.39, 0.01]} castShadow receiveShadow>
          <boxGeometry args={[1.04, 0.72, 0.43]} />
          <meshStandardMaterial color={woodShelf} roughness={0.68} />
        </mesh>
        {[0.54, 0.25].map((dy, i) => (
          <group key={i} position={[0, dy, 0.23]}>
            <mesh>
              <boxGeometry args={[0.96, 0.24, 0.015]} />
              <meshStandardMaterial color={woodShelfDark} roughness={0.7} />
            </mesh>
            <mesh position={[0, 0, 0.015]}>
              <boxGeometry args={[0.14, 0.02, 0.018]} />
              <meshStandardMaterial color="#1f242c" roughness={0.4} metalness={0.5} />
            </mesh>
          </group>
        ))}

        {/* Small electronics/audio deck on bottom open shelf */}
        <mesh position={[-0.2, 0.84, 0.02]} castShadow>
          <boxGeometry args={[0.38, 0.12, 0.26]} />
          <meshStandardMaterial color="#3c434d" roughness={0.55} />
        </mesh>

        {/* Instanced books across shelves and bookcase top */}
        <instancedMesh
          ref={booksInstancedRef}
          args={[bookGeometry, bookMaterial, BOOK_SPECS.length]}
          castShadow
        />

        <Tooltip3D
          visible={hovered === 'skills'}
          label={skillsMeta?.objectLabel ?? 'Corner Bookcase'}
          subtitle={skillsMeta?.label}
          position={[0, 2.42, 0]}
        />
      </group>

      {/* 4. Dark Desktop File Organizer / Resume Rack -> Resume */}
      <group
        ref={folderRef}
        name="folder"
        position={[-1.76, 0.78, -1.52]}
        {...makeHandlers('resume')}
      >
        {/* Tray base */}
        <mesh position={[0, 0.04, 0]} castShadow>
          <boxGeometry args={[0.32, 0.08, 0.24]} />
          <meshStandardMaterial
            color="#222730"
            emissive="#6C8CFF"
            emissiveIntensity={isHighlighted('resume') ? 0.35 : 0.04}
            roughness={0.55}
          />
        </mesh>
        {/* Vertical dividers & upright folders/sheets */}
        {[-0.1, -0.02, 0.06].map((xOff, i) => (
          <mesh key={i} position={[xOff, 0.14, -0.02]} castShadow>
            <boxGeometry args={[0.04, 0.22, 0.18]} />
            <meshStandardMaterial color={i === 1 ? '#e8ecff' : '#394354'} roughness={0.6} />
          </mesh>
        ))}
        {/* Amber resume folder tab */}
        <mesh position={[0.09, 0.15, 0.02]} castShadow>
          <boxGeometry args={[0.02, 0.23, 0.16]} />
          <meshStandardMaterial color="#FFB86B" emissive="#FFB86B" emissiveIntensity={0.25} />
        </mesh>

        <Tooltip3D
          visible={hovered === 'resume'}
          label={resumeMeta?.objectLabel ?? 'Desk File Rack'}
          subtitle={resumeMeta?.label}
          position={[0, 0.42, 0]}
        />
      </group>

      {/* 5. Retro Desk Speaker / Comm Unit -> Contact */}
      <group
        ref={phoneRef}
        name="phone"
        position={[-0.14, 0.78, -1.46]}
        rotation={[0, -0.18, 0]}
        {...makeHandlers('contact')}
      >
        <mesh position={[0, 0.1, 0]} castShadow>
          <boxGeometry args={[0.16, 0.2, 0.14]} />
          <meshStandardMaterial
            color="#dfd5c1"
            emissive="#6C8CFF"
            emissiveIntensity={isHighlighted('contact') ? 0.28 : 0.03}
            roughness={0.45}
          />
        </mesh>
        {/* Dark speaker driver / dial */}
        <mesh position={[0, 0.11, 0.072]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.048, 0.048, 0.01, 14]} />
          <meshStandardMaterial color="#20252e" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.11, 0.078]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.008, 12]} />
          <meshStandardMaterial color="#6C8CFF" emissive="#6C8CFF" emissiveIntensity={0.65} />
        </mesh>
        {/* Amber status indicator */}
        <mesh position={[0.045, 0.17, 0.073]}>
          <sphereGeometry args={[0.01, 8, 8]} />
          <meshStandardMaterial color="#FFB86B" emissive="#FFB86B" emissiveIntensity={1.1} />
        </mesh>

        <Tooltip3D
          visible={hovered === 'contact'}
          label={contactMeta?.objectLabel ?? 'Desk Comm Unit'}
          subtitle={contactMeta?.label}
          position={[0, 0.36, 0]}
        />
      </group>
    </group>
  );
}
