// Admin stránka: vytvoření a úprava her, uložení na GitHub.

import { matchGame, compactSecret, normalizeName } from './matcher.js?v=20261229';
import { loadGame, gameSlug, GameNotFoundError } from './game-loader.js?v=20261229';
import { GAME_TYPES, BOOK, defaultSettings, checkSettings } from './game-types.js?v=20261229';
import { THEMES } from './themes.js?v=20261229';
import { recognize, releaseWorker, setOcrProgress, loadImage, drawToCanvas } from './ocr.js?v=20261229';
import { animateHighlights, stopHighlights } from './highlight.js?v=20261229';
import {
  parseMarked, buildMarked, marksToSecret, remapMarks, placeSecret, cleanOcrText, isMarkable,
} from './secret.js?v=20261229';
import {
  getToken, setToken, clearToken, checkAccess, getFileSha, getFileText, putFile, textToBase64, bytesToBase64,
  listDir, deleteFile,
} from './github.js?v=20261229';
import { detectPageNumber, detectCoverTitle } from './ocr-detect.js?v=20261229';
import { REPO, SITE_URL } from './config.js?v=20261229';

const $ = id => document.getElementById(id);
const IMAGE_MAX_SIDE = 1000;     // vlastní obrázek ke hře se zmenší
const IMAGE_QUALITY = 0.85;

// ---------- Stav ----------

const state = {
  plain: '',            // text stránky bez značek
  marks: new Set(),     // indexy označených znaků v plain
  ocrWords: null,       // slova z OCR poslední fotky (pro zkoušku)
  loadedSlug: null,     // když upravujeme existující hru
  extra: {},            // pole hry, která admin neupravuje (např. minCoverage)
  image: null,          // cesta k už uloženému obrázku (games/…)
  newImage: null,       // { base64, url } nově vybraný obrázek
  dirty: false,         // neuložené změny
};

// Jakákoli úprava formuláře = neuložené změny (kromě tokenu a pole pro načtení).
document.addEventListener('input', e => {
  if (!['token-input', 'load-name'].includes(e.target.id)) state.dirty = true;
});

function setStatus(id, text, kind = '') {
  const el = $(id);
  el.className = `status ${kind}`.trim();
  el.textContent = text;
}

// ---------- 1. Token ----------

async function refreshToken() {
  const has = !!getToken();
  $('token-form').hidden = has;
  $('token-clear').hidden = !has;
  if (!has) {
    setStatus('token-status', 'Token zatím není vložený – bez něj nejde hru uložit.', 'warn');
    refreshGames();
    return;
  }
  setStatus('token-status', 'Ověřuji token…');
  try {
    await checkAccess();
    setStatus('token-status', `✓ Token je uložený v tomto prohlížeči a má přístup k repozitáři ${REPO.owner}/${REPO.name}.`, 'ok');
    refreshGames();
  } catch (err) {
    setStatus('token-status', err.message, 'error');
    $('token-form').hidden = false;
  }
}

$('token-save').addEventListener('click', () => {
  const t = $('token-input').value.trim();
  if (!t) return;
  setToken(t);
  $('token-input').value = '';
  refreshToken();
});

$('token-clear').addEventListener('click', () => {
  if (!confirm('Smazat token z tohoto prohlížeče?')) return;
  clearToken();
  refreshToken();
});

// ---------- 2. Načtení existující hry ----------

async function loadExisting(name) {
  setStatus('load-status', 'Načítám…');
  try {
    // S tokenem přímo z repozitáře (nejnovější verze), jinak z webu.
    let g;
    if (getToken()) {
      const slug = gameSlug(name);
      const json = slug ? await getFileText(`games/${slug}.json`) : null;
      if (json === null) throw new GameNotFoundError();
      g = { ...JSON.parse(json), slug };
    } else {
      g = await loadGame(name, { check: false });   // i chybnou hru jde načíst a opravit
    }
    const { plain, marks } = parseMarked(g.text || '');
    state.plain = plain;
    state.marks = marks;
    state.loadedSlug = g.slug;
    state.image = g.image || null;
    state.newImage = null;
    const { title, type, book, page, secret, theme, image, solved, text, slug, settings, ...rest } = g;
    state.extra = rest;

    // typ: známý se nastaví, chybějící nebo neznámý musí admin vybrat sám
    setType(GAME_TYPES[type] ? type : '', settings);
    $('text').value = plain;
    $('title').value = title || '';
    $('book').value = book || '';
    $('page').value = page || '';
    $('secret').value = secret || '';
    $('solved').value = solved || '';
    // jen motiv, který zvolený typ hry nabízí
    $('theme').value = [...$('theme').options].some(o => o.value === theme) ? theme : $('theme').options[0]?.value ?? '';
    renderImagePreview();
    renderThemePreview();
    updateSlug();
    renderPreview();
    state.dirty = false;
    const typeWarn = !type ? ' Hra nemá vyplněný typ – vyberte ho v části Typ hry a hru uložte.'
      : !GAME_TYPES[type] ? ` Typ „${type}“ neznáme – vyberte správný typ a hru uložte.` : '';
    setStatus('load-status',
      `✓ Načtena hra „${title}“ (games/${g.slug}.json). Po úpravách ji uložte tlačítkem dole.${typeWarn}`,
      typeWarn ? 'warn' : 'ok');
  } catch (err) {
    setStatus('load-status', err instanceof GameNotFoundError ? 'Hra s tímto názvem neexistuje.' : err.message, 'error');
  }
}

