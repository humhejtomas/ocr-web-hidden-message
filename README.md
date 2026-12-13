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
| [js/games.js](js/games.js) | **Definice her** – sem přidáváte nové hry |
| [js/matcher.js](js/matcher.js) | Porovnání textu a výpočet zvýraznění |
| [js/app.js](js/app.js) | Uživatelské rozhraní, foto, OCR, animace zvýrazňovače |
| [tisk.html](tisk.html) | Vytiskne text hry (bez tajenky) – pro výrobu papírové stránky nebo testování |
| [test.html](test.html) | Testy porovnávací logiky (otevřít v prohlížeči) |

## Přidání hry

V [js/games.js](js/games.js) přidejte položku. Tajenku označte hranatými závorkami:

```js
'moje-hra': {
  title: 'Moje hra',
  solved: 'Přečtěte zvýrazněná slova.',   // nepovinné
  minCoverage: 0.5,                        // nepovinné
  theme: 'vanoce',                         // nepovinné – vlastní vzhled (css/style.css)
  hint: 'Název knihy. Strana 12',          // nepovinné – kde hledat
  text: `
    Celý text stránky, [slovo] se zvýrazní celé,
    ve slově s[l]ovo jen jedno písmeno, [dvě slova] obě.
  `,
},
```

Hráč pak zadá „Moje hra“ (na velikosti písmen a diakritice nezáleží).
Přímý odkaz, třeba do QR kódu: `https://…/?hra=moje-hra`.

Text přepište přesně podle stránky, kterou budou hráči fotit – zalomení řádků
ani interpunkce nevadí, slova ale musí odpovídat.

## Spuštění lokálně

Stránka používá ES moduly, takže ji nestačí otevřít jako soubor – je potřeba
jakýkoliv lokální webový server, např. rozšíření **Live Server** ve VS Code,
nebo `npx serve` / `python -m http.server`.

Pro ladění přidejte do adresy `?debug`, zobrazí se procento shody a rozpoznaný text.

## Nasazení

Fotoaparát přes `<input capture>` funguje i bez HTTPS, ale na mobilu je stejně
potřeba web někde vystavit. Nejjednodušší je **GitHub Pages**: v nastavení
repozitáře → Pages → Deploy from branch → `main` / root.

## Omezení

- Texty her a tajenky jsou ve zdrojovém kódu, zvídavý hráč je tedy může najít.
  Pro rodinnou nebo školní hru to obvykle nevadí.
- Zvýraznění jsou obdélníky rovnoběžné s okraji fotky; u hodně šikmých fotek
  budou mírně mimo.
- Rozpoznání na telefonu trvá podle výkonu zhruba 5–20 sekund.
