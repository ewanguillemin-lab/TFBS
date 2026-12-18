import type { APIRoute } from 'astro';
import { apercu } from '../lib/apercu';
import { urlAbsolue } from '../lib/lien';

// Version OVH : tout est permis, avec l'adresse du sitemap.
// Aperçu GitHub Pages : chaque page porte un noindex. On laisse l'exploration permise, sinon un robot
// ne lirait jamais ce noindex (décision du 17/12/2026, voir CLAUDE.md). De toute façon, sous /TFBS/,
// ce fichier n'est pas lu par les robots : seul un robots.txt à la racine du domaine compte.
export const GET: APIRoute = () => {
  const texte = apercu
    ? 'User-agent: *\nAllow: /\n'
    : `User-agent: *\nAllow: /\n\nSitemap: ${urlAbsolue('sitemap-index.xml')}\n`;
  return new Response(texte, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