// ---------- 2. Výpis a mazání her ----------

const IMAGE_PATH = /^games\/[a-z0-9-]+\.(jpe?g|png|webp)$/i;
let gamesRun = 0;   // číslo posledního načítání – starší výsledky se zahodí

/** Načte z repozitáře všechny hry (games/*.json) a vypíše je. */
async function refreshGames() {
  const run = ++gamesRun;
  const list = $('games-list');
  if (!getToken()) {
    list.allGames = [];
    list.replaceChildren();
    $('games-pager').hidden = true;
    setStatus('games-status', 'Seznam her se zobrazí po vložení tokenu (část Přístup na GitHub).', 'warn');
    return;
  }
  setStatus('games-status', 'Načítám seznam her…');
  $('games-refresh').disabled = true;
  try {
    const files = (await listDir('games')).filter(f => f.type === 'file' && /\.json$/i.test(f.name));
    const games = await Promise.all(files.map(async f => {
      const slug = f.name.replace(/\.json$/i, '');
      try {
        const g = JSON.parse(await getFileText(f.path));
        return {
          slug, path: f.path, title: g.title || slug, type: g.type || '', theme: g.theme || '',
          book: g.book || '', page: g.page || '', image: g.image || null,
        };
      } catch {
        return { slug, path: f.path, title: slug, broken: true };
      }
    }));
    if (run !== gamesRun) return;
    games.sort((a, b) => a.title.localeCompare(b.title, 'cs'));
    list.allGames = games;
    renderGames();
  } catch (err) {
    if (run !== gamesRun) return;
    list.allGames = [];
    list.replaceChildren();
    $('games-pager').hidden = true;
    setStatus('games-status', `Seznam her se nepodařilo načíst: ${err.message}`, 'error');
  } finally {
    if (run === gamesRun) $('games-refresh').disabled = false;
  }
}

// ---------- Hledání, filtr a stránkování výpisu ----------

const GAMES_PER_PAGE = 10;
let gamesPage = 1;

function fillTypeFilter() {
  const sel = $('games-type');
  sel.replaceChildren(new Option('Všechny typy', ''));
  for (const [id, t] of Object.entries(GAME_TYPES)) sel.add(new Option(t.name, id));
  sel.add(new Option('⚠ chybné (bez typu, neznámý typ, poškozený soubor)', '?'));
}

/** Hry, které odpovídají hledání (bez ohledu na diakritiku a velikost písmen) a filtru typu. */
function filteredGames() {
  const q = normalizeName($('games-search').value);
  const type = $('games-type').value;
  return ($('games-list').allGames || []).filter(g => {
    if (q && !normalizeName(g.title).includes(q) && !g.slug.includes(q)) return false;
    if (type === '?') return g.broken || !GAME_TYPES[g.type];   // chybné hry: k opravě nebo smazání
    return !type || g.type === type;
  });
}

/** Vykreslí jednu stránku výpisu; stránkování jen když je her víc než na jednu stránku. */
function renderGames() {
  const all = $('games-list').allGames || [];
  const shown = filteredGames();
  const pages = Math.max(1, Math.ceil(shown.length / GAMES_PER_PAGE));
  gamesPage = Math.min(Math.max(1, gamesPage), pages);
  const from = (gamesPage - 1) * GAMES_PER_PAGE;
  $('games-list').replaceChildren(...shown.slice(from, from + GAMES_PER_PAGE).map(g => gameItem(g, all)));

  $('games-pager').hidden = pages <= 1;
  $('games-page').textContent = `Strana ${gamesPage} z ${pages}`;
  $('games-prev').disabled = gamesPage <= 1;
  $('games-next').disabled = gamesPage >= pages;

  const filtering = $('games-search').value.trim() || $('games-type').value;
  if (!all.length) setStatus('games-status', 'V repozitáři zatím není žádná hra.');
  else if (!filtering) setStatus('games-status', `Her v repozitáři: ${all.length}`);
  else if (!shown.length) setStatus('games-status', `Žádná hra neodpovídá hledání (her celkem: ${all.length}).`, 'warn');
  else setStatus('games-status', `Nalezeno ${shown.length} z ${all.length} her`);
}

