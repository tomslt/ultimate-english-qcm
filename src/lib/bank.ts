import { TENSES } from '../data/grammar/tenses';
import { STRUCTURES } from '../data/grammar/structures';
import { WORDS } from '../data/grammar/words';
import { LINKS } from '../data/grammar/links';
import { SYNONYMS } from '../data/synonyms';
import { VOCAB_CONTEXT } from '../data/vocabContext';
import { THEME_QUIZ } from '../data/themeQuiz';
import { ERRORS } from '../data/errors';
import { TYPED } from '../data/typed';
import { CLOZE_ITEMS, CLOZE_PASSAGES } from '../data/cloze';
import { READING_ITEMS, READING_PASSAGES } from '../data/reading';
import { VOCAB, VOCAB_BY_ID } from '../data/vocab';
import type { Cat, Item, Level, Passage, Src } from './types';
import { makeVocabItem, type VocabMode } from './vocabGen';
import { defaultRng, type Rng } from './random';

export const GRAMMAR_ITEMS: Item[] = [...TENSES, ...STRUCTURES, ...WORDS, ...LINKS];

export const STATIC_ITEMS: Item[] = [
  ...GRAMMAR_ITEMS,
  ...SYNONYMS,
  ...VOCAB_CONTEXT,
  ...THEME_QUIZ,
  ...ERRORS,
  ...TYPED,
  ...CLOZE_ITEMS,
  ...READING_ITEMS,
];

export const ITEM_BY_ID: Map<string, Item> = new Map(STATIC_ITEMS.map((i) => [i.id, i]));

export const PASSAGES: Passage[] = [...CLOZE_PASSAGES, ...READING_PASSAGES];
export const PASSAGE_BY_ID: Map<string, Passage> = new Map(PASSAGES.map((p) => [p.id, p]));

export const VOCAB_MODE_LEVEL: Record<VocabMode, Level> = { ef: 1, fe: 2, df: 3 };

export function vocabId(entryId: string, mode: VocabMode) {
  return `vo-${mode}-${entryId}`;
}

export function parseVocabId(id: string): { mode: VocabMode; entryId: string } | null {
  const m = /^vo-(ef|fe|df)-(.+)$/.exec(id);
  if (!m) return null;
  return { mode: m[1] as VocabMode, entryId: m[2] };
}

/** Toutes les questions de vocabulaire générables (ids virtuels) */
export function allVocabIds(modes: VocabMode[] = ['ef', 'fe', 'df'], themes?: string[]): string[] {
  const out: string[] = [];
  for (const v of VOCAB) {
    if (themes && !themes.includes(v.theme)) continue;
    for (const m of modes) {
      if (m === 'df' && !v.def) continue;
      out.push(vocabId(v.id, m));
    }
  }
  return out;
}

export interface ItemMeta {
  cat: Cat;
  lvl: Level;
  src: Src;
  notion?: string;
  theme?: string;
  kind: Item['kind'];
  passage?: string;
}

const metaCache = new Map<string, ItemMeta>();

/** Métadonnées d'une question sans générer ses distracteurs */
export function itemMeta(id: string): ItemMeta | null {
  const cached = metaCache.get(id);
  if (cached) return cached;
  const it = ITEM_BY_ID.get(id);
  let meta: ItemMeta | null = null;
  if (it) {
    meta = { cat: it.cat, lvl: it.lvl, src: it.src, notion: it.notion, theme: it.theme, kind: it.kind, passage: it.kind === 'mcq' ? it.passage : undefined };
  } else {
    const p = parseVocabId(id);
    const e = p && VOCAB_BY_ID[p.entryId];
    if (p && e) meta = { cat: 'vocab', lvl: VOCAB_MODE_LEVEL[p.mode], src: e.src, theme: e.theme, kind: 'mcq' };
  }
  if (meta) metaCache.set(id, meta);
  return meta;
}

/** Renvoie la question (les questions de vocabulaire sont générées avec de nouveaux distracteurs) */
export function getItem(id: string, rng: Rng = defaultRng): Item | null {
  const it = ITEM_BY_ID.get(id);
  if (it) return it;
  const p = parseVocabId(id);
  if (!p) return null;
  const e = VOCAB_BY_ID[p.entryId];
  if (!e) return null;
  return makeVocabItem(e, p.mode, rng);
}

export function passageItemIds(passageId: string): string[] {
  return PASSAGE_BY_ID.get(passageId)?.itemIds ?? [];
}

export const BANK_COUNTS = {
  grammar: GRAMMAR_ITEMS.length,
  vocabContext: VOCAB_CONTEXT.length,
  vocabEntries: VOCAB.length,
  vocabGenerated: allVocabIds().length,
  synonym: SYNONYMS.length,
  theme: THEME_QUIZ.length,
  error: ERRORS.length,
  typed: TYPED.length,
  cloze: CLOZE_ITEMS.length,
  clozeTexts: CLOZE_PASSAGES.length,
  reading: READING_ITEMS.length,
  readingTexts: READING_PASSAGES.length,
};

export const TOTAL_STATIC = STATIC_ITEMS.length;
