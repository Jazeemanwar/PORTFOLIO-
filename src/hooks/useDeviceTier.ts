import { useEffect, useState } from 'react';

export type DeviceTier = 'low' | 'medium' | 'high';

interface NavigatorWithMemory extends Navigator {
  deviceMemory?: number;
}

/**
 * Computes a device performance tier from viewport, pointer coarseness, CPU cores, and memory.
 */
export function detectDeviceTier(): DeviceTier {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return 'medium';
  }

  const nav = navigator as NavigatorWithMemory;
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 4;
  const width = window.innerWidth;
  const isCoarsePointer =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;

  if (width < 640 || cores <= 2 || memory <= 2) {
    return 'low';
  }

  if (width < 1024 || isCoarsePointer || cores <= 4 || memory <= 4) {
    return 'medium';
  }

  return 'high';
}

/**
 * Tracks the current device performance tier across viewport resizes.
 */
export function useDeviceTier(): DeviceTier {
  const [tier, setTier] = useState<DeviceTier>(() => detectDeviceTier());

  useEffect(() => {
    const onResize = () => {
      setTier(detectDeviceTier());
    };

    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return tier;
}
