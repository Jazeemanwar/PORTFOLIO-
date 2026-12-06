import { useEffect, useRef } from 'react';

/**
 * Generates a subtle, soft Web Audio pad only when the user explicitly unmutes audio.
 * Stays completely off and allocates no AudioContext while muted.
 */
export function useAmbientAudio(muted: boolean): void {
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    if (muted) {
      if (ctxRef.current && masterGainRef.current) {
        const now = ctxRef.current.currentTime;
        masterGainRef.current.gain.setTargetAtTime(0.0001, now, 0.15);
      }
      return;
    }

    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!ctxRef.current) {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = 0.0001;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 380;

      // Soft warm D-minor-9th chord frequencies (low amplitude ambient hum)
      const freqs = [146.83, 220.0, 261.63, 329.63];
      freqs.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = index % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = freq;
        oscGain.gain.value = 0.015 / (index + 1);
        osc.connect(oscGain);
        oscGain.connect(filter);
        osc.start();
      });

      filter.connect(master);
      master.connect(ctx.destination);

      ctxRef.current = ctx;
      masterGainRef.current = master;
    }

    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (ctx && master) {
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      master.gain.setTargetAtTime(0.35, ctx.currentTime, 0.25);
    }
  }, [muted]);

  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        void ctxRef.current.close();
        ctxRef.current = null;
        masterGainRef.current = null;
      }
    };
  }, []);
}
