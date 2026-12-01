import type { Cat } from './types';
import { allVocabIds, itemMeta, STATIC_ITEMS } from './bank';
import type { ItemStat, StoreData } from './store';
import { isInErrorLog } from './sessions';
import { NOTIONS, NOTION_BY_ID } from '../data/notions';
import { THEMES, SET_BY_ID } from '../data/themes';
import { VOCAB } from '../data/vocab';
import { pct } from './text';

export const CAT_LABEL: Record<Cat, string> = {
  grammar: 'Grammaire',
  vocab: 'Vocabulaire',
  synonym: 'Synonymes',
  error: 'Find the error',
  fill: 'Textes à trous',
  reading: 'Compréhension',
  theme: 'Thèmes du cours',
};

export const CAT_ORDER: Cat[] = ['grammar', 'vocab', 'synonym', 'error', 'fill', 'reading', 'theme'];

export interface Agg {
  /** réponses données */ answers: number;
  ok: number;
  ko: number;
  /** questions différentes vues */ seen: number;
  /** questions dont la dernière réponse est juste */ lastOk: number;
}

const emptyAgg = (): Agg => ({ answers: 0, ok: 0, ko: 0, seen: 0, lastOk: 0 });

function add(a: Agg, s: ItemStat) {
  a.answers += s.s;
  a.ok += s.ok;
  a.ko += s.ko;
  a.seen += 1;
  if (s.last === 1) a.lastOk += 1;
}

export interface Overview {
  total: Agg;
  byCat: Record<Cat, Agg>;
  byNotion: Record<string, Agg>;
  byTheme: Record<string, Agg>;
}

export function overview(items: Record<string, ItemStat>): Overview {
  const total = emptyAgg();
  const byCat = Object.fromEntries(CAT_ORDER.map((c) => [c, emptyAgg()])) as Record<Cat, Agg>;
  const byNotion: Record<string, Agg> = {};
  const byTheme: Record<string, Agg> = {};
  for (const [id, s] of Object.entries(items)) {
    const m = itemMeta(id);
    if (!m) continue;
    add(total, s);
    add(byCat[m.cat], s);
    if (m.notion) add((byNotion[m.notion] ??= emptyAgg()), s);
    if (m.theme) add((byTheme[m.theme] ??= emptyAgg()), s);
  }
  return { total, byCat, byNotion, byTheme };
}

export const accuracy = (a: Agg | undefined) => (a && a.answers > 0 ? pct(a.ok, a.answers) : 0);

// ── Maîtrise des notions ────────────────────────────────────

const NOTION_TOTALS: Record<string, number> = {};
for (const it of STATIC_ITEMS) if (it.notion) NOTION_TOTALS[it.notion] = (NOTION_TOTALS[it.notion] ?? 0) + 1;

const THEME_TOTALS: Record<string, number> = {};
for (const it of STATIC_ITEMS) if (it.theme) THEME_TOTALS[it.theme] = (THEME_TOTALS[it.theme] ?? 0) + 1;

export function notionTotal(id: string) {
  return NOTION_TOTALS[id] ?? 0;
}
export function themeTotal(id: string) {
  return THEME_TOTALS[id] ?? 0;
}

/** 0 = pas commencé, 1 = à travailler, 2 = en progrès, 3 = solide, 4 = maîtrisé */
export type MasteryLevel = 0 | 1 | 2 | 3 | 4;

export interface Mastery {
  total: number;
  seen: number;
  lastOk: number;
  accuracy: number;
  /** % de la banque réussie à la dernière tentative */
  score: number;
  level: MasteryLevel;
}

export function mastery(agg: Agg | undefined, total: number): Mastery {
  const a = agg ?? emptyAgg();
  const score = total > 0 ? Math.round((a.lastOk / total) * 100) : 0;
  const acc = accuracy(a);
  let level: MasteryLevel = 0;
  if (a.seen > 0) {
    if (acc < 55 && a.seen >= 2) level = 1;
    else if (score >= 85) level = 4;
    else if (score >= 60) level = 3;
    else level = 2;
    if (acc < 55 && a.seen >= 2) level = 1;
  }
  return { total, seen: a.seen, lastOk: a.lastOk, accuracy: acc, score, level };
}

export const MASTERY_LABEL: Record<MasteryLevel, string> = {
  0: 'Pas commencé',
  1: 'À retravailler',
  2: 'En progrès',
  3: 'Solide',
  4: 'Maîtrisé',
};

// ── Points forts / points faibles ───────────────────────────

export interface Ranked {
  kind: 'notion' | 'theme';
  id: string;
  label: string;
  accuracy: number;
  answers: number;
}

