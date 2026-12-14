// Jeden obecný efekt „padajících částic“ na canvasu, nastavitelný z motivu.
//
// Konfigurace (vše kromě type je nepovinné):
//   type:      'snow' | 'leaf' | 'petal' | 'bubble' | 'star'
//   count:     počet částic na displeji telefonu (na větším se přiměřeně zvýší, max. MAX_COUNT)
//   colors:    pole barev, každá částice dostane jednu náhodně
//   size:      [min, max] velikost v CSS pixelech
//   speed:     [min, max] rychlost v px/s
//   direction: 'down' | 'up' | 'none' (částice stojí na místě a blikají – hvězdy)
//   sway:      jak moc se částice kývají do stran (0 = vůbec, 1 = hodně)
//   opacity:   [min, max] průhlednost
//
// Šetrnost ke slabším telefonům: max. 60 částic, rozlišení canvasu max. 1,5×,
// při skryté stránce se nekreslí, s prefers-reduced-motion se vykreslí jen jeden
// nehybný snímek.

const MAX_COUNT = 60;
const REF_AREA = 390 * 844;          // typický telefon
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const DEFAULTS = {
  snow:   { count: 40, colors: ['#ffffff'], size: [1.2, 3.2], speed: [12, 32], direction: 'down', sway: 0.5, opacity: [0.55, 0.95] },
  leaf:   { count: 18, colors: ['#d9480f', '#f08c00', '#e8590c', '#a61e4d'], size: [7, 12], speed: [25, 55], direction: 'down', sway: 1, opacity: [0.8, 1] },
  petal:  { count: 22, colors: ['#ffc9de', '#ffdeeb', '#fff0f6'], size: [4, 7], speed: [18, 40], direction: 'down', sway: 0.9, opacity: [0.7, 1] },
  bubble: { count: 18, colors: ['#ffffff'], size: [3, 9], speed: [15, 40], direction: 'up', sway: 0.4, opacity: [0.35, 0.7] },
  star:   { count: 45, colors: ['#ffffff', '#fff3bf'], size: [0.8, 2.4], speed: [0.6, 1.8], direction: 'none', sway: 0, opacity: [0.2, 1] },
};

let canvas = null;
let ctx = null;
let cfg = null;
let parts = [];
let raf = 0;
let last = 0;
let paused = false;
let width = 0;
let height = 0;

const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

function ensureCanvas() {
  if (canvas) return;
  canvas = document.createElement('canvas');
  canvas.id = 'particles';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  ctx = canvas.getContext('2d');
  window.addEventListener('resize', () => { if (cfg) { resize(); if (!loopAllowed()) drawFrame(0); } });
  document.addEventListener('visibilitychange', () => { if (cfg) schedule(); });
}

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function makeParticle(anywhere) {
  const p = {
    x: rand(0, width),
    y: anywhere ? rand(0, height) : (cfg.direction === 'up' ? height + 10 : -10),
    size: rand(cfg.size[0], cfg.size[1]),
    speed: rand(cfg.speed[0], cfg.speed[1]),
    color: pick(cfg.colors),
    alpha: rand(cfg.opacity[0], cfg.opacity[1]),
    phase: rand(0, Math.PI * 2),
    swayFreq: rand(0.4, 1.1),
    rot: rand(0, Math.PI * 2),
    spin: rand(-1.5, 1.5),
  };
  p.baseX = p.x;
  return p;
}

function spawn() {
  const scale = Math.min(1.6, Math.max(0.7, (width * height) / REF_AREA));
  const n = Math.min(MAX_COUNT, Math.round(cfg.count * scale));
  parts = Array.from({ length: n }, () => makeParticle(true));
}

function update(p, dt, t) {
  if (cfg.direction === 'none') return;
  const dir = cfg.direction === 'up' ? -1 : 1;
  p.y += dir * p.speed * dt;
  p.baseX += Math.sin(t * 0.15 + p.phase) * 4 * dt;               // pomalý drift
  p.x = p.baseX + Math.sin(t * p.swayFreq + p.phase) * cfg.sway * 18;
  p.rot += p.spin * dt;
  const m = p.size * 3;
  if ((dir > 0 && p.y > height + m) || (dir < 0 && p.y < -m)) {
    Object.assign(p, makeParticle(false));
    p.y = dir > 0 ? -m : height + m;
  }
}

