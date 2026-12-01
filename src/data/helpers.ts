import type { Cat, ErrorItem, Level, McqItem, Src, TypedItem } from '../lib/types';

/**
 * Fabrique de QCM de grammaire pour une notion.
 * Rappel : options[0] = bonne réponse ; why[i] explique options[i + 1].
 */
export function grammar(notion: string, prefix: string) {
  return (
    n: number,
    lvl: Level,
    src: Src,
    prompt: string,
    options: string[],
    exp: string,
    why?: string[],
    ex?: string,
  ): McqItem => ({
    id: `g-${prefix}-${n}`,
    kind: 'mcq',
    cat: 'grammar',
    notion,
    lvl,
    src,
    prompt,
    options,
    exp,
    why,
    ex,
    instr: 'Choose the correct answer.',
  });
}

export function mcq(
  id: string,
  cat: Cat,
  lvl: Level,
  src: Src,
  prompt: string,
  options: string[],
  exp: string,
  extra: Partial<Pick<McqItem, 'why' | 'ex' | 'notion' | 'theme' | 'instr' | 'ctx' | 'qtype'>> = {},
): McqItem {
  return { id, kind: 'mcq', cat, lvl, src, prompt, options, exp, ...extra };
}

export function fte(
  id: string,
  lvl: Level,
  src: Src,
  notion: string,
  parts: [string, string, string, string],
  err: 0 | 1 | 2 | 3,
  fix: string,
  exp: string,
  rule: string,
  check: { prompt: string; options: string[]; exp: string },
): ErrorItem {
  return {
    id: `fe-${id}`,
    kind: 'error',
    cat: 'error',
    notion,
    lvl,
    src,
    parts,
    err,
    fix,
    exp,
    rule,
    check,
    instr: 'Find the error.',
  };
}

export function typed(
  id: string,
  lvl: Level,
  src: Src,
  notion: string,
  prompt: string,
  answers: string[],
  exp: string,
  hint?: string,
  ex?: string,
): TypedItem {
  return {
    id: `ty-${id}`,
    kind: 'typed',
    cat: 'fill',
    notion,
    lvl,
    src,
    prompt,
    answers,
    exp,
    hint,
    ex,
    instr: 'Write the correct answer.',
  };
}
