import { useMemo, useRef, useState } from 'react';
import { exportJSON, importJSON, isPersistent, resetAll, useStoreState } from '../lib/store';
import { accuracy, CAT_LABEL, CAT_ORDER, coverage, mastery, MASTERY_LABEL, notionTotal, overview, readiness, themeTotal } from '../lib/stats';
import { NOTIONS } from '../data/notions';
import { THEMES } from '../data/themes';
import { ScoreChart } from '../components/Charts';
import { MasteryDots } from '../components/MasteryGrid';
import { BarRow } from './Session';
import { Modal } from '../components/ui';
import { formatDate, formatDuration, pct } from '../lib/text';
import { href } from '../router';

export function ProgressPage() {
  const s = useStoreState();
  const ov = useMemo(() => overview(s.items), [s.items]);
  const cov = coverage(s.items);
  const [confirmReset, setConfirmReset] = useState(false);
  const [toast, setToast] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const totalTime = s.sessions.reduce((a, x) => a + x.durationSec, 0);

  const doExport = () => {
    const blob = new Blob([exportJSON()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `english-qcm-progression-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const doImport = async (file?: File) => {
    if (!file) return;
    const ok = importJSON(await file.text());
    setToast(ok ? 'Progression importée.' : "Ce fichier n'est pas une sauvegarde valide.");
    window.setTimeout(() => setToast(''), 3500);
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title fr">Progression</h1>
          <p className="page-lede">Tes résultats réels, sans arrondi flatteur. Tout est enregistré dans ce navigateur.</p>
        </div>
      </div>

      {!isPersistent() && (
        <div className="callout callout--warn" style={{ marginBottom: 18 }}>
          Ce navigateur bloque l'enregistrement local (navigation privée ?) : ta progression sera perdue en fermant l'onglet.
        </div>
      )}

      <div className="stats-line">
        <div>
          <div className="stat-value">{readiness(ov)} %</div>
          <div className="stat-label">niveau de préparation</div>
        </div>
        <div>
          <div className="stat-value">{ov.total.answers ? `${accuracy(ov.total)} %` : '–'}</div>
          <div className="stat-label">de bonnes réponses ({ov.total.answers} réponses)</div>
        </div>
        <div>
          <div className="stat-value">{cov.pct} %</div>
          <div className="stat-label">
            de la banque vue ({cov.seen} / {cov.total})
          </div>
        </div>
        <div>
          <div className="stat-value">{formatDuration(totalTime)}</div>
          <div className="stat-label">de séries terminées ({s.sessions.length})</div>
        </div>
      </div>

      <div className="grid-2 section">
        <div className="panel">
          <h2 className="section-title">Évolution</h2>
          <p className="section-sub">Les 24 dernières séries.</p>
          <ScoreChart sessions={s.sessions} />
        </div>
        <div className="panel">
          <h2 className="section-title">Par type d'exercice</h2>
          <div className="bars" style={{ marginTop: 12 }}>
            {CAT_ORDER.map((c) => (
              <BarRow key={c} label={CAT_LABEL[c]} ok={ov.byCat[c].ok} total={ov.byCat[c].answers} />
            ))}
          </div>
        </div>
      </div>

      <section className="section">
        <h2 className="section-title">Notions de grammaire</h2>
        <div className="panel" style={{ padding: '6px 16px', marginTop: 10, overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Notion</th>
                <th>Maîtrise</th>
                <th className="num">Réussite</th>
                <th className="num">Vues</th>
                <th className="num">Réussies</th>
              </tr>
            </thead>
            <tbody>
              {NOTIONS.map((n) => {
                const m = mastery(ov.byNotion[n.id], notionTotal(n.id));
                return (
                  <tr key={n.id}>
                    <td>
                      <a href={href(`/grammar/${n.id}`)}>{n.title}</a>
                    </td>
                    <td>
                      <span className="row" style={{ gap: 8 }}>
                        <MasteryDots m={m} /> <span className="tiny muted">{MASTERY_LABEL[m.level]}</span>
                      </span>
                    </td>
                    <td className="num">{m.seen ? `${m.accuracy} %` : '–'}</td>
                    <td className="num">
                      {m.seen} / {m.total}
                    </td>
                    <td className="num">{m.score} %</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Thèmes du cours</h2>
        <div className="panel" style={{ padding: '6px 16px', marginTop: 10, overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Thème</th>
                <th>Maîtrise</th>
                <th className="num">Réussite</th>
                <th className="num">Vues</th>
              </tr>
            </thead>
            <tbody>
              {THEMES.map((t) => {
                const m = mastery(ov.byTheme[t.id], themeTotal(t.id));
                return (
                  <tr key={t.id}>
                    <td>
                      <a href={href(`/topics/${t.id}`)}>{t.title}</a>
                    </td>
                    <td>
                      <MasteryDots m={m} />
                    </td>
                    <td className="num">{m.seen ? `${m.accuracy} %` : '–'}</td>
                    <td className="num">
                      {m.seen} / {m.total}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Historique des séries</h2>
        {s.sessions.length === 0 ? (
          <p className="section-sub">Aucune série terminée.</p>
        ) : (
          <div className="panel" style={{ padding: '6px 16px', marginTop: 10, overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Série</th>
                  <th className="num">Score</th>
                  <th className="num">Durée</th>
                </tr>
              </thead>
              <tbody>
                {s.sessions
                  .slice()
                  .reverse()
                  .slice(0, 60)
                  .map((r) => (
                    <tr key={r.id}>
                      <td>{formatDate(r.ts)}</td>
                      <td>
                        {r.mode === 'exam' ? <span className="tag" style={{ marginRight: 6 }}>Examen</span> : null}
                        {r.mode === 'exam' && s.reviews[r.id] ? <a href={href(`/exam/result/${r.id}`)}>{r.label}</a> : r.label}
                      </td>
                      <td className="num">
                        {r.correct}/{r.total} ({pct(r.correct, r.total)} %)
                      </td>
                      <td className="num">{formatDuration(r.durationSec)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="section">
        <h2 className="section-title">Tes données</h2>
        <p className="section-sub">
          La progression est enregistrée dans ce navigateur, sur cet appareil : aucun compte, aucune connexion. Pour passer du téléphone à l'ordinateur,
          exporte le fichier puis importe-le sur l'autre appareil.
        </p>
        <div className="row">
          <button className="btn" type="button" onClick={doExport}>
            Exporter ma progression
          </button>
          <button className="btn" type="button" onClick={() => fileRef.current?.click()}>
            Importer un fichier
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => doImport(e.target.files?.[0])} />
          <span className="spacer" />
          <button className="btn btn--danger" type="button" onClick={() => setConfirmReset(true)}>
            Tout remettre à zéro
          </button>
        </div>
      </section>

      {confirmReset && (
        <Modal
          title="Effacer toute la progression ?"
          onClose={() => setConfirmReset(false)}
          actions={
            <>
              <button className="btn btn--ghost" type="button" onClick={() => setConfirmReset(false)}>
                Annuler
              </button>
              <button
                className="btn btn--danger"
                type="button"
                onClick={() => {
                  resetAll();
                  setConfirmReset(false);
                }}
              >
                Effacer définitivement
              </button>
            </>
          }
        >
          Scores, historique, erreurs et cartes mémoire seront supprimés de ce navigateur. Exporte d'abord ta progression si tu veux la garder.
        </Modal>
      )}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
