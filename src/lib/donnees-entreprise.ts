/**
 * Identité et coordonnées de TFBS : la seule source pour tout le site
 * (en-tête, pied de page, barre mobile, page contact, devis, mentions légales, JSON-LD).
 *
 * Une information que Nicolas n'a pas encore donnée vaut « null » : le site ne l'affiche pas
 * (aucun crochet visible, décision d'Ewan du 18/12/2026), mais le composant Manque laisse une marque
 * invisible : `npm run build` la signale et `npm run build:final` refuse de construire.
 * Quand la réponse arrive : remplir la valeur ici, noter la date dans CLAUDE.md, reconstruire.
 *
 * Sources : registre officiel (sources/contenu/entreprise.md), décisions de CLAUDE.md.
 */

export const entreprise = {
  nom: 'TFBS',
  nomComplet: 'Travaux Forestiers Bretagne Sud',
  activite: 'Entreprise de travaux forestiers',
  gerant: 'Nicolas Robert',
  /** Date de création au registre (11/01/2019). */
  creation: '2019-01-11',
  anneeCreation: 2019,

  /** Téléphone de Nicolas, donné par Ewan le 18/12/2026, au format affiché (espaces). */
  telephone: '06 48 05 65 23' as string | null,
  /** À CONFIRMER (point ouvert n°4) : WhatsApp, même format. */
  whatsapp: null as string | null,
  /** Validé par Ewan le 18/12/2026. Adresse à créer avec l'hébergement OVH avant la mise en ligne. */
  email: 'contact@tfbs.fr' as string | null,
  /** À CONFIRMER (point ouvert n°4) : horaires d'appel. */
  horaires: null as string | null,

  /** Localisation publique : la commune seulement (l'adresse complète n'est que dans les mentions légales). */
  commune: 'Arzal',
  codePostal: '56190',
  departement: 'Morbihan',
  numeroDepartement: '56',
  region: 'Bretagne',
  pays: 'FR',
  /** À CONFIRMER (point ouvert n°13) : afficher ou non l'adresse du siège ailleurs que dans les mentions légales. */
  afficherAdresse: false,

  /**
   * Zone d'intervention (Ewan, 18/12/2026) : le Grand Ouest, Bretagne et Pays de la Loire.
   * Pas de liste de communes ni de rayon autour d'Arzal sur le site : ça freine plus que ça n'aide.
   */
  zone: {
    formule: 'Grand Ouest',
    regions: ['Bretagne', 'Pays de la Loire'],
  },

  /** À CONFIRMER (point ouvert n°12) : fiche Google, Facebook, Instagram… (adresses complètes). */
  reseaux: [] as { nom: string; url: string }[],
} as const;

/** Mentions légales (registre officiel, consulté le 14/12/2026). */
export const legal = {
  denomination: 'TFBS',
  forme: 'EURL (entreprise unipersonnelle à responsabilité limitée)',
  capital: '1 000 €',
  siege: '12 rue des Templiers, Lantiern, 56190 Arzal',
  rcs: 'RCS Vannes 847 486 404',
  siren: '847 486 404',
  siret: '847 486 404 00019',
  tva: 'FR81847486404',
  naf: '02.40Z, services de soutien à l’exploitation forestière',
  directeurPublication: 'Nicolas Robert, gérant',
  /**
   * Relevé le 18/12/2026 sur https://www.ovhcloud.com/fr/terms-and-conditions/ (à revérifier le jour de la mise en ligne).
   * Le téléphone de l'hébergeur, obligatoire, n'y figure pas : à compléter.
   */
  hebergeur: {
    nom: 'OVH SAS',
    detail: 'SAS au capital de 50 000 000 €, RCS Lille Métropole 424 761 419 00045',
    adresse: '2 rue Kellermann, 59100 Roubaix, France',
    telephone: null as string | null,
  },
} as const;

/** « 06 12 34 56 78 » -> « tel:+33612345678 ». */
export function lienTelephone(numero: string): string {
  const chiffres = numero.replace(/\D/g, '');
  return `tel:${chiffres.startsWith('0') ? `+33${chiffres.slice(1)}` : `+${chiffres}`}`;
}

/** « 06 12 34 56 78 » -> « +33612345678 » (JSON-LD). */
export function telephoneInternational(numero: string): string {
  return lienTelephone(numero).slice(4);
}

/** Lien WhatsApp « Écrire sur WhatsApp ». */
export function lienWhatsapp(numero: string): string {
  return `https://wa.me/${telephoneInternational(numero).slice(1)}`;
}