$('games-search').addEventListener('input', () => { gamesPage = 1; renderGames(); });
$('games-type').addEventListener('change', () => { gamesPage = 1; renderGames(); });
$('games-prev').addEventListener('click', () => { gamesPage--; renderGames(); });
$('games-next').addEventListener('click', () => { gamesPage++; renderGames(); });

function gameItem(g, all) {
  const li = document.createElement('li');
  const info = document.createElement('div');
  info.className = 'info';
  const name = document.createElement('b');
  name.textContent = g.title;
  // typ a motiv; u knihy navíc kniha a strana
  const detail = document.createElement('span');
  const type = GAME_TYPES[g.type];
  if (g.broken) {
    detail.textContent = `${g.path} – soubor se nepodařilo přečíst`;
  } else {
    const typeEl = document.createElement('span');
    typeEl.textContent = type ? type.name.replace(/ \(.*\)$/, '') : (g.type ? `⚠ neznámý typ „${g.type}“` : '⚠ bez typu');
    if (!type) typeEl.className = 'warn-type';
    const book = g.type === BOOK ? ` (${g.book || 'bez názvu knihy'}, str. ${g.page || '?'})` : '';
    const theme = THEMES[g.theme] ? THEMES[g.theme].name : (g.theme ? `neznámý „${g.theme}“` : 'Detektivní');
    detail.append(typeEl, `${book} · motiv ${theme} · ${g.path}`);
  }
  info.append(name, detail);

  const actions = document.createElement('div');
  actions.className = 'actions';
  const edit = document.createElement('button');
  edit.type = 'button';
  edit.textContent = 'Upravit';
  edit.disabled = !!g.broken;
  edit.addEventListener('click', () => {
    if (state.dirty && !confirm('Formulář obsahuje neuložené změny. Opravdu načíst jinou hru?')) return;
    $('load-name').value = g.slug;
    loadExisting(g.slug);
  });
  const qr = document.createElement('button');
  qr.type = 'button';
  qr.textContent = 'QR kód';
  qr.disabled = !!g.broken;
  let qrBox = null;
  qr.addEventListener('click', () => {
    if (qrBox) { qrBox.remove(); qrBox = null; return; }   // druhé kliknutí panel zavře
    try {
      qrBox = qrPanel(g);
      li.appendChild(qrBox);
    } catch (err) {
      console.error(err);
      setStatus('games-status', `QR kód se nepodařilo vytvořit: ${err.message}`, 'error');
    }
  });
  const del = document.createElement('button');
  del.type = 'button';
  del.className = 'danger';
  del.textContent = 'Smazat';
  del.addEventListener('click', () => deleteGame(g, all, [edit, del]));
  actions.append(edit, qr, del);

  li.append(info, actions);
  return li;
}

/** Odkaz na hru. Celý název (s diakritikou), aby se hráči v políčku ukázal hezky. */
function gameLink(title) {
  return `${SITE_URL}?hra=${encodeURIComponent(title)}`;
}

/** Plátno s QR kódem odkazu a názvem hry pod ním (pro tisk). */
function qrCanvas(text, caption) {
  const qr = window.qrcode(0, 'M');   // 0 = velikost podle délky odkazu, M = střední oprava chyb
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  const cell = 10;
  const quiet = 4;                     // bílý okraj, bez něj se kód hůř načítá
  const size = (n + quiet * 2) * cell;
  const captionH = 70;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size + captionH;
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#000';
  for (let r = 0; r < n; r++)
    for (let col = 0; col < n; col++)
      if (qr.isDark(r, col)) g.fillRect((col + quiet) * cell, (r + quiet) * cell, cell, cell);
  // název hry pod kódem, zmenšený, aby se vešel
  let font = 34;
  do { g.font = `bold ${font}px system-ui, "Segoe UI", sans-serif`; font -= 2; }
  while (g.measureText(caption).width > size - 40 && font > 12);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(caption, size / 2, size + captionH / 2 - 14);
  return c;
}

function qrPanel(g) {
  if (typeof window.qrcode !== 'function') throw new Error('knihovna pro QR kódy se nenačetla');
  const link = gameLink(g.title);
  const canvas = qrCanvas(link, g.title);
  const box = document.createElement('div');
  box.className = 'qr-panel';
  const img = document.createElement('img');
  img.src = canvas.toDataURL('image/png');
  img.alt = `QR kód hry ${g.title}`;
  const url = linkTo(link, link);
  const dl = document.createElement('a');
  dl.className = 'button';
  dl.href = img.src;
  dl.download = `qr-${g.slug}.png`;
  dl.textContent = '⬇ Stáhnout QR kód';
  const note = document.createElement('p');
  note.className = 'note';
  note.textContent = 'Po načtení kódu se hráči předvyplní název hry, otevře si ji sám.';
  box.append(img, url, dl, note);
  return box;
}

