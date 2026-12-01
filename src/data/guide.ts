import type { Cat, Level } from '../lib/types';

// Méthodes d'expression (MASTER §5) et plan de révision sur deux jours (MASTER §9).

export interface Method {
  id: string;
  title: string;
  fr: string;
  intro: string;
  steps: string[];
  phrases: string[];
  vocab?: string[];
  avoid?: string[];
}

export const METHODS: Method[] = [
  {
    id: 'graph',
    title: 'Describing a graph',
    fr: 'Commenter un graphique',
    intro: "La fiche demande de décrire et commenter, pas d'interpréter librement.",
    steps: ['Introduction : type de document, sujet et période.', "Overview : la tendance générale.", 'Detailed analysis : chiffres et comparaisons.', 'Conclusion courte.'],
    phrases: ['This document is a line graph / bar chart / pie chart.', 'It shows the evolution of…', 'It compares… between 2000 and 2020.', 'Overall, it can be clearly seen that…', 'Overall, all regions experienced an increase / a decrease.', 'In conclusion… / To sum up…'],
    vocab: ['increase / rise / grow', 'decrease / decline / drop', 'remain stable', 'reach a peak', 'higher / lower than', 'whereas / while', 'steadily, significantly, dramatically'],
    avoid: ['Donner son opinion.', 'Utiliser « I think ».', 'Oublier « Overall ».', 'Mélanger les temps.'],
  },
  {
    id: 'flyer',
    title: 'Analysing a flyer',
    fr: 'Analyser un flyer',
    intro: 'Méthode en cinq points, dans cet ordre.',
    steps: ['Goal / Purpose', 'Target audience', 'Layout & visuals', 'Message & tone', 'Effectiveness / improvements'],
    phrases: [
      'The aim of this flyer is to raise awareness about…',
      'The goal is to encourage people to…',
      'It is aimed at young people / families / consumers.',
      'The target audience is clearly defined.',
      'The layout is clear / confusing / well-organised.',
      'The headline is eye-catching / missing.',
      'The colour scheme is relevant / inappropriate.',
      'The message is clear and informative.',
      'The tone is persuasive / serious / alarming.',
      'Overall, the flyer is effective. However, it could be improved.',
      'They should have used more relevant colours.',
      'They could add contact information.',
      "They shouldn't use too much text.",
    ],
  },
  {
    id: 'essay',
    title: 'Writing about a social issue',
    fr: 'Rédiger sur un sujet de société',
    intro: 'Plan simple conseillé dans la fiche (exemple : food waste). Le même squelette sert pour d\'autres sujets.',
    steps: ['Introduction', 'Causes / problems', 'Consequences', 'Solutions', 'Conclusion'],
    phrases: [
      'Food waste is a major issue in our society.',
      'It has serious environmental and social consequences.',
      'Food waste leads to environmental damage.',
      'Millions of tons of food are thrown away every year.',
      'This problem affects both the planet and society.',
      'People should change their consumption habits.',
      'We must raise awareness.',
      'Governments should take action.',
      'In conclusion, reducing food waste is essential.',
      'Everyone has a role to play.',
    ],
  },
  {
    id: 'debate',
    title: 'Hosting a TV debate',
    fr: 'Présentation orale : émission-débat',
    intro: 'Structure du script sur le pouvoir des réseaux sociaux.',
    steps: ["Opening : accroche à partir d'une affiche ou d'un chiffre.", 'Introduction : thème et problématique.', 'Presentation : présentation des intervenants.', 'Debate : questions, relances, gestion de la parole.', 'Final conclusion : synthèse et message final.'],
    phrases: ['Please, look at this.', 'Today we are discussing the power of social media.', "Let's start with you…", 'One at a time, please!', 'Let her finish her point.', 'Does this stem from what… just described?', 'To finish…', 'The consequences are real.', 'Thank you all.'],
  },
  {
    id: 'image',
    title: 'Analysing a cover or a picture',
    fr: 'Décrire et analyser une couverture',
    intro: "Méthode vue avec la couverture de Time Magazine sur l'IA.",
    steps: ['Décrire ce qui est visible.', 'Identifier les éléments importants.', 'Décrire les couleurs et la composition.', 'Interpréter le message symbolique.', "Relier l'image au thème général."],
    phrases: ['In the foreground / background, we can see…', 'The prevailing colour is…', 'This symbolises effort, development and responsibility.', 'The picture suggests power, influence and risk.'],
    vocab: ['scaffolding : échafaudage', 'steel beam : poutre métallique', 'influential figures : personnalités influentes', 'prevailing colour : couleur dominante'],
  },
];

