// Chytání: shora pomalu padají obrázky motivu, hráč na ně ťuká. Nic nehoní
// čas a nedá se prohrát – co spadne dolů, nahradí nové. Se settings.decoys
// padají i jiné obrázky; ty se nepočítají, ale ani nic neberou.
// Při omezení pohybu obrázky nepadají: v klidu se objeví a zase zmizí.

import { pickIcons, iconSvg } from './icons.js?v=20261231';
import { reducedMotion, buzz, click, fanfare } from './common.js?v=20261231';

export const hint = 'Ťukej na padající obrázky';

const MAX_ITEMS = 4;         // najednou na ploše
const SPAWN_MS = 1100;       // nový obrázek zhruba po této době
const FALL_S = 6;            // za kolik sekund obrázek proletí plochou
const CALM_LIFE_S = 3.5;     // jak dlouho je obrázek vidět bez pohybu
const DECOY_SHARE = 0.4;     // podíl „jiných“ obrázků
const AREA_VH = 0.5;         // výška plochy: polovina obrazovky…
const AREA_MAX = 460;        // …nejvýš tolik px
const SWAY = 8;              // pohupování do stran (px)
const EDGE = SWAY + 6;       // odstup od okraje, ať obrázek nevyleze z rámečku

/** Bude další obrázek ten správný? Nejvýš dva jiné po sobě. */
export function nextIsGood(decoys, decoysInRow, random = Math.random()) {
  if (!decoys) return true;
  if (decoysInRow >= 2) return true;
  return random >= DECOY_SHARE;
}

export function start(container, settings, theme, onDone) {
  const goal = Math.max(1, Number(settings.goal) || 10);
  const decoys = !!settings.decoys;
  const calm = reducedMotion();
  const icons = pickIcons(theme, 6);
  const target = icons[0];
  const others = icons.slice(1);

  if (decoys) {
    const banner = document.createElement('div');
    banner.className = 'catch-target';
    banner.innerHTML = `<span>Chytej jen</span><span class="catch-target-icon">${iconSvg(target)}</span>`;
    banner.setAttribute('aria-label', `Chytej jen: ${target[1]}`);
    container.appendChild(banner);
  }

  const area = document.createElement('div');
  area.className = 'catch-area';
  Object.assign(area.style, { position: 'relative', overflow: 'hidden' });
  // rámeček nad obrázky (vnitřní stín plochy by padající obrázky překryly)
  const border = document.createElement('div');
  border.className = 'catch-frame';
  Object.assign(border.style, { position: 'absolute', inset: '0', zIndex: '1', pointerEvents: 'none' });
  area.appendChild(border);
  container.appendChild(area);

  const progress = document.createElement('div');
  progress.className = 'catch-progress';
  progress.innerHTML = '<span class="catch-bar"><span></span></span><span class="catch-count"></span>';
  progress.setAttribute('aria-live', 'polite');
  container.appendChild(progress);

  let W = 0;
  let H = 0;
  let size = 68;
  let caught = 0;
  let finished = false;
  let decoysInRow = 0;
  let lastX = -1;
  let since = SPAWN_MS;      // první obrázek hned
  let last = 0;
  let frame = 0;
  const items = [];
  const timers = [];

  function measure() {
    W = area.clientWidth || container.clientWidth;
    H = Math.round(Math.min(window.innerHeight * AREA_VH, AREA_MAX));
    area.style.height = `${H}px`;
    size = Math.round(Math.max(56, Math.min(80, W / 4.5)));
  }

  function showProgress() {
    progress.querySelector('.catch-bar span').style.width = `${(100 * caught) / goal}%`;
    progress.querySelector('.catch-count').textContent = `${caught} / ${goal}`;
  }

  function spawn() {
    if (finished || items.length >= MAX_ITEMS || !W) return;
    const good = nextIsGood(decoys, decoysInRow);
    decoysInRow = good ? 0 : decoysInRow + 1;
    const icon = good
      ? (decoys ? target : icons[Math.floor(Math.random() * icons.length)])
      : others[Math.floor(Math.random() * others.length)];

    // vodorovně ne moc blízko předchozímu
    let x = 0;
    for (let i = 0; i < 6; i++) {
      x = EDGE + Math.random() * Math.max(0, W - size - 2 * EDGE);
      if (lastX < 0 || Math.abs(x - lastX) > size * 1.2) break;
    }
    lastX = x;

    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'catch-item';
    el.dataset.good = good ? '1' : '0';
    el.setAttribute('aria-label', icon[1]);
    Object.assign(el.style, { position: 'absolute', left: '0px', top: '0px', width: `${size}px`, height: `${size}px` });
    el.innerHTML = `<span class="catch-icon">${iconSvg(icon)}</span>`;
    const item = {
      el, good, x, caught: false,
      y: calm ? Math.random() * Math.max(0, H - size) : -size,
      vy: ((H + size) / FALL_S) * (0.85 + Math.random() * 0.3),
      phase: Math.random() * Math.PI * 2,
      age: 0,
    };
    el.addEventListener('pointerdown', e => { e.preventDefault(); hit(item); });
    area.appendChild(el);
    items.push(item);
    position(item, 0);
    if (calm) requestAnimationFrame(() => el.classList.add('in'));
  }

  function position(item, t) {
    const sway = calm ? 0 : Math.sin(t / 700 + item.phase) * SWAY;
    item.el.style.transform = `translate(${item.x + sway}px, ${item.y}px) rotate(${sway}deg)`;
  }

  function remove(item) {
    const i = items.indexOf(item);
    if (i >= 0) items.splice(i, 1);
    item.el.remove();
  }

  function hit(item) {
    if (finished || item.caught) return;
    if (!item.good) {
      // jiný obrázek: jen se zavrtí, nic se neodečítá
      item.el.classList.remove('nope');
      void item.el.offsetWidth;      // ať se zavrtí i při dalším ťuknutí
      item.el.classList.add('nope');
      click(0.6);
      return;
    }
    item.caught = true;
    item.el.classList.add('caught');
    item.el.disabled = true;
    caught++;
    showProgress();
    click(1 + Math.min(caught, 20) * 0.04);
    buzz(12);
    timers.push(setTimeout(() => remove(item), 350));
    if (caught >= goal) finish();
  }

  function finish() {
    finished = true;
    progress.classList.add('done');
    for (const it of items) if (!it.caught) it.el.classList.add('out');
    timers.push(setTimeout(() => { fanfare(); buzz(30); }, 200));
    timers.push(setTimeout(onDone, calm ? 1000 : 1600));
  }

  function loop(t) {
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;   // po návratu do karty žádný skok
    last = t;
    for (const it of [...items]) {
      if (it.caught) continue;
      if (calm) {
        it.age += dt;
        if (it.age > CALM_LIFE_S - 0.5) it.el.classList.add('out');
        if (it.age > CALM_LIFE_S) remove(it);
      } else {
        it.y += it.vy * dt;
        if (it.y > H) remove(it);
        else position(it, t);
      }
    }
    since += dt * 1000;
    if (since >= SPAWN_MS) {
      since = 0;
      spawn();
    }
    frame = requestAnimationFrame(loop);
  }

  measure();
  showProgress();
  const ro = new ResizeObserver(measure);
  ro.observe(container);
  frame = requestAnimationFrame(loop);

  return {
    stop() {
      finished = true;
      cancelAnimationFrame(frame);
      ro.disconnect();
      timers.forEach(clearTimeout);
    },
  };
}
