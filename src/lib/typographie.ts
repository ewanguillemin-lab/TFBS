// Typographie française appliquée au texte visible de chaque page (voir src/middleware.ts),
// reprise du site Dr.Home :
// espaces insécables, apostrophes courbes. Les textes peuvent donc être saisis avec des espaces simples.

const INSECABLE = '\u00A0';
// Caractère invisible qui empêche la coupure après un trait d'union (« e-mail », « appelez-moi »).
const LIANT = '\u2060';

export function typographier(texte: string): string {
  return texte
    // Astro écrit l'apostrophe « &#39; » quand le texte vient d'une variable.
    .replace(/(\p{L})(?:'|&#39;)(?=[\p{L}\d«])/gu, '$1’')
    .replace(/[ \u00A0]+([:;?!»])/g, `${INSECABLE}$1`)
    .replace(/«[ \u00A0]*/g, `«${INSECABLE}`)
    .replace(/\b0\d(?: \d\d){4}\b/g, (tel) => tel.replace(/ /g, INSECABLE))
    .replace(/(\d) (?=\d{3}(?!\d))/g, `$1${INSECABLE}`)
    .replace(/(\d) (?=[€%])/g, `$1${INSECABLE}`)
    .replace(/n° (?=\S)/g, `n°${INSECABLE}`)
    .replace(/\b(e-)(?=mail\b)/gi, `$1${LIANT}`)
    .replace(/(\p{L}-)(?=moi(?!\p{L}))/gu, `$1${LIANT}`);
}

// Blocs à laisser intacts, puis balises : tout le reste est du texte visible.
const INTOUCHABLE = /(<!--[\s\S]*?-->|<(script|style|textarea|pre|code|title)\b[\s\S]*?<\/\2>|<[^>]*>)/gi;

export function typographierHtml(html: string): string {
  let sortie = '';
  let fin = 0;
  for (const bloc of html.matchAll(INTOUCHABLE)) {
    sortie += typographier(html.slice(fin, bloc.index)) + bloc[0];
    fin = bloc.index + bloc[0].length;
  }
  return sortie + typographier(html.slice(fin));
}