export interface PlanAction {
  label: string;
  /** séance d'entraînement prédéfinie */
  practice?: { cats?: Cat[]; notions?: string[]; themes?: string[]; levels?: Level[]; count: number; kinds?: ('mcq' | 'error' | 'typed')[]; feedback?: 'instant' | 'end' };
  /** ou lien vers une page */
  to?: string;
}

export interface PlanBlock {
  id: string;
  day: 1 | 2;
  title: string;
  duration: string;
  items: string[];
  actions: PlanAction[];
}

export const PLAN: PlanBlock[] = [
  {
    id: 'd1b1', day: 1, title: 'Grammaire : les bases', duration: '45 à 60 min',
    items: ['temps verbaux', 'since / for / ago', 'passive', 'conditionals', 'used to / be used to'],
    actions: [
      { label: 'Série de 20 questions', practice: { cats: ['grammar'], notions: ['present-simple', 'present-continuous', 'past-simple', 'present-perfect', 'past-perfect', 'since-for-ago', 'future', 'time-clauses', 'passive', 'conditionals', 'used-to'], count: 20 } },
      { label: 'Revoir les fiches', to: '#/grammar' },
    ],
  },
  {
    id: 'd1b2', day: 1, title: 'Prépositions et structures', duration: '30 min',
    items: ['collocations', 'gerund / infinitive', 'pronoms relatifs', 'articles'],
    actions: [
      { label: 'Série de 20 questions', practice: { cats: ['grammar'], notions: ['prepositions', 'phrasal-verbs', 'gerund-infinitive', 'relatives', 'articles'], count: 20 } },
    ],
  },
  {
    id: 'd1b3', day: 1, title: 'Thèmes du jour 1', duration: '45 min',
    items: ['travail et télétravail', 'stress', 'Great Resignation', 'CSR et fast fashion'],
    actions: [
      { label: 'Quiz sur ces thèmes', practice: { cats: ['theme', 'vocab'], themes: ['working-world', 'open-plan', 'remote-work', 'coworking', 'stress', 'great-resignation', 'csr', 'fast-fashion'], count: 20 } },
      { label: 'Lire les fiches', to: '#/topics' },
    ],
  },
  {
    id: 'd1b4', day: 1, title: 'QCM de synthèse', duration: '20 à 30 min',
    items: ['30 questions mélangées', 'correction détaillée', 'liste des erreurs'],
    actions: [{ label: 'Lancer 30 questions', practice: { cats: ['grammar', 'vocab', 'synonym', 'theme'], count: 30 } }],
  },
  {
    id: 'd2b1', day: 2, title: 'Thèmes restants', duration: '30 à 40 min',
    items: ['social media', 'overtourism', 'food waste', 'cobalt', 'gender equality', 'AI in education'],
    actions: [
      { label: 'Quiz sur ces thèmes', practice: { cats: ['theme', 'vocab'], themes: ['social-media', 'overtourism', 'food', 'cobalt', 'gender', 'ai-education'], count: 20 } },
      { label: 'Lire les fiches', to: '#/topics' },
    ],
  },
  {
    id: 'd2b2', day: 2, title: 'Grammaire en contexte', duration: '40 min',
    items: ['phrases à trous', 'find the error', 'QCM mélangeant toutes les notions'],
    actions: [
      { label: 'Find the error (10)', practice: { cats: ['error'], count: 10 } },
      { label: 'Textes à trous', to: '#/fill' },
    ],
  },
  {
    id: 'd2b3', day: 2, title: 'Examen blanc', duration: '15 à 25 min',
    items: ['temps limité', 'pas d\'aide', 'correction après la fin'],
    actions: [{ label: 'Choisir un examen', to: '#/exam' }],
  },
  {
    id: 'd2b4', day: 2, title: 'Dernière révision', duration: '20 min',
    items: ['erreurs récurrentes', 'expressions figées', 'mots-clés des thèmes'],
    actions: [
      { label: 'Refaire mes erreurs', to: '#/errors' },
      { label: 'Cartes de vocabulaire', to: '#/vocabulary' },
    ],
  },
];
