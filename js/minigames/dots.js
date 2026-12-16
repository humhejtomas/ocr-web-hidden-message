// Obrázky pro spojování teček. Plocha 100 × 100, body v pořadí, jak se spojují
// (obrys se na konci uzavře zpět k bodu 1). Po spojení se obrys vybarví barvou
// `color` a objeví se ozdoby `decor` (vnitřek <svg>, vlastní kresba).
// Motiv si obrázky vybere vlastností `dots` v js/themes.js – bez ní spojování
// teček v adminu nenabídne.

export const DOT_PICTURES = {
  hvezda: {
    name: 'Hvězda',
    color: '#ffc93c',
    points: [[50, 7], [61.2, 36.6], [92.8, 38.1], [68.1, 57.9], [76.5, 88.4], [50, 71],
      [23.5, 88.4], [31.9, 57.9], [7.2, 38.1], [38.8, 36.6]],
    decor: `<circle cx="43" cy="50" r="2.6" fill="#5a3a00"/><circle cx="57" cy="50" r="2.6" fill="#5a3a00"/>
      <path d="M43 58q7 6 14 0" fill="none" stroke="#5a3a00" stroke-width="2" stroke-linecap="round"/>`,
  },
  stromecek: {
    name: 'Stromeček',
    color: '#2e8b57',
    points: [[50, 6], [66, 28], [58, 28], [74, 48], [64, 48], [82, 70], [56, 70], [56, 86],
      [44, 86], [44, 70], [18, 70], [36, 48], [26, 48], [42, 28], [34, 28]],
    decor: `<rect x="44" y="70" width="12" height="16" fill="#8b5a2b"/>
      <polygon points="50,0 52.4,5 57.6,5.4 53.6,8.6 54.8,13.6 50,11 45.2,13.6 46.4,8.6 42.4,5.4 47.6,5" fill="#ffd23f"/>
      <circle cx="46" cy="24" r="2.6" fill="#e63946"/><circle cx="58" cy="40" r="2.6" fill="#ffd23f"/>
      <circle cx="40" cy="44" r="2.6" fill="#3a86ff"/><circle cx="62" cy="61" r="2.6" fill="#e63946"/>
      <circle cx="33" cy="63" r="2.6" fill="#ffd23f"/><circle cx="50" cy="56" r="2.6" fill="#3a86ff"/>`,
  },
  domecek: {
    name: 'Domeček',
    color: '#f4a261',
    points: [[50, 10], [64, 23], [64, 13], [72, 13], [72, 31], [86, 44], [78, 44], [78, 88],
      [22, 88], [22, 44], [14, 44]],
    decor: `<rect x="64" y="13" width="8" height="18" fill="#8d0d17"/>
      <polygon points="50,10 86,44 14,44" fill="#c1121f"/>
      <rect x="43" y="62" width="14" height="26" rx="2" fill="#8b5a2b"/><circle cx="54" cy="76" r="1.3" fill="#ffd23f"/>
      <rect x="27" y="53" width="11" height="11" fill="#bde0fe" stroke="#fff" stroke-width="1.5"/>
      <rect x="62" y="53" width="11" height="11" fill="#bde0fe" stroke="#fff" stroke-width="1.5"/>`,
  },
  srdce: {
    name: 'Srdce',
    color: '#e8445a',
    points: [[50, 32], [53.4, 23.2], [69.9, 14], [88.5, 24.1], [88.5, 45.7], [69.9, 65.5], [53.4, 81.8],
      [50, 89.2], [46.6, 81.8], [30.1, 65.5], [11.5, 45.7], [11.5, 24.1], [30.1, 14], [46.6, 23.2]],
    decor: `<ellipse cx="28" cy="30" rx="5" ry="8" fill="#fff" opacity=".4" transform="rotate(-35 28 30)"/>`,
  },
  rybka: {
    name: 'Rybka',
    color: '#ff9f1c',
    points: [[10, 50], [22, 36], [40, 28], [58, 30], [72, 40], [88, 26], [84, 50], [88, 74],
      [72, 60], [58, 70], [40, 72], [22, 64]],
    decor: `<circle cx="24" cy="46" r="3.8" fill="#fff"/><circle cx="23.4" cy="46" r="2" fill="#222"/>
      <path d="M44 33q7 17 0 35" fill="none" stroke="#f77f00" stroke-width="3" stroke-linecap="round"/>`,
  },
  raketa: {
    name: 'Raketa',
    color: '#e9eef3',
    points: [[50, 6], [60, 18], [64, 34], [64, 62], [76, 76], [76, 88], [64, 82], [36, 82],
      [24, 88], [24, 76], [36, 62], [36, 34], [40, 18]],
    decor: `<path d="M50 6 60 18H40z" fill="#e63946"/>
      <circle cx="50" cy="40" r="7" fill="#3a86ff" stroke="#b5c0cc" stroke-width="2"/>
      <polygon points="64,62 76,76 76,88 64,82" fill="#e63946"/><polygon points="36,62 24,76 24,88 36,82" fill="#e63946"/>
      <path d="M41 82h18l-3 8q-6 9-12 0z" fill="#ffb703"/>`,
  },
  kuzlatko: {
    name: 'Kůzlátko',
    color: '#f5ead8',
    points: [[18, 42], [24, 36], [58, 36], [64, 24], [70, 12], [70, 22], [80, 24], [88, 34],
      [82, 40], [70, 40], [66, 52], [66, 80], [60, 80], [58, 60], [36, 60], [34, 80], [28, 80],
      [26, 58], [18, 48]],
    decor: `<path d="M64 24 70 12 70 22z" fill="#a0785a"/>
      <ellipse cx="44" cy="46" rx="8" ry="5" fill="#d9b48f"/>
      <circle cx="77" cy="29" r="2" fill="#3b2a20"/><path d="M84 39l-1.5 8-3.5-7z" fill="#d9b48f"/>
      <path d="M68 25q-6 2-8 8" fill="none" stroke="#d9b48f" stroke-width="3" stroke-linecap="round"/>
      <rect x="60" y="76" width="6" height="4" fill="#5a4636"/><rect x="28" y="76" width="6" height="4" fill="#5a4636"/>`,
  },
};

/** Obrázky motivu (podle theme.dots), jen ty, které existují. */
export function themePictures(theme) {
  return (theme?.dots || []).filter(id => DOT_PICTURES[id]);
}
