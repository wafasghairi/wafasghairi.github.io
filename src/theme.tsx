import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

const Ctx = createContext({ dark: false, toggle: () => {} });
export const useTheme = () => useContext(Ctx);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#3a2230' : '#f0cfd3');
  }, [dark]);
  const toggle = useCallback(() => setDark((d) => {
    try { localStorage.setItem('theme', d ? 'light' : 'dark'); } catch { /* private mode */ }
    return !d;
  }), []);
  return <Ctx.Provider value={{ dark, toggle }}>{children}</Ctx.Provider>;
}
