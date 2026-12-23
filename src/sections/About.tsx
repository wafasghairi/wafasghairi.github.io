import { useLang } from '../lang';

export function About() {
  const { about } = useLang().t;
  return (
    <section id="about" className="wrap section">
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[1.25fr_1fr]">
        <h2 className="h-xl lg:col-span-2">{about.heading}</h2>
        <div className="prose-lg">{about.text.map((p) => <p key={p}>{p}</p>)}</div>
        <dl className="facts">{about.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </div>
    </section>
  );
}
