import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { SECTIONS, type SectionId } from '../data/sections';
import { useAppStore, type ThemeMode } from '../store/useAppStore';
import { Tooltip3D } from './Tooltip3D';

interface InteractivesProps {
  theme: ThemeMode;
  reducedMotion: boolean;
}

const BOOK_SPECS = [
  { pos: [-0.52, 0.16, 0], size: [0.09, 0.26, 0.22], rotZ: 0, color: '#6C8CFF' },
  { pos: [-0.41, 0.18, 0.01], size: [0.08, 0.3, 0.23], rotZ: 0, color: '#FFB86B' },
  { pos: [-0.31, 0.15, -0.01], size: [0.08, 0.24, 0.21], rotZ: 0, color: '#47B881' },
  { pos: [-0.21, 0.17, 0], size: [0.09, 0.28, 0.22], rotZ: 0.06, color: '#8FA9FF' },
  { pos: [-0.08, 0.15, 0], size: [0.08, 0.25, 0.21], rotZ: 0.24, color: '#51639E' },
  { pos: [0.22, 0.07, 0], size: [0.24, 0.07, 0.22], rotZ: 0, color: '#6C8CFF' },
  { pos: [0.22, 0.14, 0], size: [0.22, 0.06, 0.2], rotZ: 0, color: '#FFB86B' },
] as const;

