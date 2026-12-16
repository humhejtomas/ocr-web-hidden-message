// Společné pomůcky pro minihry: ovládání prstem i myší, zpětná vazba,
// barvy motivu. Bez vedlejších účinků při importu.

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Barva nebo jiná hodnota CSS proměnné aktuálního motivu (nastavuje js/themes.js). */
export function cssVar(name, fallback = '') {
  const v = getComputedStyle(document.body).getPropertyValue(`--${name}`).trim();
  return v || fallback;
}

/** Hlavní barvy motivu pro kreslení na plátno. */
export function themeColors() {
  return {
    card: cssVar('card', '#ffffff'),
    ink: cssVar('ink', '#222222'),
    muted: cssVar('muted', '#666666'),
    accent: cssVar('accent', '#2a5db0'),
    accentFg: cssVar('accent-fg', '#ffffff'),
    secondary: cssVar('secondary', cssVar('accent', '#2a5db0')),
    title: cssVar('title-color', cssVar('ink', '#222222')),
    fontTitle: cssVar('font-title', 'system-ui, sans-serif'),
  };
}

/**
 * Ovládání tažením prstem nebo myší na prvku. Stránka se při tom neposouvá
 * ani nezoomuje (touch-action: none + preventDefault). Vrací funkci pro odpojení.
 * Handlery dostanou souřadnice v CSS pixelech vůči prvku.
 */
export function dragSurface(el, { down, move, up } = {}) {
  el.style.touchAction = 'none';
  el.style.userSelect = 'none';
  el.style.webkitUserSelect = 'none';
  let active = null;
  const pos = e => {
    const r = el.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const onDown = e => {
    if (active !== null) return;             // druhý prst ignorovat
    e.preventDefault();
    active = e.pointerId;
    try { el.setPointerCapture(e.pointerId); } catch { /* nevadí */ }
    down?.(pos(e), e);
  };
  const onMove = e => {
    if (e.pointerId !== active) return;
    e.preventDefault();
    // u rychlého tahu prohlížeč posílá i mezilehlé body – ať je čára plynulá
    const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of events.length ? events : [e]) move?.(pos(ev), ev);
  };
  const onUp = e => {
    if (e.pointerId !== active) return;
    active = null;
    up?.(pos(e), e);
  };
  const block = e => e.preventDefault();      // dvojité ťuknutí = zoom, dlouhý stisk = menu
  el.addEventListener('pointerdown', onDown);
  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerup', onUp);
  el.addEventListener('pointercancel', onUp);
  el.addEventListener('contextmenu', block);
  el.addEventListener('dblclick', block);
  return () => {
    el.removeEventListener('pointerdown', onDown);
    el.removeEventListener('pointermove', onMove);
    el.removeEventListener('pointerup', onUp);
    el.removeEventListener('pointercancel', onUp);
    el.removeEventListener('contextmenu', block);
    el.removeEventListener('dblclick', block);
  };
}

// ---------- Zpětná vazba: tiché cvaknutí a krátké zavibrování ----------

let audio = null;

/** Krátký tichý zvuk (cvaknutí). Volat z dotyku – prohlížeč jinak zvuk nepustí. */
export function click(pitch = 1) {
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const t = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(660 * pitch, t);
    osc.frequency.exponentialRampToValueAtTime(330 * pitch, t + 0.08);
    gain.gain.setValueAtTime(0.06, t);              // potichu
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + 0.11);
  } catch { /* bez zvuku */ }
}

/** Krátké zavibrování (kde to telefon umí). */
export function buzz(ms = 12) {
  try { navigator.vibrate?.(ms); } catch { /* nevadí */ }
}

/** Radostná melodie na konec minihry. */
export function fanfare() {
  [1, 1.26, 1.5, 2].forEach((p, i) => setTimeout(() => click(p), i * 110));
}
