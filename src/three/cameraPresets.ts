import type { SectionId } from '../data/sections';

export interface CameraPreset {
  position: readonly [number, number, number];
  target: readonly [number, number, number];
}

export const INTRO_CAMERA_START: CameraPreset = {
  position: [-1.35, 2.35, 5.1],
  target: [0.22, 1.18, -0.95],
};

export const CAMERA_PRESETS: Record<SectionId, CameraPreset> = {
  // Matches the cozy corner perspective from the room reference photo
  hub: {
    position: [-0.82, 1.55, 2.75],
    target: [0.22, 1.18, -0.95],
  },
  // Open notebook on the left side of the desk
  about: {
    position: [-1.05, 1.58, -0.05],
    target: [-1.22, 0.84, -1.1],
  },
  // Desktop monitor centered on the desk
  projects: {
    position: [-0.38, 1.24, 0.12],
    target: [-0.54, 1.14, -1.46],
  },
  // Tall wooden corner bookcase beside the window
  skills: {
    position: [0.55, 1.52, 0.65],
    target: [1.38, 1.28, -1.72],
  },
  // Desk file organizer on the left of the desk
  resume: {
    position: [-1.32, 1.38, -0.25],
    target: [-1.54, 0.94, -1.48],
  },
  // Retro desk speaker / comm unit to the right of the monitor
  contact: {
    position: [0.22, 1.26, -0.22],
    target: [0.02, 0.94, -1.46],
  },
};
