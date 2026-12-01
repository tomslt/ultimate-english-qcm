import { useSyncExternalStore } from 'react';
import type { AnswerRecord, Cat, Item, Presented } from './types';

// ─────────────────────────────────────────────────────────────
// Sauvegarde locale (localStorage), versionnée, tolérante aux erreurs.
// Si le navigateur bloque le stockage, l'app fonctionne en mémoire.
// ─────────────────────────────────────────────────────────────

const KEY = 'ueq:v1';

export interface ItemStat {
  /** nombre de réponses */ s: number;
  ok: number;
  ko: number;
  /** bonnes réponses consécutives depuis la dernière erreur */ st: number;
  /** dernière réponse (timestamp) */ t: number;
  /** dernière erreur (timestamp) */ kt?: number;
  /** dernière réponse juste (1) ou fausse (0) */ last: 0 | 1;
}

export type Tally = [number, number]; // [justes, total]

export interface SessionRecord {
  id: string;
  ts: number;
  mode: 'practice' | 'exam';
  label: string;
  total: number;
  correct: number;
  answered: number;
  durationSec: number;
  byCat: Partial<Record<Cat, Tally>>;
  byNotion: Record<string, Tally>;
  byTheme: Record<string, Tally>;
  wrong: string[];
}

/** Question sérialisée : l'item complet n'est gardé que pour les questions générées (vocabulaire) */
export interface StoredPresented {
  key: string;
  id: string;
  order: number[];
  item?: Item;
}

export interface ReviewData {
  presented: StoredPresented[];
  answers: (AnswerRecord | null)[];
}

export interface ActiveRun {
  id: string;
  kind: 'practice' | 'exam';
  label: string;
  /** chemin de retour */
  back: string;
  startedAt: number;
  /** examen : heure limite (ms) */
  deadline?: number;
  minutes?: number;
  /** correction : immédiate (practice) ou à la fin */
  feedback: 'instant' | 'end';
  presented: StoredPresented[];
  answers: (AnswerRecord | null)[];
  flags: boolean[];
  current: number;
  /** réglages pour relancer une série identique */
  preset?: string;
  /** identifiant du bilan enregistré une fois la série terminée */
  recordId?: string;
}

export interface StoreData {
  v: 1;
  items: Record<string, ItemStat>;
  sessions: SessionRecord[];
  reviews: Record<string, ReviewData>;
  plan: Record<string, boolean>;
  cards: Record<string, 'known' | 'review'>;
  active: { practice?: ActiveRun; exam?: ActiveRun };
  settings: { examDate?: string };
}

const empty = (): StoreData => ({
  v: 1,
  items: {},
  sessions: [],
  reviews: {},
  plan: {},
  cards: {},
  active: {},
  settings: {},
});

let persistent = true;
let state: StoreData = load();
const listeners = new Set<() => void>();

function load(): StoreData {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    if (!raw) return empty();
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.v !== 1) return empty();
    return { ...empty(), ...parsed, active: parsed.active ?? {}, settings: parsed.settings ?? {} };
  } catch {
    persistent = false;
    return empty();
  }
}

function save() {
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(state));
    persistent = true;
  } catch {
    persistent = false;
  }
}

function set(next: StoreData) {
  state = next;
  save();
  listeners.forEach((l) => l());
}

export function getState(): StoreData {
  return state;
}

export function isPersistent(): boolean {
  return persistent;
}

export function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useStoreState(): StoreData {
  return useSyncExternalStore(subscribe, getState, getState);
}

// ── Mises à jour ─────────────────────────────────────────────

export function recordAnswer(itemId: string, correct: boolean, now = Date.now()) {
  const prev = state.items[itemId];
  const st: ItemStat = prev
    ? { ...prev }
    : { s: 0, ok: 0, ko: 0, st: 0, t: 0, last: 0 };
  st.s += 1;
  st.t = now;
  if (correct) {
    st.ok += 1;
    st.st += 1;
    st.last = 1;
  } else {
    st.ko += 1;
    st.st = 0;
    st.kt = now;
    st.last = 0;
  }
  set({ ...state, items: { ...state.items, [itemId]: st } });
}

const MAX_SESSIONS = 300;
const MAX_REVIEWS = 12;

export function addSession(rec: SessionRecord, review?: ReviewData) {
  const sessions = [...state.sessions, rec].slice(-MAX_SESSIONS);
  let reviews = state.reviews;
  if (review) {
    reviews = { ...reviews, [rec.id]: review };
    const keys = Object.keys(reviews);
    if (keys.length > MAX_REVIEWS) {
      const keep = new Set(sessions.filter((s) => reviews[s.id]).slice(-MAX_REVIEWS).map((s) => s.id));
      reviews = Object.fromEntries(Object.entries(reviews).filter(([k]) => keep.has(k)));
    }
  }
  set({ ...state, sessions, reviews });
}

export function setActive(kind: 'practice' | 'exam', run: ActiveRun | undefined) {
  set({ ...state, active: { ...state.active, [kind]: run } });
}

export function patchActive(kind: 'practice' | 'exam', patch: Partial<ActiveRun>) {
  const cur = state.active[kind];
  if (!cur) return;
  set({ ...state, active: { ...state.active, [kind]: { ...cur, ...patch } } });
}

export function togglePlan(id: string) {
  set({ ...state, plan: { ...state.plan, [id]: !state.plan[id] } });
}

export function setCard(id: string, status: 'known' | 'review' | null) {
  const cards = { ...state.cards };
  if (status) cards[id] = status;
  else delete cards[id];
  set({ ...state, cards });
}

export function setSetting<K extends keyof StoreData['settings']>(key: K, value: StoreData['settings'][K]) {
  set({ ...state, settings: { ...state.settings, [key]: value } });
}

export function resetAll() {
  set(empty());
}

export function exportJSON(): string {
  return JSON.stringify(state);
}

export function importJSON(raw: string): boolean {
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.v !== 1 || typeof parsed.items !== 'object') return false;
    set({ ...empty(), ...parsed, active: {} });
    return true;
  } catch {
    return false;
  }
}

// ── Sérialisation des questions présentées ──────────────────

export function toStored(p: Presented): StoredPresented {
  const generated = p.item.id.startsWith('vo-');
  return { key: p.key, id: p.item.id, order: p.order, ...(generated ? { item: p.item } : {}) };
}

/** Pour les tests : remplace l'état en mémoire */
export function __setStateForTests(next: StoreData) {
  state = next;
  listeners.forEach((l) => l());
}

export { empty as emptyState };
