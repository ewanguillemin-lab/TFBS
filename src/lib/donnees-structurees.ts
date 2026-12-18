/**
 * Données structurées (JSON-LD) lues par Google : fiche de l'entreprise, site, fil d'Ariane.
 * Uniquement des informations confirmées (donnees-entreprise.ts) : une valeur inconnue est omise, jamais inventée.
 * Les blocs Service (pages métier) et FAQPage (questions fréquentes) arrivent avec les pages.
 */
import { entreprise, legal, telephoneInternational } from './donnees-entreprise';
import type { Page } from './pages';
import { pages } from './pages';
import { urlAbsolue } from './lien';

type Objet = Record<string, unknown>;

/** Identifiant commun : chaque page désigne la même entreprise. */
export const ID_ENTREPRISE = `${urlAbsolue('')}#entreprise`;

/** Fiche LocalBusiness, sur chaque page. Adresse limitée à la commune (décision du 14/12/2026). */
export function ficheEntreprise(): Objet {
  return sansVide({
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': ID_ENTREPRISE,
    name: entreprise.nom,
    alternateName: entreprise.nomComplet,
    legalName: legal.denomination,
    description:
      'Entreprise de travaux forestiers du Grand Ouest (Bretagne, Pays de la Loire) : broyage forestier, abattage et débardage, abattage par démontage, élagage, bois de chauffage.',
    url: urlAbsolue(''),
    logo: urlAbsolue('logo-tfbs-1024.png'),
    image: urlAbsolue('og-image-1200x630.png'),
    foundingDate: entreprise.creation,
    vatID: legal.tva,
    telephone: entreprise.telephone ? telephoneInternational(entreprise.telephone) : undefined,
    email: entreprise.email ?? undefined,
    address: {
      '@type': 'PostalAddress',
      addressLocality: entreprise.commune,
      postalCode: entreprise.codePostal,
      addressRegion: entreprise.region,
      addressCountry: entreprise.pays,
    },
    areaServed: entreprise.zone.regions.map((nom) => ({ '@type': 'AdministrativeArea', name: nom })),
    sameAs: entreprise.reseaux.map((reseau) => reseau.url),
  });
}

/** Fiche WebSite, sur la page d'accueil. */
export function ficheSite(): Objet {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: `${entreprise.nom}, ${entreprise.nomComplet}`,
    url: urlAbsolue(''),
    inLanguage: 'fr-FR',
    publisher: { '@id': ID_ENTREPRISE },
  };
}

/** Fil d'Ariane : l'accueil puis les pages données, la dernière étant la page affichée. */
export function filAriane(chemin: readonly Page[]): Objet {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [pages.accueil, ...chemin].map((page, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: page.titre,
      item: urlAbsolue(page.chemin),
    })),
  };
}

/** Retire les champs vides (undefined, listes vides) : Google n'aime pas les valeurs nulles. */
function sansVide(objet: Objet): Objet {
  return Object.fromEntries(
    Object.entries(objet).filter(([, valeur]) => valeur !== undefined && !(Array.isArray(valeur) && valeur.length === 0)),
  );
}

/** Fiche Service d'une page métier : le métier, proposé par TFBS dans sa zone. */
export function service(page: Page): Objet {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: page.titre,
    serviceType: page.titre,
    description: page.description,
    url: urlAbsolue(page.chemin),
    provider: { '@id': ID_ENTREPRISE },
    areaServed: entreprise.zone.regions.map((nom) => ({ '@type': 'AdministrativeArea', name: nom })),
  };
}
