# Ultimate English QCM

Site de révision pour le QCM d'anglais du BUT Techniques de Commercialisation (3e année). Tout le contenu est construit à partir du fichier de synthèse `ENGLISH_MASTER_FILE_BUT_TC.md` : notions de grammaire, vocabulaire et thèmes vus en cours, documents étudiés, méthodes.

**Site en ligne : https://tomslt.github.io/ultimate-english-qcm/**

Le site fonctionne sur ordinateur et sur téléphone, sans compte. La progression est enregistrée dans le navigateur.

## Ce que contient le site

| Module | Contenu |
|---|---|
| Tableau de bord | Taux de réussite, questions faites, points forts, difficultés, derniers résultats, maîtrise par notion et par thème, prochaine chose à travailler, plan de révision sur 2 jours |
| Grammaire | 25 notions (temps, passif, conditionnels, modaux, relatives, articles, prépositions, phrasal verbs, connecteurs…). Pour chacune : explication en français, structure, exemples, pièges classiques, puis entraînement limité à la notion (progressif ou difficile) |
| Vocabulaire | 440 mots et expressions classés par thème. Exercices EN → FR, FR → EN, définition, mot en contexte, phrase à compléter, plus des flashcards et la liste complète |
| QCM | Séries de 10, 20, 30 ou 50 questions A/B/C/D, filtrables par type et par niveau, avec correction immédiate ou en fin de série |
| Textes à trous | Phrases à compléter au clavier, phrases à trous à choix multiple, et 13 textes où le contexte est nécessaire pour trouver la réponse |
| Find the error | Phrase découpée en 4 segments A–D ; la correction donne la phrase corrigée, l'explication, la règle et une phrase de vérification |
| Synonymes | Synonymes en contexte, de plus en plus difficiles, avec des faux amis et des mots proches comme pièges |
| Compréhension écrite | 12 textes de difficulté croissante. Questions : idée générale, détail, vocabulaire en contexte, cause / conséquence, déduction, idée principale |
| Examen blanc | Formats 8, 15, 30 et 45 minutes, ou personnalisé. Minuteur, navigation libre entre les questions, questions marquées, aucune correction avant la fin. Résultat : score, %, note sur 20, correction complète, notions faibles et entraînement ciblé |
| Mes erreurs | Toutes les questions ratées, regroupées par notion. Une question sort de la liste après deux bonnes réponses d'affilée |
| Progression | Historique, courbe des scores, tableaux par notion et par thème, export / import / remise à zéro |
| Fiches | 15 fiches thèmes (définition, idées clés, chiffres des documents, phrases utiles) et 5 fiches méthode (graphique, flyer, essai, débat télévisé, image) |

### La correction

Chaque correction affiche : ta réponse, la bonne réponse, l'explication en français, la règle ou le sens à retenir, pourquoi chacune des autres propositions est fausse, et un exemple supplémentaire. En mode examen, la correction n'apparaît qu'à la fin.

### Raccourcis clavier

Pendant une série : `A` `B` `C` `D` (ou `1` à `4`) pour répondre, `Entrée` pour valider ou passer à la suite.

## Banque de questions

| Catégorie | Questions |
|---|---|
| Grammaire (25 notions) | 289 |
| Vocabulaire en contexte | 58 |
| Thèmes du cours (compréhension des documents) | 102 |
| Synonymes | 68 |
| Find the error | 69 |
| Phrases à compléter au clavier | 55 |
| Textes à trous (13 textes) | 77 |
| Compréhension écrite (12 textes) | 83 |
| **Total des questions rédigées** | **801** |
| Questions de vocabulaire générées à partir des 440 entrées | 1 105 |

Niveaux : 184 questions de niveau 1, 396 de niveau 2, 192 de niveau 3 et 29 de niveau 4. Les bonnes réponses sont réparties entre A, B, C et D : l'ordre des propositions est tiré au hasard à chaque affichage.

### D'où viennent les questions

Chaque question porte une étiquette :

- **Tes supports** : la question porte directement sur un élément du fichier de synthèse (une règle, un mot, un chiffre ou un document vu en cours). 377 questions.
- **Entraînement** : la question a été ajoutée pour s'entraîner sur une notion du cours, avec d'autres phrases. 424 questions.

Aucune question n'est présentée comme une question du professeur ou d'un contrôle réel. Les chiffres des fiches thèmes sont ceux des documents de cours, pas des statistiques actualisées.

## Utiliser le site

