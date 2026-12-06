import type { SectionId } from '../data/sections';

export interface CameraPreset {
  position: readonly [number, number, number];
  target: readonly [number, number, number];
}

export const INTRO_CAMERA_START: CameraPreset = {
  position: [6.4, 6.2, 11.2],
  target: [0.15, 0.85, -0.25],
};

export const CAMERA_PRESETS: Record<SectionId, CameraPreset> = {
  hub: {
    position: [4.2, 3.25, 5.4],
    target: [0.15, 0.85, -0.25],
  },
  about: {
    position: [-0.32, 2.15, 1.38],
    target: [-0.55, 1.02, -0.05],
  },
  projects: {
    position: [0.68, 1.72, 1.48],
    target: [0.42, 1.5, -0.78],
  },
  skills: {
    position: [-0.55, 2.35, 0.48],
    target: [-0.95, 2.12, -1.75],
  },
  resume: {
    position: [1.56, 2.05, 1.18],
    target: [1.32, 1.05, -0.18],
  },
  contact: {
    position: [1.74, 1.92, 1.48],
    target: [1.45, 1.06, 0.34],
  },
};
