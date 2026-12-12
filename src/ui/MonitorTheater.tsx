import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { type ProjectLink } from '../data/projects';
import { isComputerSection, UI_COPY, type ComputerSectionId } from '../data/sections';
import { SKILL_GROUPS } from '../data/skills';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useAppStore } from '../store/useAppStore';
import {
  ArrowLeftIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  ExternalLinkIcon,
  PauseIcon,
  PlayIcon,
} from './Icons';

const CLIP_DURATION_MS = 7000;
const TIMELINE_TICK_MS = 50;
const DIVE_REVEAL_DELAY_MS = 420;

interface ReelCopy {
  dialogLabel: string;
  terminalTitle: string;
  playingBadge: string;
  pausedBadge: string;
  clipPrefix: string;
  playAria: string;
  pauseAria: string;
  prevAria: string;
  nextAria: string;
  exitLabel: string;
  exitAria: string;
  controlsHint: string;
  chapterPrefix: string;
  emptyMessage: string;
}

interface MonitorClip {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  tags: readonly string[];
  links?: readonly ProjectLink[];
  sceneVariant: number;
  videoUrl?: string;
  posterUrl?: string;
}

function buildReelConfig(): {
  copy: ReelCopy;
  clips: readonly MonitorClip[];
} {
  return {
    copy: UI_COPY.skillsVideo,
    clips: SKILL_GROUPS.map((group, idx) => ({
      id: group.id,
      badge: `${group.items.length} ${UI_COPY.skillsVideo.countUnit}`,
      title: group.category,
      subtitle: UI_COPY.skills.subtitle,
      tags: group.items,
      sceneVariant: 3 + (idx % 2),
    })),
  };
}

