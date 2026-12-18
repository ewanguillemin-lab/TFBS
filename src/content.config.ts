/**
 * Contenu du site, une entrée par fichier dans src/content/<collection>/.
 *
 * Règle absolue (CLAUDE.md) : une information que Nicolas n'a pas donnée vaut « null ».
 *   - Dans l'aperçu, elle s'affiche entre crochets pour qu'il la voie.
 *   - Sur tfbs.fr, elle est simplement absente (jamais inventée).
 * « aConfirmer » : ce qu'il faut faire valider ; écrit en commentaire HTML dans la page, invisible à l'écran.
 */
import { defineCollection, reference, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { pages } from './lib/pages';

const clesDePage = Object.keys(pages) as [keyof typeof pages, ...(keyof typeof pages)[]];
const cleDePage = z.enum(clesDePage);

const photo = ({ image }: SchemaContext) =>
  z.object({
    src: image(),
    alt: z.string(),
    legende: z.string().optional(),
  });

/** Carte simple : titre et texte. Texte « null » = à fournir par Nicolas. */
const carte = z.object({
  titre: z.string(),
  texte: z.string().nullable(),
  aConfirmer: z.string().optional(),
});

const bloc = z.object({
  surtitre: z.string(),
  titre: z.string(),
  intro: z.string().optional(),
  cartes: z.array(carte),
});

const metiers = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/metiers' }),
  schema: (contexte) =>
    z.object({
      page: cleDePage,
      ordre: z.number(),
      icone: z.enum(['broyage', 'abattage', 'demontage', 'elagage', 'bois']),
      surtitre: z.string(),
      /** Texte court de la carte sur l'accueil. */
      resume: z.string(),
      intro: z.string(),
      /** null : pas encore de photo ; « photoManquante » décrit celle à demander (visible dans l'aperçu). */
      photo: photo(contexte).nullable(),
      photoManquante: z.string().optional(),
      boutonSecondaire: z.object({ texte: z.string(), page: cleDePage }).optional(),
      blocs: bloc.optional(),
      etapes: bloc.optional(),
      pourQui: z.object({ titre: z.string(), tags: z.array(z.string()) }).optional(),
      galerie: z.array(photo(contexte)).default([]),
      materiel: z.array(reference('materiel')).default([]),
      prix: z.object({ titre: z.string(), texte: z.string(), aConfirmer: z.string() }).optional(),
      bandeau: z.string(),
      aConfirmer: z.array(z.string()).default([]),
    }),
});

const profils = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/profils' }),
  schema: (contexte) =>
    z.object({
      page: cleDePage,
      ordre: z.number(),
      surtitre: z.string(),
      /** Titre et texte courts du bloc « Vous êtes » de l'accueil. */
      titreCourt: z.string(),
      resume: z.string(),
      intro: z.string(),
      photo: photo(contexte),
      interventions: z.array(z.object({ page: cleDePage, texte: z.string() })),
      /** Ce que Nicolas doit fournir pour ce profil (références, documents), visible dans l'aperçu seulement. */
      aFournir: z.array(z.string()).default([]),
      bandeau: z.string(),
      aConfirmer: z.array(z.string()).default([]),
    }),
});

const materiel = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/materiel' }),
  schema: (contexte) =>
    z.object({
      nom: z.string(),
      ordre: z.number(),
      role: z.string(),
      photo: photo(contexte).nullable(),
      photoManquante: z.string().optional(),
      /** Valeur « null » : cachée sur tfbs.fr, « [à confirmer] » dans l'aperçu. */
      caracteristiques: z.array(z.object({ libelle: z.string(), valeur: z.string().nullable() })).default([]),
      /** Machine de TFBS, louée, ou pas encore su. */
      proprietaire: z.enum(['tfbs', 'location']).nullable(),
      aConfirmer: z.array(z.string()).default([]),
    }),
});

const realisations = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/realisations' }),
  schema: (contexte) =>
    z.object({
      titre: z.string(),
      resume: z.string(),
      commune: z.string().nullable(),
      date: z.string().nullable(),
      duree: z.string().nullable(),
      metiers: z.array(cleDePage),
      materiel: z.array(reference('materiel')).default([]),
      couverture: photo(contexte),
      photos: z.array(photo(contexte).extend({ accueil: z.boolean().default(false) })),
      /** Sans l'accord du client, le chantier n'apparaît que dans l'aperçu. */
      accordClient: z.boolean(),
      aConfirmer: z.array(z.string()).default([]),
    }),
});

const faq = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/faq' }),
  schema: z.object({
    question: z.string(),
    /** null : pas encore de réponse de Nicolas. Visible dans l'aperçu seulement, absente de tfbs.fr. */
    reponse: z.string().nullable(),
    pages: z.array(cleDePage),
    ordre: z.number(),
  }),
});

export const collections = { metiers, profils, materiel, realisations, faq };
