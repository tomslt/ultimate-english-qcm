import { NOTIONS, NOTION_GROUPS } from '../data/notions';
import { THEMES } from '../data/themes';
import { mastery, MASTERY_LABEL, notionTotal, themeTotal, type Overview, type Mastery } from '../lib/stats';
import { href } from '../router';

/** Quatre bulles par ligne, remplies selon le niveau de maîtrise (comme une grille de réponses). */
export function MasteryDots({ m }: { m: Mastery }) {
  return (
    <span className="mrow-dots" aria-label={MASTERY_LABEL[m.level]} title={MASTERY_LABEL[m.level]}>
      {[1, 2, 3, 4].map((k) => (
        <span key={k} className={`mdot${m.level === 1 && k === 1 ? ' weak' : m.level >= k && m.level > 1 ? ' on' : ''}`} />
      ))}
    </span>
  );
}

export function NotionGrid({ ov, compact = false }: { ov: Overview; compact?: boolean }) {
  return (
    <div className="mgrid">
      {NOTION_GROUPS.map((g) => (
        <div key={g}>
          <div className="mgrid-group">{g}</div>
          {NOTIONS.filter((n) => n.group === g).map((n) => {
            const m = mastery(ov.byNotion[n.id], notionTotal(n.id));
            return (
              <a key={n.id} className="mrow" href={href(`/grammar/${n.id}`)}>
                <span className="mrow-label">
                  <span className="en">{n.title}</span>
                  {!compact && <span className="muted tiny"> {n.fr}</span>}
                </span>
                <MasteryDots m={m} />
                <span className="mrow-pct">{m.seen ? `${m.score} %` : '–'}</span>
              </a>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export function ThemeGrid({ ov }: { ov: Overview }) {
  return (
    <div className="mgrid">
      {THEMES.map((t) => {
        const m = mastery(ov.byTheme[t.id], themeTotal(t.id));
        return (
          <a key={t.id} className="mrow" href={href(`/topics/${t.id}`)}>
            <span className="mrow-label">
              <span className="en">{t.title}</span>
            </span>
            <MasteryDots m={m} />
            <span className="mrow-pct">{m.seen ? `${m.score} %` : '–'}</span>
          </a>
        );
      })}
    </div>
  );
}

export function MasteryLegend() {
  return (
    <div className="legend" style={{ marginTop: 10 }}>
      <span>
        <span className="mdot weak" style={{ display: 'inline-block' }} /> à retravailler (moins de 55 %)
      </span>
      <span>
        <span className="mdot on" style={{ display: 'inline-block' }} /> une bulle par palier : en progrès, solide, maîtrisé
      </span>
      <span>% = part des questions de la notion réussies à la dernière tentative</span>
    </div>
  );
}
