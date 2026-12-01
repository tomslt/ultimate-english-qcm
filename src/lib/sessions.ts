import type { AnswerRecord, Cat, Item, Level, Presented } from './types';
import { allVocabIds, getItem, itemMeta, parseVocabId, PASSAGES, STATIC_ITEMS } from './bank';
import type { VocabMode } from './vocabGen';
import { defaultRng, permutation, shuffle, uid, type Rng } from './random';
import type { ItemStat, SessionRecord, StoredPresented, Tally } from './store';
import { isTypedCorrect } from './text';

// ─────────────────────────────────────────────────────────────
// Sélection des questions, présentation, examens, bilans
// ─────────────────────────────────────────────────────────────

export interface PracticeFilter {
  cats?: Cat[];
  notions?: string[];
  themes?: string[];
  levels?: Level[];
  kinds?: Item['kind'][];
  vocabModes?: VocabMode[];
  /** inclure les questions liées à un texte (lecture, paragraphes à trous) */
  includePassages?: boolean;
  /** seulement les phrases à trou (« ___ ») */
  blankOnly?: boolean;
}

export type Strategy = 'smart' | 'new' | 'errors' | 'random';

export function poolIds(f: PracticeFilter): string[] {
  const ids: string[] = [];
  for (const it of STATIC_ITEMS) {
    if (f.cats && !f.cats.includes(it.cat)) continue;
    if (f.kinds && !f.kinds.includes(it.kind)) continue;
    if (f.notions && (!it.notion || !f.notions.includes(it.notion))) continue;
    if (f.themes && (!it.theme || !f.themes.includes(it.theme))) continue;
    if (f.levels && !f.levels.includes(it.lvl)) continue;
    if (!f.includePassages && it.kind === 'mcq' && it.passage) continue;
    if (f.blankOnly && !(it.kind === 'mcq' && it.prompt.includes('___'))) continue;
    ids.push(it.id);
  }
  const wantsVocab = (!f.cats || f.cats.includes('vocab')) && !f.notions && !f.blankOnly && (!f.kinds || f.kinds.includes('mcq'));
  if (wantsVocab) {
    const modes = f.vocabModes ?? ['ef', 'fe'];
    for (const id of allVocabIds(modes, f.themes)) {
      const m = itemMeta(id);
      if (f.levels && m && !f.levels.includes(m.lvl)) continue;
      ids.push(id);
    }
  }
  return ids;
}

export function isInErrorLog(s: ItemStat | undefined): boolean {
  return !!s && s.ko > 0 && s.st < 2;
}

function priority(s: ItemStat | undefined, strategy: Strategy, rng: Rng): number {
  const jitter = rng() * 0.9;
  if (strategy === 'random') return rng();
  if (!s) return 3 + jitter; // jamais vue
  if (s.last === 0) return 2.4 + jitter; // ratée la dernière fois
  if (s.st < 2) return 1.6 + jitter; // pas encore solide
  return 0.5 + jitter; // maîtrisée
}

/** Choisit n questions parmi ids (une seule question par mot de vocabulaire) */
export function pickIds(
  ids: string[],
  n: number,
  strategy: Strategy,
  stats: Record<string, ItemStat>,
  rng: Rng = defaultRng,
  progressive = false,
): string[] {
  let pool = ids;
  if (strategy === 'errors') pool = ids.filter((id) => isInErrorLog(stats[id]));
  if (strategy === 'new') {
    const unseen = ids.filter((id) => !stats[id]);
    pool = unseen.length >= Math.min(n, ids.length) ? unseen : ids;
  }
  const ranked = pool
    .map((id) => ({ id, p: priority(stats[id], strategy, rng) }))
    .sort((a, b) => b.p - a.p);
  const out: string[] = [];
  const usedEntries = new Set<string>();
  for (const { id } of ranked) {
    if (out.length >= n) break;
    const v = parseVocabId(id);
    if (v) {
      if (usedEntries.has(v.entryId)) continue;
      usedEntries.add(v.entryId);
    }
    out.push(id);
  }
  const shuffled = shuffle(out, rng);
  if (progressive) {
    return shuffled
      .map((id, i) => ({ id, i, l: itemMeta(id)?.lvl ?? 2 }))
      .sort((a, b) => a.l - b.l || a.i - b.i)
      .map((x) => x.id);
  }
  return shuffled;
}

/** Poids de chaque type d'exercice dans une série mélangée (proche de la répartition de l'examen blanc) */
export const CAT_WEIGHT: Record<Cat, number> = { grammar: 0.5, vocab: 0.17, synonym: 0.1, theme: 0.13, error: 0.1, fill: 0.1, reading: 0.1 };

