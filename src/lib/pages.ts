/**
 * Toutes les pages du site, déclarées une seule fois, avec leur référencement.
 *
 *   chemin       sans la base, avec le slash final ('' pour l'accueil) : lien(pages.broyage.chemin)
 *   titre        libellé court des menus et du fil d'Ariane
 *   title        balise <title> : 60 caractères au plus, unique (la construction le vérifie)
 *   description  meta description : 155 caractères au plus, uniquement des faits donnés par les sources
 *   h1           le titre principal de la page (brief-site.md)
 *   indexer      false : page tenue hors de Google (noindex) même sur tfbs.fr
 */

export interface Page {
  chemin: string;
  titre: string;
  title: string;
  description: string;
  h1: string;
  indexer?: false;
}

export const pages = {
  accueil: {
    chemin: '',
    titre: 'Accueil',
    title: 'TFBS, broyage forestier et travaux forestiers à Arzal (56)',
    description:
      'TFBS, entreprise de travaux forestiers à Arzal (Morbihan) : broyage forestier, abattage et débardage, abattage par démontage, élagage.',
    // La page d'accueil compose son H1 en deux lignes (voir plan-site.md) : ce texte + « Gros chantiers. Terrain net. »
    h1: 'TFBS, broyage forestier et travaux forestiers à Arzal, Morbihan',
  },

  // Prestations, dans l'ordre de priorité de l'activité (broyage en tête, bois de chauffage en dernier).
  broyage: {
    chemin: 'broyage-forestier/',
    titre: 'Broyage forestier',
    title: 'Broyage forestier dans le Morbihan, près d’Arzal | TFBS',
    description:
      'Broyage forestier de friches, parcelles et bords de champs dans le Morbihan. TFBS, travaux forestiers à Arzal, pour les pros et les grands terrains.',
    h1: 'Broyage forestier dans le Morbihan, autour d’Arzal',
  },
  abattageDebardage: {
    chemin: 'abattage-debardage/',
    titre: 'Abattage et débardage',
    title: 'Abattage et débardage de bois, Morbihan | TFBS',
    description:
      'Abattage d’arbres et débardage au porteur forestier à grue dans le Morbihan. TFBS, entreprise de travaux forestiers à Arzal.',
    h1: 'Abattage et débardage de bois dans le Morbihan',
  },
  demontage: {
    chemin: 'abattage-par-demontage/',
    titre: 'Abattage par démontage',
    title: 'Abattage par démontage d’arbres, Morbihan | TFBS',
    description:
      'Démontage d’arbres délicats près d’une maison, d’une route ou d’une ligne, pièce par pièce, à la grue si besoin. TFBS, Arzal (Morbihan).',
    h1: 'Démontage d’arbres délicats, avec grue si besoin',
  },
  elagage: {
    chemin: 'elagage/',
    titre: 'Élagage',
    title: 'Élagage d’arbres à Arzal et alentours | TFBS',
    description:
      'Élagage d’arbres par grimpeur-élagueur à Arzal et alentours : taille, réduction, mise en sécurité. TFBS, entreprise de travaux forestiers (56).',
    h1: 'Élagage d’arbres à Arzal et alentours',
  },
  boisChauffage: {
    chemin: 'bois-de-chauffage/',
    titre: 'Bois de chauffage',
    title: 'Bois de chauffage à Arzal (56) | TFBS',
    description:
      'Bois de chauffage à Arzal (Morbihan) par TFBS, entreprise de travaux forestiers. Essences, longueurs et prix au m³ sur demande.',
    h1: 'Bois de chauffage à Arzal',
  },

  // Vous êtes
  collectivites: {
    chemin: 'collectivites/',
    titre: 'Collectivités',
    title: 'Travaux forestiers pour les collectivités, Morbihan | TFBS',
    description:
      'Travaux forestiers pour les communes et collectivités du Morbihan : bords de route, chemins, terrains communaux. TFBS, Arzal.',
    h1: 'Travaux forestiers pour les communes et collectivités',
  },
  entreprises: {
    chemin: 'entreprises/',
    titre: 'Entreprises et BTP',
    title: 'Sous-traitance broyage et abattage, Morbihan | TFBS',
    description:
      'Sous-traitance de broyage forestier et d’abattage pour les entreprises et le BTP : préparation de terrains avant travaux. TFBS, Arzal (Morbihan).',
    h1: 'Sous-traitance de broyage et d’abattage',
  },
  agriculteursForestiers: {
    chemin: 'agriculteurs-forestiers/',
    titre: 'Agriculteurs et forestiers',
    title: 'Broyage et débardage pour agriculteurs et forestiers | TFBS',
    description:
      'Broyage et débardage pour agriculteurs et propriétaires forestiers : réouverture de parcelles, haies et bords de champs. TFBS, Arzal (56).',
    h1: 'Broyage et débardage pour agriculteurs et forestiers',
  },
  particuliers: {
    chemin: 'particuliers/',
    titre: 'Particuliers',
    title: 'Élagage et abattage pour particuliers, Arzal | TFBS',
    description:
      'Élagage, abattage par démontage et bois de chauffage pour les particuliers autour d’Arzal. TFBS, entreprise de travaux forestiers.',
    h1: 'Élagage, abattage et bois de chauffage pour les particuliers',
  },

  materiel: {
    chemin: 'materiel/',
    titre: 'Matériel',
    title: 'Notre matériel forestier, broyeur et porteur | TFBS',
    description:
      'Le matériel de TFBS pour les chantiers forestiers : broyeur forestier, porteur forestier à grue, équipement de grimpe. Travaux forestiers à Arzal.',
    h1: 'Notre matériel forestier',
  },
  realisations: {
    chemin: 'realisations/',
    titre: 'Réalisations',
    title: 'Nos chantiers forestiers dans le Morbihan | TFBS',
    description:
      'Chantiers forestiers réalisés par TFBS dans le Morbihan : broyage, abattage, débardage, démontage d’arbres. Photos et détails de chaque chantier.',
    // brief-site.md propose « Nos chantiers en chiffres » : à reprendre quand les chiffres des chantiers seront connus.
    h1: 'Nos chantiers forestiers',
  },
  zone: {
    chemin: 'zone-intervention/',
    titre: 'Zone d’intervention',
    title: 'Zone d’intervention : Morbihan et alentours | TFBS',
    description:
      'TFBS intervient depuis Arzal dans le Morbihan et alentours pour le broyage forestier, l’abattage, le débardage et l’élagage.',
    h1: 'Nos interventions dans le Morbihan et alentours',
  },
  entreprise: {
    chemin: 'entreprise/',
    titre: 'L’entreprise',
    title: 'TFBS, entreprise de travaux forestiers à Arzal',
    description:
      'TFBS, entreprise de travaux forestiers créée en 2019 à Arzal (Morbihan), dirigée par Nicolas Robert : broyage, abattage, débardage, élagage.',
    h1: 'TFBS, entreprise de travaux forestiers',
  },
  devis: {
    chemin: 'devis/',
    titre: 'Demande de devis',
    title: 'Demande de devis chantier forestier | TFBS',
    description:
      'Décrivez votre chantier forestier en quelques minutes, photos à l’appui : broyage, abattage, débardage, démontage, élagage. TFBS, Arzal (56).',
    h1: 'Votre devis chantier',
  },
  contact: {
    chemin: 'contact/',
    titre: 'Contact',
    title: 'Contacter TFBS, travaux forestiers à Arzal (56)',
    description:
      'Contacter TFBS, entreprise de travaux forestiers à Arzal (Morbihan) : téléphone, e-mail et demande de devis pour vos chantiers.',
    h1: 'Contacter TFBS',
  },
  merci: {
    chemin: 'merci/',
    titre: 'Demande envoyée',
    title: 'Demande envoyée | TFBS',
    description: 'Votre demande de devis a bien été envoyée à TFBS.',
    h1: 'Merci, votre demande est bien envoyée',
    indexer: false,
  },
  mentionsLegales: {
    chemin: 'mentions-legales/',
    titre: 'Mentions légales',
    title: 'Mentions légales | TFBS',
    description: 'Mentions légales du site tfbs.fr : éditeur EURL TFBS à Arzal (Morbihan), hébergeur, propriété des contenus.',
    h1: 'Mentions légales',
  },
  confidentialite: {
    chemin: 'confidentialite/',
    titre: 'Politique de confidentialité',
    title: 'Politique de confidentialité | TFBS',
    description:
      'Politique de confidentialité du site tfbs.fr : données du formulaire de devis, durée de conservation, vos droits. Aucun cookie.',
    h1: 'Politique de confidentialité',
  },
} as const satisfies Record<string, Page>;

export type CleDePage = keyof typeof pages;

/** Les 4 métiers mis en avant (menu, accueil). Le bois de chauffage reste à part, discret. */
export const metiers: readonly Page[] = [pages.broyage, pages.abattageDebardage, pages.demontage, pages.elagage];

/** Les profils « Vous êtes », pros d'abord, particuliers en dernier. */
export const profils: readonly Page[] = [
  pages.collectivites,
  pages.entreprises,
  pages.agriculteursForestiers,
  pages.particuliers,
];
