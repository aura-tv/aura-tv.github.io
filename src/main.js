import './style.css';

const root = document.documentElement;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ───── Langue (même clé de mémorisation que l'ancien site) ───── */
let lang = 'fr';
try {
  const saved = localStorage.getItem('aura-site-lang');
  if (saved === 'en' || saved === 'fr') lang = saved;
  else if (!/^fr/i.test(navigator.language || 'fr')) lang = 'en';
} catch (e) { /* stockage indisponible : on garde le français */ }

const nodes = $$('[data-en]');
nodes.forEach((el) => { el.dataset.fr = el.innerHTML; });

const captions = {
  fr: [['Direct', 'Vos chaînes classées par thème, ce qui passe en ce moment et vos chaînes préférées en un coup d’œil.'],
       ['Films', 'Les films tendance et les nouveautés de votre catalogue, avec affiches, notes et années.'],
       ['Séries', 'Vos séries en rangées claires, saisons et épisodes à portée de main.'],
       ['Sport', 'Tous les événements du moment avec scores en direct et classements. Un clic, et la chaîne qui diffuse s’ouvre.'],
       ['Fiche film', 'Synopsis, réalisation, distribution et toutes les qualités disponibles, de LQ à 4K UHD.']],
  en: [['Live TV', 'Your channels sorted by theme, what’s on now and your favourite channels at a glance.'],
       ['Movies', 'Trending movies and new arrivals from your catalogue, with posters, ratings and years.'],
       ['Series', 'Your series in clear rows, seasons and episodes within reach.'],
       ['Sport', 'Every event of the moment with live scores and standings. One click and the channel showing it opens.'],
       ['Detail page', 'Synopsis, director, cast and every available quality, from LQ to 4K UHD.']],
};

function appliquer(next) {
  lang = next;
  root.lang = next;
  document.title = next === 'en' ? 'AURA TV — IPTV player for Windows, Android and Android TV' : document.querySelector('meta[property="og:title"]').content;
  document.dispatchEvent(new CustomEvent('langue-avant'));
  nodes.forEach((el) => { el.innerHTML = next === 'en' ? el.dataset.en : el.dataset.fr; });
  $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === next)));
  legende(current);
  try { localStorage.setItem('aura-site-lang', next); } catch (e) { /* rien */ }
}

/* ───── Visite guidée ───── */
const tabs = $$('[data-tab]');
const shots = $$('.screens img');
/* Les écrans suivants ne sont téléchargés qu'à l'approche de la visite : ils ne gênent pas le chargement du haut de page. */
let charges = false;
function chargerEcrans() {
  if (charges) return; charges = true;
  $$('.screens [data-srcset]').forEach((el) => { el.srcset = el.dataset.srcset; delete el.dataset.srcset; });
  $$('.screens img[data-src]').forEach((el) => { el.src = el.dataset.src; delete el.dataset.src; });
}
const prog = $('#prog');
let current = 0, timer = null, choisi = false;
function legende(i) { const c = captions[lang][i]; $('#cap-t').textContent = c[0]; $('#cap-p').textContent = c[1]; }
function montrer(i) {
  current = i;
  tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
  chargerEcrans();
  shots.forEach((s, k) => s.classList.toggle('on', k === i));
  legende(i);
  prog.classList.remove('run'); void prog.offsetWidth;
  if (!choisi && !reduce) prog.classList.add('run');
}
function auto() { clearInterval(timer); if (choisi || reduce) return; timer = setInterval(() => montrer((current + 1) % tabs.length), 6000); }
tabs.forEach((t, k) => {
  t.addEventListener('click', () => { choisi = true; clearInterval(timer); montrer(k); });
  t.addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
    e.preventDefault(); choisi = true; clearInterval(timer);
    const n = (current + d + tabs.length) % tabs.length; montrer(n); tabs[n].focus();
  });
});
if ('IntersectionObserver' in window) {
  new IntersectionObserver((en) => { if (en.some((x) => x.isIntersecting)) chargerEcrans(); }, { rootMargin: '300px 0px' }).observe($('#visite'));
  new IntersectionObserver((en) => en.forEach((x) => {
    if (x.isIntersecting) { montrer(current); auto(); } else clearInterval(timer);
  }), { threshold: 0.35 }).observe($('#visite'));
} else chargerEcrans();

$$('[data-lang]').forEach((b) => b.addEventListener('click', () => appliquer(b.dataset.lang)));
if (lang === 'en') appliquer('en'); else root.lang = 'fr';

/* ───── Menu téléphone ───── */
const bar = $('#top-bar'), menu = $('#menu-btn');
const fermer = () => { bar.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); };
menu.addEventListener('click', () => { const o = bar.classList.toggle('open'); menu.setAttribute('aria-expanded', String(o)); });
$$('#sheet a').forEach((a) => a.addEventListener('click', fermer));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fermer(); });
document.addEventListener('click', (e) => { if (!bar.contains(e.target)) fermer(); });

/* ───── En-tête : se cache en descendant, revient en remontant ───── */
let dernierY = scrollY;
addEventListener('scroll', () => {
  const y = scrollY;
  if (!bar.classList.contains('open')) bar.classList.toggle('cache', y > 500 && y > dernierY + 4);
  if (y < dernierY - 4) bar.classList.remove('cache');
  dernierY = y;
}, { passive: true });

/* ───── Cartes : halo qui suit la souris ───── */
if (matchMedia('(pointer: fine)').matches) {
  $$('.tile').forEach((t) => t.addEventListener('pointermove', (e) => {
    const r = t.getBoundingClientRect();
    t.style.setProperty('--mx', `${e.clientX - r.left}px`);
    t.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));
}

const annee = $('#year'); if (annee) annee.textContent = String(Math.max(2026, new Date().getFullYear()));

/* ───── Animations : chargées seulement sur ordinateur, sans mouvement réduit ───── */
if (root.classList.contains('anim')) {
  import('./anim.js').then((m) => m.demarrer()).catch(() => root.classList.add('anim-pret'));
}
