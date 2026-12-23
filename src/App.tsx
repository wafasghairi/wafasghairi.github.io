import { useEffect } from 'react';
import { useLang } from './lang';
import { goTo, ScrollTrigger, useSmoothScroll } from './scroll';
import { About } from './sections/About';
import { Contact } from './sections/Contact';
import { Hero } from './sections/Hero';
import { Projects } from './sections/Projects';
import { Qualifications } from './sections/Qualifications';
import { Skills } from './sections/Skills';
import { Timeline } from './sections/Timeline';
import { Companion } from './ui/Companion';
import { Cursor } from './ui/Cursor';
import { Nav } from './ui/Nav';

export function App() {
  const { t } = useLang();
  useSmoothScroll();
  useEffect(() => {
    document.fonts.ready.then(() => {
      ScrollTrigger.refresh();
      const id = location.hash.slice(1);
      if (id) goTo(id);
    });
  }, []);
  return (
    <>
      <a className="skip" href="#about" onClick={(e) => { e.preventDefault(); goTo('about'); }}>{t.ui.skip}</a>
      <Nav />
      <main>
        <Hero />
        <div className="sheet">
          <About />
          <Skills />
          <Projects />
          <Timeline />
          <Qualifications />
        </div>
      </main>
      <Contact />
      <Companion />
      <Cursor />
    </>
  );
}