/** Tirage équilibré : chaque type d'exercice sélectionné reçoit sa part de la série */
export function pickBalanced(
  f: PracticeFilter,
  n: number,
  strategy: Strategy,
  stats: Record<string, ItemStat>,
  rng: Rng = defaultRng,
  progressive = false,
): string[] {
  const ids = poolIds(f);
  const byCat = new Map<Cat, string[]>();
  for (const id of ids) {
    const c = itemMeta(id)?.cat;
    if (!c) continue;
    if (!byCat.has(c)) byCat.set(c, []);
    byCat.get(c)!.push(id);
  }
  if (byCat.size <= 1) return pickIds(ids, n, strategy, stats, rng, progressive);
  const cats = [...byCat.keys()];
  const totalW = cats.reduce((a, c) => a + CAT_WEIGHT[c], 0);
  const quotas = cats.map((c) => {
    const q = (CAT_WEIGHT[c] / totalW) * n;
    return { c, k: Math.floor(q), r: q % 1 };
  });
  let left = n - quotas.reduce((a, x) => a + x.k, 0);
  [...quotas].sort((a, b) => b.r - a.r).forEach((x) => {
    if (left > 0) {
      x.k += 1;
      left -= 1;
    }
  });
  const picked: string[] = [];
  let deficit = 0;
  for (const x of quotas) {
    const got = pickIds(byCat.get(x.c)!, x.k, strategy, stats, rng);
    picked.push(...got);
    deficit += x.k - got.length;
  }
  if (deficit > 0) {
    const taken = new Set(picked);
    picked.push(...pickIds(ids.filter((id) => !taken.has(id)), deficit, strategy, stats, rng));
  }
  const shuffled = shuffle(picked, rng);
  if (!progressive) return shuffled;
  return shuffled
    .map((id, i) => ({ id, i, l: itemMeta(id)?.lvl ?? 2 }))
    .sort((a, b) => a.l - b.l || a.i - b.i)
    .map((x) => x.id);
}

export function present(id: string, rng: Rng = defaultRng, key?: string): Presented | null {
  const item = getItem(id, rng);
  if (!item) return null;
  const order = item.kind === 'mcq' ? permutation(item.options.length, rng) : item.kind === 'error' ? [0, 1, 2, 3] : [];
  return { key: key ?? `${id}#${uid()}`, item, order };
}

export function presentAll(ids: string[], rng: Rng = defaultRng): Presented[] {
  return ids.map((id, i) => present(id, rng, `${i}:${id}`)).filter((p): p is Presented => !!p);
}

export function fromStored(s: StoredPresented): Presented | null {
  const item = s.item ?? getItem(s.id);
  if (!item) return null;
  return { key: s.key, item, order: s.order };
}

/** Index source (dans item.options) de la bonne réponse, exprimé en position d'affichage */
export function correctDisplayIndex(p: Presented): number {
  if (p.item.kind === 'mcq') return p.order.indexOf(0);
  if (p.item.kind === 'error') return p.item.err;
  return -1;
}

export function evaluate(p: Presented, answer: { choice?: number; text?: string }): boolean {
  if (p.item.kind === 'typed') return isTypedCorrect(answer.text ?? '', p.item.answers);
  if (answer.choice === undefined) return false;
  return answer.choice === correctDisplayIndex(p);
}

// ── Examens ─────────────────────────────────────────────────

export type ExamPart = 'grammar' | 'cloze' | 'vocab' | 'synonym' | 'theme' | 'reading' | 'error';

export interface ExamFormat {
  id: string;
  label: string;
  minutes: number;
  total: number;
  mix: Record<ExamPart, number>;
  description: string;
}

const MIX_45: Record<ExamPart, number> = { grammar: 17, cloze: 3, vocab: 5, synonym: 3, theme: 4, reading: 4, error: 4 };

export const EXAM_FORMATS: ExamFormat[] = [
  {
    id: 'short',
    label: 'Entraînement court',
    minutes: 8,
    total: 10,
    mix: { grammar: 5, cloze: 0, vocab: 1, synonym: 1, theme: 2, reading: 0, error: 1 },
    description: '10 questions en 8 minutes, pour s\'échauffer.',
  },
  {
    id: 'exam15',
    label: 'Examen 15 minutes',
    minutes: 15,
    total: 15,
    mix: { grammar: 8, cloze: 0, vocab: 2, synonym: 1, theme: 3, reading: 0, error: 1 },
    description: '15 questions : 8 de grammaire, 3 de vocabulaire, 3 de compréhension, 1 find the error.',
  },
  {
    id: 'exam30',
    label: 'Examen 30 minutes',
    minutes: 30,
    total: 30,
    mix: { grammar: 13, cloze: 2, vocab: 3, synonym: 2, theme: 3, reading: 4, error: 3 },
    description: '30 questions dont un texte de compréhension et un paragraphe à trous.',
  },
  {
    id: 'exam45',
    label: 'Examen 45 minutes',
    minutes: 45,
    total: 40,
    mix: MIX_45,
    description: '40 questions : 20 de grammaire, 8 de vocabulaire, 8 de compréhension, 4 find the error.',
  },
];

