/** Normalise une réponse tapée : minuscules, apostrophes droites, espaces, ponctuation finale. */
export function normalizeAnswer(s: string): string {
  return s
    .normalize('NFC')
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .replace(/^[\s"'.,;:!?]+|[\s"'.,;:!?]+$/g, '')
    .trim();
}

export function isTypedCorrect(input: string, answers: string[]): boolean {
  const n = normalizeAnswer(input);
  if (!n) return false;
  return answers.some((a) => normalizeAnswer(a) === n);
}

const FR_STOP = new Set([
  'pour', 'dans', 'avec', 'sans', 'être', 'etre', 'faire', 'avoir', 'plus', 'moins', 'selon', 'contexte', 'leur', 'leurs', 'une', 'des', 'les', 'aux', 'qui', 'que', 'quelque', 'chose', 'quelqu', 'personne', 'entre', 'vers', 'sous', 'tout', 'tous', 'très', 'tres', 'souvent', 'dont', 'mais', 'comme', 'fait',
]);
const EN_STOP = new Set(['with', 'from', 'into', 'about', 'something', 'someone', 'oneself', 'over', 'that', 'this', 'than', 'have', 'make', 'take']);

function stems(s: string, stop: Set<string>): Set<string> {
  const out = new Set<string>();
  s.toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\(.*?\)/g, ' ')
    .split(/[^a-z]+/)
    .filter((w) => w.length >= 4 && !stop.has(w))
    .forEach((w) => out.add(w.slice(0, 5)));
  return out;
}

export function frStems(s: string) {
  return stems(s, FR_STOP);
}
export function enStems(s: string) {
  return stems(s, EN_STOP);
}

export function overlaps(a: Set<string>, b: Set<string>): boolean {
  for (const x of a) if (b.has(x)) return true;
  return false;
}

export function plural(n: number, one: string, many: string): string {
  return `${n} ${n > 1 ? many : one}`;
}

export function pct(ok: number, total: number): number {
  return total > 0 ? Math.round((ok / total) * 100) : 0;
}

export function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function formatDate(ts: number): string {
  try {
    return new Date(ts).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  } catch {
    return new Date(ts).toISOString().slice(0, 16).replace('T', ' ');
  }
}
