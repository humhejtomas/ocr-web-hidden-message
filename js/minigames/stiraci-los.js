// Stírací los: tajenka je překrytá vrstvou, hráč ji stírá prstem nebo myší.
// Když je setřeno dost plochy (settings.revealAt %), zbytek se plynule odkryje.

import { dragSurface, themeColors, reducedMotion, buzz, click, fanfare } from './common.js?v=20261227';

export const hint = 'Setři prstem vrstvu a odhal tajenku';

const STARS = 5;            // průběh stírání jako řada hvězdiček
const SAMPLE_W = 48;        // stírání se měří na zmenšené kopii vrstvy (rychlé i na slabém telefonu)
const SAMPLE_H = 36;

function el(tag, className) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  return e;
}

/**
 * @param game { secret, title } – tajenka, která je pod vrstvou
 */
export function start(container, settings, theme, onDone, game) {
  const revealAt = Math.min(0.9, Math.max(0.3, (Number(settings.revealAt) || 60) / 100));
  const colors = themeColors();

  const wrap = el('div', 'scratch');
  const secret = el('p', 'scratch-secret');
  secret.textContent = game.secret;
  const canvas = el('canvas', 'scratch-cover');
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Stírací vrstva – setři ji prstem');
  wrap.append(secret, canvas);

  const stars = el('div', 'scratch-stars');
  stars.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < STARS; i++) stars.appendChild(el('span')).textContent = '★';
  container.append(wrap, stars);

  const ctx = canvas.getContext('2d');
  const sample = document.createElement('canvas');
  sample.width = SAMPLE_W;
  sample.height = SAMPLE_H;
  const sctx = sample.getContext('2d', { willReadFrequently: true });

  let w = 0;
  let h = 0;
  let dpr = 1;
  let last = null;
  let finished = false;
  let litStars = 0;
  let checkTimer = 0;
  const timers = [];

  /** Nastaví velikost plátna; při změně velikosti zachová, co už je setřené. */
  function resize() {
    const r = wrap.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const nw = Math.round(r.width);
    const nh = Math.round(r.height);
    if (nw === w && nh === h) return;
    let old = null;
    if (w && h) {
      old = document.createElement('canvas');
      old.width = canvas.width;
      old.height = canvas.height;
      old.getContext('2d').drawImage(canvas, 0, 0);
    }
    w = nw;
    h = nh;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (old) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(old, 0, 0, w, h);
    } else {
      drawCover(ctx, w, h, settings.cover, colors);
    }
  }

  const radius = () => Math.max(22, Math.min(w, h) * 0.09);   // velký „prst“ – pro děti

  function scratchTo(p) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = radius() * 2;
    ctx.beginPath();
    if (last) {
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    } else {
      ctx.arc(p.x, p.y, radius(), 0, Math.PI * 2);
      ctx.fill();
    }
    last = p;
    scheduleCheck();
  }

  /** Kolik vrstvy je setřeno (0–1), měřeno na zmenšené kopii. */
  function cleared() {
    sctx.clearRect(0, 0, SAMPLE_W, SAMPLE_H);
    sctx.drawImage(canvas, 0, 0, SAMPLE_W, SAMPLE_H);
    const data = sctx.getImageData(0, 0, SAMPLE_W, SAMPLE_H).data;
    let clear = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] < 128) clear++;
    return clear / (SAMPLE_W * SAMPLE_H);
  }

  function scheduleCheck() {
    if (checkTimer || finished) return;
    checkTimer = setTimeout(() => { checkTimer = 0; check(); }, 120);
  }

  function check() {
    if (finished) return;
    const part = cleared() / revealAt;
    const lit = Math.min(STARS, Math.floor(part * STARS));
    for (let i = litStars; i < lit; i++) {
      stars.children[i].classList.add('on');
      click(1 + i * 0.12);                       // každá nová hvězdička o tón výš
    }
    litStars = Math.max(litStars, lit);
    if (part >= 1) finish();
  }

  function finish() {
    finished = true;
    [...stars.children].forEach(s => s.classList.add('on'));
    canvas.classList.add('gone');                // zbytek vrstvy plynule zmizí (CSS)
    wrap.classList.add('revealed');
    fanfare();
    buzz(30);
    timers.push(setTimeout(onDone, reducedMotion() ? 700 : 1600));
  }

  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(wrap);

  const detach = dragSurface(canvas, {
    down: p => { if (finished) return; last = null; buzz(8); scratchTo(p); },
    move: p => { if (!finished) scratchTo(p); },
    up: () => { last = null; check(); },
  });

  return {
    stop() {
      finished = true;
      detach();
      ro.disconnect();
      clearTimeout(checkTimer);
      timers.forEach(clearTimeout);
    },
  };
}

