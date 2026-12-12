import { create } from 'zustand';
import type { SectionId } from '../data/sections';

export type RenderMode = '3d' | '2d';
export type ThemeMode = 'dark' | 'light';
export type ModeReason = 'user' | 'auto-no-webgl' | 'auto-reduced-motion' | 'auto-low-tier';
export type IntroPhase = 'curtain' | 'flying' | 'done';

export interface AppState {
  section: SectionId;
  selectedProjectId: string | null;
  mode: RenderMode;
  modeReason: ModeReason;
  theme: ThemeMode;
  muted: boolean;
  hovered: string | null;
  sceneReady: boolean;
  introPhase: IntroPhase;
  introRunId: number;
  setSection: (section: SectionId) => void;
  setSelectedProjectId: (projectId: string | null) => void;
  setMode: (mode: RenderMode, reason?: ModeReason) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  toggleMuted: () => void;
  setHovered: (hovered: string | null) => void;
  setSceneReady: (ready: boolean) => void;
  startIntroReveal: () => void;
  completeIntro: () => void;
  skipIntro: () => void;
  replayIntro: () => void;
}

const THEME_STORAGE_KEY = 'portfolio-theme';

function readInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Ignore storage access restrictions
  }
  return 'dark';
}

function applyThemeToDocument(theme: ThemeMode): void {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', theme);
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access restrictions
    }
  }
}

export const useAppStore = create<AppState>((set) => ({
  section: 'hub',
  selectedProjectId: null,
  mode: '3d',
  modeReason: 'user',
  theme: readInitialTheme(),
  muted: true,
  hovered: null,
  sceneReady: false,
  introPhase: 'curtain',
  introRunId: 0,

  setSection: (section) =>
    set((state) => ({
      section,
      selectedProjectId: section === 'projects' ? state.selectedProjectId : null,
      introPhase: section !== 'hub' ? 'done' : state.introPhase,
    })),

  setSelectedProjectId: (selectedProjectId) => set({ selectedProjectId }),

  setMode: (mode, reason = 'user') =>
    set((state) => ({
      mode,
      modeReason: reason,
      introPhase: mode === '2d' ? 'done' : state.introPhase,
    })),

  setTheme: (theme) => {
    applyThemeToDocument(theme);
    set({ theme });
  },

  toggleTheme: () =>
    set((state) => {
      const nextTheme: ThemeMode = state.theme === 'dark' ? 'light' : 'dark';
      applyThemeToDocument(nextTheme);
      return { theme: nextTheme };
    }),

  toggleMuted: () => set((state) => ({ muted: !state.muted })),

  setHovered: (hovered) => set({ hovered }),

  setSceneReady: (sceneReady) => set({ sceneReady }),

  startIntroReveal: () =>
    set((state) => (state.introPhase === 'curtain' ? { introPhase: 'flying' } : state)),

  completeIntro: () =>
    set((state) => (state.introPhase === 'done' ? state : { introPhase: 'done' })),

  skipIntro: () => set({ introPhase: 'done' }),

  replayIntro: () =>
    set((state) => ({
      section: 'hub',
      selectedProjectId: null,
      hovered: null,
      introPhase: 'curtain',
      introRunId: state.introRunId + 1,
    })),
}));
