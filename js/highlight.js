// Kreslení tajenky „zvýrazňovačem“ do plátna nad fotkou.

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

/** Zastaví probíhající animaci (např. před novou fotkou). */
export function stopHighlights() {
  animationRun++;
}

/** Postupně „přetáhne“ zvýrazňovačem jeden obdélník po druhém. */
export function animateHighlights(canvas, rects) {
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
