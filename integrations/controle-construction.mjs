// Contrôle de fin de construction, pour les deux cibles (voir astro.config.mjs).
//
// Toujours :
//   - chaque lien interne (href, src, srcset, action, poster) commence par la base du site
//     (« /TFBS/ » pour l'aperçu, « / » sans « /TFBS » pour OVH) ;
//   - chaque lien interne mène à un fichier qui existe dans dist/.
// Aperçu GitHub Pages :
//   - retire les fichiers PHP et .htaccess (GitHub Pages ne fait pas tourner PHP et les montrerait en texte) ;
//   - vérifie que chaque page est en noindex et qu'aucun formulaire n'envoie vers devis.php.
// Version OVH :
//   - vérifie qu'aucune page n'est en noindex, sauf /merci/ et la page 404.
// Au moindre problème, la construction s'arrête avec la liste des erreurs.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const NOINDEX = '<meta name="robots" content="noindex, nofollow">';
const PAGES_NOINDEX_PERMISES = new Set(['404.html', path.join('merci', 'index.html')]);

/** Tous les fichiers de dist/, chemins relatifs. */
function fichiers(dossier) {
  return fs
    .readdirSync(dossier, { recursive: true })
    .map(String)
    .filter((nom) => fs.statSync(path.join(dossier, nom)).isFile());
}

/** Liens trouvés dans une page HTML (valeurs commençant par « / », sauf « // »). */
function liensInternes(html) {
  const liens = [];
  for (const [, valeur] of html.matchAll(/\s(?:href|src|action|poster)="([^"]*)"/g)) liens.push(valeur);
  for (const [, valeur] of html.matchAll(/\ssrcset="([^"]*)"/g)) {
    for (const morceau of valeur.split(',')) liens.push(morceau.trim().split(/\s+/)[0]);
  }
  return liens.filter((l) => l.startsWith('/') && !l.startsWith('//'));
}

export default function controleConstruction({ apercu }) {
  let base = '/';
  return {
    name: 'tfbs:controle-construction',
    hooks: {
      'astro:config:done': ({ config }) => {
        base = config.base.replace(/\/?$/, '/');
      },
      'astro:build:done': ({ dir, logger }) => {
        const dist = fileURLToPath(dir);
        const erreurs = [];

        if (apercu) {
          for (const nom of fichiers(dist)) {
            if (/(^|[\\/])\.htaccess$|\.php$/.test(nom)) fs.rmSync(path.join(dist, nom));
          }
          // Inutile avec la publication par GitHub Actions, mais sans risque : empêche Jekyll d'ignorer _astro/.
          fs.writeFileSync(path.join(dist, '.nojekyll'), '');
        }

        const tous = new Set(fichiers(dist).map((nom) => nom.split(path.sep).join('/')));
        let pages = 0;

        for (const nom of tous) {
          if (!nom.endsWith('.html')) continue;
          pages++;
          const html = fs.readFileSync(path.join(dist, nom), 'utf8');
          const noindex = html.includes(NOINDEX);

          if (apercu) {
            if (!noindex) erreurs.push(`${nom} : noindex absent dans l'aperçu`);
            if (/action="[^"]*devis\.php/.test(html)) erreurs.push(`${nom} : formulaire encore actif dans l'aperçu`);
          } else if (noindex && !PAGES_NOINDEX_PERMISES.has(nom.split('/').join(path.sep))) {
            erreurs.push(`${nom} : noindex dans la version finale`);
          }

          for (const lienBrut of liensInternes(html)) {
            const lienPage = lienBrut.replace(/[?#].*$/, '');
            if (!lienPage.startsWith(base) || (!apercu && lienPage.startsWith('/TFBS/'))) {
              erreurs.push(`${nom} : lien hors de la base « ${base} » : ${lienBrut}`);
              continue;
            }
            const cible = decodeURI(lienPage.slice(base.length));
            const fichier = cible === '' || cible.endsWith('/') ? `${cible}index.html` : cible;
            if (!tous.has(fichier)) erreurs.push(`${nom} : lien cassé : ${lienBrut}`);
          }
        }

        if (pages === 0) erreurs.push('aucune page HTML dans dist/');
        if (erreurs.length > 0) {
          throw new Error(`Construction refusée (${erreurs.length} problème(s)) :\n${erreurs.map((e) => `  x ${e}`).join('\n')}`);
        }
        logger.info(
          apercu
            ? `Aperçu GitHub Pages prêt : ${pages} page(s) sous ${base}, toutes en noindex, sans PHP, liens vérifiés.`
            : `Version OVH prête : ${pages} page(s), liens vérifiés.`,
        );
      },
    },
  };
}
