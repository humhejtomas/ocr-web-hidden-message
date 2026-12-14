# Skryté vzkazy – odhalování skrytých zpráv ve vyfoceném textu

Jednoduchá webová hra pro mobil. Hráč zadá název hry a vyfotí stránku textu.
Pokud web pozná, že jde o tu správnou stránku, vysvítí v ní tajenku (slova nebo
jednotlivá písmena), jako by ji někdo označil zvýrazňovačem.

## Jak to funguje

- Čistě statický web: HTML + JavaScript, bez serveru.
- Text z fotky čte [Tesseract.js](https://github.com/naptha/tesseract.js) přímo
  v telefonu (česká jazyková data se stáhnou při prvním použití, pak se načítají
  z mezipaměti prohlížeče). Fotky nikam neodcházejí.
- Rozpoznaná slova se porovnají se vzorovým textem hry. Porovnání je tolerantní:
  ignoruje diakritiku, interpunkci, zalomení řádků, překlepy OCR, text navíc
  (záhlaví, čísla stran) i slova rozdělená spojovníkem.
- Pokud OCR pozná aspoň 50 % textu (dá se nastavit), stránka je uznána a místa
  tajenky se zvýrazní na fotce podle pozic, které vrátilo OCR.

## Struktura

| Soubor | Co dělá |
|---|---|
| [index.html](index.html) | Aplikace pro hráče |
| [games/](games/) | **Hry** – každá hra je jeden soubor `<nazev>.json` |
| [js/game-loader.js](js/game-loader.js) | Načtení hry podle názvu, nápověda „Kde hledat“ |
| [js/matcher.js](js/matcher.js) | Porovnání textu a výpočet zvýraznění |
| [js/app.js](js/app.js) | Uživatelské rozhraní, foto, OCR, animace zvýrazňovače |
| [js/themes.js](js/themes.js) | **Motivy** – barvy, písma, tvar karet, ilustrace a částice |
| [js/particles.js](js/particles.js) | Efekt padajících částic (sníh, listí, okvětní lístky, bubliny, hvězdy) |
| [themes/](themes/) | Ilustrace motivů (SVG) |
| [tisk.html](tisk.html) | Vytiskne text hry (bez tajenky) – pro výrobu papírové stránky nebo testování |
| [test.html](test.html) | Testy porovnávací logiky (otevřít v prohlížeči) |

## Přidání hry

Každá hra je soubor v [games/](games/). Název souboru vznikne z názvu hry:
malá písmena, bez diakritiky, mezery → pomlčky („Moje hra“ → `games/moje-hra.json`).

```json
{
  "title": "Moje hra",
  "book": "Název knihy",
  "page": 12,
  "secret": "Hledej ve skříni",
  "theme": "vanoce",
  "image": null,
  "solved": "Složte zvýrazněná písmena dohromady",
  "text": "Celý text stránky, [slovo] se zvýrazní celé,\nve slově s[l]ovo jen jedno písmeno, [dvě slova] obě."
}
```

| Pole | Význam |
|---|---|
| `title` | Název hry, jak se zobrazí hráči |
| `book`, `page` | Nápověda „Kde hledat“ (např. „Název knihy. Strana 12“) |
| `secret` | Znění tajenky – označená místa v textu ho musí popořadě dávat (kontroluje [test.html](test.html)) |
| `theme` | Vizuální motiv – klíč z [js/themes.js](js/themes.js); bez něj (nebo neznámý) detektivní vzhled |
| `image` | Vlastní obrázek místo ilustrace motivu, např. `"games/moje-hra.jpg"` (nepovinné) |
| `solved` | Zpráva po odhalení tajenky (nepovinné) |
| `minCoverage` | Kolik textu musí OCR poznat, výchozí 0.5 = 50 % (nepovinné) |
| `text` | Text stránky; tajenku označte hranatými závorkami, odstavce oddělte `\n\n` |

Hráč pak zadá „Moje hra“ (na velikosti písmen a diakritice nezáleží).
Přímý odkaz, třeba do QR kódu: `https://…/?hra=moje-hra`.
Novou hru přidejte i do seznamu `PUBLISHED` v [test.html](test.html), ať se kontroluje.

Text přepište přesně podle stránky, kterou budou hráči fotit – zalomení řádků
ani interpunkce nevadí, slova ale musí odpovídat.

## Motivy

Motiv je položka v [js/themes.js](js/themes.js) + ilustrace `themes/<motiv>.svg`.
Ruční CSS není potřeba:

```js
podzim: {
  name: 'Podzim',                       // název pro výběr v adminu
  art: 'themes/podzim.svg',             // ilustrace
  style: 'soft',                        // tvar karet: soft | comic | storybook
  bar: '#5c3d2e',                       // barva lišty prohlížeče na mobilu
  vars: {                               // barvy a písma (CSS proměnné)
    'page-bg': 'linear-gradient(180deg, #5c3d2e, #a0522d)',
    'page-fg': '#fff8ee', 'card': '#fffaf0', 'ink': '#3b2a20', 'accent': '#d9480f',
  },
  particles: { type: 'leaf', count: 18 }, // snow | leaf | petal | bubble | star, nebo null
},
```

Částice mají rozumné výchozí hodnoty podle typu; přepsat jde `count`, `colors`,
`size`, `speed`, `direction` (`down` / `up` / `none`), `sway` a `opacity`
(viz [js/particles.js](js/particles.js)). Kvůli slabším telefonům je jich nejvýš 60,
při focení a čtení textu se zastaví a s vypnutými animacemi v telefonu stojí.

## Spuštění lokálně

Stránka používá ES moduly, takže ji nestačí otevřít jako soubor – je potřeba
jakýkoliv lokální webový server, např. rozšíření **Live Server** ve VS Code,
nebo `npx serve` / `python -m http.server`.

Pro ladění přidejte do adresy `?debug`, zobrazí se procento shody a rozpoznaný text.

## Nasazení

Fotoaparát přes `<input capture>` funguje i bez HTTPS, ale na mobilu je stejně
potřeba web někde vystavit. Nejjednodušší je **GitHub Pages**: v nastavení
repozitáře → Pages → Deploy from branch → `main` / root.

Soubor `.nojekyll` vypíná sestavování přes Jekyll – web se jen zkopíruje, nasazení
je rychlejší. Hry se načítají s `cache: 'no-store'`; GitHub Pages ale soubory drží
až 10 minut ve své mezipaměti, takže nová hra se může objevit se zpožděním.
Při změně kódu zvyšte verzi `?v=…` v [index.html](index.html) i v importech
v `js/*.js`, `tisk.html` a `test.html`, aby prohlížeče nenačítaly starý kód.

## Omezení

- Texty her a tajenky jsou veřejné soubory v `games/`, zvídavý hráč je tedy může najít.
  Pro rodinnou nebo školní hru to obvykle nevadí.
- Zvýraznění jsou obdélníky rovnoběžné s okraji fotky; u hodně šikmých fotek
  budou mírně mimo.
- Rozpoznání na telefonu trvá podle výkonu zhruba 5–20 sekund.
