#!/usr/bin/env node
// Synchronise sources/drive/ avec le zip du Google Drive « TFBS site internet ».
// Adapté de ../Dr.Home-site/scripts/sync-drive.mjs. Aucune dépendance (Node 22 ou plus).
//
// Utilisation :
//   node scripts/sync-drive.mjs              prend le zip « TFBS site internet-*.zip » le plus récent de Téléchargements
//   node scripts/sync-drive.mjs <chemin.zip> prend ce zip-là
//   node scripts/sync-drive.mjs --essai      montre ce qui changerait, sans rien écrire
//
// Ce que fait le script :
//   1. lit le zip téléchargé depuis Google Drive (dossier « TFBS site internet » > Télécharger) ;
//   2. copie dans sources/drive/ les fichiers nouveaux ou modifiés. Un fichier identique n'est jamais réécrit ;
//      un fichier modifié sur le Drive : l'ancienne version part d'abord dans sources/drive-retires/<date>/ ;
//   3. déplace dans sources/drive-retires/<date>/ les fichiers disparus du Drive (rien n'est effacé) ;
//   4. convertit les docs du Drive (exportés en .docx dans le zip) en Markdown dans sources/contenu/ ;
//   5. écrit le rapport sources/derniere-synchro.md : fichiers ajoutés, modifiés, retirés, lignes de texte changées.
// Le zip n'est jamais supprimé de Téléchargements.

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCES = path.join(RACINE, 'sources');
const DOSSIER_DRIVE = path.join(SOURCES, 'drive');
const DOSSIER_CONTENU = path.join(SOURCES, 'contenu');
const MANIFESTE = path.join(SOURCES, 'drive-manifeste.json');
const RAPPORT = path.join(SOURCES, 'derniere-synchro.md');

// Le dossier Drive s'appelle « Photos/Videos » : le « / » ne peut pas exister dans un nom de dossier local.
const RENOMMAGES = [[/^Photos[/_ -]+Videos\//i, 'Photos-Videos/']];

// Docs Google à convertir en Markdown (nom dans le zip -> fichier dans sources/contenu/).
// Dans le zip, Drive remplace l'apostrophe par « _ » : « Explication de l_entreprise.docx ».
const CONVERSIONS = [
  ['Explication de l_entreprise.docx', 'explication-entreprise.md', 'doc « Explication de l’entreprise » (Nicolas)'],
  ['Présentation entreprise TFBS.docx', 'presentation-entreprise.md', 'doc « Présentation entreprise TFBS »'],
];

const essai = process.argv.includes('--essai');
const argZip = process.argv.slice(2).find((a) => !a.startsWith('--'));

// ---------- Lecture de zip minimale (stored / deflate) ----------
function lireZip(buf) {
  let fin = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { fin = i; break; }
  }
  if (fin < 0) throw new Error('Zip illisible (fin de répertoire introuvable).');
  const nombre = buf.readUInt16LE(fin + 10);
  let pos = buf.readUInt32LE(fin + 16);
  if (pos === 0xffffffff || nombre === 0xffff) throw new Error('Zip64 non géré : décompresser le zip à la main.');
  const entrees = new Map();
  for (let n = 0; n < nombre; n++) {
    if (buf.readUInt32LE(pos) !== 0x02014b50) throw new Error('Répertoire central du zip corrompu.');
    const methode = buf.readUInt16LE(pos + 10);
    const tailleCompressee = buf.readUInt32LE(pos + 20);
    const lNom = buf.readUInt16LE(pos + 28);
    const lExtra = buf.readUInt16LE(pos + 30);
    const lComm = buf.readUInt16LE(pos + 32);
    const local = buf.readUInt32LE(pos + 42);
    const nom = buf.subarray(pos + 46, pos + 46 + lNom).toString('utf8');
    pos += 46 + lNom + lExtra + lComm;
    if (nom.endsWith('/')) continue;
    const debut = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const donnees = buf.subarray(debut, debut + tailleCompressee);
    entrees.set(nom.normalize('NFC'), () => (methode === 0 ? Buffer.from(donnees) : zlib.inflateRawSync(donnees)));
  }
  return entrees;
}

// ---------- docx -> Markdown (titres, listes, gras, italique) ----------
const decoder = (s) => s
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&amp;/g, '&');

