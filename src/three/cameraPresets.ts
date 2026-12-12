import type { SectionId } from '../data/sections';

export interface CameraPreset {
  position: readonly [number, number, number];
  target: readonly [number, number, number];
}

export const INTRO_CAMERA_START: CameraPreset = {
  position: [0.35, 0.34, 2.55],
  target: [0.12, 0.14, -4.5],
};

// Balanced camera distances avoid over-magnifying backdrop pixels while keeping holograms centered beside SectionPanel
export const CAMERA_PRESETS: Record<SectionId, CameraPreset> = {
  hub: {
    position: [-0.28, -0.12, 1.75],
    target: [-0.28, -0.14, -4.5],
  },
  about: {
    position: [-1.45, -0.5, 0.12],
    target: [-2.1, -0.9, -4.4],
  },
  projects: {
    position: [-1.42, -0.56, -3.15],
    target: [-1.42, -0.56, -6.2],
  },
  skills: {
    position: [-1.42, -0.56, -3.15],
    target: [-1.42, -0.56, -6.2],
  },
  resume: {
    position: [-1.68, -0.4, 0.18],
    target: [-2.38, -0.75, -4.4],
  },
  contact: {
    position: [-0.28, -0.34, 0.25],
    target: [-0.35, -0.58, -4.4],
  },
};
