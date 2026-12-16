// Skládačka: obrázek motivu (nebo vlastní obrázek hry) rozstříhaný na dílky.
// Dílky leží pod deskou, hráč je přetahuje prstem; blízko svého místa se samy
// přichytí. Špatné místo nevadí – dílek prostě zůstane, kde ho hráč pustil.

import { dragSurface, reducedMotion, buzz, click, fanfare } from './common.js?v=20261230';
import { ICON_SETS } from './icons.js?v=20261230';
import { ASSET_VERSION, IMAGE_PATH } from '../themes.js?v=20261230';

export const hint = 'Přetáhni dílky na své místo';

const GRID = { 4: [2, 2], 6: [3, 2], 9: [3, 3] };   // dílků → [sloupce, řádky]
const TRAY_SCALE = 0.84;     // dílky v zásobníku jsou trochu menší
const TRAY_GAP = 16;         // mezera mezi deskou a zásobníkem (px)
const SNAP = 0.45;           // přichycení: do 45 % velikosti dílku od jeho místa
const BOARD_MAX_VH = 0.36;   // deska nejvýš na 36 % výšky obrazovky

/** Sloupce a řádky pro počet dílků (neznámý počet → 6). */
export function grid(pieces) {
  return GRID[pieces] || GRID[6];
}

/** Je dílek dost blízko svému místu? (vzdálenost středů v px) */
export function snaps(dx, dy, pw, ph) {
  return Math.hypot(dx, dy) <= SNAP * Math.min(pw, ph);
}

export function start(container, settings, theme, onDone, game = {}) {
  const [cols, rows] = grid(Number(settings.pieces));
  const count = cols * rows;

  const area = document.createElement('div');
  area.className = 'puzzle';
  area.style.position = 'relative';   // polohování je funkční, ne vzhled – nezávisí na CSS
  area.setAttribute('role', 'img');
  area.setAttribute('aria-label', `Skládačka z ${count} dílků`);
  const board = document.createElement('div');
  board.className = 'puzzle-board';
  board.style.position = 'absolute';
  const ghost = document.createElement('canvas');
  ghost.className = 'puzzle-ghost';
  board.appendChild(ghost);
  area.appendChild(board);
  container.appendChild(area);

  let img = null;
  let stopped = false;
  let finished = false;
  let dragging = null;     // { piece, du, dv } – posun prstu od středu dílku
  let z = 10;
  let L = null;            // rozměry: { x, y, w, h, pw, ph } v px vůči area
  const timers = [];

  // Dílky: správné místo (col, row) a poloha středu v jednotkách desky
  // (u = 0…1 přes šířku desky, v = 0…1 přes výšku; zásobník je pod v = 1).
  const order = shuffleOrder(count);
  const pieces = Array.from({ length: count }, (_, i) => {
    const el = document.createElement('canvas');
    el.className = 'puzzle-piece';
    el.style.position = 'absolute';
    area.appendChild(el);
    return { i, col: i % cols, row: Math.floor(i / cols), el, placed: false, u: 0, v: 0, tray: order.indexOf(i) };
  });

  const slotUV = p => ({ u: (p.col + 0.5) / cols, v: (p.row + 0.5) / rows });

  /** Místo v zásobníku pod deskou (mřížka stejná jako deska, jen zamíchaná). */
  function trayUV(p) {
    const c = p.tray % cols;
    const r = Math.floor(p.tray / cols);
    const cellH = (TRAY_SCALE * L.ph + 10) / L.h;
    return { u: (c + 0.5) / cols, v: 1 + TRAY_GAP / L.h + (r + 0.5) * cellH };
  }

  function layout() {
    const width = container.clientWidth;
    if (!width || !img) return;
    const aspect = img.h / img.w;
    let w = width;
    let h = w * aspect;
    const maxH = window.innerHeight * BOARD_MAX_VH;
    if (h > maxH) { h = maxH; w = h / aspect; }
    w = Math.round(w);
    h = Math.round(h);
    const pw = w / cols;
    const ph = h / rows;
    const first = !L;
    L = { x: Math.round((width - w) / 2), y: 0, w, h, pw, ph };
    const trayH = TRAY_GAP + rows * (TRAY_SCALE * ph + 10);
    area.style.height = `${Math.ceil(h + trayH)}px`;
    Object.assign(board.style, { left: `${L.x}px`, top: '0px', width: `${w}px`, height: `${h}px` });
    drawGhost();
    for (const p of pieces) {
      if (first) Object.assign(p, trayUV(p));
      drawPiece(p);
      place(p);
    }
  }

  function place(p) {
    const s = p.placed ? 1 : dragging?.piece === p ? 1.06 : TRAY_SCALE;
    const cx = L.x + p.u * L.w;
    const cy = L.y + p.v * L.h;
    Object.assign(p.el.style, {
      width: `${L.pw}px`,
      height: `${L.ph}px`,
      left: `${cx - L.pw / 2}px`,
      top: `${cy - L.ph / 2}px`,
      transform: `scale(${s})`,
    });
  }

  const dpr = () => Math.min(window.devicePixelRatio || 1, 2);

  function drawPiece(p) {
    const c = p.el;
    c.width = Math.round(L.pw * dpr());
    c.height = Math.round(L.ph * dpr());
    const ctx = c.getContext('2d');
    const sw = img.w / cols;
    const sh = img.h / rows;
    ctx.drawImage(img.el, p.col * sw, p.row * sh, sw, sh, 0, 0, c.width, c.height);
  }

  /** Slabý obrys obrázku na desce a mřížka – nápověda, kam dílky patří. */
  function drawGhost() {
    ghost.width = Math.round(L.w * dpr());
    ghost.height = Math.round(L.h * dpr());
    const ctx = ghost.getContext('2d');
    ctx.globalAlpha = 0.22;
    ctx.drawImage(img.el, 0, 0, ghost.width, ghost.height);
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2 * dpr();
    ctx.setLineDash([6 * dpr(), 5 * dpr()]);
    ctx.beginPath();
    for (let c = 1; c < cols; c++) {
      const x = (c * ghost.width) / cols;
      ctx.moveTo(x, 0);
      ctx.lineTo(x, ghost.height);
    }
    for (let r = 1; r < rows; r++) {
      const y = (r * ghost.height) / rows;
      ctx.moveTo(0, y);
      ctx.lineTo(ghost.width, y);
    }
    ctx.stroke();
  }

  // ---------- Tažení ----------

  const toUV = pos => ({ u: (pos.x - L.x) / L.w, v: (pos.y - L.y) / L.h });

  const detach = dragSurface(area, {
    down(pos, e) {
      if (finished || !L) return;
      const el = e.target.closest?.('.puzzle-piece');
      const p = pieces.find(q => q.el === el);
      if (!p || p.placed) return;
      const { u, v } = toUV(pos);
      dragging = { piece: p, du: p.u - u, dv: p.v - v };
      p.el.style.zIndex = ++z;
      p.el.classList.add('dragging');
      place(p);
      buzz(8);
    },
    move(pos) {
      if (!dragging) return;
      const p = dragging.piece;
      const { u, v } = toUV(pos);
      // dílek nesmí utéct mimo hrací plochu
      const maxV = area.clientHeight / L.h;
      p.u = clamp(u + dragging.du, -L.x / L.w + 0.5 / cols, (area.clientWidth - L.x) / L.w - 0.5 / cols);
      p.v = clamp(v + dragging.dv, 0.5 / rows, maxV - 0.5 / rows);
      place(p);
    },
    up() {
      if (!dragging) return;
      const p = dragging.piece;
      dragging = null;
      p.el.classList.remove('dragging');
      const slot = slotUV(p);
      if (snaps((p.u - slot.u) * L.w, (p.v - slot.v) * L.h, L.pw, L.ph)) {
        Object.assign(p, slot, { placed: true });
        p.el.style.zIndex = 1;
        p.el.classList.add('placed');
        click(1.2 + pieces.filter(q => q.placed).length * 0.05);
        buzz(15);
        if (pieces.every(q => q.placed)) finish();
      }
      place(p);
    },
  });

  function finish() {
    finished = true;
    area.classList.add('done');
    timers.push(setTimeout(() => { fanfare(); buzz(30); }, 250));
    timers.push(setTimeout(onDone, reducedMotion() ? 1000 : 1900));
  }

  const ro = new ResizeObserver(() => { if (img) layout(); });
  ro.observe(container);

  loadPicture(theme, game).then(pic => {
    if (stopped) return;
    img = pic;
    layout();
  });

  return {
    stop() {
      stopped = true;
      finished = true;
      detach();
      ro.disconnect();
      timers.forEach(clearTimeout);
    },
  };
}

