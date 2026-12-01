import { useEffect, useState, type FormEvent } from 'react';
import type { AnswerRecord, Presented } from '../lib/types';
import { correctDisplayIndex } from '../lib/sessions';
import { Rich } from './Rich';
import { Bubble, LETTERS, LevelTag, SrcTag } from './ui';
import { NOTION_BY_ID } from '../data/notions';
import { SET_BY_ID } from '../data/themes';
import { QTYPE_LABEL } from '../data/reading';

interface Props {
  p: Presented;
  number?: number;
  total?: number;
  answer?: AnswerRecord | null;
  /** affiche les marques juste / faux */
  reveal: boolean;
  /** réponse verrouillée (déjà donnée en mode entraînement, ou examen terminé) */
  locked: boolean;
  onAnswer?: (a: { choice?: number; text?: string }) => void;
  /** masque l'énoncé (trou d'un paragraphe affiché à côté) */
  hidePrompt?: boolean;
  showMeta?: boolean;
}

export function QuestionMeta({ p, number, total }: { p: Presented; number?: number; total?: number }) {
  const it = p.item;
  const topic = it.notion ? NOTION_BY_ID[it.notion]?.title : it.theme ? SET_BY_ID[it.theme]?.title : undefined;
  return (
    <div className="q-meta">
      {number !== undefined && (
        <span className="q-num">
          Question {number}
          {total ? ` / ${total}` : ''}
        </span>
      )}
      {topic && <span className="tag">{topic}</span>}
      {it.kind === 'mcq' && it.qtype && <span className="tag tag--lvl">{QTYPE_LABEL[it.qtype]}</span>}
      <LevelTag lvl={it.lvl} />
      <SrcTag src={it.src} />
    </div>
  );
}

export function QuestionView({ p, number, total, answer, reveal, locked, onAnswer, hidePrompt, showMeta = true }: Props) {
  const it = p.item;
  return (
    <div>
      {showMeta && <QuestionMeta p={p} number={number} total={total} />}
      {it.instr && <p className="q-instr" lang="en">{it.instr}</p>}
      {it.kind === 'mcq' && it.ctx && (
        <div className="q-ctx" lang="en">
          <Rich text={it.ctx} variant="prompt" />
        </div>
      )}
      {it.kind === 'mcq' && <Mcq p={p} answer={answer} reveal={reveal} locked={locked} onAnswer={onAnswer} hidePrompt={hidePrompt} />}
      {it.kind === 'error' && <FindError p={p} answer={answer} reveal={reveal} locked={locked} onAnswer={onAnswer} />}
      {it.kind === 'typed' && <Typed key={p.key} p={p} answer={answer} reveal={reveal} locked={locked} onAnswer={onAnswer} />}
    </div>
  );
}

function Mcq({ p, answer, reveal, locked, onAnswer, hidePrompt }: Omit<Props, 'number' | 'total' | 'showMeta'>) {
  if (p.item.kind !== 'mcq') return null;
  const it = p.item;
  const right = correctDisplayIndex(p);
  const frOptions = it.id.startsWith('vo-ef-');
  return (
    <>
      {!hidePrompt && (
        <p className="q-prompt" lang={it.id.startsWith('vo-fe-') ? 'fr' : 'en'}>
          <Rich text={it.prompt} variant="prompt" />
        </p>
      )}
      <div className="opts" role="group" aria-label="Réponses proposées">
        {p.order.map((src, d) => {
          const picked = answer?.choice === d;
          const isRight = reveal && d === right;
          const isWrong = reveal && picked && d !== right;
          const cls = ['opt', frOptions ? 'opt--sans' : '', picked ? 'is-picked' : '', isRight ? 'is-right' : '', isWrong ? 'is-wrong' : '']
            .filter(Boolean)
            .join(' ');
          return (
            <button
              key={d}
              type="button"
              className={cls}
              disabled={locked}
              aria-pressed={picked}
              aria-label={`Réponse ${LETTERS[d]} : ${it.options[src]}`}
              onClick={() => onAnswer?.({ choice: d })}
            >
              <Bubble letter={LETTERS[d]} mark={isRight ? 'circle' : isWrong ? 'slash' : undefined} />
              <span className="txt" lang={frOptions ? 'fr' : 'en'}>
                {it.options[src]}
              </span>
              {isRight && <span className="verdict">{picked ? 'Juste' : 'Bonne réponse'}</span>}
              {isWrong && <span className="verdict">Ta réponse</span>}
            </button>
          );
        })}
      </div>
    </>
  );
}

function FindError({ p, answer, reveal, locked, onAnswer }: Omit<Props, 'number' | 'total' | 'showMeta' | 'hidePrompt'>) {
  if (p.item.kind !== 'error') return null;
  const it = p.item;
  return (
    <>
      <p className="fte-sentence en" lang="en">
        {it.parts.map((part, k) => (
          <span key={k}>
            <span className={`fte-part${answer?.choice === k ? ' is-picked' : ''}${reveal && k === it.err ? ' is-wrongpart' : ''}`}>
              {part}
              <sub>{LETTERS[k]}</sub>
            </span>
            {reveal && k === it.err && <span className="fte-fix">{it.fix}</span>}{' '}
          </span>
        ))}
      </p>
      <div className="opts" role="group" aria-label="Partie contenant l'erreur">
        {it.parts.map((part, k) => {
          const picked = answer?.choice === k;
          const isRight = reveal && k === it.err;
          const isWrong = reveal && picked && k !== it.err;
          const cls = ['opt', picked ? 'is-picked' : '', isRight ? 'is-right' : '', isWrong ? 'is-wrong' : ''].filter(Boolean).join(' ');
          return (
            <button
              key={k}
              type="button"
              className={cls}
              disabled={locked}
              aria-pressed={picked}
              aria-label={`Partie ${LETTERS[k]} : ${part}`}
              onClick={() => onAnswer?.({ choice: k })}
            >
              <Bubble letter={LETTERS[k]} mark={isRight ? 'circle' : isWrong ? 'slash' : undefined} />
              <span className="txt" lang="en">
                {part}
              </span>
              {isRight && <span className="verdict">{picked ? 'Juste' : 'Partie fautive'}</span>}
              {isWrong && <span className="verdict">Ta réponse</span>}
            </button>
          );
        })}
      </div>
    </>
  );
}

function Typed({ p, answer, reveal, locked, onAnswer }: Omit<Props, 'number' | 'total' | 'showMeta' | 'hidePrompt'>) {
  const [value, setValue] = useState(answer?.text ?? '');
  useEffect(() => setValue(answer?.text ?? ''), [answer?.text]);
  if (p.item.kind !== 'typed') return null;
  const it = p.item;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!value.trim() || locked) return;
    onAnswer?.({ text: value.trim() });
  };
  const state = reveal && answer ? (answer.correct ? 'is-right' : 'is-wrong') : '';
  return (
    <>
      <p className="q-prompt" lang="en">
        <Rich text={it.prompt} variant="prompt" /> {it.hint && <span className="hint">{it.hint}</span>}
      </p>
      <form className="typed" onSubmit={submit}>
        <label className="sr-only" htmlFor={`in-${p.key}`}>
          Ta réponse
        </label>
        <input
          id={`in-${p.key}`}
          className={state}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          disabled={locked}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder="Écris ta réponse"
          lang="en"
          autoFocus
        />
        {!locked && (
          <button className="btn btn--primary" type="submit" disabled={!value.trim()}>
            Valider
          </button>
        )}
      </form>
    </>
  );
}
