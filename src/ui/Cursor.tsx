import { motion, useMotionValue, useSpring } from 'motion/react';
import { useEffect, useState } from 'react';

/* A soft ring that trails the real cursor and opens up over anything clickable. */
export function Cursor() {
  const [on, setOn] = useState(false);
  const [hot, setHot] = useState(false);
  const x = useMotionValue(-100), y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 420, damping: 34, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 420, damping: 34, mass: 0.6 });
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setOn(true);
      setHot(!!(e.target as Element | null)?.closest?.('a,button,summary'));
    };
    const leave = () => setOn(false);
    addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    return () => { removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', leave); };
  }, [x, y]);
  return (
    <motion.div aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[60]" style={{ x: sx, y: sy }}>
      <motion.div className="-ml-4 -mt-4 size-8 rounded-full border border-accent" initial={false}
        animate={{ opacity: on ? (hot ? 0.9 : 0.4) : 0, scale: hot ? 1.5 : 1 }} transition={{ duration: 0.2 }} />
    </motion.div>
  );
}
