import { useMemo } from 'react';
import { FAMILIES, THEMES, THEME_BY_ID } from '../data/themes';
import { VOCAB } from '../data/vocab';
import { METHODS } from '../data/guide';
import { PASSAGES, STATIC_ITEMS } from '../lib/bank';
import { useStoreState } from '../lib/store';
import { mastery, MASTERY_LABEL, overview, themeTotal } from '../lib/stats';
import { startPassage, startPractice } from '../lib/launch';
import { MasteryDots } from '../components/MasteryGrid';
import { Rich } from '../components/Rich';
import { Empty } from '../components/ui';
import { href, useRoute } from '../router';
import type { SectionKind } from '../lib/types';

export function TopicsPage() {
  const route = useRoute();
  const id = route.path[1];
  if (id) return <TopicSheet id={id} />;
  return <TopicList />;
}

function TopicList() {
  const s = useStoreState();
  const ov = useMemo(() => overview(s.items), [s.items]);
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title fr">Thèmes du cours</h1>
          <p className="page-lede">
            Une fiche courte par thème, tirée de tes supports : l'idée principale, les causes, les conséquences, les solutions et les mots-clés. Objectif :
            reconnaître vite le sujet d'un texte et répondre aux questions de compréhension.
          </p>
        </div>
      </div>
      {FAMILIES.filter((f) => THEMES.some((t) => t.family === f)).map((f) => (
        <section key={f} className="section" style={{ marginTop: 24 }}>
          <h2 className="section-title">{f}</h2>
          <div className="link-list" style={{ marginTop: 10 }}>
            {THEMES.filter((t) => t.family === f).map((t) => {
              const m = mastery(ov.byTheme[t.id], themeTotal(t.id));
              return (
                <a key={t.id} className="link-item" href={href(`/topics/${t.id}`)}>
                  <span className="link-item-title">{t.title}</span>
                  <span className="link-item-desc">
                    {t.fr}. {t.chapter}
                  </span>
                  <span className="link-item-side">
                    <MasteryDots m={m} />
                    <br />
                    {themeTotal(t.id)} questions
                  </span>
                </a>
              );
            })}
          </div>
        </section>
      ))}
      <section className="section">
        <h2 className="section-title">Méthodes d'expression</h2>
        <p className="section-sub">Commenter un graphique, analyser un flyer, rédiger, animer un débat, analyser une couverture.</p>
        <a className="btn" href={href('/methods')}>
          Voir les méthodes
        </a>
      </section>
    </div>
  );
}

const SYM: Record<SectionKind, string> = { plus: '+', minus: '−', cause: '?', consequence: '→', solution: '✓', info: 'i' };

