import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { addSession, patchActive, recordAnswer, setActive, useStoreState, type ActiveRun } from '../lib/store';
import { buildRecord, customFormat, EXAM_FORMATS, evaluate, fromStored, sectionOf } from '../lib/sessions';
import type { Presented } from '../lib/types';
import { PASSAGE_BY_ID } from '../lib/bank';
import { QuestionView } from '../components/QuestionView';
import { PassageView, type GapInfo } from '../components/PassageView';
import { ReviewList } from '../components/ReviewList';
import { Empty, Modal, Score, Seg } from '../components/ui';
import { href, navigate, useRoute } from '../router';
import { startExam, startPractice } from '../lib/launch';
import { CAT_LABEL } from '../lib/stats';
import { NOTION_BY_ID } from '../data/notions';
import { formatDate, formatDuration, pct } from '../lib/text';
import { BarRow } from './Session';
import type { Cat } from '../lib/types';

export function ExamPage() {
  const route = useRoute();
  const sub = route.path[1];
  if (sub === 'run') return <ExamRun />;
  if (sub === 'result') return <ExamResult id={route.path[2]} />;
  return <ExamSetup />;
}

// ── Choix de l'examen ───────────────────────────────────────

function ExamSetup() {
  const s = useStoreState();
  const active = s.active.exam;
  const [count, setCount] = useState(25);
  const [minutes, setMinutes] = useState(20);
  const history = s.sessions.filter((x) => x.mode === 'exam').slice().reverse();

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Exam Simulator</h1>
          <p className="page-lede">
            Un vrai examen blanc : chronomètre, navigation libre entre les questions, aucune correction avant la fin. Les questions mélangent grammaire,
            vocabulaire, synonymes, find the error et compréhension.
          </p>
        </div>
      </div>

      {active && (
        <div className="callout callout--warn" style={{ marginBottom: 20 }}>
          <div className="row">
            <span>
              Un examen est en cours : <strong>{active.label}</strong>.
            </span>
            <span className="spacer" />
            <a className="btn btn--primary btn--small" href={href('/exam/run')}>
              Reprendre l'examen
            </a>
          </div>
        </div>
      )}

      <div className="link-list">
        {EXAM_FORMATS.map((f) => (
          <button key={f.id} type="button" className="link-item" onClick={() => startExam(f)} disabled={!!active}>
            <span className="link-item-title fr">{f.label}</span>
            <span className="link-item-desc">{f.description}</span>
            <span className="link-item-side">
              <strong style={{ color: 'var(--ink)', fontSize: 15 }}>{f.minutes} min</strong>
              <br />
              {f.total} questions
            </span>
          </button>
        ))}
      </div>

      <div className="panel section">
        <h2 className="section-title">Examen personnalisé</h2>
        <p className="section-sub">Choisis le nombre de questions et la durée : la répartition suit celle de l'examen de 45 minutes.</p>
        <div className="setup">
          <div className="field">
            <span className="field-label">Nombre de questions</span>
            <Seg label="Nombre de questions" value={count} onChange={setCount} options={[10, 15, 20, 25, 30, 40, 50, 60].map((n) => ({ value: n, label: String(n) }))} />
          </div>
          <div className="field">
            <span className="field-label">Temps limite</span>
            <Seg label="Temps limite" value={minutes} onChange={setMinutes} options={[5, 10, 15, 20, 30, 45, 60].map((n) => ({ value: n, label: `${n} min` }))} />
          </div>
          <div>
            <button className="btn btn--primary" type="button" disabled={!!active} onClick={() => startExam(customFormat(count, minutes))}>
              Lancer l'examen personnalisé
            </button>
          </div>
        </div>
      </div>

      <div className="section">
        <h2 className="section-title">Mes examens blancs</h2>
        {history.length === 0 ? (
          <p className="section-sub">Aucun examen terminé pour l'instant.</p>
        ) : (
          <div className="panel" style={{ padding: '6px 16px', marginTop: 10 }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Format</th>
                  <th className="num">Score</th>
                  <th className="num">Sur 20</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.id}>
                    <td>{formatDate(h.ts)}</td>
                    <td>{h.label}</td>
                    <td className="num">
                      {h.correct}/{h.total}
                    </td>
                    <td className="num">{(Math.round((h.correct / Math.max(1, h.total)) * 200) / 10).toString().replace('.', ',')}</td>
                    <td className="num">{s.reviews[h.id] ? <a href={href(`/exam/result/${h.id}`)}>Correction</a> : <span className="muted tiny">archivé</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Examen en cours ─────────────────────────────────────────

function ExamRun() {
  const s = useStoreState();
  const run = s.active.exam;
  const presented = useMemo(
    () => (run ? (run.presented.map(fromStored).filter(Boolean) as Presented[]) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [run?.id],
  );
  if (!run || !presented.length) {
    return (
      <div className="page page--narrow">
        <Empty title="Aucun examen en cours">
          <p>Choisis un format pour lancer un examen blanc.</p>
          <div className="row" style={{ marginTop: 14 }}>
            <a className="btn btn--primary" href={href('/exam')}>
              Choisir un examen
            </a>
          </div>
        </Empty>
      </div>
    );
  }
  return <ExamRunner run={run} presented={presented} />;
}

function submitExam(run: ActiveRun, presented: Presented[]) {
  const answers = run.answers.map((a, k) => (a ? { ...a, correct: evaluate(presented[k], a) } : null));
  answers.forEach((a) => a && recordAnswer(a.itemId, a.correct));
  const end = Math.min(Date.now(), run.deadline ?? Date.now());
  const rec = buildRecord(run.label, 'exam', presented, answers, run.startedAt, end);
  addSession(rec, { presented: run.presented, answers });
  setActive('exam', undefined);
  navigate(`/exam/result/${rec.id}`);
}

function ExamRunner({ run, presented }: { run: ActiveRun; presented: Presented[] }) {
  const [now, setNow] = useState(Date.now());
  const [confirm, setConfirm] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const submitted = useRef(false);
  const i = Math.min(run.current, presented.length - 1);
  const p = presented[i];
  const a = run.answers[i];
  const remaining = Math.max(0, Math.round(((run.deadline ?? now) - now) / 1000));
  const answeredCount = run.answers.filter(Boolean).length;

  const submit = useCallback(() => {
    if (submitted.current) return;
    submitted.current = true;
    submitExam(run, presented);
  }, [run, presented]);

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    if (remaining <= 0) submit();
  }, [remaining, submit]);

  const go = (k: number) => {
    patchActive('exam', { current: Math.max(0, Math.min(presented.length - 1, k)) });
    setShowGrid(false);
  };

  const answer = (ans: { choice?: number; text?: string }) => {
    const answers = run.answers.slice();
    answers[i] = { key: p.key, itemId: p.item.id, choice: ans.choice, text: ans.text, correct: evaluate(p, ans) };
    patchActive('exam', { answers });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowRight') go(i + 1);
      else if (e.key === 'ArrowLeft') go(i - 1);
      else {
        const idx = ['a', 'b', 'c', 'd'].indexOf(e.key.toLowerCase());
        const n = ['1', '2', '3', '4'].indexOf(e.key);
        const k = idx >= 0 ? idx : n;
        if (k >= 0 && p.item.kind !== 'typed') answer({ choice: k });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const passage = p.item.kind === 'mcq' && p.item.passage ? PASSAGE_BY_ID.get(p.item.passage) : undefined;
  let gaps: Record<number, GapInfo> | undefined;
  if (passage?.kind === 'cloze') {
    gaps = {};
    presented.forEach((pp, k) => {
      if (pp.item.kind !== 'mcq' || pp.item.passage !== passage.id || pp.item.blank === undefined) return;
      const aa = run.answers[k];
      const label = String(k + 1);
      gaps![pp.item.blank] =
        k === i
          ? { label, state: 'current' }
          : aa && aa.choice !== undefined
            ? { label, state: 'filled', text: pp.item.options[pp.order[aa.choice]] }
            : { label, state: 'pending' };
    });
  }
  const low = remaining <= 60;
  const sectionChanged = i === 0 || sectionOf(presented[i - 1].item) !== sectionOf(p.item);

  const navigator = (
    <div className="stack">
      <div className="navgrid" role="navigation" aria-label="Questions de l'examen">
        {presented.map((pp, k) => (
          <button
            key={pp.key}
            type="button"
            className={`navcell${run.answers[k] ? ' is-answered' : ''}${k === i ? ' is-current' : ''}${run.flags[k] ? ' is-flagged' : ''}`}
            onClick={() => go(k)}
            aria-label={`Question ${k + 1}${run.answers[k] ? ', répondue' : ', sans réponse'}${run.flags[k] ? ', à revoir' : ''}`}
            aria-current={k === i ? 'step' : undefined}
          >
            {k + 1}
          </button>
        ))}
      </div>
      <div className="legend">
        <span>
          <i style={{ background: 'var(--graphite)', borderColor: 'var(--graphite)' }} /> répondue
        </span>
        <span>
          <i /> sans réponse
        </span>
        <span>
          <i style={{ background: 'var(--hl)', borderColor: '#b89a00' }} /> à revoir
        </span>
      </div>
    </div>
  );

  const body = (
    <div className="sheet">
      {sectionChanged && <p className="tiny muted" style={{ marginBottom: 8, fontWeight: 650 }}>{sectionOf(p.item)}</p>}
      <QuestionView p={p} number={i + 1} total={presented.length} answer={a} reveal={false} locked={false} onAnswer={answer} hidePrompt={passage?.kind === 'cloze'} />
      <div className="runner-actions">
        <button className="btn" type="button" onClick={() => go(i - 1)} disabled={i === 0}>
          ← Précédente
        </button>
        {i < presented.length - 1 ? (
          <button className="btn btn--primary" type="button" onClick={() => go(i + 1)}>
            Suivante →
          </button>
        ) : (
          <button className="btn btn--primary" type="button" onClick={() => setConfirm(true)}>
            Terminer l'examen
          </button>
        )}
        <button
          className="btn btn--ghost"
          type="button"
          aria-pressed={!!run.flags[i]}
          onClick={() => {
            const flags = run.flags.slice();
            flags[i] = !flags[i];
            patchActive('exam', { flags });
          }}
        >
          {run.flags[i] ? '★ À revoir' : '☆ Marquer à revoir'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="page">
      <div className={`runner${passage ? ' runner--wide' : ''}`}>
        <div className="exam-bar">
          <span className={`timer${low ? ' is-low' : ''}`} role="timer" aria-live={low ? 'polite' : 'off'} aria-label={`Temps restant ${formatDuration(remaining)}`}>
            {formatDuration(remaining)}
          </span>
          <span className="small muted exam-count">
            {answeredCount}/{presented.length}
            <span className="hide-sm"> répondues</span>
          </span>
          <span className="spacer" />
          <button className="btn btn--small" type="button" onClick={() => setShowGrid((v) => !v)} aria-expanded={showGrid}>
            Questions
          </button>
          <button className="btn btn--primary btn--small" type="button" onClick={() => setConfirm(true)}>
            Terminer
          </button>
        </div>
        {showGrid && <div className="panel" style={{ marginBottom: 16 }}>{navigator}</div>}
        {passage ? (
          <div className="split">
            <PassageView passage={passage} gaps={gaps} />
            {body}
          </div>
        ) : (
          body
        )}
        {!showGrid && <div className="panel section">{navigator}</div>}
      </div>
      {confirm && (
        <Modal
          title="Terminer l'examen ?"
          onClose={() => setConfirm(false)}
          actions={
            <>
              <button className="btn btn--ghost" type="button" onClick={() => setConfirm(false)}>
                Continuer
              </button>
              <button className="btn btn--primary" type="button" onClick={submit}>
                Rendre ma copie
              </button>
            </>
          }
        >
          {presented.length - answeredCount > 0
            ? `Il reste ${presented.length - answeredCount} question(s) sans réponse : elles compteront comme fausses.`
            : 'Toutes les questions ont une réponse.'}{' '}
          {run.flags.some(Boolean) ? `${run.flags.filter(Boolean).length} question(s) marquée(s) à revoir.` : ''}
        </Modal>
      )}
    </div>
  );
}

// ── Résultats ───────────────────────────────────────────────

function ExamResult({ id }: { id?: string }) {
  const s = useStoreState();
  const rec = s.sessions.find((x) => x.id === id);
  const review = id ? s.reviews[id] : undefined;
  const presented = useMemo(() => (review ? (review.presented.map(fromStored).filter(Boolean) as Presented[]) : []), [review]);
  const [filter, setFilter] = useState<'wrong' | 'all'>('wrong');
  if (!rec) {
    return (
      <div className="page page--narrow">
        <Empty title="Résultat introuvable">
          <a className="btn" href={href('/exam')}>
            Retour aux examens
          </a>
        </Empty>
      </div>
    );
  }
  const on20 = Math.round((rec.correct / Math.max(1, rec.total)) * 200) / 10;
  const catRows = Object.entries(rec.byCat) as [Cat, [number, number]][];
  const weak = Object.entries(rec.byNotion)
    .filter(([n, [o, t]]) => NOTION_BY_ID[n] && o / t < 0.6)
    .sort((x, y) => x[1][0] / x[1][1] - y[1][0] / y[1][1])
    .map(([n]) => n);
  const wrongIds = rec.wrong;
  const answers = review?.answers ?? [];

  return (
    <div className="page">
      <a className="crumb" href={href('/exam')}>
        ← Exam Simulator
      </a>
      <div className="page-head">
        <div>
          <h1 className="page-title fr">Résultats de l'examen</h1>
          <p className="page-lede">
            {rec.label}, {formatDate(rec.ts)}
          </p>
        </div>
      </div>

      <div className="panel">
        <div className="result-head">
          <Score value={rec.correct} total={rec.total} />
          <div className="stack">
            <div className="result-facts">
              <div>
                <div className="fact-value">{pct(rec.correct, rec.total)} %</div>
                <div className="fact-label">de réussite</div>
              </div>
              <div>
                <div className="fact-value">{on20.toString().replace('.', ',')} / 20</div>
                <div className="fact-label">note équivalente</div>
              </div>
              <div>
                <div className="fact-value">{formatDuration(rec.durationSec)}</div>
                <div className="fact-label">temps utilisé</div>
              </div>
              <div>
                <div className="fact-value">{rec.total - rec.answered}</div>
                <div className="fact-label">sans réponse</div>
              </div>
            </div>
            <div className="row">
              {wrongIds.length > 0 && (
                <button
                  className="btn btn--primary"
                  type="button"
                  onClick={() => startPractice({ label: "Questions ratées à l'examen", back: `/exam/result/${rec.id}`, ids: wrongIds, count: wrongIds.length, strategy: 'random' })}
                >
                  Refaire les {wrongIds.length} questions ratées
                </button>
              )}
              {weak.length > 0 && (
                <button
                  className="btn"
                  type="button"
                  onClick={() =>
                    startPractice({ label: 'Entraînement ciblé', back: `/exam/result/${rec.id}`, filter: { cats: ['grammar'], notions: weak }, count: Math.min(20, weak.length * 5), strategy: 'smart' })
                  }
                >
                  Entraînement ciblé ({weak.length} notion{weak.length > 1 ? 's' : ''})
                </button>
              )}
              <a className="btn btn--ghost" href={href('/exam')}>
                Nouvel examen
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="grid-2 section">
        <div className="panel">
          <h2 className="section-title">Par partie</h2>
          <div className="bars" style={{ marginTop: 12 }}>
            {catRows.map(([c, [o, t]]) => (
              <BarRow key={c} label={CAT_LABEL[c]} ok={o} total={t} />
            ))}
          </div>
        </div>
        <div className="panel">
          <h2 className="section-title">Notions mal maîtrisées</h2>
          {weak.length === 0 ? (
            <p className="section-sub" style={{ marginTop: 8 }}>
              Aucune notion de grammaire sous 60 % dans cet examen.
            </p>
          ) : (
            <div className="bars" style={{ marginTop: 12 }}>
              {weak.map((n) => (
                <BarRow key={n} label={NOTION_BY_ID[n].title} ok={rec.byNotion[n][0]} total={rec.byNotion[n][1]} href={`/grammar/${n}`} />
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="section">
        <div className="row" style={{ marginBottom: 10 }}>
          <h2 className="section-title">Correction</h2>
          <span className="spacer" />
          <div className="seg" role="group" aria-label="Filtrer la correction">
            <button type="button" aria-pressed={filter === 'wrong'} onClick={() => setFilter('wrong')}>
              Erreurs et oublis ({wrongIds.length})
            </button>
            <button type="button" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>
              Toutes ({rec.total})
            </button>
          </div>
        </div>
        {review ? (
          <div className="panel" style={{ padding: '4px 14px' }}>
            <ReviewList presented={presented} answers={answers} filter={filter} />
          </div>
        ) : (
          <p className="muted">La correction détaillée de cet examen n'est plus conservée (seuls les 12 derniers examens le sont).</p>
        )}
      </div>
    </div>
  );
}

