import type { StoreData } from './store';
import { errorLogIds, overview, strengthsAndWeaknesses, mastery, notionTotal } from './stats';
import { NOTIONS, NOTION_BY_ID } from '../data/notions';
import { PLAN } from '../data/guide';
import type { PracticePreset } from './launch';

export interface Reco {
  title: string;
  why: string;
  preset?: PracticePreset;
  to?: string;
}

/** Ce qu'il faut travailler maintenant, d'après la progression réelle */
export function recommend(s: StoreData): Reco[] {
  const out: Reco[] = [];
  const ov = overview(s.items);
  const errors = errorLogIds(s.items);
  const { weaknesses } = strengthsAndWeaknesses(ov);
  const weakNotions = weaknesses.filter((w) => w.kind === 'notion').slice(0, 3);
  const weakThemes = weaknesses.filter((w) => w.kind === 'theme').slice(0, 2);
  const nextPlan = PLAN.find((b) => !s.plan[b.id]);

  if (ov.total.answers === 0) {
    out.push({
      title: 'Fais un premier diagnostic de grammaire',
      why: '20 questions mélangées sur toutes les notions, de la plus simple à la plus difficile, pour savoir où tu en es.',
      preset: { label: 'Diagnostic de grammaire', back: '/', filter: { cats: ['grammar'] }, count: 20, progressive: true },
    });
    out.push({ title: 'Lire les fiches des thèmes du cours', why: 'Travail, télétravail, RSE, fast fashion… les idées clés en 5 minutes par thème.', to: '/topics' });
    out.push({
      title: 'Tester un examen court',
      why: '10 questions chronométrées, comme le jour J.',
      to: '/exam',
    });
    return out;
  }

  if (weakNotions.length) {
    out.push({
      title: `Entraînement ciblé : ${weakNotions.map((w) => w.label).join(', ')}`,
      why: `Ce sont tes notions les plus fragiles (${weakNotions.map((w) => `${w.accuracy} %`).join(', ')} de réussite).`,
      preset: {
        label: 'Entraînement ciblé',
        back: '/',
        filter: { cats: ['grammar', 'error', 'fill'], notions: weakNotions.map((w) => w.id) },
        count: 15,
        progressive: true,
      },
    });
  }
  if (errors.length >= 3) {
    out.push({
      title: `Refaire tes ${errors.length} erreurs en attente`,
      why: 'Une erreur disparaît de la liste après deux bonnes réponses de suite.',
      preset: { label: 'Mes erreurs', back: '/errors', ids: errors, count: Math.min(20, errors.length), strategy: 'random' },
    });
  }
  if (weakThemes.length) {
    out.push({
      title: `Revoir le thème ${weakThemes[0].label}`,
      why: `${weakThemes[0].accuracy} % de réussite sur ce thème : relis la fiche puis refais le mini-quiz.`,
      to: `/topics/${weakThemes[0].id}`,
    });
  }
  const notStarted = NOTIONS.filter((n) => mastery(ov.byNotion[n.id], notionTotal(n.id)).seen === 0);
  if (notStarted.length) {
    const pick = notStarted.slice(0, 3);
    out.push({
      title: `Découvrir : ${pick.map((n) => n.title).join(', ')}`,
      why: `${notStarted.length} notion${notStarted.length > 1 ? 's' : ''} de grammaire pas encore travaillée${notStarted.length > 1 ? 's' : ''}.`,
      preset: { label: 'Nouvelles notions', back: '/', filter: { cats: ['grammar'], notions: pick.map((n) => n.id) }, count: 12, progressive: true },
    });
  }
  if (nextPlan) {
    out.push({ title: `Plan de révision : ${nextPlan.title}`, why: `Jour ${nextPlan.day}, ${nextPlan.duration}.`, to: '/#plan' });
  }
  if (!out.length) {
    out.push({
      title: 'Passer un examen blanc de 30 minutes',
      why: 'Tes notions sont solides : vérifie-le en conditions réelles.',
      to: '/exam',
    });
  }
  return out.slice(0, 3);
}

export function notionLabel(id: string) {
  return NOTION_BY_ID[id]?.title ?? id;
}