function TopicSheet({ id }: { id: string }) {
  const t = THEME_BY_ID[id];
  const s = useStoreState();
  const ov = useMemo(() => overview(s.items), [s.items]);
  if (!t) {
    return (
      <div className="page page--narrow">
        <Empty title="Thème introuvable">
          <a className="btn" href={href('/topics')}>
            Tous les thèmes
          </a>
        </Empty>
      </div>
    );
  }
  const m = mastery(ov.byTheme[id], themeTotal(id));
  const words = VOCAB.filter((v) => v.theme === id);
  const reading = PASSAGES.find((p) => p.kind === 'reading' && p.theme === id);
  const cloze = PASSAGES.find((p) => p.kind === 'cloze' && p.theme === id);
  const quizCount = STATIC_ITEMS.filter((i) => i.theme === id && (i.cat === 'theme' || i.cat === 'vocab' || i.cat === 'synonym')).length;

  return (
    <div className="page">
      <a className="crumb" href={href('/topics')}>
        ← Thèmes du cours
      </a>
      <div className="page-head">
        <div>
          <h1 className="page-title">{t.title}</h1>
          <p className="page-lede">
            {t.fr}. Source : {t.chapter}.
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
        <div className="stack" style={{ gap: 16 }}>
          <div className="panel prose">
            <p>
              <strong>Définition.</strong> <Rich text={t.definition} />
            </p>
            <p>
              <strong>Idée principale.</strong> <Rich text={t.idea} />
            </p>
          </div>
          <div className="kv-sections">
            {t.sections.map((sec) => (
              <div key={sec.title} className="panel">
                <div className="kv-title">
                  <span className={`sym ${sec.kind === 'plus' ? 'plus' : sec.kind === 'minus' ? 'minus' : ''}`} aria-hidden="true">
                    {SYM[sec.kind]}
                  </span>
                  <span lang="en">{sec.title}</span>
                </div>
                <ul className="kv-list" lang="en">
                  {sec.items.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {t.figures && (
            <div className="figures">
              <strong>Chiffres du cours</strong> (tels qu'ils figurent dans le document étudié, non actualisés)
              <ul className="fb-list" style={{ marginTop: 6 }}>
                {t.figures.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          )}
          {t.keyPhrases && (
            <div className="panel">
              <h2 className="section-title" style={{ marginBottom: 8 }}>
                Phrases utiles des supports
              </h2>
              <ul className="examples">
                {t.keyPhrases.map((k) => (
                  <li key={k}>
                    <span className="en" lang="en">
                      {k}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="stack" style={{ gap: 16 }}>
          <div className="panel">
            <h2 className="section-title" style={{ marginBottom: 10 }}>
              À retenir pour le QCM
            </h2>
            <ul className="traps">
              {t.remember.map((r) => (
                <li key={r}>
                  <Rich text={r} />
                </li>
              ))}
            </ul>
            <p className="source-note" style={{ marginTop: 14 }}>
              {t.supportNote}
            </p>
          </div>
          <div className="panel stack">
            <h2 className="section-title">S'entraîner sur ce thème</h2>
            <button
              className="btn btn--primary"
              type="button"
              onClick={() => startPractice({ label: `Mini-quiz : ${t.title}`, back: `/topics/${id}`, filter: { cats: ['theme', 'vocab', 'synonym'], themes: [id], vocabModes: [] }, count: 12, progressive: true })}
            >
              Mini-quiz du thème ({quizCount} questions)
            </button>
            <button
              className="btn"
              type="button"
              onClick={() => startPractice({ label: `Vocabulaire : ${t.title}`, back: `/topics/${id}`, filter: { cats: ['vocab'], themes: [id], vocabModes: ['ef', 'fe', 'df'] }, count: 15 })}
            >
              Vocabulaire du thème ({words.length} mots)
            </button>
            {reading && (
              <button className="btn" type="button" onClick={() => startPassage(reading.id, reading.title, `/topics/${id}`)}>
                Texte de compréhension
              </button>
            )}
            {cloze && (
              <button className="btn" type="button" onClick={() => startPassage(cloze.id, cloze.title, `/topics/${id}`)}>
                Paragraphe à trous
              </button>
            )}
            <a className="btn btn--ghost" href={href(`/vocabulary/cards/${id}`)}>
              Cartes mémoire
            </a>
          </div>
          <div className="panel">
            <h2 className="section-title" style={{ marginBottom: 8 }}>
              Mots-clés
            </h2>
            <div className="wordlist">
              {words.slice(0, 14).map((v) => (
                <div key={v.id} className="word">
                  <span className="en" lang="en">
                    {v.en}
                  </span>
                  <span>{v.fr}</span>
                </div>
              ))}
            </div>
            {words.length > 14 && (
              <a className="small" href={href(`/vocabulary/list/${id}`)} style={{ display: 'inline-block', marginTop: 10 }}>
                Voir les {words.length} mots
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function MethodsPage() {
  return (
    <div className="page">
      <a className="crumb" href={href('/topics')}>
        ← Thèmes du cours
      </a>
      <div className="page-head">
        <div>
          <h1 className="page-title fr">Méthodes d'expression</h1>
          <p className="page-lede">Les méthodes et les phrases toutes faites de tes fiches. Utiles aussi pour reconnaître le vocabulaire dans un QCM.</p>
        </div>
        <button
          className="btn btn--primary"
          type="button"
          onClick={() => startPractice({ label: 'Méthodes : graphiques et flyers', back: '/methods', filter: { cats: ['theme', 'vocab'], themes: ['methods'], vocabModes: ['ef', 'fe'] }, count: 12 })}
        >
          Quiz sur les méthodes
        </button>
      </div>
      <div className="stack" style={{ gap: 16 }}>
        {METHODS.map((m) => (
          <section key={m.id} className="panel">
            <div className="row" style={{ alignItems: 'baseline' }}>
              <h2 className="section-title">{m.fr}</h2>
              <span className="muted en" lang="en">
                {m.title}
              </span>
            </div>
            <p className="section-sub">{m.intro}</p>
            <div className="grid-2">
              <div>
                <div className="fb-label">Étapes</div>
                <ol className="fb-list" style={{ paddingLeft: 20 }}>
                  {m.steps.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ol>
                {m.avoid && (
                  <>
                    <div className="fb-label" style={{ marginTop: 12 }}>
                      À éviter
                    </div>
                    <ul className="traps">
                      {m.avoid.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
              <div>
                <div className="fb-label">Phrases utiles</div>
                <ul className="examples">
                  {m.phrases.map((x) => (
                    <li key={x}>
                      <span className="en" lang="en">
                        {x}
                      </span>
                    </li>
                  ))}
                </ul>
                {m.vocab && (
                  <p className="small muted" style={{ marginTop: 10 }}>
                    Vocabulaire : {m.vocab.join(' ; ')}
                  </p>
                )}
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
