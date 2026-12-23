import { useLang } from '../lang';

export function Qualifications() {
  const { t } = useLang();
  const { education: e } = t;
  return (
    <section id="qualifications" className="wrap section">
      <h2 className="h-xl">{e.heading}</h2>
      <ul className="ruled mt-12">
        {e.degrees.map((d) => (
          <li key={d.name} className="degree">
            <p className="font-semibold text-accent-ink">{d.when}</p>
            <div>
              <h3 className="font-display text-[1.65rem] leading-tight">{d.name}</h3>
              {d.detail && <p className="mt-1.5 text-lg">{d.detail}</p>}
              <p className="mt-1 text-muted">{d.place}</p>
            </div>
          </li>
        ))}
      </ul>

      <h3 className="mt-20 font-display text-[clamp(1.9rem,3.4vw,2.7rem)] leading-tight">{e.languages}</h3>
      <ul className="mt-6 grid gap-x-10 sm:grid-cols-3">
        {t.languages.map((l) => <li key={l.name} className="border-t border-line py-4"><p className="text-xl font-semibold">{l.name}</p><p className="mt-1 text-muted">{l.level}</p></li>)}
      </ul>
    </section>
  );
}
