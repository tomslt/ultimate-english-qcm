import { useState } from 'react';
import { SeriesLauncher } from '../components/SeriesLauncher';
import { NOTIONS, NOTION_GROUPS } from '../data/notions';
import { SET_BY_ID } from '../data/themes';
import { PASSAGES, BANK_COUNTS } from '../lib/bank';
import { startPassage } from '../lib/launch';
import { useStoreState } from '../lib/store';
import { pct } from '../lib/text';
import type { Cat, Passage } from '../lib/types';
import { Field } from '../components/ui';
import { ModuleList } from './Dashboard';
import { href } from '../router';

// ── QCM Training ────────────────────────────────────────────

const QCM_CATS: { cat: Cat; label: string }[] = [
  { cat: 'grammar', label: 'Grammaire' },
  { cat: 'vocab', label: 'Vocabulaire' },
  { cat: 'synonym', label: 'Synonymes' },
  { cat: 'theme', label: 'Thèmes du cours' },
  { cat: 'error', label: 'Find the error' },
];

export function QcmPage() {
  const [cats, setCats] = useState<Cat[]>(['grammar', 'vocab', 'synonym', 'theme']);
  const [notions, setNotions] = useState<string[]>([]);
  const [showNotions, setShowNotions] = useState(false);
  const toggleCat = (c: Cat) => setCats((cur) => (cur.includes(c) ? (cur.length > 1 ? cur.filter((x) => x !== c) : cur) : [...cur, c]));
  const toggleNotion = (id: string) => setNotions((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  const filter = notions.length ? { cats: cats.filter((c) => c === 'grammar' || c === 'error'), notions } : { cats };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">QCM Training</h1>
          <p className="page-lede">
            Le format de ta professeure : une phrase, quatre propositions A, B, C, D, une seule bonne réponse. Les réponses sont mélangées à chaque série, et
            les questions jamais vues passent en premier.
          </p>
        </div>
      </div>
      <SeriesLauncher label="QCM Training" back="/qcm" filter={filter} allowEndMode>
        <Field label="Contenu">
          <div className="chips">
            {QCM_CATS.map((c) => (
              <button key={c.cat} type="button" className="chip" aria-pressed={cats.includes(c.cat)} onClick={() => toggleCat(c.cat)}>
                {c.label}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Notions de grammaire" hint={notions.length ? `${notions.length} notion(s) : seules la grammaire et le find the error sont gardés.` : 'Toutes les notions par défaut.'}>
          {!showNotions ? (
            <button type="button" className="btn btn--small btn--ghost" style={{ alignSelf: 'flex-start' }} onClick={() => setShowNotions(true)}>
              Choisir des notions précises
            </button>
          ) : (
            <div className="stack" style={{ gap: 8 }}>
              {NOTION_GROUPS.map((g) => (
                <div key={g}>
                  <div className="tiny muted" style={{ fontWeight: 650, marginBottom: 4 }}>
                    {g}
                  </div>
                  <div className="chips">
                    {NOTIONS.filter((n) => n.group === g).map((n) => (
                      <button key={n.id} type="button" className="chip" aria-pressed={notions.includes(n.id)} onClick={() => toggleNotion(n.id)}>
                        {n.title}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Field>
      </SeriesLauncher>
    </div>
  );
}

// ── Fill in the Blanks ──────────────────────────────────────

function PassageList({ kind }: { kind: 'cloze' | 'reading' }) {
  const s = useStoreState();
  const list = PASSAGES.filter((p) => p.kind === kind);
  const best = (p: Passage) => {
    const recs = s.sessions.filter((x) => x.label === p.title);
    if (!recs.length) return null;
    return Math.max(...recs.map((r) => pct(r.correct, r.total)));
  };
  return (
    <div className="link-list">
      {list.map((p) => {
        const b = best(p);
        const words = p.paragraphs.join(' ').split(/\s+/).length;
        return (
          <button key={p.id} type="button" className="link-item" onClick={() => startPassage(p.id, p.title, kind === 'cloze' ? '/fill' : '/reading')}>
            <span className="link-item-title">{p.title}</span>
            <span className="link-item-desc">
              {SET_BY_ID[p.theme]?.fr}, niveau {p.lvl}, {kind === 'cloze' ? `${p.itemIds.length} trous` : `${words} mots, ${p.itemIds.length} questions`}
            </span>
            <span className="link-item-side">{b === null ? 'pas encore fait' : `meilleur score ${b} %`}</span>
          </button>
        );
      })}
    </div>
  );
}

export function FillPage() {
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Fill in the Blanks</h1>
          <p className="page-lede">
            Trois façons de compléter : écrire toi-même la réponse (« Write the correct answer »), choisir parmi quatre propositions, ou compléter un
            paragraphe entier où le contexte est indispensable.
          </p>
        </div>
      </div>

      <section>
        <h2 className="section-title">Phrases à compléter, en saisie libre</h2>
        <p className="section-sub">
          {BANK_COUNTS.typed} phrases. Tape le mot ou la forme verbale : majuscules et apostrophes typographiques sont tolérées.
        </p>
        <SeriesLauncher label="Phrases à compléter (saisie libre)" back="/fill" filter={{ kinds: ['typed'] }} counts={[10, 20, 30]} defaultCount={10} />
      </section>

      <section className="section">
        <h2 className="section-title">Phrases à trous, quatre propositions</h2>
        <p className="section-sub">Toutes les phrases de grammaire qui contiennent un trou.</p>
        <SeriesLauncher label="Phrases à trous (QCM)" back="/fill" filter={{ cats: ['grammar'], blankOnly: true }} defaultCount={20} />
      </section>

      <section className="section">
        <h2 className="section-title">Paragraphes à trous</h2>
        <p className="section-sub">
          {BANK_COUNTS.clozeTexts} paragraphes sur les thèmes du cours. Chaque trou propose quatre réponses : temps, prépositions, connecteurs, pronoms,
          vocabulaire.
        </p>
        <PassageList kind="cloze" />
      </section>
    </div>
  );
}

// ── Find the Error ──────────────────────────────────────────

export function FindErrorPage() {
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Find the Error</h1>
          <p className="page-lede">
            Comme dans tes feuilles : chaque phrase est découpée en quatre parties, une seule contient une erreur de grammaire ou d'orthographe. Après ta
            réponse, tu vois la phrase corrigée, la règle, puis une phrase de vérification.
          </p>
        </div>
      </div>
      <SeriesLauncher label="Find the error" back="/find-the-error" filter={{ cats: ['error'] }} counts={[10, 15, 20, 30]} defaultCount={10} allowEndMode />
      <div className="callout section">
        <strong>Pièges les plus fréquents dans tes supports :</strong> <em className="en">interesting / interested</em>, <em className="en">furnitures</em>,{' '}
        <em className="en">advices</em>, <em className="en">explained him</em>, <em className="en">others factory workers</em>, l'accord avec{' '}
        <em className="en">one of…</em>, le temps après <em className="en">when</em>, la préposition après un verbe ou un adjectif, <em className="en">its / it's</em>,{' '}
        <em className="en">who / which / whose / what</em>.
      </div>
    </div>
  );
}

// ── Synonyms ────────────────────────────────────────────────

export function SynonymsPage() {
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Synonyms Training</h1>
          <p className="page-lede">
            Le mot en gras, et quatre propositions : choisis celle dont le sens est le plus proche dans cette phrase. Les mots viennent des feuilles Post-DUT
            et des thèmes du cours ; les phrases de contexte sont rédigées pour l'entraînement.
          </p>
        </div>
      </div>
      <SeriesLauncher label="Synonymes" back="/synonyms" filter={{ cats: ['synonym'] }} counts={[10, 20, 30, 50]} defaultCount={20} allowEndMode />
      <div className="callout section">
        <strong>Faux amis à surveiller :</strong> <em className="en">actually</em> = en fait (actuellement = <em className="en">currently</em>),{' '}
        <em className="en">eventually</em> = finalement, <em className="en">to resume</em> = reprendre, <em className="en">terrific</em> = formidable,{' '}
        <em className="en">convenient</em> = pratique, <em className="en">a plant</em> = une usine dans un contexte industriel, <em className="en">to fire</em> = licencier.
      </div>
    </div>
  );
}

// ── Reading ─────────────────────────────────────────────────

export function ReadingPage() {
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Reading Comprehension</h1>
          <p className="page-lede">
            {BANK_COUNTS.readingTexts} textes rédigés pour l'entraînement à partir des thèmes de tes cours (ce ne sont pas les documents originaux). Chaque texte
            est suivi de questions sur l'idée générale, les détails, le vocabulaire en contexte, les causes et conséquences, et la déduction.
          </p>
        </div>
      </div>
      <PassageList kind="reading" />
    </div>
  );
}

// ── Pages d'accueil mobiles ─────────────────────────────────

export function TrainPage() {
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title fr">S'entraîner</h1>
          <p className="page-lede">Choisis un module. Chaque réponse alimente ta progression et ton journal d'erreurs.</p>
        </div>
      </div>
      <ModuleList />
    </div>
  );
}

export function MorePage() {
  const links = [
    { to: '/topics', title: 'Thèmes du cours', desc: 'Les 15 fiches : définition, idées clés, causes, conséquences, solutions, mots-clés.' },
    { to: '/methods', title: 'Méthodes', desc: 'Commenter un graphique, analyser un flyer, rédiger, animer un débat.' },
    { to: '/progress', title: 'Progression', desc: 'Historique, réussite par notion et par thème, sauvegarde de tes données.' },
    { to: '/about', title: 'Sources et méthode', desc: "D'où viennent les questions, ce qui est confirmé par tes supports, comment fonctionne le site." },
  ];
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title fr">Plus</h1>
        </div>
      </div>
      <div className="link-list">
        {links.map((l) => (
          <a key={l.to} className="link-item" href={href(l.to)}>
            <span className="link-item-title fr">{l.title}</span>
            <span className="link-item-desc">{l.desc}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

