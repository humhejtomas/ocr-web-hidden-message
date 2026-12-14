// Práce s tajenkou v textu stránky (pro admin): rozmístění písmen nebo slov,
// převod mezi textem se značkami „za[hl]édli“ a čistým textem + množinou
// označených znaků, úprava textu z OCR. Bez vazby na DOM, testuje test.html.

import { compactSecret } from './matcher.js?v=20261221';

const LETTER = /[\p{L}\p{N}]/u;

/** Dá se znak označit? (písmena a číslice, ne mezery a interpunkce) */
export function isMarkable(ch) {
  return LETTER.test(ch);
}

/** „za[hl]édli“ → { plain: "zahlédli", marks: Set{2, 3} } */
export function parseMarked(text) {
  let plain = '';
  const marks = new Set();
  let inMark = false;
  for (const ch of text || '') {
    if (ch === '[') { inMark = true; continue; }
    if (ch === ']') { inMark = false; continue; }
    if (inMark && isMarkable(ch)) marks.add(plain.length);
    plain += ch;
  }
  return { plain, marks };
}

/** Opak parseMarked: souvislé označené znaky se obalí jednou dvojicí závorek. */
export function buildMarked(plain, marks) {
  let out = '';
  let open = false;
  for (let i = 0; i < plain.length; i++) {
    const m = marks.has(i);
    if (m && !open) { out += '['; open = true; }
    if (!m && open) { out += ']'; open = false; }
    out += plain[i];
  }
  if (open) out += ']';
  return out;
}

/** Označené znaky popořadě, malými písmeny (stejně jako compactSecret). */
export function marksToSecret(plain, marks) {
  return [...marks].sort((a, b) => a - b).map(i => plain[i]).join('').toLowerCase();
}

/**
 * Po úpravě textu zachová označení, kde to jde: znaky před změnou zůstanou,
 * za změnou se posunou, uvnitř změněného úseku se zahodí.
 */
export function remapMarks(oldText, newText, marks) {
  let p = 0;
  while (p < oldText.length && p < newText.length && oldText[p] === newText[p]) p++;
  let s = 0;
  while (s < oldText.length - p && s < newText.length - p &&
         oldText[oldText.length - 1 - s] === newText[newText.length - 1 - s]) s++;
  const delta = newText.length - oldText.length;
  const out = new Set();
  for (const i of marks) {
    if (i < p) out.add(i);
    else if (i >= oldText.length - s) out.add(i + delta);
  }
  return out;
}

/** Slova textu s pozicemi. */
function words(plain) {
  return [...plain.matchAll(/[\p{L}\p{N}]+/gu)].map(m => ({
    start: m.index,
    end: m.index + m[0].length,
    word: m[0].toLowerCase(),
  }));
}

/**
 * Tajenka ze slov: najde slova tajenky v textu popořadě a co nejrovnoměrněji
 * rozprostřená. Vrací množinu označených znaků, nebo null.
 */
function placeWords(plain, secret) {
  const want = secret.toLowerCase().split(/\s+/).map(compactSecret).filter(Boolean);
  const toks = words(plain);
  if (!want.length || !toks.length) return null;
  // nejpozdější možná pozice každého slova tajenky (aby se vešla i ta další)
  const latest = new Array(want.length);
  let j = toks.length - 1;
  for (let k = want.length - 1; k >= 0; k--) {
    while (j >= 0 && toks[j].word !== want[k]) j--;
    if (j < 0) return null;
    latest[k] = j--;
  }
  const marks = new Set();
  let prev = -1;
  for (let k = 0; k < want.length; k++) {
    const target = ((k + 0.5) / want.length) * toks.length;
    let best = -1;
    for (let i = prev + 1; i <= latest[k]; i++) {
      if (toks[i].word === want[k] && (best < 0 || Math.abs(i - target) < Math.abs(best - target))) best = i;
    }
    for (let c = toks[best].start; c < toks[best].end; c++) marks.add(c);
    prev = best;
  }
  return marks;
}

/**
 * Tajenka z písmen: pro každé písmeno tajenky vybere jedno stejné písmeno
 * v textu (popořadě), co nejblíž rovnoměrnému rozložení po stránce.
 * Vyhýbá se krátkým slovům (OCR je čte hůř) a dvěma písmenům v jednom slově.
 * Diakritika se musí shodovat (ř ≠ r). Vrací množinu, nebo null.
 */
function placeLetters(plain, secret) {
  const want = [...compactSecret(secret)];
  const L = plain.length;
  if (!want.length || !L) return null;
  const lower = [...plain].map(c => c.toLowerCase());
  if (lower.length !== L) return null;       // neobvyklé znaky (emoji) – nezvládneme

  // ke každému znaku: číslo slova a jeho délka
  const wordOf = new Array(L).fill(-1);
  const wordLen = [];
  words(plain).forEach((w, id) => {
    wordLen.push(w.end - w.start);
    for (let c = w.start; c < w.end; c++) wordOf[c] = id;
  });

  const latest = new Array(want.length);
  let j = L - 1;
  for (let k = want.length - 1; k >= 0; k--) {
    while (j >= 0 && lower[j] !== want[k]) j--;
    if (j < 0) return null;
    latest[k] = j--;
  }

  const marks = new Set();
  let prev = -1;
  for (let k = 0; k < want.length; k++) {
    const target = ((k + 0.5) / want.length) * L;
    let best = -1;
    let bestScore = Infinity;
    for (let i = prev + 1; i <= latest[k]; i++) {
      if (lower[i] !== want[k]) continue;
      let score = Math.abs(i - target);
      const w = wordOf[i];
      if (w >= 0 && wordLen[w] <= 3) score += L * 0.04;            // krátké slovo
      if (prev >= 0 && w >= 0 && w === wordOf[prev]) score += L * 0.03; // stejné slovo
      if (score < bestScore) { bestScore = score; best = i; }
    }
    marks.add(best);
    prev = best;
  }
  return marks;
}

/**
 * Rozmístí tajenku. preferWords: zkusí nejdřív celá slova.
 * Vrací { marks, mode: 'words' | 'letters' } nebo null (v textu nejsou potřebná písmena).
 */
export function placeSecret(plain, secret, { preferWords = true } = {}) {
  if (preferWords) {
    const m = placeWords(plain, secret);
    if (m) return { marks: m, mode: 'words' };
  }
  const m = placeLetters(plain, secret);
  return m ? { marks: m, mode: 'letters' } : null;
}

/**
 * Úprava textu z OCR: spojí slova rozdělená na konci řádku, řádky v odstavci
 * spojí mezerou, odstavce oddělí prázdným řádkem, odstraní hranaté závorky
 * (ty jsou vyhrazené pro tajenku).
 */
export function cleanOcrText(text) {
  return (text || '')
    .replace(/\r/g, '')
    .replace(/[[\]]/g, '')
    .replace(/(\p{L})[-‐‑¬]\n[ \t]*(\p{Ll})/gu, '$1$2')
    .split(/\n[ \t]*\n/)
    .map(p => p.replace(/[ \t]*\n[ \t]*/g, ' ').replace(/[ \t]+/g, ' ').trim())
    .filter(Boolean)
    .join('\n\n');
}
