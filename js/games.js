// Definice her. Klíč je název hry, který hráč zadá (na velikosti písmen,
// diakritice a mezerách nezáleží: „Jarní výlet“ = „jarni-vylet“).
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

export const GAMES = {
  'jarni-vylet': {
    title: 'Jarní výlet',
    solved: 'Přečtěte zvýrazněná slova popořadě.',
    text: `
Bylo krásné jarní ráno a celá třída se chystala na výlet do hor. Paní
učitelka nám rozdala mapy a řekla: „[Hledej] cestu sám, ale drž se
skupiny.“ Šli jsme přes louku, kolem rybníka a potom dlouho lesem.
U kapličky [pod] kopcem jsme si dali svačinu a chvíli odpočívali.
Nedaleko stála chalupa se [starou] doškovou střechou a před ní rostl
mohutný strom. Pod tou [lípou] prý kdysi odpočíval sám král, když
projížděl krajem se svou družinou. Petr tvrdil, že je to jen pověst,
ale Jana se nedala přesvědčit a celou cestu zpátky vymýšlela, co
všechno tu král asi zažil. Domů jsme se vrátili unavení, ale šťastní.
`,
  },

  'dedeckuv-pribeh': {
    title: 'Dědečkův příběh',
    solved: 'Složte zvýrazněná písmena dohromady.',
    text: `
[K]aždý večer sedával dědeček na lavičce před domem a díval se, jak
slunce zapadá za kopce. Rád nám vyprávěl o ve[l]kých dobrodružstvích,
která zažil jako mladý námořník. Nejraději jsme poslouchali příběh
o ostrově, kde prý zakopal truhlu plnou zlata. Nikdo nevěděl, jestli
je to pravda. Babička se vždycky jen usmála a řekla, že dědeček má
bujnou fantazii. Jednou nám ale tiše prozradil, že mapa k pokladu je
ukrytá v b[í]lé krabici na půdě a že až přijde ten správný [č]as,
ukáže nám ji. Od té doby jsme na půdu chodili každý den a hledali.
`,
  },

  'kniha': {
    title: 'Kniha',
    solved: 'Přečtěte zvýrazněná slova',
    text: `
Někdy si říkám, jestli jsou lidé jediní živí tvorové, kteří se někdy uvnitř cítí prázdní.

Nechápu, jak moje tělo může být plné věcí, kterých těla plná bývají – kostí a svalů a krve a orgánů –, a přitom mi hrudník někdy připadá tak prázdný. Jako by mi někdo křičel do pusy a ten zvuk se ve mně rozléhal s ozvěnou.

Už jsem se tak cítila pár týdnů. Doufala jsem, že to přejde, protože mi začínalo dělat starosti, co vlastně tu prázdnotu vyvolává. [Mám] bezvadného přítele, se kterým chodím už dva roky. Když nepočítám občasné výstřelky v důsledku pubertální nezralosti (obvykle vyvolané alkoholem), je Chris ten nejlepší kluk, jakého si holka může přát. Zábavný, atraktivní, miluje svou mámu, má životní [cíle]. Nechápu, jak by mohl mít s tou mou prázdnotou něco společného.

A pak je tady Jenny. Moje mladší sestřička – a moje nejlepší kamarádka. Vím, že ta za tu prázdnotu nemůže. Jsem šťastná, že ji mám, i když jsme každá úplně jiná. Jenny je společenská, spontánní, hlučná, pro její smích bych zabíjela. Já jsem mnohem tišší, a když se směju, většinou je to nucené.

Často mezi sebou vtipkujeme, že nebýt sestry, asi bychom se kvůli všem těm odlišnostem nesnášely.
`,
  },

  // Tajenka z písmen: HLEDEJ U DIGESTOŘE
  'vanoce': {
    title: 'Vánoce',
    solved: 'Složte zvýrazněná písmena dohromady',
    text: `
Stockholm, elegantní a živé [h]lavní město Švédska, je od ruchu pařížského Gare du Nord sice da[l]eko, avšak řada rychlých spojů přes Dánsko, Německo a B[e]lgii cestování mezi Švé[d]skem a Francií usnadňuje.

Na opačném konci této osy leží Barc[e]lona, která je francouzskému hlavnímu městu geograficky blíže – a cítí se [j]eště blíž díky přímému spojení vlaky TGV, které [u]rychlují trasu cestujícím z Paříže na jih směrem ke Středozemnímu moři i do Katalánska a jeho hlavního města.

Dejte si však pozor, abyste příliš nespěchali jen proto, že to lze – tak velká cesta po Evropě by se měla o[d]víjet pomalu a vlaky na této trase lákají cestující s dostatkem času, aby zpomalili a v méně uspěchaném tempu nasával[i] atmosféru skvělých měst, ohromných lesů, velkých řek a obrovských horských pásem. Tři města – Kodaň, Hamburk a Brémy – se nacházejí relativně blízko Stockholmu a představují to nejlepší ze severoevropského života, navíc je zde ještě i dlouhý seznam neodolatelných vedlejších výletů, které vás zdrží při průjezdu Nizozemskem a Bel[g]ií a vedle světově proslulých destinací, jako jsou například Amst[e]rdam a Bruggy, vás zavedou i do nečekaných, méně známých mí[s]t.

Když se konečně dos[t]anete do Paříže, nabízí se více tras spojujících toto město s jihem Francie a Středozemním mořem, přičemž lze využít jak vysokorychlostní, tak pomalejší vlaky. Na některých trasách je tolik zajímavostí, že dělat jednu poznávací zastávku za druhou je téměř p[o]vinností. Za zvážení zejména stojí odklonit se od hlavního směru trasy a zamířit na jih k Pyrenejím p[ř]es Toulouse a další zajímavé body na trase. Starobylými vesnicemi a ještě staršími horami zde vede stará evropská změť železnic s různými průjezdnými průřezy, kde se vozy kodrcají po prastarých kol[e]jích.
`,
  },
};
