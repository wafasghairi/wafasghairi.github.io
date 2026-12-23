import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../theme';
import { CharacterEngine, FACE_CROP, FULL_CROP } from './engine';
import type { Pose } from './poses';

const layerUrl = (name: string) => `${import.meta.env.BASE_URL}poses/${name}.webp`;

/** Shown only where WebGL is missing. */
const SRC = layerUrl('still');

export function Character({ view, onPose }: { view: 'desk' | 'face'; onPose?: (p: Pose | null) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<CharacterEngine | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const { dark } = useTheme();

  useEffect(() => {
    if (!canvas.current) return;
    try {
      const e = new CharacterEngine(canvas.current, view === 'desk' ? FULL_CROP : FACE_CROP, layerUrl, () => setReady(true), view === 'desk', onPose);
      engine.current = e;
      if (import.meta.env.DEV) (window as unknown as Record<string, unknown>)[`__${view}`] = e;
      return () => e.dispose();
    } catch (err) {
      console.warn('Character falls back to a still image:', err);
      setFailed(true);
    }
  }, [view, onPose]);

  useEffect(() => {
    engine.current?.setGrade(dark ? [0.9, 0.82, 0.88] : [1, 1, 1]);
  }, [dark, ready]);

  if (failed) {
    return view === 'desk'
      ? <img className="character is-ready" src={SRC} alt="" />
      : <img className="character is-ready scale-[2.69] origin-[44%_22%]" src={SRC} alt="" />;
  }
  return <canvas ref={canvas} className={`character ${ready ? 'is-ready' : ''}`} aria-hidden="true" />;
}
