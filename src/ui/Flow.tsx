import { AnimatePresence, motion } from 'motion/react';
import { useId, useRef, useState, type KeyboardEvent } from 'react';
import type { Step } from '../content';

/* The project's real process, one stage at a time. Works as a tab list. */
export function Flow({ steps, label }: { steps: Step[]; label: string }) {
  const [at, setAt] = useState(0);
  const id = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const key = (e: KeyboardEvent) => {
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: steps.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const n = (to + steps.length) % steps.length;
    setAt(n);
    tabs.current[n]?.focus();
  };
  return (
    <div className="flow">
      <div role="tablist" aria-label={label} className="flow-track" onKeyDown={key} style={{ '--n': steps.length } as React.CSSProperties}>
        <motion.span aria-hidden="true" className="flow-line" initial={false} animate={{ scaleX: at / (steps.length - 1) }} transition={{ type: 'spring', stiffness: 160, damping: 26 }} />
        {steps.map((s, i) => (
          <button key={s.name} ref={(el) => { tabs.current[i] = el; }} role="tab" type="button" id={`${id}t${i}`} aria-selected={i === at} aria-controls={`${id}p`} tabIndex={i === at ? 0 : -1}
            onClick={() => setAt(i)} className={`flow-step ${i <= at ? 'is-past' : ''}`}>
            <span className="flow-dot" />
            <span className="block text-[.95rem] text-muted">{s.name}</span>
            <span className="flow-figure">{s.figure}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}p`} aria-labelledby={`${id}t${at}`} className="flow-detail">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p key={at} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.18 }}>{steps[at].detail}</motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
