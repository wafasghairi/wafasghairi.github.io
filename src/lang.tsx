import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { content, type Content, type Lang } from './content';
import { ScrollTrigger } from './scroll';

const Ctx = createContext<{ lang: Lang; t: Content; toggle: () => void }>({ lang: 'en', t: content.en, toggle: () => {} });
export const useLang = () => useContext(Ctx);

/* index.html picks the first language (link, saved choice, then browser) before anything is drawn. */
export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => (document.documentElement.lang === 'fr' ? 'fr' : 'en'));
  const t = content[lang];
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.title;
    document.querySelector('meta[name=description]')?.setAttribute('content', t.description);
    ScrollTrigger.refresh();
  }, [lang, t]);
  const toggle = () => {
    const next = lang === 'en' ? 'fr' : 'en';
    try { localStorage.setItem('lang', next); } catch { /* private mode */ }
    const url = new URL(location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', next);
      history.replaceState(null, '', url);
    }
    setLang(next);
  };
  return <Ctx.Provider value={{ lang, t, toggle }}>{children}</Ctx.Provider>;
}
