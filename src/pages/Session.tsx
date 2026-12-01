import { useCallback, useEffect, useMemo, useState } from 'react';
import { addSession, patchActive, recordAnswer, setActive, useStoreState, type ActiveRun } from '../lib/store';
import { buildRecord, evaluate, fromStored } from '../lib/sessions';
import type { AnswerRecord, Presented } from '../lib/types';
import { PASSAGE_BY_ID } from '../lib/bank';
import { QuestionView } from '../components/QuestionView';
import { Feedback } from '../components/Feedback';
import { PassageView, type GapInfo } from '../components/PassageView';
import { ReviewList } from '../components/ReviewList';
import { Empty, Modal, ProgressBar, Score } from '../components/ui';
import { href, navigate } from '../router';
import { restartPreset, startPractice } from '../lib/launch';
import { CAT_LABEL } from '../lib/stats';
import { NOTION_BY_ID } from '../data/notions';
import { formatDuration, pct } from '../lib/text';
import type { Cat } from '../lib/types';

export function SessionPage() {
  const s = useStoreState();
  const run = s.active.practice;
  const presented = useMemo(
    () => (run ? (run.presented.map(fromStored).filter(Boolean) as Presented[]) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [run?.id],
  );
  if (!run || !presented.length) {
    return (
      <div className="page page--narrow">
        <Empty title="Aucune série en cours">
          <p>Choisis un entraînement pour commencer.</p>
          <div className="row" style={{ marginTop: 14 }}>
            <a className="btn btn--primary" href={href('/qcm')}>
              QCM Training
            </a>
            <a className="btn" href={href('/train')}>
              Tous les entraînements
            </a>
          </div>
        </Empty>
      </div>
    );
  }
  if (run.current >= presented.length) return <Summary run={run} presented={presented} />;
  return <Runner run={run} presented={presented} />;
}

function gapsFor(presented: Presented[], answers: (AnswerRecord | null)[], current: number, reveal: boolean, passageId: string) {
  const gaps: Record<number, GapInfo> = {};
  presented.forEach((p, i) => {
    if (p.item.kind !== 'mcq' || p.item.passage !== passageId || p.item.blank === undefined) return;
    const a = answers[i];
    const label = String(p.item.blank + 1);
    if (i === current && !(reveal && a)) gaps[p.item.blank] = { label, state: 'current' };
    else if (a && a.choice !== undefined) {
      gaps[p.item.blank] = { label, state: 'filled', text: p.item.options[p.order[a.choice]], ok: reveal ? a.correct : undefined };
    } else gaps[p.item.blank] = { label, state: 'pending' };
  });
  return gaps;
}

function Runner({ run, presented }: { run: ActiveRun; presented: Presented[] }) {
  const i = run.current;
  const p = presented[i];
  const a = run.answers[i];
  const instant = run.feedback === 'instant';
  const revealed = instant && !!a;
  const [confirmQuit, setConfirmQuit] = useState(false);
  const done = run.answers.filter(Boolean) as AnswerRecord[];
  const okCount = done.filter((x) => x.correct).length;

  const finish = useCallback(
    (early = false) => {
      const answered = presented.map((pp, k) => ({ pp, a: run.answers[k] })).filter((x) => !early || x.a);
      const rec = buildRecord(
        run.label,
        'practice',
        answered.map((x) => x.pp),
        answered.map((x) => x.a ?? null),
        run.startedAt,
      );
      if (rec.total > 0) addSession(rec);
      patchActive('practice', { current: presented.length, recordId: rec.id });
    },
    [presented, run],
  );

  const next = useCallback(() => {
    if (i + 1 >= presented.length) finish();
    else patchActive('practice', { current: i + 1 });
  }, [i, presented.length, finish]);

  const answer = useCallback(
    (ans: { choice?: number; text?: string }) => {
      if (a) return;
      const correct = evaluate(p, ans);
      recordAnswer(p.item.id, correct);
      const answers = run.answers.slice();
      answers[i] = { key: p.key, itemId: p.item.id, choice: ans.choice, text: ans.text, correct };
      patchActive('practice', { answers });
      if (!instant) {
        // la dernière question attend le bouton « Voir mon bilan »
        if (i + 1 < presented.length) window.setTimeout(() => patchActive('practice', { current: i + 1 }), 260);
      }
    },
    [a, p, run.answers, i, instant, presented.length],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (!a && p.item.kind !== 'typed') {
        const k = e.key.toLowerCase();
        const idx = ['a', 'b', 'c', 'd'].indexOf(k) >= 0 ? ['a', 'b', 'c', 'd'].indexOf(k) : ['1', '2', '3', '4'].indexOf(k);
        const n = p.item.kind === 'mcq' ? p.item.options.length : 4;
        if (idx >= 0 && idx < n) {
          e.preventDefault();
          answer({ choice: idx });
        }
      } else if (a && (e.key === 'Enter' || e.key === 'ArrowRight')) {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [a, p, answer, next]);

  const passage = p.item.kind === 'mcq' && p.item.passage ? PASSAGE_BY_ID.get(p.item.passage) : undefined;
  const isCloze = passage?.kind === 'cloze';
  const lastAnsweredInEndMode = !instant && i === presented.length - 1 && !!a;

  const body = (
    <div className="sheet">
      <QuestionView
        p={p}
        number={i + 1}
        total={presented.length}
        answer={a}
        reveal={revealed}
        locked={!!a}
        onAnswer={answer}
        hidePrompt={isCloze}
      />
      {revealed && <Feedback p={p} answer={a} />}
      <div className="runner-actions">
        {revealed && (
          <button className="btn btn--primary" type="button" onClick={next} autoFocus>
            {i + 1 >= presented.length ? 'Voir mon bilan' : 'Question suivante'}
          </button>
        )}
        {lastAnsweredInEndMode && (
          <button className="btn btn--primary" type="button" onClick={() => finish()}>
            Voir mon bilan et la correction
          </button>
        )}
        {!a && p.item.kind !== 'typed' && <span className="kbd kbd--keys">Raccourcis : touches A à D (ou 1 à 4), puis Entrée.</span>}
        {!instant && !a && <span className="kbd">Correction à la fin de la série.</span>}
      </div>
    </div>
  );

  return (
    <div className="page">
      <div className={`runner${passage ? ' runner--wide' : ''}`}>
        <div className="runner-head">
          <button className="btn btn--ghost btn--small" type="button" onClick={() => setConfirmQuit(true)} aria-label="Quitter la série">
            ✕ Quitter
          </button>
          <span className="runner-title">{run.label}</span>
          <span className="spacer" />
          {instant && (
            <span className="tally" aria-label={`${okCount} justes, ${done.length - okCount} fausses`}>
              <span className="ok">✓ {okCount}</span>
              <span className="ko">✗ {done.length - okCount}</span>
            </span>
          )}
        </div>
        <ProgressBar value={i + (a ? 1 : 0)} max={presented.length} label="Progression de la série" />
        <div style={{ height: 18 }} />
        {passage ? (
          <div className="split">
            <PassageView passage={passage} gaps={isCloze ? gapsFor(presented, run.answers, i, instant, passage.id) : undefined} />
            {body}
          </div>
        ) : (
          body
        )}
      </div>
      {confirmQuit && (
        <Modal
          title="Arrêter la série ?"
          onClose={() => setConfirmQuit(false)}
          actions={
            <>
              <button className="btn btn--ghost" type="button" onClick={() => setConfirmQuit(false)}>
                Continuer
              </button>
              {done.length > 0 && (
                <button className="btn" type="button" onClick={() => finish(true)}>
                  Voir le bilan partiel
                </button>
              )}
              <button
                className="btn btn--danger"
                type="button"
                onClick={() => {
                  setActive('practice', undefined);
                  navigate(run.back);
                }}
              >
                Quitter sans bilan
              </button>
            </>
          }
        >
          Tes réponses déjà données restent enregistrées dans ta progression et dans tes erreurs.
        </Modal>
      )}
    </div>
  );
}

function Summary({ run, presented }: { run: ActiveRun; presented: Presented[] }) {
  const s = useStoreState();
  const rec = s.sessions.find((x) => x.id === run.recordId);
  const answers = run.answers;
  const answered = answers.filter(Boolean).length;
  const ok = answers.filter((x) => x?.correct).length;
  const total = rec?.total ?? answered;
  const on20 = total ? Math.round((ok / total) * 200) / 10 : 0;
  const wrongIds = presented.filter((_, k) => answers[k] && !answers[k]?.correct).map((p) => p.item.id);
  const [filter, setFilter] = useState<'wrong' | 'all'>(wrongIds.length ? 'wrong' : 'all');

  const catRows = Object.entries(rec?.byCat ?? {}) as [Cat, [number, number]][];
  const notionRows = Object.entries(rec?.byNotion ?? {})
    .filter(([id]) => NOTION_BY_ID[id])
    .sort((x, y) => x[1][0] / x[1][1] - y[1][0] / y[1][1]);

  return (
    <div className="page">
      <a className="crumb" href={href(run.back)}>
        ← Retour
      </a>
      <div className="page-head">
        <div>
          <h1 className="page-title fr">Bilan de la série</h1>
          <p className="page-lede">{run.label}</p>
        </div>
      </div>

      <div className="panel">
        <div className="result-head">
          <Score value={ok} total={total} />
          <div className="stack">
            <div className="result-facts">
              <div>
                <div className="fact-value">{pct(ok, total)} %</div>
                <div className="fact-label">de bonnes réponses</div>
              </div>
              <div>
                <div className="fact-value">{on20.toString().replace('.', ',')} / 20</div>
                <div className="fact-label">équivalent sur 20</div>
              </div>
              <div>
                <div className="fact-value">{formatDuration(rec?.durationSec ?? 0)}</div>
                <div className="fact-label">durée</div>
              </div>
            </div>
            <div className="row">
              {wrongIds.length > 0 && (
                <button
                  className="btn btn--primary"
                  type="button"
                  onClick={() => startPractice({ label: 'Refaire les questions ratées', back: run.back, ids: wrongIds, count: wrongIds.length, strategy: 'random' })}
                >
                  Refaire les {wrongIds.length} questions ratées
                </button>
              )}
              <button className="btn" type="button" onClick={() => restartPreset(run.preset)}>
                Nouvelle série
              </button>
              <a className="btn btn--ghost" href={href('/errors')}>
                Mes erreurs
              </a>
            </div>
          </div>
        </div>
      </div>

      {(catRows.length > 1 || notionRows.length > 0) && (
        <div className="grid-2 section">
          {catRows.length > 1 && (
            <div className="panel">
              <h2 className="section-title">Par type d'exercice</h2>
              <div className="bars" style={{ marginTop: 12 }}>
                {catRows.map(([c, [o, t]]) => (
                  <BarRow key={c} label={CAT_LABEL[c]} ok={o} total={t} />
                ))}
              </div>
            </div>
          )}
          {notionRows.length > 0 && (
            <div className="panel">
              <h2 className="section-title">Par notion de grammaire</h2>
              <div className="bars" style={{ marginTop: 12 }}>
                {notionRows.slice(0, 8).map(([n, [o, t]]) => (
                  <BarRow key={n} label={NOTION_BY_ID[n].title} ok={o} total={t} href={`/grammar/${n}`} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="section">
        <div className="row" style={{ marginBottom: 10 }}>
          <h2 className="section-title">Correction détaillée</h2>
          <span className="spacer" />
          <div className="seg" role="group" aria-label="Filtrer la correction">
            <button type="button" aria-pressed={filter === 'wrong'} onClick={() => setFilter('wrong')}>
              Erreurs ({wrongIds.length})
            </button>
            <button type="button" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>
              Toutes ({presented.length})
            </button>
          </div>
        </div>
        <div className="panel" style={{ padding: '4px 14px' }}>
          <ReviewList presented={presented} answers={answers} filter={filter} />
        </div>
      </div>
    </div>
  );
}

export function BarRow({ label, ok, total, href: to }: { label: string; ok: number; total: number; href?: string }) {
  const v = pct(ok, total);
  return (
    <div className="bar-row" title={`${label} : ${ok} / ${total}`}>
      <span className="small" style={{ minWidth: 0 }}>
        {to ? <a href={href(to)}>{label}</a> : label}{' '}
        <span className="muted tiny">
          ({ok}/{total})
        </span>
      </span>
      <div className="bar-track" aria-hidden="true">
        <div className="bar-fill" style={{ width: `${v}%` }} />
      </div>
      <span className="bar-value">{v} %</span>
    </div>
  );
}

