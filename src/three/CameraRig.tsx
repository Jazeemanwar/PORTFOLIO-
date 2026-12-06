import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import { useAppStore } from '../store/useAppStore';
import { CAMERA_PRESETS, INTRO_CAMERA_START } from './cameraPresets';

interface CameraRigProps {
  reducedMotion: boolean;
}

export function CameraRig({ reducedMotion }: CameraRigProps) {
  const section = useAppStore((s) => s.section);
  const { camera, pointer, invalidate } = useThree();

  const lookAtRef = useRef(new THREE.Vector3(...CAMERA_PRESETS.hub.target));
  const swayTarget = useMemo(() => new THREE.Vector3(), []);
  const introPlayedRef = useRef(false);
  const activeTimelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const preset = CAMERA_PRESETS[section];

    if (activeTimelineRef.current) {
      activeTimelineRef.current.kill();
      activeTimelineRef.current = null;
    }

    if (reducedMotion) {
      camera.position.set(...preset.position);
      lookAtRef.current.set(...preset.target);
      camera.lookAt(lookAtRef.current);
      introPlayedRef.current = true;
      invalidate();
      return;
    }

    const isInitialIntro = !introPlayedRef.current && section === 'hub';
    if (isInitialIntro) {
      camera.position.set(...INTRO_CAMERA_START.position);
      lookAtRef.current.set(...INTRO_CAMERA_START.target);
      camera.lookAt(lookAtRef.current);
      introPlayedRef.current = true;
    } else {
      introPlayedRef.current = true;
    }

    const duration = isInitialIntro ? 1.85 : 1.15;
    const ease = isInitialIntro ? 'power3.out' : 'power2.inOut';

    const tl = gsap.timeline({
      onUpdate: () => {
        camera.lookAt(lookAtRef.current);
        invalidate();
      },
    });

    tl.to(
      camera.position,
      {
        x: preset.position[0],
        y: preset.position[1],
        z: preset.position[2],
        duration,
        ease,
      },
      0,
    ).to(
      lookAtRef.current,
      {
        x: preset.target[0],
        y: preset.target[1],
        z: preset.target[2],
        duration,
        ease,
      },
      0,
    );

    activeTimelineRef.current = tl;

    return () => {
      tl.kill();
    };
  }, [camera, invalidate, reducedMotion, section]);

  useFrame((state) => {
    if (reducedMotion || section !== 'hub') return;
    if (activeTimelineRef.current?.isActive()) return;

    const base = CAMERA_PRESETS.hub.position;
    const t = state.clock.elapsedTime;

    // Gentle idle orbit sway (±3° equivalent parallax) + subtle pointer look
    const swayX = Math.sin(t * 0.35) * 0.22 + pointer.x * 0.25;
    const swayY = Math.cos(t * 0.28) * 0.1 + pointer.y * 0.12;

    swayTarget.set(base[0] + swayX, base[1] + swayY, base[2]);
    camera.position.lerp(swayTarget, 0.04);
    camera.lookAt(lookAtRef.current);
  });

  return null;
}
