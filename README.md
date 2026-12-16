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
| [test.html](test.html) | Testy (otevřít v prohlížeči) – kontrolují i všechny hry v `games/` |
| [admin.html](admin.html) | **Správa her** – vytvoření a úprava hry, uložení na GitHub |
| [js/admin.js](js/admin.js), [js/secret.js](js/secret.js), [js/github.js](js/github.js) | Logika adminu, rozmístění tajenky, GitHub API |
| [js/ocr-detect.js](js/ocr-detect.js) | Odhad čísla stránky a názvu knihy z přečteného textu (admin) |
| [js/ocr.js](js/ocr.js), [js/highlight.js](js/highlight.js) | Čtení textu z fotky a kreslení zvýrazňovače (hra i admin) |
| [js/config.js](js/config.js) | Repozitář na GitHubu, kam admin ukládá |
| [js/game-types.js](js/game-types.js) | Typy her (kniha, minihry) a jejich nastavení |
| [js/minigames/](js/minigames/) | **Minihry** – každá je samostatný modul, seznam v [js/minigames/index.js](js/minigames/index.js) |
| [js/celebration.js](js/celebration.js) | Konfety na obrazovce s tajenkou po minihře |

## Přidání hry přes admin

Otevřete `admin.html` (např. `https://humhejtomas.github.io/ocr-web-hidden-message/admin.html`):

1. **Přístup na GitHub** – jednou vložte token (viz níže). Uloží se jen v tomto prohlížeči.
2. *(nepovinné)* **Existující hry** – seznam všech her (název, typ, motiv; 10 na stránku,
   hledání podle názvu a filtr podle typu, včetně filtru chybných her) s tlačítky
   *Upravit* a *Smazat*. Smazání se potvrzuje a smaže soubor hry (i její vlastní obrázek)
   přímo na GitHubu; vrátit ho jde jen z historie repozitáře.
3. **Text stránky** – vyfoťte nebo nahrajte stránku knihy, text se přečte. Opravte chyby
   (hlavně diakritiku). Najde-li na fotce číslo stránky, předvyplní ho v kroku 4.
4. **Údaje hry** – název hry (z něj vznikne název souboru), kniha (tlačítko *Vyfotit obálku*
   ji zkusí přečíst z obálky; fotka se nikam neukládá), strana, motiv,
   případně vlastní obrázek.
5. **Tajenka** – napište znění a klikněte na *Rozmístit tajenku automaticky*. Písmena se
   rozprostřou po stránce; kliknutím na písmeno v náhledu ho přesunete. Uložit jde jen tehdy,
   když označená písmena popořadě dávají tajenku.
6. **Zkouška na fotce** – ověří, že hra tajenku na fotce opravdu najde a zvýrazní.
7. **Uložit** – hra se nahraje do `games/` přímo na GitHub. Na webu se objeví za několik minut.

### GitHub token

GitHub → vpravo nahoře profil → **Settings** → **Developer settings** →
**Personal access tokens** → **Fine-grained tokens** → **Generate new token**:

- **Token name**: např. „Skryté vzkazy – admin“, **Expiration**: např. 90 dní
- **Repository access**: *Only select repositories* → `ocr-web-hidden-message`
- **Permissions** → **Repository permissions** → **Contents**: *Read and write*
  (nic dalšího není potřeba, *Metadata: Read-only* se přidá samo)
- **Generate token**, zkopírujte ho (začíná `github_pat_`) a vložte do adminu.

Token nikdy nevkládejte do kódu ani do repozitáře. Na cizím počítači ho po práci
v adminu smažte tlačítkem *Smazat token*. Když token unikne, na GitHubu ho smažte
(*Revoke*) a vytvořte nový.

## Formát hry

Každá hra je soubor v [games/](games/). Název souboru vznikne z názvu hry:
malá písmena, bez diakritiky, mezery → pomlčky („Moje hra“ → `games/moje-hra.json`).

