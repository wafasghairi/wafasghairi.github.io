import '@fontsource/gloock/latin-400.css';
import '@fontsource/gloock/latin-ext-400.css';
import '@fontsource-variable/hanken-grotesk';
import './index.css';
import { MotionConfig } from 'motion/react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { LangProvider } from './lang';
import { ThemeProvider } from './theme';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <LangProvider><ThemeProvider><App /></ThemeProvider></LangProvider>
    </MotionConfig>
  </StrictMode>,
);
