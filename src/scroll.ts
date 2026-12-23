import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useEffect } from 'react';

gsap.registerPlugin(ScrollTrigger);
let lenis: Lenis | null = null;

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function goTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  history.replaceState(null, '', id === 'home' ? location.pathname + location.search : `#${id}`);
  // Measured from the real page position: Lenis can still hold an older one right after a native scroll.
  const top = id === 'home' ? 0 : el.getBoundingClientRect().top + scrollY - 72;
  if (lenis) lenis.scrollTo(top, { duration: 1.3 });
  else window.scrollTo({ top });
  if (id !== 'home') {
    el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  }
}

export function lockScroll(lock: boolean) {
  if (lock) lenis?.stop();
  else lenis?.start();
  document.documentElement.style.overflow = lock ? 'hidden' : '';
}

export function useSmoothScroll() {
  useEffect(() => {
    if (calm()) return;
    const l = new Lenis({ lerp: 0.11 });
    lenis = l;
    l.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      l.destroy();
      lenis = null;
    };
  }, []);
}
export { gsap, ScrollTrigger };
