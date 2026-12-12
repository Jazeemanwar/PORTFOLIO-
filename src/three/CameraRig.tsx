import { type ComponentRef, useEffect, useMemo, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import { PROJECTS } from '../data/projects';
import { isComputerSection } from '../data/sections';
import { useAppStore } from '../store/useAppStore';
import { CAMERA_PRESETS, INTRO_CAMERA_START } from './cameraPresets';
import type { PlanetPose } from './galaxyOrbits';

interface CameraRigProps {
  reducedMotion: boolean;
  galaxyActive: boolean;
  planetPositionsRef: React.MutableRefObject<PlanetPose[]>;
}

type OrbitControlsHandle = ComponentRef<typeof OrbitControls>;

const GALAXY_OVERVIEW_POS: readonly [number, number, number] = [-1.1, 3.6, 9.8];
const GALAXY_OVERVIEW_TARGET: readonly [number, number, number] = [-1.4, 0.05, -1.2];
const SKILLS_INTERIOR_POS: readonly [number, number, number] = [-1.42, -0.56, -4.6];
const SKILLS_INTERIOR_TARGET: readonly [number, number, number] = [-1.42, -0.56, -8.5];
const WARP_DIVE_POS: readonly [number, number, number] = [-1.42, -0.56, -2.1];
const WARP_DIVE_TARGET: readonly [number, number, number] = [-1.42, -0.56, -3.86];

export function CameraRig({ reducedMotion, galaxyActive, planetPositionsRef }: CameraRigProps) {
  const section = useAppStore((s) => s.section);
  const selectedProjectId = useAppStore((s) => s.selectedProjectId);
  const introPhase = useAppStore((s) => s.introPhase);
  const introRunId = useAppStore((s) => s.introRunId);
  const completeIntro = useAppStore((s) => s.completeIntro);
  const { camera, pointer, invalidate } = useThree();

  const controlsRef = useRef<OrbitControlsHandle>(null);
  const lookAtRef = useRef(new THREE.Vector3(...INTRO_CAMERA_START.target));
  const swayTarget = useMemo(() => new THREE.Vector3(), []);
  const isDraggingRef = useRef(false);
  const userInteractedRef = useRef(false);
  const activeTimelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    userInteractedRef.current = false;

    if (activeTimelineRef.current) {
      activeTimelineRef.current.kill();
      activeTimelineRef.current = null;
    }

    // 1. Projects 3D Solar System Galaxy (Overview OR zoomed onto a clicked Project Planet)
    if (galaxyActive) {
      let destPos = GALAXY_OVERVIEW_POS;
      let destTarget = GALAXY_OVERVIEW_TARGET;

      if (selectedProjectId) {
        const idx = PROJECTS.findIndex((p) => p.id === selectedProjectId);
        const pose = planetPositionsRef.current[idx >= 0 ? idx : 0];
        if (pose) {
          destPos = [pose.x + 0.48, pose.y + 0.42, pose.z + 2.25];
          destTarget = [pose.x + 0.42, pose.y + 0.04, pose.z];
        }
      }

      if (reducedMotion) {
        camera.position.set(...destPos);
        lookAtRef.current.set(...destTarget);
        if (controlsRef.current) {
          controlsRef.current.target.copy(lookAtRef.current);
          controlsRef.current.update();
        }
        invalidate();
        return;
      }

      const tl = gsap.timeline({
        onUpdate: () => {
          if (controlsRef.current) {
            controlsRef.current.target.copy(lookAtRef.current);
            controlsRef.current.update();
          }
          invalidate();
        },
      });

      tl.to(
        camera.position,
        { x: destPos[0], y: destPos[1], z: destPos[2], duration: 1.05, ease: 'power2.inOut' },
        0,
      ).to(
        lookAtRef.current,
        {
          x: destTarget[0],
          y: destTarget[1],
          z: destTarget[2],
          duration: 1.05,
          ease: 'power2.inOut',
        },
        0,
      );

      activeTimelineRef.current = tl;
      return () => {
        tl.kill();
      };
    }

    // 2. Intro curtain hold on Hub
    if (section === 'hub' && introPhase === 'curtain' && !reducedMotion) {
      camera.position.set(...INTRO_CAMERA_START.position);
      lookAtRef.current.set(...INTRO_CAMERA_START.target);
      if (controlsRef.current) {
        controlsRef.current.target.copy(lookAtRef.current);
        controlsRef.current.update();
      } else {
        camera.lookAt(lookAtRef.current);
      }
      invalidate();
      return;
    }

    // 3. Determine room / portal / monitor interior target
    let destPos = CAMERA_PRESETS[section].position;
    let destTarget = CAMERA_PRESETS[section].target;
    let duration = 1.05;
    let ease = 'power2.inOut';

    if (section === 'hub' && introPhase === 'flying') {
      camera.position.set(...INTRO_CAMERA_START.position);
      lookAtRef.current.set(...INTRO_CAMERA_START.target);
      duration = 1.35;
      ease = 'power3.out';
    } else if (section === 'projects') {
      destPos = WARP_DIVE_POS;
      destTarget = WARP_DIVE_TARGET;
      duration = 0.52;
      ease = 'power2.in';
    } else if (isComputerSection(section)) {
      destPos = SKILLS_INTERIOR_POS;
      destTarget = SKILLS_INTERIOR_TARGET;
      duration = 0.9;
      ease = 'power2.inOut';
    }

    if (reducedMotion) {
      camera.position.set(...destPos);
      lookAtRef.current.set(...destTarget);
      if (controlsRef.current) {
        controlsRef.current.target.copy(lookAtRef.current);
        controlsRef.current.update();
      } else {
        camera.lookAt(lookAtRef.current);
      }
      if (section === 'hub' && introPhase !== 'done') {
        completeIntro();
      }
      invalidate();
      return;
    }

    const tl = gsap.timeline({
      onUpdate: () => {
        if (controlsRef.current) {
          controlsRef.current.target.copy(lookAtRef.current);
          controlsRef.current.update();
        } else {
          camera.lookAt(lookAtRef.current);
        }
        invalidate();
      },
      onComplete: () => {
        if (section === 'hub' && useAppStore.getState().introPhase === 'flying') {
          completeIntro();
        }
      },
    });

    tl.to(
      camera.position,
      {
        x: destPos[0],
        y: destPos[1],
        z: destPos[2],
        duration,
        ease,
      },
      0,
    ).to(
      lookAtRef.current,
      {
        x: destTarget[0],
        y: destTarget[1],
        z: destTarget[2],
        duration,
        ease,
      },
      0,
    );

    activeTimelineRef.current = tl;

    return () => {
      tl.kill();
    };
  }, [
    camera,
    completeIntro,
    galaxyActive,
    introPhase,
    introRunId,
    invalidate,
    planetPositionsRef,
    reducedMotion,
    section,
    selectedProjectId,
  ]);

  useFrame((state) => {
    if (reducedMotion || galaxyActive || section !== 'hub' || introPhase !== 'done') return;
    if (isDraggingRef.current || userInteractedRef.current) return;
    if (activeTimelineRef.current?.isActive()) return;

    const base = CAMERA_PRESETS.hub.position;
    const t = state.clock.elapsedTime;

    const swayX = Math.sin(t * 0.45) * 0.14 + pointer.x * 0.24;
    const swayY = Math.cos(t * 0.35) * 0.06 + pointer.y * 0.14;

    swayTarget.set(base[0] + swayX, base[1] + swayY, base[2]);
    camera.position.lerp(swayTarget, 0.05);
    if (controlsRef.current) {
      controlsRef.current.target.copy(lookAtRef.current);
      controlsRef.current.update();
    } else {
      camera.lookAt(lookAtRef.current);
    }
  });

  const controlsEnabled =
    introPhase === 'done' &&
    (galaxyActive || (!isComputerSection(section) && section !== 'projects'));

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={controlsEnabled}
      enableDamping
      dampingFactor={0.06}
      enableZoom={galaxyActive}
      minDistance={1.4}
      maxDistance={17}
      enablePan={false}
      minPolarAngle={galaxyActive ? 0.22 : Math.PI / 2 - 0.22}
      maxPolarAngle={galaxyActive ? Math.PI / 2 + 0.35 : Math.PI / 2 + 0.18}
      minAzimuthAngle={galaxyActive ? -Infinity : -0.32}
      maxAzimuthAngle={galaxyActive ? Infinity : 0.32}
      onStart={() => {
        isDraggingRef.current = true;
        userInteractedRef.current = true;
        if (activeTimelineRef.current) {
          activeTimelineRef.current.kill();
          activeTimelineRef.current = null;
        }
      }}
      onEnd={() => {
        isDraggingRef.current = false;
      }}
    />
  );
}
