// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import controleConstruction from './integrations/controle-construction.mjs';

/**
 * Deux cibles de construction :
 * - par défaut (npm run build) : version finale pour OVH, https://tfbs.fr, base « / » ;
 * - PUBLIC_APERCU=true (npm run build:apercu, ou GitHub Actions) : aperçu GitHub Pages
 *   montré à Nicolas avant la commande de l'hébergement, base « /TFBS », jamais indexé.
 * Conséquence : aucun lien interne écrit en dur, tout passe par src/lib/lien.ts.
 */
const APERCU = process.env.PUBLIC_APERCU === 'true';

// Compte GitHub d'Ewan. Dans GitHub Actions, GITHUB_REPOSITORY_OWNER le donne tout seul.
// En local : remplacer « compte-github » par le nom donné par « gh auth status ». À CONFIRMER
const COMPTE_GITHUB = (process.env.GITHUB_REPOSITORY_OWNER ?? 'compte-github').toLowerCase();
// Nom du dépôt GitHub, mêmes majuscules : c'est le chemin de l'aperçu (https://<compte>.github.io/TFBS/).
const DEPOT = 'TFBS';

/**
 * Polices auto-hébergées : fichiers des paquets @fontsource, servis depuis le site, aucun appel à Google Fonts.
 * @param {string} nom nom de la police
 * @param {string} paquet nom du paquet @fontsource (donne aussi la variable CSS --police-<paquet>)
 * @param {number[]} graisses graisses à servir
 * @typedef {{ weight: number, style: 'normal', src: [string] }} Variante
 */
function police(nom, paquet, graisses) {
  return {
    provider: fontProviders.local(),
    name: nom,
    cssVariable: `--police-${paquet}`,
    fallbacks: ['sans-serif'],
    options: {
      // Astro attend une liste non vide : on le lui précise pour la vérification TypeScript.
      variants: /** @type {[Variante, ...Variante[]]} */ (
        graisses.map((graisse) => ({
          weight: graisse,
          style: 'normal',
          src: [`@fontsource/${paquet}/files/${paquet}-latin-${graisse}-normal.woff2`],
        }))
      ),
    },
  };
}

export default defineConfig({
  site: APERCU ? `https://${COMPTE_GITHUB}.github.io` : 'https://tfbs.fr',
  base: APERCU ? `/${DEPOT}` : '/',
  trailingSlash: 'always',
  build: { format: 'directory' },
  compressHTML: true,
  integrations: [
    // Pas de sitemap pour l'aperçu : il ne doit pas être indexé.
    ...(APERCU ? [] : [sitemap({ filter: (page) => !/\/(merci|404)\/$/.test(page) })]),
    controleConstruction({ apercu: APERCU }),
  ],
  fonts: [
    // Archivo : titres en 800, texte de 400 à 700 (comme le logo et les maquettes).
    police('Archivo', 'archivo', [400, 600, 700, 800]),
    // Barlow Condensed : petits libellés en capitales espacées (surtitres, chiffres clés).
    police('Barlow Condensed', 'barlow-condensed', [600, 700]),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
