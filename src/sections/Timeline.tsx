import { useEffect, useRef } from 'react';
import { useLang } from '../lang';
import { calm, gsap } from '../scroll';

export function Timeline() {
  const { t: text } = useLang();
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (calm()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.tl-fill', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 65%', end: 'bottom 60%', scrub: 0.5 } });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section id="experience" className="tint">
      <div className="wrap section grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.7fr]">
        <h2 className="h-xl lg:sticky lg:top-32 lg:self-start">{text.timelineHeading}</h2>
        <div ref={root} className="tl">
          <span className="tl-fill" aria-hidden="true" />
          <ol>
          {text.timeline.map((t) => (
            <li key={t.title}>
              <p className="font-semibold text-accent-ink">{t.when}</p>
              <h3 className="mt-1 font-display text-[1.65rem] leading-tight">{t.title}</h3>
              {t.place && <p className="mt-1.5 text-muted">{t.place}</p>}
              {t.points.map((p) => <p key={p} className="mt-2.5 max-w-[62ch]">{p}</p>)}
            </li>
          ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
