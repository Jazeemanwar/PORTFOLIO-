export interface SkillGroupData {
  id: string;
  category: string;
  items: readonly string[];
}

// TODO: Customize these skill groups to match the technologies you actively use.
export const SKILL_GROUPS: readonly SkillGroupData[] = [
  {
    id: 'languages',
    category: 'Languages',
    items: ['Python', 'TypeScript', 'JavaScript', 'SQL', 'TODO: C++ / Java'],
  },
  {
    id: 'data-ml',
    category: 'Data & ML',
    items: ['NumPy', 'pandas', 'scikit-learn', 'PyTorch', 'Jupyter', 'TODO: Matplotlib'],
  },
  {
    id: 'web',
    category: 'Web & 3D',
    items: ['React', 'Three.js', 'React Three Fiber', 'Tailwind CSS', 'HTML/CSS'],
  },
  {
    id: 'tools',
    category: 'Tools & Workflow',
    items: ['Git', 'GitHub', 'Vite', 'Docker', 'Linux', 'Vitest'],
  },
];
