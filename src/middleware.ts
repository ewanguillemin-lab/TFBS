import { defineMiddleware } from 'astro:middleware';
import { typographierHtml } from './lib/typographie';

// Agit en local comme à la construction du site : le HTML livré est déjà corrigé.
export const onRequest = defineMiddleware(async (_contexte, next) => {
  const reponse = await next();
  if (!reponse.headers.get('content-type')?.includes('text/html')) return reponse;
  return new Response(typographierHtml(await reponse.text()), reponse);
});
