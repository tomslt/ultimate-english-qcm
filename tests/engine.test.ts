import { describe, expect, it, beforeEach } from 'vitest';
import { permutation, seeded, shuffle } from '../src/lib/random';
import { isTypedCorrect, normalizeAnswer } from '../src/lib/text';
import { STATIC_ITEMS, ITEM_BY_ID, allVocabIds, getItem, itemMeta, PASSAGES } from '../src/lib/bank';
import {
  buildExam,
  buildRecord,
  correctDisplayIndex,
  customFormat,
  evaluate,
  EXAM_FORMATS,
  isInErrorLog,
  pickBalanced,
  pickIds,
  poolIds,
  present,
} from '../src/lib/sessions';
import { compatible } from '../src/lib/vocabGen';
import { VOCAB_BY_ID } from '../src/data/vocab';
import { __setStateForTests, emptyState, getState, recordAnswer } from '../src/lib/store';
import { errorLogIds, mastery, overview, notionTotal } from '../src/lib/stats';
import type { ItemStat } from '../src/lib/store';

describe('aléatoire', () => {
  it('le mélange garde tous les éléments', () => {
    const a = [1, 2, 3, 4, 5, 6];
    expect(shuffle(a, seeded(3)).sort()).toEqual(a);
    expect(permutation(4, seeded(9)).sort()).toEqual([0, 1, 2, 3]);
  });
  it('la bonne réponse change de position selon les tirages', () => {
    const it0 = STATIC_ITEMS.find((i) => i.kind === 'mcq' && !i.passage)!;
    const positions = new Set<number>();
    for (let s = 1; s < 40; s++) positions.add(correctDisplayIndex(present(it0.id, seeded(s))!));
    expect(positions.size).toBe(4);
  });
});

describe('saisie libre', () => {
  it('tolère la casse, les apostrophes typographiques et la ponctuation finale', () => {
    expect(normalizeAnswer('  Has Worked. ')).toBe('has worked');
    expect(isTypedCorrect("can’t have", ["can't have"])).toBe(true);
    expect(isTypedCorrect('Despite', ['despite', 'in spite of'])).toBe(true);
    expect(isTypedCorrect('since', ['for'])).toBe(false);
    expect(isTypedCorrect('', ['for'])).toBe(false);
  });
});

describe('correction', () => {
  it('QCM : la bonne option affichée est options[0]', () => {
    for (const it of STATIC_ITEMS.filter((i) => i.kind === 'mcq').slice(0, 50)) {
      const p = present(it.id, seeded(7))!;
      const right = correctDisplayIndex(p);
      expect(p.item.kind === 'mcq' && p.item.options[p.order[right]]).toBe(it.kind === 'mcq' && it.options[0]);
      expect(evaluate(p, { choice: right })).toBe(true);
      expect(evaluate(p, { choice: (right + 1) % 4 })).toBe(false);
    }
  });
  it('find the error : la partie fautive est la bonne réponse, sans mélange', () => {
    const it = STATIC_ITEMS.find((i) => i.kind === 'error')!;
    const p = present(it.id)!;
    expect(p.order).toEqual([0, 1, 2, 3]);
    expect(evaluate(p, { choice: it.kind === 'error' ? it.err : -1 })).toBe(true);
  });
  it('saisie libre : toutes les réponses acceptées sont justes', () => {
    for (const it of STATIC_ITEMS.filter((i) => i.kind === 'typed')) {
      const p = present(it.id)!;
      if (it.kind !== 'typed') continue;
      for (const a of it.answers) expect(evaluate(p, { text: a })).toBe(true);
    }
  });
});

describe('vocabulaire généré', () => {
  it('jamais deux synonymes ni deux traductions identiques dans un même QCM', () => {
    const rng = seeded(11);
    for (const id of allVocabIds().slice(0, 400)) {
      const it = getItem(id, rng)!;
      expect(it.kind).toBe('mcq');
      if (it.kind !== 'mcq') continue;
      expect(new Set(it.options.map(normalizeAnswer)).size).toBe(4);
    }
    expect(compatible(VOCAB_BY_ID['fire'], VOCAB_BY_ID['dismiss'])).toBe(false);
    expect(compatible(VOCAB_BY_ID['teleworking'], VOCAB_BY_ID['telecommuting'])).toBe(false);
    expect(compatible(VOCAB_BY_ID['merge'], VOCAB_BY_ID['merger'])).toBe(false);
  });
});

describe('sélection des questions', () => {
  it('une série ne contient jamais deux questions sur le même mot', () => {
    const ids = pickIds(allVocabIds(['ef', 'fe', 'df']), 200, 'random', {}, seeded(5));
    const entries = ids.map((id) => id.replace(/^vo-(ef|fe|df)-/, ''));
    expect(new Set(entries).size).toBe(entries.length);
  });
  it('les questions jamais vues passent avant les autres', () => {
    const ids = poolIds({ cats: ['grammar'] });
    const stats: Record<string, ItemStat> = {};
    ids.slice(0, ids.length - 5).forEach((id) => (stats[id] = { s: 1, ok: 1, ko: 0, st: 3, t: 1, last: 1 }));
    const picked = pickIds(ids, 5, 'smart', stats, seeded(2));
    expect(picked.every((id) => !stats[id])).toBe(true);
  });
  it('« Mes erreurs » ne tire que des erreurs en attente', () => {
    const ids = poolIds({ cats: ['grammar'] });
    const stats: Record<string, ItemStat> = { [ids[0]]: { s: 1, ok: 0, ko: 1, st: 0, t: 1, kt: 1, last: 0 } };
    expect(pickIds(ids, 10, 'errors', stats)).toEqual([ids[0]]);
  });
  it('une série mélangée reste équilibrée (la grammaire n\'est pas noyée par le vocabulaire)', () => {
    const ids = pickBalanced({ cats: ['grammar', 'vocab', 'synonym', 'theme'] }, 20, 'smart', {}, seeded(4));
    const cats = ids.map((id) => itemMeta(id)!.cat);
    expect(ids.length).toBe(20);
    expect(cats.filter((c) => c === 'grammar').length).toBeGreaterThanOrEqual(10);
    expect(cats.filter((c) => c === 'vocab').length).toBeLessThanOrEqual(5);
    expect(new Set(cats).size).toBe(4);
  });
  it('le mode progressif range les questions par niveau', () => {
    const ids = pickBalanced({ cats: ['grammar'] }, 30, 'random', {}, seeded(8), true);
    const lv = ids.map((id) => itemMeta(id)!.lvl);
    expect([...lv].sort()).toEqual(lv);
  });
});

