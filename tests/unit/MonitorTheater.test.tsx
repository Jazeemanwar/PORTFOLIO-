import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { UI_COPY } from '../../src/data/sections';
import { SKILL_GROUPS } from '../../src/data/skills';
import { useAppStore } from '../../src/store/useAppStore';
import { MonitorTheater } from '../../src/ui/MonitorTheater';
import { SectionPanel } from '../../src/ui/SectionPanel';

describe('MonitorTheater inside-computer Skills video showcase', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useAppStore.setState({
      section: 'hub',
      selectedProjectId: null,
      mode: '3d',
      modeReason: 'user',
      theme: 'dark',
      muted: true,
      hovered: null,
      sceneReady: true,
      introPhase: 'done',
      introRunId: 0,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('waits briefly for the camera dive-in and opens Skills reel without side drawer', () => {
    const { rerender } = render(
      <>
        <MonitorTheater />
        <SectionPanel />
      </>,
    );

    expect(
      screen.queryByRole('dialog', { name: UI_COPY.skillsVideo.dialogLabel }),
    ).not.toBeInTheDocument();

    act(() => {
      useAppStore.getState().setSection('skills');
    });
    rerender(
      <>
        <MonitorTheater />
        <SectionPanel />
      </>,
    );

    expect(screen.queryByLabelText(UI_COPY.panel.closePanelAria)).not.toBeInTheDocument();
    expect(
      screen.getByText(`${UI_COPY.panel.openedAnnouncementPrefix} Skills`),
    ).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(450);
    });

    expect(
      screen.getByRole('dialog', { name: UI_COPY.skillsVideo.dialogLabel }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: SKILL_GROUPS[0].category })).toBeInTheDocument();
  });

  it('plays through skill groups, supports transport controls, and exits to hub', () => {
    useAppStore.setState({ section: 'skills' });

    render(<MonitorTheater />);

    expect(
      screen.getByRole('dialog', { name: UI_COPY.skillsVideo.dialogLabel }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: SKILL_GROUPS[0].category })).toBeInTheDocument();

    for (const skill of SKILL_GROUPS[0].items) {
      expect(screen.getByText(skill)).toBeInTheDocument();
    }

    act(() => {
      vi.advanceTimersByTime(7100);
    });
    expect(screen.getByRole('heading', { name: SKILL_GROUPS[1].category })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: ' ' });
    expect(screen.getByText(UI_COPY.skillsVideo.pausedBadge)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: UI_COPY.skillsVideo.playAria }));
    expect(screen.getByText(UI_COPY.skillsVideo.playingBadge)).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: `${UI_COPY.skillsVideo.chapterPrefix} ${SKILL_GROUPS[2].category}`,
      }),
    );
    expect(screen.getByRole('heading', { name: SKILL_GROUPS[2].category })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(screen.getByRole('heading', { name: SKILL_GROUPS[1].category })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: UI_COPY.skillsVideo.exitAria }));
    expect(useAppStore.getState().section).toBe('hub');
  });
});
