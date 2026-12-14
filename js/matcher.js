// Čistá logika bez závislosti na DOM: parsování zadání hry, porovnání
// rozpoznaného textu se vzorem a výpočet obdélníků ke zvýraznění.

const DIACRITICS = /[̀-ͯ]/g;

/** Převede znak na porovnatelný tvar: malá písmena bez diakritiky, jen a–z a 0–9. */
export function normChar(ch) {
  return ch.normalize('NFD').replace(DIACRITICS, '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

/** Normalizace názvu hry: „Jarní Výlet“ → „jarni-vylet“. */
export function normalizeName(s) {
  return s
    .normalize('NFD')
    .replace(DIACRITICS, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Rozloží text hry na slova. Hranaté závorky označují tajenku:
 *   [slovo]       – zvýrazní celé slovo
 *   s[l]ovo       – zvýrazní jen písmeno „l“
 *   [dvě slova]   – závorka může přesahovat přes více slov
 * Každé slovo má `norm` (normalizovaný text) a `marks` (pro každý znak `norm`
 * informaci, zda patří do tajenky).
 */
export function parseGameText(text) {
  const tokens = [];
  let inMark = false;
  let cur = null;
  const flush = () => {
    if (cur && cur.norm.length) tokens.push(cur);
    cur = null;
  };
  for (const ch of text) {
    if (ch === '[') { inMark = true; continue; }
    if (ch === ']') { inMark = false; continue; }
    if (/\s/.test(ch)) { flush(); continue; }
    if (!cur) cur = { raw: '', norm: '', marks: [] };
    cur.raw += ch;
    for (const c of normChar(ch)) {
      cur.norm += c;
      cur.marks.push(inMark);
    }
  }
  flush();
  tokens.forEach((t, i) => {
    t.index = i;
    t.hasMark = t.marks.some(Boolean);
  });
  return tokens;
}

/** Tajenka bez mezer a interpunkce, malými písmeny (diakritika zůstává). */
export function compactSecret(s) {
  return (s || '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
}

/** Co je v textu označené hranatými závorkami, spojené dohromady (malými písmeny). */
export function markedSecret(text) {
  return compactSecret([...(text || '').matchAll(/\[([^\]]*)\]/g)].map(m => m[1]).join(''));
}

/** Text hry bez značek – pro tisk. */
export function plainText(text) {
  return text.replace(/[[\]]/g, '');
}

/**
 * Připraví slova z OCR (formát Tesseract.js: {text, bbox, symbols:[{text,bbox}]}).
 * Každý normalizovaný znak dostane vlastní obdélník. Slova rozdělená spojovníkem
 * na konci řádku se spojí do jednoho („pro-“ + „cházel“).
 */
export function prepareOcrWords(words) {
  const items = [];
  for (const w of words) {
    const text = (w.text || '').trim();
    if (!text) continue;
    const item = { text, norm: '', chars: [], parts: [{ ...w.bbox }] };
    const syms = (w.symbols || []).filter(s => s && s.bbox);
    if (syms.length) {
      for (const s of syms) {
        for (const c of normChar(s.text || '')) {
          item.norm += c;
          item.chars.push({ box: { ...s.bbox }, part: 0 });
        }
      }
    }
    if (!item.norm) {
      // Bez informací o znacích: rozdělit šířku slova rovnoměrně.
      const n = [...text].map(normChar).join('');
      const { x0, y0, x1, y1 } = w.bbox;
      const step = (x1 - x0) / Math.max(n.length, 1);
      [...n].forEach((c, i) => {
        item.norm += c;
        item.chars.push({ box: { x0: x0 + i * step, y0, x1: x0 + (i + 1) * step, y1 }, part: 0 });
      });
    }
    if (!item.norm) continue;
    item.hyphen = /[-‐‑–]$/.test(text);
    items.push(item);
  }

  // Spojení slov rozdělených na konci řádku.
  const merged = [];
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const next = items[i + 1];
    if (it.hyphen && next && next.chars[0].box.y0 > it.chars[0].box.y1 - 2) {
      const offset = it.parts.length;
      merged.push({
        text: it.text + next.text,
        norm: it.norm + next.norm,
        chars: [...it.chars, ...next.chars.map(c => ({ box: c.box, part: c.part + offset }))],
        parts: [...it.parts, ...next.parts],
      });
      i++;
    } else {
      merged.push(it);
    }
  }
  return merged;
}

/** Levenshteinova vzdálenost. */
function levenshtein(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = new Array(n + 1);
  let cur = new Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    cur[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
    }
    [prev, cur] = [cur, prev];
  }
  return prev[n];
}

/** Podobnost dvou slov v rozsahu 0–1, nebo 0 pokud nejsou dost podobná. */
function wordSimilarity(a, b) {
  const max = Math.max(a.length, b.length);
  if (Math.abs(a.length - b.length) > Math.max(2, max * 0.4)) return 0;
  if (max <= 2) return a === b ? 1 : 0;
  const sim = 1 - levenshtein(a, b) / max;
  return sim >= 0.6 ? sim : 0;
}

/**
 * Zarovná posloupnost slov vzoru s posloupností slov z OCR (vážená nejdelší
 * společná podposloupnost). Vrací pole: pro každé slovo vzoru index slova v OCR,
 * nebo -1.
 */
function alignWords(ref, ocr) {
  const n = ref.length, m = ocr.length;
  const W = m + 1;
  const score = new Float32Array((n + 1) * W);
  const move = new Uint8Array((n + 1) * W); // 1 = nahoru, 2 = doleva, 3 = shoda
  for (let i = 1; i <= n; i++) {
    const r = ref[i - 1].norm;
    const weight = Math.min(r.length, 6);
    for (let j = 1; j <= m; j++) {
      let best = score[(i - 1) * W + j];
      let mv = 1;
      const left = score[i * W + j - 1];
      if (left > best) { best = left; mv = 2; }
      const sim = wordSimilarity(r, ocr[j - 1].norm);
      if (sim > 0) {
        const diag = score[(i - 1) * W + j - 1] + sim * weight;
        if (diag > best) { best = diag; mv = 3; }
      }
      score[i * W + j] = best;
      move[i * W + j] = mv;
    }
  }
  const map = new Array(n).fill(-1);
  let i = n, j = m;
  while (i > 0 && j > 0) {
    const mv = move[i * W + j];
    if (mv === 3) { map[i - 1] = j - 1; i--; j--; }
    else if (mv === 1) i--;
    else j--;
  }
  return map;
}

/**
 * Doplní nenalezená slova tajenky podle sousedů: pokud mezi dvěma nalezenými
 * slovy vzoru je stejný počet slov jako mezi odpovídajícími slovy v OCR,
 * přiřadí se slova podle pozice.
 */
function fillGaps(map, ref) {
  const filled = map.slice();
  for (let i = 0; i < ref.length; i++) {
    if (filled[i] !== -1 || !ref[i].hasMark) continue;
    let p = i - 1;
    while (p >= 0 && map[p] === -1) p--;
    let q = i + 1;
    while (q < ref.length && map[q] === -1) q++;
    if (p < 0 || q >= ref.length) continue;
    if (q - p === map[q] - map[p]) filled[i] = map[p] + (i - p);
  }
  return filled;
}

/** Zarovnání znaků dvou slov: pro každý znak `a` index znaku v `b`, nebo -1. */
function alignChars(a, b) {
  const m = a.length, n = b.length;
  const d = [];
  for (let i = 0; i <= m; i++) {
    d.push(new Array(n + 1).fill(0));
    d[i][0] = i;
  }
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
    }
  }
  const map = new Array(m).fill(-1);
  let i = m, j = n;
  while (i > 0 && j > 0) {
    const cost = a[i - 1] === b[j - 1] ? 0 : 1;
    if (d[i][j] === d[i - 1][j - 1] + cost) { map[i - 1] = j - 1; i--; j--; }
    else if (d[i][j] === d[i - 1][j] + 1) i--;
    else j--;
  }
  return map;
}