```json
{
  "title": "Moje hra",
  "type": "kniha",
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
| `type` | Typ hry – povinné, admin ho ukládá sám. `"kniha"` = focení stránky a OCR; další typy (minihry) jsou v [js/game-types.js](js/game-types.js). Hra bez typu se neotevře |
| `book`, `page` | Nápověda „Kde hledat“ (např. „Název knihy. Strana 12“) |
| `secret` | Znění tajenky – označená místa v textu ho musí popořadě dávat (kontroluje [test.html](test.html)) |
| `theme` | Vizuální motiv – klíč z [js/themes.js](js/themes.js); bez něj (nebo neznámý) detektivní vzhled |
| `image` | Vlastní obrázek místo ilustrace motivu, např. `"games/moje-hra.jpg"` (nepovinné) |
| `solved` | Zpráva po odhalení tajenky (nepovinné) |
| `minCoverage` | Kolik textu musí OCR poznat, výchozí 0.5 = 50 % (nepovinné) |
| `text` | Text stránky; tajenku označte hranatými závorkami, odstavce oddělte `\n\n` |

### Minihry

Hra jiného typu než `kniha` nepotřebuje knihu ani focení: hráč dohraje krátkou
minihru (nejde prohrát, nic nehoní čas) a pak se mu ukáže tajenka s oslavou.
Soubor obsahuje `title`, `type`, `secret`, `theme`, `image` a `settings`:

```json
{
  "title": "Vánoční los",
  "type": "stiraci-los",
  "secret": "Hledej pod stromečkem",
  "theme": "vanoce",
  "image": null,
  "settings": { "cover": "zlato", "revealAt": 60 }
}
```

| Typ | Nastavení |
|---|---|
| `stiraci-los` – tajenku překrývá vrstva, hráč ji setře prstem | `cover`: `motiv` (barvy motivu), `zlato`, `jinovatka` (ojíněné okno); `revealAt`: po kolika % setřené plochy se zbytek odkryje (30–90, výchozí 60) |
| `pexeso` – hledání dvojic obrázků, nedá se prohrát | `pairs`: počet dvojic (3–10, výchozí 6) |
| `skladacka` – rozstříhaný obrázek, dílky se přetahují a blízko svého místa samy přichytí | `pieces`: počet dílků `4` (2 × 2), `6` (3 × 2) nebo `9` (3 × 3), výchozí 6 |
| `chytani` – shora pomalu padají obrázky, hráč na ně ťuká; co spadne, nahradí nové | `goal`: kolik chytit (`5`, `8`, `10`, `12`, `15`, `20`, výchozí 10); `decoys`: `true` = padají i jiné obrázky, které se nepočítají (nic neberou) |
| `tecky` – spojování očíslovaných teček ťukáním nebo tažením prstem; na konci se obrázek vybarví | bez nastavení; obrázek se vybere náhodně z obrázků motivu |

Obrázky pro spojování teček (hvězda, stromeček, domeček, srdce, rybka, raketa,
kůzlátko) jsou v [js/minigames/dots.js](js/minigames/dots.js). Motiv je má
ve vlastnosti `dots` v [js/themes.js](js/themes.js); admin u spojování teček
nabídne jen motivy, které nějaký obrázek mají.

Skládačka použije vlastní obrázek hry (`image`), jinak ilustraci motivu;
hra bez motivu dostane náhradní obrázek složený z ikon.

Obrázky pro pexeso a chytání jsou v [js/minigames/icons.js](js/minigames/icons.js) – sady
*základní, vánoce, příroda, moře, vesmír, sport, jídlo*, každá po 10 obrázcích.
Motiv si sadu vybere vlastností `icons` v [js/themes.js](js/themes.js)
(neznámá sada = základní).

Chybějící nebo neplatné nastavení hra nahradí výchozím. Nová minihra je modul
v `js/minigames/` s funkcí `start(kontejner, nastavení, motiv, poDokončení, hra)`
(popis v [js/minigames/index.js](js/minigames/index.js)); zapíše se do seznamu tamtéž
a v [js/game-types.js](js/game-types.js) dostane `ready: true`.

Hráč pak zadá „Moje hra“ (na velikosti písmen a diakritice nezáleží).
Odkaz, třeba do QR kódu: `https://…/?hra=Moje%20hra` – název se hráči jen předvyplní,
hru si otevře sám. QR kód ke stažení nabízí admin u každé hry (tlačítko *QR kód*).
Hru jde vytvořit i ručně (soubor nahrát do `games/`); [test.html](test.html)
zkontroluje, že označená místa dávají `secret`.

Text přepište přesně podle stránky, kterou budou hráči fotit – zalomení řádků
ani interpunkce nevadí, slova ale musí odpovídat.

## Motivy

| Klíč (`theme`) | Motiv | Částice |
|---|---|---|
| *(žádný)* | Detektivní spis (výchozí) | – |
| `vanoce` | Vánoce | sníh |
| `vtipy` | Vtipy (komiks) | – |
| `zviratka` | Zvířátka (pohádková kniha) | – |
| `zima` | Zima – sněhulák, červenka | sníh |
| `podzim` | Podzim – ježek, dýně, muchomůrka | listí |
| `jaro` | Jaro – rozkvetlý strom, tulipány, včelka | okvětní lístky |
| `leto` | Léto – slunečnice, zmrzlina, motýl | letní chmýří |
| `les` | Les – jehličnaté i listnaté stromy, sova, liška, hříbky | občas padající list |
| `more` | Moře – plachetnice, rybky, krab | bublinky |
| `vesmir` | Vesmír – raketa, planeta, ufo | blikající hvězdy |
| `pohadka` | Pohádka – zámek, duha, dráček | kouzelné jiskry |
| `hory` | Hory – vrstvené štíty se sněhem, plující mraky | – |
| `letni-sporty` | Letní sporty – moře, plavec, kolo, volejbalový míč | – |
| `nocni-pohadka` | Noční pohádka – měsíc, hrad, chaloupka | zlatý třpyt |
| `relaxace` | Relaxace – hladina s vlnkami, kameny, lístky | – |
| `rodina` | Rodina – domeček, rodiče a děti, srdíčka | – |
| `sport` | Sport – míče, branka, koš | – |
| `vareni` | Vaření – hrnec s párou, vařečky, zelenina, koření | – |
| `videohry` | Videohry – pixelový ovladač, životy, mince | neonové hvězdičky |
| `zavody` | Závody – šachovnicová vlajka, dráha, auta | – |
| `zimni-sporty` | Zimní sporty – lyže, brusle, sáně | sníh |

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
v `js/*.js` (i `js/minigames/`), `admin.html`, `tisk.html`, `test.html` a `ASSET_VERSION`
v [js/themes.js](js/themes.js) (všude stejně), aby prohlížeče nenačítaly starý kód.

## Omezení

- Texty her a tajenky jsou veřejné soubory v `games/`, zvídavý hráč je tedy může najít.
  Pro rodinnou nebo školní hru to obvykle nevadí.
- Zvýraznění jsou obdélníky rovnoběžné s okraji fotky; u hodně šikmých fotek
  budou mírně mimo.
- Rozpoznání na telefonu trvá podle výkonu zhruba 5–20 sekund.