export function strengthsAndWeaknesses(ov: Overview, minAnswers = 4) {
  const rows: Ranked[] = [];
  for (const n of NOTIONS) {
    const a = ov.byNotion[n.id];
    if (a && a.answers >= minAnswers) rows.push({ kind: 'notion', id: n.id, label: n.title, accuracy: accuracy(a), answers: a.answers });
  }
  for (const [id, a] of Object.entries(ov.byTheme)) {
    if (a.answers < minAnswers) continue;
    const set = SET_BY_ID[id];
    if (set) rows.push({ kind: 'theme', id, label: set.title, accuracy: accuracy(a), answers: a.answers });
  }
  const strengths = rows.filter((r) => r.accuracy >= 75).sort((a, b) => b.accuracy - a.accuracy || b.answers - a.answers).slice(0, 4);
  const weaknesses = rows.filter((r) => r.accuracy < 70).sort((a, b) => a.accuracy - b.accuracy || b.answers - a.answers).slice(0, 4);
  return { strengths, weaknesses };
}

// ── Journal des erreurs ─────────────────────────────────────

export function errorLogIds(items: Record<string, ItemStat>): string[] {
  return Object.entries(items)
    .filter(([id, s]) => isInErrorLog(s) && itemMeta(id))
    .sort((a, b) => (b[1].kt ?? 0) - (a[1].kt ?? 0))
    .map(([id]) => id);
}

export function masteredFromErrors(items: Record<string, ItemStat>): number {
  return Object.values(items).filter((s) => s.ko > 0 && s.st >= 2).length;
}

export interface ErrorGroup {
  key: string;
  label: string;
  kind: 'notion' | 'theme' | 'cat';
  ids: string[];
  errors: number;
}

/** Regroupe les erreurs en attente par notion (grammaire) ou par thème / catégorie */
export function groupErrors(items: Record<string, ItemStat>): ErrorGroup[] {
  const groups = new Map<string, ErrorGroup>();
  for (const id of errorLogIds(items)) {
    const m = itemMeta(id)!;
    let key: string;
    let label: string;
    let kind: ErrorGroup['kind'];
    if (m.notion && NOTION_BY_ID[m.notion]) {
      key = `n:${m.notion}`;
      label = NOTION_BY_ID[m.notion].title;
      kind = 'notion';
    } else if (m.theme && SET_BY_ID[m.theme]) {
      key = `t:${m.theme}`;
      label = `${SET_BY_ID[m.theme].title} (${CAT_LABEL[m.cat].toLowerCase()})`;
      kind = 'theme';
    } else {
      key = `c:${m.cat}`;
      label = CAT_LABEL[m.cat];
      kind = 'cat';
    }
    const g = groups.get(key) ?? { key, label, kind, ids: [], errors: 0 };
    g.ids.push(id);
    g.errors += items[id].ko;
    groups.set(key, g);
  }
  return [...groups.values()].sort((a, b) => b.errors - a.errors || b.ids.length - a.ids.length);
}

/** Les notions qui concentrent le plus d'erreurs (toutes périodes) */
export function topErrorNotions(items: Record<string, ItemStat>, n = 3) {
  const count: Record<string, number> = {};
  for (const [id, s] of Object.entries(items)) {
    if (s.ko === 0) continue;
    const m = itemMeta(id);
    const key = m?.notion ?? (m ? `cat:${m.cat}` : undefined);
    if (key) count[key] = (count[key] ?? 0) + s.ko;
  }
  return Object.entries(count)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([key, errors]) => ({
      key,
      errors,
      label: key.startsWith('cat:') ? CAT_LABEL[key.slice(4) as Cat] : NOTION_BY_ID[key]?.title ?? key,
      notion: key.startsWith('cat:') ? undefined : key,
    }));
}

// ── Vocabulaire ─────────────────────────────────────────────

export function vocabSetProgress(setId: string, items: Record<string, ItemStat>, cards: StoreData['cards']) {
  const entries = VOCAB.filter((v) => v.theme === setId);
  let known = 0;
  let practised = 0;
  for (const e of entries) {
    const ids = (['ef', 'fe', 'df'] as const).map((m) => `vo-${m}-${e.id}`);
    const lastOk = ids.some((id) => items[id]?.last === 1);
    if (ids.some((id) => items[id])) practised += 1;
    if (cards[e.id] === 'known' || lastOk) known += 1;
  }
  return { total: entries.length, known, practised };
}

// ── Couverture globale ──────────────────────────────────────

export function coverage(items: Record<string, ItemStat>) {
  const staticSeen = STATIC_ITEMS.filter((i) => items[i.id]).length;
  return { seen: staticSeen, total: STATIC_ITEMS.length, pct: pct(staticSeen, STATIC_ITEMS.length) };
}

/** Niveau de préparation global : moyenne des scores de maîtrise des notions et des thèmes */
export function readiness(ov: Overview) {
  const notionScores = NOTIONS.map((n) => mastery(ov.byNotion[n.id], notionTotal(n.id)).score);
  const themeScores = THEMES.map((t) => mastery(ov.byTheme[t.id], themeTotal(t.id)).score);
  const all = [...notionScores, ...themeScores];
  return Math.round(all.reduce((a, b) => a + b, 0) / all.length);
}
