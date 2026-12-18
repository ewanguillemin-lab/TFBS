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
//   - vérifie qu'aucune page n'est en noindex, sauf /merci/ et la page 404, et que les autres ont une URL canonique.
// Chaque page (règles de CLAUDE.md) :
//   - lang="fr", un seul H1, un title de 60 caractères au plus et unique, une description de 155 au plus ;
//   - aucun tiret cadratin ni demi-cadratin (— –) dans le texte.
// Informations à compléter (composant Manque, attribut data-manque) : listées à chaque construction,
// et bloquantes pour la mise en ligne (npm run build:final, TFBS_MISE_EN_LIGNE=true).
// Au moindre problème, la construction s'arrête avec la liste des erreurs.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const NOINDEX = '<meta name="robots" content="noindex, nofollow">';
const PAGES_NOINDEX_PERMISES = new Set(['404.html', path.join('merci', 'index.html')]);
const TITLE_MAX = 60;
const DESCRIPTION_MAX = 155;
const MISE_EN_LIGNE = process.env.TFBS_MISE_EN_LIGNE === 'true';

/** Texte d'un attribut ou d'une balise, entités HTML décodées (pour compter les caractères). */
function decoder(texte) {
  return texte
    .replace(/&#x([0-9a-f]+);/gi, (_, hexa) => String.fromCodePoint(parseInt(hexa, 16)))
    .replace(/&#(\d+);/g, (_, nombre) => String.fromCodePoint(Number(nombre)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');
}

/** Vérifications de référencement et de rédaction d'une page. */
function controlerPage(nom, html, { titres, erreurs }) {
  if (!/<html lang="fr"/.test(html)) erreurs.push(`${nom} : lang="fr" absent`);

  const h1 = html.match(/<h1[\s>]/g)?.length ?? 0;
  if (h1 !== 1) erreurs.push(`${nom} : ${h1} titre(s) H1 au lieu d'un seul`);

  const title = decoder(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '').trim();
  if (!title) erreurs.push(`${nom} : title absent`);
  else {
    if ([...title].length > TITLE_MAX) erreurs.push(`${nom} : title de ${[...title].length} caractères (${TITLE_MAX} au plus) : ${title}`);
    titres.set(title, [...(titres.get(title) ?? []), nom]);
  }

  const description = decoder(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '').trim();
  if (!description) erreurs.push(`${nom} : meta description absente`);
  else if ([...description].length > DESCRIPTION_MAX) {
    erreurs.push(`${nom} : description de ${[...description].length} caractères (${DESCRIPTION_MAX} au plus)`);
  }

  // Préférence d'Ewan : jamais de tiret cadratin ou demi-cadratin (scripts et styles exclus).
  const texte = decoder(html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ''));
  for (const [extrait] of texte.matchAll(/.{0,30}[–—].{0,30}/g)) {
    erreurs.push(`${nom} : tiret cadratin ou demi-cadratin : « ${extrait.replace(/<[^>]*>/g, ' ').trim()} »`);
  }
}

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
        const titres = new Map();
        const manques = new Map();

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
          } else if (!noindex && !/<link rel="canonical" href="https:\/\//.test(html)) {
            erreurs.push(`${nom} : URL canonique absente`);
          }

          controlerPage(nom, html, { titres, erreurs });
          for (const [, libelle] of html.matchAll(/data-manque="([^"]*)"/g)) {
            manques.set(libelle, (manques.get(libelle) ?? new Set()).add(nom));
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
        for (const [title, noms] of titres) {
          if (noms.length > 1) erreurs.push(`title en double sur ${noms.join(', ')} : ${title}`);
        }

        if (manques.size > 0) {
          const liste = [...manques].map(([libelle, noms]) => `${libelle} (${noms.size} page(s))`).join(', ');
          if (MISE_EN_LIGNE) erreurs.push(`informations à compléter avant la mise en ligne : ${liste}`);
          else logger.warn(`À compléter avec Nicolas (marque invisible, bloquante pour build:final) : ${liste}`);
        }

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
