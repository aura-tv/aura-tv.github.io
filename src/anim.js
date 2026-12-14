import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);
gsap.defaults({ ease: 'expo.out', duration: 1.1 });

const html = document.documentElement;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function demarrer() {
  /* Défilement fluide, synchronisé avec ScrollTrigger */
  const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -90 } });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  html.classList.add('lenis');
  window.__lenis = lenis;

  /* Titre : les mots montent un à un. Le découpage est retiré à la fin (et avant un changement de langue). */
  const titre = SplitText.create('.hero-titre', { type: 'words', mask: 'words', wordsClass: 'mot', aria: 'auto' });
  const defaire = () => { if (titre.isSplit) titre.revert(); };
  document.addEventListener('langue-avant', defaire, { once: true });
  gsap.set(titre.words, { yPercent: 110 });
  gsap.set('.hero .reveal', { opacity: 0, y: 28 });
  gsap.set('.tv', { autoAlpha: 0, y: 70, rotateX: 16, scale: 0.94 });
  gsap.set('.showcase .phone', { autoAlpha: 0, y: 100, rotate: -4 });
  gsap.set('.float', { autoAlpha: 0, scale: 0.8 });
  const autres = $$('.reveal').filter((el) => !el.closest('.hero'));
  gsap.set(autres, { opacity: 0, y: 40 }); /* opacité seule : les titres restent lisibles par les lecteurs d'écran */
  html.classList.add('anim-pret');

  /* Entrée du héros */
  gsap.timeline({ delay: 0.1 })
    .to(titre.words, { yPercent: 0, duration: 1.25, stagger: 0.07, onComplete: defaire })
    .to('.hero .reveal', { opacity: 1, y: 0, stagger: 0.08 }, 0.4)
    .to('.tv', { autoAlpha: 1, y: 0, rotateX: 0, scale: 1, duration: 1.6 }, 0.45)
    .to('.showcase .phone', { autoAlpha: 1, y: 0, rotate: 4, duration: 1.4, ease: 'back.out(1.3)' }, 0.8)
    .to('.float', { autoAlpha: 1, scale: 1, stagger: 0.12, ease: 'back.out(2)', duration: 0.9 }, 1.1);

  /* Au défilement : l'écran recule doucement, le téléphone monte plus vite */
  gsap.to('.tv', { yPercent: -6, scale: 0.97, ease: 'none', scrollTrigger: { trigger: '.showcase', start: 'top 30%', end: 'bottom top', scrub: true } });
  gsap.to('.showcase .phone', { yPercent: -30, ease: 'none', scrollTrigger: { trigger: '.showcase', start: 'top 40%', end: 'bottom top', scrub: true } });
  gsap.to('.aurora', { yPercent: 30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* Apparitions au défilement, par groupes */
  ScrollTrigger.batch(autres, {
    start: 'top 88%',
    once: true,
    onEnter: (els) => gsap.to(els, {
      opacity: 1, y: 0, stagger: 0.08, overwrite: true,
      onComplete: () => { gsap.set(els, { clearProps: 'transform,opacity,visibility' }); els.forEach((el) => el.classList.add('vu')); },
    }),
  });

  /* La fenêtre de la visite se redresse en arrivant */
  gsap.fromTo('.window', { rotateX: 10, transformPerspective: 1400, transformOrigin: '50% 100%' }, { rotateX: 0, ease: 'none', scrollTrigger: { trigger: '.window', start: 'top bottom', end: 'top 35%', scrub: true } });

  /* Appareils : les deux téléphones s'écartent légèrement */
  gsap.fromTo('.phones .p1', { y: 80 }, { y: 0, ease: 'none', scrollTrigger: { trigger: '.phones', start: 'top bottom', end: 'center center', scrub: true } });
  gsap.fromTo('.phones .p2', { y: 160 }, { y: 0, ease: 'none', scrollTrigger: { trigger: '.phones', start: 'top bottom', end: 'center center', scrub: true } });

  /* Boutons aimantés */
  $$('.aimant').forEach((b) => {
    const x = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'power3.out' });
    const y = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'power3.out' });
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.25); y((e.clientY - r.top - r.height / 2) * 0.35); });
    b.addEventListener('pointerleave', () => { x(0); y(0); });
  });

  /* Grand nom du pied de page : monte jusqu'au bas de la page */
  gsap.fromTo('.mot-geant span', { yPercent: 100 }, {
    yPercent: 0, ease: 'none',
    scrollTrigger: { trigger: '.mot-geant', start: 'top bottom', end: () => Math.min(ScrollTrigger.maxScroll(window), $('.mot-geant').getBoundingClientRect().bottom + scrollY - innerHeight * 0.9), scrub: true, invalidateOnRefresh: true },
  });

  addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}
