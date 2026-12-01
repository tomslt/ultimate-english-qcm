import { Fragment } from 'react';
import type { Passage } from '../lib/types';
import { ITEM_BY_ID } from '../lib/bank';
import { SET_BY_ID } from '../data/themes';

export interface GapInfo {
  label: string;
  state: 'current' | 'pending' | 'filled';
  text?: string;
  /** juste / faux (si la correction est visible) */
  ok?: boolean;
}

/** Texte support. Les trous qui ne font pas partie de la série sont affichés complétés. */
export function PassageView({ passage, gaps = {} }: { passage: Passage; gaps?: Record<number, GapInfo> }) {
  const set = SET_BY_ID[passage.theme];
  return (
    <div className="passage-box" tabIndex={0} aria-label={`Texte : ${passage.title}`}>
      <div className="row" style={{ marginBottom: 6, gap: 6 }}>
        {set && <span className="tag">{set.title}</span>}
        <span className="tag tag--train" title="Texte rédigé pour l'entraînement à partir des thèmes du cours">
          Texte d'entraînement
        </span>
      </div>
      <h3 className="passage-title" lang="en">
        {passage.title}
      </h3>
      {passage.intro && <p className="tiny muted" style={{ marginBottom: 10 }}>{passage.intro}</p>}
      <div className="passage" lang="en">
        {passage.paragraphs.map((par, i) => (
          <p key={i}>{renderParagraph(par, passage, gaps)}</p>
        ))}
      </div>
    </div>
  );
}

function renderParagraph(par: string, passage: Passage, gaps: Record<number, GapInfo>) {
  return par.split(/(\[\[\d+\]\])/g).map((chunk, i) => {
    const m = /^\[\[(\d+)\]\]$/.exec(chunk);
    if (!m) return <Fragment key={i}>{chunk}</Fragment>;
    const k = Number(m[1]);
    const info = gaps[k];
    if (!info) {
      const item = ITEM_BY_ID.get(passage.itemIds[k]);
      const text = item && item.kind === 'mcq' ? item.options[0] : '…';
      return <Fragment key={i}>{text}</Fragment>;
    }
    if (info.state === 'filled') {
      const cls = `gap is-filled${info.ok === true ? ' ok' : info.ok === false ? ' ko' : ''}`;
      return (
        <span key={i} className={cls}>
          {info.text}
        </span>
      );
    }
    return (
      <span key={i} className={`gap${info.state === 'current' ? ' is-current' : ''}`} aria-label={`trou ${info.label}`}>
        ({info.label})
      </span>
    );
  });
}
