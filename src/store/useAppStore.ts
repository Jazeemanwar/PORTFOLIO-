import { create } from 'zustand';
import type { SectionId } from '../data/sections';

export type RenderMode = '3d' | '2d';
export type ThemeMode = 'dark' | 'light';
export type ModeReason = 'user' | 'auto-no-webgl' | 'auto-reduced-motion' | 'auto-low-tier';

export interface AppState {
  section: SectionId;
  mode: RenderMode;
  modeReason: ModeReason;
  theme: ThemeMode;
  muted: boolean;
  hovered: string | null;
  sceneReady: boolean;
  setSection: (section: SectionId) => void;
  setMode: (mode: RenderMode, reason?: ModeReason) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  toggleMuted: () => void;
  setHovered: (hovered: string | null) => void;
  setSceneReady: (ready: boolean) => void;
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
  mode: '3d',
  modeReason: 'user',
  theme: readInitialTheme(),
  muted: true,
  hovered: null,
  sceneReady: false,

  setSection: (section) => set({ section }),

  setMode: (mode, reason = 'user') => set({ mode, modeReason: reason }),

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
}));
