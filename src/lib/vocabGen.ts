import { VOCAB } from '../data/vocab';
import { SET_BY_ID } from '../data/themes';
import type { McqItem, VocabEntry } from './types';
import { enStems, frStems, normalizeAnswer, overlaps } from './text';
import { shuffle, type Rng } from './random';

export type VocabMode = 'ef' | 'fe' | 'df';

const LEVEL: Record<VocabMode, 1 | 2 | 3> = { ef: 1, fe: 2, df: 3 };

const stemCache = new Map<string, { en: Set<string>; fr: Set<string> }>();
function stemsOf(v: VocabEntry) {
  let s = stemCache.get(v.id);
  if (!s) {
    s = { en: enStems(v.en), fr: frStems(v.fr) };
    stemCache.set(v.id, s);
  }
  return s;
}

const pos = (v: VocabEntry) => (v.en.startsWith('to ') ? 'verb' : 'other');

/** Deux entrées peuvent-elles apparaître dans le même QCM sans ambiguïté ? */
export function compatible(a: VocabEntry, b: VocabEntry): boolean {
  if (a.id === b.id) return false;
  if (a.g && b.g && a.g === b.g) return false;
  if (normalizeAnswer(a.en) === normalizeAnswer(b.en)) return false;
  if (normalizeAnswer(a.fr) === normalizeAnswer(b.fr)) return false;
  const sa = stemsOf(a);
  const sb = stemsOf(b);
  if (overlaps(sa.en, sb.en)) return false;
  if (overlaps(sa.fr, sb.fr)) return false;
  return true;
}

export function pickDistractors(entry: VocabEntry, rng: Rng, n = 3): VocabEntry[] {
  const family = SET_BY_ID[entry.theme]?.family;
  const p = pos(entry);
  const pool = VOCAB.filter((v) => v.id !== entry.id && compatible(entry, v));
  const tiers = [
    pool.filter((v) => v.theme === entry.theme && pos(v) === p),
    pool.filter((v) => v.theme === entry.theme && pos(v) !== p),
    pool.filter((v) => v.theme !== entry.theme && SET_BY_ID[v.theme]?.family === family && pos(v) === p),
    pool.filter((v) => v.theme !== entry.theme && SET_BY_ID[v.theme]?.family === family && pos(v) !== p),
    pool.filter((v) => SET_BY_ID[v.theme]?.family !== family && pos(v) === p),
    pool.filter((v) => SET_BY_ID[v.theme]?.family !== family && pos(v) !== p),
  ];
  const chosen: VocabEntry[] = [];
  for (const tier of tiers) {
    for (const c of shuffle(tier, rng)) {
      if (chosen.length >= n) break;
      if (chosen.every((d) => compatible(d, c))) chosen.push(c);
    }
    if (chosen.length >= n) break;
  }
  return chosen;
}

export function makeVocabItem(entry: VocabEntry, mode: VocabMode, rng: Rng): McqItem {
  const ds = pickDistractors(entry, rng);
  const shown = (v: VocabEntry) => (mode === 'ef' ? v.fr : v.en);
  const prompt = mode === 'ef' ? `**${entry.en}**` : mode === 'fe' ? `« ${entry.fr} »` : entry.def ?? entry.en;
  const instr =
    mode === 'ef'
      ? 'Choose the French translation.'
      : mode === 'fe'
        ? 'Choose the English word or expression.'
        : 'Which word or expression matches this definition?';
  const set = SET_BY_ID[entry.theme];
  return {
    id: `vo-${mode}-${entry.id}`,
    kind: 'mcq',
    cat: 'vocab',
    lvl: LEVEL[mode],
    src: entry.src,
    theme: entry.theme,
    prompt,
    options: [shown(entry), ...ds.map(shown)],
    exp: `*${entry.en}* = ${entry.fr}${entry.def ? ` (${entry.def})` : ''}.${set ? ` Thème : ${set.fr}.` : ''}`,
    why: ds.map((d) => (mode === 'ef' ? `traduction de *${d.en}*.` : `signifie « ${d.fr} ».`)),
    ex: entry.ex,
    instr,
  };
}
