import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { PROJECTS } from '../../src/data/projects';
import { UI_COPY } from '../../src/data/sections';
import { useAppStore } from '../../src/store/useAppStore';
import { ProjectsHUD } from '../../src/ui/ProjectsHUD';

describe('ProjectsHUD Solar System controls', () => {
  beforeEach(() => {
    useAppStore.setState({
      section: 'projects',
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

  it('displays project planet dock and opens frosted detail modal when a project is chosen', () => {
    render(<ProjectsHUD />);

    expect(
      screen.getByRole('button', { name: UI_COPY.projectsGalaxy.overviewButton }),
    ).toBeInTheDocument();

    PROJECTS.forEach((project) => {
      expect(screen.getByRole('button', { name: project.title })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: PROJECTS[0].title }));
    expect(useAppStore.getState().selectedProjectId).toBe(PROJECTS[0].id);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: PROJECTS[0].title })).toBeInTheDocument();
    expect(screen.getByText(PROJECTS[0].summary)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: UI_COPY.projectsGalaxy.closeProjectAria }));
    expect(useAppStore.getState().selectedProjectId).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: UI_COPY.projectsGalaxy.backToDeskButton }));
    expect(useAppStore.getState().section).toBe('hub');
  });
});
