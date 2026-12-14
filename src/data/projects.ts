export interface ProjectLink {
  label: string;
  url: string;
  kind: 'repo' | 'demo';
}

export interface ProjectEntry {
  id: string;
  title: string;
  summary: string;
  stack: readonly string[];
  links: readonly ProjectLink[];
  year: string;
  videoUrl?: string;
  posterUrl?: string;
}

// Populated from verified public repositories at https://github.com/Jazeemanwar?tab=repositories.
// Rule: Every project entry needs title, one-line summary, stack, and at least one link.
export const PROJECTS: readonly ProjectEntry[] = [
  {
    id: 'sift',
    title: 'Sift — AI Equity Research Desk',
    summary:
      'Citation-verified multi-agent AI equity research platform for Indian retail investors (NSE / NIFTY 50) featuring prompt-injection defense, 20-day probability forecasts, adversarial agent debates, and SSE streaming.',
    stack: ['React', 'TypeScript', 'Python', 'FastAPI', 'Tailwind CSS', 'Supabase', 'scikit-learn'],
    year: '2026',
    links: [
      {
        label: 'GitHub Repo',
        url: 'https://github.com/Jazeemanwar/Sift',
        kind: 'repo',
      },
      {
        label: 'Demo Video',
        url: 'https://www.youtube.com/watch?v=PWAEZ3Dbfbo',
        kind: 'demo',
      },
    ],
  },
  {
    id: 'smart-campus-carpool',
    title: 'CampusCommute — Smart Campus Carpool',
    summary:
      'Closed-loop university carpool platform connecting verified students, drivers, and admins with corridor route matching, an Eco-Credits micro-economy, ride chat, SOS telemetry, and Node.js SSE sync.',
    stack: ['React', 'JavaScript', 'Tailwind CSS', 'Google Maps', 'Node.js', 'Vite'],
    year: '2026',
    links: [
      {
        label: 'GitHub Repo',
        url: 'https://github.com/Jazeemanwar/Smart-Campus-Carpool',
        kind: 'repo',
      },
    ],
  },
  {
    id: 'timelens',
    title: 'TimeLens — Productivity Station',
    summary:
      'Anti-doomscrolling productivity tracker featuring an interactive 24-hour SVG Day Dial, Chart.js breakdown analytics, diagnostic AI habit insights, Pomodoro timer, and a Python-backed Lo-Fi audio player.',
    stack: ['JavaScript', 'HTML/CSS', 'Tailwind CSS', 'Chart.js', 'Python'],
    year: '2026',
    links: [
      {
        label: 'GitHub Repo',
        url: 'https://github.com/Jazeemanwar/TimeLens',
        kind: 'repo',
      },
    ],
  },
  {
    id: 'portfolio-3d',
    title: 'The Data Desk — 3D Portfolio',
    summary:
      'Interactive 3D developer desk and astronomical Solar System project showcase with inside-monitor video reels, GSAP camera presets, Zustand state management, and a full 2D fallback.',
    stack: ['React', 'TypeScript', 'Three.js', 'React Three Fiber', 'GSAP', 'Tailwind CSS'],
    year: '2026',
    links: [
      {
        label: 'GitHub Repo',
        url: 'https://github.com/Jazeemanwar/PORTFOLIO-',
        kind: 'repo',
      },
    ],
  },
];
