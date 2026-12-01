import { getState, setActive, toStored } from './store';
import { buildExam, pickBalanced, pickIds, presentAll, type ExamFormat, type PracticeFilter, type Strategy } from './sessions';
import { passageItemIds } from './bank';
import { uid } from './random';
import { navigate } from '../router';

export interface PracticePreset {
  label: string;
  /** page de retour */
  back: string;
  filter?: PracticeFilter;
  /** liste imposée de questions */
  ids?: string[];
  /** garder l'ordre de ids (paragraphe, texte) */
  ordered?: boolean;
  count: number;
  strategy?: Strategy;
  progressive?: boolean;
  feedback?: 'instant' | 'end';
}

/** Lance une série d'entraînement. Renvoie false si aucune question ne correspond. */
export function startPractice(preset: PracticePreset): boolean {
  const state = getState();
  let ids: string[];
  if (preset.ids) {
    ids = preset.ordered ? preset.ids.slice(0, preset.count) : pickIds(preset.ids, preset.count, preset.strategy ?? 'random', state.items);
  } else {
    ids = pickBalanced(preset.filter ?? {}, preset.count, preset.strategy ?? 'smart', state.items, undefined, preset.progressive);
  }
  if (!ids.length) return false;
  const presented = presentAll(ids);
  setActive('practice', {
    id: uid(),
    kind: 'practice',
    label: preset.label,
    back: preset.back,
    startedAt: Date.now(),
    feedback: preset.feedback ?? 'instant',
    presented: presented.map(toStored),
    answers: presented.map(() => null),
    flags: [],
    current: 0,
    preset: JSON.stringify(preset),
  });
  navigate('/session');
  return true;
}

export function startPassage(passageId: string, title: string, back: string) {
  const ids = passageItemIds(passageId);
  return startPractice({ label: title, back, ids, ordered: true, count: ids.length });
}

export function restartPreset(raw: string | undefined): boolean {
  if (!raw) return false;
  try {
    const preset = JSON.parse(raw) as PracticePreset;
    return startPractice(preset);
  } catch {
    return false;
  }
}

export function startExam(format: ExamFormat) {
  const state = getState();
  const presented = buildExam(format, state.items);
  const now = Date.now();
  setActive('exam', {
    id: uid(),
    kind: 'exam',
    label: format.label,
    back: '/exam',
    startedAt: now,
    deadline: now + format.minutes * 60_000,
    minutes: format.minutes,
    feedback: 'end',
    presented: presented.map(toStored),
    answers: presented.map(() => null),
    flags: presented.map(() => false),
    current: 0,
    preset: JSON.stringify(format),
  });
  navigate('/exam/run');
}
