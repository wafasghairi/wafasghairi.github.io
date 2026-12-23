import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Character } from '../character/Character';
import { useLang } from '../lang';
import { goTo } from '../scroll';

/* After the hero, she stays in the corner as the back-to-top button. */
export function Companion() {
  const { t } = useLang();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const read = () => setShow(scrollY > innerHeight * 1.15);
    addEventListener('scroll', read, { passive: true });
    read();
    return () => removeEventListener('scroll', read);
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.button type="button" aria-label={t.ui.top} title={t.ui.top} onClick={() => goTo('home')} className="companion"
          initial={{ opacity: 0, scale: 0.6, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.6, y: 20 }}
          whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.95 }} transition={{ type: 'spring', stiffness: 300, damping: 24 }}>
          <Character view="face" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
