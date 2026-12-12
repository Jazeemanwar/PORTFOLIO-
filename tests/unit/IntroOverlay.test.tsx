import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PROFILE } from '../../src/data/profile';
import { UI_COPY } from '../../src/data/sections';
import { useAppStore } from '../../src/store/useAppStore';
import { HeroOverlay } from '../../src/ui/HeroOverlay';
import { IntroOverlay } from '../../src/ui/IntroOverlay';

describe('IntroOverlay and HeroOverlay intro lifecycle', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useAppStore.setState({
      section: 'hub',
      mode: '3d',
      modeReason: 'user',
      theme: 'dark',
      muted: true,
      hovered: null,
      sceneReady: true,
      introPhase: 'curtain',
      introRunId: 0,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('displays profile headline on curtain and transitions to flying after minimum hold', () => {
    render(
      <>
        <IntroOverlay />
        <HeroOverlay />
      </>,
    );

    expect(screen.getByRole('heading', { name: PROFILE.name })).toBeInTheDocument();
    expect(screen.getByText(PROFILE.role)).toBeInTheDocument();
    expect(screen.getByText(PROFILE.tagline)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: UI_COPY.hero.primaryCta })).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1400);
    });

    expect(useAppStore.getState().introPhase).toBe('flying');
  });

  it('waits for sceneReady up to the safety timeout before lifting the curtain', () => {
    useAppStore.setState({ sceneReady: false });

    render(<IntroOverlay />);

    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(useAppStore.getState().introPhase).toBe('curtain');

    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(useAppStore.getState().introPhase).toBe('flying');
  });

  it('skips intro immediately when Skip Intro is clicked and allows replay from HeroOverlay', () => {
    render(
      <>
        <IntroOverlay />
        <HeroOverlay />
      </>,
    );

    fireEvent.click(screen.getByRole('button', { name: UI_COPY.intro.skipAria }));
    expect(useAppStore.getState().introPhase).toBe('done');
    expect(screen.getByRole('button', { name: UI_COPY.hero.primaryCta })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: UI_COPY.intro.replayAria }));
    expect(useAppStore.getState().introPhase).toBe('curtain');
    expect(useAppStore.getState().introRunId).toBe(1);
  });

  it('auto-completes intro when landing on a non-hub section', () => {
    useAppStore.setState({ section: 'projects', introPhase: 'curtain' });

    render(<IntroOverlay />);

    expect(useAppStore.getState().introPhase).toBe('done');
  });
});
