import { mcq } from './helpers';
import type { Level, McqItem, Src } from '../lib/types';

// Vocabulaire en contexte : choisir le mot adapté à la phrase. options[0] = bonne réponse.

let n = 0;
function c(theme: string, lvl: Level, src: Src, prompt: string, options: string[], exp: string, why?: string[]): McqItem {
  n += 1;
  return mcq(`vc-${n}`, 'vocab', lvl, src, prompt, options, exp, { theme, why, instr: 'Choose the word that best completes the sentence.' });
}

export const VOCAB_CONTEXT: McqItem[] = [
  // Working world
  c('working-world', 1, 'S', 'Please send your CV and a ___ explaining why you want the job.', ['cover letter', 'job offer', 'starting salary', 'job-seeker'],
    '*a cover letter* = une lettre de motivation, envoyée avec le CV.', ["*a job offer* = une offre d'emploi (c'est l'employeur qui la fait).", '*starting salary* = salaire de départ.', "*a job-seeker* = un demandeur d'emploi."]),
  c('working-world', 1, 'S', 'There were over 300 ___ for this position, so the recruiters had to screen them carefully.', ['applicants', 'employers', 'shareholders', 'suppliers'],
    '*applicants* = candidats.', ['*employers* = employeurs.', '*shareholders* = actionnaires.', '*suppliers* = fournisseurs.']),
  c('working-world', 2, 'S', 'After six months of job hunting, she finally received a ___ from a fashion brand.', ['job offer', 'cover letter', 'job-seeker', 'workspace'],
    "*a job offer* = une offre d'emploi.", ['La lettre de motivation est envoyée par le candidat.', "*a job-seeker* = un demandeur d'emploi.", '*a workspace* = un espace de travail.']),
  c('working-world', 2, 'S', 'He was ___ when the factory closed, along with 200 other workers.', ['made redundant', 'hired', 'promoted', 'reinstated'],
    '*to be made redundant* = être licencié pour raisons économiques.', ['*hired* = embauché.', '*promoted* = promu.', '*reinstated* = réintégré.']),
  c('working-world', 2, 'S', 'To get a better position, you need to climb the career ___.', ['ladder', 'stairs', 'step', 'chain'],
    'Expression figée : *to climb the career ladder* = gravir les échelons.', ["*stairs* = escalier : l'expression n'existe pas.", '*step* = une marche.', '*chain* = chaîne.']),
  c('working-world', 2, 'S', 'Students on a ___ course alternate periods at school and in a company.', ['sandwich', 'temporary', 'full', 'double'],
    '*a sandwich course* = une formation en alternance.', ['*temporary* = temporaire.', '*full* = complet.', '*double* = double.']),
  c('working-world', 2, 'S', 'Employees must ___ in when they arrive and out when they leave.', ['clock', 'look', 'give', 'take'],
    '*to clock in / out* = pointer à l\'arrivée / au départ.', ['*look in* = passer voir.', '*give in* = céder.', '*take in* = comprendre, héberger.']),
  c('working-world', 2, 'S', 'She ___ for a job at a car manufacturer last week.', ['applied', 'candidated', 'postulated', 'requested'],
    '*to apply for a job* = postuler.', ['*candidated* n\'existe pas.', 'Faux ami : *to postulate* = postuler une hypothèse.', '*requested* = a demandé (pas pour un emploi).']),

  // Workspaces
  c('open-plan', 1, 'S', 'In an open-plan office, the lack of ___ can increase stress.', ['privacy', 'noise', 'layout', 'desks'],
    "*privacy* = intimité : son absence augmente le stress.", ["*noise* : c'est l'excès de bruit qui gêne, pas son manque.", '*layout* = agencement.', '*desks* = bureaux (meubles).']),
  c('remote-work', 1, 'S', "Remote workers save time because they don't need to ___.", ['commute', 'socialise', 'resign', 'recruit'],
    '*to commute* = faire le trajet domicile-travail.', ['*socialise* = sociabiliser.', '*resign* = démissionner.', '*recruit* = recruter.']),
  c('remote-work', 2, 'S', 'Working from home can blur the ___ between professional and personal life.', ['line', 'network', 'ladder', 'chain'],
    "Le cours : *the line between professional and personal life can be blurred*.", ['*network* = réseau.', '*ladder* = échelle.', '*chain* = chaîne.']),
  c('coworking', 1, 'S', 'A coworking space helps freelancers expand their professional ___.', ['network', 'ladder', 'footprint', 'layout'],
    '*to expand a professional network* = développer son réseau professionnel.', ['*ladder* = échelle.', '*footprint* = empreinte.', '*layout* = agencement.']),
  c('coworking', 2, 'S', 'Coworking spaces can be expensive because of the monthly membership ___.', ['fees', 'wages', 'salaries', 'bonuses'],
    "*membership fees* = frais d'adhésion.", ['*wages* = salaires.', '*salaries* = salaires.', '*bonuses* = primes.']),
  c('remote-work', 1, 'S', 'Without colleagues around them, remote workers may lose their team ___.', ['spirit', 'ladder', 'footprint', 'network'],
    "*team spirit* = esprit d'équipe.", ['*ladder* = échelle.', '*footprint* = empreinte.', "*team network* n'est pas une expression."]),

  // Great Resignation & stress
  c('great-resignation', 2, 'S', 'Hotels and restaurants are facing a labour ___: they cannot find enough staff.', ['shortage', 'surplus', 'union', 'market'],
    "*a labour shortage* = une pénurie de main-d'œuvre.", ['*surplus* = excédent (le contraire).', '*union* = syndicat.', "*labour market* = marché du travail : ce n'est pas un problème en soi."]),
  c('great-resignation', 2, 'S', 'The ___ sector, which includes hotels and restaurants, lost over a million workers.', ['hospitality', 'retail', 'health care', 'mining'],
    "*hospitality* = l'hôtellerie-restauration.", ['*retail* = commerce de détail.', '*health care* = santé.', '*mining* = secteur minier.']),
  c('great-resignation', 2, 'S', 'After the pandemic, many workers ___ their priorities.', ['reconsidered', 'resigned', 'recruited', 'rejected'],
    '*to reconsider* = reconsidérer.', ['*resigned* = ont démissionné (on ne démissionne pas de ses priorités).', '*recruited* = ont recruté.', '*rejected* = ont rejeté.']),
  c('stress', 3, 'S', 'Stress levels have increased across the ___, not only among workers.', ['board', 'table', 'line', 'floor'],
    'Expression figée : *across the board* = partout, de manière générale.', ["*across the table* n'a pas ce sens.", "*across the line* n'a pas ce sens.", "*across the floor* n'a pas ce sens."]),
  c('stress', 1, 'S', 'Companies should pay attention to employee ___.', ['well-being', 'footprint', 'shortage', 'layout'],
    '*employee well-being* = le bien-être des salariés.', ['*footprint* = empreinte.', '*shortage* = pénurie.', '*layout* = agencement.']),

  // Fast fashion & food
  c('fast-fashion', 1, 'S', 'Fast-fashion brands encourage ___: people buy more clothes than they need.', ['overconsumption', 'sustainability', 'recycling', 'awareness'],
    '*overconsumption* = surconsommation.', ['*sustainability* = durabilité (le contraire).', '*recycling* = recyclage.', '*awareness* = prise de conscience.']),
  c('fast-fashion', 2, 'S', 'The brand promised to reuse its ___ stock instead of burning it.', ['unsold', 'sold', 'hazardous', 'recycled'],
    '*unsold stock* = invendus.', ['*sold* = vendu : on ne réutilise pas ce qui est vendu.', '*hazardous* = dangereux.', '*recycled* = recyclé.']),
  c('fast-fashion', 2, 'S', 'Some brands use ___ chemicals that can harm workers and rivers.', ['hazardous', 'sustainable', 'unsold', 'fair'],
    '*hazardous chemicals* = produits chimiques dangereux.', ['*sustainable* = durable.', '*unsold* = invendu.', '*fair* = équitable.']),
  c('fast-fashion', 2, 'S', 'The fashion industry has a large carbon ___.', ['footprint', 'print', 'step', 'trace'],
    '*carbon footprint* = empreinte carbone.', ["*print* = impression.", '*step* = pas, étape.', "*trace* = trace : ce n'est pas l'expression consacrée."]),
  c('food', 1, 'S', 'Millions of tons of food are ___ away every year.', ['thrown', 'given', 'put', 'taken'],
    '*to throw away* = jeter.', ['*given away* = donné.', '*put away* = rangé.', '*taken away* = emporté.']),
  c('food', 2, 'S', 'We must ___ awareness of food waste in schools.', ['raise', 'rise', 'arise', 'grow'],
    "*to raise awareness* = sensibiliser (*raise* prend un complément).", ['*rise* ne prend pas de complément.', '*arise* = survenir.', "*grow awareness* n'est pas l'expression du cours."]),
  c('food', 2, 'S', 'Veganuary encourages people to try a vegan ___ in January.', ['diet', 'regime', 'policy', 'treatment'],
    "*a diet* = un régime alimentaire.", ['Faux ami : *a regime* = un régime politique.', '*policy* = politique.', '*treatment* = traitement.']),
  c('food', 3, 'S', 'Farmers, NGOs and supermarkets are all ___ in the debate on sustainable food.', ['stakeholders', 'shareholders', 'peers', 'applicants'],
    '*stakeholders* = parties prenantes.', ['Piège : *shareholders* = actionnaires.', '*peers* = pairs.', '*applicants* = candidats.']),

  // Overtourism
  c('overtourism', 2, 'S', 'In Barcelona, short-term ___ have pushed up the price of housing.', ['rentals', 'residents', 'visitors', 'protests'],
    '*short-term rentals* = locations de courte durée.', ['*residents* = habitants.', '*visitors* = visiteurs.', '*protests* = manifestations.']),
  c('overtourism', 1, 'S', 'Locals organised a ___ against mass tourism.', ['protest', 'festival', 'rental', 'crowd'],
    '*a protest* = une manifestation.', ['*festival* = festival.', '*rental* = location.', '*crowd* = foule.']),
  c('overtourism', 3, 'S', 'The growing ___ against tourists shows that residents are angry.', ['backlash', 'income', 'traffic', 'economy'],
    '*a backlash* = une réaction négative, une contestation.', ['*income* = revenus.', '*traffic* = circulation.', '*economy* = économie.']),
  c('overtourism', 1, 'S', 'Tourism also contributes ___ the local economy.', ['to', 'at', 'for', 'with'],
    '*to contribute TO* = contribuer à.', ['*contribute at* est fautif.', '*contribute for* est fautif.', '*contribute with* est rare et ne convient pas ici.']),

  // Social media
  c('social-media', 2, 'S', 'Teenagers often ___ on to social media as soon as they wake up.', ['log', 'look', 'turn', 'take'],
    '*to log on (to)* = se connecter.', ['*look on* = regarder sans agir.', '*turn on* = allumer.', '*take on* = embaucher, assumer.']),
  c('social-media', 2, 'S', "Parents should ___ their children's screen time.", ['monitor', 'worsen', 'expose', 'top'],
    '*to monitor* = surveiller.', ['*worsen* = aggraver.', '*expose* = exposer.', '*top* = dépasser, arriver en tête.']),
  c('social-media', 2, 'S', 'Excessive use of social media can lead to sleep ___.', ['disruptions', 'milestones', 'peers', 'likes'],
    '*sleep disruptions* = perturbations du sommeil.', ['*milestones* = étapes importantes.', '*peers* = pairs.', "*likes* = mentions « j'aime »."]),
  c('social-media', 3, 'S', 'Teenagers want to be accepted by their ___.', ['peers', 'pears', 'piers', 'pairs'],
    '*peers* = les pairs (personnes du même âge).', ['*pears* = poires (homophone).', '*piers* = jetées (homophone).', 'Gallicisme : *pairs* = paires.']),
  c('social-media', 3, 'S', 'Getting a first phone is an important ___ for many children.', ['milestone', 'millstone', 'stumbling block', 'headline'],
    '*a milestone* = une étape importante.', ['Piège : *a millstone* = une meule, un fardeau.', '*a stumbling block* = un obstacle.', '*a headline* = un gros titre.']),

  // CSR, cobalt, gender
  c('csr', 2, 'S', 'CSR is based on the triple ___ line: profit, people and planet.', ['bottom', 'top', 'front', 'base'],
    '*the triple bottom line* = la triple performance.', ["*top line* = chiffre d'affaires (autre expression).", "*front line* = première ligne.", "*base line* = référence."]),
  c('csr', 2, 'S', 'A company that pretends to be green without real action is accused of ___.', ['greenwashing', 'whitewashing', 'fair trade', 'recycling'],
    '*greenwashing* = écoblanchiment.', ['*whitewashing* = étouffer un scandale (sens différent).', '*fair trade* = commerce équitable.', '*recycling* = recyclage.']),
  c('csr', 2, 'S', 'Companies can reap the ___ of a good CSR policy.', ['benefits', 'damages', 'abuses', 'fees'],
    '*to reap the benefits* = récolter les bénéfices.', ['*damages* = dommages-intérêts.', '*abuses* = abus.', '*fees* = frais.']),
  c('cobalt', 1, 'S', 'Cobalt is used in batteries for ___ devices.', ['rechargeable', 'harmful', 'hazardous', 'hourly'],
    '*rechargeable devices* = appareils rechargeables.', ['*harmful* = nocif.', '*hazardous* = dangereux.', '*hourly* = horaire.']),
  c('cobalt', 2, 'S', 'It is difficult to trace cobalt because it changes ___ many times along the supply chain.', ['hands', 'fingers', 'heads', 'sides'],
    'Expression figée : *to change hands* = changer de mains, de propriétaire.', ["*change fingers* n'existe pas.", "*change heads* n'existe pas.", '*change sides* = changer de camp.']),
  c('cobalt', 3, 'S', 'In many mines, miners work without ___ equipment.', ['safety', 'security', 'sure', 'safe'],
    "*safety equipment* = équipement de sécurité (protection contre les accidents).", ['*security* = sécurité contre les menaces (vol, attaque) : mauvaise collocation ici.', '*sure* = sûr (certain).', '*safe* est un adjectif : *safe equipment* changerait le sens.']),
  c('cobalt', 3, 'S', 'If companies stop buying cobalt, local families may lose their ___.', ['livelihoods', 'lifestyles', 'lifetimes', 'likelihoods'],
    '*livelihoods* = moyens de subsistance.', ['*lifestyles* = modes de vie.', '*lifetimes* = durées de vie.', '*likelihoods* = probabilités.']),
  c('gender', 1, 'S', 'The ___ ceiling prevents many women from reaching top positions.', ['glass', 'sticky', 'stone', 'paper'],
    '*the glass ceiling* = le plafond de verre.', ['*sticky* va avec *floor* (*sticky floor*).', "*stone ceiling* n'est pas l'expression.", "*paper ceiling* n'est pas l'expression du cours."]),
  c('gender', 1, 'S', 'In the course document, the gender pay ___ was 12.7 % in the EU in 2022.', ['gap', 'gape', 'hole', 'step'],
    '*the gender pay gap* = l\'écart salarial.', ['*gape* = rester bouche bée.', '*hole* = trou.', '*step* = étape.']),
  c('gender', 3, 'S', 'Germany ___ behind France and the US for women on boards.', ['lags', 'lacks', 'leaves', 'leads'],
    '*to lag behind* = être à la traîne.', ['Piège : *to lack* = manquer de.', '*to leave behind* = laisser derrière soi, abandonner.', '*leads* = mène (le contraire).']),
  c('gender', 3, 'S', 'Quotas were introduced because voluntary commitments did not ___ results.', ['yield', 'spend', 'raise', 'hold'],
    '*to yield results* = produire des résultats.', ['*spend* = dépenser.', '*raise* = lever, augmenter.', '*hold* = tenir.']),

  // AI & news
  c('ai-education', 2, 'S', 'AI cannot be a ___ for teachers.', ['substitute', 'solution', 'platform', 'pupil'],
    '*a substitute for* = un substitut à, un remplaçant.', ['*solution* se construit avec *to* (*a solution to*).', '*platform* = plateforme.', '*pupil* = élève.']),
  c('ai-education', 2, 'S', 'Removing teachers could harm pupils in the long ___.', ['run', 'way', 'time', 'road'],
    'Expression figée : *in the long run* = à long terme.', ["*in the long way* n'existe pas.", '*in the long time* est fautif.', "*in the long road* n'existe pas."]),
  c('business-news', 2, 'S', 'The company has the largest market ___ in AI chips.', ['share', 'part', 'piece', 'stake'],
    '*market share* = part de marché.', ['Gallicisme : *market part* n\'existe pas.', '*market piece* n\'existe pas.', '*stake* = participation au capital, pas une part de marché.']),
  c('business-news', 3, 'S', 'The board voted to ___ the CEO a few days after his resignation.', ['reinstate', 'resign', 'retire', 'recruit'],
    '*to reinstate* = réintégrer.', ['*resign* = démissionner (il l\'a déjà fait).', '*retire* = prendre sa retraite.', "*recruit* = recruter quelqu'un de nouveau."]),
  c('business-news', 2, 'S', 'He was accused of a conflict of ___ because he held shares in a competitor.', ['interest', 'opinion', 'power', 'money'],
    "*a conflict of interest* = un conflit d'intérêts.", ["*conflict of opinion* = désaccord.", "*conflict of power* n'est pas l'expression.", "*conflict of money* n'existe pas."]),
  c('business-news', 2, 'S', 'The ___ price fell by 10 % after the announcement.', ['share', 'part', 'action', 'stock market'],
    "*share price* = cours de l'action.", ['*part* ne convient pas.', 'Gallicisme : *action* ne signifie pas « action en bourse ».', '*stock market price* ne s\'emploie pas ainsi.']),

  // Methods
  c('methods', 2, 'S', 'Sales rose steadily and ___ a peak in 2019.', ['reached', 'arrived', 'raised', 'climbed'],
    '*to reach a peak* = atteindre un pic.', ['*arrive* se construit avec *at*.', '*raise* = augmenter quelque chose.', "*climb a peak* est un sens littéral (escalader)."]),
  c('methods', 3, 'S', 'The flyer has an ___ headline that attracts attention.', ['eye-catching', 'eye-opening', 'eye-watering', 'eye-tracking'],
    '*eye-catching* = accrocheur.', ['*eye-opening* = révélateur.', '*eye-watering* = exorbitant (prix) ou qui fait pleurer.', "*eye-tracking* = suivi du regard."]),
  c('methods', 1, 'S', 'This document is a pie ___ showing market shares.', ['chart', 'cake', 'table', 'map'],
    '*a pie chart* = un diagramme circulaire.', ['*pie cake* ne désigne pas un graphique.', '*table* = tableau.', '*map* = carte.']),
  c('methods', 1, 'S', 'The ___ audience of this flyer is young people.', ['target', 'aim', 'goal', 'cible'],
    '*the target audience* = le public cible.', ['*aim* = but.', '*goal* = objectif.', "*cible* est le mot français."]),
  c('methods', 2, 'S', 'Overall, all regions experienced an ___ in sales.', ['increase', 'increasing', 'increased', 'increasement'],
    'Après *an*, il faut un nom : *an increase* = une augmentation.', ['*increasing* est un adjectif ou un V-ing.', '*increased* est un participe passé.', "*increasement* n'existe pas."]),
];
