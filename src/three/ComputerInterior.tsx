import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { isComputerSection } from '../data/sections';
import type { DeviceTier } from '../hooks/useDeviceTier';
import { useAppStore, type ThemeMode } from '../store/useAppStore';

interface ComputerInteriorProps {
  tier: DeviceTier;
  theme: ThemeMode;
  reducedMotion: boolean;
}

interface StreamSeed {
  x: number;
  y: number;
  z: number;
  speed: number;
  length: number;
  radius: number;
}

const MONITOR_POS: readonly [number, number, number] = [-1.42, -0.56, -3.86];
const TUNNEL_Z_POSITIONS: readonly number[] = [-4.2, -5.0, -5.8, -6.6, -7.4];

export function ComputerInterior({ tier, theme, reducedMotion }: ComputerInteriorProps) {
  const section = useAppStore((s) => s.section);
  const { camera } = useThree();

  const interiorGroupRef = useRef<THREE.Group>(null);
  const portalGroupRef = useRef<THREE.Group>(null);
  const ringRefs = useRef<Array<THREE.Mesh | null>>([]);
  const streamsRef = useRef<THREE.InstancedMesh>(null);

  const isDark = theme === 'dark';
  const active = isComputerSection(section);
  const isSkills = section === 'skills';
  const streamCount = tier === 'high' ? 48 : tier === 'medium' ? 30 : 16;

  // Reusable Object3D prevents per-frame allocations inside useFrame
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const streamSeeds = useMemo<StreamSeed[]>(() => {
    const items: StreamSeed[] = [];
    for (let i = 0; i < streamCount; i += 1) {
      const angle = (i / streamCount) * Math.PI * 2 * 3;
      const radial = 0.68 + ((i * 5) % 7) * 0.16;
      items.push({
        x: Math.cos(angle) * radial,
        y: Math.sin(angle) * radial * 0.62,
        z: -3.2 - ((i * 1.37) % 6.2),
        speed: 1.4 + ((i * 3) % 5) * 0.35,
        length: 0.28 + ((i * 7) % 4) * 0.14,
        radius: 0.008 + (i % 3) * 0.003,
      });
    }
    return items;
  }, [streamCount]);

  const portalFrameGeo = useMemo(() => new THREE.RingGeometry(0.56, 0.62, 4), []);
  const tunnelRingGeo = useMemo(() => new THREE.TorusGeometry(1.18, 0.012, 8, 6), []);
  const streamGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);

  const portalPlaneMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: isDark ? (isSkills ? '#6C8CFF' : '#4da8ff') : '#4C6EF5',
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [isDark, isSkills],
  );

  const streamMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: isDark ? (isSkills ? '#FFB86B' : '#7BE0FF') : '#4C6EF5',
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [isDark, isSkills],
  );

  useEffect(() => {
    return () => {
      portalFrameGeo.dispose();
      tunnelRingGeo.dispose();
      streamGeo.dispose();
    };
  }, [portalFrameGeo, streamGeo, tunnelRingGeo]);

  useEffect(() => {
    return () => {
      portalPlaneMat.dispose();
    };
  }, [portalPlaneMat]);

  useEffect(() => {
    return () => {
      streamMat.dispose();
    };
  }, [streamMat]);

  useLayoutEffect(() => {
    const mesh = streamsRef.current;
    if (!mesh || !active) return;

    streamSeeds.forEach((seed, idx) => {
      dummy.position.set(seed.x, seed.y, seed.z);
      dummy.scale.set(seed.radius, seed.radius, seed.length);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [active, dummy, streamSeeds]);

  useFrame((state, delta) => {
    if (!active) return;

    const insideMonitor = camera.position.z < -2.1;

    if (portalGroupRef.current) {
      portalGroupRef.current.visible = !insideMonitor;
      if (!reducedMotion && !insideMonitor) {
        const pulse = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.035;
        portalGroupRef.current.scale.setScalar(pulse);
      }
    }

    if (interiorGroupRef.current) {
      interiorGroupRef.current.visible = insideMonitor;
    }

    if (reducedMotion || !insideMonitor) return;

    const elapsed = state.clock.elapsedTime;
    ringRefs.current.forEach((ring, idx) => {
      if (!ring) return;
      const dir = idx % 2 === 0 ? 1 : -1;
      ring.rotation.z = elapsed * 0.14 * dir + idx * 0.35;
    });

    const mesh = streamsRef.current;
    if (mesh) {
      const dt = Math.min(delta, 0.05);
      for (let i = 0; i < streamSeeds.length; i += 1) {
        const seed = streamSeeds[i];
        seed.z += seed.speed * dt;
        if (seed.z > -3.1) {
          seed.z = -9.3;
        }
        dummy.position.set(seed.x, seed.y, seed.z);
        dummy.scale.set(seed.radius, seed.radius, seed.length);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  });

  if (!active) return null;

  const gridMain = isDark ? '#6C8CFF' : '#4C6EF5';
  const gridSub = isDark ? '#1e2f5c' : '#b8c6f0';

  return (
    <group name="computer-interior-stage">
      {/* Luminous monitor screen portal seen while camera dives toward the iMac */}
      <group ref={portalGroupRef} position={MONITOR_POS}>
        <mesh material={portalPlaneMat}>
          <planeGeometry args={[1.26, 0.66]} />
        </mesh>
        <mesh geometry={portalFrameGeo} rotation={[0, 0, Math.PI / 4]} scale={[1.18, 0.64, 1]}>
          <meshBasicMaterial
            color={isDark ? '#7BE0FF' : '#6C8CFF'}
            transparent
            opacity={0.78}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Deep 3D digital tunnel rendered once the camera enters inside the monitor */}
      <group
        ref={interiorGroupRef}
        visible={reducedMotion}
        position={[MONITOR_POS[0], MONITOR_POS[1], 0]}
      >
        <gridHelper args={[14, 28, gridMain, gridSub]} position={[0, -1.08, -6.2]} />
        <gridHelper args={[14, 28, gridMain, gridSub]} position={[0, 1.08, -6.2]} />

        {TUNNEL_Z_POSITIONS.map((zPos, idx) => (
          <mesh
            key={zPos}
            ref={(el) => {
              ringRefs.current[idx] = el;
            }}
            geometry={tunnelRingGeo}
            position={[0, 0, zPos]}
            scale={[1.45, 0.9, 1]}
          >
            <meshBasicMaterial
              color={idx % 2 === 0 ? '#6C8CFF' : '#FFB86B'}
              transparent
              opacity={0.28}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        ))}

        <instancedMesh
          ref={streamsRef}
          args={[streamGeo, streamMat, streamCount]}
          frustumCulled={false}
        />
      </group>
    </group>
  );
}