async function deleteGame(g, all, buttons) {
  if (!confirm(`Opravdu smazat hru „${g.title}“?\n\nSoubor ${g.path} se smaže z GitHubu. Vrátit ho půjde jen z historie repozitáře.`)) return;
  buttons.forEach(b => { b.disabled = true; });
  setStatus('games-status', `Mažu hru „${g.title}“…`);
  try {
    await deleteFile(g.path, `Smazání hry: ${g.title}`);
    // vlastní obrázek hry smazat taky, pokud ho nepoužívá jiná hra
    let imageNote = '';
    if (g.image && IMAGE_PATH.test(g.image) && !all.some(o => o !== g && o.image === g.image)) {
      try {
        if (await deleteFile(g.image, `Smazání obrázku ke hře: ${g.title}`)) imageNote = ` i její obrázek ${g.image}`;
      } catch (err) {
        imageNote = `, ale obrázek ${g.image} se smazat nepodařilo (${err.message})`;
      }
    }
    if (state.loadedSlug === g.slug) {
      state.loadedSlug = null;   // formulář zůstává; uložením by vznikla hra znovu
      setStatus('load-status', 'Načtená hra byla smazána. Formulář zůstal vyplněný – uložením by se vytvořila znovu.', 'warn');
    }
    await refreshGames();
    setStatus('games-status', `✓ Hra „${g.title}“ je smazaná${imageNote}. Z webu zmizí za několik minut.`, 'ok');
  } catch (err) {
    console.error(err);
    buttons.forEach(b => { b.disabled = false; });
    setStatus('games-status', `Hru „${g.title}“ se nepodařilo smazat: ${err.message}`, 'error');
  }
}

$('games-refresh').addEventListener('click', refreshGames);

$('load-btn').addEventListener('click', () => {
  if ($('load-name').value.trim()) loadExisting($('load-name').value);
});
$('load-name').addEventListener('keydown', e => {
  if (e.key === 'Enter') $('load-btn').click();
});

// ---------- 3. Fotka a čtení textu ----------

// Fotka stránky i obálky používají stejnou čtečku textu – nesmí běžet dvě čtení najednou.
let ocrBusy = false;
const OCR_BUTTONS = ['photo-camera', 'photo-file', 'cover-photo'];
function setOcrBusy(busy) {
  ocrBusy = busy;
  for (const id of OCR_BUTTONS) {
    $(id).disabled = busy;
    $(id).closest('label').classList.toggle('busy', busy);
  }
}

/** Předvyplní číslo stránky nalezené na fotce. Vrací poznámku pro hlášku. */
function fillPageNumber(text, words) {
  const n = detectPageNumber({ text, words });
  if (!n) return ' Číslo stránky jsem na fotce nenašel – vyplňte ho v Údajích hry.';
  const current = $('page').value.trim();
  if (!current) {
    $('page').value = n;
    state.dirty = true;
    return ` Číslo stránky ${n} jsem předvyplnil v Údajích hry – zkontrolujte ho.`;
  }
  if (Number(current) !== n) return ` Na fotce je nejspíš strana ${n}, v Údajích hry je vyplněno ${current} – zkontrolujte to.`;
  return '';
}

async function handlePhoto(file) {
  if (!file || ocrBusy) return;
  setOcrBusy(true);
  const photo = $('photo-canvas');
  $('ocr-progress').hidden = false;
  $('ocr-progress').value = 0;
  setStatus('ocr-status', 'Připravuji čtečku textu… (poprvé se stahují česká data, chvíli to trvá)');
  setOcrProgress(m => {
    if (m.status === 'recognizing text') {
      setStatus('ocr-status', 'Čtu text…');
      $('ocr-progress').value = m.progress || 0;
    }
  });
  try {
    const img = await loadImage(file);
    drawToCanvas(img, img.naturalWidth, img.naturalHeight, photo);
    $('try-wrap').hidden = true;
    const { words, text } = await recognize(photo);
    state.ocrWords = words;
    $('try-btn').disabled = false;

    const cleaned = cleanOcrText(text);
    if (!cleaned) {
      setStatus('ocr-status', 'Na fotce se nepodařilo přečíst žádný text. Zkuste ostřejší fotku.', 'error');
      return;
    }
    if (!state.plain.trim() || confirm('Nahradit text stránky textem přečteným z fotky?\n\n(Zrušit = ponechat současný text, fotka se použije jen pro Zkoušku na fotce.)')) {
      setPlain(cleaned, { keepMarks: false });
      setStatus('ocr-status', `✓ Text přečten (${words.length} slov). Zkontrolujte ho a opravte chyby.` + fillPageNumber(text, words), 'ok');
    } else {
      setStatus('ocr-status', '✓ Fotka přečtena, text stránky jsem ponechal beze změny.' + fillPageNumber(text, words), 'ok');
    }
  } catch (err) {
    console.error(err);
    setStatus('ocr-status', `Čtení se nepovedlo: ${err.message || err}`, 'error');
  } finally {
    $('ocr-progress').hidden = true;
    releaseWorker();
    setOcrBusy(false);
  }
}

