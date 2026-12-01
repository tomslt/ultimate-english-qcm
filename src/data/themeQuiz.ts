import { mcq } from './helpers';
import type { Level, McqItem, Src } from '../lib/types';

// QCM de compréhension des thèmes : réponses tirées des fiches (MASTER).
// options[0] = bonne réponse.

function t(theme: string) {
  let n = 0;
  return (lvl: Level, prompt: string, options: string[], exp: string, ctx?: string, src: Src = 'S', why?: string[]): McqItem => {
    n += 1;
    return mcq(`th-${theme}-${n}`, 'theme', lvl, src, prompt, options, exp, {
      theme,
      ctx,
      why,
      instr: ctx ? 'Read the text and choose the correct answer.' : 'Choose the correct answer.',
    });
  };
}

const ww = t('working-world');
const op = t('open-plan');
const rw = t('remote-work');
const cw = t('coworking');
const gr = t('great-resignation');
const st = t('stress');
const ff = t('fast-fashion');
const fo = t('food');
const ot = t('overtourism');
const sm = t('social-media');
const csr = t('csr');
const co = t('cobalt');
const ge = t('gender');
const ai = t('ai-education');
const bn = t('business-news');
const me = t('methods');

export const THEME_QUIZ: McqItem[] = [
  // ── The working world ──
  ww(2, 'What kind of programme is Tom following?', ['A sandwich course', 'Temp work', 'A job interview', 'A permanent job'],
    "Alterner cours et travail en entreprise = *a sandwich course* (formation en alternance).",
    'Tom is a third-year student. Every three weeks, he alternates between classes at university and work in a car dealership.', 'E'),
  ww(1, 'Which word describes a person who has sent an application for a job?', ['An applicant', 'An employer', 'A trainee', 'A shareholder'],
    "*an applicant* = un candidat (celui qui postule, *who applies*)."),
  ww(2, 'What happened to the workers?', ['They were made redundant.', 'They resigned.', 'They were promoted.', 'They were hired.'],
    "Perdre son emploi parce qu'il n'y a plus assez de travail = *to be made redundant / to be laid off* (licenciement économique).",
    'After the merger, the company closed two factories. Three hundred workers lost their jobs because there was no longer enough work for them.', 'E'),
  ww(2, 'Marie decided by herself to leave her job to start her own business. What did she do?', ['She resigned.', 'She was laid off.', 'She was dismissed.', 'She was made redundant.'],
    "Partir de sa propre initiative = *to resign* (démissionner). Les trois autres réponses décrivent une décision de l'employeur.", undefined, 'E'),
  ww(2, "What do recruiters do when they 'screen' applications?", ['They check them to keep the best candidates.', 'They show them on a screen.', 'They send them back to the applicants.', 'They translate them.'],
    "*to screen* = présélectionner, filtrer les candidatures."),
  ww(1, "In the expression 'to climb the career ladder', what does a person do?", ['Get promoted to higher positions', 'Change careers completely', 'Work on a building site', 'Leave the company'],
    "*to climb the career ladder* = gravir les échelons, progresser dans sa carrière."),

  // ── Open-plan offices ──
  op(1, 'According to the course, how is an open-plan workspace defined?', ['It offers little or no separation between each desk.', 'Each employee has a private office.', 'Employees work from home.', 'Several companies share the same building.'],
    "Définition du cours : *An open-plan workspace offers little or no separation between each desk.*"),
  op(1, 'Which of these is an ADVANTAGE of open-plan offices mentioned in the notes?', ['The layout can be changed very easily.', 'There is total privacy.', 'There is no noise at all.', 'Employees never feel watched.'],
    "Avantage noté : l'agencement (*layout*) est facile à modifier. Les trois autres contredisent les inconvénients du cours."),
  op(1, 'Which drawback does this employee describe?', ['Noise and distractions', 'A lack of communication', 'High membership fees', 'A long commute'],
    "Téléphones et conversations = bruit (*noise*) et distractions, inconvénients majeurs de l'open space.",
    "Since our company moved to an open space, I can't concentrate: phones ring all day and colleagues talk all around me.", 'E'),
  op(2, "Why is an open-plan office described as 'more economical'?", ['More workspaces and employees fit in the same place.', 'Employees bring their own computers.', 'Managers are paid less.', 'The company pays no rent.'],
    "Le cours : *It is more economical because more workspaces and employees can be in the same place.*"),
  op(2, "What can 'a lack of privacy' lead to in an open-plan office?", ['An increase in stress', 'Better team spirit', 'Lower rents', 'Fewer distractions'],
    "Le cours : *A lack of privacy can increase stress.*"),
  op(2, "'Employees may feel they are constantly watched over.' What does 'watched over' mean here?", ['Monitored by managers', 'Ignored by managers', 'Paid by managers', 'Replaced by managers'],
    "Ici, *to be watched over* = être surveillé en permanence (sentiment négatif lié à l'open space)."),

  // ── Remote work ──
  rw(1, 'What is a main drawback of remote work mentioned in the notes?', ['It can reduce social interaction and team spirit.', 'Employees have to commute every day.', 'It always increases salaries.', 'It makes the office too noisy.'],
    "Inconvénients notés : *a lack of social interaction*, *no team spirit*, isolement."),
  rw(1, 'Why does remote work save time and money?', ['Workers do not need to commute.', 'Workers are paid more.', 'Offices are cheaper.', 'Meetings are shorter.'],
    "Le cours : *You do not need to commute: it saves time and money.*"),
  rw(2, 'Which problem mentioned in the course does Sophie illustrate?', ['The line between professional and personal life is blurred.', 'A lack of privacy in the office', 'High membership fees', 'Too much commuting'],
    "Travailler le soir et le week-end sans jamais « décrocher » : la frontière vie pro / vie perso devient floue (*blurred*).",
    'Sophie works from home. She often answers emails late at night and during weekends; she feels she never really stops working.', 'E'),
  rw(2, "Which word is NOT a synonym of 'remote work'?", ['coworking', 'teleworking', 'telecommuting', 'working from home'],
    "*coworking* = travailler dans un espace partagé, ce n'est pas du télétravail. *teleworking* et *telecommuting* sont des synonymes de *remote work*."),
  rw(3, 'According to the notes, why can remote work help reduce environmental problems?', ['People commute less.', 'People print more documents.', 'Offices use more energy.', 'People buy more cars.'],
    "Moins de trajets domicile-travail (*no commuting*) = moins de pollution : c'est le lien entre deux avantages notés dans le cours."),
  rw(1, 'Which of these is presented as an advantage of remote work?', ['You can choose your own workspace.', 'You meet more colleagues.', "You share the company's culture better.", 'You have more team spirit.'],
    "Avantage noté : *You can choose your own workspace.* Les autres propositions sont au contraire présentées comme des faiblesses."),
  rw(2, "'Remote workers may not share the company's culture.' What does this mean?", ["They may not feel connected to the company's values and habits.", "They may not speak the company's language.", 'They may not be paid in the same currency.', 'They may not have the same computers.'],
    "*company culture* = culture d'entreprise : les valeurs et habitudes partagées."),

  // ── Coworking ──
  cw(1, 'What is a coworking space?', ['A shared workspace used by people from different companies or sectors', 'An office where each employee has a private room', 'A space for remote workers at home', 'A meeting room reserved for managers'],
    "Définition du cours : un espace de travail partagé par des personnes d'entreprises ou de secteurs différents."),
  cw(1, 'Which advantage of coworking is mentioned in the course?', ['It helps expand professional networks.', 'It is always free.', 'It guarantees privacy.', 'It is located in the countryside.'],
    "Avantage noté : *It helps expand professional networks.*"),
  cw(2, 'Why may commuting still be necessary for people who use coworking spaces?', ['Coworking spaces are often located in big cities.', 'They have to clock in at 8 a.m.', 'The spaces close at night.', 'They must visit clients every day.'],
    "Le cours : *Coworking spaces are often located in big cities, so commuting may be necessary.*"),
  cw(2, "Which advantage of coworking does Léa's story illustrate?", ['Meeting professionals from different fields', 'Paying lower membership fees', 'Having more privacy', 'Avoiding social interaction'],
    "Elle rencontre un développeur et un consultant : *to encounter professionals from different fields and sectors*.",
    'Léa is a freelance designer. In her coworking space, she has met a web developer and a marketing consultant, and they now work together on projects.', 'E'),
  cw(1, 'Which of these is a DRAWBACK of coworking spaces?', ['Membership fees may be high.', 'People can socialise.', 'It encourages interaction.', 'Workers feel part of a community.'],
    "Inconvénient noté : les frais d'adhésion (*membership fees*) peuvent être élevés. Les trois autres sont des avantages."),

  // ── The Great Resignation ──
  gr(1, "What was the 'Great Resignation'?", ['A wave of workers quitting their jobs after the pandemic', 'A wave of layoffs decided by companies', 'A strike in hospitals', 'A new law on retirement'],
    "*resignation* = démission : ce sont les salariés qui sont partis, pas les entreprises qui ont licencié."),
  gr(2, 'Which sector is NOT mentioned among those hit by many departures?', ['Mining', 'Hospitality', 'Retail', 'Health care'],
    "Les notes citent l'hôtellerie-restauration (*hospitality*), le commerce de détail (*retail*) et la santé (*health care*)."),
  gr(1, 'According to the notes, why did some workers leave their jobs?', ['Because of low wages', 'Because they were all dismissed', 'Because their companies closed', 'Because they retired early'],
    "Les notes : *Some workers left because of low wages.*"),
  gr(2, 'Which consequence of the Great Resignation does this illustrate?', ['Labour shortages and unfilled positions', 'Lower rents', 'Overtourism', 'An increase in unemployment'],
    "Des postes restent vacants faute de candidats : *labour shortage*, *unfilled positions*.",
    "A restaurant owner explains: 'I have put job ads online for months, but nobody applies. Three positions are still vacant.'", 'E'),
  gr(1, "'Employees reconsidered their priorities after the pandemic.' What does 'reconsidered' mean?", ['Thought again about', 'Forgot about', 'Wrote down', 'Paid for'],
    "*to reconsider* = reconsidérer, réfléchir à nouveau."),
  gr(3, 'According to the course document, how many unfilled positions were mentioned?', ['10.6 million', '4.5 million', '1 million', '15 million'],
    "Chiffre du document de cours (non actualisé) : *10.6 million unfilled positions*. 4,5 millions correspond au nombre de démissions noté dans l'exercice."),

  // ── Stress ──
  st(1, 'According to the notes, how do stress levels today compare with the period before the pandemic?', ['They are higher.', 'They are lower.', 'They are the same.', 'They have disappeared.'],
    "Les notes : les niveaux de stress sont plus élevés qu'avant la pandémie."),
  st(1, 'Which of these is NOT given as a cause of stress?', ['Long holidays', 'Global economic uncertainty', 'Remote and hybrid work', 'Home pressures'],
    "Causes notées : incertitude économique, travail à distance et hybride, moins de collaboration, pressions familiales, manque de soutien."),
  st(2, "'Stress levels are higher across the board.' What does 'across the board' mean?", ['In general, everywhere', 'In the boardroom only', 'On the notice board', 'Among managers only'],
    "*across the board* = partout, de manière générale, pour tout le monde."),
  st(1, 'Which solution is recommended for individuals?', ['People should look after themselves.', 'People should work longer hours.', 'People should avoid their families.', 'People should change jobs every year.'],
    "Les notes : *People should look after themselves.*"),
  st(3, 'Which expression from the notes describes this situation?', ['Stress is off the agenda.', 'Stress is across the board.', 'Stress is on strike.', 'Stress is in bulk.'],
    "*off the agenda* = retiré de l'ordre du jour, plus prioritaire.",
    'In a survey, managers admit that employee stress is no longer one of their priorities this year.', 'E'),
  st(1, "What does 'to cope with stress' mean?", ['To deal with stress', 'To cause stress', 'To share stress', 'To measure stress'],
    "*to cope with* = faire face à, gérer."),

  // ── Fast fashion ──
  ff(1, 'According to the article, what happened to clothing production between 2000 and 2014?', ['It doubled.', 'It halved.', 'It remained stable.', 'It tripled.'],
    "Le document (2019) : *Clothing production doubled from 2000 to 2014.*"),
  ff(1, 'Why is the fast-fashion business model criticised?', ['It encourages overconsumption and is not sustainable.', 'It produces clothes that last too long.', 'It only sells expensive clothes.', 'It refuses to sell online.'],
    "Le modèle est jugé non durable (*unsustainable*) et pousse à la surconsommation."),
  ff(2, 'Which measure is NOT mentioned as a possible solution?', ['Burning unsold stock', 'Using recycled materials', 'Limiting hazardous chemicals', 'Reusing unsold stock'],
    "Le document propose au contraire de réutiliser les invendus (*reuse unsold stock*)."),
  ff(2, 'Which trend from the document does this illustrate?', ['Consumers keep clothes for a shorter period.', 'Clothing production has decreased.', 'Brands use more recycled materials.', 'Clothes have become more expensive.'],
    "Porter un vêtement quelques fois puis le jeter : *consumers keep clothes for a shorter period*.",
    'Today, many consumers buy a T-shirt, wear it a few times and throw it away a few months later.', 'E'),
  ff(1, 'Which brands are studied in the document from The Independent?', ['Boohoo and Missguided', 'Zara and H&M', 'Nike and Adidas', 'Shein and Primark'],
    "Le document de *The Independent* (30 janvier 2019) étudie Boohoo et Missguided."),
  ff(2, 'What does SCAP stand for in the document?', ['Sustainable Clothing Action Plan', 'Sustainable Consumer Advertising Plan', 'Social Clothing Action Project', 'Safe Chemicals And Plastics'],
    "SCAP = *Sustainable Clothing Action Plan*."),
  ff(2, "'Some brands lag behind on environmental action.' This means that they…", ['are slower than others to act.', 'lead the way.', 'refuse to sell clothes.', 'are criticised for being too green.'],
    "*to lag behind* = être à la traîne."),

  // ── Food ──
  fo(1, 'What is food waste?', ['Food that is thrown away instead of being eaten', 'Food produced without chemicals', 'Food given to charities', 'Food sold in bulk'],
    "*food waste* = gaspillage alimentaire."),
  fo(1, 'According to the revision sheet, what should governments do?', ['Take action', 'Ban all supermarkets', 'Stop food production', 'Increase food prices'],
    "La fiche : *Governments should take action.*"),
  fo(2, "In the essay plan given in the course, what comes after 'Causes / problems'?", ['Consequences', 'Solutions', 'Conclusion', 'Introduction'],
    "Plan : Introduction → Causes / problems → Consequences → Solutions → Conclusion."),
  fo(2, 'What is the difference between Veganuary and Regenuary?', ['Regenuary is more moderate and does not eliminate meat.', 'Regenuary is stricter than Veganuary.', 'Veganuary lasts all year.', 'They are exactly the same.'],
    "Regenuary est présenté comme une façon plus modérée de manger durable, sans supprimer la viande."),
  fo(2, 'Which solution from the course does this illustrate?', ['Raising awareness', 'Eliminating meat', 'Increasing production', 'Closing canteens'],
    "Expliquer le problème aux élèves = sensibiliser (*to raise awareness*).",
    'A school organises workshops to explain to pupils how much food is thrown away in the canteen and why it matters.', 'E'),
  fo(2, 'According to the notes, what does scientific research indicate about a vegan diet?', ['It can help natural ecosystems.', 'It is dangerous for everyone.', 'It increases food waste.', 'It has no environmental impact.'],
    "Les notes : la recherche scientifique indique qu'un régime végan peut aider les écosystèmes naturels."),
  fo(2, "'This problem affects both the planet and society.' Which two kinds of consequences are meant?", ['Environmental and social', 'Economic and political', 'Physical and mental', 'Local and national'],
    "La fiche : *It has serious environmental and social consequences.*"),

  // ── Overtourism ──
  ot(1, 'What is overtourism?', ['Too many tourists visiting the same place', 'A lack of tourists in a city', 'Tourism in the countryside only', 'A tax on tourists'],
    "*overtourism* = surtourisme."),
  ot(1, 'How do short-term rentals affect residents, according to the document?', ['Housing becomes more expensive.', 'Rents fall.', 'Residents earn more from tourism.', 'There are more long-term flats.'],
    "La demande de locations de courte durée fait grimper le prix du logement."),
  ot(1, 'Which positive effect of tourism is mentioned?', ['It contributes to local economies and creates income.', 'It reduces traffic.', 'It lowers water consumption.', 'It makes housing cheaper.'],
    "Nuance du document : le tourisme *contributes to local economies and creates income*."),
  ot(2, "According to the document, Barcelona received about 15 million visitors the year before. How does this compare with the city's population?", ['About ten times the population', 'About the same as the population', 'Half of the population', 'A hundred times the population'],
    "Chiffre du document (non actualisé) : environ dix fois la population de la ville."),
  ot(2, 'Which word from the course best describes this reaction?', ['A backlash', 'A boom', 'A merger', 'A milestone'],
    "*a backlash* = une réaction négative, un mouvement de contestation.",
    "Residents of a tourist city sprayed water pistols at visitors and held signs saying 'Tourists go home'.", 'E'),
  ot(2, 'Which of these is NOT a consequence of overtourism mentioned in the notes?', ['Lower energy use', 'More traffic', 'More waste', 'Higher rents'],
    "Le document parle au contraire de plus de déchets, de consommation d'eau et d'énergie (*more energy use*)."),
  ot(2, 'Which source was used for this chapter?', ['A BBC News video', 'A CNN video', 'An article from The Independent', 'A Time Magazine cover'],
    "Chapitre 2 : vidéo BBC News *What is behind the rise in anti-tourism protests?* (CNN = Great Resignation ; The Independent = fast fashion)."),

  // ── Social media ──
  sm(1, 'Why do teenagers log on to social media, according to the document?', ['To build their social identity and interact with peers', 'To do their homework only', 'To find a job', 'To avoid their friends'],
    "Raisons notées : construire leur identité sociale, interagir avec leurs pairs, partager, se faire des amis."),
  sm(1, 'Which risk of excessive social media use is NOT mentioned?', ['Better sleep quality', 'Anxiety', 'Exposure to harmful content', 'Lower self-confidence'],
    "Le document cite au contraire une mauvaise qualité du sommeil (*poor sleep quality*)."),
  sm(1, 'Which of these is a solution mentioned in the notes?', ['Keeping phones out of bedrooms at night', 'Giving phones to younger children', 'Eating meals in front of screens', 'Removing all limits'],
    "Solution notée : *Keeping phones out of bedrooms at night.*"),
  sm(2, "What is the parents' role according to the notes?", ['Setting an example and setting limits', 'Banning the Internet completely', 'Letting teenagers decide everything', 'Checking only school grades'],
    "Rôle des parents : donner l'exemple, fixer des limites, parler ouvertement de la vie en ligne, créer des habitudes familiales."),
  sm(2, 'Which solution from the course does this match?', ['Delaying access to a first phone', 'Monitoring screen time', 'Creating a family social media plan', 'Encouraging screen-free activities'],
    "Attendre avant de donner un smartphone = *delaying access to a first phone*.",
    'Many experts recommend waiting until children are older before giving them their own smartphone.', 'E'),
  sm(2, 'In the TV debate script, what does the presenter say to stop two guests talking at the same time?', ['“One at a time, please!”', '“Let\'s start with you.”', '“Thank you all.”', '“Please, look at this.”'],
    "*One at a time, please!* = un à la fois, s'il vous plaît."),
  sm(2, "'Many problems stem from excessive screen time.' What does 'stem from' mean?", ['Come from', 'Lead to', 'Stop', 'Prevent'],
    "*to stem from* = provenir de. Attention : *lead to* (entraîner) inverse la cause et la conséquence."),
  sm(3, 'What comes first in the structure of the TV show script?', ['An opening: a hook based on a poster or a figure', 'The debate', 'The final conclusion', 'The presentation of the guests'],
    "Structure : Opening → Introduction → Presentation → Debate → Final conclusion."),

  // ── CSR ──
  csr(1, 'What does CSR stand for?', ['Corporate Social Responsibility', 'Company Sales Report', 'Customer Service Relations', 'Corporate Sustainability Rules'],
    "CSR = *Corporate Social Responsibility* = RSE."),
  csr(1, 'What are the three dimensions of the triple bottom line?', ['Profit, People, Planet', 'Price, Product, Place', 'Profit, Power, Planet', 'People, Price, Promotion'],
    "*Triple bottom line* = Profit, People, Planet. (Price, Product, Place, Promotion = le marketing mix.)"),
  csr(1, 'Historically, what was the main goal of companies, according to the course?', ['Maximising profit', 'Protecting the planet', 'Helping charities', 'Reducing working hours'],
    "Le cours : historiquement, les entreprises cherchaient surtout à maximiser le profit."),
  csr(2, 'Which of these is NOT one of the four kinds of CSR listed in the notes?', ['Political responsibility', 'Environmental responsibility', 'Ethical responsibility', 'Philanthropic responsibility'],
    "Les quatre catégories notées : environmental, ethical, philanthropic, economic."),
  csr(2, 'Which kind of CSR is this?', ['Philanthropic responsibility', 'Economic responsibility', 'Environmental responsibility', 'Legal responsibility'],
    "Donner de l'argent à des associations = responsabilité philanthropique.",
    'A supermarket chain gives 1 % of its profits to local charities every year.', 'E'),
  csr(1, 'Which benefit of CSR for companies is mentioned?', ['A better brand image', 'Lower taxes', 'No competitors', 'Fewer employees'],
    "Bénéfices notés : meilleure image de marque, identification aux valeurs, satisfaction des salariés, outil marketing."),
  csr(2, 'In the triple bottom line, which dimension covers human rights and fair practices?', ['People', 'Planet', 'Profit', 'Price'],
    "*People* = dimension sociale : santé, égalité, pratiques équitables, droits humains."),

  // ── Cobalt ──
  co(1, 'Why is cobalt in high demand?', ['It is used in batteries for rechargeable devices.', 'It is used to make clothes.', 'It is a food product.', 'It is used to build roads.'],
    "Le cobalt est essentiel aux batteries et aux technologies (*rechargeable devices*)."),
  co(3, "What is the 'paradox of the energy transition' described in the course?", ['The green transition increases demand for minerals sometimes linked to conflict and exploitation.', 'Green energy pollutes more than oil.', 'Batteries do not need minerals.', 'Mining has stopped in the DRC.'],
    "Paradoxe : la transition verte augmente la demande de minerais critiques, parfois extraits dans des zones de conflit et d'exploitation."),
  co(2, 'Why is it difficult for companies to know where their cobalt comes from?', ['It changes hands many times along the supply chain.', 'It is invisible.', 'It is produced in space.', 'Suppliers refuse to sell it.'],
    "Le cobalt *changes hands* (change de mains) à de nombreuses étapes de la chaîne d'approvisionnement."),
  co(1, 'Which of these problems in mines is mentioned in the text?', ['Child labour', 'Too much safety equipment', 'Very short working hours', 'High salaries'],
    "Le texte évoque le travail des enfants (*child labour*) et l'absence d'équipement de sécurité."),
  co(2, 'What is the dilemma at the end of the text?', ['Ethical responsibility vs the livelihoods of local communities', 'Price vs quality', 'Speed vs safety of cars', 'Online vs in-store sales'],
    "Dilemme : responsabilité éthique contre moyens de subsistance (*livelihoods*) des populations locales."),
  co(2, 'Which role was NOT part of the class debate on cobalt?', ["A representative of a bank's shareholders", 'A member of the Congolese government', 'A representative of Tesla', 'A local NGO / child protection organisation'],
    "Rôles du débat : gouvernement congolais, Tesla, consommateur européen, mineurs et communautés locales, ONG locale."),
  co(2, 'Which armed group is mentioned in the course in connection with the conflict in eastern DRC?', ['M23', 'NATO', 'The UN', 'OPEC'],
    "Le chapitre évoque le groupe rebelle M23 dans l'est de la RDC."),

  // ── Gender equality ──
  ge(1, "What is the 'glass ceiling'?", ['An invisible barrier preventing women from reaching top positions', 'A rule forcing companies to hire women', 'A type of office building', 'The minimum wage for women'],
    "*glass ceiling* = plafond de verre."),
  ge(2, "What is the 'sticky floor'?", ['Obstacles that prevent people from progressing from the lowest levels', 'A slippery office floor', 'A salary bonus for managers', 'A quota for boards'],
    "*sticky floor* = plancher collant : on reste bloqué en bas de l'échelle."),
  ge(2, 'According to the course document, what was the gender pay gap in the EU in 2022?', ['12.7 %', '2.7 %', '27 %', '50 %'],
    "Chiffre du document de cours (non actualisé) : 12,7 % en 2022."),
  ge(2, 'Which country had the lowest share of companies with at least two women on the board, according to the document?', ['Germany', 'France', 'The United States', 'They were all equal.'],
    "Document de cours : États-Unis 97 %, France 87 %, Allemagne 13 %."),
  ge(2, 'According to the notes, what else matters for job quality besides pay?', ['Working time, safety and use of skills', 'Only the company logo', 'The number of colleagues', 'The size of the office'],
    "Le document : la qualité d'un emploi dépend aussi du temps de travail, de la sécurité et de l'utilisation des compétences."),
  ge(2, 'Why are female-dominated sectors mentioned in the notes?', ['They are associated with lower pay.', 'They pay the highest salaries.', 'They have no managers.', 'They are all in technology.'],
    "Les secteurs à forte présence féminine (santé, soin) sont associés à des salaires plus faibles."),
  ge(3, 'What does this suggest?', ['Voluntary commitments did not yield enough results.', 'Quotas were never necessary.', 'Women refused to join boards.', 'Companies already had many women on boards.'],
    "Les engagements volontaires n'ont pas produit assez de résultats (*did not yield results*), d'où les quotas.",
    'In Germany, companies were first asked to appoint more women voluntarily. Years later, little had changed, so the government introduced a quota.', 'E'),

  // ── AI in education ──
  ai(1, 'Which argument in favour of AI in education is mentioned?', ["It can adapt exercises to each pupil's level.", 'It can replace all teachers.', 'It removes the need for schools.', 'It stops pupils from interacting.'],
    "Argument favorable noté : adapter les exercices au niveau de chaque élève."),
  ai(1, 'Which argument against AI in education is mentioned?', ['Pupils need to interact with other children.', 'AI is too slow.', 'AI is too expensive for everyone.', 'AI only works in English.'],
    "Argument défavorable noté : les élèves ont besoin d'interagir avec d'autres enfants."),
  ai(1, "'AI cannot be a substitute for teachers.' What does this mean?", ['AI cannot replace teachers.', 'AI cannot help teachers.', 'Teachers cannot use AI.', 'AI is better than teachers.'],
    "*a substitute for* = un substitut, un remplaçant."),
  ai(2, "What could happen 'in the long run' if teachers were removed from the equation?", ['It could harm pupils.', 'Pupils would learn faster.', 'Schools would make more profit.', 'Nothing would change.'],
    "Les notes : supprimer les enseignants pourrait nuire aux élèves à long terme."),
  ai(3, "In 'AI can complement teachers' work', what does 'complement' mean?", ['Add to and improve', 'Finish', 'Replace', 'Criticise'],
    "*to complement* = compléter, apporter un complément. Faux ami à surveiller : *to complete* = terminer.", undefined, 'E'),
  ai(2, 'How can AI help teachers, according to the notes?', ['By helping prepare lessons and identify what pupils already know', 'By marking all exams without teachers', "By choosing pupils' friends", 'By replacing school trips'],
    "Les notes : l'IA peut aider à préparer des leçons et à identifier ce que les élèves savent déjà faire."),

  // ── Business news ──
  bn(1, 'What happened to the CEO in the end?', ['He got his job back.', 'He was fired for good.', 'He sold the company.', 'He became a shareholder only.'],
    "*to be reinstated* = être réintégré dans ses fonctions.",
    'After a disagreement with the board, the CEO resigned. A week later, shareholders asked for his return and he was reinstated.', 'E'),
  bn(2, 'If a company controls 80 % of a market, it has a large…', ['market share.', 'share price.', 'stakeholder.', 'supply chain.'],
    "*market share* = part de marché. *share price* = cours de l'action."),
  bn(2, 'What is the problem?', ['A conflict of interest', 'A labour shortage', 'A sticky floor', 'A backlash'],
    "Avoir un intérêt personnel dans une décision professionnelle = *a conflict of interest*.",
    'A board member owns shares in a competitor while voting on a contract with that competitor.', 'E'),
  bn(2, "'The share price fell after the announcement.' What fell?", ["The value of the company's shares on the stock market", "The price of the company's products", 'The number of employees', "The CEO's salary"],
    "*share price* = cours de l'action."),
  bn(1, "'Revenue rose by roughly 20 %.' What does 'roughly' mean?", ['Approximately', 'Exactly', 'More than', 'Less than'],
    "*roughly* = environ."),

  // ── Methods ──
  me(2, 'According to the revision sheet, what should you AVOID when commenting on a graph?', ["Giving your opinion with 'I think'", "Starting the overview with 'Overall'", 'Describing the general trend', 'Comparing figures'],
    "La fiche demande de décrire et commenter, sans donner son opinion ni utiliser *I think*."),
  me(1, "In the flyer analysis method, what does 'target audience' refer to?", ['The people the flyer is aimed at', 'The colours of the flyer', 'The price of the flyer', 'The author of the flyer'],
    "*target audience* = le public cible."),
  me(1, 'Which sentence would you use to give an overview of a graph?', ['Overall, it can be clearly seen that sales increased.', 'I think this graph is very nice.', 'Thank you all.', 'One at a time, please!'],
    "Phrase de vue d'ensemble de la fiche : *Overall, it can be clearly seen that…*"),
  me(2, 'Which is the correct order of the graph commentary method?', ['Introduction → Overview → Detailed analysis → Conclusion', 'Conclusion → Overview → Introduction → Analysis', 'Overview → Introduction → Opinion → Conclusion', 'Analysis → Opinion → Introduction → Conclusion'],
    "Méthode : introduction (type, sujet, période) → overview → analyse détaillée → courte conclusion."),
  me(2, 'Which sentence suggests an improvement to a flyer?', ['They should have used more relevant colours.', 'The flyer is aimed at young people.', 'The headline is eye-catching.', 'The aim of this flyer is to raise awareness.'],
    "*should have* + participe passé exprime ce qu'il aurait fallu faire : c'est une piste d'amélioration."),
];
