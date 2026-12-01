import { useEffect, useMemo, useState } from 'react';
import { FAMILIES, SET_BY_ID, VOCAB_SETS } from '../data/themes';
import { VOCAB } from '../data/vocab';
import { setCard, useStoreState } from '../lib/store';
import { vocabSetProgress } from '../lib/stats';
import { poolIds } from '../lib/sessions';
import { allVocabIds } from '../lib/bank';
import { startPractice } from '../lib/launch';
import type { VocabMode } from '../lib/vocabGen';
import { Field, Seg } from '../components/ui';
import { href, useRoute } from '../router';
import { shuffle } from '../lib/random';

type Mode = 'ef' | 'fe' | 'df' | 'ctx' | 'mix';

const MODE_LABEL: Record<Mode, string> = {
  ef: 'Anglais → français',
  fe: 'Français → anglais',
  df: 'Définition → mot',
  ctx: 'Compléter une phrase',
  mix: 'Tout mélanger',
};

export function VocabularyPage() {
  const route = useRoute();
  if (route.path[1] === 'cards') return <Flashcards setId={route.path[2]} />;
  if (route.path[1] === 'list') return <WordList setId={route.path[2]} />;
  return <VocabHome />;
}

function VocabHome() {
  const s = useStoreState();
  const [sets, setSets] = useState<string[]>([]);
  const [mode, setMode] = useState<Mode>('mix');
  const [count, setCount] = useState(20);
  const [msg, setMsg] = useState('');
  const themes = sets.length ? sets : undefined;

  const pool = useMemo(() => {
    if (mode === 'ef' || mode === 'fe' || mode === 'df') return allVocabIds([mode as VocabMode], themes);
    if (mode === 'ctx') return poolIds({ cats: ['vocab'], themes, vocabModes: [] });
    return poolIds({ cats: ['vocab', 'synonym'], themes, vocabModes: ['ef', 'fe', 'df'] });
  }, [mode, themes]);

  const toggle = (id: string) => setSets((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  const start = () => {
    setMsg('');
    const label = `Vocabulaire : ${MODE_LABEL[mode].toLowerCase()}`;
    const ok =
      mode === 'ctx' || mode === 'mix'
        ? startPractice({
            label,
            back: '/vocabulary',
            filter: mode === 'ctx' ? { cats: ['vocab'], themes, vocabModes: [] } : { cats: ['vocab', 'synonym'], themes, vocabModes: ['ef', 'fe', 'df'] },
            count,
            strategy: 'smart',
          })
        : startPractice({ label, back: '/vocabulary', ids: pool, count, strategy: 'smart' });
    if (!ok) setMsg('Aucune question pour cette sélection.');
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Vocabulary Training</h1>
          <p className="page-lede">
            {VOCAB.length} mots et expressions tirés de tes supports, classés par thème. Les propositions fausses sont choisies dans le même thème, jamais parmi
            les synonymes du bon mot.
          </p>
        </div>
      </div>

      <div className="panel">
        <div className="setup">
          <Field label="Thèmes" hint={sets.length ? `${sets.length} thème(s) sélectionné(s)` : 'Aucun thème choisi : tous les thèmes sont inclus.'}>
            <div className="stack" style={{ gap: 10 }}>
              {FAMILIES.map((f) => (
                <div key={f}>
                  <div className="tiny muted" style={{ fontWeight: 650, marginBottom: 4 }}>
                    {f}
                  </div>
                  <div className="chips">
                    {VOCAB_SETS.filter((v) => v.family === f).map((v) => (
                      <button key={v.id} type="button" className="chip" aria-pressed={sets.includes(v.id)} onClick={() => toggle(v.id)}>
                        {v.title}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Field>
          <Field label="Type d'exercice">
            <Seg label="Type d'exercice" value={mode} onChange={setMode} options={(Object.keys(MODE_LABEL) as Mode[]).map((m) => ({ value: m, label: MODE_LABEL[m] }))} />
          </Field>
          <Field label="Nombre de questions">
            <Seg label="Nombre de questions" value={count} onChange={setCount} options={[10, 20, 30, 50].map((n) => ({ value: n, label: String(n) }))} />
          </Field>
          <div className="row">
            <button className="btn btn--primary" type="button" onClick={start} disabled={!pool.length}>
              Lancer la série
            </button>
            <span className="small muted">{pool.length} questions possibles</span>
          </div>
          {msg && <p className="small" style={{ color: 'var(--red)' }}>{msg}</p>}
        </div>
      </div>

      <section className="section">
        <h2 className="section-title">Cartes mémoire et listes par thème</h2>
        <p className="section-sub">Pour reconnaître les mots avant de t'entraîner : retourne la carte, puis classe-la en « je sais » ou « à revoir ».</p>
        <div className="link-list">
          {VOCAB_SETS.map((v) => {
            const prog = vocabSetProgress(v.id, s.items, s.cards);
            return (
              <div key={v.id} className="link-item" style={{ cursor: 'default' }}>
                <span className="link-item-title">{v.title}</span>
                <span className="link-item-desc">
                  {v.fr}. {prog.known} / {prog.total} mots connus.
                </span>
                <span className="link-item-side row" style={{ justifyContent: 'flex-end' }}>
                  <a className="btn btn--small" href={href(`/vocabulary/cards/${v.id}`)}>
                    Cartes
                  </a>
                  <a className="btn btn--small btn--ghost" href={href(`/vocabulary/list/${v.id}`)}>
                    Liste
                  </a>
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function Flashcards({ setId }: { setId?: string }) {
  const s = useStoreState();
  const set = setId ? SET_BY_ID[setId] : undefined;
  const [onlyReview, setOnlyReview] = useState(false);
  const entries = useMemo(() => {
    const all = VOCAB.filter((v) => !setId || v.theme === setId);
    return shuffle(onlyReview ? all.filter((v) => s.cards[v.id] !== 'known') : all);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setId, onlyReview]);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [dir, setDir] = useState<'en' | 'fr'>('en');
  const e = entries[i];

  useEffect(() => {
    setI(0);
    setFlipped(false);
  }, [setId, onlyReview]);

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === ' ' || ev.key === 'Enter') {
        ev.preventDefault();
        setFlipped((f) => !f);
      } else if (ev.key === 'ArrowRight') {
        setI((k) => Math.min(entries.length - 1, k + 1));
        setFlipped(false);
      } else if (ev.key === 'ArrowLeft') {
        setI((k) => Math.max(0, k - 1));
        setFlipped(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [entries.length]);

  const mark = (status: 'known' | 'review') => {
    if (!e) return;
    setCard(e.id, status);
    setFlipped(false);
    setI((k) => Math.min(entries.length, k + 1));
  };

  const known = entries.filter((v) => s.cards[v.id] === 'known').length;

  return (
    <div className="page page--narrow">
      <a className="crumb" href={href('/vocabulary')}>
        ← Vocabulary Training
      </a>
      <div className="page-head">
        <div>
          <h1 className="page-title">{set ? set.title : 'Toutes les cartes'}</h1>
          <p className="page-lede">
            {set?.fr}. {known} / {entries.length} cartes marquées « je sais ».
          </p>
        </div>
      </div>
      <div className="row" style={{ marginBottom: 14 }}>
        <Seg label="Face visible" value={dir} onChange={setDir} options={[{ value: 'en', label: 'Anglais d\'abord' }, { value: 'fr', label: 'Français d\'abord' }]} />
        <span className="spacer" />
        <button type="button" className="chip" aria-pressed={onlyReview} onClick={() => setOnlyReview((v) => !v)}>
          Seulement les cartes à revoir
        </button>
      </div>
      {!e ? (
        <div className="empty">
          <h3>Paquet terminé</h3>
          <p>Toutes les cartes de cette sélection ont été vues.</p>
          <div className="row" style={{ marginTop: 12 }}>
            <button className="btn btn--primary" type="button" onClick={() => setI(0)}>
              Recommencer
            </button>
            <button
              className="btn"
              type="button"
              onClick={() => startPractice({ label: `Vocabulaire : ${set?.title ?? 'tous les thèmes'}`, back: `/vocabulary/cards/${setId ?? ''}`, filter: { cats: ['vocab'], themes: setId ? [setId] : undefined, vocabModes: ['ef', 'fe'] }, count: 20 })}
            >
              Tester ces mots en QCM
            </button>
          </div>
        </div>
      ) : (
        <>
          <button className="flashcard" type="button" onClick={() => setFlipped((f) => !f)} aria-label="Retourner la carte">
            <div>
              {dir === 'en' || flipped ? (
                <div className="en" lang="en">
                  {e.en}
                </div>
              ) : null}
              {(dir === 'fr' || flipped) && <div className="fr">{e.fr}</div>}
              {flipped && e.def && (
                <div className="def" lang="en">
                  {e.def}
                </div>
              )}
              {!flipped && <div className="tiny muted" style={{ marginTop: 14 }}>Touche ou appuie sur Espace pour retourner</div>}
            </div>
          </button>
          <div className="row" style={{ marginTop: 14 }}>
            <span className="small muted">
              Carte {i + 1} / {entries.length}
            </span>
            <span className="spacer" />
            <button className="btn" type="button" onClick={() => mark('review')}>
              À revoir
            </button>
            <button className="btn btn--primary" type="button" onClick={() => mark('known')}>
              Je sais
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function WordList({ setId }: { setId?: string }) {
  const set = setId ? SET_BY_ID[setId] : undefined;
  const entries = VOCAB.filter((v) => v.theme === setId);
  return (
    <div className="page page--narrow">
      <a className="crumb" href={href('/vocabulary')}>
        ← Vocabulary Training
      </a>
      <div className="page-head">
        <div>
          <h1 className="page-title">{set?.title ?? 'Vocabulaire'}</h1>
          <p className="page-lede">{set?.fr}. {entries.length} mots, à reconnaître plutôt qu'à apprendre par cœur.</p>
        </div>
        <a className="btn btn--primary" href={href(`/vocabulary/cards/${setId}`)}>
          Cartes mémoire
        </a>
      </div>
      <div className="panel">
        <div className="wordlist">
          {entries.map((v) => (
            <div key={v.id} className="word">
              <span>
                <span className="en" lang="en">
                  {v.en}
                </span>
                {v.src === 'E' && (
                  <span className="tag tag--train" style={{ marginLeft: 6 }}>
                    ajout
                  </span>
                )}
                {v.def && (
                  <span className="tiny muted" style={{ display: 'block', fontFamily: 'var(--serif)', fontStyle: 'italic' }} lang="en">
                    {v.def}
                  </span>
                )}
              </span>
              <span>{v.fr}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
