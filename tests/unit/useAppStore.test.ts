import { beforeEach, describe, expect, it } from 'vitest';
import { useAppStore } from '../../src/store/useAppStore';

describe('useAppStore', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    useAppStore.setState({
      section: 'hub',
      mode: '3d',
      modeReason: 'user',
      theme: 'dark',
      muted: true,
      hovered: null,
      sceneReady: false,
      introPhase: 'curtain',
      introRunId: 0,
    });
  });

  it('updates active section', () => {
    useAppStore.getState().setSection('projects');
    expect(useAppStore.getState().section).toBe('projects');

    useAppStore.getState().setSection('hub');
    expect(useAppStore.getState().section).toBe('hub');
  });

  it('switches render mode and tracks reason', () => {
    useAppStore.getState().setMode('2d', 'auto-reduced-motion');
    expect(useAppStore.getState().mode).toBe('2d');
    expect(useAppStore.getState().modeReason).toBe('auto-reduced-motion');
  });

  it('toggles dark/light theme and updates document attribute + storage', () => {
    useAppStore.getState().toggleTheme();
    expect(useAppStore.getState().theme).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(window.localStorage.getItem('portfolio-theme')).toBe('light');

    useAppStore.getState().toggleTheme();
    expect(useAppStore.getState().theme).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('toggles muted state and hovered object id', () => {
    expect(useAppStore.getState().muted).toBe(true);
    useAppStore.getState().toggleMuted();
    expect(useAppStore.getState().muted).toBe(false);

    useAppStore.getState().setHovered('projects');
    expect(useAppStore.getState().hovered).toBe('projects');
  });

  it('manages intro lifecycle transitions and auto-completes on navigation or 2D mode', () => {
    expect(useAppStore.getState().introPhase).toBe('curtain');

    useAppStore.getState().startIntroReveal();
    expect(useAppStore.getState().introPhase).toBe('flying');

    useAppStore.getState().completeIntro();
    expect(useAppStore.getState().introPhase).toBe('done');

    useAppStore.getState().replayIntro();
    expect(useAppStore.getState().introPhase).toBe('curtain');
    expect(useAppStore.getState().introRunId).toBe(1);

    useAppStore.getState().setSection('projects');
    expect(useAppStore.getState().introPhase).toBe('done');

    useAppStore.getState().replayIntro();
    expect(useAppStore.getState().introPhase).toBe('curtain');
    expect(useAppStore.getState().section).toBe('hub');

    useAppStore.getState().setMode('2d', 'user');
    expect(useAppStore.getState().introPhase).toBe('done');
  });
});
