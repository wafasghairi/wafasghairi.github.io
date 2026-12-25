import { motion, useMotionTemplate, useMotionValue, useSpring } from 'motion/react';
import type { PointerEvent } from 'react';
import { person, type Content, type Step } from '../content';
import { useLang } from '../lang';
import { Flow } from '../ui/Flow';
import { GitHub } from '../ui/icons';

const Tech = ({ items }: { items: string[] }) => <p className="font-semibold text-accent-ink">{items.join(', ')}</p>;

function Feature({ p, tone, extras, code }: { p: { id: string; name: string; subtitle: string; date: string; role: string; tech: string[]; steps: Step[] }; tone: string; extras?: string[]; code?: string }) {
  const { t } = useLang();
  return (
    <article id={p.id} className={`feature ${tone}`}>
      <div className="grid gap-x-12 gap-y-4 md:grid-cols-[1.3fr_1fr]">
        <div>
          <h3 className="font-display text-[clamp(2.2rem,4.600vw,3.900rem)] leading-none">{p.name}</h3>
          <p className="mt-3 text-xl">{p.subtitle}</p>
        </div>
        <div className="space-y-1.5 md:pt-2">
          <Tech items={p.tech} />
          <p>{p.role}</p>
          <p className="text-muted">{p.date}</p>
          {code && <p className="card-links"><a href={code} target="_blank" rel="noreferrer" aria-label={`${t.viewCode}, ${p.name}`}>{t.viewCode}</a></p>}
        </div>
      </div>
      <Flow steps={p.steps} label={t.stages(p.name)} />
      {extras && <ul className="mt-8 grid gap-x-10 gap-y-4 md:grid-cols-3">{extras.map((x) => <li key={x} className="border-t border-line pt-4">{x}</li>)}</ul>}
    </article>
  );
}

function Card({ p }: { p: Content['otherProjects'][number] }) {
  const { t } = useLang();
  const rx = useSpring(0, { stiffness: 200, damping: 20 }), ry = useSpring(0, { stiffness: 200, damping: 20 });
  const mx = useMotionValue(50), my = useMotionValue(0);
  const sheen = useMotionTemplate`radial-gradient(22rem circle at ${mx}% ${my}%, var(--sheen), transparent 70%)`;
  const move = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const b = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
    rx.set((0.5 - y) * 5); ry.set((x - 0.5) * 6); mx.set(x * 100); my.set(y * 100);
  };
  return (
    <motion.article id={p.id} className="card" style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }} onPointerMove={move} onPointerLeave={() => { rx.set(0); ry.set(0); }}>
      <motion.span aria-hidden="true" className="card-sheen" style={{ background: sheen }} />
      <h3 className="font-display text-[1.7rem] leading-[1.15]">{p.name}</h3>
      <p className="mt-3 mb-8">{p.text}</p>
      <div className="mt-auto"><Tech items={p.tech} /><p className="text-muted">{p.role}</p>
        {p.code && (
          <p className="card-links">
            {p.live && <a href={p.live} target="_blank" rel="noreferrer" aria-label={`${t.openLive}, ${p.name}`}>{t.openLive}</a>}
            <a href={p.code} target="_blank" rel="noreferrer" aria-label={`${t.viewCode}, ${p.name}`}>{t.viewCode}</a>
          </p>
        )}
      </div>
    </motion.article>
  );
}

export function Projects() {
  const { t } = useLang();
  return (
    <section id="projects" className="wrap section">
      <h2 className="h-xl">{t.projectsHeading}</h2>
      <p className="mt-4 max-w-[56ch] text-lg text-muted">{t.projectsHint}</p>
      <div className="mt-12 space-y-6">
        <Feature p={t.sonede} tone="feature-rose" code={person.sonede} />
        <Feature p={t.ricordi} tone="feature-mauve" extras={t.ricordi.extras} />
        <div className="grid gap-6 md:grid-cols-2">{t.otherProjects.map((p) => <Card key={p.id} p={p} />)}</div>
      </div>
      <a className="btn btn-line mt-10" href={person.github} target="_blank" rel="noreferrer"><GitHub />{t.visitGithub}</a>
    </section>
  );
}
