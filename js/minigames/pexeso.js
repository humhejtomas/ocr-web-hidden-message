// Pexeso: najdi dvojice stejných obrázků. Nedá se prohrát, tahy se nepočítají.
// Obrázky jsou ze sady motivu (js/minigames/icons.js), počet dvojic v settings.pairs.

import { pickIcons, iconSvg, shuffle } from './icons.js?v=20261228';
import { reducedMotion, buzz, click, fanfare } from './common.js?v=20261228';

export const hint = 'Najdi dvojice stejných obrázků';

const MISMATCH_MS = 1000;   // jak dlouho zůstanou otočené dvě různé karty

/** Počet sloupců podle počtu karet – velké karty, co nejméně řádků navíc. */
export function columns(cards) {
  if (cards <= 6) return 3;
  if (cards <= 16) return 4;
  return 5;
}

export function start(container, settings, theme, onDone) {
  const pairs = Math.min(10, Math.max(2, Number(settings.pairs) || 6));
  const icons = pickIcons(theme, pairs);
  const deck = shuffle([...icons, ...icons]);

  // ťukání, ne tažení: stránku jde posunout, jen dvojité ťuknutí nezoomuje
  container.style.touchAction = 'manipulation';

  const board = document.createElement('div');
  board.className = 'memory';
  board.style.setProperty('--cols', columns(deck.length));
  const progress = document.createElement('div');
  progress.className = 'memory-progress';
  progress.setAttribute('aria-live', 'polite');
  for (let i = 0; i < pairs; i++) progress.appendChild(document.createElement('span'));

  const cards = deck.map((icon, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'memory-card';
    b.dataset.icon = icon[0];
    b.setAttribute('aria-label', `Karta ${i + 1}`);
    b.innerHTML = `<span class="memory-face memory-back" aria-hidden="true"></span>` +
      `<span class="memory-face memory-front">${iconSvg(icon)}</span>`;
    b.addEventListener('click', () => turn(b, icon));
    board.appendChild(b);
    return b;
  });
  container.append(board, progress);

  let open = [];         // otočené a zatím nespárované karty (nejvýš 2)
  let found = 0;
  let backTimer = 0;
  let finished = false;
  const timers = [];

  function hide(list) {
    for (const c of list) {
      c.classList.remove('up', 'miss');
      c.setAttribute('aria-label', c.getAttribute('aria-label').replace(/: .*/, ''));
    }
  }

  function turn(card, icon) {
    if (finished || card.classList.contains('found')) return;
    // další ťuknutí při dvou různých kartách: ty se hned otočí zpět (dítě nemusí
    // čekat) – i když ťuklo na jednu z nich, ta se pak otočí znovu jako první
    if (open.length === 2) {
      clearTimeout(backTimer);
      hide(open);
      open = [];
    }
    if (card.classList.contains('up')) return;
    card.classList.add('up');
    card.setAttribute('aria-label', `${card.getAttribute('aria-label')}: ${icon[1]}`);
    click(1);
    open.push(card);
    if (open.length < 2) return;

    const [a, b] = open;
    if (a.dataset.icon === b.dataset.icon) {
      a.classList.add('found');
      b.classList.add('found');
      a.disabled = b.disabled = true;
      open = [];
      progress.children[found].classList.add('on');
      found++;
      timers.push(setTimeout(() => click(1.5), 120));
      buzz(15);
      if (found === pairs) finish();
    } else {
      a.classList.add('miss');
      b.classList.add('miss');
      const pair = open;
      backTimer = setTimeout(() => {
        hide(pair);
        if (open === pair) open = [];
      }, MISMATCH_MS);
    }
  }

  function finish() {
    finished = true;
    board.classList.add('done');
    timers.push(setTimeout(() => { fanfare(); buzz(30); }, 300));
    timers.push(setTimeout(onDone, reducedMotion() ? 900 : 1700));
  }

  return {
    stop() {
      finished = true;
      clearTimeout(backTimer);
      timers.forEach(clearTimeout);
      cards.length = 0;
    },
  };
}