function docxVersMarkdown(buf) {
  const xml = lireZip(buf).get('word/document.xml')().toString('utf8');
  const lignes = [];
  for (const [p] of xml.slice(xml.indexOf('<w:body')).matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)) {
    const style = (p.match(/<w:pStyle w:val="([^"]+)"/) || [])[1] || '';
    const liste = p.includes('<w:numPr>');
    const niveau = +((p.match(/<w:ilvl w:val="(\d+)"/) || [])[1] || 0);
    const titre = /^(Heading\d|Title|Subtitle)$/.test(style);
    let texte = '';
    for (const [r] of p.matchAll(/<w:r[ >][\s\S]*?<\/w:r>/g)) {
      let t = '';
      for (const m of r.matchAll(/<w:t(?: [^>]*)?>([\s\S]*?)<\/w:t>|<w:tab\/>|<w:br\/>/g)) t += m[1] === undefined ? ' ' : decoder(m[1]);
      if (!t) continue;
      const gras = /<w:b(?: w:val="(1|true|on)")?\/>/.test(r);
      const italique = /<w:i(?: w:val="(1|true|on)")?\/>/.test(r);
      if (!titre && t.trim() && (gras || italique)) {
        const marque = gras && italique ? '***' : gras ? '**' : '*';
        t = t.replace(/^(\s*)(.*?)(\s*)$/s, `$1${marque}$2${marque}$3`);
      }
      texte += t;
    }
    texte = texte.replace(/\*\*\*\*/g, '').trimEnd();
    if (!texte.trim()) continue;
    if (style === 'Title') lignes.push(`# ${texte.trim()}`);
    else if (style === 'Subtitle') lignes.push(`_${texte.trim()}_`);
    else if (/^Heading\d$/.test(style)) lignes.push(`${'#'.repeat(Math.min(6, +style.slice(7) + 1))} ${texte.trim()}`);
    else if (liste) lignes.push(`${'  '.repeat(niveau)}- ${texte.trim()}`);
    else lignes.push(texte.trim());
  }
  const md = [];
  lignes.forEach((l, i) => {
    const puce = (x) => x?.trimStart().startsWith('- ');
    if (i > 0 && !(puce(l) && puce(lignes[i - 1]))) md.push('');
    md.push(l);
  });
  return md.join('\n') + '\n';
}

function differences(avant, apres) {
  const nettoyer = (t) => t.split('\n').map((l) => l.trimEnd()).filter((l) => l.trim() && !l.startsWith('> Généré'));
  const a = nettoyer(avant), b = nettoyer(apres);
  const sa = new Set(a), sb = new Set(b);
  return { retirees: a.filter((l) => !sb.has(l)), ajoutees: b.filter((l) => !sa.has(l)) };
}

// ---------- Programme principal ----------
function trouverZip() {
  if (argZip) return path.resolve(argZip);
  const telechargements = path.join(os.homedir(), 'Downloads');
  const zips = fs.existsSync(telechargements)
    ? fs.readdirSync(telechargements).filter((f) => /^TFBS site internet.*\.zip$/i.test(f)).map((f) => path.join(telechargements, f))
    : [];
  if (!zips.length) throw new Error(`Aucun zip « TFBS site internet-*.zip » dans ${telechargements}. Télécharger le dossier depuis Google Drive, ou donner le chemin du zip.`);
  return zips.sort((x, y) => fs.statSync(y).mtimeMs - fs.statSync(x).mtimeMs)[0];
}

const empreinte = (b) => crypto.createHash('sha256').update(b).digest('hex');
const maintenant = new Date();
const dateIso = maintenant.toISOString().slice(0, 10);
const dateHeure = maintenant.toLocaleString('fr-FR', { timeZone: 'Europe/Paris' });

/** Chemin relatif dans sources/drive/ : sans le dossier racine du zip, avec les renommages. */
function cheminLocal(nomZip) {
  let rel = nomZip.includes('/') ? nomZip.split('/').slice(1).join('/') : nomZip;
  for (const [motif, remplacement] of RENOMMAGES) rel = rel.replace(motif, remplacement);
  return rel;
}

/** Tous les fichiers déjà présents dans sources/drive/, chemins relatifs avec « / ». */
function fichiersLocaux() {
  if (!fs.existsSync(DOSSIER_DRIVE)) return [];
  return fs.readdirSync(DOSSIER_DRIVE, { recursive: true }).map(String)
    .filter((f) => fs.statSync(path.join(DOSSIER_DRIVE, f)).isFile())
    .map((f) => f.split(path.sep).join('/'));
}

function retirer(rel) {
  const de = path.join(DOSSIER_DRIVE, ...rel.split('/'));
  const vers = path.join(SOURCES, 'drive-retires', dateIso, ...rel.split('/'));
  if (essai) return;
  fs.mkdirSync(path.dirname(vers), { recursive: true });
  fs.renameSync(de, vers);
}

const cheminZip = trouverZip();
const entrees = lireZip(fs.readFileSync(cheminZip));
const docs = {};
const ajoutes = [], modifies = [], identiques = [], retires = [];
const presents = new Set();

