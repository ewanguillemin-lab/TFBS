#!/usr/bin/env node
// npm run build:final : la construction de la mise en ligne sur tfbs.fr.
// Comme « npm run build », mais refusée s'il reste une information à compléter (composant Manque,
// « [Téléphone] »…). « npm run build » se contente de les lister, pour pouvoir avancer en attendant Nicolas.

import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const paquet = require.resolve('astro/package.json');
const astro = path.join(path.dirname(paquet), require(paquet).bin.astro);
const resultat = spawnSync(process.execPath, [astro, 'build'], {
  stdio: 'inherit',
  env: { ...process.env, PUBLIC_APERCU: 'false', TFBS_MISE_EN_LIGNE: 'true' },
});
process.exit(resultat.status ?? 1);
