// Verze v adrese (?v=…) obchází mezipaměť prohlížeče po nasazení nové verze.
// Při změně kódu zvyšte ve všech importech i v index.html.
import { matchGame } from './matcher.js?v=20261229';
import { loadGame, gameHint, GameNotFoundError } from './game-loader.js?v=20261229';
import { applyTheme, THEMES } from './themes.js?v=20261229';
import { pauseParticles } from './particles.js?v=20261229';
import { recognize, releaseWorker, setOcrProgress, loadImage, drawToCanvas } from './ocr.js?v=20261229';
import { animateHighlights, stopHighlights } from './highlight.js?v=20261229';
import { BOOK, checkSettings } from './game-types.js?v=20261229';
import { loadMinigame } from './minigames/index.js?v=20261229';
import { celebrate, stopCelebration } from './celebration.js?v=20261229';

const params = new URLSearchParams(location.search);
const DEBUG = params.has('debug');

const $ = id => document.getElementById(id);
const screens = ['start', 'capture', 'camera', 'processing', 'result', 'minigame', 'secret'];

let game = null;

function show(name) {
  for (const s of screens) $(`screen-${s}`).hidden = s !== name;
  if (name !== 'secret') stopCelebration();
  // při focení a čtení textu potřebuje telefon výkon – částice zastavit
  pauseParticles(name === 'camera' || name === 'processing');
  window.scrollTo(0, 0);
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

// ---------- Tok hry ----------

function showStartError(text) {
  $('start-error').textContent = text;
  $('start-error').hidden = false;
  applyTheme(null);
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
  applyTheme(g.theme, { image: g.image });
  $('game-title').textContent = g.title || '';
  const hint = gameHint(g);
  $('game-hint-text').textContent = hint;
  $('game-hint').hidden = !hint;
  // Název hry do adresy: po obnovení stránky (nebo když telefon prohlížeč
  // zavře) se předvyplní na úvodní stránce. Celý název, ne slug – hráč ho tak
  // uvidí v políčku hezky, s diakritikou.
  const url = new URL(location.href);
  url.searchParams.set('hra', g.title || g.slug);
  history.replaceState(null, '', url);
  $('start-note').textContent = '';
  if (g.type !== BOOK) return startMinigame();
  show('capture');
  return true;
  // Čtečka textu se záměrně NEnačítá předem: zabírá hodně paměti a telefon by
  // pak při otevření fotoaparátu mohl prohlížeč na pozadí ukončit.
}

// ---------- Minihry (hry bez knihy) ----------

let minigame = null;     // běžící minihra – kvůli úklidu
let minigameRun = 0;     // pozdě načtený modul staré hry se už nespustí

function stopMinigame() {
  minigameRun++;
  try { minigame?.stop(); } catch { /* nevadí */ }
  minigame = null;
  $('minigame').replaceChildren();
  $('minigame').removeAttribute('style');   // minihra si mohla nastavit např. touch-action
}

/** Spustí minihru načtené hry. Hráč ji nemůže prohrát ani nic nehoní čas. */
async function startMinigame() {
  stopMinigame();
  const run = minigameRun;
  const g = game;
  $('minigame-title').textContent = g.title || '';
  $('minigame-hint').textContent = '';
  $('minigame-error').hidden = true;
  show('minigame');
  let mod;
  try {
    mod = await loadMinigame(g.type);
  } catch {
    if (run !== minigameRun) return false;
    $('minigame-error').textContent = 'Hru se nepodařilo načíst. Zkontroluj připojení k internetu a zkus to znovu.';
    $('minigame-error').hidden = false;
    return false;
  }
  if (run !== minigameRun) return false;
  $('minigame-hint').textContent = mod.hint || '';
  const theme = { ...(THEMES[g.theme] || {}), id: THEMES[g.theme] ? g.theme : null };
  // neplatné hodnoty v souboru hry nahradí výchozí, ať minihra vždy jde
  const { settings } = checkSettings(g.type, g.settings || {});
  let done = false;
  minigame = mod.start($('minigame'), settings, theme, () => {
    if (done || run !== minigameRun) return;
    done = true;
    showSecret();
  }, g);
  return true;
}

/** Obrazovka s tajenkou a oslavou. */
function showSecret() {
  $('secret-text').textContent = game.secret || '';
  $('secret-art').appendChild($('theme-art'));   // ilustrace motivu se jen přesune
  show('secret');
  celebrate($('confetti'));
}

/** Vrátí ilustraci motivu na obrazovku focení (kam patří). */
function returnArt() {
  const art = $('theme-art');
  if (art.parentElement.id === 'secret-art') $('screen-capture').prepend(art);
}

$('screen-secret').querySelector('[data-action="play-again"]').addEventListener('click', () => {
  returnArt();
  startMinigame();
});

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
  setOcrProgress(m => {
    if (m.status === 'recognizing text') {
      $('progress-label').textContent = 'Čtu text…';
      $('progress').value = m.progress || 0;
    }
  });

  const photo = $('photo-canvas');
  const marker = $('marker-canvas');
  const msg = $('result-message');

  stopHighlights();
  try {
    marker.width = photo.width;
    marker.height = photo.height;
    marker.getContext('2d').clearRect(0, 0, marker.width, marker.height);

    const { words } = await recognize(photo);
    const result = matchGame(game.text, words, { minCoverage: game.minCoverage });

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
    stopMinigame();
    returnArt();
    applyTheme(null);
    game = null;
    $('game-name').value = '';        // dříve zadaný název smazat
    $('start-error').hidden = true;
    show('start');
  }));

/**
 * Název hry z odkazu (např. z QR kódu): ?hra=Vánoce nebo ?hra=K%C5%AFzl%C3%A1tko.
 * URLSearchParams sám dekóduje %-kódování i „+“ jako mezeru (vadné kódování
 * nahradí znakem �, nespadne). Hodnota jde do políčka jen jako text.
 */
function nameFromUrl() {
  const raw = params.get('hra') || '';
  return raw.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 100);
}

// Odkaz název jen předvyplní – hráč zůstává na úvodní stránce a hru otevře sám.
$('game-name').value = nameFromUrl();
if (cameraWasKilled) {
  $('start-note').textContent =
    'Telefon během focení zavřel prohlížeč a fotka se ztratila. Otevři případ znovu a zkus to ještě jednou, ' +
    'případně stránku nejdřív vyfoť běžným fotoaparátem a pak ji vyber z galerie.';
}
show('start');
