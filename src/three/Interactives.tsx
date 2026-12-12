import { useEffect, useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { isComputerSection, SECTIONS, type SectionId } from '../data/sections';
import { useAppStore, type ThemeMode } from '../store/useAppStore';
import { Tooltip3D } from './Tooltip3D';

interface InteractivesProps {
  theme: ThemeMode;
  reducedMotion: boolean;
}

interface HotspotConfig {
  id: Exclude<SectionId, 'hub'>;
  nodeName: 'monitor' | 'notebook' | 'shelf' | 'folder' | 'phone';
  position: [number, number, number];
}

// Anchored directly onto each object in public/images/room-bg.jpg
const HOTSPOTS: readonly HotspotConfig[] = [
  { id: 'about', nodeName: 'notebook', position: [-3.02, -1.0, -3.72] },
  { id: 'projects', nodeName: 'monitor', position: [-1.42, -0.58, -3.75] },
  { id: 'skills', nodeName: 'shelf', position: [0.95, 0.12, -3.82] },
  { id: 'resume', nodeName: 'folder', position: [-3.48, -0.78, -3.68] },
  { id: 'contact', nodeName: 'phone', position: [-0.52, -0.7, -3.72] },
];

function getSectionMeta(id: SectionId) {
  return SECTIONS.find((s) => s.id === id);
}

/**
 * Generates a soft radial glow texture for the luminous diamond beacon halos.
 */
function createGlowHaloTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.48)');
    grad.addColorStop(0.62, 'rgba(255, 255, 255, 0.14)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function Interactives({ theme, reducedMotion }: InteractivesProps) {
  const section = useAppStore((s) => s.section);
  const hovered = useAppStore((s) => s.hovered);
  const setSection = useAppStore((s) => s.setSection);
  const setHovered = useAppStore((s) => s.setHovered);

  const groupRefs = useRef<Record<string, THREE.Group | null>>({});
  const diamondRefs = useRef<Record<string, THREE.Group | null>>({});
  const isDark = theme === 'dark';

  // Brilliant-cut diamond crown + pavilion geometries + wireframe edges
  const crownGeo = useMemo(() => new THREE.CylinderGeometry(0.11, 0.165, 0.06, 8), []);
  const pavilionGeo = useMemo(() => new THREE.CylinderGeometry(0.165, 0.0, 0.15, 8), []);
  const crownEdgesGeo = useMemo(() => new THREE.EdgesGeometry(crownGeo, 10), [crownGeo]);
  const pavilionEdgesGeo = useMemo(() => new THREE.EdgesGeometry(pavilionGeo, 10), [pavilionGeo]);
  const outerRingGeo = useMemo(() => new THREE.TorusGeometry(0.28, 0.011, 12, 48), []);
  const innerRingGeo = useMemo(() => new THREE.TorusGeometry(0.235, 0.005, 10, 48), []);
  const haloTexture = useMemo(() => createGlowHaloTexture(), []);

  useEffect(() => {
    return () => {
      crownEdgesGeo.dispose();
      pavilionEdgesGeo.dispose();
      crownGeo.dispose();
      pavilionGeo.dispose();
      outerRingGeo.dispose();
      innerRingGeo.dispose();
      haloTexture.dispose();
    };
  }, [
    crownEdgesGeo,
    pavilionEdgesGeo,
    crownGeo,
    pavilionGeo,
    outerRingGeo,
    innerRingGeo,
    haloTexture,
  ]);

  useEffect(() => {
    const isInteractiveHover =
      hovered === 'projects' ||
      hovered === 'about' ||
      hovered === 'skills' ||
      hovered === 'resume' ||
      hovered === 'contact' ||
      hovered === 'lamp';
    document.body.style.cursor = isInteractiveHover ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    HOTSPOTS.forEach((item, index) => {
      const group = groupRefs.current[item.id];
      const diamond = diamondRefs.current[item.id];
      const active = hovered === item.id || section === item.id;

      if (group) {
        const targetScale = active ? 1.16 : 1;
        const nextScale = reducedMotion
          ? targetScale
          : THREE.MathUtils.lerp(group.scale.x, targetScale, 0.16);
        group.scale.setScalar(nextScale);
        group.position.y = reducedMotion
          ? item.position[1]
          : item.position[1] + Math.sin(t * 1.5 + index * 1.15) * 0.032;
      }

      if (diamond && !reducedMotion) {
        diamond.rotation.y = t * 0.65 + index * 0.7;
        diamond.rotation.z = Math.sin(t * 0.9 + index) * 0.08;
      }
    });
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
      if (event.delta > 5) return;
      setSection(id);
    },
  });

  if (isComputerSection(section) || section === 'projects') return null;

  return (
    <group name="interactives">
      {HOTSPOTS.map((spot) => {
        const meta = getSectionMeta(spot.id);
        const active = hovered === spot.id || section === spot.id;
        const mainColor = active ? '#FFB86B' : isDark ? '#58B6FF' : '#4C6EF5';
        const edgeColor = active ? '#FFF0D1' : '#BFE8FF';

        return (
          <group
            key={spot.id}
            ref={(el) => {
              groupRefs.current[spot.id] = el;
            }}
            name={spot.nodeName}
            position={spot.position}
            {...makeHandlers(spot.id)}
          >
            {/* Invisible hit sphere for comfortable clicking */}
            <mesh>
              <sphereGeometry args={[0.34, 10, 10]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>

            {/* Soft additive luminous aura halo */}
            <mesh position={[0, 0, -0.05]}>
              <planeGeometry args={[0.88, 0.88]} />
              <meshBasicMaterial
                map={haloTexture}
                color={mainColor}
                transparent
                opacity={active ? 0.65 : 0.42}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>

            {/* Double concentric luminous circular rings */}
            <mesh geometry={outerRingGeo}>
              <meshBasicMaterial
                color={edgeColor}
                transparent
                opacity={active ? 0.95 : 0.75}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
            <mesh geometry={innerRingGeo}>
              <meshBasicMaterial
                color={mainColor}
                transparent
                opacity={active ? 0.7 : 0.45}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>

            {/* Faceted brilliant-cut 3D crystal diamond */}
            <group
              ref={(el) => {
                diamondRefs.current[spot.id] = el;
              }}
              position={[0, 0.03, 0.02]}
            >
              <mesh geometry={crownGeo} position={[0, 0.03, 0]}>
                <meshStandardMaterial
                  color={mainColor}
                  emissive={mainColor}
                  emissiveIntensity={active ? 1.15 : 0.75}
                  transparent
                  opacity={0.42}
                  roughness={0.12}
                  metalness={0.35}
                />
              </mesh>
              <mesh geometry={pavilionGeo} position={[0, -0.075, 0]}>
                <meshStandardMaterial
                  color={mainColor}
                  emissive={mainColor}
                  emissiveIntensity={active ? 1.15 : 0.75}
                  transparent
                  opacity={0.42}
                  roughness={0.12}
                  metalness={0.35}
                />
              </mesh>
              <lineSegments geometry={crownEdgesGeo} position={[0, 0.03, 0]}>
                <lineBasicMaterial color={edgeColor} transparent opacity={0.95} />
              </lineSegments>
              <lineSegments geometry={pavilionEdgesGeo} position={[0, -0.075, 0]}>
                <lineBasicMaterial color={edgeColor} transparent opacity={0.95} />
              </lineSegments>
            </group>

            <Tooltip3D
              visible={hovered === spot.id}
              label={meta?.label ?? spot.id}
              subtitle={meta?.objectLabel}
              position={[0, 0.44, 0]}
            />
          </group>
        );
      })}
    </group>
  );
}
