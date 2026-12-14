// Verze v adrese (?v=…) obchází mezipaměť prohlížeče po nasazení nové verze.
// Při změně kódu zvyšte ve všech importech i v index.html.
import { matchGame } from './matcher.js?v=20261214';
import { loadGame, gameHint, GameNotFoundError } from './game-loader.js?v=20261214';

const MAX_IMAGE_SIDE = 2400;   // větší fotky se zmenší (rychlejší OCR)
const params = new URLSearchParams(location.search);
const DEBUG = params.has('debug');

const $ = id => document.getElementById(id);
const screens = ['start', 'capture', 'camera', 'processing', 'result'];

let game = null;
let workerPromise = null;
let onProgress = () => {};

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

/** Nakreslí obrázek nebo snímek z videa do plátna, příliš velký zmenší. */
function drawToCanvas(source, width, height, canvas) {
  const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(width, height));
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height);
}

// ---------- Fotoaparát ve stránce ----------

let stream = null;

const cameraSupported = () => !!(window.isSecureContext && navigator.mediaDevices?.getUserMedia);

/** Otevře fotoaparát. Volá se přímo z kliknutí (kvůli záložnímu <input>). */
function openCamera() {
  releaseWorker();
  if (!cameraSupported()) {
    // Bez HTTPS nebo ve starém prohlížeči: systémová aplikace fotoaparátu.
    $('photo-camera').click();
    return;
  }
  $('camera-error').hidden = true;
  $('shutter').disabled = true;
  show('camera');
  startStream();
}

async function startStream() {
  stopStream();
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: { ideal: 'environment' },
        // Co nejvyšší rozlišení – malé písmo potřebuje hodně pixelů.
        width: { ideal: 3840 },
        height: { ideal: 2160 },
      },
    });
    if ($('screen-camera').hidden) { stopStream(); return; }   // mezitím zavřeno
    const video = $('camera-video');
    video.srcObject = stream;
    await video.play();
    $('shutter').disabled = false;
    setupTrackFeatures(stream.getVideoTracks()[0]);
  } catch (err) {
    console.error(err);
    stopStream();
    showCameraError(err);
  }
}

function setupTrackFeatures(track) {
  const caps = track.getCapabilities ? track.getCapabilities() : {};
  if (caps.focusMode && caps.focusMode.includes('continuous')) {
    track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {});
  }
  const torch = $('torch');
  torch.hidden = !caps.torch;
  torch.classList.remove('on');
}

function stopStream() {
  if (stream) stream.getTracks().forEach(t => t.stop());
  stream = null;
  $('camera-video').srcObject = null;
}

function showCameraError(err) {
  const name = err && err.name;
  $('camera-error-text').textContent =
    name === 'NotAllowedError' ? 'Přístup k fotoaparátu není povolený. Povolte ho v nastavení prohlížeče (ikona vedle adresy stránky), nebo použijte fotoaparát telefonu.'
    : name === 'NotFoundError' ? 'Nenašel jsem žádný fotoaparát.'
    : name === 'NotReadableError' ? 'Fotoaparát právě používá jiná aplikace. Zavřete ji a zkuste to znovu.'
    : 'Fotoaparát se nepodařilo spustit.';
  $('camera-error').hidden = false;
}

function closeCamera() {
  stopStream();
  show(game ? 'capture' : 'start');
}

function takePicture() {
  const video = $('camera-video');
  if (!stream || !video.videoWidth) return;
  drawToCanvas(video, video.videoWidth, video.videoHeight, $('photo-canvas'));
  stopStream();
  processPhoto();
}

async function toggleTorch() {
  const track = stream && stream.getVideoTracks()[0];
  if (!track) return;
  const on = !$('torch').classList.contains('on');
  try {
    await track.applyConstraints({ advanced: [{ torch: on }] });
    $('torch').classList.toggle('on', on);
  } catch { /* světlo nejde zapnout */ }
}

// Při přepnutí do jiné aplikace kameru uvolnit, po návratu znovu spustit.
document.addEventListener('visibilitychange', () => {
  if ($('screen-camera').hidden) return;
  if (document.hidden) stopStream();
  else if ($('camera-error').hidden) startStream();
});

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

let animationRun = 0;

