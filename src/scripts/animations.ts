/**
 * Point d'entrée des animations, chargé sur chaque page (module différé : il s'exécute après l'affichage).
 *
 * Si le visiteur a demandé moins d'animations (réglage de son appareil), rien n'est chargé :
 * défilement natif, contenu affiché tel quel. Sinon, GSAP et ScrollTrigger (plus Lenis sur ordinateur)
 * sont chargés à part, et seulement si la page a quelque chose à animer.
 *
 * Marquage dans les pages (voir plan-site.md, section 4) :
 *   data-apparition         l'élément monte de 16 px en apparaissant, quand il arrive à l'écran
 *   data-cascade            ses enfants apparaissent l'un après l'autre
 *   data-parallaxe="fond"   photo de fond du bandeau d'accueil, qui défile un peu moins vite (ordinateur)
 *   data-parallaxe="cadre"  photo dans un cadre, légèrement décalée au défilement (ordinateur)
 *   data-revele             cadre de photo qui se dévoile de bas en haut, la photo dézoomant un peu
 *   data-compteur           chiffre qui compte jusqu'à sa valeur (composant Compteur)
 * Animations en CSS seul (sans ce script) : bande qui défile, zoom arrière des photos de bandeau, survols.
 * Jamais sur le bandeau du haut, le H1 ni les boutons : rien ne retarde l'affichage.
 */
const moinsDAnimations = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const aAnimer = document.querySelector('[data-apparition], [data-cascade], [data-parallaxe], [data-revele], [data-compteur]');

if (!moinsDAnimations && aAnimer) {
  import('./mouvements').then(({ lancer }) => lancer());
}
