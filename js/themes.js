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

import { startParticles } from './particles.js?v=20261219';

const ASSET_VERSION = '20261219';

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

  zima: {
    name: 'Zima',
    art: 'themes/zima.svg',
    style: 'soft',
    cap: 'snow',
    bar: '#3f78b5',
    vars: {
      'page-bg': 'linear-gradient(180deg, #3f78b5 0%, #7fb2e0 55%, #d6eaf8 100%)',
      'page-fg': '#ffffff',
      'card': '#ffffff',
      'card-edge': '#d3e4f2',
      'ink': '#1f2d3d',
      'muted': '#5f7387',
      'accent': '#2f74c0',
      'accent-fg': '#fff',
      'error': '#c92a2a',
      'ok': '#2b8a3e',
      'font-title': '"Baloo 2", "Comic Sans MS", sans-serif',
      'title-color': '#2f74c0',
      'secondary': '#4a90c2',
      'scan-line': 'rgba(47, 116, 192, 0.25)',
      'clue-bg': '#eef6fc',
      'clue-border': '#a9c9e6',
    },
    particles: { type: 'snow', count: 45, size: [1.5, 3.8] },
  },

  podzim: {
    name: 'Podzim',
    art: 'themes/podzim.svg',
    style: 'soft',
    bar: '#8a4b24',
    vars: {
      'page-bg': 'linear-gradient(180deg, #8a4b24 0%, #c8703f 50%, #f0b47a 100%)',
      'page-fg': '#fff4e6',
      'card': '#fff8ee',
      'card-edge': '#ecd3b4',
      'ink': '#3b2a20',
      'muted': '#7d6450',
      'accent': '#c4521c',
      'accent-fg': '#fff',
      'error': '#b3262e',
      'ok': '#2f6b3b',
      'font-title': '"Merienda", Georgia, serif',
      'title-color': '#a3401a',
      'secondary': '#7a5a2a',
      'scan-line': 'rgba(196, 82, 28, 0.25)',
      'clue-bg': '#fdf0df',
      'clue-border': '#e0b98c',
    },
    particles: { type: 'leaf', count: 16, colors: ['#e8590c', '#f08c00', '#fab005', '#c92a2a', '#a0522d'] },
  },

  jaro: {
    name: 'Jaro',
    art: 'themes/jaro.svg',
    style: 'soft',
    bar: '#74c69d',
    vars: {
      'page-bg': 'linear-gradient(180deg, #74c69d 0%, #b7e4c7 50%, #fdf2f8 100%)',
      'page-fg': '#1b4332',
      'card': '#ffffff',
      'card-edge': '#d8f3dc',
      'ink': '#2f3b2a',
      'muted': '#5c6b57',
      'accent': '#d6336c',
      'accent-fg': '#fff',
      'error': '#c92a2a',
      'ok': '#2b8a3e',
      'font-title': '"Caveat", "Comic Sans MS", cursive',
      'title-color': '#d6336c',
      'title-deco': '" ❀ "',
      'title-deco-color': '#f783ac',
      'secondary': '#2b8a3e',
      'scan-line': 'rgba(214, 51, 108, 0.22)',
      'clue-bg': '#fff0f6',
      'clue-border': '#faa2c1',
    },
    particles: { type: 'petal', count: 22, colors: ['#f783ac', '#faa2c1', '#fcc2d7', '#ffffff'] },
  },

  leto: {
    name: 'Léto',
    art: 'themes/leto.svg',
    style: 'soft',
    bar: '#ff922b',
    vars: {
      'page-bg': 'linear-gradient(180deg, #ff922b 0%, #ffc078 45%, #fff3bf 100%)',
      'page-fg': '#4a2500',
      'card': '#fffdf5',
      'card-edge': '#ffe3a3',
      'ink': '#3d2b14',
      'muted': '#806a4a',
      'accent': '#e8590c',
      'accent-fg': '#fff',
      'error': '#c92a2a',
      'ok': '#2b8a3e',
      'font-title': '"Baloo 2", "Comic Sans MS", sans-serif',
      'title-color': '#e8590c',
      'title-deco': '" ☀ "',
      'title-deco-color': '#fab005',
      'secondary': '#2b8a3e',
      'scan-line': 'rgba(232, 89, 12, 0.25)',
      'clue-bg': '#fff9db',
      'clue-border': '#ffd8a8',
    },
    // jemný letní „chmýří“ – pomalé světlé tečky
    particles: { type: 'petal', count: 14, colors: ['#fff3bf', '#ffe066', '#ffffff'], size: [2, 4], speed: [8, 20], opacity: [0.5, 0.9] },
  },

  les: {
    name: 'Les',
    art: 'themes/les.svg',
    style: 'storybook',
    bar: '#2b8a3e',
    vars: {
      'page-bg': 'linear-gradient(180deg, #2b8a3e 0%, #69a85a 50%, #d3ecc5 100%)',
      'page-fg': '#ffffff',
      'card': '#fbfdf7',
      'card-edge': '#b2d8a3',
      'card-inner': '#dcebd0',
      'ink': '#22311f',
      'muted': '#5e6f57',
      'accent': '#2b8a3e',
      'accent-fg': '#fff',
      'error': '#b5442f',
      'ok': '#2b8a3e',
      'font-title': '"Merienda", Georgia, serif',
      'title-color': '#2b6a30',
      'title-deco': '" ♣ "',
      'title-deco-color': '#74b816',
      'secondary': '#7a5a2a',
      'scan-line': 'rgba(43, 138, 62, 0.25)',
      'clue-bg': '#f1f8e9',
      'clue-border': '#b2d8a3',
      'card-shadow': 'rgba(20, 60, 30, 0.3)',
    },
    particles: { type: 'leaf', count: 10, colors: ['#74b816', '#94d82d', '#5c940d', '#c0eb75'], speed: [15, 35] },
  },

  more: {
    name: 'Moře',
    art: 'themes/more.svg',
    style: 'soft',
    bar: '#1971c2',
    vars: {
      'page-bg': 'linear-gradient(180deg, #1971c2 0%, #4dabf7 55%, #d0ebff 100%)',
      'page-fg': '#ffffff',
      'card': '#ffffff',
      'card-edge': '#c5e3f6',
      'ink': '#1c2b3a',
      'muted': '#5b6f80',
      'accent': '#1971c2',
      'accent-fg': '#fff',
      'error': '#c92a2a',
      'ok': '#2b8a3e',
      'font-title': '"Baloo 2", "Comic Sans MS", sans-serif',
      'title-color': '#1864ab',
      'title-deco': '" ⚓ "',
      'title-deco-color': '#ff8787',
      'secondary': '#0c8599',
      'scan-line': 'rgba(25, 113, 194, 0.25)',
      'clue-bg': '#e7f5ff',
      'clue-border': '#a5d8ff',
    },
    particles: { type: 'bubble', count: 16 },
  },

  vesmir: {
    name: 'Vesmír',
    art: 'themes/vesmir.svg',
    style: 'soft',
    bar: '#0b0d24',
    vars: {
      'page-bg': 'linear-gradient(180deg, #0b0d24 0%, #1b1f4b 55%, #3b2f7a 100%)',
      'page-fg': '#e9ecff',
      'card': '#ffffff',
      'card-edge': '#c9c4f2',
      'ink': '#1e1b3a',
      'muted': '#5e5a80',
      'accent': '#5f3dc4',
      'accent-fg': '#fff',
      'error': '#c92a2a',
      'ok': '#2b8a3e',
      'font-title': '"Baloo 2", "Comic Sans MS", sans-serif',
      'title-color': '#5f3dc4',
      'title-deco': '" ★ "',
      'title-deco-color': '#fcc419',
      'secondary': '#1971c2',
      'scan-line': 'rgba(95, 61, 196, 0.25)',
      'clue-bg': '#f3f0ff',
      'clue-border': '#b197fc',
    },
    particles: { type: 'star', count: 45 },
  },

  pohadka: {
    name: 'Pohádka',
    art: 'themes/pohadka.svg',
    style: 'storybook',
    bar: '#9c36b5',
    vars: {
      'page-bg': 'linear-gradient(180deg, #9c36b5 0%, #da77f2 45%, #fff0f6 100%)',
      'page-fg': '#ffffff',
      'card': '#fffaff',
      'card-edge': '#e5c8f0',
      'card-inner': '#f3e1f8',
      'ink': '#33203d',
      'muted': '#7a6385',
      'accent': '#9c36b5',
      'accent-fg': '#fff',
      'error': '#c92a2a',
      'ok': '#2b8a3e',
      'font-title': '"Merienda", Georgia, serif',
      'title-color': '#862e9c',
      'title-deco': '" ✦ "',
      'title-deco-color': '#fcc419',
      'secondary': '#d6336c',
      'scan-line': 'rgba(156, 54, 181, 0.25)',
      'clue-bg': '#fdf4ff',
      'clue-border': '#e599f7',
      'card-shadow': 'rgba(70, 20, 90, 0.3)',
    },
    // kouzelné jiskry – blikají na místě
    particles: { type: 'star', count: 25, colors: ['#fff3bf', '#fcc419', '#ffd6f5', '#ffffff'], size: [1, 2.8] },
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
