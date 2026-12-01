import { useMemo, useState } from 'react';
import { useStoreState } from '../lib/store';
import { errorLogIds, groupErrors, masteredFromErrors, topErrorNotions } from '../lib/stats';
import { pickIds, poolIds, present } from '../lib/sessions';
import { startPractice } from '../lib/launch';
import { QuestionView } from '../components/QuestionView';
import { Feedback } from '../components/Feedback';
import { questionLabel } from '../components/ReviewList';
import { Empty } from '../components/ui';
import { href } from '../router';
import { formatDate } from '../lib/text';
import { itemMeta } from '../lib/bank';
import type { PracticeFilter } from '../lib/sessions';
import type { Cat } from '../lib/types';

export function ErrorLogPage() {
  const s = useStoreState();
  const ids = useMemo(() => errorLogIds(s.items), [s.items]);
  const groups = useMemo(() => groupErrors(s.items), [s.items]);
  const top = useMemo(() => topErrorNotions(s.items), [s.items]);
  const mastered = masteredFromErrors(s.items);
  const [open, setOpen] = useState<string | null>(null);

  const similar = (key: string, exclude: string[]) => {
    const [k, v] = key.split(':');
    const f: PracticeFilter = k === 'n' ? { notions: [v], cats: ['grammar', 'error', 'fill'] } : k === 't' ? { themes: [v] } : { cats: [v as Cat] };
    const pool = poolIds(f).filter((id) => !exclude.includes(id));
    const pick = pickIds(pool, 10, 'smart', s.items);
    if (pick.length) startPractice({ label: 'Questions similaires', back: '/errors', ids: pick, ordered: true, count: pick.length });
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Error Log</h1>
          <p className="page-lede">
            Chaque question ratée arrive ici. Elle en sort quand tu la réussis deux fois de suite. Refais-les avec un ordre de réponses différent, ou
            entraîne-toi sur des questions similaires de la même notion.
          </p>
        </div>
      </div>

      <div className="stats-line">
        <div>
          <div className="stat-value" style={{ color: ids.length ? 'var(--red)' : undefined }}>
            {ids.length}
          </div>
          <div className="stat-label">erreurs à retravailler</div>
        </div>
        <div>
          <div className="stat-value">{mastered}</div>
          <div className="stat-label">erreurs corrigées (2 réussites de suite)</div>
        </div>
        <div>
          <div className="stat-value">{groups.length}</div>
          <div className="stat-label">notions ou thèmes concernés</div>
        </div>
        <div>
          <button
            className="btn btn--primary btn--block"
            type="button"
            disabled={!ids.length}
            onClick={() => startPractice({ label: 'Mes erreurs', back: '/errors', ids, count: Math.min(30, ids.length), strategy: 'random' })}
          >
            Refaire mes erreurs
          </button>
        </div>
      </div>

      {top.length > 0 && (
        <section className="section">
          <h2 className="section-title">Tes trois erreurs les plus fréquentes</h2>
          <p className="section-sub">Notions où tu as accumulé le plus de mauvaises réponses depuis le début.</p>
          <div className="grid-3">
            {top.map((t, k) => (
              <div key={t.key} className="panel">
                <div className="tiny muted">{k === 0 ? '1re' : `${k + 1}e`} position</div>
                <div className="link-item-title" style={{ margin: '4px 0' }}>
                  {t.label}
                </div>
                <div className="small" style={{ color: 'var(--red)' }}>
                  {t.errors} erreur{t.errors > 1 ? 's' : ''}
                </div>
                {t.notion && (
                  <div className="row" style={{ marginTop: 10 }}>
                    <a className="btn btn--small" href={href(`/grammar/${t.notion}`)}>
                      Revoir la fiche
                    </a>
                    <button
                      className="btn btn--small btn--ghost"
                      type="button"
                      onClick={() => startPractice({ label: `Entraînement : ${t.label}`, back: '/errors', filter: { notions: [t.notion!], cats: ['grammar', 'error', 'fill'] }, count: 12, progressive: true })}
                    >
                      S'entraîner
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <h2 className="section-title">Erreurs en attente, par notion</h2>
        {!ids.length ? (
          <Empty title={mastered ? 'Plus aucune erreur en attente' : 'Aucune erreur pour le moment'}>
            <p>{mastered ? 'Toutes tes erreurs ont été corrigées deux fois de suite.' : 'Les questions que tu rates apparaîtront ici pour être retravaillées.'}</p>
          </Empty>
        ) : (
          <div className="stack" style={{ marginTop: 10 }}>
            {groups.map((g) => (
              <div key={g.key} className="panel" style={{ padding: '14px 16px' }}>
                <div className="row">
                  <strong>{g.label}</strong>
                  <span className="small muted">
                    {g.ids.length} question{g.ids.length > 1 ? 's' : ''}
                  </span>
                  <span className="spacer" />
                  <button
                    className="btn btn--small btn--primary"
                    type="button"
                    onClick={() => startPractice({ label: `Erreurs : ${g.label}`, back: '/errors', ids: g.ids, count: g.ids.length, strategy: 'random' })}
                  >
                    Refaire
                  </button>
                  <button className="btn btn--small" type="button" onClick={() => similar(g.key, g.ids)}>
                    Questions similaires
                  </button>
                  <button className="btn btn--small btn--ghost" type="button" aria-expanded={open === g.key} onClick={() => setOpen(open === g.key ? null : g.key)}>
                    {open === g.key ? 'Masquer' : 'Voir'}
                  </button>
                </div>
                {open === g.key && <ErrorItems ids={g.ids} />}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function ErrorItems({ ids }: { ids: string[] }) {
  const s = useStoreState();
  const presented = useMemo(() => ids.map((id) => present(id)).filter(Boolean), [ids]);
  return (
    <div style={{ marginTop: 10 }}>
      {presented.map((p) =>
        p ? (
          <details key={p.key} className="review">
            <summary>
              <span className="review-mark ko">{s.items[p.item.id]?.ko ?? 1}</span>
              <span className="review-q" lang="en">
                {questionLabel(p)}
              </span>
              <span className="tiny muted">
                {itemMeta(p.item.id)?.cat === 'vocab' ? 'vocabulaire' : ''} {s.items[p.item.id]?.kt ? formatDate(s.items[p.item.id].kt!) : ''}
              </span>
            </summary>
            <div className="review-body">
              <QuestionView p={p} reveal locked showMeta />
              <Feedback p={p} study interactive />
            </div>
          </details>
        ) : null,
      )}
    </div>
  );
}
