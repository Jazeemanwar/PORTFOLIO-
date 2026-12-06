import type { SkillGroupData } from '../data/skills';

interface SkillGroupProps {
  group: SkillGroupData;
}

export function SkillGroup({ group }: SkillGroupProps) {
  return (
    <section className="rounded-2xl border border-[color:var(--glass-border)] bg-[color:var(--card-bg)] p-4">
      <h3 className="font-display text-sm font-semibold text-ink">{group.category}</h3>
      <ul className="mt-2.5 flex flex-wrap gap-2">
        {group.items.map((skill) => (
          <li
            key={skill}
            className="rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--pill-bg)] px-2.5 py-1 font-mono text-xs text-primary-ink"
          >
            {skill}
          </li>
        ))}
      </ul>
    </section>
  );
}
