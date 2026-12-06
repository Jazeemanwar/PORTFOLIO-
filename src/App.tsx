import { Suspense, lazy, useEffect, useMemo, useRef } from 'react';
import { UI_COPY, type SectionId } from './data/sections';
import { Fallback2D } from './fallback/Fallback2D';
import { useAmbientAudio } from './hooks/useAmbientAudio';
import { useDeviceTier } from './hooks/useDeviceTier';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useAppStore, type RenderMode } from './store/useAppStore';
import { Footer } from './ui/Footer';
import { HeroOverlay } from './ui/HeroOverlay';
import { Loader } from './ui/Loader';
import { Navbar } from './ui/Navbar';
import { SectionPanel } from './ui/SectionPanel';
import { formatSectionHash, parseSectionFromHash } from './utils/hashRouting';
import { isWebGLSupported } from './utils/webgl';

const Scene = lazy(() => import('./three/Scene'));

const SHORTCUT_TO_SECTION: Record<string, SectionId> = {
  '1': 'about',
  '2': 'projects',
  '3': 'skills',
  '4': 'resume',
  '5': 'contact',
};

export function App() {
  const section = useAppStore((s) => s.section);
  const mode = useAppStore((s) => s.mode);
  const muted = useAppStore((s) => s.muted);
  const setSection = useAppStore((s) => s.setSection);
  const setMode = useAppStore((s) => s.setMode);

  const reducedMotion = useReducedMotion();
  const tier = useDeviceTier();
  const webglSupported = useMemo(() => isWebGLSupported(), []);
  const userChoseModeRef = useRef(false);

  useAmbientAudio(muted);

  // Auto-select 2D fallback per ARCHITECTURE.md when WebGL missing, reduced motion, or low-tier device
  useEffect(() => {
    if (userChoseModeRef.current) return;

    if (!webglSupported) {
      setMode('2d', 'auto-no-webgl');
    } else if (reducedMotion) {
      setMode('2d', 'auto-reduced-motion');
    } else if (tier === 'low') {
      setMode('2d', 'auto-low-tier');
    } else {
      setMode('3d', 'user');
    }
  }, [reducedMotion, setMode, tier, webglSupported]);

  // Initial hash load & browser hashchange listener
  useEffect(() => {
    const syncFromLocation = () => {
      const parsed = parseSectionFromHash(window.location.hash);
      setSection(parsed);
    };

    syncFromLocation();
    window.addEventListener('hashchange', syncFromLocation);
    return () => window.removeEventListener('hashchange', syncFromLocation);
  }, [setSection]);

  // Keep URL hash synchronized with active section
  useEffect(() => {
    const nextHash = formatSectionHash(section);
    if (window.location.hash !== nextHash) {
      const targetUrl = nextHash || `${window.location.pathname}${window.location.search}`;
      window.history.replaceState(null, '', targetUrl);
    }
  }, [section]);

  // Global keyboard shortcuts: Esc -> hub, 1..5 -> jump to section
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }

      if (event.key === 'Escape') {
        setSection('hub');
        return;
      }

      const mapped = SHORTCUT_TO_SECTION[event.key];
      if (mapped && !event.ctrlKey && !event.metaKey && !event.altKey) {
        setSection(mapped);
        if (mode === '2d') {
          document
            .getElementById(`section-${mapped}`)
            ?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, reducedMotion, setSection]);

  const handleUserModeChange = (nextMode: RenderMode) => {
    if (nextMode === '3d' && !webglSupported) return;
    userChoseModeRef.current = true;
    setMode(nextMode, 'user');
  };

  return (
    <div className="min-h-screen bg-deep text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-primary focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        {UI_COPY.skipToContent}
      </a>

      <Navbar webglSupported={webglSupported} onUserModeChange={handleUserModeChange} />

      {mode === '3d' && webglSupported ? (
        <main id="main-content" className="relative h-screen w-screen overflow-hidden">
          <Suspense fallback={<Loader onSwitchTo2D={() => handleUserModeChange('2d')} />}>
            <Scene />
          </Suspense>
          <HeroOverlay />
          <SectionPanel />
          <Footer />
        </main>
      ) : (
        <Fallback2D webglSupported={webglSupported} onEnable3D={() => handleUserModeChange('3d')} />
      )}
    </div>
  );
}

export default App;
