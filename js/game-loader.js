// Načítání her ze souborů games/<nazev>.json.
import { normalizeName } from './matcher.js?v=20261232';
import { GAME_TYPES, BOOK } from './game-types.js?v=20261232';

export class GameNotFoundError extends Error {}

/** Hra existuje, ale nejde spustit (chybí nebo nesedí typ, minihra není hotová). */
export class GameTypeError extends Error {}

/**
 * Zkontroluje typ a povinná pole hry. Vyhodí GameTypeError nebo Error
 * s hláškou pro hráče; nic nedomýšlí (hra bez "type" je chybná).
 */
export function validateGame(game) {
  const type = GAME_TYPES[game.type];
  if (!game.type) throw new GameTypeError('Soubor hry nemá vyplněný typ hry. Ať ho správce hry v administraci uloží znovu.');
  if (!type) throw new GameTypeError(`Takový typ hry („${game.type}“) neznáme. Možná je potřeba obnovit stránku.`);
  if (!type.ready) throw new GameTypeError(`Tahle hra (${type.name}) se teprve připravuje. Zkus to prosím později.`);
  if (game.type === BOOK) {
    if (typeof game.text !== 'string' || !game.text.trim()) throw new Error('Soubor hry neobsahuje text stránky.');
  } else if (typeof game.secret !== 'string' || !game.secret.trim()) {
    throw new Error('Soubor hry neobsahuje tajenku.');
  }
}

/** Název hry → název souboru bez přípony: „Kůzlátko“ → „kuzlatko“. */
export function gameSlug(name) {
  return normalizeName(name || '');
}

/**
 * Načte hru podle názvu, který zadal hráč.
 * Vyhodí GameNotFoundError, když hra neexistuje; jinou chybu při výpadku sítě.
 * check: false = nekontrolovat typ (admin musí umět načíst i chybnou hru, aby ji opravil).
 */
export async function loadGame(name, { check = true } = {}) {
  const slug = gameSlug(name);
  if (!slug) throw new GameNotFoundError();

  let res;
  try {
    // no-store: nová nebo upravená hra se nesmí schovat v mezipaměti prohlížeče
    res = await fetch(`games/${slug}.json`, { cache: 'no-store' });
  } catch {
    throw new Error('Nepodařilo se spojit se serverem. Jste online?');
  }
  if (res.status === 404) throw new GameNotFoundError();
  if (!res.ok) throw new Error(`Hru se nepodařilo načíst (chyba ${res.status}).`);

  let game;
  try {
    game = await res.json();
  } catch {
    throw new Error('Soubor hry je poškozený.');
  }
  if (!game || typeof game !== 'object') throw new Error('Soubor hry je poškozený.');
  if (check) validateGame(game);
  game.slug = slug;
  return game;
}

/** Nápověda „Kde hledat“: „Název knihy. Strana 72“. */
export function gameHint(game) {
  const book = (game.book || '').trim().replace(/\.+$/, '');
  const parts = [];
  if (book) parts.push(book);
  if (game.page) parts.push(`Strana ${game.page}`);
  return parts.join('. ');
}
