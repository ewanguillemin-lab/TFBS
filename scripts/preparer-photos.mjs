#!/usr/bin/env node
// Prépare les photos publiées sur le site : sources/drive/Photos-Videos/ (originaux, jamais modifiés)
// vers src/assets/photos/ (copies recadrées, nommées pour le référencement, sans aucune métadonnée).
// Astro crée ensuite les versions AVIF et WebP aux bonnes tailles.
//
//   node scripts/preparer-photos.mjs
//
// À relancer quand une photo est ajoutée ou remplacée (par exemple par l'original envoyé par Nicolas).
// Le détail de chaque photo (contenu, pages, questions) est dans sources/photos-preparees/INDEX.md.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = path.join(RACINE, 'sources', 'drive', 'Photos-Videos');
const CIBLE = path.join(RACINE, 'src', 'assets', 'photos');
const LARGEUR_MAX = 2000;

// Nom publié : fichier d'origine et, si besoin, zone gardée (en pixels de l'original).
const photos = {
  'porteur-forestier-grue-chargement-grumes': { source: 'WhatsApp Image 2026-12-14 at 18.13.13.jpeg' },
  'porteur-forestier-grume-lierre': { source: 'WhatsApp Image 2026-12-14 at 18.13.13 (1).jpeg' },
  'porteur-forestier-grue-gros-plan': { source: 'WhatsApp Image 2026-12-14 at 18.14.53.jpeg' },
  'grue-levage-demontage-pin-maisons': { source: 'WhatsApp Image 2026-12-14 at 18.14.57.jpeg' },
  'demontage-pin-grue-entre-maisons': { source: 'WhatsApp Image 2026-12-14 at 18.13.13 (2).jpeg' },
  'grimpeur-elagueur-pin-lierre': { source: 'WhatsApp Image 2026-12-14 at 18.20.00.jpeg' },
  // Le stabilisateur de la grue (premier plan) et la cabine à droite sont coupés.
  'demontage-pin-grimpeur-crochet-grue': {
    source: 'WhatsApp Image 2026-12-14 at 18.20.14.jpeg',
    zone: { left: 270, top: 0, width: 670, height: 1130 },
  },
  'grimpeur-tronc-elingue-grue': { source: 'WhatsApp Image 2026-12-14 at 18.21.33.jpeg' },
  // Le capot de la voiture (premier plan) est coupé : il ne reste que la route et le porteur.
  'porteur-forestier-six-roues-route': {
    source: 'WhatsApp Image 2026-12-14 at 17.41.11.jpeg',
    zone: { left: 0, top: 520, width: 900, height: 590 },
  },
};

fs.mkdirSync(CIBLE, { recursive: true });

for (const [nom, { source, zone }] of Object.entries(photos)) {
  let image = sharp(path.join(SOURCE, source)).rotate(); // redresse selon l'orientation, s'il y en a une
  if (zone) image = image.extract(zone);
  const destination = path.join(CIBLE, `${nom}.jpg`);
  // sharp n'écrit aucune métadonnée par défaut : ni EXIF, ni position GPS, ni modèle de téléphone.
  await image
    .resize({ width: LARGEUR_MAX, withoutEnlargement: true })
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(destination);
  const { width, height, exif } = await sharp(destination).metadata();
  if (exif) throw new Error(`${nom}.jpg contient encore des métadonnées EXIF`);
  console.log(`${nom}.jpg : ${width} x ${height}, ${(fs.statSync(destination).size / 1024).toFixed(0)} Ko`);
}