function draw(p, t) {
  const s = p.size;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.globalAlpha = p.alpha;
  ctx.fillStyle = p.color;
  ctx.strokeStyle = p.color;

  switch (cfg.type) {
    case 'snow':
      ctx.beginPath();
      ctx.arc(0, 0, s, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'leaf':
      // list: dvě oblouky + žilka, kýve se a otáčí
      ctx.rotate(p.rot);
      ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.sin(t * p.swayFreq * 2 + p.phase)));
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.quadraticCurveTo(s * 0.9, 0, 0, s);
      ctx.quadraticCurveTo(-s * 0.9, 0, 0, -s);
      ctx.fill();
      ctx.globalAlpha = p.alpha * 0.5;
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.8);
      ctx.lineTo(0, s * 1.2);
      ctx.stroke();
      break;

    case 'petal':
      ctx.rotate(p.rot);
      ctx.scale(1, 0.6 + 0.4 * Math.abs(Math.sin(t * p.swayFreq * 2 + p.phase)));
      ctx.beginPath();
      ctx.ellipse(0, 0, s, s * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'bubble':
      ctx.lineWidth = Math.max(0.8, s * 0.15);
      ctx.beginPath();
      ctx.arc(0, 0, s, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = p.alpha * 0.8;
      ctx.beginPath();
      ctx.arc(-s * 0.35, -s * 0.35, s * 0.22, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'star': {
      // blikání: průhlednost kmitá, větší hvězdy mají čtyři cípy
      const tw = 0.5 + 0.5 * Math.sin(t * p.speed * 2 + p.phase);
      ctx.globalAlpha = cfg.opacity[0] + (cfg.opacity[1] - cfg.opacity[0]) * tw;
      if (s > 1.6) {
        ctx.beginPath();
        ctx.moveTo(0, -s * 2);
        ctx.quadraticCurveTo(0, 0, s * 2, 0);
        ctx.quadraticCurveTo(0, 0, 0, s * 2);
        ctx.quadraticCurveTo(0, 0, -s * 2, 0);
        ctx.quadraticCurveTo(0, 0, 0, -s * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, s, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
  }
  ctx.restore();
}

function drawFrame(t) {
  ctx.clearRect(0, 0, width, height);
  for (const p of parts) draw(p, t);
}

function frame(now) {
  raf = 0;
  if (!loopAllowed()) return;
  const dt = Math.min(0.05, (now - (last || now)) / 1000);   // po pauze žádný skok
  last = now;
  const t = now / 1000;
  for (const p of parts) update(p, dt, t);
  drawFrame(t);
  raf = requestAnimationFrame(frame);
}

function loopAllowed() {
  return cfg && !paused && !document.hidden && !reducedMotion.matches;
}

function schedule() {
  if (loopAllowed()) {
    if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
  } else if (raf) {
    cancelAnimationFrame(raf);
    raf = 0;
  }
}

/** Spustí částice podle konfigurace motivu; null je vypne. */
export function startParticles(config) {
  stopParticles();
  if (!config || !DEFAULTS[config.type]) return;
  ensureCanvas();
  cfg = { ...DEFAULTS[config.type], ...config };
  resize();
  spawn();
  canvas.hidden = false;
  if (reducedMotion.matches) drawFrame(0);    // jen nehybný snímek
  schedule();
}

export function stopParticles() {
  cfg = null;
  parts = [];
  schedule();
  if (canvas) {
    ctx.clearRect(0, 0, width, height);
    canvas.hidden = true;
  }
}

/** Dočasně zastaví animaci (např. při focení a čtení textu, kdy telefon potřebuje výkon). */
export function pauseParticles(value) {
  paused = value;
  if (canvas) canvas.style.visibility = value ? 'hidden' : '';
  schedule();
}
