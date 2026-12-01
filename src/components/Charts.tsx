import { useState } from 'react';
import type { SessionRecord } from '../lib/store';
import { formatDate, pct } from '../lib/text';

/**
 * Évolution des scores (une seule série) : ligne 2 px, points de 8 px cerclés,
 * grille horizontale discrète, info-bulle au survol et au clavier, tableau accessible.
 */
export function ScoreChart({ sessions, height = 220 }: { sessions: SessionRecord[]; height?: number }) {
  const data = sessions.slice(-24).map((s) => ({ ts: s.ts, v: pct(s.correct, s.total), label: s.label, n: s.total, mode: s.mode }));
  const [hover, setHover] = useState<number | null>(null);
  if (data.length < 2) {
    return <p className="small muted">Le graphique apparaîtra après deux séries terminées.</p>;
  }
  const W = 640;
  const H = height;
  const padL = 36;
  const padR = 14;
  const padT = 14;
  const padB = 28;
  const iw = W - padL - padR;
  const ih = H - padT - padB;
  const x = (i: number) => padL + (data.length === 1 ? iw / 2 : (i / (data.length - 1)) * iw);
  const y = (v: number) => padT + ih - (v / 100) * ih;
  const path = data.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(d.v).toFixed(1)}`).join(' ');
  const area = `${path} L${x(data.length - 1).toFixed(1)},${y(0)} L${x(0).toFixed(1)},${y(0)} Z`;
  const last = data[data.length - 1];
  const h = hover !== null ? data[hover] : null;

  return (
    <div className="chart">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Évolution des scores sur ${data.length} séries, dernier score ${last.v} %`}
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
          const px = ((e.clientX - r.left) / r.width) * W;
          const i = Math.round(((px - padL) / iw) * (data.length - 1));
          setHover(Math.max(0, Math.min(data.length - 1, i)));
        }}
      >
        {[0, 25, 50, 75, 100].map((t) => (
          <g key={t}>
            <line x1={padL} x2={W - padR} y1={y(t)} y2={y(t)} stroke="#e4e8ef" strokeWidth={1} />
            <text x={padL - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#7c8696" style={{ fontVariantNumeric: 'tabular-nums' }}>
              {t}
            </text>
          </g>
        ))}
        <path d={area} fill="#12294f" opacity={0.08} />
        <path d={path} fill="none" stroke="#12294f" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={padT} y2={padT + ih} stroke="#9aa7bd" strokeWidth={1} />}
        {data.map((d, i) => (
          <circle
            key={i}
            cx={x(i)}
            cy={y(d.v)}
            r={hover === i ? 5.5 : 4}
            fill={d.mode === 'exam' ? '#d7263d' : '#12294f'}
            stroke="#fff"
            strokeWidth={2}
            tabIndex={0}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
            aria-label={`${formatDate(d.ts)}, ${d.label} : ${d.v} %`}
          />
        ))}
        <text x={x(data.length - 1)} y={y(last.v) - 10} textAnchor="end" fontSize="12" fontWeight="650" fill="#12294f">
          {last.v} %
        </text>
        <text x={padL} y={H - 6} fontSize="11" fill="#7c8696">
          {formatDate(data[0].ts)}
        </text>
        <text x={W - padR} y={H - 6} fontSize="11" fill="#7c8696" textAnchor="end">
          {formatDate(last.ts)}
        </text>
      </svg>
      {h && hover !== null && (
        <div className="chart-tip" style={{ left: `${(x(hover) / W) * 100}%`, top: `${(y(h.v) / H) * 100}%` }}>
          <strong>{h.v} %</strong> {h.label}
          <br />
          {formatDate(h.ts)}, {h.n} questions
        </div>
      )}
      <div className="row tiny muted" style={{ marginTop: 6, gap: 14 }}>
        <span className="row" style={{ gap: 6 }}>
          <svg width="10" height="10" aria-hidden="true">
            <circle cx="5" cy="5" r="4" fill="#12294f" />
          </svg>
          entraînement
        </span>
        <span className="row" style={{ gap: 6 }}>
          <svg width="10" height="10" aria-hidden="true">
            <circle cx="5" cy="5" r="4" fill="#d7263d" />
          </svg>
          examen blanc
        </span>
      </div>
      <table className="sr-only">
        <caption>Scores des dernières séries</caption>
        <tbody>
          {data.map((d, i) => (
            <tr key={i}>
              <td>{formatDate(d.ts)}</td>
              <td>{d.label}</td>
              <td>{d.v} %</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
