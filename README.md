# tfbs.fr

Site vitrine de **TFBS**, entreprise de travaux forestiers à Arzal (Morbihan) : broyage forestier, abattage et débardage, abattage par démontage, élagage, bois de chauffage.

Construit avec [Astro](https://astro.build), animations GSAP. Site statique, formulaire de devis en PHP.

- Aperçu pour relecture : GitHub Pages, `https://<compte-github>.github.io/TFBS/` (non indexé, formulaire désactivé).
- Version finale : https://tfbs.fr, hébergement OVH (après validation de l'aperçu).

## Lancer en local

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:4321

## Construire

```bash
npm run build          # version finale tfbs.fr, produit dist/
npm run build:apercu   # version aperçu GitHub Pages (base /TFBS)
npm run preview        # vérifie la dernière version construite en local
```

Le contexte complet du projet (décisions, pages, règles) est dans `CLAUDE.md`.