function createMonitorScreenTexture(isDark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = isDark ? '#0B1020' : '#151B33';
    ctx.fillRect(0, 0, 512, 256);

    // Subtle dashboard grid & header bar
    ctx.fillStyle = '#1E274A';
    ctx.fillRect(18, 16, 476, 26);

    ctx.fillStyle = '#FFB86B';
    ctx.beginPath();
    ctx.arc(34, 29, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#6C8CFF';
    ctx.beginPath();
    ctx.arc(52, 29, 5, 0, Math.PI * 2);
    ctx.fill();

    // Left code lines panel
    ctx.fillStyle = 'rgba(108, 140, 255, 0.16)';
    ctx.fillRect(18, 56, 210, 180);

    const lineWidths = [120, 155, 95, 168, 140, 110, 160];
    lineWidths.forEach((w, idx) => {
      ctx.fillStyle = idx % 3 === 0 ? '#FFB86B' : '#6C8CFF';
      ctx.fillRect(34, 74 + idx * 22, w, 9);
    });

    // Right ML chart / bars panel
    ctx.fillStyle = 'rgba(108, 140, 255, 0.12)';
    ctx.fillRect(244, 56, 250, 180);

    const bars = [58, 92, 74, 126, 108, 142];
    bars.forEach((height, idx) => {
      ctx.fillStyle = idx === bars.length - 1 ? '#FFB86B' : '#6C8CFF';
      ctx.fillRect(268 + idx * 36, 214 - height, 22, height);
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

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
  const badgeRef = useRef<THREE.Mesh>(null);
  const booksInstancedRef = useRef<THREE.InstancedMesh>(null);

  const isDark = theme === 'dark';

  const monitorTexture = useMemo(() => createMonitorScreenTexture(isDark), [isDark]);
  const bookGeometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const bookMaterial = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.6 }), []);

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

  const animateGroupHover = (
    group: THREE.Group | null,
    active: boolean,
    baseY: number,
    floatOffset: number,
  ) => {
    if (!group) return;
    const targetScale = active ? 1.05 : 1;
    const nextScale = reducedMotion
      ? targetScale
      : THREE.MathUtils.lerp(group.scale.x, targetScale, 0.16);
    group.scale.setScalar(nextScale);
    group.position.y = reducedMotion ? baseY : baseY + floatOffset;
  };

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const f = reducedMotion ? 0 : Math.sin(t * 1.4) * 0.008;

    animateGroupHover(
      monitorRef.current,
      hovered === 'projects' || section === 'projects',
      0.98,
      f,
    );
    animateGroupHover(notebookRef.current, hovered === 'about' || section === 'about', 0.98, -f);
    animateGroupHover(
      shelfRef.current,
      hovered === 'skills' || section === 'skills',
      2.02,
      f * 0.7,
    );
    animateGroupHover(folderRef.current, hovered === 'resume' || section === 'resume', 0.98, f);
    animateGroupHover(phoneRef.current, hovered === 'contact' || section === 'contact', 0.98, -f);

    if (badgeRef.current && !reducedMotion) {
      badgeRef.current.rotation.y = t * 0.9;
      badgeRef.current.rotation.x = Math.sin(t * 0.7) * 0.2;
    }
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

  return (
    <group name="interactives">
      {/* 1. Monitor -> Projects */}
      <group
        ref={monitorRef}
        name="monitor"
        position={[0.15, 0.98, -0.78]}
        {...makeHandlers('projects')}
      >
        {/* Stand base & neck */}
        <mesh position={[0, 0.02, 0]} castShadow>
          <boxGeometry args={[0.42, 0.04, 0.28]} />
          <meshStandardMaterial color={isDark ? '#252f56' : '#53608f'} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.24, -0.06]} castShadow>
          <boxGeometry args={[0.1, 0.42, 0.06]} />
          <meshStandardMaterial color={isDark ? '#323f72' : '#6573a8'} roughness={0.45} />
        </mesh>
        {/* Display bezel */}
        <mesh position={[0, 0.58, 0]} castShadow>
          <boxGeometry args={[1.44, 0.86, 0.06]} />
          <meshStandardMaterial
            color={isDark ? '#1e2749' : '#35416e'}
            emissive="#6C8CFF"
            emissiveIntensity={isHighlighted('projects') ? 0.35 : 0.04}
            roughness={0.35}
          />
        </mesh>
        {/* Glowing procedural data screen */}
        <mesh position={[0, 0.58, 0.033]}>
          <planeGeometry args={[1.34, 0.76]} />
          <meshStandardMaterial
            map={monitorTexture}
            emissiveMap={monitorTexture}
            emissive="#ffffff"
            emissiveIntensity={isHighlighted('projects') ? 1.15 : 0.75}
            roughness={0.25}
          />
        </mesh>

        <Tooltip3D
          visible={hovered === 'projects'}
          label={projectsMeta?.objectLabel ?? 'Monitor'}
          subtitle={projectsMeta?.label}
          position={[0, 1.2, 0]}
        />
      </group>

      {/* 2. Notebook + Pen -> About */}
      <group
        ref={notebookRef}
        name="notebook"
        position={[-0.82, 0.98, -0.05]}
        rotation={[0, 0.22, 0]}
        {...makeHandlers('about')}
      >
        {/* Hardcover */}
        <mesh position={[0, 0.015, 0]} castShadow>
          <boxGeometry args={[0.56, 0.03, 0.4]} />
          <meshStandardMaterial
            color="#6C8CFF"
            emissive="#6C8CFF"
            emissiveIntensity={isHighlighted('about') ? 0.45 : 0.08}
            roughness={0.55}
          />
        </mesh>
        {/* Open pages */}
        <mesh position={[-0.13, 0.036, 0]} castShadow>
          <boxGeometry args={[0.24, 0.022, 0.36]} />
          <meshStandardMaterial color="#F8F9FF" roughness={0.85} />
        </mesh>
        <mesh position={[0.13, 0.036, 0]} castShadow>
          <boxGeometry args={[0.24, 0.022, 0.36]} />
          <meshStandardMaterial color="#F1F4FF" roughness={0.85} />
        </mesh>
        {/* Bookmark ribbon */}
        <mesh position={[0.04, 0.052, 0.16]}>
          <boxGeometry args={[0.03, 0.008, 0.14]} />
          <meshStandardMaterial color="#FFB86B" emissive="#FFB86B" emissiveIntensity={0.25} />
        </mesh>
        {/* Pen resting beside notebook */}
        <mesh position={[0.34, 0.028, 0.02]} rotation={[Math.PI / 2, 0, -0.18]} castShadow>
          <cylinderGeometry args={[0.016, 0.014, 0.34, 8]} />
          <meshStandardMaterial color="#FFB86B" roughness={0.35} metalness={0.4} />
        </mesh>

        <Tooltip3D
          visible={hovered === 'about'}
          label={aboutMeta?.objectLabel ?? 'Notebook'}
          subtitle={aboutMeta?.label}
          position={[0, 0.36, 0]}
        />
      </group>

      {/* 3. Shelf with Instanced Books & Data Badge -> Skills */}
      <group
        ref={shelfRef}
        name="shelf"
        position={[-1.25, 2.02, -1.78]}
        {...makeHandlers('skills')}
      >
        {/* Floating shelf plank */}
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.54, 0.06, 0.36]} />
          <meshStandardMaterial
            color={isDark ? '#2a345c' : '#c8b294'}
            emissive="#6C8CFF"
            emissiveIntensity={isHighlighted('skills') ? 0.25 : 0.02}
            roughness={0.65}
          />
        </mesh>

        {/* Instanced books (RULES.md: use instancing for repeated meshes) */}
        <instancedMesh
          ref={booksInstancedRef}
          args={[bookGeometry, bookMaterial, BOOK_SPECS.length]}
          castShadow
        />

        {/* Rotating low-poly skill badge trophy */}
        <mesh ref={badgeRef} position={[0.54, 0.18, 0]} castShadow>
          <octahedronGeometry args={[0.11, 0]} />
          <meshStandardMaterial
            color="#FFB86B"
            emissive="#FFB86B"
            emissiveIntensity={isHighlighted('skills') ? 0.75 : 0.25}
            roughness={0.25}
            metalness={0.35}
          />
        </mesh>

        <Tooltip3D
          visible={hovered === 'skills'}
          label={skillsMeta?.objectLabel ?? 'Skills Shelf'}
          subtitle={skillsMeta?.label}
          position={[0, 0.56, 0]}
        />
      </group>

      {/* 4. Paper Stack / Folio Folder -> Resume */}
      <group
        ref={folderRef}
        name="folder"
        position={[1.12, 0.98, -0.18]}
        rotation={[0, -0.18, 0]}
        {...makeHandlers('resume')}
      >
        {/* Base folder cover */}
        <mesh position={[0, 0.015, 0]} castShadow>
          <boxGeometry args={[0.42, 0.025, 0.54]} />
          <meshStandardMaterial
            color={isDark ? '#273566' : '#586eb8'}
            emissive="#6C8CFF"
            emissiveIntensity={isHighlighted('resume') ? 0.35 : 0.05}
            roughness={0.6}
          />
        </mesh>
        {/* Crisp resume paper sheets */}
        <mesh position={[0, 0.038, 0]} rotation={[0, 0.04, 0]} castShadow>
          <boxGeometry args={[0.37, 0.024, 0.49]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.85} />
        </mesh>
        {/* Highlight tab & header accent */}
        <mesh position={[-0.08, 0.054, -0.16]}>
          <boxGeometry args={[0.16, 0.006, 0.04]} />
          <meshStandardMaterial color="#FFB86B" emissive="#FFB86B" emissiveIntensity={0.35} />
        </mesh>
        <mesh position={[0, 0.054, -0.02]}>
          <boxGeometry args={[0.26, 0.004, 0.02]} />
          <meshStandardMaterial color="#6C8CFF" />
        </mesh>
        <mesh position={[-0.03, 0.054, 0.05]}>
          <boxGeometry args={[0.2, 0.004, 0.02]} />
          <meshStandardMaterial color="#9AA3C7" />
        </mesh>

        <Tooltip3D
          visible={hovered === 'resume'}
          label={resumeMeta?.objectLabel ?? 'Resume Folio'}
          subtitle={resumeMeta?.label}
          position={[0, 0.34, 0]}
        />
      </group>

      {/* 5. Desk Comm / Phone Dock -> Contact */}
      <group
        ref={phoneRef}
        name="phone"
        position={[1.24, 0.98, 0.36]}
        rotation={[0, -0.4, 0]}
        {...makeHandlers('contact')}
      >
        {/* Dock stand */}
        <mesh position={[0, 0.025, 0]} castShadow>
          <boxGeometry args={[0.2, 0.05, 0.18]} />
          <meshStandardMaterial color={isDark ? '#263056' : '#586490'} roughness={0.45} />
        </mesh>
        {/* Tilted phone body */}
        <group position={[0, 0.14, 0]} rotation={[-0.38, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.16, 0.28, 0.026]} />
            <meshStandardMaterial
              color={isDark ? '#1a2242' : '#2f3a64'}
              emissive="#6C8CFF"
              emissiveIntensity={isHighlighted('contact') ? 0.45 : 0.08}
              roughness={0.3}
            />
          </mesh>
          {/* Screen */}
          <mesh position={[0, 0, 0.015]}>
            <planeGeometry args={[0.135, 0.24]} />
            <meshStandardMaterial
              color="#6C8CFF"
              emissive="#6C8CFF"
              emissiveIntensity={isHighlighted('contact') ? 0.9 : 0.45}
            />
          </mesh>
          {/* Notification envelope dot */}
          <mesh position={[0.035, 0.065, 0.019]}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshStandardMaterial color="#FFB86B" emissive="#FFB86B" emissiveIntensity={0.9} />
          </mesh>
        </group>

        <Tooltip3D
          visible={hovered === 'contact'}
          label={contactMeta?.objectLabel ?? 'Desk Comm'}
          subtitle={contactMeta?.label}
          position={[0, 0.42, 0]}
        />
      </group>
    </group>
  );
}
