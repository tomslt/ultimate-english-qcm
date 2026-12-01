/* Contrôle qualité automatique de la banque de questions.
   Usage : npm run validate  (sortie non nulle en cas d'erreur bloquante) */
import { STATIC_ITEMS, PASSAGES, allVocabIds, getItem, BANK_COUNTS } from '../src/lib/bank';
import { NOTIONS, NOTION_BY_ID } from '../src/data/notions';
import { SET_BY_ID, THEMES } from '../src/data/themes';
import { VOCAB } from '../src/data/vocab';
import { pickDistractors } from '../src/lib/vocabGen';
import { normalizeAnswer } from '../src/lib/text';
import { seeded } from '../src/lib/random';
import { EXAM_FORMATS, buildExam, customFormat } from '../src/lib/sessions';

const errors: string[] = [];
const warnings: string[] = [];
const err = (m: string) => errors.push(m);
const warn = (m: string) => warnings.push(m);

// 1. Identifiants uniques
const ids = new Set<string>();
for (const it of STATIC_ITEMS) {
  if (ids.has(it.id)) err(`Identifiant en double : ${it.id}`);
  ids.add(it.id);
}

// 2. Contrôles par type
const promptsSeen = new Map<string, string>();
for (const it of STATIC_ITEMS) {
  if (it.notion && !NOTION_BY_ID[it.notion]) err(`${it.id} : notion inconnue ${it.notion}`);
  if (it.theme && !SET_BY_ID[it.theme]) err(`${it.id} : thème inconnu ${it.theme}`);
  if (it.cat === 'grammar' && !it.notion) err(`${it.id} : question de grammaire sans notion`);
  if (it.kind === 'mcq') {
    if (it.options.length !== 4) err(`${it.id} : ${it.options.length} options au lieu de 4`);
    const norm = it.options.map(normalizeAnswer);
    if (new Set(norm).size !== norm.length) err(`${it.id} : options en double (${it.options.join(' | ')})`);
    if (!it.exp?.trim()) err(`${it.id} : explication manquante`);
    if (it.why && it.why.length > it.options.length - 1) err(`${it.id} : trop d'explications de pièges`);
    if (it.cat === 'grammar' && (!it.why || it.why.length < 3)) warn(`${it.id} : pièges non expliqués`);
    if (!it.passage) {
      const key = `${it.cat}|${normalizeAnswer(it.prompt)}|${normalizeAnswer(it.ctx ?? '')}`;
      if (promptsSeen.has(key)) err(`${it.id} : même énoncé que ${promptsSeen.get(key)}`);
      promptsSeen.set(key, it.id);
    }
    if (it.prompt.includes('___')) {
      const filled = it.prompt.replace('___', it.options[0]);
      if (/\s{2,}/.test(filled)) warn(`${it.id} : double espace après remplissage`);
    }
  }
  if (it.kind === 'error') {
    if (it.parts.length !== 4) err(`${it.id} : il faut 4 parties`);
    if (normalizeAnswer(it.parts[it.err]) === normalizeAnswer(it.fix)) err(`${it.id} : la correction est identique à la partie fautive`);
    const c = it.check;
    if (!c || c.options.length < 2) err(`${it.id} : question de vérification invalide`);
    else if (new Set(c.options.map(normalizeAnswer)).size !== c.options.length) err(`${it.id} : options de vérification en double`);
  }
  if (it.kind === 'typed') {
    if (!it.prompt.includes('___')) err(`${it.id} : pas de trou dans l'énoncé`);
    if (!it.answers.length) err(`${it.id} : aucune réponse acceptée`);
  }
}

// 3. Textes
for (const p of PASSAGES) {
  const text = p.paragraphs.join(' ');
  if (p.kind === 'cloze') {
    const markers = text.match(/\[\[\d+\]\]/g) ?? [];
    if (markers.length !== p.itemIds.length) err(`${p.id} : ${markers.length} trous pour ${p.itemIds.length} questions`);
    if (/\{\{|\}\}/.test(text)) err(`${p.id} : accolades non converties`);
  }
  for (const id of p.itemIds) if (!ids.has(id)) err(`${p.id} : question manquante ${id}`);
  const words = text.split(/\s+/).length;
  if (p.kind === 'reading' && words < 200) warn(`${p.id} : texte court (${words} mots)`);
}

// 4. Vocabulaire généré
const rng = seeded(42);
let thin = 0;
for (const v of VOCAB) {
  const d = pickDistractors(v, rng);
  if (d.length < 3) {
    thin += 1;
    err(`Vocabulaire ${v.id} : seulement ${d.length} distracteurs`);
  }
}
for (const id of allVocabIds()) {
  const it = getItem(id, rng);
  if (!it || it.kind !== 'mcq') {
    err(`Vocabulaire ${id} : génération impossible`);
    continue;
  }
  const norm = it.options.map(normalizeAnswer);
  if (new Set(norm).size !== norm.length) err(`${id} : options en double`);
}
const enSeen = new Map<string, string>();
for (const v of VOCAB) {
  const k = normalizeAnswer(v.en);
  if (enSeen.has(k)) warn(`Vocabulaire en double : ${v.en} (${enSeen.get(k)} / ${v.theme})`);
  enSeen.set(k, v.theme);
}

// 5. Examens
for (const f of [...EXAM_FORMATS, customFormat(25, 20), customFormat(12, 10)]) {
  for (let s = 0; s < 20; s++) {
    const exam = buildExam(f, {}, seeded(s + 1));
    if (exam.length !== f.total) err(`Examen ${f.id} (graine ${s + 1}) : ${exam.length} questions au lieu de ${f.total}`);
    const keys = new Set(exam.map((p) => p.item.id));
    if (keys.size !== exam.length) err(`Examen ${f.id} : question en double`);
  }
}

// 6. Rapport
const errorPos = [0, 0, 0, 0];
STATIC_ITEMS.forEach((it) => it.kind === 'error' && errorPos[it.err]++);
const levels: Record<string, number> = {};
STATIC_ITEMS.forEach((it) => (levels[it.lvl] = (levels[it.lvl] ?? 0) + 1));
const perNotion = NOTIONS.map((n) => `${n.id}: ${STATIC_ITEMS.filter((i) => i.notion === n.id).length}`);
const perTheme = THEMES.map((t) => `${t.id}: ${STATIC_ITEMS.filter((i) => i.theme === t.id).length}`);
const src = { S: STATIC_ITEMS.filter((i) => i.src === 'S').length, E: STATIC_ITEMS.filter((i) => i.src === 'E').length };

console.log('── Banque ──');
console.log(BANK_COUNTS);
console.log('Questions fixes :', STATIC_ITEMS.length, '| origine', src);
console.log('Niveaux :', levels);
console.log('Find the error, position de l\'erreur A/B/C/D :', errorPos.join(' / '));
console.log('Par notion :', perNotion.join(', '));
console.log('Par thème :', perTheme.join(', '));
console.log(`Vocabulaire : ${VOCAB.length} entrées, ${thin} avec moins de 3 distracteurs`);
if (warnings.length) {
  console.log(`\n${warnings.length} avertissement(s) :`);
  warnings.slice(0, 40).forEach((w) => console.log('  ·', w));
}
if (errors.length) {
  console.log(`\n${errors.length} ERREUR(S) :`);
  errors.forEach((e) => console.log('  ✗', e));
  process.exit(1);
}
console.log('\nBanque valide.');