function animateHighlights(canvas, rects) {
  const run = ++animationRun;   // novější fotka ukončí starou animaci
  const ctx = canvas.getContext('2d');
  const DURATION = 350;
  ctx.fillStyle = 'rgba(255, 230, 0, 0.75)';
  let i = 0;
  let start = null;
  const done = [];

  const frame = t => {
    if (i >= rects.length || run !== animationRun) return;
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

/** Přepne vizuální motiv (viz body[data-theme] v css/style.css). */
function setTheme(theme) {
  if (theme) document.body.dataset.theme = theme;
  else delete document.body.dataset.theme;
  // barva lišty prohlížeče na mobilu
  const barCol = { vanoce: '#14263d', vtipy: '#ffd43b', zviratka: '#bfe3f7' };
  document.querySelector('meta[name="theme-color"]').content = barCol[theme] || '#1a1816';
}

function showStartError(text) {
  $('start-error').textContent = text;
  $('start-error').hidden = false;
  setTheme(null);
  show('start');
}

/** Načte hru podle názvu a otevře obrazovku s focením. Vrací true, když se povedlo. */
async function selectGame(name) {
  const submit = $('game-form').querySelector('button[type="submit"]');
  const label = submit.textContent;
  submit.disabled = true;
  submit.textContent = 'Otevírám spis…';
  $('start-error').hidden = true;

  let g;
  try {
    g = await loadGame(name);
  } catch (err) {
    showStartError(err instanceof GameNotFoundError
      ? 'Takový případ v archivu nemáme. Zkontroluj krycí název a zkus to znovu.'
      : err.message);
    return false;
  } finally {
    submit.disabled = false;
    submit.textContent = label;
  }

  game = g;
  setTheme(g.theme);
  $('game-title').textContent = g.title || '';
  const hint = gameHint(g);
  $('game-hint-text').textContent = hint;
  $('game-hint').hidden = !hint;
  const url = new URL(location.href);
  url.searchParams.set('hra', g.slug);
  history.replaceState(null, '', url);
  show('capture');
  return true;
  // Čtečka textu se záměrně NEnačítá předem: zabírá hodně paměti a telefon by
  // pak při otevření fotoaparátu mohl prohlížeč na pozadí ukončit.
}

/** Uvolní čtečku textu z paměti (před dalším focením). */
async function releaseWorker() {
  const p = workerPromise;
  workerPromise = null;
  if (p) {
    try { await (await p).terminate(); } catch { /* nevadí */ }
  }
}

/** Fotka ze souboru (galerie nebo systémový fotoaparát). */
async function handlePhoto(file) {
  if (!file) return;
  try {
    const img = await loadImage(file);
    drawToCanvas(img, img.naturalWidth, img.naturalHeight, $('photo-canvas'));
  } catch (err) {
    show('result');
    $('result-message').className = 'message fail';
    $('result-message').textContent = err.message;
    return;
  }
  processPhoto();
}

/** Přečte text z fotky v plátně #photo-canvas a zvýrazní tajenku. */
async function processPhoto() {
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

  animationRun++;
  try {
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
  } finally {
    releaseWorker();
  }
}

// ---------- Události ----------

$('game-form').addEventListener('submit', e => {
  e.preventDefault();
  selectGame($('game-name').value);
});

// Příznak „právě se fotí“ přežije restart stránky (sessionStorage patří kartě).
// Když ho najdeme při načtení, telefon během focení prohlížeč ukončil.
const CAMERA_FLAG = 'tajenka-camera-open';
const cameraWasKilled = sessionStorage.getItem(CAMERA_FLAG) === '1';
sessionStorage.removeItem(CAMERA_FLAG);

document.querySelectorAll('[data-action="open-camera"]').forEach(b => b.addEventListener('click', openCamera));
document.querySelector('[data-action="close-camera"]').addEventListener('click', closeCamera);
$('shutter').addEventListener('click', takePicture);
$('torch').addEventListener('click', toggleTorch);

for (const id of ['photo-camera', 'photo-gallery', 'photo-fallback']) {
  const input = $(id);
  if (input.hasAttribute('capture')) {
    input.addEventListener('click', () => {
      sessionStorage.setItem(CAMERA_FLAG, '1');
      releaseWorker();
    });
  }
  input.addEventListener('change', e => {
    sessionStorage.removeItem(CAMERA_FLAG);
    const file = e.target.files[0];
    e.target.value = '';   // aby šla stejná fotka vybrat znovu
    handlePhoto(file);
  });
  input.addEventListener('cancel', () => sessionStorage.removeItem(CAMERA_FLAG));
}

document.querySelectorAll('[data-action="change-game"]').forEach(b =>
  b.addEventListener('click', () => {
    const url = new URL(location.href);
    url.searchParams.delete('hra');
    history.replaceState(null, '', url);
    setTheme(null);
    game = null;
    $('game-name').value = '';        // dříve zadaný název smazat
    $('start-error').hidden = true;
    show('start');
  }));

// Přímý odkaz na hru, např. z QR kódu: ?hra=vanoce
if (params.get('hra')) {
  $('game-name').value = params.get('hra');
  show('start');   // dokud se hra načítá
  selectGame(params.get('hra')).then(ok => {
    if (ok && cameraWasKilled) {
      $('lang-status').textContent =
        'Telefon během focení zavřel prohlížeč a fotka se ztratila. Zkuste to znovu, ' +
        'případně stránku nejdřív vyfoťte běžným fotoaparátem a pak ji vyberte z galerie.';
    }
  });
} else {
  show('start');
}