describe('examens', () => {
  it('chaque format produit exactement le nombre de questions annoncé, sans doublon', () => {
    for (const f of [...EXAM_FORMATS, customFormat(50, 40), customFormat(10, 5)]) {
      for (let s = 1; s <= 5; s++) {
        const exam = buildExam(f, {}, seeded(s));
        expect(exam.length).toBe(f.total);
        expect(new Set(exam.map((p) => p.item.id)).size).toBe(f.total);
      }
    }
  });
  it("l'examen de 45 minutes respecte la répartition 20 / 8 / 8 / 4", () => {
    const exam = buildExam(EXAM_FORMATS.find((f) => f.id === 'exam45')!, {}, seeded(3));
    const count = (pred: (c: string) => boolean) => exam.filter((p) => pred(p.item.cat)).length;
    expect(count((c) => c === 'grammar' || c === 'fill')).toBe(20);
    expect(count((c) => c === 'vocab' || c === 'synonym')).toBe(8);
    expect(count((c) => c === 'theme' || c === 'reading')).toBe(8);
    expect(count((c) => c === 'error')).toBe(4);
  });
  it('les questions de lecture d\'un examen viennent du même texte, dans l\'ordre', () => {
    const exam = buildExam(EXAM_FORMATS.find((f) => f.id === 'exam30')!, {}, seeded(6));
    const reading = exam.filter((p) => p.item.cat === 'reading');
    const passages = new Set(reading.map((p) => p.item.kind === 'mcq' && p.item.passage));
    expect(passages.size).toBe(1);
    const order = PASSAGES.find((p) => passages.has(p.id))!.itemIds;
    const idx = reading.map((p) => order.indexOf(p.item.id));
    expect([...idx].sort((a, b) => a - b)).toEqual(idx);
  });
});

describe('progression et journal des erreurs', () => {
  beforeEach(() => __setStateForTests(emptyState()));
  it('une erreur sort du journal après deux bonnes réponses de suite', () => {
    const id = STATIC_ITEMS[0].id;
    recordAnswer(id, false);
    expect(errorLogIds(getState().items)).toEqual([id]);
    recordAnswer(id, true);
    expect(isInErrorLog(getState().items[id])).toBe(true);
    recordAnswer(id, true);
    expect(errorLogIds(getState().items)).toEqual([]);
    recordAnswer(id, false);
    expect(errorLogIds(getState().items)).toEqual([id]);
  });
  it('la maîtrise ne monte qu\'avec des réponses justes', () => {
    const notion = 'present-perfect';
    const ids = STATIC_ITEMS.filter((i) => i.notion === notion).map((i) => i.id);
    ids.forEach((id) => recordAnswer(id, false));
    let m = mastery(overview(getState().items).byNotion[notion], notionTotal(notion));
    expect(m.score).toBe(0);
    expect(m.level).toBe(1);
    ids.forEach((id) => recordAnswer(id, true));
    m = mastery(overview(getState().items).byNotion[notion], notionTotal(notion));
    expect(m.score).toBe(100);
  });
  it('le bilan compte les réponses par type et par notion', () => {
    const p1 = present('g-pp-1')!;
    const p2 = present('syn-1')!;
    const rec = buildRecord('test', 'practice', [p1, p2], [{ key: p1.key, itemId: p1.item.id, choice: correctDisplayIndex(p1), correct: true }, null], Date.now() - 5000);
    expect(rec.correct).toBe(1);
    expect(rec.total).toBe(2);
    expect(rec.byCat.grammar).toEqual([1, 1]);
    expect(rec.byCat.synonym).toEqual([0, 1]);
    expect(rec.byNotion['present-perfect']).toEqual([1, 1]);
    expect(rec.wrong).toEqual(['syn-1']);
  });
});

describe('textes', () => {
  it('chaque trou de paragraphe a une phrase avec un seul blanc', () => {
    for (const it of STATIC_ITEMS.filter((i) => i.kind === 'mcq' && i.passage?.startsWith('cz-'))) {
      if (it.kind !== 'mcq') continue;
      expect(it.prompt.split('___').length - 1).toBe(1);
      expect(it.prompt).not.toMatch(/\[\[/);
    }
  });
  it('toutes les questions de texte renvoient à un texte existant', () => {
    for (const it of STATIC_ITEMS) if (it.kind === 'mcq' && it.passage) expect(PASSAGES.some((p) => p.id === it.passage)).toBe(true);
    expect(ITEM_BY_ID.size).toBe(STATIC_ITEMS.length);
  });
});
