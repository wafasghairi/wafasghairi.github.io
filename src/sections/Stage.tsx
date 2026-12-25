import { useState } from 'react';
import { Character } from '../character/Character';
import type { Pose } from '../character/poses';
import { useLang } from '../lang';
import { goTo } from '../scroll';

const BOOKS = [
  { to: 'sonede', x: -352, w: 494, h: 108, c: 'var(--book-1)', t: '#f9e4e4' },
  { to: 'qualifications', x: -390, w: 530, h: 106, c: 'var(--book-2)', t: '#4a2536' },
  { to: 'ricordi', x: -340, w: 488, h: 106, c: 'var(--book-3)', t: '#fbecea' },
  { to: 'sos', x: -376, w: 528, h: 108, c: 'var(--book-4)', t: '#4a2536' },
  { to: 'cyberquest', x: -400, w: 552, h: 112, c: 'var(--book-1)', t: '#f9e4e4' },
];

/* One book per field of the degree. Each opens a project in that field, or the degree itself when there is none. */
function Books() {
  const { t } = useLang();
  let y = 938;
  return (
    <svg className="stage-layer books" viewBox="0 0 1560 1560">
      <defs>
        <linearGradient id="spine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".22" /><stop offset=".18" stopColor="#fff" stopOpacity=".04" /><stop offset="1" stopColor="#200a14" stopOpacity=".22" />
        </linearGradient>
        <linearGradient id="turn" x1="0" x2="1"><stop offset=".8" stopColor="#200a14" stopOpacity="0" /><stop offset="1" stopColor="#200a14" stopOpacity=".2" /></linearGradient>
      </defs>
      {BOOKS.map((b, i) => {
        const top = y;
        y += b.h + 1;
        return (
          <a key={i} className="book" aria-label={t.books[i].join(' ')} href={`#${b.to}`} onClick={(e) => { e.preventDefault(); goTo(b.to); }}>
            {[b.c, 'url(#spine)', 'url(#turn)'].map((f) => <rect key={f} x={b.x} y={top} width={b.w} height={b.h} rx="11" fill={f} />)}
            <text textAnchor="end" fontSize={t.books[i][0].length > 12 ? 35 : 39} fontWeight="700" fill={b.t} fontFamily="Hanken Grotesk Variable">
              {t.books[i].map((line, k) => <tspan key={line} x={b.x + b.w - 20} y={top + b.h / 2 - 7 + k * 41}>{line}</tspan>)}
            </text>
          </a>
        );
      })}
    </svg>
  );
}

export function Stage() {
  const { t } = useLang();
  const [pose, setPose] = useState<Pose | null>(null);
  return (
    <div className="stage">
      <svg className="stage-layer" viewBox="0 0 1560 1560" aria-hidden="true">
        <defs><filter id="soft" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="16" /></filter></defs>
        <g filter="url(#soft)" fill="#3a1424">
          <ellipse cx="960" cy="1496" rx="480" ry="22" opacity=".5" /><ellipse cx="290" cy="1534" rx="140" ry="16" opacity={pose === 'sip' ? 0 : 0.42} style={{ transition: 'opacity .3s' }} /><ellipse cx="-90" cy="1486" rx="260" ry="20" opacity=".45" />
        </g>
      </svg>
      <div role="img" aria-label={t.portrait}><Character view="desk" onPose={setPose} /></div>
      <span className={`hello ${pose === 'wave' ? 'is-on' : ''}`} aria-hidden="true">{t.hello}</span>
      <Books />
    </div>
  );
}