/**
 * Fotka obálky nebo titulní strany → název knihy (nejvýraznější text).
 * Fotka se nikam neukládá: plátno existuje jen během čtení.
 */
async function handleCover(file) {
  if (!file || ocrBusy) return;
  setOcrBusy(true);
  setStatus('cover-status', 'Připravuji čtečku textu…');
  setOcrProgress(m => {
    if (m.status === 'recognizing text') setStatus('cover-status', `Čtu obálku… ${Math.round((m.progress || 0) * 100)} %`);
  });
  try {
    const img = await loadImage(file);
    const canvas = document.createElement('canvas');
    drawToCanvas(img, img.naturalWidth, img.naturalHeight, canvas);
    const { words } = await recognize(canvas);
    canvas.width = canvas.height = 0;   // uvolnit paměť, fotka se nikde neuchovává
    const title = detectCoverTitle(words);
    if (!title) {
      setStatus('cover-status', 'Název knihy se z fotky nepodařilo přečíst. Vyplňte ho ručně, nebo zkuste ostřejší fotku zepředu.', 'warn');
      return;
    }
    $('book').value = title;
    state.dirty = true;
    setStatus('cover-status', `✓ Předvyplnil jsem „${title}“. Zkontrolujte ho – u ozdobných písem se čtečka často splete.`, 'ok');
  } catch (err) {
    console.error(err);
    setStatus('cover-status', `Čtení obálky se nepovedlo: ${err.message || err}`, 'error');
  } finally {
    releaseWorker();
    setOcrBusy(false);
  }
}

$('cover-photo').addEventListener('change', e => {
  const f = e.target.files[0];
  e.target.value = '';
  handleCover(f);
});

for (const id of ['photo-camera', 'photo-file']) {
  $(id).addEventListener('change', e => {
    const f = e.target.files[0];
    e.target.value = '';
    handlePhoto(f);
  });
}

/** Nastaví text stránky (bez značek) a podle možností zachová označení. */
function setPlain(text, { keepMarks = true } = {}) {
  const clean = text.replace(/[[\]]/g, '');   // závorky jsou vyhrazené pro tajenku
  state.marks = keepMarks ? remapMarks(state.plain, clean, state.marks) : new Set();
  state.plain = clean;
  if ($('text').value !== clean) $('text').value = clean;
  renderPreview();
}

let textTimer = 0;
$('text').addEventListener('input', () => {
  clearTimeout(textTimer);
  textTimer = setTimeout(flushText, 250);
});

/** Promítne rozepsaný text z pole do stavu (před rozmístěním, zkouškou a uložením). */
function flushText() {
  clearTimeout(textTimer);
  if ($('text').value !== state.plain) setPlain($('text').value);
}

// ---------- 4. Údaje hry ----------

function updateSlug() {
  const slug = gameSlug($('title').value);
  $('slug-preview').textContent = slug ? `games/${slug}.json` : 'games/….json';
}
$('title').addEventListener('input', updateSlug);

// ---------- Typ hry ----------

const currentType = () => $('type').value;
const isBook = () => currentType() === BOOK;

function fillTypes() {
  const sel = $('type');
  sel.replaceChildren(new Option('— vyberte typ hry —', ''));
  for (const [id, t] of Object.entries(GAME_TYPES)) {
    const o = new Option(t.ready ? t.name : `${t.name} (připravujeme)`, id);
    o.disabled = !t.ready;
    sel.add(o);
  }
}

/** Nastaví typ hry a ukáže jen části formuláře, které k němu patří. */
function setType(type, settings) {
  $('type').value = type;
  applyType(settings);
}

function applyType(settings) {
  const type = currentType();
  const t = GAME_TYPES[type];
  // data-types="kniha" / "minihra" / "pexeso skladacka"…; bez zvoleného typu jen společné části
  for (const el of document.querySelectorAll('[data-types]')) {
    const want = el.dataset.types.split(/\s+/);
    el.hidden = !type || !(want.includes(type) || (want.includes('minihra') && type !== BOOK));
  }
  renderSettings(type, settings);
  $('sec-settings').hidden = !t || type === BOOK || !t.settings.length;
  fillThemes();
  $('type-note').textContent = !type ? 'Nejdřív vyberte, o jakou hru jde – podle toho se ukáže zbytek formuláře.'
    : t && !t.ready ? 'Tahle minihra se teprve připravuje – zatím ji nejde uložit.' : '';
  validateSecret();
}
$('type').addEventListener('change', () => { state.dirty = true; applyType(readSettings()); });

