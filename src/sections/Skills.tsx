import { useState } from 'react';
import type { Skill } from '../content';
import { useLang } from '../lang';
import { goTo } from '../scroll';

function Row({ group, items }: { group: string; items: Skill[] }) {
  const { t } = useLang();
  const [at, setAt] = useState(-1);
  const active = items[at];
  const project = [t.sonede, t.ricordi, ...t.otherProjects].find((p) => p.id === active?.usedIn);
  return (
    <div className="skill-row">
      <h3 className="font-display text-[1.45rem] leading-tight">{group}</h3>
      <div>
        <ul className="flex flex-wrap gap-x-2 gap-y-2">
          {items.map((s, i) => (
            <li key={s.name}>
              {s.usedIn ? (
                <button type="button" className="skill skill-used" aria-pressed={at === i} onClick={() => setAt(at === i ? -1 : i)}>{s.name}</button>
              ) : (
                <span className="skill">{s.name}{s.note && <span className="text-muted"> ({s.note})</span>}</span>
              )}
            </li>
          ))}
        </ul>
        <div aria-live="polite">
          {project && (
            <p className="mt-3 text-muted">
              {t.usedIn(active.name)}{' '}
              <a className="link" href={`#${project.id}`} onClick={(e) => { e.preventDefault(); goTo(project.id); }}>{project.name}</a>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function Skills() {
  const { t } = useLang();
  return (
    <section id="skills" className="tint">
      <div className="wrap section">
        <h2 className="h-xl">{t.skillsHeading}</h2>
        <p className="mt-4 max-w-[56ch] text-lg text-muted">{t.skillsHint}</p>
        <div className="mt-12">{t.skills.map((s, i) => <Row key={i} {...s} />)}</div>
      </div>
    </section>
  );
}
