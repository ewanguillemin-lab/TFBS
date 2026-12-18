/**
 * Les animations elles-mêmes, chargées par animations.ts seulement quand elles ont lieu d'être.
 * L'état caché est posé ici, par le script : si le JavaScript ne se charge pas, tout reste visible.
 * Un élément déjà à l'écran au chargement n'est jamais caché (pas de clignotement).
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

/** Ordinateur avec souris : défilement doux et parallaxe. Rien de tout ça au doigt. */
const ORDINATEUR = '(min-width: 64rem) and (hover: hover) and (pointer: fine)';
const DEBUT = 'top 92%';

const sousLaLigne = (element: Element) => element.getBoundingClientRect().top > window.innerHeight * 0.92;

function defilementDoux() {
  // Molette lissée ; clavier, ancres et barre de défilement restent ceux du navigateur.
  const lenis = new Lenis({ autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((temps) => lenis.raf(temps * 1000));
  gsap.ticker.lagSmoothing(0);
}

function apparitions() {
  const cibles = [
    ...document.querySelectorAll<HTMLElement>('[data-apparition]'),
    ...[...document.querySelectorAll<HTMLElement>('[data-cascade]')].flatMap((liste) => [...liste.children] as HTMLElement[]),
  ].filter(sousLaLigne);
  if (cibles.length === 0) return;

  // Opacité seulement (pas « visibility ») : un lien encore caché reste atteignable au clavier.
  gsap.set(cibles, { opacity: 0, y: 16 });
  ScrollTrigger.batch(cibles, {
    start: DEBUT,
    once: true,
    onEnter: (lot) =>
      gsap.to(lot, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out', stagger: 0.08, overwrite: true, clearProps: 'transform' }),
  });
}

/**
 * Photos qui se dévoilent : le cadre s'ouvre de bas en haut pendant que la photo dézoome.
 * Le cadre reste dans la page (seul son contenu est masqué) : rien ne bouge autour.
 */
function revelations() {
  const cadres = [...document.querySelectorAll<HTMLElement>('[data-revele]')].filter(sousLaLigne);
  for (const cadre of cadres) {
    const image = cadre.querySelector('img');
    const chrono = gsap.timeline({ scrollTrigger: { trigger: cadre, start: 'top 88%', once: true } });
    chrono.fromTo(cadre, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power3.inOut', clearProps: 'clipPath' });
    // Les photos à parallaxe ont déjà leur propre échelle : on ne la touche pas.
    if (image && !cadre.hasAttribute('data-parallaxe')) {
      chrono.fromTo(image, { scale: 1.25 }, { scale: 1, duration: 1.4, ease: 'power3.out', clearProps: 'scale' }, 0);
    }
  }
}

function parallaxe() {
  for (const cadre of document.querySelectorAll<HTMLElement>('[data-parallaxe]')) {
    const image = cadre.querySelector('img');
    if (!image) continue;
    if (cadre.dataset.parallaxe === 'fond') {
      // Au chargement (haut de page), rien ne bouge : la photo ne descend qu'en quittant l'écran.
      gsap.to(image, {
        yPercent: 14,
        ease: 'none',
        scrollTrigger: { trigger: cadre, start: 'top top', end: 'bottom top', scrub: true },
      });
    } else if (sousLaLigne(cadre)) {
      gsap.fromTo(
        image,
        { yPercent: -5, scale: 1.12 },
        { yPercent: 5, ease: 'none', scrollTrigger: { trigger: cadre, start: 'top bottom', end: 'bottom top', scrub: true } },
      );
    }
  }
}

function compteurs() {
  const format = new Intl.NumberFormat('fr-FR');
  for (const compteur of document.querySelectorAll<HTMLElement>('[data-compteur]')) {
    const affichage = compteur.querySelector<HTMLElement>('[data-valeur]');
    const cible = Number(compteur.dataset.compteur);
    if (!affichage || !Number.isFinite(cible) || !sousLaLigne(compteur)) continue;
    const etat = { valeur: 0 };
    affichage.textContent = format.format(0);
    gsap.to(etat, {
      valeur: cible,
      duration: 1.4,
      ease: 'power2.out',
      scrollTrigger: { trigger: compteur, start: DEBUT, once: true },
      onUpdate: () => {
        affichage.textContent = format.format(Math.round(etat.valeur));
      },
    });
  }
}

export function lancer() {
  const ordinateur = window.matchMedia(ORDINATEUR).matches;
  if (ordinateur) {
    defilementDoux();
    parallaxe();
  }
  apparitions();
  revelations();
  compteurs();
}
