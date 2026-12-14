// Načítání her ze souborů games/<nazev>.json.
import { normalizeName } from './matcher.js?v=20261217';

export class GameNotFoundError extends Error {}

/** Název hry → název souboru bez přípony: „Kůzlátko“ → „kuzlatko“. */
export function gameSlug(name) {
  return normalizeName(name || '');
}

/**
 * Načte hru podle názvu, který zadal hráč.
 * Vyhodí GameNotFoundError, když hra neexistuje; jinou chybu při výpadku sítě.
 */
export async function loadGame(name) {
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
  if (!game || typeof game.text !== 'string' || !game.text.trim()) {
    throw new Error('Soubor hry neobsahuje text stránky.');
  }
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