1. Ouvre https://tomslt.github.io/ultimate-english-qcm/ (sur téléphone, « Ajouter à l'écran d'accueil » le transforme en raccourci).
2. Commence par le tableau de bord : il propose un diagnostic, puis la prochaine notion à travailler.
3. Suis le plan sur 2 jours ou entraîne-toi module par module.
4. Passe un examen blanc, puis refais les questions de « Mes erreurs » jusqu'à ce que la liste soit vide.

### Où est enregistrée la progression

Les réponses sont enregistrées dans le `localStorage` du navigateur (clé `ueq:v1`), uniquement sur l'appareil utilisé. Rien n'est envoyé sur un serveur. Conséquences :

- la progression d'un téléphone n'apparaît pas sur l'ordinateur ; pour la transférer, utilise **Progression → Exporter**, puis **Importer** sur l'autre appareil ;
- en navigation privée, ou si les données du site sont effacées, la progression est perdue ;
- un examen commencé reprend là où il en était après un rechargement de la page, minuteur compris.

## Développement

Il faut Node.js 20.19 ou plus récent (22 recommandé).

```bash
npm install
npm run dev        # serveur local sur http://localhost:5173
```

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | Construit le site dans `dist/` |
| `npm run preview` | Sert le dossier `dist/` en local |
| `npm run typecheck` | Vérification TypeScript |
| `npm run validate` | Contrôle de la banque de questions (identifiants uniques, 4 propositions différentes, explications présentes, références aux notions et aux thèmes, doublons, textes à trous, distracteurs de vocabulaire, taille des examens) |
| `npm test` | Tests automatiques (moteur de séries et d'examens, stockage, interface) |
| `npm run check` | Les quatre vérifications à la suite : typecheck, validate, test, build |
| `npm run smoke` | Parcours complet dans Chrome avec captures d'écran (voir l'en-tête de `scripts/smoke.mjs`) |
| `npm run deploy` | Construit puis publie le site sur la branche `gh-pages` |

Stack : Vite, React 19, TypeScript, Vitest. Aucune dépendance côté serveur : le site est entièrement statique.

### Structure

```
src/
  data/         contenu : notions, questions, vocabulaire, textes, fiches, plan
  lib/          moteur : banque, génération du vocabulaire, séries, examens, statistiques, stockage
  components/   question, correction, texte à trous, graphiques, mise en page
  pages/        une page par module
scripts/        validation de la banque, test navigateur, publication
tests/          tests Vitest
```

Pour ajouter une question, il suffit de l'écrire dans le fichier de `src/data/` correspondant (la bonne réponse en premier dans la liste des propositions, l'ordre est mélangé à l'affichage), puis de lancer `npm run validate`.

## Déploiement

Le site est publié avec GitHub Pages à partir de la branche `gh-pages` (réglage du dépôt : **Settings → Pages → Deploy from a branch → `gh-pages` / root**).

- **Automatique** : chaque push sur `main` lance le workflow `.github/workflows/deploy.yml`, qui vérifie le projet (typecheck, validation, tests), construit le site et met à jour `gh-pages`.
- **Manuel** : `npm run deploy` fait la même chose depuis un ordinateur qui a les droits de push sur le dépôt.

La publication prend en général une à deux minutes. Le site utilise des chemins relatifs (`base: './'`), donc le dossier `dist/` peut aussi être déposé tel quel sur Netlify, Vercel ou n'importe quel hébergement statique (commande de build `npm run build`, dossier publié `dist`).

## Statistiques de visite

Le site compte les visites avec [GoatCounter](https://www.goatcounter.com) : nombre de visiteurs, pages consultées, appareil, provenance. Le tableau de bord est privé (seul le propriétaire du compte le voit) et aucun cookie n'est posé.

- Le code du compte se règle dans `src/lib/analytics.ts` (`GOATCOUNTER_CODE`). Vide = rien n'est envoyé.
- Rien n'est compté en local ni pendant les tests.
- Pour ne pas compter ses propres visites : ouvrir une fois le site avec `?moi` à la fin de l'adresse (`https://tomslt.github.io/ultimate-english-qcm/?moi`), sur chaque navigateur ou téléphone utilisé. `?moi=0` annule.
- Les bloqueurs de publicité bloquent souvent GoatCounter : les chiffres sont un minimum.

## Limites connues

- Pas de synchronisation entre appareils (seulement l'export / import manuel).
- Le site ne couvre pas l'oral ni la compréhension audio.
- Le fichier de synthèse ne garantit pas que tous les chapitres des trois années sont présents, ni le format exact du prochain contrôle : le site s'entraîne sur ce qui figure dans ce fichier.
