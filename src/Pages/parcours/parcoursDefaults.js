// Constantes partagées pour les pages parcours (template et fallbacks dynamiques).
// Conserve les données statiques en un seul endroit pour éviter la duplication.
export const defaultBacInfo = {
  type: "Bac Général ou Technologique",
  options: [
    "Spécialités conseillées : Maths, NSI, Physique-Chimie",
    "Option technologique possible : STI2D ou STMG selon le projet",
  ],
  matieres: [
    "Mathématiques : consolidation des bases et logique",
    "Informatique / NSI : algorithmes, bases de données, web",
    "Culture générale : français/philo pour la communication écrite",
  ],
};

export const defaultSteps = [
  {
    id: "step-bac",
    title: "Bac (Terminale)",
    subtitle: "Choisir les spécialités alignées avec tes objectifs post-bac.",
    duration: "1 an",
  },
  {
    id: "step-bts",
    title: "Études courtes : BTS / BUT",
    subtitle: "Première orientation concrète (ex: BTS SIO, BUT Informatique).",
    duration: "2-3 ans",
  },
  {
    id: "step-licence",
    title: "Études longues : Licence / École / Master",
    subtitle: "Approfondissement, projets, échanges internationaux.",
    duration: "3-5 ans",
  },
  {
    id: "step-alternance",
    title: "Alternance ou stage long",
    subtitle: "Première expérience métier et consolidation des compétences.",
    duration: "6-24 mois",
  },
  {
    id: "step-job",
    title: "Premier emploi",
    subtitle: "Entrer sur le marché du travail avec un profil junior solide.",
    duration: "1-2 ans",
  },
];
