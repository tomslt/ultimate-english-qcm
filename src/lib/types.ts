// ─────────────────────────────────────────────────────────────
// Modèle de données de la banque de questions
// Convention d'écriture : dans les données, la BONNE réponse est
// toujours options[0]. L'ordre affiché est mélangé à chaque fois.
// ─────────────────────────────────────────────────────────────

/** Origine : S = phrase ou mot présent dans tes supports (MASTER),
 *  E = question créée pour l'entraînement à partir des notions du cours. */
export type Src = 'S' | 'E';
export type Level = 1 | 2 | 3 | 4;

export type Cat = 'grammar' | 'vocab' | 'synonym' | 'error' | 'fill' | 'reading' | 'theme';

export interface BaseItem {
  id: string;
  cat: Cat;
  lvl: Level;
  src: Src;
  /** id de notion de grammaire (voir notions.ts) */
  notion?: string;
  /** id de thème (voir themes.ts) ou de catégorie de vocabulaire */
  theme?: string;
  /** consigne en anglais, ex. "Choose the correct answer." */
  instr?: string;
}

export interface McqItem extends BaseItem {
  kind: 'mcq';
  prompt: string;
  /** options[0] = bonne réponse */
  options: string[];
  /** explication en français */
  exp: string;
  /** pourquoi options[1], options[2], options[3] sont fausses ('' = rien à ajouter) */
  why?: string[];
  /** exemple supplémentaire */
  ex?: string;
  /** mini-contexte affiché au-dessus de la question */
  ctx?: string;
  /** texte support (lecture ou paragraphe à trous) */
  passage?: string;
  /** index du trou dans le paragraphe */
  blank?: number;
  /** type de question de compréhension */
  qtype?: string;
}

export interface ErrorItem extends BaseItem {
  kind: 'error';
  parts: [string, string, string, string];
  err: 0 | 1 | 2 | 3;
  /** version corrigée de la partie fautive */
  fix: string;
  exp: string;
  rule: string;
  /** question de vérification (options[0] = bonne réponse) */
  check: { prompt: string; options: string[]; exp: string };
}

export interface TypedItem extends BaseItem {
  kind: 'typed';
  prompt: string;
  hint?: string;
  answers: string[];
  exp: string;
  ex?: string;
}

export type Item = McqItem | ErrorItem | TypedItem;

export interface Passage {
  id: string;
  kind: 'reading' | 'cloze';
  title: string;
  theme: string;
  lvl: Level;
  src: Src;
  /** paragraphes ; dans un texte à trous, les trous sont notés [[0]], [[1]]… */
  paragraphs: string[];
  intro?: string;
  itemIds: string[];
}

export interface VocabEntry {
  id: string;
  en: string;
  fr: string;
  theme: string;
  /** groupe de sens : deux mots du même groupe ne sont jamais proposés ensemble */
  g?: string;
  /** définition en anglais (sert au mode « définition → mot ») */
  def?: string;
  /** exemple en contexte */
  ex?: string;
  src: Src;
}

export interface Notion {
  id: string;
  title: string;
  fr: string;
  group: 'Temps' | 'Structures' | 'Mots & accords' | 'Liaisons & expressions';
  summary: string;
  explain: string[];
  structure: string[];
  examples: { en: string; fr?: string }[];
  traps: string[];
  tip?: string;
  fromSupport: string;
}

export type SectionKind = 'plus' | 'minus' | 'cause' | 'consequence' | 'solution' | 'info';

export interface Theme {
  id: string;
  title: string;
  fr: string;
  family: Family;
  /** chapitre ou document d'origine */
  chapter?: string;
  definition: string;
  idea: string;
  sections: { title: string; kind: SectionKind; items: string[] }[];
  /** chiffres tels qu'ils figurent dans le cours (non actualisés) */
  figures?: string[];
  /** phrases utiles en anglais tirées des supports */
  keyPhrases?: string[];
  /** à retenir pour le QCM */
  remember: string[];
  supportNote: string;
}

export interface VocabSet {
  id: string;
  title: string;
  fr: string;
  family: Family;
}

export type Family = 'Travail' | 'Entreprise' | 'Société & consommation' | 'Responsabilité & durabilité' | 'Technologie & actualité' | 'Méthodes & langue';

/** Question telle qu'elle est présentée pendant une série (ordre des options figé) */
export interface Presented {
  key: string;
  item: Item;
  /** ordre d'affichage : order[i] = index de l'option source affichée en position i */
  order: number[];
}

export interface AnswerRecord {
  key: string;
  itemId: string;
  /** index d'affichage choisi (mcq / error) */
  choice?: number;
  /** réponse tapée (typed) */
  text?: string;
  correct: boolean;
}
