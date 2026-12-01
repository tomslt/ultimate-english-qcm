import type { Level, McqItem, Passage, Src } from '../lib/types';

// Paragraphes à trous. Dans le texte, chaque trou s'écrit {{bonne réponse|piège 1|piège 2|piège 3}}.
// notes[i] = [notion de grammaire ou '' pour le vocabulaire, explication].

interface ClozeDef {
  id: string;
  title: string;
  theme: string;
  lvl: Level;
  src: Src;
  intro?: string;
  text: string[];
  notes: [string, string][];
}

const DEFS: ClozeDef[] = [
  {
    id: 'remote',
    title: 'Working from home',
    theme: 'remote-work',
    lvl: 2,
    src: 'E',
    text: [
      'Since the pandemic, more and more employees {{have been working|are working|worked|work}} from home at least two days a week. For many of them, the main {{upside|drawback|layout|privacy}} is obvious: they no longer have to commute, {{which|who|what|whose}} saves both time and money.',
      '{{However|Although|Despite|Because}}, remote work also has its drawbacks. Many workers say they miss the team {{spirit|work|ladder|network}} of the office, and some find it hard to switch off in the evening because the line between their professional and personal lives has become {{blurred|blurring|blur|blurs}}.',
    ],
    notes: [
      ['present-perfect', '*Since the pandemic* → action commencée dans le passé et qui continue → present perfect (ici continu : *have been working*).'],
      ['', "La suite décrit un avantage (gagner du temps et de l'argent) → *upside*. *drawback* = inconvénient."],
      ['relatives', "*which* reprend toute l'idée précédente (ne plus faire de trajet). *what* ne reprend jamais un antécédent."],
      ['connectors', 'Opposition en début de phrase suivie d\'une virgule → *However*. *Although* et *Because* demandent une proposition, *Despite* un nom.'],
      ['', "*team spirit* = esprit d'équipe."],
      ['word-forms', 'Après *become*, il faut un adjectif : *blurred* (flou).'],
    ],
  },
  {
    id: 'openspace',
    title: 'Life in an open space',
    theme: 'open-plan',
    lvl: 1,
    src: 'E',
    text: [
      'Two years ago, our company {{moved|has moved|moves|had move}} to an open-plan office. The idea was {{simple|simply|simplicity|simplify}}: with little or no separation between desks, communication would be easier.',
      'It is true that we now get information {{more quickly|quicklier|most quickly|more quick}} than before. But the noise is a real problem: phones ring all day and it is difficult {{to concentrate|concentrating|concentrate|to concentrating}}. Several colleagues complain {{about|of|on|for}} the lack of privacy, and some even feel that they are constantly {{watched|watching|watch|to watch}} over by their managers.',
    ],
    notes: [
      ['past-simple', '*Two years ago* → past simple.'],
      ['word-forms', 'Après *was*, il faut un adjectif : *simple*.'],
      ['comparatives', "Comparatif d'un adverbe en -ly : *more quickly … than*."],
      ['gerund-infinitive', '*It is difficult* + *to* + base verbale.'],
      ['prepositions', '*complain about something*.'],
      ['passive', 'Ils sont surveillés (ils subissent l\'action) → passif : *are watched over*.'],
    ],
  },
  {
    id: 'resignation',
    title: 'The Great Resignation',
    theme: 'great-resignation',
    lvl: 2,
    src: 'E',
    text: [
      'After the pandemic, millions of American workers {{quit|have quit|quits|quitting}} their jobs in what became known as the Great Resignation. Many of them left {{because of|because|despite|although}} low wages, while others had simply reconsidered their {{priorities|properties|privacy|profits}}.',
      'The {{hospitality|hospital|hostility|housing}} sector, which includes hotels and restaurants, was hit particularly hard. As a result, many businesses faced a labour {{shortage|shortcut|shoreline|short}}: by the end of the year, millions of positions {{were still|are still|was still|have still}} unfilled.',
    ],
    notes: [
      ['past-simple', 'Récit au passé (*became*, *left*) → past simple. *quit* est irrégulier : quit / quit / quit.'],
      ['connectors', 'Cause + nom (*low wages*) → *because of*.'],
      ['', '*priorities* = priorités. Les autres mots se ressemblent mais n\'ont pas de sens ici.'],
      ['', "*hospitality* = l'hôtellerie-restauration (*hospital* = hôpital, *hostility* = hostilité)."],
      ['', "*a labour shortage* = une pénurie de main-d'œuvre."],
      ['auxiliaries', 'Récit au passé + sujet pluriel (*positions*) → *were still*.'],
    ],
  },
  {
    id: 'stress',
    title: 'Coping with stress',
    theme: 'stress',
    lvl: 2,
    src: 'E',
    text: [
      'According to recent surveys, stress levels are higher than before the pandemic, not only among workers but across the {{board|table|floor|line}}. Experts {{point out|points out|pointing out|pointed outs}} several causes: global economic uncertainty, hybrid work and {{less|fewer|least|a few}} collaboration between colleagues.',
      'To {{cope|face|manage|handle}} with this pressure, people should look after {{themselves|theirselves|them|themself}} and keep a plan for their families. Companies, for their part, {{should|should to|must to|ought}} pay more attention to employee well-being.',
    ],
    notes: [
      ['', 'Expression figée : *across the board* = partout, de manière générale.'],
      ['present-simple', 'Sujet pluriel (*Experts*) → *point out*, sans -s.'],
      ['quantifiers', '*collaboration* est indénombrable → *less*. *fewer* s\'emploie avec un pluriel.'],
      ['phrasal-verbs', '*cope with* = faire face à. (*face* et *handle* se construisent sans *with*.)'],
      ['', 'Pronom réfléchi de *people* → *themselves*.'],
      ['modals', 'Conseil → *should* + base verbale (sans *to*).'],
    ],
  },
  {
    id: 'fashion',
    title: 'The price of fast fashion',
    theme: 'fast-fashion',
    lvl: 3,
    src: 'E',
    intro: 'Chiffres tels qu\'ils figurent dans le document de cours (2019).',
    text: [
      'Fast fashion has transformed the way we buy clothes. Between 2000 and 2014, clothing production {{doubled|has doubled|doubles|was doubling}}, and by 2014 the number of garments produced exceeded 100 {{billion|billions|billions of|billion of}}. At the same time, consumers keep their clothes for a {{shorter|shortest|more short|most short}} period.',
      'Critics say that this business model is not {{sustainable|sustainability|sustain|sustained}} because it encourages overconsumption. Some brands, {{which|who|what|whose}} have been criticised for lagging behind on environmental action, now promise to use recycled materials and to reuse their {{unsold|unsell|unsale|unselling}} stock.',
    ],
    notes: [
      ['past-simple', 'Période terminée (*between 2000 and 2014*) → past simple.'],
      ['numbers', 'Après un nombre précis (*100*), *billion* reste invariable et sans *of*.'],
      ['comparatives', "Comparatif d'un adjectif court : *shorter* (plus courte qu'avant)."],
      ['word-forms', 'Après *is not*, il faut un adjectif : *sustainable* (durable).'],
      ['relatives', 'Relative entre virgules sur des choses (*brands*) → *which*.'],
      ['', '*unsold stock* = les invendus.'],
    ],
  },
  {
    id: 'foodwaste',
    title: 'Food waste',
    theme: 'food',
    lvl: 1,
    src: 'E',
    text: [
      'Food waste is a major issue in our society. Every year, millions of tons of food {{are thrown|throw|are throwing|is thrown}} away, {{while|despite|because of|unless}} many people cannot afford a proper meal. This problem has serious environmental and social {{consequences|consequently|consequent|consequenced}}.',
      'To reduce food waste, people should change {{their|there|they\'re|its}} consumption habits, and governments should {{take|make|do|put}} action. Initiatives such as Veganuary, {{which|who|where|what}} encourages people to try a vegan diet in January, also help to raise awareness.',
    ],
    notes: [
      ['passive', 'La nourriture est jetée (passif) ; sujet pluriel (*millions of tons*) → *are thrown*.'],
      ['connectors', 'Opposition entre deux faits → *while* (alors que).'],
      ['word-forms', 'Après un adjectif (*social*), il faut un nom : *consequences*.'],
      ['word-forms', 'Possessif de *people* → *their* (*there* = là ; *they\'re* = they are).'],
      ['', 'Collocation : *take action* = agir.'],
      ['relatives', 'Antécédent = une chose (*Veganuary*) → *which*.'],
    ],
  },
  {
    id: 'tourism',
    title: 'Too many tourists?',
    theme: 'overtourism',
    lvl: 2,
    src: 'E',
    intro: 'Chiffres tels qu\'ils figurent dans le document de cours.',
    text: [
      "Barcelona welcomed around 15 {{million|millions|millions of|million of}} visitors the year before the protests, about ten times the city's population. Residents complain that short-term rentals {{have pushed|has pushed|pushing|have push}} up rents: according to the document, the average rent has doubled over the past decade.",
      'Tourism {{contributes|contribute|is contribute|contributing}} to the local economy, but it also brings overcrowding, more traffic and more waste. {{That is why|Despite|Although|However}} thousands of locals have taken to the streets. Some cities are now considering {{limiting|to limit|limit|limited}} the number of cruise ships {{that|who|whose|what}} can stop in their ports.',
    ],
    notes: [
      ['numbers', 'Nombre précis (*15*) → *million* invariable, sans *of*.'],
      ['present-perfect', 'Résultat présent d\'une évolution ; sujet pluriel (*rentals*) → *have pushed*.'],
      ['present-simple', 'Sujet singulier (*Tourism*) → *contributes*.'],
      ['connectors', 'Conséquence logique de ce qui précède → *That is why* (c\'est pourquoi).'],
      ['gerund-infinitive', '*consider* + V-ing.'],
      ['relatives', 'Antécédent = des choses (*cruise ships*), relative sans virgule → *that* (ou *which*).'],
    ],
  },
  {
    id: 'teens',
    title: 'Teenagers online',
    theme: 'social-media',
    lvl: 2,
    src: 'E',
    text: [
      'For many teenagers, getting a first phone is an important {{milestone|millstone|headline|deadline}}. They {{log|look|turn|take}} on to social media to build their social identity and to interact with their {{peers|pairs|piers|pears}}.',
      'However, research shows that excessive use can lead to anxiety and sleep disruptions. Many of these problems {{stem|stems|stemming|to stem}} from the time spent online at night. Experts therefore advise parents to keep phones out of bedrooms, to avoid {{using|to use|use|used}} screens during meals and to {{set|put|make|do}} an example themselves.',
    ],
    notes: [
      ['', '*a milestone* = une étape importante (*millstone* = fardeau).'],
      ['phrasal-verbs', '*to log on (to)* = se connecter.'],
      ['', '*peers* = pairs, personnes du même âge.'],
      ['present-simple', 'Sujet pluriel (*Many of these problems*) au présent → *stem from*.'],
      ['gerund-infinitive', '*avoid* + V-ing.'],
      ['', 'Collocation : *set an example* = donner l\'exemple.'],
    ],
  },
  {
    id: 'csr',
    title: 'Beyond profit',
    theme: 'csr',
    lvl: 2,
    src: 'E',
    text: [
      "Historically, companies had one main goal: {{maximising|maximise|to maximising|maximised}} profit. Today, many of them recognise {{that|what|which|who}} they also have a responsibility towards people and the planet. This idea is known as the triple bottom line.",
      "A good CSR policy can improve a company's brand image and help it {{to attract|attracting|attracted|attracts}} talented employees. {{However|Although|Despite|Whereas}}, some companies are accused of greenwashing: they claim to be green without changing {{their|there|its|his}} practices. Consumers are more and more aware {{of|to|at|with}} these strategies.",
    ],
    notes: [
      ['gerund-infinitive', 'Après les deux-points, le but est exprimé par un nom verbal : *maximising profit*.'],
      ['relatives', '*recognise that* + proposition complète. *what* signifierait « ce que ».'],
      ['gerund-infinitive', '*help someone (to) do* : base verbale ou *to* + base verbale.'],
      ['connectors', 'Opposition en début de phrase avec virgule → *However*.'],
      ['word-forms', 'Sujet pluriel (*some companies*) → possessif *their*.'],
      ['prepositions', '*aware of* (conscient de).'],
    ],
  },
  {
    id: 'cobalt',
    title: 'Cobalt: the hidden cost of batteries',
    theme: 'cobalt',
    lvl: 3,
    src: 'E',
    text: [
      'Cobalt is a critical mineral {{used|using|uses|use}} in the batteries of most rechargeable devices. A large part of it comes from the east of the Democratic Republic of the Congo, {{where|which|when|whose}} many families rely on mining as a source of income.',
      "However, the reality is harsh: miners often work without safety equipment, and some children work in the mines instead of {{going|go|to go|went}} to school. For international companies, it is difficult to trace the origin of cobalt because it changes {{hands|fingers|heads|sides}} many times along the supply chain. Some companies have asked {{their|there|its|her}} suppliers to follow stricter rules. But if they stopped buying cobalt from the region, local communities {{would lose|will lose|would have lost|lost}} their livelihoods.",
    ],
    notes: [
      ['passive', 'Participe passé à valeur passive : un minerai *(which is) used* dans les batteries.'],
      ['relatives', 'Lieu + proposition complète → *where*.'],
      ['gerund-infinitive', '*instead of* (préposition) + V-ing.'],
      ['', 'Expression figée : *to change hands* = changer de mains.'],
      ['word-forms', 'Sujet pluriel (*Some companies*) → *their*.'],
      ['conditionals', 'Type 2 : *if they stopped* → *would lose*.'],
    ],
  },
  {
    id: 'gender',
    title: 'Breaking the glass ceiling',
    theme: 'gender',
    lvl: 3,
    src: 'E',
    intro: 'Chiffres tels qu\'ils figurent dans le document de cours.',
    text: [
      'The glass ceiling refers to the invisible barriers {{that|who|what|whose}} prevent women from reaching top positions. According to the course document, the gender pay gap in the EU {{was|is being|has been|were}} 12.7 % in 2022: on average, women earned less per hour than men.',
      'One reason is that women and men do not always work in the same sectors; female-dominated jobs, such as care work, are often {{less|fewer|lesser|least}} well paid. In Germany, {{where|which|that|what}} voluntary commitments did not yield enough results, the government decided {{to introduce|introducing|introduce|introduced}} quotas for company boards. In the document, only 13 % of German companies had at least two women on their boards, {{compared|comparing|compare|comparison}} with 87 % in France.',
    ],
    notes: [
      ['relatives', 'Antécédent = des choses (*barriers*), relative sans virgule → *that* (ou *which*).'],
      ['past-simple', 'Date passée (*in 2022*) + sujet singulier (*the gap*) → *was*.'],
      ['comparatives', 'Infériorité devant un adjectif / adverbe → *less* (*less well paid*).'],
      ['relatives', 'Lieu (*Germany*) + proposition complète → *where*.'],
      ['gerund-infinitive', '*decide* + *to* + base verbale.'],
      ['prepositions', '*compared with* = comparé à.'],
    ],
  },
  {
    id: 'ai',
    title: 'AI at school',
    theme: 'ai-education',
    lvl: 2,
    src: 'E',
    text: [
      "Artificial intelligence is changing the way pupils learn. Some platforms can adapt exercises to each pupil's level, {{which|who|what|where}} helps them make progress. AI can also help teachers {{prepare|preparing|prepared|to preparing}} their lessons.",
      '{{Nevertheless|Therefore|Moreover|Because}}, many experts believe that AI cannot be a substitute {{for|to|of|at}} teachers. Children need to interact with {{other|others|another|an other}} children, and learning is a human process. If schools removed teachers from the equation, pupils {{would suffer|will suffer|would have suffered|suffered}} in the long run.',
    ],
    notes: [
      ['relatives', "*which* reprend toute l'idée précédente (adapter les exercices)."],
      ['gerund-infinitive', '*help someone do* (ou *to do*).'],
      ['connectors', 'Opposition avec les avantages cités → *Nevertheless* (néanmoins).'],
      ['prepositions', '*a substitute for* = un substitut à.'],
      ['quantifiers', 'Devant un nom pluriel → *other* (invariable).'],
      ['conditionals', 'Type 2 : *If schools removed* → *would suffer*.'],
    ],
  },
  {
    id: 'internship',
    title: "Julia's first job",
    theme: 'working-world',
    lvl: 1,
    src: 'E',
    text: [
      'Last year, Julia {{applied|candidated|postulated|asked}} for an internship in a fashion brand. She sent her CV with a cover letter {{explaining|explain|explained|to explaining}} why she wanted the job. A week later, the recruiter called her for a job interview.',
      'During the interview, she was asked about her strengths and {{weaknesses|weakeners|weakly|weaken}}. She must {{have impressed|impress|impressed|having impressed}} the recruiter, because she was offered the position. She {{has been working|works|is working|worked}} there for six months now, and she is very happy.',
    ],
    notes: [
      ['', '*to apply for a job / an internship* = postuler. *postulate* est un faux ami.'],
      ['gerund-infinitive', 'Participe présent qui décrit la lettre : *a cover letter explaining why…*'],
      ['', '*strengths and weaknesses* = forces et faiblesses.'],
      ['modals', 'Déduction sur le passé → *must have* + participe passé.'],
      ['present-perfect', '*for six months now* + situation qui continue → present perfect (continu).'],
    ],
  },
];

