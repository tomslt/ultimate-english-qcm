import { useMemo, useState, type ReactNode } from 'react';
import { poolIds, isInErrorLog, type PracticeFilter, type Strategy } from '../lib/sessions';
import { startPractice } from '../lib/launch';
import { useStoreState } from '../lib/store';
import { Field, Seg } from './ui';
import type { Level } from '../lib/types';

type LevelChoice = 'progressive' | 'all' | 'easy' | 'hard';

const LEVELS: Record<LevelChoice, Level[] | undefined> = {
  progressive: undefined,
  all: undefined,
  easy: [1, 2],
  hard: [3, 4],
};

/** Panneau de réglage d'une série : nombre de questions, difficulté, priorité, correction */
export function SeriesLauncher({
  label,
  back,
  filter,
  counts = [10, 20, 30, 50],
  defaultCount = 20,
  allowEndMode = false,
  startLabel = 'Lancer la série',
  children,
}: {
  label: string;
  back: string;
  filter: PracticeFilter;
  counts?: number[];
  defaultCount?: number;
  allowEndMode?: boolean;
  startLabel?: string;
  children?: ReactNode;
}) {
  const s = useStoreState();
  const [count, setCount] = useState(defaultCount);
  const [level, setLevel] = useState<LevelChoice>('progressive');
  const [strategy, setStrategy] = useState<Strategy>('smart');
  const [feedback, setFeedback] = useState<'instant' | 'end'>('instant');
  const [msg, setMsg] = useState('');

  const effective: PracticeFilter = { ...filter, levels: LEVELS[level] ?? filter.levels };
  const pool = useMemo(() => poolIds(effective), [JSON.stringify(effective)]); // eslint-disable-line react-hooks/exhaustive-deps
  const errorsAvailable = pool.filter((id) => isInErrorLog(s.items[id])).length;
  const unseen = pool.filter((id) => !s.items[id]).length;

  const start = () => {
    setMsg('');
    const ok = startPractice({
      label,
      back,
      filter: effective,
      count,
      strategy,
      progressive: level === 'progressive',
      feedback,
    });
    if (!ok) setMsg(strategy === 'errors' ? "Aucune erreur en attente pour ces réglages : choisis « Nouvelles d'abord »." : 'Aucune question ne correspond à ces réglages.');
  };

  return (
    <div className="panel">
      <div className="setup">
        {children}
        <Field label="Nombre de questions">
          <Seg label="Nombre de questions" value={count} onChange={setCount} options={counts.map((n) => ({ value: n, label: String(n) }))} />
        </Field>
        <Field label="Difficulté" hint="Progressif : la série commence par les questions simples et finit par les plus difficiles.">
          <Seg
            label="Difficulté"
            value={level}
            onChange={setLevel}
            options={[
              { value: 'progressive', label: 'Progressif' },
              { value: 'all', label: 'Mélangé' },
              { value: 'easy', label: 'Niveaux 1-2' },
              { value: 'hard', label: 'Niveaux 3-4' },
            ]}
          />
        </Field>
        <Field label="Priorité">
          <Seg
            label="Priorité"
            value={strategy}
            onChange={setStrategy}
            options={[
              { value: 'smart', label: "Nouvelles d'abord" },
              { value: 'errors', label: `Mes erreurs (${errorsAvailable})` },
              { value: 'random', label: 'Au hasard' },
            ]}
          />
        </Field>
        {allowEndMode && (
          <Field label="Correction">
            <Seg
              label="Correction"
              value={feedback}
              onChange={setFeedback}
              options={[
                { value: 'instant', label: 'Après chaque question' },
                { value: 'end', label: 'À la fin de la série' },
              ]}
            />
          </Field>
        )}
        <div className="row">
          <button className="btn btn--primary" type="button" onClick={start} disabled={pool.length === 0}>
            {startLabel}
          </button>
          <span className="small muted">
            {pool.length} question{pool.length > 1 ? 's' : ''} disponible{pool.length > 1 ? 's' : ''}, dont {unseen} jamais vue{unseen > 1 ? 's' : ''}
          </span>
        </div>
        {msg && <p className="small" style={{ color: 'var(--red)' }}>{msg}</p>}
      </div>
    </div>
  );
}
