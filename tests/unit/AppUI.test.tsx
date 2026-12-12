import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../src/App';
import { useAppStore } from '../../src/store/useAppStore';

describe('App UI and 2D Fallback integration', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
    window.localStorage.clear();
    document.documentElement.setAttribute('data-theme', 'dark');
    useAppStore.setState({
      section: 'hub',
      mode: '2d',
      modeReason: 'auto-no-webgl',
      theme: 'dark',
      muted: true,
      hovered: null,
      sceneReady: false,
      introPhase: 'done',
      introRunId: 0,
    });

    // JSDOM does not implement scrollIntoView
    Element.prototype.scrollIntoView = vi.fn();
  });

  it('renders 2D fallback automatically when WebGL is unavailable and exposes all sections', () => {
    render(<App />);

    expect(screen.getByText('2D Accessible View')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Projects' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Skills' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Resume' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Contact' })).toBeInTheDocument();
  });

  it('syncs URL hash on section selection and resets on Escape', () => {
    render(<App />);

    const projectsBtn = screen.getAllByRole('button', { name: 'Projects' })[0];
    fireEvent.click(projectsBtn);

    expect(useAppStore.getState().section).toBe('projects');
    expect(window.location.hash).toBe('#projects');

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(useAppStore.getState().section).toBe('hub');
    expect(window.location.hash).toBe('');
  });

  it('supports numeric keyboard shortcuts 1-5 and toggles theme', () => {
    render(<App />);

    fireEvent.keyDown(window, { key: '5' });
    expect(useAppStore.getState().section).toBe('contact');

    const themeBtn = screen.getByRole('button', { name: /switch to light theme/i });
    fireEvent.click(themeBtn);
    expect(useAppStore.getState().theme).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });
});
