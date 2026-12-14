// Grafické motivy her. Hra si motiv vybírá polem "theme" ve svém JSONu.
//
// Každý motiv:
//   name:       název pro výběr v adminu
//   art:        ilustrace (SVG v themes/)
//   style:      tvar karet, nadpisů a tlačítek – 'soft' | 'comic' | 'storybook' (viz css/style.css)
//   cap:        (nepovinné) ozdoba na horním okraji karet – 'snow'
//   artMotion:  (nepovinné) pohyb celé ilustrace – 'wobble'
//   bar:        barva lišty prohlížeče na mobilu
//   vars:       barvy a písma – CSS proměnné (--název), viz začátek css/style.css
//   particles:  padající částice, viz js/particles.js (null = žádné)
//
// Nový motiv = nová položka zde + SVG v themes/. Ruční CSS není potřeba.

import { startParticles } from './particles.js?v=20261216';

const ASSET_VERSION = '20261216';

export const THEMES = {
  vanoce: {
    name: 'Vánoce',
    art: 'themes/vanoce.svg',
    style: 'soft',
    cap: 'snow',
    bar: '#14263d',
    vars: {
      'page-bg': 'linear-gradient(180deg, #14263d 0%, #22476a 55%, #3b6c8c 100%)',
      'page-fg': '#f4f8fb',
      'card': '#fffaf0',
      'card-edge': '#e9dcc4',
      'ink': '#3b2a20',
      'muted': '#7d6a5a',
      'accent': '#b3262e',
      'accent-fg': '#fff',
      'error': '#b3262e',
      'ok': '#2f6b4f',
      'font-title': '"Caveat", "Comic Sans MS", cursive',
      'title-color': '#b3262e',
      'secondary': '#2f6b4f',
      'scan-line': 'rgba(47, 107, 79, 0.25)',
    },
    particles: { type: 'snow', count: 40 },
  },

  vtipy: {
    name: 'Vtipy',
    art: 'themes/vtipy.svg',
    style: 'comic',
    artMotion: 'wobble',
    bar: '#ffd43b',
    vars: {
      'page-bg': 'radial-gradient(circle, rgba(43, 43, 43, 0.09) 0 2px, transparent 2.6px) 0 0 / 16px 16px, linear-gradient(160deg, #ffe066 0%, #ffd43b 50%, #ffc078 100%)',
      'page-fg': '#2b2b2b',
      'card': '#fff',
      'card-edge': '#2b2b2b',
      'ink': '#2b2b2b',
      'muted': '#5c5f66',
      'accent': '#e03131',
      'accent-fg': '#fff',
      'error': '#c92a2a',
      'ok': '#2b8a3e',
      'font-title': '"Baloo 2", "Comic Sans MS", sans-serif',
      'font-body': '"Baloo 2", system-ui, sans-serif',
      'title-color': '#1971c2',
      'secondary-bg': '#a5d8ff',
      'scan-line': 'rgba(25, 113, 194, 0.25)',
    },
    particles: null,
  },

  zviratka: {
    name: 'Zvířátka',
    art: 'themes/zviratka.svg',
    style: 'storybook',
    bar: '#bfe3f7',
    vars: {
      'page-bg': 'linear-gradient(180deg, #bfe3f7 0%, #dff1ea 55%, #c4e6a8 100%)',
      'page-fg': '#2f4a2a',
      'card': '#fffaf0',
      'card-edge': '#d9c08a',
      'card-inner': '#eadcb8',
      'ink': '#3e3022',
      'muted': '#7a6a52',
      'accent': '#4f8a3c',
      'accent-fg': '#fff',
      'error': '#b5442f',
      'ok': '#3d7a2e',
      'font-title': '"Merienda", Georgia, serif',
      'title-color': '#7a4a1e',
      'title-deco': '" ✿ "',
      'title-deco-color': '#ff8fab',
      'secondary': '#4f8a3c',
      'clue-bg': '#fff4dc',
      'clue-border': '#d9c08a',
      'scan-line': 'rgba(79, 138, 60, 0.25)',
      'card-shadow': 'rgba(47, 74, 42, 0.25)',
    },
    particles: null,
  },
};

const DEFAULT_BAR = '#1a1816';
const IMAGE_PATH = /^games\/[a-z0-9-]+\.(jpe?g|png|webp)$/i;
let applied = 0;   // číslo posledního volání – starší načítání ilustrace se zahodí

/**
 * Nastaví motiv celé stránky. theme = id motivu, null/neznámý = výchozí detektivní.
 * image = vlastní obrázek hry (games/…), nahradí ilustraci motivu.
 */
export function applyTheme(themeId, { image = null } = {}) {
  const run = ++applied;
  const theme = THEMES[themeId] || null;
  const body = document.body;

  body.removeAttribute('style');
  for (const attr of ['theme', 'style', 'cap', 'artMotion']) delete body.dataset[attr];
  if (theme) {
    body.dataset.theme = themeId;
    body.dataset.style = theme.style;
    if (theme.cap) body.dataset.cap = theme.cap;
    if (theme.artMotion) body.dataset.artMotion = theme.artMotion;
    for (const [k, v] of Object.entries(theme.vars)) body.style.setProperty(`--${k}`, v);
  }
  document.querySelector('meta[name="theme-color"]').content = theme ? theme.bar : DEFAULT_BAR;

  // ilustrace
  const box = document.getElementById('theme-art');
  if (box) {
    box.replaceChildren();
    if (image && IMAGE_PATH.test(image)) {
      const img = document.createElement('img');
      img.src = image;
      img.alt = '';
      box.appendChild(img);
    } else if (theme && theme.art) {
      // SVG se vloží přímo do stránky, aby fungovala písma a animace uvnitř
      fetch(`${theme.art}?v=${ASSET_VERSION}`)
        .then(r => (r.ok ? r.text() : ''))
        .then(svg => { if (run === applied && svg) box.innerHTML = svg; })
        .catch(() => {});
    }
  }

  startParticles(theme ? theme.particles : null);
}
