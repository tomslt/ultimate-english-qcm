import { useMemo } from 'react';
import { togglePlan, useStoreState } from '../lib/store';
import { accuracy, CAT_LABEL, CAT_ORDER, errorLogIds, overview, readiness, strengthsAndWeaknesses } from '../lib/stats';
import { recommend, type Reco } from '../lib/recommend';
import { startPractice } from '../lib/launch';
import { ScoreChart } from '../components/Charts';
import { MasteryLegend, NotionGrid, ThemeGrid } from '../components/MasteryGrid';
import { BarRow } from './Session';
import { PLAN } from '../data/guide';
import { href, navigate } from '../router';
import { formatDate, pct } from '../lib/text';
import { BANK_COUNTS, TOTAL_STATIC } from '../lib/bank';

function runReco(r: Reco) {
  if (r.preset) startPractice(r.preset);
  else if (r.to) {
    if (r.to === '/#plan') document.getElementById('plan')?.scrollIntoView({ behavior: 'smooth' });
    else navigate(r.to);
  }
}

export function Dashboard() {
  const s = useStoreState();
  const ov = useMemo(() => overview(s.items), [s.items]);
  const recos = useMemo(() => recommend(s), [s]);
  const errors = useMemo(() => errorLogIds(s.items), [s.items]);
  const { strengths, weaknesses } = useMemo(() => strengthsAndWeaknesses(ov), [ov]);
  const ready = readiness(ov);
  const recent = s.sessions.slice(-6).reverse();
  const started = ov.total.answers > 0;
  const [first, ...others] = recos;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title fr">Tableau de bord</h1>
          <p className="page-lede">
            Révision du QCM d'anglais : {TOTAL_STATIC} questions rédigées à partir de tes cours et {BANK_COUNTS.vocabGenerated} questions de vocabulaire.
          </p>
        </div>
      </div>

      <section className="next" aria-label="À travailler maintenant">
        <div className="stack">
          <p className="small">À travailler maintenant</p>
          <h2>{first.title}</h2>
          <p>{first.why}</p>
          <div className="row" style={{ marginTop: 6 }}>
            <button className="btn btn--primary" type="button" onClick={() => runReco(first)}>
              {first.preset ? 'Commencer' : 'Y aller'}
            </button>
            <a className="btn" href={href('/qcm')}>
              Série libre
            </a>
          </div>
        </div>
        {others.length > 0 && (
          <div className="next-alt">
            <p className="small">Ensuite</p>
            {others.map((r) => (
              <button key={r.title} type="button" onClick={() => runReco(r)}>
                <span>
                  <strong>{r.title}</strong>
                  <br />
                  <span style={{ color: '#c9d4e8' }}>{r.why}</span>
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      <div className="section stats-line" role="list">
        <div role="listitem">
          <div className="stat-value">{ov.total.answers}</div>
          <div className="stat-label">réponses données ({ov.total.seen} questions différentes)</div>
        </div>
        <div role="listitem">
          <div className="stat-value">{started ? `${accuracy(ov.total)} %` : '–'}</div>
          <div className="stat-label">de bonnes réponses</div>
        </div>
        <div role="listitem">
          <div className="stat-value">{ready} %</div>
          <div className="stat-label">niveau de préparation</div>
        </div>
        <div role="listitem">
          <a href={href('/errors')} style={{ textDecoration: 'none' }}>
            <div className="stat-value" style={{ color: errors.length ? 'var(--red)' : undefined }}>
              {errors.length}
            </div>
            <div className="stat-label">erreurs à retravailler</div>
          </a>
        </div>
      </div>
      <p className="tiny muted" style={{ marginTop: 8 }}>
        Niveau de préparation : moyenne, sur les 25 notions et les 15 thèmes, de la part des questions réussies à leur dernière tentative. Il ne monte qu'en
        réussissant des questions, pas en en faisant beaucoup.
      </p>

      <div className="grid-2 section">
        <div className="panel">
          <h2 className="section-title">Évolution de tes scores</h2>
          <p className="section-sub">Score de chaque série terminée, en %.</p>
          <ScoreChart sessions={s.sessions} />
        </div>
        <div className="panel">
          <h2 className="section-title">Réussite par type d'exercice</h2>
          <p className="section-sub">Sur toutes tes réponses.</p>
          {started ? (
            <div className="bars">
              {CAT_ORDER.filter((c) => ov.byCat[c].answers > 0).map((c) => (
                <BarRow key={c} label={CAT_LABEL[c]} ok={ov.byCat[c].ok} total={ov.byCat[c].answers} />
              ))}
            </div>
          ) : (
            <p className="small muted">Réponds à quelques questions pour voir apparaître tes résultats.</p>
          )}
        </div>
      </div>

      <div className="grid-2 section">
        <div className="panel">
          <h2 className="section-title">Points forts</h2>
          {strengths.length ? (
            <ul className="fb-list" style={{ marginTop: 10 }}>
              {strengths.map((r) => (
                <li key={r.id}>
                  <a href={href(r.kind === 'notion' ? `/grammar/${r.id}` : `/topics/${r.id}`)}>{r.label}</a> <span className="muted small">{r.accuracy} %</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="small muted" style={{ marginTop: 8 }}>
              Ils apparaîtront dès 4 réponses sur une notion ou un thème réussies à 75 % ou plus.
            </p>
          )}
        </div>
        <div className="panel">
          <h2 className="section-title">Difficultés</h2>
          {weaknesses.length ? (
            <ul className="fb-list" style={{ marginTop: 10 }}>
              {weaknesses.map((r) => (
                <li key={r.id}>
                  <a href={href(r.kind === 'notion' ? `/grammar/${r.id}` : `/topics/${r.id}`)}>{r.label}</a>{' '}
                  <span className="small" style={{ color: 'var(--red)' }}>
                    {r.accuracy} %
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="small muted" style={{ marginTop: 8 }}>
              Aucune notion sous 70 % pour l'instant.
            </p>
          )}
        </div>
      </div>

      <div className="grid-2 section">
        <div className="panel">
          <h2 className="section-title">Grille de maîtrise : grammaire</h2>
          <NotionGrid ov={ov} compact />
          <MasteryLegend />
        </div>
        <div className="panel">
          <h2 className="section-title">Grille de maîtrise : thèmes du cours</h2>
          <ThemeGrid ov={ov} />
        </div>
      </div>

      <section className="section" id="plan">
        <h2 className="section-title">Plan de révision sur deux jours</h2>
        <p className="section-sub">Proposé dans ton MASTER. Coche chaque bloc quand il est fait.</p>
        <div className="plan">
          {[1, 2].map((day) => (
            <div key={day} className="panel">
              <div className="plan-day-title">Jour {day}</div>
              {PLAN.filter((b) => b.day === day).map((b, k) => (
                <div key={b.id} className="plan-block">
                  <button
                    type="button"
                    className="plan-check"
                    aria-pressed={!!s.plan[b.id]}
                    aria-label={`${b.title} : ${s.plan[b.id] ? 'fait' : 'à faire'}`}
                    onClick={() => togglePlan(b.id)}
                  />
                  <div>
                    <div className={`plan-name${s.plan[b.id] ? ' done' : ''}`}>
                      Bloc {k + 1}. {b.title}
                    </div>
                    <div className="plan-meta">
                      {b.duration} : {b.items.join(', ')}
                    </div>
                  </div>
                  <div className="plan-actions">
                    {b.actions.map((a) =>
                      a.practice ? (
                        <button
                          key={a.label}
                          className="btn btn--small"
                          type="button"
                          onClick={() => startPractice({ label: `${b.title}`, back: '/', filter: a.practice, count: a.practice!.count, progressive: true })}
                        >
                          {a.label}
                        </button>
                      ) : (
                        <a key={a.label} className="btn btn--small btn--ghost" href={href(a.to!)}>
                          {a.label}
                        </a>
                      ),
                    )}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Derniers résultats</h2>
        {recent.length === 0 ? (
          <p className="section-sub">Aucune série terminée pour l'instant.</p>
        ) : (
          <div className="panel" style={{ padding: '6px 16px', marginTop: 10 }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Série</th>
                  <th className="num">Score</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((r) => (
                  <tr key={r.id}>
                    <td>{formatDate(r.ts)}</td>
                    <td>
                      {r.mode === 'exam' && s.reviews[r.id] ? <a href={href(`/exam/result/${r.id}`)}>{r.label}</a> : r.label}
                    </td>
                    <td className="num">
                      {r.correct}/{r.total} ({pct(r.correct, r.total)} %)
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="section">
        <h2 className="section-title">Tous les entraînements</h2>
        <ModuleList />
      </section>
    </div>
  );
}

export const MODULES = [
  { to: '/grammar', title: 'Grammar Training', desc: '25 notions : fiche courte, pièges, exercices progressifs et difficiles.', count: `${BANK_COUNTS.grammar} QCM` },
  { to: '/vocabulary', title: 'Vocabulary Training', desc: 'Anglais ↔ français, définitions, mots en contexte et cartes mémoire, par thème.', count: `${BANK_COUNTS.vocabEntries} mots` },
  { to: '/qcm', title: 'QCM Training', desc: 'Séries de 10, 20, 30 ou 50 questions à quatre choix, réglables.', count: 'tout mélangé' },
  { to: '/fill', title: 'Fill in the Blanks', desc: 'Phrases à compléter en saisie libre et paragraphes à trous.', count: `${BANK_COUNTS.typed + BANK_COUNTS.cloze} trous` },
  { to: '/find-the-error', title: 'Find the Error', desc: 'Phrase découpée en quatre parties : trouve celle qui est fausse.', count: `${BANK_COUNTS.error} phrases` },
  { to: '/synonyms', title: 'Synonyms Training', desc: 'Le mot le plus proche en contexte, faux amis compris.', count: `${BANK_COUNTS.synonym} questions` },
  { to: '/reading', title: 'Reading Comprehension', desc: 'Textes sur les thèmes du cours, questions de difficulté progressive.', count: `${BANK_COUNTS.readingTexts} textes` },
  { to: '/exam', title: 'Exam Simulator', desc: 'Examens blancs chronométrés de 8 à 45 minutes, correction à la fin.', count: '4 formats' },
];

export function ModuleList() {
  return (
    <div className="link-list" style={{ marginTop: 10 }}>
      {MODULES.map((m) => (
        <a key={m.to} className="link-item" href={href(m.to)}>
          <span className="link-item-title">{m.title}</span>
          <span className="link-item-desc">{m.desc}</span>
          <span className="link-item-side">{m.count}</span>
        </a>
      ))}
    </div>
  );
}
