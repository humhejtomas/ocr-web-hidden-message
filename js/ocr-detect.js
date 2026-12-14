// Odhad údajů z výsledku OCR pro admin: číslo stránky z fotky stránky
// a název knihy z fotky obálky. Bez vazby na DOM, testuje test.html.
//
// Obojí je jen nápověda: když si nejsme jistí, vracíme null a pole
// v adminu necháme, jak bylo.

const LETTER = /[\p{L}]/u;

// Samostatné číslo stránky, případně v ozdobách: „12“, „– 12 –“, „[12]“, „| 12“.
// Tečka za číslem se nepřipouští – „3.“ bývá číslo kapitoly nebo konec věty.
const PAGE_TOKEN = /^[\s\-–—|[\]()•·]*([1-9]\d{0,3})[\s\-–—|[\]()•·]*$/u;

function median(values) {
  const s = [...values].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/**
 * Seskupí slova z OCR do řádků podle svislé polohy (nezávisle na tom,
 * jak řádky vrátil Tesseract). Vrací řádky shora dolů, slova zleva doprava.
 */
export function groupLines(words) {
  const ws = words
    .filter(w => w && w.bbox && (w.text || '').trim())
    .map(w => ({ ...w, h: w.bbox.y1 - w.bbox.y0, cy: (w.bbox.y0 + w.bbox.y1) / 2 }))
    .filter(w => w.h > 0)
    .sort((a, b) => a.cy - b.cy);
  const lines = [];
  for (const w of ws) {
    const line = lines.at(-1);
    if (line) {
      const overlap = Math.min(line.y1, w.bbox.y1) - Math.max(line.y0, w.bbox.y0);
      if (overlap > 0.5 * Math.min(line.y1 - line.y0, w.h)) {
        line.words.push(w);
        line.y0 = Math.min(line.y0, w.bbox.y0);
        line.y1 = Math.max(line.y1, w.bbox.y1);
        continue;
      }
    }
    lines.push({ words: [w], y0: w.bbox.y0, y1: w.bbox.y1 });
  }
  for (const l of lines) {
    l.words.sort((a, b) => a.bbox.x0 - b.bbox.x0);
    l.text = l.words.map(w => w.text.trim()).join(' ');
    l.height = median(l.words.map(w => w.h));
  }
  return lines;
}

/**
 * Číslo stránky z fotky stránky, nebo null.
 * Hledá samostatné číslo (1–4 číslice):
 *   - jako celý první nebo poslední řádek přečteného textu,
 *   - jako slovo v záhlaví nebo zápatí podle pozic slov: na prvním řádku
 *     (i vedle krátkého záhlaví, např. „12   Nezbedné kůzlátko“) nebo samotné
 *     na posledním řádku.
 * Když najde dvě různá čísla (např. dvoustrana), raději nevrátí nic.
 */
export function detectPageNumber({ text = '', words = [] } = {}) {
  const found = new Set();
  const take = s => { const m = PAGE_TOKEN.exec(s); if (m) found.add(Number(m[1])); };

  const textLines = text.split('\n').map(s => s.trim()).filter(Boolean);
  if (textLines.length >= 2) {
    take(textLines[0]);
    take(textLines.at(-1));
  }

  const lines = groupLines(words);
  if (lines.length >= 3) {
    const first = lines[0];
    const last = lines.at(-1);
    // záhlaví: číslo na kraji krátkého řádku (živé záhlaví s názvem knihy/kapitoly)
    if (first.words.length <= 6) {
      take(first.words[0].text);
      take(first.words.at(-1).text);
    }
    // zápatí: číslo musí být na řádku samo, jinak jde nejspíš o konec věty
    if (last.words.length === 1) take(last.words[0].text);
  }

  return found.size === 1 ? [...found][0] : null;
}

/** Přepíše text psaný celý velkými písmeny na „Velké první písmeno“. */
function sentenceCase(s) {
  const letters = [...s].filter(c => LETTER.test(c));
  const allUpper = letters.length > 3 && letters.every(c => c === c.toUpperCase() && c !== c.toLowerCase());
  if (!allUpper) return s;
  const lower = s.toLocaleLowerCase('cs');
  return lower.charAt(0).toLocaleUpperCase('cs') + lower.slice(1);
}

/** Odstraní znaky, které v názvu knihy nedávají smysl (šum OCR). */
function cleanTitle(s) {
  return s
    .replace(/[^\p{L}\p{N}\s.,:;!?'"„“‚‘’\-–]/gu, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[\s.,:;!?\-–]+|[\s,:;\-–]+$/g, '')
    .trim();
}

/** Vypadá řádek jako skutečný text, ne jako šum z obrázku? */
function looksLikeText(s) {
  const chars = [...s.replace(/\s/g, '')];
  const letters = chars.filter(c => LETTER.test(c)).length;
  return letters >= 2 && letters / chars.length >= 0.6;
}

/**
 * Název knihy z fotky obálky nebo titulní strany, nebo null.
 * Název = řádek s největším písmem. Sousední řádky podobné velikosti
 * (aspoň 80 % výšky) se k němu připojí – název bývá na více řádcích.
 */
export function detectCoverTitle(words, { minConfidence = 40 } = {}) {
  // slova s rozumnou jistotou OCR, která obsahují aspoň písmeno nebo číslici
  const good = (words || []).filter(w =>
    (w.confidence ?? 100) >= minConfidence && /[\p{L}\p{N}]/u.test(w.text || ''));
  const lines = groupLines(good).filter(l => looksLikeText(cleanTitle(l.text)));
  if (!lines.length) return null;

  let best = 0;
  lines.forEach((l, i) => { if (l.height > lines[best].height) best = i; });
  const limit = lines[best].height * 0.8;
  let from = best;
  let to = best;
  while (from > 0 && lines[from - 1].height >= limit) from--;
  while (to < lines.length - 1 && lines[to + 1].height >= limit) to++;

  const title = cleanTitle(lines.slice(from, to + 1).map(l => cleanTitle(l.text)).join(' '));
  if ([...title].filter(c => LETTER.test(c)).length < 3) return null;
  return sentenceCase(title);
}
