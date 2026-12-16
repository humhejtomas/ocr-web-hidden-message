// Krátká oslava po dokončení minihry: konfety v barvách motivu na plátně.
// Při omezení pohybu (prefers-reduced-motion) se nekreslí nic – tajenka se
// jen klidně objeví (viz css/style.css). Konfet je málo kvůli slabším telefonům.

const COUNT = 48;
const DURATION = 3200;     // ms – pak oslava sama skončí

let frame = 0;
let canvasEl = null;

export function stopCelebration() {
  cancelAnimationFrame(frame);
  frame = 0;
  if (canvasEl) {
    canvasEl.getContext('2d').clearRect(0, 0, canvasEl.width, canvasEl.height);
    canvasEl = null;
  }
}

export function celebrate(canvas) {
  stopCelebration();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const css = getComputedStyle(document.body);
  const pick = name => css.getPropertyValue(`--${name}`).trim();
  const colors = [pick('accent'), pick('secondary'), pick('marker'), pick('ok'), '#ffffff']
    .filter(Boolean);

  const r = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = r.width;
  const h = r.height;
  if (!w || !h) return;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  canvasEl = canvas;

  // vystřelí ze dvou míst u spodního okraje šikmo vzhůru
  const bits = Array.from({ length: COUNT }, (_, i) => {
    const left = i % 2 === 0;
    const angle = (left ? -1 : 1) * (0.25 + Math.random() * 0.45) - Math.PI / 2;
    const speed = h * (0.011 + Math.random() * 0.009);
    return {
      x: left ? w * 0.15 : w * 0.85,
      y: h * 0.95,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 5 + Math.random() * 6,
      rot: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.3,
      color: colors[i % colors.length],
      round: Math.random() < 0.3,
    };
  });

  const t0 = performance.now();
  const step = now => {
    const t = now - t0;
    ctx.clearRect(0, 0, w, h);
    ctx.globalAlpha = t > DURATION - 800 ? Math.max(0, (DURATION - t) / 800) : 1;
    for (const b of bits) {
      b.vy += 0.12;                 // gravitace
      b.vx *= 0.985;                // odpor vzduchu
      b.vy = Math.min(b.vy, 2.6);   // padá zvolna, jako papírek
      b.x += b.vx;
      b.y += b.vy;
      b.rot += b.spin;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      ctx.fillStyle = b.color;
      if (b.round) {
        ctx.beginPath();
        ctx.arc(0, 0, b.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-b.size / 2, -b.size / 4, b.size, b.size / 2);
      }
      ctx.restore();
    }
    if (t < DURATION) frame = requestAnimationFrame(step);
    else stopCelebration();
  };
  frame = requestAnimationFrame(step);
}
