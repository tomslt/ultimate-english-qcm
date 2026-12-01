import { Fragment, type ReactNode } from 'react';

/**
 * Mise en forme légère sans HTML :
 *  **mot**  → mot mis en évidence (surligneur dans les énoncés, gras ailleurs)
 *  *mot*    → mot anglais en italique (police de la copie)
 *  ___      → trou à compléter
 */
export function Rich({ text, variant = 'fr' }: { text: string; variant?: 'prompt' | 'fr' }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|_{3,})/g);
  const out: ReactNode[] = parts.map((part, i) => {
    if (!part) return null;
    if (/^_{3,}$/.test(part)) return <span key={i} className="blank" aria-label="blank" />;
    if (part.startsWith('**') && part.endsWith('**')) {
      const inner = part.slice(2, -2);
      return variant === 'prompt' ? (
        <mark key={i} className="hl">
          <strong>{inner}</strong>
        </mark>
      ) : (
        <strong key={i}>{inner}</strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={i} className="en" lang="en">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
  return <>{out}</>;
}

/** Retire la mise en forme pour un affichage en texte brut */
export function plain(text: string) {
  return text.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1').replace(/_{3,}/g, '___');
}