// ── Construction des passages et des items ───────────────────

const BLANK = /\{\{(.+?)\}\}/g;

function sentenceAround(paragraph: string, marker: string): string {
  const parts = paragraph.split(/(?<=[.!?])\s+/);
  return parts.find((p) => p.includes(marker)) ?? paragraph;
}

function build() {
  const passages: Passage[] = [];
  const items: McqItem[] = [];
  for (const d of DEFS) {
    let k = 0;
    const answers: string[] = [];
    const optionsList: string[][] = [];
    const paragraphs = d.text.map((p) =>
      p.replace(BLANK, (_m, inner: string) => {
        const opts = inner.split('|');
        optionsList.push(opts);
        answers.push(opts[0]);
        const marker = `[[${k}]]`;
        k += 1;
        return marker;
      }),
    );
    const ids: string[] = [];
    optionsList.forEach((opts, i) => {
      const para = paragraphs.find((p) => p.includes(`[[${i}]]`)) ?? '';
      let sentence = sentenceAround(para, `[[${i}]]`);
      sentence = sentence.replace(/\[\[(\d+)\]\]/g, (_m, j: string) => (Number(j) === i ? '___' : answers[Number(j)]));
      const [notion, exp] = d.notes[i] ?? ['', ''];
      const id = `cz-${d.id}-${i + 1}`;
      ids.push(id);
      items.push({
        id,
        kind: 'mcq',
        cat: 'fill',
        lvl: d.lvl,
        src: d.src,
        theme: d.theme,
        notion: notion || undefined,
        prompt: sentence,
        options: opts,
        exp: exp || `Bonne réponse : *${opts[0]}*.`,
        passage: `cz-${d.id}`,
        blank: i,
        instr: `Choose the word that fills gap ${i + 1}.`,
      });
    });
    passages.push({
      id: `cz-${d.id}`,
      kind: 'cloze',
      title: d.title,
      theme: d.theme,
      lvl: d.lvl,
      src: d.src,
      intro: d.intro,
      paragraphs,
      itemIds: ids,
    });
  }
  return { passages, items };
}

const built = build();
export const CLOZE_PASSAGES: Passage[] = built.passages;
export const CLOZE_ITEMS: McqItem[] = built.items;
