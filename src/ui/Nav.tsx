import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { sections } from '../content';
import { useLang } from '../lang';
import { goTo, lockScroll } from '../scroll';
import { useTheme } from '../theme';
import { Moon, Sun } from './icons';

function useCurrent() {
  const [id, setId] = useState('home');
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      let now = 'home';
      for (const n of sections) {
        const el = document.getElementById(n);
        if (el && el.getBoundingClientRect().top < innerHeight * 0.42) now = n;
      }
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) now = 'contact';
      setId(now);
    };
    const on = () => { raf ||= requestAnimationFrame(read); };
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    on();
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);
  return id;
}

export function Nav() {
  const current = useCurrent();
  const { dark, toggle } = useTheme();
  const { lang, t, toggle: switchLang } = useLang();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    lockScroll(open);
    if (!open) return;
    panel.current?.querySelector('a')?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); button.current?.focus(); }
    };
    const wide = matchMedia('(min-width: 1024px)');
    const close = () => wide.matches && setOpen(false);
    addEventListener('keydown', key);
    wide.addEventListener('change', close);
    return () => { removeEventListener('keydown', key); wide.removeEventListener('change', close); };
  }, [open]);

  const link = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (open) { lockScroll(false); setOpen(false); }
    goTo(id);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      <nav aria-label={t.ui.mainNav} className="glass mx-auto flex max-w-[1180px] items-center justify-between rounded-full py-2 pl-6 pr-2">
        <a href="#home" onClick={link('home')} className="font-display text-[1.05rem] tracking-[0.06em] whitespace-nowrap">WAFA SGHAIRI</a>
        <ul className="hidden items-center lg:flex">
          {sections.map((n) => (
            <li key={n}>
              <a href={`#${n}`} onClick={link(n)} aria-current={current === n ? 'true' : undefined}
                className={`relative block rounded-full px-3.5 py-2 text-[.94rem] font-medium transition-colors ${current === n ? 'text-on-accent' : 'hover:text-accent'}`}>
                {current === n && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-accent" transition={{ type: 'spring', stiffness: 380, damping: 34 }} />}
                <span className="relative">{t.nav[n]}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-1">
          <button type="button" onClick={switchLang} className="icon-btn font-semibold text-[.95rem]" lang={lang === 'en' ? 'fr' : 'en'} aria-label={lang === 'en' ? 'Passer en français' : 'Switch to English'}>{lang === 'en' ? 'FR' : 'EN'}</button>
          <button type="button" onClick={toggle} aria-label={dark ? t.ui.toLight : t.ui.toDark} className="icon-btn">
            <motion.span key={String(dark)} initial={{ rotate: -60, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} className="grid">{dark ? <Sun /> : <Moon />}</motion.span>
          </button>
          <button ref={button} type="button" className="icon-btn lg:hidden" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? t.ui.closeMenu : t.ui.openMenu} onClick={() => setOpen(!open)}>
            <span className={`burger ${open ? 'is-open' : ''}`} />
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div ref={panel} id="mobile-menu" initial={{ opacity: 0, y: -12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }}
            className="glass glass-solid mt-2 rounded-[28px] p-4 lg:hidden">
            <ul>
              {sections.map((n) => (
                <li key={n}>
                  <a href={`#${n}`} onClick={link(n)} aria-current={current === n ? 'true' : undefined}
                    className={`block rounded-2xl px-4 py-2.5 font-display text-2xl ${current === n ? 'text-accent' : ''}`}>{t.nav[n]}</a>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
