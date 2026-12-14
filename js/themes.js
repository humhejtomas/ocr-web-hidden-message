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

import { startParticles } from './particles.js?v=20261221';

const ASSET_VERSION = '20261221';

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
    // jen občas padající list (další padají přímo v ilustraci)
    particles: { type: 'leaf', count: 4, colors: ['#74b816', '#94d82d', '#a0522d', '#d9a441'], speed: [12, 28] },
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

  hory: {
    name: 'Hory',
    art: 'themes/hory.svg',
    style: 'soft',
    bar: '#5b7189',
    vars: {
      'page-bg': 'linear-gradient(180deg, #5b7189 0%, #8fa5bb 50%, #e9eff5 100%)',
      'page-fg': '#ffffff',
      'card': '#ffffff',
      'card-edge': '#d5dee8',
      'ink': '#1f2a36',
      'muted': '#5f6d7c',
      'accent': '#3b5b7d',
      'accent-fg': '#fff',
      'error': '#c92a2a',
      'ok': '#2b8a3e',
      'font-title': '"Baloo 2", "Comic Sans MS", sans-serif',
      'title-color': '#3b5b7d',
      'title-deco': '" ▲ "',
      'title-deco-color': '#a5b8cc',
      'secondary': '#4a6a8a',
      'scan-line': 'rgba(59, 91, 125, 0.25)',
      'clue-bg': '#f1f5f9',
      'clue-border': '#b9c8d8',
    },
    particles: null,
  },

  'letni-sporty': {
    name: 'Letní sporty',
    art: 'themes/letni-sporty.svg',
    style: 'soft',
    bar: '#15aabf',
    vars: {
      'page-bg': 'linear-gradient(180deg, #15aabf 0%, #66d9e8 45%, #fff3bf 100%)',
      'page-fg': '#ffffff',
      'card': '#fffdf5',
      'card-edge': '#ffe8a3',
      'ink': '#2b2a1f',
      'muted': '#6f6a52',
      'accent': '#d9480f',
      'accent-fg': '#fff',
      'error': '#c92a2a',
      'ok': '#2b8a3e',
      'font-title': '"Baloo 2", "Comic Sans MS", sans-serif',
      'title-color': '#e8590c',
      'title-deco': '" ☀ "',
      'title-deco-color': '#fab005',
      'secondary': '#0c8599',
      'scan-line': 'rgba(247, 103, 7, 0.25)',
      'clue-bg': '#e3fafc',
      'clue-border': '#99e9f2',
    },
    particles: null,
  },

  'nocni-pohadka': {
    name: 'Noční pohádka',
    art: 'themes/nocni-pohadka.svg',
    style: 'storybook',
    bar: '#0b1d4a',
    vars: {
      'page-bg': 'linear-gradient(180deg, #0b1d4a 0%, #2a2466 55%, #4a2f7a 100%)',
      'page-fg': '#fff3d0',
      'card': '#fffcf3',
      'card-edge': '#e0cf9a',
      'card-inner': '#efe3bd',
      'ink': '#231a3d',
      'muted': '#6a5f80',
      'accent': '#5f3dc4',
      'accent-fg': '#fff',
      'error': '#c92a2a',
      'ok': '#2b8a3e',
      'font-title': '"Merienda", Georgia, serif',
      'title-color': '#4c2f9e',
      'title-deco': '" ☾ "',
      'title-deco-color': '#e6b422',
      'secondary': '#7048e8',
      'scan-line': 'rgba(95, 61, 196, 0.25)',
      'clue-bg': '#fbf6e6',
      'clue-border': '#e0cf9a',
      'card-shadow': 'rgba(5, 10, 40, 0.45)',
    },
    // jemný zlatý třpyt
    particles: { type: 'star', count: 30, colors: ['#ffffff', '#ffe8a3', '#fcc419'], size: [0.8, 2.2] },
  },

  relaxace: {
    name: 'Relaxace',
    art: 'themes/relaxace.svg',
    style: 'soft',
    bar: '#a9cbb7',
    vars: {
      'page-bg': 'linear-gradient(180deg, #a9cbb7 0%, #cfe6ee 55%, #f5efe1 100%)',
      'page-fg': '#2f4a3c',
      'card': '#fffdf8',
      'card-edge': '#e6dfd0',
      'ink': '#33403a',
      'muted': '#6b776f',
      'accent': '#467a66',
      'accent-fg': '#fff',
      'error': '#b5442f',
      'ok': '#3d7a5a',
      'font-title': '"Caveat", "Comic Sans MS", cursive',
      'title-color': '#4f7f6c',
      'title-deco': '" ~ "',
      'title-deco-color': '#9cc3d0',
      'secondary': '#6c8fa0',
      'scan-line': 'rgba(92, 143, 123, 0.22)',
      'clue-bg': '#f3f8f4',
      'clue-border': '#c9dccf',
    },
    particles: null,
  },

  rodina: {
    name: 'Rodina',
    art: 'themes/rodina.svg',
    style: 'soft',
    bar: '#ff8787',
    vars: {
      'page-bg': 'linear-gradient(180deg, #ff8787 0%, #ffc078 50%, #fff4e6 100%)',
      'page-fg': '#4a1f1f',
      'card': '#fffaf3',
      'card-edge': '#ffd8a8',
      'ink': '#3d2a22',
      'muted': '#7d6456',
      'accent': '#c2255c',
      'accent-fg': '#fff',
      'error': '#c92a2a',
      'ok': '#2b8a3e',
      'font-title': '"Merienda", Georgia, serif',
      'title-color': '#d6336c',
      'title-deco': '" ♥ "',
      'title-deco-color': '#ff8787',
      'secondary': '#e8590c',
      'scan-line': 'rgba(230, 73, 128, 0.22)',
      'clue-bg': '#fff0f3',
      'clue-border': '#ffc9c9',
    },
    particles: null,
  },

  sport: {
    name: 'Sport',
    art: 'themes/sport.svg',
    style: 'comic',
    bar: '#2f9e44',
    vars: {
      'page-bg': 'linear-gradient(180deg, #2f9e44 0%, #69db7c 50%, #e7f5ff 100%)',
      'page-fg': '#ffffff',
      'card': '#ffffff',
      'card-edge': '#d3f9d8',
      'ink': '#1b2a3a',
      'muted': '#5c6b7a',
      'accent': '#1971c2',
      'accent-fg': '#fff',
      'error': '#c92a2a',
      'ok': '#2b8a3e',
      'font-title': '"Baloo 2", "Comic Sans MS", sans-serif',
      'title-color': '#f76707',
      'title-deco': '" ● "',
      'title-deco-color': '#2f9e44',
      'secondary-bg': '#d3f9d8',
      'scan-line': 'rgba(25, 113, 194, 0.25)',
      'clue-bg': '#fff4e6',
      'clue-border': '#1b2a3a',
    },
    particles: null,
  },

  vareni: {
    name: 'Vaření',
    art: 'themes/vareni.svg',
    style: 'storybook',
    bar: '#c92a2a',
    vars: {
      'page-bg': 'linear-gradient(180deg, #c92a2a 0%, #f08c00 55%, #fff4e6 100%)',
      'page-fg': '#ffffff',
      'card': '#fffaf2',
      'card-edge': '#f3c99b',
      'card-inner': '#f8e2c6',
      'ink': '#3b2318',
      'muted': '#7d5f4c',
      'accent': '#c92a2a',
      'accent-fg': '#fff',
      'error': '#a61e4d',
      'ok': '#2b8a3e',
      'font-title': '"Merienda", Georgia, serif',
      'title-color': '#c92a2a',
      'title-deco': '" ✻ "',
      'title-deco-color': '#f08c00',
      'secondary': '#d9480f',
      'scan-line': 'rgba(201, 42, 42, 0.22)',
      'clue-bg': '#fff4e6',
      'clue-border': '#f3c99b',
      'card-shadow': 'rgba(90, 30, 10, 0.3)',
    },
    particles: null,
  },

  videohry: {
    name: 'Videohry',
    art: 'themes/videohry.svg',
    style: 'comic',
    bar: '#120b2e',
    vars: {
      'page-bg': 'linear-gradient(180deg, #120b2e 0%, #1f1550 60%, #3a1f6e 100%)',
      'page-fg': '#e9f9ff',
      'card': '#ffffff',
      'card-edge': '#d0c8ff',
      'ink': '#120b2e',
      'muted': '#5a5378',
      'accent': '#c2188f',
      'accent-fg': '#fff',
      'error': '#c92a2a',
      'ok': '#2b8a3e',
      'font-title': '"Baloo 2", "Comic Sans MS", sans-serif',
      'title-color': '#7b2ff7',
      'title-deco': '" ★ "',
      'title-deco-color': '#22b8cf',
      'secondary-bg': '#e3fafc',
      'scan-line': 'rgba(194, 24, 143, 0.25)',
      'clue-bg': '#f3f0ff',
      'clue-border': '#120b2e',
    },
    // neonové hvězdičky blikají na místě
    particles: { type: 'star', count: 22, colors: ['#22e6ff', '#ff3df2', '#a3ff3d', '#ffe14d'], size: [1, 2.4] },
  },

  zavody: {
    name: 'Závody',
    art: 'themes/zavody.svg',
    style: 'comic',
    bar: '#c92a2a',
    vars: {
      'page-bg': 'linear-gradient(180deg, #c92a2a 0%, #e03131 40%, #f1f3f5 100%)',
      'page-fg': '#ffffff',
      'card': '#ffffff',
      'card-edge': '#dee2e6',
      'ink': '#212529',
      'muted': '#5c6166',
      'accent': '#e03131',
      'accent-fg': '#fff',
      'error': '#a61e4d',
      'ok': '#2b8a3e',
      'font-title': '"Baloo 2", "Comic Sans MS", sans-serif',
      'title-color': '#212529',
      'title-deco': '" ⚑ "',
      'title-deco-color': '#e03131',
      'secondary-bg': '#f1f3f5',
      'scan-line': 'rgba(224, 49, 49, 0.25)',
      'clue-bg': '#f8f9fa',
      'clue-border': '#212529',
    },
    particles: null,
  },

  'zimni-sporty': {
    name: 'Zimní sporty',
    art: 'themes/zimni-sporty.svg',
    style: 'soft',
    cap: 'snow',
    bar: '#4dabf7',
    vars: {
      'page-bg': 'linear-gradient(180deg, #4dabf7 0%, #a5d8ff 55%, #f1f8ff 100%)',
      'page-fg': '#ffffff',
      'card': '#ffffff',
      'card-edge': '#d0ebff',
      'ink': '#1c2b3a',
      'muted': '#5b6f80',
      'accent': '#d6336c',
      'accent-fg': '#fff',
      'error': '#c92a2a',
      'ok': '#2b8a3e',
      'font-title': '"Baloo 2", "Comic Sans MS", sans-serif',
      'title-color': '#1971c2',
      'title-deco': '" ❄ "',
      'title-deco-color': '#e03131',
      'secondary': '#1c7ed6',
      'scan-line': 'rgba(25, 113, 194, 0.25)',
      'clue-bg': '#e7f5ff',
      'clue-border': '#a5d8ff',
    },
    particles: { type: 'snow', count: 40, size: [1.5, 3.6] },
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