// ---------- Vzhled krycí vrstvy ----------

function drawCover(ctx, w, h, kind, c) {
  ctx.globalCompositeOperation = 'source-over';
  let label = c.accentFg;
  if (kind === 'zlato') {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#f7e08a');
    g.addColorStop(0.35, '#d4a52c');
    g.addColorStop(0.55, '#f9e7a0');
    g.addColorStop(0.8, '#c08a18');
    g.addColorStop(1, '#e9c65a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    sparkles(ctx, w, h, 'rgba(255, 255, 255, 0.7)', 70);
    label = '#6b4a08';
  } else if (kind === 'jinovatka') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#d7ecf8');
    g.addColorStop(1, '#f4faff');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    frost(ctx, w, h);
    label = '#4f7fa8';
  } else {
    // v barvách motivu
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, c.accent);
    g.addColorStop(1, c.secondary);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    dots(ctx, w, h, 'rgba(255, 255, 255, 0.18)');
  }
  // pokyn uprostřed vrstvy
  const size = Math.max(22, Math.min(w, h) * 0.13);
  ctx.font = `800 ${size}px ${c.fontTitle}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = label;
  ctx.globalAlpha = 0.9;
  ctx.fillText('Setři mě! ✨', w / 2, h / 2);
  ctx.globalAlpha = 1;
}

function sparkles(ctx, w, h, color, n) {
  ctx.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const s = 1 + Math.random() * 2.2;
    ctx.beginPath();
    ctx.moveTo(x, y - s * 2);
    ctx.lineTo(x + s * 0.5, y - s * 0.5);
    ctx.lineTo(x + s * 2, y);
    ctx.lineTo(x + s * 0.5, y + s * 0.5);
    ctx.lineTo(x, y + s * 2);
    ctx.lineTo(x - s * 0.5, y + s * 0.5);
    ctx.lineTo(x - s * 2, y);
    ctx.lineTo(x - s * 0.5, y - s * 0.5);
    ctx.fill();
  }
}

function dots(ctx, w, h, color) {
  ctx.fillStyle = color;
  const step = 26;
  for (let y = step / 2; y < h; y += step) {
    for (let x = (y / step) % 2 ? step : step / 2; x < w; x += step) {
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** Ojíněné okno: ledové krystalky (rozvětvené čárky) a jemná námraza. */
function frost(ctx, w, h) {
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineCap = 'round';
  const branch = (x, y, len, angle, depth) => {
    const x2 = x + Math.cos(angle) * len;
    const y2 = y + Math.sin(angle) * len;
    ctx.lineWidth = Math.max(0.6, depth * 0.7);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    if (depth > 0) {
      branch(x2, y2, len * 0.62, angle - 0.6, depth - 1);
      branch(x2, y2, len * 0.62, angle + 0.6, depth - 1);
    }
  };
  for (let i = 0; i < 9; i++) {
    branch(Math.random() * w, Math.random() * h, 14 + Math.random() * 18, Math.random() * Math.PI * 2, 3);
  }
  sparkles(ctx, w, h, 'rgba(255, 255, 255, 0.9)', 40);
}
