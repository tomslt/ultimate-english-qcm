import { useMemo } from 'react';
import { NOTIONS, NOTION_BY_ID, NOTION_GROUPS } from '../data/notions';
import { useStoreState } from '../lib/store';
import { mastery, MASTERY_LABEL, notionTotal, overview } from '../lib/stats';
import { STATIC_ITEMS } from '../lib/bank';
import { startPractice } from '../lib/launch';
import { MasteryDots, MasteryLegend } from '../components/MasteryGrid';
import { SeriesLauncher } from '../components/SeriesLauncher';
import { Rich } from '../components/Rich';
import { Empty } from '../components/ui';
import { href, useRoute } from '../router';

export function GrammarPage() {
  const route = useRoute();
  const id = route.path[1];
  if (id) return <NotionPage id={id} />;
  return <GrammarList />;
}

function GrammarList() {
  const s = useStoreState();
  const ov = useMemo(() => overview(s.items), [s.items]);
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Grammar Training</h1>
          <p className="page-lede">
            Les 25 notions de tes supports. Chaque fiche tient en une explication courte, une structure, des exemples et les pièges des QCM. Choisis une notion
            pour t'entraîner uniquement dessus, ou mélange-les toutes.
          </p>
        </div>
      </div>

      <SeriesLauncher label="Grammaire : toutes les notions" back="/grammar" filter={{ cats: ['grammar'] }} allowEndMode startLabel="Série toutes notions" />

      {NOTION_GROUPS.map((g) => (
        <section key={g} className="section">
          <h2 className="section-title">{g}</h2>
          <div className="link-list" style={{ marginTop: 10 }}>
            {NOTIONS.filter((n) => n.group === g).map((n) => {
              const m = mastery(ov.byNotion[n.id], notionTotal(n.id));
              return (
                <a key={n.id} className="link-item" href={href(`/grammar/${n.id}`)}>
                  <span className="link-item-title">{n.title}</span>
                  <span className="link-item-desc">
                    <Rich text={n.summary} />
                  </span>
                  <span className="link-item-side">
                    <MasteryDots m={m} />
                    <br />
                    {notionTotal(n.id)} questions
                  </span>
                </a>
              );
            })}
          </div>
        </section>
      ))}
      <MasteryLegend />
    </div>
  );
}

function NotionPage({ id }: { id: string }) {
  const n = NOTION_BY_ID[id];
  const s = useStoreState();
  const ov = useMemo(() => overview(s.items), [s.items]);
  const counts = useMemo(() => {
    const items = STATIC_ITEMS.filter((i) => i.notion === id);
    return {
      mcq: items.filter((i) => i.cat === 'grammar').length,
      error: items.filter((i) => i.kind === 'error').length,
      typed: items.filter((i) => i.kind === 'typed').length,
      cloze: items.filter((i) => i.cat === 'fill' && i.kind === 'mcq').length,
      hard: items.filter((i) => i.cat === 'grammar' && i.lvl >= 3).length,
    };
  }, [id]);
  if (!n) {
    return (
      <div className="page page--narrow">
        <Empty title="Notion introuvable">
          <a className="btn" href={href('/grammar')}>
            Toutes les notions
          </a>
        </Empty>
      </div>
    );
  }
  const m = mastery(ov.byNotion[id], notionTotal(id));
  const idx = NOTIONS.findIndex((x) => x.id === id);
  const prev = NOTIONS[idx - 1];
  const nextN = NOTIONS[idx + 1];

  return (
    <div className="page">
      <a className="crumb" href={href('/grammar')}>
        ← Grammar Training
      </a>
      <div className="page-head">
        <div>
          <h1 className="page-title">{n.title}</h1>
          <p className="page-lede">
            {n.fr}. <Rich text={n.summary} />
          </p>
        </div>
        <div className="stack" style={{ alignItems: 'flex-end', gap: 4 }}>
          <MasteryDots m={m} />
          <span className="small muted">
            {MASTERY_LABEL[m.level]}
            {m.seen ? `, ${m.score} % réussi` : ''}
          </span>
        </div>
      </div>

      <div className="lesson">
        <div className="panel stack" style={{ gap: 20 }}>
          <div className="prose">
            {n.explain.map((p, i) => (
              <p key={i}>
                <Rich text={p} />
              </p>
            ))}
          </div>
          <div>
            <h2 className="section-title" style={{ marginBottom: 8 }}>
              Structure
            </h2>
            <ul className="formula">
              {n.structure.map((x) => (
                <li key={x}>
                  <Rich text={x} />
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="section-title" style={{ marginBottom: 8 }}>
              Exemples
            </h2>
            <ul className="examples">
              {n.examples.map((e) => (
                <li key={e.en}>
                  <span className="en" lang="en">
                    {e.en}
                  </span>
                  {e.fr && <span className="fr">{e.fr}</span>}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="stack" style={{ gap: 16 }}>
          <div className="panel">
            <h2 className="section-title" style={{ marginBottom: 10 }}>
              Pièges fréquents
            </h2>
            <ul className="traps">
              {n.traps.map((t) => (
                <li key={t}>
                  <Rich text={t} />
                </li>
              ))}
            </ul>
            {n.tip && (
              <p className="tip" style={{ marginTop: 14 }}>
                <Rich text={n.tip} />
              </p>
            )}
            <p className="source-note" style={{ marginTop: 14 }}>
              Dans tes supports : {n.fromSupport}
            </p>
          </div>

          <div className="panel stack">
            <h2 className="section-title">S'entraîner sur cette notion</h2>
            <p className="small muted">
              {counts.mcq} QCM, dont {counts.hard} difficiles
              {counts.error ? `, ${counts.error} find the error` : ''}
              {counts.typed ? `, ${counts.typed} à écrire` : ''}
              {counts.cloze ? `, ${counts.cloze} trous dans des paragraphes` : ''}.
            </p>
            <button
              className="btn btn--primary"
              type="button"
              onClick={() => startPractice({ label: `${n.title} : progressif`, back: `/grammar/${id}`, filter: { notions: [id], cats: ['grammar'] }, count: 30, progressive: true })}
            >
              Exercices progressifs
            </button>
            <button
              className="btn"
              type="button"
              disabled={!counts.hard}
              onClick={() => startPractice({ label: `${n.title} : niveaux 3-4`, back: `/grammar/${id}`, filter: { notions: [id], cats: ['grammar'], levels: [3, 4] }, count: 15 })}
            >
              Exercices difficiles
            </button>
            <button
              className="btn"
              type="button"
              onClick={() =>
                startPractice({
                  label: `${n.title} : tous formats`,
                  back: `/grammar/${id}`,
                  filter: { notions: [id], cats: ['grammar', 'error', 'fill'], includePassages: false },
                  count: 40,
                  progressive: true,
                })
              }
            >
              Tous les formats (QCM, find the error, saisie)
            </button>
          </div>
        </div>
      </div>

      <div className="row section">
        {prev && (
          <a className="btn btn--ghost" href={href(`/grammar/${prev.id}`)}>
            ← {prev.title}
          </a>
        )}
        <span className="spacer" />
        {nextN && (
          <a className="btn btn--ghost" href={href(`/grammar/${nextN.id}`)}>
            {nextN.title} →
          </a>
        )}
      </div>
    </div>
  );
}
