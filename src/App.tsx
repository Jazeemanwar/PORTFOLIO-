import { Suspense, lazy, useEffect, useMemo, useRef } from 'react';
import { UI_COPY, type SectionId } from './data/sections';
import { Fallback2D } from './fallback/Fallback2D';
import { useAmbientAudio } from './hooks/useAmbientAudio';
import { useDeviceTier } from './hooks/useDeviceTier';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useAppStore, type RenderMode } from './store/useAppStore';
import { Footer } from './ui/Footer';
import { HeroOverlay } from './ui/HeroOverlay';
import { IntroOverlay } from './ui/IntroOverlay';
import { Loader } from './ui/Loader';
import { MonitorTheater } from './ui/MonitorTheater';
import { Navbar } from './ui/Navbar';
import { ProjectsHUD } from './ui/ProjectsHUD';
import { SectionPanel } from './ui/SectionPanel';
import { SectionScrollRail } from './ui/SectionScrollRail';
import { formatSectionHash, parseSectionFromHash } from './utils/hashRouting';
import { stepSection } from './utils/sectionStepper';
import { isWebGLSupported } from './utils/webgl';

const Scene = lazy(() => import('./three/Scene'));

const SHORTCUT_TO_SECTION: Record<string, SectionId> = {
  '1': 'about',
  '2': 'projects',
  '3': 'skills',
  '4': 'resume',
  '5': 'contact',
};

function canScrollElement(target: EventTarget | null, deltaY: number): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const scrollBox = target.closest<HTMLElement>('[data-panel-scroll="true"]');
  if (!scrollBox) return false;

  const hasOverflow = scrollBox.scrollHeight > scrollBox.clientHeight + 2;
  if (!hasOverflow) return false;

  if (deltaY > 0) {
    return scrollBox.scrollTop + scrollBox.clientHeight < scrollBox.scrollHeight - 2;
  }
  return scrollBox.scrollTop > 2;
}

export function App() {
  const section = useAppStore((s) => s.section);
  const selectedProjectId = useAppStore((s) => s.selectedProjectId);
  const mode = useAppStore((s) => s.mode);
  const muted = useAppStore((s) => s.muted);
  const setSection = useAppStore((s) => s.setSection);
  const setSelectedProjectId = useAppStore((s) => s.setSelectedProjectId);
  const setMode = useAppStore((s) => s.setMode);
  const skipIntro = useAppStore((s) => s.skipIntro);

  const reducedMotion = useReducedMotion();
  const tier = useDeviceTier();
  const webglSupported = useMemo(() => isWebGLSupported(), []);
  const userChoseModeRef = useRef(false);
  const wheelAccumRef = useRef(0);
  const lastStepTimeRef = useRef(0);
  const touchStartYRef = useRef<number | null>(null);

  useAmbientAudio(muted, section);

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

  // Scroll wheel and touch-swipe step through portfolio items in 3D mode
  useEffect(() => {
    if (mode !== '3d' || !webglSupported) return;

    const triggerStep = (direction: 1 | -1) => {
      const now = Date.now();
      if (now - lastStepTimeRef.current < 420) return;
      const current = useAppStore.getState().section;
      const next = stepSection(current, direction);
      if (next !== current) {
        lastStepTimeRef.current = now;
        setSection(next);
      }
    };

    const onWheel = (event: WheelEvent) => {
      const state = useAppStore.getState();
      if (state.introPhase !== 'done') return;
      if (state.section === 'projects' && state.selectedProjectId !== null) return;
      if (canScrollElement(event.target, event.deltaY)) return;
      if (Math.abs(event.deltaY) < 4) return;

      wheelAccumRef.current += event.deltaY;
      if (Math.abs(wheelAccumRef.current) >= 40) {
        const dir: 1 | -1 = wheelAccumRef.current > 0 ? 1 : -1;
        wheelAccumRef.current = 0;
        triggerStep(dir);
      }
    };

    const onTouchStart = (event: TouchEvent) => {
      const state = useAppStore.getState();
      if (state.introPhase !== 'done') return;
      if (state.section === 'projects' && state.selectedProjectId !== null) return;
      if (event.touches.length !== 1) return;
      if (
        event.target instanceof HTMLElement &&
        event.target.closest('[data-panel-scroll="true"]')
      ) {
        touchStartYRef.current = null;
        return;
      }
      touchStartYRef.current = event.touches[0].clientY;
    };

    const onTouchEnd = (event: TouchEvent) => {
      if (touchStartYRef.current === null || event.changedTouches.length !== 1) return;
      const dy = touchStartYRef.current - event.changedTouches[0].clientY;
      touchStartYRef.current = null;
      if (Math.abs(dy) >= 45) {
        triggerStep(dy > 0 ? 1 : -1);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [mode, setSection, webglSupported]);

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
        if (useAppStore.getState().introPhase !== 'done') {
          skipIntro();
          return;
        }
        if (section === 'projects' && selectedProjectId) {
          setSelectedProjectId(null);
          return;
        }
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
  }, [
    mode,
    reducedMotion,
    section,
    selectedProjectId,
    setSection,
    setSelectedProjectId,
    skipIntro,
  ]);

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
          <IntroOverlay />
          <HeroOverlay />
          <SectionScrollRail />
          <MonitorTheater />
          <ProjectsHUD />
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
