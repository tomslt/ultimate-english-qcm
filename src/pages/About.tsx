import { BANK_COUNTS, STATIC_ITEMS, TOTAL_STATIC } from '../lib/bank';
import { NOTIONS } from '../data/notions';
import { THEMES } from '../data/themes';
import { SrcTag } from '../components/ui';
import { href } from '../router';

export function AboutPage() {
  const fromSupport = STATIC_ITEMS.filter((i) => i.src === 'S').length;
  return (
    <div className="page page--narrow">
      <div className="page-head">
        <div>
          <h1 className="page-title fr">Sources et méthode</h1>
          <p className="page-lede">
            Comment ce site a été construit à partir de ton document « ENGLISH MASTER FILE », et ce qu'il faut savoir avant de t'y fier.
          </p>
        </div>
      </div>

      <div className="stack" style={{ gap: 18 }}>
        <section className="panel prose">
          <h2 className="section-title">Deux étiquettes sur chaque question</h2>
          <p>
            <SrcTag src="S" /> La phrase, l'expression ou le mot testé figure dans tes supports (cours, fiches, feuilles Post-DUT). Les quatre propositions
            de réponse ont souvent été reconstruites : ce n'est pas une copie d'un contrôle de ta professeure.
          </p>
          <p>
            <SrcTag src="E" /> Question créée pour l'entraînement à partir des notions et des thèmes du cours. Ce n'est jamais une question officielle.
          </p>
          <p className="small muted">
            Sur {TOTAL_STATIC} questions rédigées, {fromSupport} portent sur un élément présent dans tes supports. Les textes de compréhension et les
            paragraphes à trous sont des textes d'entraînement : ils résument les thèmes du cours, ce ne sont pas les documents originaux.
          </p>
        </section>

        <section className="panel">
          <h2 className="section-title">Contenu de la banque</h2>
          <table className="table" style={{ marginTop: 8 }}>
            <tbody>
              <tr>
                <td>QCM de grammaire ({NOTIONS.length} notions)</td>
                <td className="num">{BANK_COUNTS.grammar}</td>
              </tr>
              <tr>
                <td>Vocabulaire en contexte</td>
                <td className="num">{BANK_COUNTS.vocabContext}</td>
              </tr>
              <tr>
                <td>Questions de vocabulaire générées ({BANK_COUNTS.vocabEntries} mots, 3 sens de traduction)</td>
                <td className="num">{BANK_COUNTS.vocabGenerated}</td>
              </tr>
              <tr>
                <td>Synonymes</td>
                <td className="num">{BANK_COUNTS.synonym}</td>
              </tr>
              <tr>
                <td>Compréhension des thèmes ({THEMES.length} thèmes)</td>
                <td className="num">{BANK_COUNTS.theme}</td>
              </tr>
              <tr>
                <td>Find the error</td>
                <td className="num">{BANK_COUNTS.error}</td>
              </tr>
              <tr>
                <td>Phrases à compléter en saisie libre</td>
                <td className="num">{BANK_COUNTS.typed}</td>
              </tr>
              <tr>
                <td>Trous dans {BANK_COUNTS.clozeTexts} paragraphes</td>
                <td className="num">{BANK_COUNTS.cloze}</td>
              </tr>
              <tr>
                <td>Questions sur {BANK_COUNTS.readingTexts} textes de compréhension</td>
                <td className="num">{BANK_COUNTS.reading}</td>
              </tr>
            </tbody>
          </table>
        </section>

        <section className="panel prose">
          <h2 className="section-title">Ce que tes supports ne permettent pas d'affirmer</h2>
          <ul className="fb-list">
            <li>que tous les chapitres des trois années sont présents ;</li>
            <li>que le prochain contrôle aura exactement le format d'une feuille Post-DUT ;</li>
            <li>que tous les mots de vocabulaire seront évalués, ni qu'une règle tombera à coup sûr ;</li>
            <li>que les réponses manuscrites visibles sur certaines feuilles sont toutes correctes.</li>
          </ul>
          <p>
            Les chiffres des thèmes (Great Resignation, fast fashion, Barcelone, écart salarial…) sont ceux des documents étudiés en cours : ce ne sont pas
            des statistiques actuelles. La feuille « News » (Nvidia) est une prise de notes d'actualité dont les faits n'ont pas été vérifiés.
          </p>
          <p>
            Une note manuscrite contenait « Had I know » : la forme correcte, utilisée sur le site, est <em className="en">Had I known</em>. La note
            traduisant <em className="en">to complete</em> par « compléter » est signalée : <em className="en">to complete</em> = terminer,{' '}
            <em className="en">to complement</em> = compléter.
          </p>
        </section>

        <section className="panel prose">
          <h2 className="section-title">Compréhension orale (TOEIC)</h2>
          <p>
            Tes notes rappellent les formats TOEIC (photos, question / réponse, conversation, monologue). Aucun fichier audio ni script n'était fourni : le
            site ne contient donc pas d'exercices d'écoute.
          </p>
        </section>

        <section className="panel prose">
          <h2 className="section-title">Comment marchent la progression et les erreurs</h2>
          <p>
            Chaque réponse est enregistrée dans ce navigateur. Une question ratée entre dans <a href={href('/errors')}>Mes erreurs</a> et n'en sort qu'après
            deux bonnes réponses de suite. Les séries proposent d'abord les questions jamais vues, puis celles ratées. Les quatre propositions sont mélangées
            à chaque fois : apprendre la position de la bonne réponse ne sert à rien.
          </p>
          <p>
            Raccourcis : touches A à D (ou 1 à 4) pour répondre, Entrée pour passer à la suite, flèches gauche et droite pour naviguer pendant un examen.
          </p>
        </section>
      </div>
    </div>
  );
}
