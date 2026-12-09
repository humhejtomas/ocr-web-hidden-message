import { GAMES } from './games.js';
import { matchGame, normalizeName } from './matcher.js';

const MAX_IMAGE_SIDE = 2400;   // větší fotky se zmenší (rychlejší OCR)
const params = new URLSearchParams(location.search);
const DEBUG = params.has('debug');

const $ = id => document.getElementById(id);
const screens = ['start', 'capture', 'processing', 'result'];

let game = null;
let workerPromise = null;
let onProgress = () => {};

// Hry podle normalizovaného názvu.
const gamesByName = new Map(Object.entries(GAMES).map(([k, g]) => [normalizeName(k), g]));

function show(name) {
  for (const s of screens) $(`screen-${s}`).hidden = s !== name;
  window.scrollTo(0, 0);
}

// ---------- OCR ----------

function getWorker() {
  if (!workerPromise) {
    if (!window.Tesseract) {
      return Promise.reject(new Error('Knihovnu pro čtení textu se nepodařilo načíst. Jste online?'));
    }
    workerPromise = Tesseract.createWorker('ces', 1, {
      logger: m => onProgress(m),
    }).catch(err => {
      workerPromise = null;
      throw err;
    });
  }
  return workerPromise;
}

/** Posbírá slova z výsledku Tesseractu (podporuje starší i novější formát). */
function collectWords(data) {
  if (data.words && data.words.length) return data.words;
  const out = [];
  for (const b of data.blocks || [])
    for (const p of b.paragraphs || [])
      for (const l of p.lines || [])
        for (const w of l.words || []) out.push(w);
  return out;
}

// ---------- Obrázek ----------

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Obrázek se nepodařilo načíst.')); };
    img.src = url;
  });
}

function drawToCanvas(img, canvas) {
  const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
  canvas.width = Math.round(img.naturalWidth * scale);
  canvas.height = Math.round(img.naturalHeight * scale);
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
}

// ---------- Zvýrazňovač ----------

function markerPath(ctx, r, progress) {
  const h = r.y1 - r.y0;
  const padX = h * 0.15;
  const padY = h * 0.08;
  const x0 = r.x0 - padX;
  const x1 = x0 + (r.x1 - r.x0 + 2 * padX) * progress;
  const y0 = r.y0 - padY;
  const y1 = r.y1 + padY;
  const skew = h * 0.12;  // šikmé konce jako u fixy
  ctx.beginPath();
  ctx.moveTo(x0 + skew, y0);
  ctx.lineTo(x1, y0 + 1);
  ctx.lineTo(x1 - skew, y1);
  ctx.lineTo(x0, y1 - 1);
  ctx.closePath();
}

function animateHighlights(canvas, rects) {
  const ctx = canvas.getContext('2d');
  const DURATION = 350;
  ctx.fillStyle = 'rgba(255, 230, 0, 0.75)';
  let i = 0;
  let start = null;
  const done = [];

  const frame = t => {
    if (i >= rects.length) return;
    if (start === null) start = t;
    const p = Math.min(1, (t - start) / DURATION);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const r of done) { markerPath(ctx, r, 1); ctx.fill(); }
    markerPath(ctx, rects[i], p);
    ctx.fill();
    if (p >= 1) { done.push(rects[i]); i++; start = null; }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// ---------- Tok hry ----------

function selectGame(name) {
  const g = gamesByName.get(normalizeName(name));
  if (!g) {
    $('start-error').textContent = 'Hru s tímto názvem neznám. Zkontrolujte, jak je napsaný.';
    $('start-error').hidden = false;
    show('start');
    return;
  }
  game = g;
  $('start-error').hidden = true;
  $('game-title').textContent = g.title;
  const url = new URL(location.href);
  url.searchParams.set('hra', normalizeName(name));
  history.replaceState(null, '', url);
  show('capture');

  // Jazyková data (~ několik MB) se stahují už teď, zatímco hráč fotí.
  $('lang-status').textContent = 'Připravuji čtečku textu…';
  onProgress = m => {
    if (m.status && m.status.includes('loading')) $('lang-status').textContent = 'Připravuji čtečku textu…';
  };
  getWorker()
    .then(() => { $('lang-status').textContent = ''; })
    .catch(err => { $('lang-status').textContent = err.message; });
}

async function handlePhoto(file) {
  if (!file) return;
  show('processing');
  $('progress').value = 0;
  $('progress-label').textContent = 'Připravuji čtečku textu…';
  onProgress = m => {
    if (m.status === 'recognizing text') {
      $('progress-label').textContent = 'Čtu text…';
      $('progress').value = m.progress || 0;
    }
  };

  const photo = $('photo-canvas');
  const marker = $('marker-canvas');
  const msg = $('result-message');

  try {
    const img = await loadImage(file);
    drawToCanvas(img, photo);
    marker.width = photo.width;
    marker.height = photo.height;
    marker.getContext('2d').clearRect(0, 0, marker.width, marker.height);

    const worker = await getWorker();
    const { data } = await worker.recognize(photo, {}, { blocks: true });
    const result = matchGame(game.text, collectWords(data), { minCoverage: game.minCoverage });

    show('result');
    if (!result.ok) {
      msg.className = 'message fail';
      msg.textContent = 'Tohle nevypadá jako ta správná stránka. Zkuste ji vyfotit znovu – celou, rovně, ostře a s dobrým světlem.';
    } else {
      msg.className = 'message ok';
      msg.textContent = result.missing.length
        ? 'Stránka sedí! Část tajenky se ale nepodařilo najít – zkuste fotku zopakovat.'
        : (game.solved || 'Stránka sedí! Tajenka je zvýrazněná.');
      animateHighlights(marker, result.highlights.flatMap(h => h.rects));
    }

    if (DEBUG) {
      $('debug').hidden = false;
      $('debug-text').textContent =
        `Shoda: ${(result.coverage * 100).toFixed(0)} %\n` +
        `Nenalezeno: ${result.missing.join(', ') || '–'}\n\n${result.ocrText}`;
    }
  } catch (err) {
    console.error(err);
    show('result');
    msg.className = 'message fail';
    msg.textContent = `Něco se pokazilo: ${err.message || err}`;
  }
}

// ---------- Události ----------

$('game-form').addEventListener('submit', e => {
  e.preventDefault();
  selectGame($('game-name').value);
});

for (const id of ['photo-camera', 'photo-gallery', 'photo-retry']) {
  $(id).addEventListener('change', e => {
    const file = e.target.files[0];
    e.target.value = '';   // aby šla stejná fotka vybrat znovu
    handlePhoto(file);
  });
}

document.querySelectorAll('[data-action="change-game"]').forEach(b =>
  b.addEventListener('click', () => {
    const url = new URL(location.href);
    url.searchParams.delete('hra');
    history.replaceState(null, '', url);
    show('start');
  }));

// Přímý odkaz na hru, např. z QR kódu: ?hra=jarni-vylet
if (params.get('hra')) {
  $('game-name').value = params.get('hra');
  selectGame(params.get('hra'));
} else {
  show('start');
}
