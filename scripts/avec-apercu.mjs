#!/usr/bin/env node
// Lance une commande Astro en mode aperçu GitHub Pages (PUBLIC_APERCU=true, base /TFBS).
// Une variable posée directement dans un script npm ne marche pas sous Windows : on la pose ici.
//
//   node scripts/avec-apercu.mjs build     (npm run build:apercu)
//   node scripts/avec-apercu.mjs preview   (npm run preview:apercu, à lancer après build:apercu)
//   node scripts/avec-apercu.mjs dev       (npm run dev:apercu)

import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';

const commande = process.argv.slice(2);
if (commande.length === 0) {
  console.error('Utilisation : node scripts/avec-apercu.mjs <build|preview|dev>');
  process.exit(1);
}

// Lanceur d'Astro, lu dans son package.json (champ « bin ») plutôt que deviné.
const require = createRequire(import.meta.url);
const paquet = require.resolve('astro/package.json');
const astro = path.join(path.dirname(paquet), require(paquet).bin.astro);
const resultat = spawnSync(process.execPath, [astro, ...commande], {
  stdio: 'inherit',
  env: { ...process.env, PUBLIC_APERCU: 'true' },
});
process.exit(resultat.status ?? 1);
