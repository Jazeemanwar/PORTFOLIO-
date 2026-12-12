import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function createWarpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#060c1a';
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 72; i += 1) {
      const angle = (i / 72) * Math.PI * 2;
      const r1 = 22 + (i % 4) * 10;
      const r2 = 122;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(255, 184, 107, 0.8)' : 'rgba(123, 224, 255, 0.9)';
      ctx.lineWidth = i % 2 === 0 ? 2.2 : 1.3;
      ctx.beginPath();
      ctx.moveTo(128 + Math.cos(angle) * r1, 128 + Math.sin(angle) * r1);
      ctx.lineTo(128 + Math.cos(angle) * r2, 128 + Math.sin(angle) * r2);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Glowing warp-portal effect projected onto the iMac monitor right before flying into the Projects galaxy.
 */
export function MonitorWarpPortal({ active }: { active: boolean }) {
  const ringRef = useRef<THREE.Mesh>(null);
  const warpTex = useMemo(() => createWarpTexture(), []);

  useEffect(() => {
    return () => {
      warpTex.dispose();
    };
  }, [warpTex]);

  useFrame((state) => {
    if (!active || !ringRef.current) return;
    ringRef.current.rotation.z = -state.clock.elapsedTime * 3.4;
  });

  if (!active) return null;

  return (
    <group position={[-1.42, -0.56, -3.82]}>
      <mesh ref={ringRef}>
        <planeGeometry args={[1.38, 0.78]} />
        <meshBasicMaterial
          map={warpTex}
          transparent
          opacity={0.95}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
