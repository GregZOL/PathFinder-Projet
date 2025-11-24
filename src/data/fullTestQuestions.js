// src/data/fullTestQuestions.js

/**
 * Chaque question :
 * - id: unique
 * - domain: étiquette du bloc (ÉNERGIE, INFORMATION, etc.)
 * - skill: petite sous-étiquette (Communication, Analyse, Leadership…)
 * - text: l'énoncé de la question
 * - options: tableau de 4 options (label + scoreKey)
 *
 * Les scoreKey alimentent 6 axes binaires :
 *   EI:   E (Extraversion) vs I (Introversion)           -> "energy"
 *   SN:   S (Sensing/détails) vs N (iNtuition/vision)    -> "information"
 *   TF:   T (Thinking/logique) vs F (Feeling/valeurs)    -> "decision"
 *   JP:   J (Judge/structuré) vs P (Perceive/flexible)   -> "organization"
 *   MO:   G (Goal mesurable) vs M (Meaning/impact)       -> "motivation"
 *   LP:   P (Practice) vs C (Concept)                    -> "learning"
 */

const Q = (id, domain, skill, text, opts) => ({
  id,
  domain,
  skill,
  text,
  options: opts.map((o) => ({
    label: o.label,
    scoreKey: o.key, // ex: "E","I","S","N","T","F","J","P","G","M","PRACT","CONC"
  })),
});

