import { useEffect, useRef, type ReactNode } from 'react';
import type { Level, Src } from '../lib/types';

export const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export const LEVEL_LABEL: Record<Level, string> = {
  1: 'reconnaître une règle simple',
  2: 'appliquer une règle',
  3: 'distinguer deux réponses proches',
  4: 'choisir en contexte',
};

export function SrcTag({ src }: { src: Src }) {
  return src === 'S' ? (
    <span className="tag tag--support" title="La phrase ou le mot testé figure dans tes supports de cours. Les propositions de réponse peuvent avoir été reconstruites.">
      Tes supports
    </span>
  ) : (
    <span className="tag tag--train" title="Question créée pour l'entraînement à partir des notions du cours. Ce n'est pas une question de ta professeure.">
      Entraînement
    </span>
  );
}

export function LevelTag({ lvl }: { lvl: Level }) {
  return <span className="tag tag--lvl">Niveau {lvl}</span>;
}

export function Seg<T extends string | number>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={String(o.value)} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </div>
  );
}

export function ProgressBar({ value, max, label }: { value: number; max: number; label?: string }) {
  const pctv = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-label={label}>
      <span style={{ width: `${pctv}%` }} />
    </div>
  );
}

export function Modal({
  title,
  children,
  onClose,
  actions,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  actions: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>('button')?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [onClose]);
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} ref={ref} onClick={(e) => e.stopPropagation()}>
        <h2>{title}</h2>
        <div className="small muted">{children}</div>
        <div className="row" style={{ marginTop: 18, justifyContent: 'flex-end' }}>
          {actions}
        </div>
      </div>
    </div>
  );
}

/** Note manuscrite au stylo rouge, entourée */
export function Score({ value, total }: { value: number; total: number }) {
  return (
    <div className="score" aria-label={`Score : ${value} sur ${total}`}>
      <span aria-hidden="true">
        {value}/{total}
      </span>
      <svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M18 58 C 14 24, 70 6, 118 9 C 166 12, 192 34, 186 62 C 180 88, 120 97, 72 92 C 30 88, 8 74, 14 50 C 18 34, 44 20, 70 16" />
      </svg>
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      {children}
    </div>
  );
}

/** Bulle de la feuille de réponses, avec marque de correction au stylo */
export function Bubble({ letter, mark }: { letter: string; mark?: 'circle' | 'slash' }) {
  return (
    <span className="bub" aria-hidden="true">
      {letter}
      {mark === 'circle' && (
        <svg className="pen pen--circle" viewBox="0 0 60 56" preserveAspectRatio="none">
          <path pathLength={1} d="M33 4 C 14 3, 3 16, 5 30 C 7 46, 24 54, 38 51 C 52 48, 58 35, 55 22 C 52 10, 40 3, 26 6 C 20 7, 15 10, 12 13" />
        </svg>
      )}
      {mark === 'slash' && (
        <svg className="pen pen--slash" viewBox="0 0 40 40" preserveAspectRatio="none">
          <path pathLength={1} d="M33 5 C 26 14, 17 24, 6 35" />
        </svg>
      )}
    </span>
  );
}
