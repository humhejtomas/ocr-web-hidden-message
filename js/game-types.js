// Typy her. Každá hra má v JSONu povinné pole "type" s jedním z těchto klíčů
// (výchozí typ se nedomýšlí – hra bez typu se neotevře).
//
//   name      – název pro výběr v adminu
//   ready     – je hra hotová? Nehotové typy admin ukáže, ale nedovolí vybrat,
//               a hráč dostane hlášku, že se hra teprve připravuje.
//   settings  – nastavení minihry (pole "settings" v JSONu hry), admin z nich
//               vygeneruje formulář:
//                 { key, label, kind: 'number' | 'select' | 'checkbox',
//                   default, min, max, options: [[hodnota, popis], …] }
//   themeOk   – (nepovinné) které motivy minihra umí použít, např. jen motivy
//               se sadou teček; bez něj jdou všechny

export const BOOK = 'kniha';

export const GAME_TYPES = {
  kniha: {
    name: 'Kniha (focení + OCR)',
    ready: true,
    settings: [],
  },
  'stiraci-los': {
    name: 'Stírací los',
    ready: true,
    settings: [
      { key: 'cover', label: 'Krycí vrstva', kind: 'select', default: 'motiv',
        options: [['motiv', 'V barvách motivu'], ['zlato', 'Zlatá'], ['jinovatka', 'Ojíněné okno']] },
      { key: 'revealAt', label: 'Odkrýt celé po setření (%)', kind: 'number', default: 60, min: 30, max: 90 },
    ],
  },
  pexeso: {
    name: 'Pexeso',
    ready: true,
    settings: [
      { key: 'pairs', label: 'Počet dvojic', kind: 'select', default: 6,
        // „3 dvojice (6 karet)“ … „10 dvojic (20 karet)“
        options: [3, 4, 5, 6, 7, 8, 9, 10].map(n => [n, `${n} ${n < 5 ? 'dvojice' : 'dvojic'} (${2 * n} karet)`]) },
    ],
  },
  skladacka: {
    name: 'Skládačka',
    ready: true,
    settings: [
      { key: 'pieces', label: 'Počet dílků', kind: 'select', default: 6,
        options: [[4, '4 dílky (2 × 2)'], [6, '6 dílků (3 × 2)'], [9, '9 dílků (3 × 3)']] },
    ],
  },
  chytani: {
    name: 'Chytání',
    ready: true,
    settings: [
      { key: 'goal', label: 'Kolik obrázků chytit', kind: 'select', default: 10,
        options: [[5, '5 obrázků (krátká hra)'], [8, '8 obrázků'], [10, '10 obrázků'], [12, '12 obrázků'], [15, '15 obrázků'], [20, '20 obrázků (dlouhá hra)']] },
      { key: 'decoys', label: 'Padají i jiné obrázky, které se nechytají', kind: 'checkbox', default: false },
    ],
  },
  tecky: {
    name: 'Spojování teček',
    ready: false,
    settings: [],
    themeOk: theme => !!(theme && theme.dots && theme.dots.length),
  },
};

/** Výchozí nastavení minihry. */
export function defaultSettings(type) {
  const out = {};
  for (const s of (GAME_TYPES[type] || {}).settings || []) out[s.key] = s.default;
  return out;
}

/**
 * Zkontroluje nastavení minihry podle popisu typu.
 * Vrací { settings, errors }: chybějící i neplatné hodnoty nahradí výchozími
 * (hra tak vždy jde spustit); neplatné navíc vypíše do errors pro admin.
 */
export function checkSettings(type, raw = {}) {
  const errors = [];
  const settings = {};
  for (const s of (GAME_TYPES[type] || {}).settings || []) {
    let v = raw && raw[s.key] !== undefined ? raw[s.key] : s.default;
    if (s.kind === 'number') {
      v = Number(v);
      if (!Number.isInteger(v) || v < s.min || v > s.max) {
        errors.push(`${s.label}: zadejte celé číslo od ${s.min} do ${s.max}.`);
        v = s.default;
      }
    } else if (s.kind === 'select') {
      const opt = s.options.find(([o]) => String(o) === String(v));
      if (!opt) {
        errors.push(`${s.label}: neplatná volba.`);
        v = s.default;
      } else v = opt[0];
    } else if (s.kind === 'checkbox') {
      v = v === true || v === 'true';
    }
    settings[s.key] = v;
  }
  return { settings, errors };
}
