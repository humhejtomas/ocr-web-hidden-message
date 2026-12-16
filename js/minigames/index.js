// Seznam miniher. Každá minihra je samostatný modul se společným rozhraním:
//
//   export const hint = 'Krátký pokyn pro hráče';
//   export function start(container, settings, theme, onDone, game) → { stop() }
//
//   container – prázdný prvek, do kterého minihra kreslí
//   settings  – nastavení z JSONu hry (zkontrolované, s výchozími hodnotami)
//   theme     – motiv hry z js/themes.js s doplněným id (nebo { id: null })
//               (barvy jsou v CSS proměnných, viz common.js → themeColors)
//   onDone()  – minihra ji zavolá jednou, až ji hráč dokončí
//   game      – celá hra (např. stírací los potřebuje tajenku pod vrstvou)
//   stop()    – úklid při odchodu ze hry (posluchače, časovače, animace)
//
// Modul se načte až při spuštění hry, hráč knihy ho nestahuje.

const MODULES = {
  'stiraci-los': () => import('./stiraci-los.js?v=20261232'),
  pexeso: () => import('./pexeso.js?v=20261232'),
  skladacka: () => import('./skladacka.js?v=20261232'),
  chytani: () => import('./chytani.js?v=20261232'),
  tecky: () => import('./tecky.js?v=20261232'),
};

/** Má typ hry hotový modul? */
export const hasMinigame = type => !!MODULES[type];

/** Načte modul minihry (pro test a pro spuštění). */
export async function loadMinigame(type) {
  const load = MODULES[type];
  if (!load) throw new Error(`Minihra „${type}“ neexistuje.`);
  return load();
}