function formatTimecode(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function drawMotionScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  variant: number,
  timeSec: number,
  primary: string,
  accent: string,
  muted: string,
) {
  ctx.clearRect(0, 0, width, height);

  // Soft coordinate grid
  ctx.save();
  ctx.strokeStyle = primary;
  ctx.globalAlpha = 0.12;
  ctx.lineWidth = 1;
  const gridStep = Math.max(28, Math.round(width / 16));
  const offsetX = ((timeSec * 16) % gridStep) - gridStep;
  for (let x = offsetX; x < width; x += gridStep) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += gridStep) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.restore();

  if (variant === 0) {
    // Neural constellation & streaming data wave
    const nodeCount = 8;
    const points: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < nodeCount; i += 1) {
      const nx = (0.14 + (i / (nodeCount - 1)) * 0.72) * width;
      const ny = (0.38 + Math.sin(timeSec * 1.1 + i * 1.15) * 0.16) * height;
      points.push({ x: nx, y: ny });
    }

    ctx.save();
    ctx.strokeStyle = primary;
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = 1.6;
    for (let i = 0; i < points.length - 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(points[i].x, points[i].y);
      ctx.lineTo(points[i + 1].x, points[i + 1].y);
      ctx.stroke();
      if (i + 2 < points.length) {
        ctx.beginPath();
        ctx.moveTo(points[i].x, points[i].y);
        ctx.lineTo(points[i + 2].x, points[i + 2].y);
        ctx.stroke();
      }
    }

    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 12) {
      const norm = x / width;
      const y =
        height * 0.62 +
        Math.sin(norm * 8 - timeSec * 2.4) * (height * 0.06) +
        Math.cos(norm * 14 + timeSec * 1.3) * (height * 0.03);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    points.forEach((pt, idx) => {
      ctx.fillStyle = idx % 2 === 0 ? primary : accent;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4.5 + Math.sin(timeSec * 3 + idx) * 1.2, 0, Math.PI * 2);
      ctx.fill();
    });

    const packetT = (timeSec * 0.45) % 1;
    const segIdx = Math.min(points.length - 2, Math.floor(packetT * (points.length - 1)));
    const localT = packetT * (points.length - 1) - segIdx;
    const p1 = points[segIdx];
    const p2 = points[segIdx + 1];
    ctx.fillStyle = accent;
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(p1.x + (p2.x - p1.x) * localT, p1.y + (p2.y - p1.y) * localT, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (variant === 1) {
    // Rotating 3D wireframe cube & orbital radar
    const cx = width * 0.72;
    const cy = height * 0.42;
    const size = Math.min(width, height) * 0.18;

    ctx.save();
    ctx.strokeStyle = muted;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 1.2;
    for (let r = 1; r <= 3; r += 1) {
      ctx.beginPath();
      ctx.arc(cx, cy, size * (0.7 + r * 0.45), 0, Math.PI * 2);
      ctx.stroke();
    }

    const ay = timeSec * 0.85;
    const ax = 0.52 + Math.sin(timeSec * 0.5) * 0.18;
    const cosY = Math.cos(ay);
    const sinY = Math.sin(ay);
    const cosX = Math.cos(ax);
    const sinX = Math.sin(ax);

    const verts = [
      [-1, -1, -1],
      [1, -1, -1],
      [1, 1, -1],
      [-1, 1, -1],
      [-1, -1, 1],
      [1, -1, 1],
      [1, 1, 1],
      [-1, 1, 1],
    ].map(([vx, vy, vz]) => {
      const rx = vx * cosY - vz * sinY;
      const rz1 = vx * sinY + vz * cosY;
      const ry = vy * cosX - rz1 * sinX;
      const rz = vy * sinX + rz1 * cosX;
      const scale = 2.6 / (3.8 - rz);
      return {
        x: cx + rx * size * scale,
        y: cy + ry * size * scale,
      };
    });

    const edges: Array<[number, number]> = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 4],
      [0, 4],
      [1, 5],
      [2, 6],
      [3, 7],
    ];

    ctx.strokeStyle = primary;
    ctx.globalAlpha = 0.82;
    ctx.lineWidth = 2;
    edges.forEach(([a, b]) => {
      ctx.beginPath();
      ctx.moveTo(verts[a].x, verts[a].y);
      ctx.lineTo(verts[b].x, verts[b].y);
      ctx.stroke();
    });

    verts.forEach((v) => {
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      ctx.arc(v.x, v.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
    return;
  }

  if (variant === 2) {
    // Data pipeline nodes & throughput bars
    ctx.save();
    const stageY = height * 0.36;
    const stageXs = [width * 0.22, width * 0.5, width * 0.78];

    ctx.strokeStyle = primary;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(stageXs[0], stageY);
    ctx.lineTo(stageXs[2], stageY);
    ctx.stroke();

    for (let p = 0; p < 4; p += 1) {
      const t = (timeSec * 0.42 + p * 0.25) % 1;
      const px = stageXs[0] + (stageXs[2] - stageXs[0]) * t;
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      ctx.arc(px, stageY, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    stageXs.forEach((sx, idx) => {
      const pulse = 1 + Math.sin(timeSec * 3.2 - idx * 1.1) * 0.08;
      ctx.strokeStyle = idx === 1 ? accent : primary;
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = 2;
      const rw = 48 * pulse;
      const rh = 32 * pulse;
      if (typeof ctx.roundRect === 'function') {
        ctx.beginPath();
        ctx.roundRect(sx - rw / 2, stageY - rh / 2, rw, rh, 8);
        ctx.stroke();
      } else {
        ctx.strokeRect(sx - rw / 2, stageY - rh / 2, rw, rh);
      }
    });

    const barCount = 18;
    const barAreaW = width * 0.64;
    const startX = width * 0.18;
    const baseY = height * 0.7;
    const barW = barAreaW / barCount - 5;

    for (let b = 0; b < barCount; b += 1) {
      const level = 0.25 + 0.75 * Math.abs(Math.sin(timeSec * 2.1 + b * 0.55));
      const bh = level * (height * 0.16);
      ctx.fillStyle = b % 3 === 0 ? accent : primary;
      ctx.globalAlpha = 0.45;
      ctx.fillRect(startX + b * (barW + 5), baseY - bh, barW, bh);
    }
    ctx.restore();
    return;
  }

  if (variant === 3) {
    // Skills variant A: Orbital atomic skill rings & harmonic spectrum
    const cx = width * 0.72;
    const cy = height * 0.36;
    const baseR = Math.min(width, height) * 0.17;

    ctx.save();
    for (let ring = 0; ring < 3; ring += 1) {
      const radius = baseR * (0.65 + ring * 0.38);
      ctx.strokeStyle = ring === 1 ? accent : primary;
      ctx.globalAlpha = 0.48;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(
        cx,
        cy,
        radius * 1.3,
        radius * 0.55,
        timeSec * (ring % 2 === 0 ? 0.35 : -0.28) + ring * 0.9,
        0,
        Math.PI * 2,
      );
      ctx.stroke();

      const angle = timeSec * (0.9 + ring * 0.3) + ring * 2.1;
      const sx = cx + Math.cos(angle) * radius * 1.1;
      const sy = cy + Math.sin(angle) * radius * 0.65;
      ctx.fillStyle = ring % 2 === 0 ? accent : primary;
      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(cx, cy, 7 + Math.sin(timeSec * 3) * 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Harmonic capability wave along lower canvas
    ctx.strokeStyle = primary;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 10) {
      const norm = x / width;
      const y = height * 0.68 + Math.sin(norm * 12 + timeSec * 2.6) * (height * 0.045);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Skills variant B: Sweeping capability radar & illuminated node matrix
  const cx = width * 0.72;
  const cy = height * 0.38;
  const maxR = Math.min(width, height) * 0.24;

  ctx.save();
  ctx.strokeStyle = primary;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 1.3;
  for (let i = 1; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.arc(cx, cy, (maxR * i) / 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  const sweep = timeSec * 1.25;
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.75;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(sweep) * maxR, cy + Math.sin(sweep) * maxR);
  ctx.stroke();

  const cols = 6;
  const rows = 3;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const mx = width * (0.14 + c * 0.075);
      const my = height * (0.28 + r * 0.11);
      const pulse = 0.35 + 0.65 * Math.max(0, Math.sin(timeSec * 2.5 - c * 0.45 - r * 0.6));
      ctx.fillStyle = (c + r) % 2 === 0 ? primary : accent;
      ctx.globalAlpha = pulse;
      ctx.beginPath();
      ctx.arc(mx, my, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

interface MotionViewportProps {
  clip: MonitorClip;
  playing: boolean;
  reducedMotion: boolean;
}

function ClipMotionViewport({ clip, playing, reducedMotion }: MotionViewportProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const animTimeRef = useRef(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (playing && !reducedMotion) {
      void video.play().catch(() => {
        // Ignore browser autoplay restrictions if blocked
      });
    } else {
      video.pause();
    }
  }, [clip.id, playing, reducedMotion]);

  useEffect(() => {
    if (clip.videoUrl) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const styles = getComputedStyle(document.documentElement);
    const primary = styles.getPropertyValue('--primary').trim() || '#6c8cff';
    const accent = styles.getPropertyValue('--accent').trim() || '#ffb86b';
    const muted = styles.getPropertyValue('--muted').trim() || '#9aa3c7';

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncSize();

    if (reducedMotion || !playing) {
      const rect = canvas.getBoundingClientRect();
      drawMotionScene(
        ctx,
        rect.width || 640,
        rect.height || 360,
        clip.sceneVariant,
        animTimeRef.current || 1.2,
        primary,
        accent,
        muted,
      );
      return;
    }

    let rafId = 0;
    let lastTs: number | null = null;

    const tick = (ts: number) => {
      const dt = lastTs === null ? 0 : Math.max(0, Math.min(ts - lastTs, 64)) / 1000;
      lastTs = ts;
      animTimeRef.current += dt;

      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        drawMotionScene(
          ctx,
          rect.width,
          rect.height,
          clip.sceneVariant,
          animTimeRef.current,
          primary,
          accent,
          muted,
        );
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    window.addEventListener('resize', syncSize);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncSize);
    };
  }, [clip.sceneVariant, clip.videoUrl, playing, reducedMotion]);

  if (clip.videoUrl) {
    return (
      <video
        ref={videoRef}
        key={clip.id}
        src={clip.videoUrl}
        poster={clip.posterUrl}
        muted
        loop
        playsInline
        className="h-full w-full object-cover"
      />
    );
  }

  return <canvas ref={canvasRef} aria-hidden="true" className="h-full w-full" />;
}

interface ReelSessionProps {
  section: ComputerSectionId;
  reducedMotion: boolean;
  onExit: () => void;
}

function ReelSession({ section, reducedMotion, onExit }: ReelSessionProps) {
  const { copy, clips } = useMemo(() => buildReelConfig(), []);
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(() => !reducedMotion);
  const [clipElapsedMs, setClipElapsedMs] = useState(0);
  const clipElapsedRef = useRef(0);
  const exitButtonRef = useRef<HTMLButtonElement>(null);

  const count = clips.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;
  const activeClip = clips[safeIndex];

  useEffect(() => {
    exitButtonRef.current?.focus();
  }, [section]);

  const selectClip = useCallback(
    (nextIndex: number) => {
      if (count === 0) return;
      const wrapped = ((nextIndex % count) + count) % count;
      clipElapsedRef.current = 0;
      setActiveIndex(wrapped);
      setClipElapsedMs(0);
    },
    [count],
  );

  // Smooth timeline progression and automatic clip switching
  useEffect(() => {
    if (!playing || reducedMotion || count === 0) return;

    const timer = window.setInterval(() => {
      const next = clipElapsedRef.current + TIMELINE_TICK_MS;
      if (next >= CLIP_DURATION_MS) {
        clipElapsedRef.current = 0;
        setClipElapsedMs(0);
        setActiveIndex((idx) => (idx + 1) % count);
      } else {
        clipElapsedRef.current = next;
        setClipElapsedMs(next);
      }
    }, TIMELINE_TICK_MS);

    return () => window.clearInterval(timer);
  }, [count, playing, reducedMotion]);

  // Keyboard transport controls (Space play/pause, Left/Right switch clip)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        selectClip(safeIndex + 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        selectClip(safeIndex - 1);
      } else if (event.key === ' ') {
        if (target && (target.tagName === 'BUTTON' || target.tagName === 'A')) {
          return;
        }
        event.preventDefault();
        setPlaying((prev) => !prev);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [safeIndex, selectClip]);

  const totalDurationMs = count * CLIP_DURATION_MS;
  const elapsedTotalMs = safeIndex * CLIP_DURATION_MS + clipElapsedMs;
  const clipProgress = Math.min(1, clipElapsedMs / CLIP_DURATION_MS);

  return (
    <section
      role="dialog"
      aria-modal="false"
      aria-label={copy.dialogLabel}
      className="glass-panel pointer-events-auto flex w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[color:var(--glass-border-strong)]"
    >
      {/* Monitor OS Title Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[color:var(--glass-border)] px-4 py-2.5 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${
              playing ? 'animate-pulse bg-accent shadow-[0_0_8px_var(--accent)]' : 'bg-primary'
            }`}
          />
          <span className="font-mono text-[11px] font-medium tracking-wider text-ink">
            {copy.terminalTitle}
          </span>
          <span className="hidden rounded-md bg-[color:var(--accent-bg)] px-2 py-0.5 font-mono text-[10px] font-medium text-accent-ink sm:inline-block">
            {playing ? copy.playingBadge : copy.pausedBadge}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {count > 0 ? (
            <span className="font-mono text-[11px] text-muted">
              {copy.clipPrefix} {String(safeIndex + 1).padStart(2, '0')} /{' '}
              {String(count).padStart(2, '0')}
            </span>
          ) : null}

          <button
            ref={exitButtonRef}
            type="button"
            onClick={onExit}
            aria-label={copy.exitAria}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--card-bg)] px-2.5 py-1 text-xs font-medium text-ink transition hover:border-primary"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{copy.exitLabel}</span>
            <CloseIcon className="h-3.5 w-3.5 sm:hidden" />
          </button>
        </div>
      </div>

      {/* Video Stage */}
      {activeClip ? (
        <div className="relative flex min-h-[260px] flex-col justify-end overflow-hidden bg-deep sm:aspect-video sm:min-h-0">
          <div className="absolute inset-0">
            <ClipMotionViewport clip={activeClip} playing={playing} reducedMotion={reducedMotion} />
          </div>

          {/* Scrim ensures high-contrast legibility over animated motion graphics */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(to top, var(--bg-deep) 8%, var(--glass-bg-strong) 52%, transparent 100%)',
            }}
          />

          {/* Animated Clip Content */}
          <div className="relative z-10 p-5 sm:p-7">
            <motion.div
              key={`${section}-${activeClip.id}`}
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              transition={{ duration: reducedMotion ? 0.05 : 0.24, ease: 'easeOut' }}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-[color:var(--accent-bg)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-accent-ink">
                  {activeClip.badge}
                </span>
                <span className="font-mono text-[11px] text-muted">
                  {formatTimecode(elapsedTotalMs)} / {formatTimecode(totalDurationMs)}
                </span>
              </div>

              <h2 className="mt-2.5 font-display text-xl font-bold tracking-tight text-ink sm:text-3xl">
                {activeClip.title}
              </h2>

              <p className="mt-2 max-w-2xl text-xs leading-relaxed text-muted sm:text-sm">
                {activeClip.subtitle}
              </p>

              <ul className="mt-3.5 flex flex-wrap gap-1.5">
                {activeClip.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-lg border border-[color:var(--glass-border)] bg-[color:var(--pill-bg)] px-2.5 py-0.5 font-mono text-[11px] text-primary-ink"
                  >
                    {tag}
                  </li>
                ))}
              </ul>

              {activeClip.links && activeClip.links.length > 0 ? (
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  {activeClip.links.map((link) => (
                    <a
                      key={`${activeClip.id}-${link.label}`}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                        link.kind === 'demo'
                          ? 'bg-primary text-white hover:opacity-90'
                          : 'border border-[color:var(--glass-border-strong)] bg-[color:var(--glass-bg-strong)] text-ink hover:border-primary'
                      }`}
                    >
                      <span>{link.label}</span>
                      <ExternalLinkIcon className="h-3.5 w-3.5" />
                    </a>
                  ))}
                </div>
              ) : null}
            </motion.div>
          </div>
        </div>
      ) : (
        <div className="p-6 text-sm text-muted">{copy.emptyMessage}</div>
      )}

      {/* Video Timeline & Transport Controls */}
      {count > 0 ? (
        <div className="space-y-3 border-t border-[color:var(--glass-border)] bg-[color:var(--glass-bg-strong)] px-4 py-3 sm:px-5">
          {/* Segmented Chapter Progress Bar */}
          <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${count}, 1fr)` }}>
            {clips.map((item, idx) => {
              const isDone = idx < safeIndex;
              const isCurrent = idx === safeIndex;
              const fillScale = isDone ? 1 : isCurrent ? clipProgress : 0;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectClip(idx)}
                  aria-label={`${copy.chapterPrefix} ${item.title}`}
                  title={item.title}
                  className="group py-1 text-left"
                >
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[color:var(--glass-border)]">
                    <div
                      className="h-full w-full rounded-full bg-gradient-to-r from-primary to-accent transition-transform duration-75"
                      style={{
                        transform: `scaleX(${fillScale})`,
                        transformOrigin: 'left',
                      }}
                    />
                  </div>
                  <span
                    className={`mt-1 block truncate font-mono text-[10px] transition ${
                      isCurrent ? 'text-ink' : 'text-muted group-hover:text-ink'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}. {item.title}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Transport Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => selectClip(safeIndex - 1)}
                aria-label={copy.prevAria}
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--card-bg)] text-ink transition hover:border-primary"
              >
                <ChevronLeftIcon />
              </button>

              <button
                type="button"
                onClick={() => setPlaying((prev) => !prev)}
                aria-label={playing ? copy.pauseAria : copy.playAria}
                className="flex h-8 w-9 items-center justify-center rounded-xl bg-primary text-white transition hover:opacity-90"
              >
                {playing ? <PauseIcon /> : <PlayIcon />}
              </button>

              <button
                type="button"
                onClick={() => selectClip(safeIndex + 1)}
                aria-label={copy.nextAria}
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--card-bg)] text-ink transition hover:border-primary"
              >
                <ChevronRightIcon />
              </button>
            </div>

            <p className="hidden font-mono text-[10px] text-muted sm:block">{copy.controlsHint}</p>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export function MonitorTheater() {
  const section = useAppStore((s) => s.section);
  const mode = useAppStore((s) => s.mode);
  const setSection = useAppStore((s) => s.setSection);
  const reducedMotion = useReducedMotion();

  const isInsideTarget = isComputerSection(section);
  const [visible, setVisible] = useState(() => isInsideTarget);
  const wasInsideComputerRef = useRef(isInsideTarget);

  const showTheater = mode === '3d' && isInsideTarget && visible;

  // Wait briefly on initial monitor dive-in, but cut immediately when switching between Projects and Skills
  useEffect(() => {
    if (mode !== '3d' || !isComputerSection(section)) {
      wasInsideComputerRef.current = false;
      const reset = window.setTimeout(() => setVisible(false), 0);
      return () => window.clearTimeout(reset);
    }

    const alreadyInside = wasInsideComputerRef.current;
    wasInsideComputerRef.current = true;
    const delay = reducedMotion || alreadyInside ? 0 : DIVE_REVEAL_DELAY_MS;
    const timer = window.setTimeout(() => {
      setVisible(true);
    }, delay);

    return () => window.clearTimeout(timer);
  }, [mode, reducedMotion, section]);

  return (
    <AnimatePresence>
      {showTheater && isComputerSection(section) ? (
        <motion.div
          key="monitor-theater-frame"
          initial={
            reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.42, filter: 'blur(10px)' }
          }
          animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, filter: 'blur(0px)' }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.48, filter: 'blur(8px)' }}
          transition={{
            duration: reducedMotion ? 0.05 : 0.48,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center px-4 pb-12 pt-20 sm:px-6 sm:pb-14 sm:pt-24 md:pl-36 md:pr-8"
        >
          <ReelSession
            key={section}
            section={section}
            reducedMotion={reducedMotion}
            onExit={() => setSection('hub')}
          />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