function clamp(x, lo, hi) {
  return Math.min(hi, Math.max(lo, x));
}

/** Zamíchané pořadí; žádný dílek neleží v zásobníku pod svým vlastním místem. */
function shuffleOrder(n) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let tries = 0; tries < 50; tries++) {
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    if (a.every((v, i) => v !== i)) break;
  }
  return a;
}

// ---------- Obrázek ----------

/**
 * Obrázek pro skládačku: vlastní obrázek hry, jinak ilustrace motivu, jinak
 * náhradní obrázek z ikon. Vrací { el, w, h } (el jde kreslit na plátno).
 */
async function loadPicture(theme, game) {
  if (game.image && IMAGE_PATH.test(game.image)) {
    try { return await loadImg(game.image); } catch { /* zkusí se motiv */ }
  }
  if (theme.art) {
    try {
      const svg = await (await fetch(`${theme.art}?v=${ASSET_VERSION}`)).text();
      return await loadSvg(svg);
    } catch { /* náhradní obrázek */ }
  }
  return loadSvg(fallbackSvg());
}

function loadImg(src) {
  return new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve({ el, w: el.naturalWidth, h: el.naturalHeight });
    el.onerror = reject;
    el.src = src;
  });
}

/** SVG jako obrázek: doplní šířku a výšku (×3 kvůli ostrosti dílků). */
async function loadSvg(text) {
  const m = text.match(/viewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)\s*"/);
  const w = m ? Number(m[1]) : 320;
  const h = m ? Number(m[2]) : 210;
  const sized = text.replace(/<svg\b/, `<svg width="${w * 3}" height="${h * 3}"`);
  const url = URL.createObjectURL(new Blob([sized], { type: 'image/svg+xml' }));
  try {
    const pic = await loadImg(url);
    return { el: pic.el, w: pic.el.naturalWidth || w * 3, h: pic.el.naturalHeight || h * 3 };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Náhradní obrázek (hra bez motivu): duha, srdce, hvězda a balónek. */
function fallbackSvg() {
  const icon = id => ICON_SETS.zakladni.icons.find(i => i[0] === id)[2];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 210">
    <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#bde0fe"/><stop offset="1" stop-color="#fff1c1"/></linearGradient></defs>
    <rect width="320" height="210" fill="url(#bg)"/>
    <g transform="translate(96 40) scale(2)">${icon('duha')}</g>
    <g transform="translate(18 96) scale(1.4)">${icon('srdce')}</g>
    <g transform="translate(222 18) scale(1.4)">${icon('hvezda')}</g>
    <g transform="translate(230 110) scale(1.3)">${icon('balonek')}</g>
  </svg>`;
}
