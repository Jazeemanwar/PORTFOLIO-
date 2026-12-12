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

// TODO: Replace these placeholder projects with your own verifiable builds.
// Rule: Every project entry needs title, one-line summary, stack, and at least one link.
export const PROJECTS: readonly ProjectEntry[] = [
  {
    id: 'todo-project-1',
    title: 'TODO: Data Science / ML Project',
    summary:
      'TODO: Add a concise one-line summary describing the problem, dataset/approach, and outcome.',
    stack: ['Python', 'scikit-learn', 'pandas', 'TODO: Library'],
    year: 'TODO: 2026',
    links: [
      {
        label: 'GitHub Repo',
        url: 'https://github.com/your-username/todo-ml-project',
        kind: 'repo',
      },
      {
        label: 'Live Demo',
        url: 'https://your-domain.com/todo-ml-demo',
        kind: 'demo',
      },
    ],
  },
  {
    id: 'todo-project-2',
    title: 'TODO: Interactive Web / Visualization App',
    summary:
      'TODO: Add a one-line description of your web app, interactive dashboard, or engineering project.',
    stack: ['TypeScript', 'React', 'Three.js', 'Tailwind CSS'],
    year: 'TODO: 2026',
    links: [
      {
        label: 'GitHub Repo',
        url: 'https://github.com/your-username/todo-web-project',
        kind: 'repo',
      },
    ],
  },
  {
    id: 'todo-project-3',
    title: 'TODO: Backend / Data Pipeline Tool',
    summary: 'TODO: Add a one-line description of an API, ETL pipeline, or CLI tool you built.',
    stack: ['Python', 'SQL', 'FastAPI', 'Docker'],
    year: 'TODO: 2025',
    links: [
      {
        label: 'GitHub Repo',
        url: 'https://github.com/your-username/todo-pipeline-project',
        kind: 'repo',
      },
    ],
  },
];
