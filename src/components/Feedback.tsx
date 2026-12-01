import { useMemo, useState } from 'react';
import type { AnswerRecord, Presented } from '../lib/types';
import { Rich } from './Rich';
import { Bubble, LETTERS } from './ui';
import { NOTION_BY_ID } from '../data/notions';
import { permutation } from '../lib/random';
import { href } from '../router';

/** Correction détaillée d'une question */
export function Feedback({
  p,
  answer,
  interactive = true,
  study = false,
}: {
  p: Presented;
  answer?: AnswerRecord | null;
  interactive?: boolean;
  /** affichage neutre (révision d'une erreur, sans réponse en cours) */
  study?: boolean;
}) {
  const it = p.item;
  const ok = study || !!answer?.correct;
  const verdict = study ? 'Correction' : !answer ? 'Pas de réponse' : ok ? 'Bonne réponse' : 'Mauvaise réponse';

  let yours: string | null = null;
  let correct = '';
  if (it.kind === 'mcq') {
    correct = it.options[0];
    if (answer?.choice !== undefined) yours = it.options[p.order[answer.choice]];
  } else if (it.kind === 'error') {
    correct = `${LETTERS[it.err]} : « ${it.parts[it.err]} » → ${it.fix}`;
    if (answer?.choice !== undefined) yours = `${LETTERS[answer.choice]} : « ${it.parts[answer.choice]} »`;
  } else {
    correct = it.answers[0];
    if (answer?.text) yours = answer.text;
  }

  const notion = it.notion ? NOTION_BY_ID[it.notion] : undefined;
  const optLang = it.id.startsWith('vo-ef-') ? 'fr' : 'en';
  const optCls = optLang === 'en' ? 'en' : '';
  const whys =
    it.kind === 'mcq' && it.why
      ? it.options
          .slice(1)
          .map((o, i) => ({ o, w: it.why?.[i] ?? '' }))
          .filter((x) => x.w)
      : [];

  return (
    <section className={`fb ${ok ? 'ok' : 'ko'}`} aria-live="polite">
      <div className="fb-head">
        <span className="fb-verdict">{verdict}</span>
        {(!ok || study) && (
          <span className="fb-answer">
            Bonne réponse : <span className={optCls} lang={optLang}>{correct}</span>
          </span>
        )}
      </div>
      {!ok && yours && (
        <div className="fb-block">
          <div className="fb-label">Ta réponse</div>
          <div className={`fb-text ${optCls}`} lang={optLang}>
            {yours}
          </div>
        </div>
      )}
      {it.kind === 'typed' && it.answers.length > 1 && (
        <div className="fb-block">
          <div className="fb-label">Réponses acceptées</div>
          <div className="fb-text en" lang="en">
            {it.answers.join(' / ')}
          </div>
        </div>
      )}
      {it.kind === 'error' && (
        <div className="fb-block">
          <div className="fb-label">Phrase corrigée</div>
          <div className="fb-example" lang="en">
            {it.parts.map((part, k) => (k === it.err ? it.fix : part)).join(' ')}
          </div>
        </div>
      )}
      <div className="fb-block">
        <div className="fb-label">Pourquoi</div>
        <div className="fb-text">
          <Rich text={it.exp} />
        </div>
      </div>
      {whys.length > 0 && (
        <div className="fb-block">
          <div className="fb-label">Les autres propositions</div>
          <ul className="fb-list">
            {whys.map(({ o, w }) => (
              <li key={o}>
                <span className={optCls} lang={optLang}>
                  {o}
                </span>{' '}
                : <Rich text={w} />
              </li>
            ))}
          </ul>
        </div>
      )}
      {it.kind === 'error' && (
        <div className="fb-block">
          <div className="fb-label">Règle à retenir</div>
          <div className="fb-rule">
            <Rich text={it.rule} />
          </div>
        </div>
      )}
      {(it.kind === 'mcq' || it.kind === 'typed') && it.ex && (
        <div className="fb-block">
          <div className="fb-label">Autre exemple</div>
          <div className="fb-example" lang="en">
            {it.ex}
          </div>
        </div>
      )}
      {notion && it.kind !== 'error' && (
        <div className="fb-block">
          <div className="fb-label">La règle ({notion.title})</div>
          <div className="fb-rule">
            <Rich text={notion.summary} />
            {notion.tip && (
              <>
                {' '}
                <Rich text={notion.tip} />
              </>
            )}{' '}
            <a href={href(`/grammar/${notion.id}`)}>Revoir la fiche</a>
          </div>
        </div>
      )}
      {it.kind === 'error' && <Check key={p.key} check={it.check} interactive={interactive} />}
    </section>
  );
}

/** Phrase de vérification après un « Find the error » */
function Check({ check, interactive }: { check: { prompt: string; options: string[]; exp: string }; interactive: boolean }) {
  const order = useMemo(() => permutation(check.options.length), [check]);
  const [picked, setPicked] = useState<number | null>(null);
  const right = order.indexOf(0);
  const done = picked !== null || !interactive;
  return (
    <div className="fb-block">
      <div className="fb-label">Vérifie que tu as compris</div>
      <p className="fb-example" lang="en" style={{ marginBottom: 8 }}>
        <Rich text={check.prompt} variant="prompt" />
      </p>
      <div className="opts">
        {order.map((src, d) => {
          const isRight = done && d === right;
          const isWrong = picked === d && d !== right;
          const cls = ['opt', picked === d ? 'is-picked' : '', isRight ? 'is-right' : '', isWrong ? 'is-wrong' : ''].filter(Boolean).join(' ');
          return (
            <button key={d} type="button" className={cls} disabled={done} onClick={() => setPicked(d)} style={{ minHeight: 46 }}>
              <Bubble letter={LETTERS[d]} mark={isRight && picked !== null ? 'circle' : isWrong ? 'slash' : undefined} />
              <span className="txt" lang="en" style={{ fontSize: 17 }}>
                {check.options[src]}
              </span>
            </button>
          );
        })}
      </div>
      {done && (
        <p className="fb-text" style={{ marginTop: 8 }}>
          {picked === null ? '' : picked === right ? 'Bien vu. ' : 'Pas encore. '}
          <Rich text={check.exp} />
        </p>
      )}
    </div>
  );
}
