import type { AnswerRecord, Presented } from '../lib/types';
import { sectionOf } from '../lib/sessions';
import { QuestionView } from './QuestionView';
import { Feedback } from './Feedback';
import { plain } from './Rich';

export function questionLabel(p: Presented): string {
  const it = p.item;
  if (it.kind === 'error') return it.parts.join(' ');
  if (it.kind === 'typed') return plain(it.prompt);
  if (it.ctx && !it.passage) return plain(it.prompt);
  return plain(it.prompt);
}

/** Liste dépliable des questions d'une série avec leur correction */
export function ReviewList({
  presented,
  answers,
  filter = 'all',
}: {
  presented: Presented[];
  answers: (AnswerRecord | null)[];
  filter?: 'all' | 'wrong';
}) {
  const rows = presented
    .map((p, i) => ({ p, a: answers[i] ?? null, i }))
    .filter(({ a }) => (filter === 'wrong' ? !a?.correct : true));
  if (!rows.length) return <p className="muted">Aucune question à afficher.</p>;
  return (
    <div>
      {rows.map(({ p, a, i }) => (
        <details key={p.key} className="review">
          <summary>
            <span className={`review-mark ${a ? (a.correct ? 'ok' : 'ko') : 'skip'}`} aria-label={a ? (a.correct ? 'juste' : 'faux') : 'sans réponse'}>
              {a ? (a.correct ? '✓' : '✗') : '–'}
            </span>
            <span className="review-q" lang="en">
              <span className="muted tiny" style={{ fontFamily: 'var(--sans)', marginRight: 6 }}>
                {i + 1}.
              </span>
              {questionLabel(p)}
            </span>
            <span className="tiny muted">{sectionOf(p.item)}</span>
          </summary>
          <div className="review-body">
            <QuestionView p={p} answer={a} reveal locked showMeta />
            <Feedback p={p} answer={a} interactive={false} />
          </div>
        </details>
      ))}
    </div>
  );
}
