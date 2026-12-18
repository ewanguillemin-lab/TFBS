/**
 * Liens internes qui respectent la base du site :
 * « / » pour tfbs.fr, « /TFBS/ » pour l'aperçu GitHub Pages.
 *
 * Toujours passer par ces fonctions pour les pages et les fichiers de public/ :
 * jamais de lien écrit en dur qui commence par « / ».
 *
 *   lien('')                      ->  /                      ou  /TFBS/
 *   lien('broyage-forestier/')    ->  /broyage-forestier/    ou  /TFBS/broyage-forestier/
 *   lien('broyage-forestier')     ->  pareil : le slash final est ajouté aux pages
 *   lien('devis/#formulaire')     ->  /devis/#formulaire     ou  /TFBS/devis/#formulaire
 *   lien('favicon.svg')           ->  /favicon.svg           ou  /TFBS/favicon.svg
 *
 * Les images importées (astro:assets), les polices et les vidéos importées gèrent la base toutes seules.
 */

/** Base du site, toujours terminée par « / ». */
const BASE = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export function lien(chemin = ''): string {
  if (/^[a-z][a-z0-9+.-]*:/i.test(chemin) || chemin.startsWith('//')) {
    throw new Error(`lien() sert aux liens internes, pas à « ${chemin} »`);
  }
  // Sépare le chemin de l'ancre ou des paramètres : « devis/#formulaire » -> « devis/ » + « #formulaire ».
  const [, partie = '', suite = ''] = chemin.replace(/^\/+/, '').match(/^([^?#]*)(.*)$/) ?? [];
  // Une page (dernier segment sans extension) prend toujours le slash final, comme le veut la config.
  const dernier = partie.split('/').pop() ?? '';
  const chemin_ = partie === '' || partie.endsWith('/') || dernier.includes('.') ? partie : `${partie}/`;
  return BASE + chemin_ + suite;
}

/**
 * Adresse complète, pour l'URL canonique, l'Open Graph et le JSON-LD :
 * https://tfbs.fr/broyage-forestier/ ou https://<compte>.github.io/TFBS/broyage-forestier/
 */
export function urlAbsolue(chemin = ''): string {
  return new URL(lien(chemin), import.meta.env.SITE).href;
}

/** Vrai si « chemin » (sans base) est la page affichée : sert à marquer le lien actif du menu. */
export function estPageCourante(chemin: string, pathname: string): boolean {
  return pathname === lien(chemin);
}