for (const [nom, lire] of entrees) {
  const rel = cheminLocal(nom);
  if (!rel) continue;
  const buf = lire();
  const conversion = CONVERSIONS.find(([source]) => source.normalize('NFC') === rel);
  if (conversion) { docs[conversion[0]] = buf; continue; }
  presents.add(rel);
  const dest = path.join(DOSSIER_DRIVE, ...rel.split('/'));
  if (fs.existsSync(dest)) {
    if (empreinte(fs.readFileSync(dest)) === empreinte(buf)) { identiques.push(rel); continue; }
    retirer(rel); // l'ancienne version est gardée dans drive-retires
    modifies.push(rel);
  } else {
    ajoutes.push(rel);
  }
  if (!essai) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, buf);
  }
}
for (const rel of fichiersLocaux()) {
  if (presents.has(rel) || modifies.includes(rel)) continue;
  retirer(rel);
  retires.push(rel);
}

const textes = [];
for (const [source, cible, libelle] of CONVERSIONS) {
  if (!docs[source]) { textes.push({ cible, absent: true }); continue; }
  const md = `> Généré automatiquement le ${dateHeure} depuis le ${libelle} du Drive. Ne pas modifier à la main : relancer la synchro.\n\n${docxVersMarkdown(docs[source])}`;
  const fichier = path.join(DOSSIER_CONTENU, cible);
  const avant = fs.existsSync(fichier) ? fs.readFileSync(fichier, 'utf8') : '';
  if (!essai) fs.writeFileSync(fichier, md);
  textes.push({ cible, ...differences(avant, md), premier: !avant });
}

if (!essai) {
  const manifeste = { zip: path.basename(cheminZip), date: maintenant.toISOString(), fichiers: {} };
  for (const rel of presents) manifeste.fichiers[rel] = empreinte(fs.readFileSync(path.join(DOSSIER_DRIVE, ...rel.split('/'))));
  fs.writeFileSync(MANIFESTE, JSON.stringify(manifeste, null, 2) + '\n');

  const L = ['# Dernière synchronisation du Drive', '', `- Date : ${dateHeure}`, `- Zip : ${path.basename(cheminZip)}`, '', '## Fichiers', ''];
  if (!ajoutes.length && !modifies.length && !retires.length) L.push('Aucun fichier ajouté, modifié ou retiré.');
  for (const f of ajoutes) L.push(`- Ajouté : ${f}`);
  for (const f of modifies) L.push(`- Modifié (ancienne version dans sources/drive-retires/${dateIso}/) : ${f}`);
  for (const f of retires) L.push(`- Retiré du Drive (déplacé dans sources/drive-retires/${dateIso}/) : ${f}`);
  L.push('', `${identiques.length} fichier(s) identique(s), non réécrit(s).`);
  const nouveauxMedias = [...ajoutes, ...modifies].filter((f) => /\.(jpe?g|png|heic|webp|mp4|mov)$/i.test(f));
  if (nouveauxMedias.length) L.push('', `Médias à regarder et à décrire dans sources/photos-preparees/INDEX.md : ${nouveauxMedias.join(', ')}`);
  for (const t of textes) {
    L.push('', `## Texte : sources/contenu/${t.cible}`, '');
    if (t.absent) { L.push('Doc absent du zip.'); continue; }
    if (t.premier) { L.push('Première génération, pas de comparaison.'); continue; }
    if (!t.ajoutees.length && !t.retirees.length) { L.push('Aucun changement de texte.'); continue; }
    if (t.retirees.length) { L.push('Lignes retirées ou modifiées (ancienne version) :', ''); t.retirees.forEach((l) => L.push(`    - ${l}`)); L.push(''); }
    if (t.ajoutees.length) { L.push('Lignes ajoutées ou modifiées (nouvelle version) :', ''); t.ajoutees.forEach((l) => L.push(`    + ${l}`)); }
  }
  fs.writeFileSync(RAPPORT, L.join('\n') + '\n');
}

console.log(`${essai ? '[ESSAI, rien n’est écrit] ' : ''}Zip : ${cheminZip}`);
console.log(`Fichiers : ${ajoutes.length} ajouté(s), ${modifies.length} modifié(s), ${retires.length} retiré(s), ${identiques.length} identique(s)`);
for (const f of ajoutes) console.log(`  + ${f}`);
for (const f of modifies) console.log(`  ~ ${f}`);
for (const f of retires) console.log(`  - ${f}`);
for (const t of textes) {
  if (t.absent) console.log(`${t.cible} : doc absent du zip`);
  else if (t.premier) console.log(`${t.cible} : ${essai ? 'serait créé' : 'créé'}`);
  else console.log(`${t.cible} : ${t.ajoutees.length} ligne(s) ajoutée(s), ${t.retirees.length} retirée(s)`);
}
if (!essai) console.log(`Rapport : ${path.relative(RACINE, RAPPORT)}`);