/** Formulář nastavení minihry podle popisu typu (js/game-types.js). */
function renderSettings(type, values) {
  const box = $('settings');
  box.replaceChildren();
  const t = GAME_TYPES[type];
  if (!t || type === BOOK) return;
  const v = { ...defaultSettings(type), ...(values || {}) };
  for (const s of t.settings) {
    const id = `set-${s.key}`;
    let input;
    if (s.kind === 'select') {
      input = document.createElement('select');
      for (const [val, text] of s.options) input.add(new Option(text, String(val)));
      input.value = String(v[s.key]);
    } else {
      input = document.createElement('input');
      if (s.kind === 'checkbox') {
        input.type = 'checkbox';
        input.checked = !!v[s.key];
      } else {
        input.type = 'number';
        input.min = s.min;
        input.max = s.max;
        input.inputMode = 'numeric';
        input.value = v[s.key];
      }
    }
    input.id = id;
    input.dataset.key = s.key;
    const label = document.createElement('label');
    if (s.kind === 'checkbox') {
      label.className = 'check';
      label.append(input, ` ${s.label}`);
    } else {
      label.append(s.label, input);
    }
    box.appendChild(label);
  }
}

/** Hodnoty z formuláře nastavení (ještě nezkontrolované). */
function readSettings() {
  const out = {};
  for (const el of $('settings').querySelectorAll('[data-key]')) {
    out[el.dataset.key] = el.type === 'checkbox' ? el.checked : el.value;
  }
  return out;
}

// ---------- Motivy ----------

/** Motivy, které zvolený typ hry umí použít (např. spojování teček jen se sadou teček). */
function fillThemes() {
  const sel = $('theme');
  const keep = sel.value;
  const ok = GAME_TYPES[currentType()]?.themeOk;
  sel.replaceChildren();
  if (!ok) sel.add(new Option('Detektivní (výchozí)', ''));
  // abecedně podle českého řazení (Č za C, Ř za R…), výchozí motiv zůstává první
  const sorted = Object.entries(THEMES)
    .filter(([, t]) => !ok || ok(t))
    .sort(([, a], [, b]) => a.name.localeCompare(b.name, 'cs'));
  for (const [id, t] of sorted) sel.add(new Option(t.name, id));
  sel.value = [...sel.options].some(o => o.value === keep) ? keep : (sel.options[0]?.value ?? '');
  $('theme-note').textContent = ok
    ? (sorted.length ? 'Nabízím jen motivy, které mají grafiku pro tuto minihru.' : 'Pro tuto minihru zatím žádný motiv nemá potřebnou grafiku.')
    : '';
  renderThemePreview();
}

function renderThemePreview() {
  const box = $('theme-preview');
  box.replaceChildren();
  const t = THEMES[$('theme').value];
  if (!t) return;
  box.style.background = t.vars['page-bg'];
  box.style.color = t.vars['page-fg'];
  const img = document.createElement('img');
  img.src = t.art;
  img.alt = `Ilustrace motivu ${t.name}`;
  const p = document.createElement('p');
  p.textContent = state.image || state.newImage
    ? `${t.name} – barvy motivu, místo ilustrace bude vlastní obrázek`
    : t.name;
  box.append(img, p);
}
$('theme').addEventListener('change', renderThemePreview);

function renderImagePreview() {
  const src = state.newImage ? state.newImage.url : state.image;
  $('image-preview').hidden = !src;
  if (src) $('image-img').src = src;
  renderThemePreview();
}

$('image-file').addEventListener('change', async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    const img = await loadImage(file);
    const c = document.createElement('canvas');
    drawToCanvas(img, img.naturalWidth, img.naturalHeight, c, IMAGE_MAX_SIDE);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', IMAGE_QUALITY));
    const bytes = new Uint8Array(await blob.arrayBuffer());
    if (state.newImage) URL.revokeObjectURL(state.newImage.url);
    state.newImage = { base64: bytesToBase64(bytes), url: URL.createObjectURL(blob), size: bytes.length };
    renderImagePreview();
  } catch (err) {
    alert(err.message);
  }
});

$('image-remove').addEventListener('click', () => {
  if (state.newImage) URL.revokeObjectURL(state.newImage.url);
  state.newImage = null;
  state.image = null;
  renderImagePreview();
});

// ---------- 5. Tajenka ----------

function renderPreview() {
  const box = $('preview');
  box.replaceChildren();
  const frag = document.createDocumentFragment();
  let run = '';
  const flush = () => { if (run) { frag.appendChild(document.createTextNode(run)); run = ''; } };
  for (let i = 0; i < state.plain.length; i++) {
    const ch = state.plain[i];
    if (!isMarkable(ch)) { run += ch; continue; }
    flush();
    const s = document.createElement('span');
    s.className = state.marks.has(i) ? 'ch on' : 'ch';
    s.dataset.i = i;
    s.textContent = ch;
    frag.appendChild(s);
  }
  flush();
  box.appendChild(frag);
  validateSecret();
}

