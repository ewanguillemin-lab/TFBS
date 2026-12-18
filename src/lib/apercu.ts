/**
 * Vrai pendant la construction de l'aperçu GitHub Pages (npm run build:apercu, ou GitHub Actions) :
 * chaque page en noindex, formulaire de devis désactivé, infos manquantes affichées entre crochets.
 * Faux pour la version finale OVH (tfbs.fr) et pour npm run dev.
 */
export const apercu = import.meta.env.PUBLIC_APERCU === 'true';
