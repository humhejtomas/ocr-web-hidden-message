// Spojování teček: očíslované tečky tvoří obrys obrázku. Hráč je spojuje od 1
// ťukáním nebo tažením prstem; na konci se obrys uzavře a obrázek vybarví.
// Ťuknutí na jinou tečku nevadí – jen se znovu ukáže, která je na řadě.
// Obrázek je náhodně jeden z obrázků motivu (theme.dots, js/minigames/dots.js).

import { dragSurface, reducedMotion, buzz, click, fanfare } from './common.js?v=20261232';
import { DOT_PICTURES, themePictures } from './dots.js?v=20261232';

export const hint = 'Spoj tečky popořadě od jedničky';

const NS = 'http://www.w3.org/2000/svg';
const HIT = 7.5;          // jak blízko (v jednotkách plochy 100 × 100) se musí prst trefit
const LABEL_GAP = 6;      // číslo kousek vedle tečky, směrem ven z obrázku
const SIZE_VH = 0.55;     // obrázek nejvýš na 55 % výšky obrazovky

/** Nejbližší tečka k bodu (index), nebo -1, když žádná není do vzdálenosti HIT. */
export function nearestDot(points, x, y, only = null) {
  let best = -1;
  let bestD = HIT;
  const list = only === null ? points.map((_, i) => i) : [only];
  for (const i of list) {
    const d = Math.hypot(points[i][0] - x, points[i][1] - y);
    if (d <= bestD) { best = i; bestD = d; }
  }
  return best;
}

/** Vzdálenost bodu q od úsečky a–b. */
function segDist([qx, qy], [ax, ay], [bx, by]) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((qx - ax) * dx + (qy - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(qx - (ax + t * dx), qy - (ay + t * dy));
}

/**
 * Kam dát čísla teček: pro každou tečku z 16 směrů ten, kde je číslo nejdál
 * od ostatních teček, od čar k sousedním tečkám a od už umístěných čísel.
 * Vrací polohy čísel [[x, y], …].
 */
export function labelPositions(points, gap = LABEL_GAP) {
  const n = points.length;
  const placed = [];
  return points.map((p, i) => {
    const prev = points[(i - 1 + n) % n];
    const next = points[(i + 1) % n];
    let best = null;
    let bestScore = -1;
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      const q = [p[0] + Math.cos(a) * gap, p[1] + Math.sin(a) * gap];
      let score = Math.min(segDist(q, prev, p), segDist(q, p, next));
      points.forEach((o, j) => { if (j !== i) score = Math.min(score, Math.hypot(q[0] - o[0], q[1] - o[1])); });
      for (const l of placed) score = Math.min(score, Math.hypot(q[0] - l[0], q[1] - l[1]) * 0.8);
      // číslo nesmí z plochy ven
      if (q[0] < 0 || q[0] > 100 || q[1] < -1 || q[1] > 101) score -= 10;
      if (score > bestScore) { bestScore = score; best = q; }
    }
    placed.push(best);
    return best;
  });
}

function svg(tag, attrs = {}) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
}

export function start(container, settings, theme, onDone) {
  const ids = themePictures(theme);
  const pic = DOT_PICTURES[ids[Math.floor(Math.random() * ids.length)]] || DOT_PICTURES.hvezda;
  const pts = pic.points;
  const n = pts.length;
  const poly = pts.map(p => p.join(',')).join(' ');

  const root = svg('svg', { viewBox: '-4 -4 108 108', class: 'dots', role: 'img', 'aria-label': `Spojování teček: ${pic.name}` });
  const side = Math.round(Math.min(container.clientWidth || 320, window.innerHeight * SIZE_VH));
  Object.assign(root.style, { display: 'block', width: `${side}px`, height: `${side}px`, margin: '0 auto', touchAction: 'none' });

  // vybarvení (zpočátku skryté) – obrys + ozdoby
  const fill = svg('g', { class: 'dots-fill' });
  fill.appendChild(svg('polygon', { points: poly, fill: pic.color }));
  const decor = svg('g');
  decor.innerHTML = pic.decor;   // vlastní kresba z dots.js, ne od hráče
  fill.appendChild(decor);
  fill.appendChild(svg('polygon', { points: poly, class: 'dots-outline' }));
  root.appendChild(fill);

  const line = svg('polyline', { class: 'dots-line', points: '' });
  const live = svg('line', { class: 'dots-live' });
  root.append(line, live);

  const labels = labelPositions(pts);
  const dots = pts.map(([x, y], i) => {
    const g = svg('g', { class: 'dot' });
    g.appendChild(svg('circle', { cx: x, cy: y, r: 4.6, class: 'dot-ring' }));
    g.appendChild(svg('circle', { cx: x, cy: y, r: 2.2, class: 'dot-core' }));
    const t = svg('text', { x: labels[i][0], y: labels[i][1], class: 'dot-num' });
    t.textContent = String(i + 1);
    g.appendChild(t);
    root.appendChild(g);
    return g;
  });
  container.appendChild(root);

  let next = 0;             // index tečky, která je na řadě
  let finished = false;
  let drawing = false;
  const timers = [];

  function mark() {
    dots.forEach((d, i) => {
      d.classList.toggle('done', i < next);
      d.classList.toggle('next', i === next);
    });
    const path = pts.slice(0, next);
    line.setAttribute('points', path.map(p => p.join(',')).join(' '));
  }

  function connect() {
    next++;
    mark();
    click(1 + next * 0.03);
    buzz(10);
    if (next === n) finish();
  }

  /** Tečka, která je na řadě, se krátce zhoupne – nápověda po ťuknutí vedle. */
  function nudge() {
    const d = dots[next];
    d.classList.remove('nudge');
    void d.getBoundingClientRect();
    d.classList.add('nudge');
  }

  function toPlane(pos) {
    const r = root.getBoundingClientRect();
    return { x: -4 + (pos.x / r.width) * 108, y: -4 + (pos.y / r.height) * 108 };
  }

  function track(p) {
    if (next > 0 && next < n) {
      const [lx, ly] = pts[next - 1];
      Object.entries({ x1: lx, y1: ly, x2: p.x, y2: p.y }).forEach(([k, v]) => live.setAttribute(k, v));
      live.classList.add('on');
    }
  }

  const detach = dragSurface(root, {
    down(pos) {
      if (finished) return;
      const p = toPlane(pos);
      drawing = true;
      if (nearestDot(pts, p.x, p.y, next) === next) connect();
      else if (nearestDot(pts, p.x, p.y) >= 0) { nudge(); click(0.6); }
      track(p);
    },
    move(pos) {
      if (finished || !drawing) return;
      const p = toPlane(pos);
      if (nearestDot(pts, p.x, p.y, next) === next) connect();
      if (!finished) track(p);
    },
    up() {
      drawing = false;
      live.classList.remove('on');
    },
  });

  function finish() {
    finished = true;
    live.classList.remove('on');
    line.setAttribute('points', [...pts, pts[0]].map(p => p.join(',')).join(' '));   // obrys se uzavře
    root.classList.add('done');
    timers.push(setTimeout(() => { fanfare(); buzz(30); }, 300));
    timers.push(setTimeout(onDone, reducedMotion() ? 1200 : 2200));
  }

  mark();

  return {
    stop() {
      finished = true;
      detach();
      timers.forEach(clearTimeout);
    },
  };
}