export const fullTestQuestions = [
  // ==== ÉNERGIE (EI) =========================================================
  Q(
    1,
    "ÉNERGIE",
    "Recharge",
    "Après une longue journée de cours ou de travail, vous préférez surtout…",
    [
      { label: "Rester seul(e) au calme pour vous ressourcer", key: "I" },
      { label: "Passer un moment avec 1 ou 2 proches", key: "I" },
      { label: "Rejoindre un petit groupe pour décompresser", key: "E" },
      { label: "Sortir ou participer à une activité très sociale", key: "E" },
    ]
  ),

  Q(
    2,
    "ÉNERGIE",
    "Sociabilité",
    "Dans un nouvel environnement (classe, équipe, association), vous avez tendance à…",
    [
      { label: "Observer d’abord, puis parler quand vous êtes à l’aise", key: "I" },
      { label: "Créer vite des liens avec quelques personnes", key: "E" },
      { label: "Prendre naturellement la parole devant le groupe", key: "E" },
      { label: "Rester plutôt en retrait, surtout au début", key: "I" },
    ]
  ),

  Q(
    3,
    "ÉNERGIE",
    "Expression",
    "Pour exprimer vos idées, vous êtes plutôt…",
    [
      { label: "Réservé(e), vous préférez écrire ou réfléchir avant de parler", key: "I" },
      { label: "À l’aise à l’oral avec un petit groupe", key: "E" },
      { label: "Très expressif·ve, vous parlez avec enthousiasme", key: "E" },
      { label: "Calme, vous choisissez vos mots avec soin", key: "I" },
    ]
  ),

  Q(
    4,
    "ÉNERGIE",
    "Ambiance",
    "En soirée ou en événement (forum, salon, fête d’école), vous…",
    [
      { label: "Restez surtout avec quelques personnes que vous connaissez", key: "I" },
      { label: "Faites quelques nouvelles rencontres choisies", key: "E" },
      { label: "Allez facilement vers les gens, même inconnus", key: "E" },
      { label: "Vous sentez vite fatigué(e) par trop de monde", key: "I" },
    ]
  ),

  // ==== INFORMATION (SN) =====================================================
  Q(
    5,
    "INFORMATION",
    "Analyse",
    "Face à un nouveau projet ou une consigne, votre première réaction est de…",
    [
      { label: "Demander des exemples concrets et des détails pratiques", key: "S" },
      { label: "Comprendre la logique globale avant d’entrer dans les détails", key: "N" },
      { label: "Regarder ce qui a déjà été fait dans des cas similaires", key: "S" },
      { label: "Imaginer comment ce projet pourrait évoluer dans le futur", key: "N" },
    ]
  ),

  Q(
    6,
    "INFORMATION",
    "Données",
    "Quand vous apprenez quelque chose de nouveau, vous retenez surtout…",
    [
      { label: "Les faits, dates, chiffres, procédures", key: "S" },
      { label: "Les grandes idées et les liens entre les concepts", key: "N" },
      { label: "Les exemples concrets et les cas pratiques", key: "S" },
      { label: "Les possibilités et les scénarios futurs", key: "N" },
    ]
  ),

  Q(
    7,
    "INFORMATION",
    "Vision",
    "Sur un sujet important (orientation, projet, société), vous avez tendance à…",
    [
      { label: "Vous baser sur ce que vous voyez concrètement maintenant", key: "S" },
      { label: "Imaginer comment les choses pourraient changer", key: "N" },
      { label: "Vous appuyer sur des expériences vécues", key: "S" },
      { label: "Projeter un futur idéal et ce qu’il faudrait pour y arriver", key: "N" },
    ]
  ),

  Q(
    8,
    "INFORMATION",
    "Détails vs concepts",
    "Dans un cours ou une formation, ce qui vous frustre le plus, c’est…",
    [
      { label: "Qu’on reste trop vague sans exemples concrets", key: "S" },
      { label: "Qu’on se concentre uniquement sur les détails sans vision globale", key: "N" },
      { label: "Qu’on change de sujet sans finir les explications", key: "S" },
      { label: "Qu’on n’explore pas assez les idées nouvelles", key: "N" },
    ]
  ),

  // ==== DÉCISION (TF) ========================================================
  Q(
    9,
    "DÉCISION",
    "Choix importants",
    "Quand vous prenez une décision importante (études, projet, job), vous vous fiez d’abord…",
    [
      { label: "Aux arguments logiques et aux conséquences concrètes", key: "T" },
      { label: "À l’impact sur les personnes concernées", key: "F" },
      { label: "Aux chiffres, comparatifs, avantages / inconvénients", key: "T" },
      { label: "À ce que vous ressentez au fond de vous", key: "F" },
    ]
  ),

  Q(
    10,
    "DÉCISION",
    "Conflits",
    "En cas de désaccord dans une équipe, vous privilégiez…",
    [
      { label: "Les critères objectifs : faits, résultats, preuves", key: "T" },
      { label: "La recherche d’un compromis où chacun se sent respecté", key: "F" },
      { label: "La solution la plus efficace, même si elle ne plaît pas à tout le monde", key: "T" },
      { label: "Préserver les relations, même si cela prend plus de temps", key: "F" },
    ]
  ),

  Q(
    11,
    "DÉCISION",
    "Feedback",
    "Le type de feedback qui vous aide le plus à progresser…",
    [
      { label: "Des remarques précises et factuelles sur ce qui peut être amélioré", key: "T" },
      { label: "Un retour qui prend en compte votre ressenti et votre motivation", key: "F" },
      { label: "Des indicateurs concrets (notes, scores, résultats)", key: "T" },
      { label: "Une discussion humaine où on vous explique l’impact sur les autres", key: "F" },
    ]
  ),

  Q(
    12,
    "DÉCISION",
    "Valeurs",
    "Quand une décision oppose logique et valeurs personnelles, vous avez tendance à…",
    [
      { label: "Suivre la solution la plus rationnelle", key: "T" },
      { label: "Privilégier ce qui correspond à vos valeurs", key: "F" },
      { label: "Choisir ce qui donne le meilleur résultat mesurable", key: "T" },
      { label: "Choisir ce qui vous semble le plus juste humainement", key: "F" },
    ]
  ),

  // ==== ORGANISATION (JP) ====================================================
  Q(
    13,
    "ORGANISATION",
    "Planning",
    "Pour un gros projet (examen, dossier, portefolio), vous préférez…",
    [
      { label: "Planifier tôt avec un calendrier bien structuré", key: "J" },
      { label: "Avoir un cadre, mais adapter le plan au fur et à mesure", key: "P" },
      { label: "Diviser le travail en étapes précises", key: "J" },
      { label: "Garder de la liberté pour travailler quand vous êtes inspiré(e)", key: "P" },
    ]
  ),

  Q(
    14,
    "ORGANISATION",
    "Deadlines",
    "Face à une deadline importante, vous avez tendance à…",
    [
      { label: "Commencer tôt pour éviter le stress", key: "J" },
      { label: "Attendre d’avoir la bonne énergie pour vous y mettre", key: "P" },
      { label: "Suivre une checklist très claire", key: "J" },
      { label: "Garder la possibilité de modifier jusqu’au dernier moment", key: "P" },
    ]
  ),

  Q(
    15,
    "ORGANISATION",
    "Routine",
    "Votre rythme de travail/études ressemble plutôt à…",
    [
      { label: "Assez régulier, avec des horaires stables", key: "J" },
      { label: "Variable, avec des périodes très intenses puis des pauses", key: "P" },
      { label: "Structuré à l’avance (agenda, to-do list)", key: "J" },
      { label: "Flexible selon vos envies et votre énergie du moment", key: "P" },
    ]
  ),

  Q(
    16,
    "ORGANISATION",
    "Imprévus",
    "Quand un imprévu arrive dans votre planning…",
    [
      { label: "Vous êtes vite stressé(e) si cela bouscule votre organisation", key: "J" },
      { label: "Vous vous adaptez sans trop de problème", key: "P" },
      { label: "Vous cherchez à recadrer rapidement les choses", key: "J" },
      { label: "Vous voyez ça comme une opportunité de changer de plan", key: "P" },
    ]
  ),

  // ==== MOTIVATION (MO) ======================================================
  Q(
    17,
    "MOTIVATION",
    "Objectifs",
    "Ce qui vous motive le plus dans vos études / projets, c’est…",
    [
      { label: "Atteindre des objectifs clairs (notes, diplômes, résultats)", key: "G" },
      { label: "Sentir que ce que vous faites est utile et a du sens", key: "M" },
      { label: "Voir des progrès mesurables dans vos compétences", key: "G" },
      { label: "Contribuer à quelque chose de plus grand que vous", key: "M" },
    ]
  ),

  Q(
    18,
    "MOTIVATION",
    "Impact",
    "Quand vous imaginez votre futur métier, vous rêvez surtout…",
    [
      { label: "De réussir, performer, atteindre de bons résultats", key: "G" },
      { label: "D’aider des personnes, une communauté, une cause", key: "M" },
      { label: "D’avoir des responsabilités et de l’impact mesurable", key: "G" },
      { label: "D’avoir un travail aligné avec vos valeurs profondes", key: "M" },
    ]
  ),

  Q(
    19,
    "MOTIVATION",
    "Reconnaissance",
    "Le type de reconnaissance qui vous parle le plus…",
    [
      { label: "Des chiffres, un classement, une récompense concrète", key: "G" },
      { label: "Un merci sincère, un retour humain fort", key: "M" },
      { label: "Une promotion, un rôle avec plus de responsabilités", key: "G" },
      { label: "Sentir que vous avez vraiment aidé quelqu’un", key: "M" },
    ]
  ),

  Q(
    20,
    "MOTIVATION",
    "Sens vs performance",
    "Si on vous propose deux projets, vous choisissez plutôt…",
    [
      { label: "Celui qui vous permet de prouver vos compétences et vos résultats", key: "G" },
      { label: "Celui qui a le plus d’impact positif pour les autres", key: "M" },
      { label: "Celui qui vous donne de bons indicateurs (KPI, résultats)", key: "G" },
      { label: "Celui qui correspond le plus à vos valeurs", key: "M" },
    ]
  ),

  // ==== APPRENTISSAGE (LP) ===================================================
  Q(
    21,
    "APPRENTISSAGE",
    "Méthodes",
    "Votre façon d’apprendre préférée, c’est plutôt…",
    [
      { label: "Essayer par vous-même avec des exercices pratiques", key: "PRACT" },
      { label: "Comprendre d’abord la théorie et le « pourquoi »", key: "CONC" },
      { label: "Suivre des tutos pas à pas et reproduire", key: "PRACT" },
      { label: "Cartographier les concepts et les relier entre eux", key: "CONC" },
    ]
  ),

  Q(
    22,
    "APPRENTISSAGE",
    "Découverte",
    "Quand vous découvrez un nouvel outil, logiciel ou concept…",
    [
      { label: "Vous testez directement pour voir ce que ça fait", key: "PRACT" },
      { label: "Vous lisez des explications ou regardez une vidéo de contexte", key: "CONC" },
      { label: "Vous copiez un exemple simple qui fonctionne", key: "PRACT" },
      { label: "Vous cherchez à comprendre le modèle derrière l’outil", key: "CONC" },
    ]
  ),

  Q(
    23,
    "APPRENTISSAGE",
    "Blocage",
    "Quand vous bloquez sur un exercice ou un projet…",
    [
      { label: "Vous testez plusieurs pistes jusqu’à ce que ça marche", key: "PRACT" },
      { label: "Vous reprenez le cours/la théorie pour clarifier", key: "CONC" },
      { label: "Vous demandez un exemple concret de solution", key: "PRACT" },
      { label: "Vous reformulez le problème avec vos propres mots", key: "CONC" },
    ]
  ),

  Q(
    24,
    "APPRENTISSAGE",
    "Long terme",
    "Pour progresser sur le long terme, vous êtes plus à l’aise avec…",
    [
      { label: "Des challenges réguliers et des exercices pratiques", key: "PRACT" },
      { label: "Des lectures, vidéos, cours qui approfondissent les concepts", key: "CONC" },
      { label: "Des projets concrets où vous apprenez en faisant", key: "PRACT" },
      { label: "Des schémas, mindmaps, prises de notes conceptuelles", key: "CONC" },
    ]
  ),
];

export default fullTestQuestions;