export function customFormat(total: number, minutes: number): ExamFormat {
  const parts = Object.keys(MIX_45) as ExamPart[];
  const sum = 40;
  const raw = parts.map((p) => ({ p, v: (MIX_45[p] / sum) * total }));
  const mix = Object.fromEntries(raw.map(({ p, v }) => [p, Math.floor(v)])) as Record<ExamPart, number>;
  let left = total - parts.reduce((a, p) => a + mix[p], 0);
  raw.sort((a, b) => (b.v % 1) - (a.v % 1));
  for (const { p } of raw) {
    if (left <= 0) break;
    mix[p] += 1;
    left -= 1;
  }
  if (total < 14) {
    mix.grammar += mix.cloze;
    mix.theme += mix.reading;
    mix.cloze = 0;
    mix.reading = 0;
  }
  return {
    id: 'custom',
    label: `Examen personnalisé`,
    minutes,
    total,
    mix,
    description: `${total} questions en ${minutes} minutes.`,
  };
}

function choosePassage(kind: 'reading' | 'cloze', stats: Record<string, ItemStat>, rng: Rng) {
  const candidates = PASSAGES.filter((p) => p.kind === kind);
  const scored = candidates.map((p) => {
    const seen = p.itemIds.filter((id) => stats[id]).length / p.itemIds.length;
    return { p, s: seen + rng() * 0.5 };
  });
  scored.sort((a, b) => a.s - b.s);
  return scored[0]?.p;
}

function orderedSubset(ids: string[], n: number, rng: Rng): string[] {
  if (n >= ids.length) return ids.slice();
  const keep = new Set(shuffle(ids, rng).slice(0, n));
  return ids.filter((id) => keep.has(id));
}

export function buildExam(format: ExamFormat, stats: Record<string, ItemStat>, rng: Rng = defaultRng): Presented[] {
  const m = format.mix;
  const take = (f: PracticeFilter, n: number) => (n > 0 ? pickIds(poolIds(f), n, 'smart', stats, rng) : []);

  const grammar = take({ cats: ['grammar'] }, m.grammar);
  let cloze: string[] = [];
  if (m.cloze > 0) {
    const p = choosePassage('cloze', stats, rng);
    if (p) cloze = orderedSubset(p.itemIds, m.cloze, rng);
  }
  const vocabCtx = take({ cats: ['vocab'], vocabModes: [] }, Math.ceil(m.vocab / 2));
  const genCount = m.vocab - vocabCtx.length;
  const vocabGen = genCount > 0 ? pickIds(allVocabIds(['ef', 'fe', 'df']), genCount, 'smart', stats, rng) : [];
  const vocab = [...vocabCtx, ...vocabGen];
  const synonym = take({ cats: ['synonym'] }, m.synonym);
  const error = take({ cats: ['error'] }, m.error);
  const theme = take({ cats: ['theme'] }, m.theme);
  let reading: string[] = [];
  if (m.reading > 0) {
    const p = choosePassage('reading', stats, rng);
    if (p) reading = orderedSubset(p.itemIds, m.reading, rng);
  }
  const ordered = [...grammar, ...cloze, ...vocab, ...synonym, ...error, ...theme, ...reading];
  return presentAll(ordered, rng);
}

export function sectionOf(item: Item): string {
  switch (item.cat) {
    case 'grammar':
      return 'Grammaire';
    case 'fill':
      return 'Textes à trous';
    case 'vocab':
      return 'Vocabulaire';
    case 'synonym':
      return 'Synonymes';
    case 'error':
      return 'Find the error';
    case 'theme':
      return 'Thèmes du cours';
    case 'reading':
      return 'Compréhension écrite';
  }
}

// ── Bilans ──────────────────────────────────────────────────

export function buildRecord(
  label: string,
  mode: 'practice' | 'exam',
  presented: Presented[],
  answers: (AnswerRecord | null)[],
  startedAt: number,
  now = Date.now(),
): SessionRecord {
  const byCat: Partial<Record<Cat, Tally>> = {};
  const byNotion: Record<string, Tally> = {};
  const byTheme: Record<string, Tally> = {};
  const wrong: string[] = [];
  let correct = 0;
  let answered = 0;
  presented.forEach((p, i) => {
    const a = answers[i];
    const ok = !!a?.correct;
    if (a) answered += 1;
    if (ok) correct += 1;
    else wrong.push(p.item.id);
    const bump = (rec: Record<string, Tally>, k: string | undefined) => {
      if (!k) return;
      const t = rec[k] ?? [0, 0];
      rec[k] = [t[0] + (ok ? 1 : 0), t[1] + 1];
    };
    bump(byCat as Record<string, Tally>, p.item.cat);
    bump(byNotion, p.item.notion);
    bump(byTheme, p.item.theme);
  });
  return {
    id: uid(),
    ts: now,
    mode,
    label,
    total: presented.length,
    correct,
    answered,
    durationSec: Math.max(0, Math.round((now - startedAt) / 1000)),
    byCat,
    byNotion,
    byTheme,
    wrong,
  };
}
