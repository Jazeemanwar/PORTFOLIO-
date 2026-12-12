import { useEffect, useRef } from 'react';
import type { SectionId } from '../data/sections';

/**
 * Generates a subtle Web Audio ambient pad plus soft spatial transition chimes
 * when the user explicitly unmutes audio. Remains completely inactive while muted.
 */
export function useAmbientAudio(muted: boolean, section: SectionId): void {
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const prevSectionRef = useRef<SectionId>(section);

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

  // Soft crystal transition chime when switching sections unmuted
  useEffect(() => {
    if (prevSectionRef.current === section) return;
    prevSectionRef.current = section;

    if (muted || !ctxRef.current) return;
    const ctx = ctxRef.current;
    if (ctx.state === 'suspended') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(section === 'hub' ? 392 : 523.25, now);
    osc.frequency.exponentialRampToValueAtTime(section === 'hub' ? 293.66 : 659.25, now + 0.18);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.04, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }, [muted, section]);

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