$('preview').addEventListener('click', e => {
  const s = e.target.closest('.ch');
  if (!s) return;
  const i = Number(s.dataset.i);
  if (state.marks.has(i)) state.marks.delete(i); else state.marks.add(i);
  s.classList.toggle('on', state.marks.has(i));
  state.dirty = true;
  validateSecret();
});

/** Kontrola, že označená písmena dávají tajenku. Vrací true, když sedí. */
function validateSecret() {
  if (!isBook()) { setStatus('secret-status', ''); return false; }   // jen kniha má tajenku v textu
  const want = compactSecret($('secret').value);
  const got = marksToSecret(state.plain, state.marks);
  if (!want && !got) { setStatus('secret-status', ''); return false; }
  if (!want) { setStatus('secret-status', 'Vyplňte znění tajenky.', 'warn'); return false; }
  if (got === want) {
    setStatus('secret-status', `✓ Označená písmena dávají tajenku „${$('secret').value.trim()}“.`, 'ok');
    return true;
  }
  setStatus('secret-status',
    `Označeno: „${got || '–'}“ (${got.length}) · tajenka: „${want}“ (${want.length}). ` +
    'Klikněte na písmena v náhledu, nebo použijte automatické rozmístění.', 'warn');
  return false;
}
$('secret').addEventListener('input', validateSecret);

$('place-btn').addEventListener('click', () => {
  flushText();
  const secret = $('secret').value;
  if (!compactSecret(secret)) { setStatus('secret-status', 'Nejdřív vyplňte znění tajenky.', 'warn'); return; }
  if (!state.plain.trim()) { setStatus('secret-status', 'Nejdřív vložte text stránky (část Text stránky).', 'warn'); return; }
  if (state.marks.size && !confirm('Nahradit současné označení novým rozmístěním?')) return;
  const res = placeSecret(state.plain, secret, { preferWords: $('prefer-words').checked });
  if (!res) {
    setStatus('secret-status',
      'Tajenku nejde v textu složit – některé písmeno (i s diakritikou) v textu chybí nebo je ' +
      'příliš brzy. Upravte tajenku nebo text.', 'error');
    return;
  }
  state.marks = res.marks;
  state.dirty = true;
  renderPreview();
  if (res.mode === 'words') setStatus('secret-status', '✓ Tajenka rozmístěna jako celá slova. Zkontrolujte náhled.', 'ok');
});

// ---------- 6. Zkouška ----------

$('try-btn').addEventListener('click', () => {
  if (!state.ocrWords) return;
  flushText();
  const text = buildMarked(state.plain, state.marks);
  if (!state.marks.size) { setStatus('try-status', 'Nejdřív označte tajenku (část Tajenka).', 'warn'); return; }
  const r = matchGame(text, state.ocrWords, state.extra.minCoverage ? { minCoverage: state.extra.minCoverage } : {});
  const photo = $('photo-canvas');
  const marker = $('marker-canvas');
  marker.width = photo.width;
  marker.height = photo.height;
  marker.getContext('2d').clearRect(0, 0, marker.width, marker.height);
  stopHighlights();
  $('try-wrap').hidden = false;
  const pct = Math.round(r.coverage * 100);
  if (!r.ok) {
    setStatus('try-status', `✗ Stránka by nebyla uznána – shoda jen ${pct} % (potřeba 50 %). Zkontrolujte, že text odpovídá fotce.`, 'error');
    return;
  }
  animateHighlights(marker, r.highlights.flatMap(h => h.rects));
  if (r.missing.length) {
    setStatus('try-status', `Stránka uznána (shoda ${pct} %), ale tato místa tajenky se na fotce nenašla: ${r.missing.join(', ')}. Zkuste je přesunout do delších slov.`, 'warn');
  } else {
    setStatus('try-status', `✓ Funguje: shoda ${pct} %, všechna místa tajenky (${r.highlights.length}) nalezena.`, 'ok');
  }
});

// ---------- 7. Uložení ----------

