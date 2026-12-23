import { motion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { person } from '../content';
import { useLang } from '../lang';
import { calm, goTo, gsap } from '../scroll';
import { Doc, GitHub, Mail } from '../ui/icons';
import { Stage } from './Stage';

export function Hero() {
  const { t } = useLang();
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (calm()) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.4 } })
          .to('.hero-fade', { yPercent: -16, opacity: 0, ease: 'power1.in', duration: 0.75 }, 0.12)
          .to('.window-light', { xPercent: 14, duration: 1 }, 0)
          .to('.stage', { scale: 1.04, duration: 1 }, 0);
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const rise = (i: number) => ({ initial: { opacity: 0, y: 26 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.25 + i * 0.09, duration: 0.8, ease: [0.2, 0.7, 0.2, 1] as const } });

  return (
    <section id="home" ref={root} className="hero" aria-label={t.ui.introduction}>
      <div className="hero-pin">
        <div className="wall" aria-hidden="true"><div className="window-light"><i /><i /><i /><i /><i /><i /></div></div>
        <div className="desk" aria-hidden="true" />
        <div className="hero-copy"><div className="hero-fade">
          <motion.h1 {...rise(0)} className="hero-name"><span>Wafa</span> <span>Sghairi</span></motion.h1>
          <motion.p {...rise(1)} className="mt-7 text-[clamp(1.2rem,1.75vw,1.7rem)] font-semibold">{t.headline}</motion.p>
          <motion.p {...rise(2)} className="mt-3 max-w-[46ch] text-[clamp(1rem,1.15vw,1.15rem)] leading-relaxed">{t.intro}</motion.p>
          <motion.div {...rise(3)} className="mt-7 flex flex-wrap items-center gap-3">
            <a className="btn btn-solid" href={person.cv} target="_blank" rel="noreferrer"><Doc />{t.ui.viewCv}</a>
            <a className="btn btn-line" href="#projects" onClick={(e) => { e.preventDefault(); goTo('projects'); }}>{t.ui.explore}</a>
            <span className="flex">
              <a className="icon-btn" href={person.github} target="_blank" rel="noreferrer" aria-label={t.ui.github}><GitHub /></a>
              <a className="icon-btn" href={`mailto:${person.email}`} aria-label={t.ui.mail}><Mail /></a>
            </span>
          </motion.div>
        </div></div>
        <Stage />
      </div>
    </section>
  );
}
