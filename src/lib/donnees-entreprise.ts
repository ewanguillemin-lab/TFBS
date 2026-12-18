/**
 * Identité et coordonnées de TFBS : la seule source pour tout le site
 * (en-tête, pied de page, barre mobile, page contact, devis, mentions légales, JSON-LD).
 *
 * Une information que Nicolas n'a pas encore donnée vaut « null » : le site affiche alors
 * le composant Manque (« [Téléphone] ») et `npm run build` le signale.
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

  /** À CONFIRMER (point ouvert n°4) : numéro à afficher, au format « 06 12 34 56 78 ». */
  telephone: null as string | null,
  /** À CONFIRMER (point ouvert n°4) : WhatsApp, même format. */
  whatsapp: null as string | null,
  /** À CONFIRMER (point ouvert n°4) : proposition contact@tfbs.fr, adresse créée avec l'hébergement OVH. */
  email: null as string | null,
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

  zone: {
    /** Formule de la maquette, à valider (point ouvert n°3). */
    formule: 'Bretagne Sud',
    /** Départements d'intervention. À CONFIRMER (point ouvert n°3) : Loire-Atlantique, Ille-et-Vilaine ? */
    departements: ['Morbihan'],
    /** Communes citées sur la maquette, en exemple. À CONFIRMER (point ouvert n°3) : liste et rayon. */
    communes: ['Arzal', 'La Roche-Bernard', 'Muzillac', 'Vannes', 'Questembert', 'Redon', 'Guérande', 'Pontchâteau'],
    /** Passe à true quand Nicolas a validé la zone : la mention « liste à confirmer » disparaît. */
    confirmee: false,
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
  /** À recopier depuis la page officielle d'ovhcloud.com le jour de la mise en ligne. */
  hebergeur: null as string | null,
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