function collectGame() {
  const errors = [];
  const type = currentType();
  const t = GAME_TYPES[type];
  const title = $('title').value.trim();
  const slug = gameSlug(title);
  const secret = $('secret').value.trim();
  const theme = $('theme').value;
  const image = state.newImage ? `games/${slug}.jpg` : state.image;
  if (!getToken()) errors.push('Chybí GitHub token (část Přístup na GitHub).');
  if (!t) errors.push('Vyberte typ hry.');
  else if (!t.ready) errors.push(`${t.name} se teprve připravuje – takovou hru zatím nejde uložit.`);
  if (!title || !slug) errors.push('Vyplňte název hry.');
  if (!secret) errors.push('Vyplňte znění tajenky.');
  if (t?.themeOk && !t.themeOk(THEMES[theme])) errors.push('Vyberte motiv, který má grafiku pro tuto minihru.');

  if (type !== BOOK) {
    // minihra: jen název, tajenka, motiv, případně obrázek a nastavení
    const { settings, errors: settingErrors } = checkSettings(type, readSettings());
    errors.push(...settingErrors);
    const { minCoverage, ...extra } = state.extra;   // pole knihy se do minihry nepřenášejí
    const game = { title, type, secret, theme: theme || null, image, ...extra, settings };
    return { game, slug, errors };
  }

  const book = $('book').value.trim();
  const page = Number($('page').value);
  if (!book) errors.push('Vyplňte název knihy.');
  if (!Number.isInteger(page) || page < 1) errors.push('Vyplňte číslo strany.');
  if (!state.plain.trim()) errors.push('Chybí text stránky.');
  if (secret && marksToSecret(state.plain, state.marks) !== compactSecret(secret)) {
    errors.push('Označená písmena nedávají tajenku (část Tajenka).');
  }
  const game = {
    title,
    type,   // typ hry se ukládá vždy (výchozí typ se nedomýšlí)
    book,
    page,
    secret,
    theme: theme || null,
    image,
    solved: $('solved').value.trim() || undefined,
    ...state.extra,
    text: buildMarked(state.plain.trim(), remapMarks(state.plain, state.plain.trim(), state.marks)),
  };
  return { game, slug, errors };
}

async function save() {
  flushText();
  const { game, slug, errors } = collectGame();
  const out = $('save-status');
  if (errors.length) {
    out.className = 'status error';
    out.replaceChildren('Hru zatím nejde uložit:', listOf(errors));
    return;
  }
  const btn = $('save-btn');
  btn.disabled = true;
  try {
    if (state.loadedSlug && slug !== state.loadedSlug &&
        !confirm(`Změnili jste název hry. Uloží se jako nová hra „${slug}“, původní „${state.loadedSlug}“ zůstane beze změny. Pokračovat?`)) {
      setStatus('save-status', 'Uložení zrušeno.', 'warn');
      return;
    }
    setStatus('save-status', 'Kontroluji, jestli hra už existuje…');
    const path = `games/${slug}.json`;
    const exists = await getFileSha(path);
    if (exists && slug !== state.loadedSlug &&
        !confirm(`Hra „${slug}“ už existuje. Opravdu ji přepsat?`)) {
      setStatus('save-status', 'Uložení zrušeno.', 'warn');
      return;
    }

    if (state.newImage) {
      setStatus('save-status', 'Nahrávám obrázek…');
      await putFile(`games/${slug}.jpg`, state.newImage.base64, `Obrázek ke hře ${game.title}`);
    }
    setStatus('save-status', 'Ukládám hru…');
    const json = JSON.stringify(game, null, 2) + '\n';
    await putFile(path, textToBase64(json), `${exists ? 'Úprava hry' : 'Nová hra'}: ${game.title}`);

    state.loadedSlug = slug;
    state.dirty = false;
    refreshGames();
    if (state.newImage) { state.image = game.image; URL.revokeObjectURL(state.newImage.url); state.newImage = null; }

    const link = gameLink(game.title);
    out.className = 'status ok';
    out.replaceChildren(
      `✓ Hra „${game.title}“ je uložená (${path}). `,
      'Na webu se objeví za několik minut – GitHub Pages musí web znovu nasadit a chvíli ho drží v mezipaměti. ',
      linkTo(link, 'Otevřít hru'), ' · ',
      linkTo(`https://github.com/${REPO.owner}/${REPO.name}/actions`, 'Stav nasazení'),
    );
  } catch (err) {
    console.error(err);
    setStatus('save-status', `Uložení se nepovedlo: ${err.message}`, 'error');
  } finally {
    btn.disabled = false;
  }
}
$('save-btn').addEventListener('click', save);

function listOf(items) {
  const ul = document.createElement('ul');
  for (const t of items) { const li = document.createElement('li'); li.textContent = t; ul.appendChild(li); }
  return ul;
}
function linkTo(href, text) {
  const a = document.createElement('a');
  a.href = href;
  a.textContent = text;
  a.target = '_blank';
  a.rel = 'noopener';
  return a;
}

// Neuložené změny: upozornit před zavřením stránky.
window.addEventListener('beforeunload', e => {
  if (state.dirty) e.preventDefault();
});

// ---------- Start ----------

fillTypes();
fillTypeFilter();
setType(BOOK);   // nová hra: nejčastější typ, admin ho může změnit
renderThemePreview();
updateSlug();
renderPreview();
refreshToken();
const hra = new URLSearchParams(location.search).get('hra');
if (hra) { $('load-name').value = hra; loadExisting(hra); }
