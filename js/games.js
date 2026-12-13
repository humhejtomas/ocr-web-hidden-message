// Definice her. Klíč je název hry, který hráč zadá (na velikosti písmen,
// diakritice a mezerách nezáleží: „Pižďuch“ = „pizduch“).
//
// text:        celá stránka textu tak, jak je vytištěná.
//              Tajenku označte hranatými závorkami:
//                [slovo]      – zvýrazní celé slovo
//                s[l]ovo      – zvýrazní jen jedno písmeno
//                [dvě slova]  – zvýrazní více slov najednou
//              Zalomení řádků ani interpunkce nehrají roli.
// minCoverage: (nepovinné) jaký podíl textu musí OCR poznat, aby byla
//              stránka uznána. Výchozí 0.5 = 50 %.
// solved:      (nepovinné) zpráva zobrazená po odhalení tajenky.
// hint:        (nepovinné) nápověda pro hledače: v jaké knize a na jaké straně hledat.
// theme:       (nepovinné) vizuální motiv hry, např. 'vanoce' (viz css/style.css).
//              Bez něj se použije výchozí detektivní vzhled.

export const GAMES = {
  // Tajenka z písmen: HLEDEJ U DIGESTOŘE
  'vanoce': {
    title: 'Vánoce',
    theme: 'vanoce',
    hint: 'Skrytá místa světa. Strana 134',
    solved: 'Složte zvýrazněná písmena dohromady',
    text: `
MLŽNÝ OPAR krouží údolím Apurímac, proplétá se zalesněnými svahy a zahaluje a zase odhaluje zasněžené vrcholky nad nimi. Mezi mraky je vidět i něco jiného, něco, co se do této divoké přírodní scenérie sice nehodí, a přece vzniklo v souladu s jejími obrysy. Ztracené město Choquequirao – v místní kečuánštině „kolébka ze zlata“. Ú[hled]né incké terasy z kamenného zdiva jsou rozeseté po svazích, táhnou se přes vrcholky a pronikají do j[ej]ich žlabů; z trávy vystup[u]jí stěny a rozvaliny. Ale víc – mnohem víc – z této odlehlé citadely dodnes dusí džungle, a stále tak ukrývá její tajemství…

Peruánským „ztraceným městem“ je Machu Picchu, incká tvrz v Andách znovu objevená až v roce 1911, kterou dnes navštěvuje více než milion lidí ročně. Hned za horami, asi čtyřicet kilometrů odtud, tedy na dolet kondora, se na několika svazích rozkládá další, mnohem větší incká památka, kterou ročně vidí necelých 6000 návštěvníků.

Choquequirao vzniklo koncem patnáctého století na vrcholu incké říše, přibližně ve stejnou dobu jako Machu Picchu. Obě památky jsou považovány za sesterská města: v obou stojí soubor kamenných budov kolem náměstí postaveného podle astronomických výpočtů a obě leží na strmých hřebenech nad [di]vokou řekou, obklopena úchvatnými vrcholky, jež Inkové pokládali za apus – horské bohy, ochránce lidí.

V roce 1710 Choquequirao objevil španělský průzkumník Juan Arias Díaz; v roce 1909 se u jeho rozvalin zastavil americký akademik Hiram Bin[g]ham, j[e]nž pak o dva roky později světu odhalil Machu Picchu. Ovšem zatímco archeologické vykopávky na Machu Picchu začaly téměř ihned po jeho objevení, Choquequirao – díky své rozloze a obtížně do[st]upné poloze 3000 metrů nad hladinou m[oře] – zůstalo do
`,
  },

  // Tajenka z písmen: HLEDEJ V PRAČCE
  'pizduch': {
    title: 'Pižďuch',
    theme: 'vtipy',
    hint: 'Vtipy pro děti 4. Strana 72',
    solved: 'Složte zvýrazněná písmena dohromady',
    text: `
Tři muži se ucházejí o místo u policie. K pohovoru si zavolají prvního z nich.

Policista mu dá fotografii muže, kterou si má důkladně pro[hl]édnout a říct, jakých zajímavých detailů si všiml.

Po pár minutách uchazeč prohlásí: „Ten muž má jen j[ed]no ucho.“

„To je fotka z profilu,“ upozorní ho policista a pošle ho pryč.

Druhý kandidát dostává st[ej]ný snímek se stejnou otázkou. „Ten muž má jen jedno ucho,“ prohlásí po ch[v]íli.

„To je fotka z [pr]ofilu!“ rozzuří se policist[a] a i jeho vyhodí.

Třetí kandidát si několik minut prohlíží fotku a pak odpoví: „Ten muž má kontaktní [č]očky.“

Poli[c]ista s[e] podívá do svých spisů a uznale řekne: „Správně, je vidět, že nejste takový blbec jako ti dva před vámi. Jen mi řekněte, jak jste to poznal?“

„Snadno. Těžko může nosit brýle, když má jen jedno ucho.“
`,
  },

  // Tajenka z písmen: HLEDEJ VE VANĚ
  'kuzlatko': {
    title: 'Kůzlátko',
    theme: 'kuzlatko',
    hint: 'Příběhy se šťastným koncem. Nezbedné kůzlátko. Strana 72',
    solved: 'Složte zvýrazněná písmena dohromady',
    text: `
Tým záchranářů se už shromáždil na místě, kde Harry s tetou Judy poprvé za[hl]édli kozí mámu. Harry spatřil v[ed]le Charlieho tři muže a dvě ženy. Všichni vypadali velice zaneprázdněně. Dva záchranáři drž[e]li v rukou lana a postro[j]e a další něco, co připomínalo svazek kovových kolíků a kladivo. Všechno působilo [ve]lice profesionálně.

„Ahoj!“ při[v]ít[a]l je Charlie, když se přiblížili ke skupi[ně]. „Dovolte, abych vás představil. Tohle jsou Paul a Mája. Právě oni se spustí z útesu.“

Harry se na ně ostýchavě usmál. Paul, jak si všiml, byl nejvyšší ze všech a měl hnědé, lehce prošedivělé vlasy. Mája s veselýma tmavýma očima nebyla o moc vyšší než Harry, ale určitě měla velkou sílu, když bude slaňovat dolů po útesu.

„A tohle je Helena, Nathan a Ben,“ pokračoval Charlie. „Jejich úkolem je řídit
`,
  },
};