function union(boxes) {
  return {
    x0: Math.min(...boxes.map(b => b.x0)),
    y0: Math.min(...boxes.map(b => b.y0)),
    x1: Math.max(...boxes.map(b => b.x1)),
    y1: Math.max(...boxes.map(b => b.y1)),
  };
}

/** Obdélníky ke zvýraznění pro jedno slovo vzoru a jemu odpovídající slovo z OCR. */
function highlightRects(refTok, ocrWord) {
  const charMap = alignChars(refTok.norm, ocrWord.norm);
  const ocrLen = ocrWord.norm.length;
  const marked = new Set();
  refTok.marks.forEach((isMarked, i) => {
    if (!isMarked) return;
    let k = charMap[i];
    if (k === -1) k = Math.min(ocrLen - 1, Math.round((i * ocrLen) / refTok.norm.length));
    marked.add(k);
  });
  const wholeWord = refTok.marks.every(Boolean);

  const rects = [];
  // Souvislé úseky označených znaků na stejném řádku → jeden obdélník.
  // (Interpunkce jako „ nebo , do znaků nepatří, takže se nezvýrazní.)
  let run = [];
  const flush = () => {
    if (!run.length) return;
    // Vodorovně podle písmen, svisle podle celého slova (stejná výška pro „a“ i „l“).
    const u = union(run.map(k => ocrWord.chars[k].box));
    const line = ocrWord.parts[ocrWord.chars[run[0]].part];
    rects.push({ x0: u.x0, x1: u.x1, y0: Math.min(u.y0, line.y0), y1: Math.max(u.y1, line.y1) });
    run = [];
  };
  for (let k = 0; k < ocrLen; k++) {
    const inRun = wholeWord || marked.has(k);
    if (inRun && run.length && ocrWord.chars[run[run.length - 1]].part !== ocrWord.chars[k].part) flush();
    if (inRun) run.push(k);
    else flush();
  }
  flush();
  return rects;
}

/**
 * Hlavní funkce: porovná OCR s hrou.
 * @returns {{ok:boolean, coverage:number, highlights:Array<{token:number, rects:Array}>, missing:Array<string>}}
 */
export function matchGame(gameText, ocrWordsRaw, { minCoverage = 0.5 } = {}) {
  const ref = parseGameText(gameText);
  const ocr = prepareOcrWords(ocrWordsRaw);
  const map = alignWords(ref, ocr);

  const totalChars = ref.reduce((s, t) => s + t.norm.length, 0);
  const matchedChars = ref.reduce((s, t, i) => s + (map[i] !== -1 ? t.norm.length : 0), 0);
  const coverage = totalChars ? matchedChars / totalChars : 0;
  const ok = coverage >= minCoverage;

  const highlights = [];
  const missing = [];
  if (ok) {
    const filled = fillGaps(map, ref);
    for (const tok of ref) {
      if (!tok.hasMark) continue;
      const j = filled[tok.index];
      if (j === -1 || !ocr[j]) { missing.push(tok.raw); continue; }
      highlights.push({ token: tok.index, rects: highlightRects(tok, ocr[j]) });
    }
  }
  return { ok, coverage, highlights, missing, ocrText: ocr.map(w => w.text).join(' ') };
}
