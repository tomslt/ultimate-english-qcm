import { useMemo, type ReactNode } from 'react';
import { href, useRoute } from '../router';
import { useStoreState } from '../lib/store';
import { errorLogIds } from '../lib/stats';

const TRAIN_KEYS = ['train', 'grammar', 'vocabulary', 'qcm', 'fill', 'find-the-error', 'synonyms', 'reading', 'session'];
const MORE_KEYS = ['more', 'topics', 'methods', 'progress', 'about'];

const GROUPS: { title: string; links: { to: string; key: string; label: string }[] }[] = [
  { title: '', links: [{ to: '/', key: '', label: 'Tableau de bord' }] },
  {
    title: "S'entraîner",
    links: [
      { to: '/grammar', key: 'grammar', label: 'Grammar Training' },
      { to: '/vocabulary', key: 'vocabulary', label: 'Vocabulary Training' },
      { to: '/qcm', key: 'qcm', label: 'QCM Training' },
      { to: '/fill', key: 'fill', label: 'Fill in the Blanks' },
      { to: '/find-the-error', key: 'find-the-error', label: 'Find the Error' },
      { to: '/synonyms', key: 'synonyms', label: 'Synonyms Training' },
      { to: '/reading', key: 'reading', label: 'Reading Comprehension' },
    ],
  },
  {
    title: 'Évaluer',
    links: [
      { to: '/exam', key: 'exam', label: 'Exam Simulator' },
      { to: '/errors', key: 'errors', label: 'Mes erreurs' },
      { to: '/progress', key: 'progress', label: 'Progression' },
    ],
  },
  {
    title: 'Le cours',
    links: [
      { to: '/topics', key: 'topics', label: 'Thèmes du cours' },
      { to: '/methods', key: 'methods', label: 'Méthodes' },
      { to: '/about', key: 'about', label: 'Sources et méthode' },
    ],
  },
];

function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#12294F" />
      <circle cx="32" cy="32" r="17" fill="none" stroke="#fff" strokeWidth="3.5" />
      <circle cx="32" cy="32" r="10.5" fill="#fff" />
      <path d="M14 46 C 22 50, 40 51, 51 43" fill="none" stroke="#FFE45C" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

function Brand() {
  return (
    <a className="brand" href={href('/')}>
      <BrandMark />
      <span>
        <span className="brand-name">Ultimate English QCM</span>
        <br />
        <span className="brand-sub">Révision BUT TC</span>
      </span>
    </a>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const route = useRoute();
  const s = useStoreState();
  const errCount = useMemo(() => errorLogIds(s.items).length, [s.items]);
  const key = route.path[0] ?? '';
  const inExam = key === 'exam' && route.path[1] === 'run';
  const inSession = key === 'session';

  const tab = (to: string, label: string, active: boolean, badge?: number) => (
    <a href={href(to)} aria-current={active ? 'page' : undefined}>
      <span className="dot" aria-hidden="true" />
      {badge ? <span className="badge">{badge > 99 ? '99+' : badge}</span> : null}
      {label}
    </a>
  );

  return (
    <div className="app">
      <a className="sr-only" href="#main">
        Aller au contenu
      </a>
      <aside className="rail" aria-label="Navigation principale">
        <Brand />
        {GROUPS.map((g) => (
          <nav key={g.title || 'home'} className="nav-group" aria-label={g.title || 'Accueil'}>
            {g.title && <div className="nav-group-title">{g.title}</div>}
            {g.links.map((l) => (
              <a key={l.to} className="nav-link" href={href(l.to)} aria-current={key === l.key ? 'page' : undefined}>
                <span className="bul" aria-hidden="true" />
                {l.label}
                {l.key === 'errors' && errCount > 0 && <span className="count">{errCount}</span>}
              </a>
            ))}
          </nav>
        ))}
        <div className="rail-foot">Progression enregistrée dans ce navigateur.</div>
      </aside>

      <div className="main">
        <header className="topbar">
          <Brand />
        </header>
        {s.active.exam && !inExam && (
          <div className="page" style={{ paddingBottom: 0 }}>
            <div className="callout callout--warn row">
              <span>Un examen blanc est en cours, le chronomètre continue.</span>
              <span className="spacer" />
              <a className="btn btn--primary btn--small" href={href('/exam/run')}>
                Reprendre l'examen
              </a>
            </div>
          </div>
        )}
        {s.active.practice && !inSession && !inExam && !s.active.practice.recordId && s.active.practice.answers.some(Boolean) && key !== '' && (
          <div className="page" style={{ paddingBottom: 0 }}>
            <div className="callout row">
              <span>
                Série en cours : <strong>{s.active.practice.label}</strong>
              </span>
              <span className="spacer" />
              <a className="btn btn--small" href={href('/session')}>
                Reprendre
              </a>
            </div>
          </div>
        )}
        <main id="main">{children}</main>
      </div>

      <nav className="tabbar" aria-label="Navigation">
        {tab('/', 'Accueil', key === '')}
        {tab('/train', "S'entraîner", TRAIN_KEYS.includes(key))}
        {tab('/exam', 'Examen', key === 'exam')}
        {tab('/errors', 'Erreurs', key === 'errors', errCount)}
        {tab('/more', 'Plus', MORE_KEYS.includes(key))}
      </nav>
    </div>
  );
}
