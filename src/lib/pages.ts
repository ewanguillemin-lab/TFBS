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
    title: 'TFBS, travaux forestiers en Bretagne et Pays de la Loire',
    description:
      'TFBS, entreprise de travaux forestiers du Grand Ouest : broyage forestier, abattage, débardage, démontage et élagage. Devis sur visite.',
    h1: 'Travaux forestiers dans le Grand Ouest',
  },

  // Prestations, dans l'ordre de priorité de l'activité (broyage en tête, bois de chauffage en dernier).
  broyage: {
    chemin: 'broyage-forestier/',
    titre: 'Broyage forestier',
    title: 'Broyage forestier en Bretagne et Pays de la Loire | TFBS',
    description:
      'Broyage forestier de friches, parcelles, haies et souches en Bretagne et Pays de la Loire. TFBS, pour les pros et les grands terrains.',
    h1: 'Broyage forestier dans le Grand Ouest',
  },
  abattageDebardage: {
    chemin: 'abattage-debardage/',
    titre: 'Abattage et débardage',
    title: 'Abattage et débardage de bois, Grand Ouest | TFBS',
    description:
      'Abattage d’arbres et débardage au porteur forestier à grue en Bretagne et Pays de la Loire. TFBS, entreprise de travaux forestiers.',
    h1: 'Abattage et débardage de bois',
  },
  demontage: {
    chemin: 'abattage-par-demontage/',
    titre: 'Abattage par démontage',
    title: 'Abattage par démontage d’arbres, Grand Ouest | TFBS',
    description:
      'Démontage d’arbres délicats près d’une maison, d’une route ou d’une ligne, pièce par pièce, à la grue si besoin. TFBS, Grand Ouest.',
    h1: 'Démontage d’arbres délicats, avec grue si besoin',
  },
  elagage: {
    chemin: 'elagage/',
    titre: 'Élagage',
    title: 'Élagage d’arbres par grimpeur-élagueur | TFBS',
    description:
      'Élagage d’arbres par grimpeur-élagueur en Bretagne et Pays de la Loire : taille, réduction, mise en sécurité. TFBS, travaux forestiers.',
    h1: 'Élagage d’arbres par grimpeur-élagueur',
  },
  boisChauffage: {
    chemin: 'bois-de-chauffage/',
    titre: 'Bois de chauffage',
    title: 'Bois de chauffage | TFBS travaux forestiers',
    description:
      'Bois de chauffage par TFBS, entreprise de travaux forestiers du Grand Ouest. Essences, longueurs et prix sur demande.',
    h1: 'Bois de chauffage',
  },

  // Vous êtes
  collectivites: {
    chemin: 'collectivites/',
    titre: 'Collectivités',
    title: 'Travaux forestiers pour les collectivités | TFBS',
    description:
      'Travaux forestiers pour les communes et collectivités de Bretagne et Pays de la Loire : bords de route, chemins, terrains communaux.',
    h1: 'Travaux forestiers pour les communes et collectivités',
  },
  entreprises: {
    chemin: 'entreprises/',
    titre: 'Entreprises et BTP',
    title: 'Sous-traitance broyage et abattage, Grand Ouest | TFBS',
    description:
      'Sous-traitance de broyage forestier et d’abattage pour les entreprises et le BTP : terrains préparés avant travaux. TFBS, Grand Ouest.',
    h1: 'Sous-traitance de broyage et d’abattage',
  },
  agriculteursForestiers: {
    chemin: 'agriculteurs-forestiers/',
    titre: 'Agriculteurs et forestiers',
    title: 'Broyage et débardage pour agriculteurs et forestiers | TFBS',
    description:
      'Broyage et débardage pour agriculteurs et propriétaires forestiers : réouverture de parcelles, haies et bords de champs. TFBS, Grand Ouest.',
    h1: 'Broyage et débardage pour agriculteurs et forestiers',
  },
  particuliers: {
    chemin: 'particuliers/',
    titre: 'Particuliers',
    title: 'Élagage et abattage pour les particuliers | TFBS',
    description:
      'Élagage, abattage par démontage et bois de chauffage pour les particuliers. TFBS, entreprise de travaux forestiers du Grand Ouest.',
    h1: 'Élagage, abattage et bois de chauffage pour les particuliers',
  },

  materiel: {
    chemin: 'materiel/',
    titre: 'Matériel',
    title: 'Le matériel forestier de TFBS, broyeur et porteur',
    description:
      'Le matériel des chantiers TFBS : broyeur forestier, porteur forestier à grue, grue de levage, équipement de grimpe.',
    h1: 'Le matériel de nos chantiers',
  },
  realisations: {
    chemin: 'realisations/',
    titre: 'Réalisations',
    title: 'Nos chantiers forestiers en images | TFBS',
    description:
      'Chantiers forestiers réalisés par TFBS : broyage, abattage, débardage, démontage d’arbres. Photos et détails de chaque chantier.',
    h1: 'Nos chantiers forestiers',
  },
  zone: {
    chemin: 'zone-intervention/',
    titre: 'Zone d’intervention',
    title: 'Zone d’intervention : le Grand Ouest | TFBS',
    description:
      'TFBS intervient en Bretagne et en Pays de la Loire pour le broyage forestier, l’abattage, le débardage, le démontage et l’élagage.',
    h1: 'Nos interventions dans le Grand Ouest',
  },
  entreprise: {
    chemin: 'entreprise/',
    titre: 'L’entreprise',
    title: 'TFBS, entreprise de travaux forestiers du Grand Ouest',
    description:
      'TFBS, Travaux Forestiers Bretagne Sud : entreprise de travaux forestiers créée en 2019, dirigée par Nicolas Robert. Broyage, abattage, élagage.',
    h1: 'TFBS, entreprise de travaux forestiers',
  },
  devis: {
    chemin: 'devis/',
    titre: 'Demande de devis',
    title: 'Demande de devis chantier forestier | TFBS',
    description:
      'Décrivez votre chantier forestier en quelques minutes, photos à l’appui : broyage, abattage, débardage, démontage, élagage. Devis sur visite.',
    h1: 'Votre devis chantier',
  },
  contact: {
    chemin: 'contact/',
    titre: 'Contact',
    title: 'Contacter TFBS, travaux forestiers',
    description:
      'Contacter TFBS, entreprise de travaux forestiers du Grand Ouest : demande de devis en ligne, photos de votre chantier à l’appui.',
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

/** Les 4 métiers principaux (menu). Le bois de chauffage vient en dernier, à part. */
export const metiers: readonly Page[] = [pages.broyage, pages.abattageDebardage, pages.demontage, pages.elagage];

/** Les profils « Vous êtes », pros d'abord, particuliers en dernier. */
export const profils: readonly Page[] = [
  pages.collectivites,
  pages.entreprises,
  pages.agriculteursForestiers,
  pages.particuliers,
];
