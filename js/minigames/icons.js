// Knihovna obrázků pro minihry (pexeso, chytání). Vlastní jednoduché SVG
// kreslené z tvarů, plocha 64 × 64. Motiv si vybere sadu vlastností `icons`
// v js/themes.js; neznámá nebo chybějící sada = základní.
// Každá sada má aspoň 10 obrázků (nejvíc dvojic v pexesu).
//
// Položka: [id, popis pro čtečku obrazovky, vnitřek <svg>]

const STAR = '32,9 37.9,24.9 54.8,25.6 41.5,36.1 46.1,52.4 32,43 17.9,52.4 22.5,36.1 9.2,25.6 26.1,24.9';

export const ICON_SETS = {
  zakladni: {
    name: 'Základní',
    icons: [
      ['srdce', 'Srdce', `<path d="M32 55C11 41 5 27 11 18c6-8 16-7 21 2 5-9 15-10 21-2 6 9 0 23-21 37z" fill="#e8445a"/><ellipse cx="20" cy="24" rx="4" ry="6" fill="#fff" opacity=".45" transform="rotate(-30 20 24)"/>`],
      ['hvezda', 'Hvězda', `<polygon points="${STAR}" fill="#ffc93c" stroke="#e09b00" stroke-width="3" stroke-linejoin="round"/>`],
      ['korunka', 'Korunka', `<path d="M10 46 14 19 24 32 32 13 40 32 50 19 54 46z" fill="#f5c542" stroke="#d49a1c" stroke-width="2" stroke-linejoin="round"/><rect x="9" y="45" width="46" height="8" rx="3" fill="#e0a52a"/><circle cx="32" cy="38" r="4" fill="#e63946"/><circle cx="20" cy="40" r="3" fill="#3a86ff"/><circle cx="44" cy="40" r="3" fill="#3a86ff"/>`],
      ['balonek', 'Balónek', `<path d="M32 47q-6 6 0 10t0 7" fill="none" stroke="#777" stroke-width="2"/><ellipse cx="32" cy="26" rx="15" ry="18" fill="#3fa7e8"/><polygon points="29,45 35,45 32,48" fill="#2b86c5"/><ellipse cx="26" cy="19" rx="4" ry="6" fill="#fff" opacity=".5"/>`],
      ['destnik', 'Deštník', `<path d="M32 32v18q0 6-6 6t-5-5" fill="none" stroke="#555" stroke-width="3.5" stroke-linecap="round"/><path d="M7 33a25 24 0 0 1 50 0q-4-4-8 0-4-4-8.5 0-4-4-8.5 0-4-4-8.5 0-4-4-8.5 0-4-4-8 0z" fill="#9b5de5"/><path d="M32 9q-8 10-8.5 24M32 9q8 10 8.5 24" fill="none" stroke="#7b3fc4" stroke-width="2"/>`],
      ['duha', 'Duha', `<g fill="none" stroke-width="5.5"><path d="M9 46a23 23 0 0 1 46 0" stroke="#e63946"/><path d="M14.5 46a17.5 17.5 0 0 1 35 0" stroke="#ffb703"/><path d="M20 46a12 12 0 0 1 24 0" stroke="#3a86ff"/></g><g fill="#fff" stroke="#c9d6e3" stroke-width="1.5"><circle cx="11" cy="48" r="6"/><circle cx="18" cy="50" r="5"/><circle cx="53" cy="48" r="6"/><circle cx="46" cy="50" r="5"/></g>`],
      ['klic', 'Klíč', `<circle cx="19" cy="32" r="10" fill="none" stroke="#d4a017" stroke-width="6"/><rect x="28" y="29" width="27" height="6" rx="2" fill="#d4a017"/><rect x="44" y="34" width="4.5" height="9" rx="1" fill="#d4a017"/><rect x="50.5" y="34" width="4.5" height="6" rx="1" fill="#d4a017"/>`],
      ['zmrzlina', 'Zmrzlina', `<polygon points="21,31 43,31 32,59" fill="#e2a35b"/><path d="M24 37l13 13M29 33l11 11M40 37 27 50M35 33 24 44" stroke="#c4843d" stroke-width="1.5"/><circle cx="32" cy="24" r="12" fill="#ff8fb1"/><circle cx="25" cy="28" r="7" fill="#ff8fb1"/><circle cx="39" cy="28" r="7" fill="#ff8fb1"/><circle cx="33" cy="10" r="4" fill="#d62839"/>`],
      ['kytka', 'Kytička', `<path d="M32 36v22" stroke="#4caf50" stroke-width="4" stroke-linecap="round"/><ellipse cx="40" cy="49" rx="7" ry="3.5" fill="#4caf50" transform="rotate(-30 40 49)"/><g fill="#ff7aa8"><circle cx="32" cy="15" r="7.5"/><circle cx="42.5" cy="22.6" r="7.5"/><circle cx="38.5" cy="35" r="7.5"/><circle cx="25.5" cy="35" r="7.5"/><circle cx="21.5" cy="22.6" r="7.5"/></g><circle cx="32" cy="26" r="6.5" fill="#ffd23f"/>`],
      ['kostka', 'Hrací kostka', `<rect x="11" y="11" width="42" height="42" rx="9" fill="#fff" stroke="#3b3b3b" stroke-width="3"/><g fill="#3b3b3b"><circle cx="22" cy="22" r="4"/><circle cx="42" cy="22" r="4"/><circle cx="32" cy="32" r="4"/><circle cx="22" cy="42" r="4"/><circle cx="42" cy="42" r="4"/></g>`],
    ],
  },

  vanoce: {
    name: 'Vánoce',
    icons: [
      ['stromecek', 'Stromeček', `<rect x="28" y="52" width="8" height="8" fill="#8b5a2b"/><g fill="#2e8b57"><polygon points="32,10 45,28 19,28"/><polygon points="32,19 49,41 15,41"/><polygon points="32,29 54,54 10,54"/></g><polygon points="32,3 34.4,8 39.5,8.4 35.6,11.6 36.8,16.6 32,14 27.2,16.6 28.4,11.6 24.5,8.4 29.6,8" fill="#ffd23f"/><circle cx="26" cy="35" r="2.5" fill="#e63946"/><circle cx="38" cy="45" r="2.5" fill="#ffd23f"/><circle cx="24" cy="49" r="2.5" fill="#3a86ff"/><circle cx="36" cy="25" r="2.5" fill="#ffd23f"/>`],
      ['banka', 'Vánoční ozdoba', `<circle cx="32" cy="13" r="3.5" fill="none" stroke="#b08d1a" stroke-width="2"/><rect x="26.5" y="16" width="11" height="7" rx="2" fill="#c9a227"/><circle cx="32" cy="39" r="18" fill="#d62839"/><path d="M15 37q4-4 8.5 0t8.5 0 8.5 0 8.5 0" fill="none" stroke="#fff" stroke-width="3"/><ellipse cx="25" cy="31" rx="3.5" ry="5" fill="#fff" opacity=".4" transform="rotate(30 25 31)"/>`],
      ['darek', 'Dárek', `<rect x="12" y="27" width="40" height="28" rx="2" fill="#2a9d8f"/><rect x="10" y="20" width="44" height="9" rx="2" fill="#23867a"/><rect x="29" y="20" width="6" height="35" fill="#ffd23f"/><ellipse cx="25" cy="16" rx="8" ry="5" fill="none" stroke="#ffd23f" stroke-width="4" transform="rotate(20 25 16)"/><ellipse cx="39" cy="16" rx="8" ry="5" fill="none" stroke="#ffd23f" stroke-width="4" transform="rotate(-20 39 16)"/>`],
      ['zvonek', 'Zvoneček', `<circle cx="32" cy="12" r="3.5" fill="none" stroke="#c98a0b" stroke-width="2.5"/><path d="M18 44c0-17 4-28 14-28s14 11 14 28l5 5H13z" fill="#f2b632"/><circle cx="32" cy="53" r="4.5" fill="#c98a0b"/><path d="M22 30q10-4 20 0" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/><path d="M32 18l-9-5v10zM32 18l9-5v10z" fill="#d62839"/><circle cx="32" cy="18" r="2.5" fill="#a4161a"/>`],
      ['snehulak', 'Sněhulák', `<circle cx="32" cy="45" r="14" fill="#fff" stroke="#b8c9d9" stroke-width="2"/><circle cx="32" cy="23" r="10" fill="#fff" stroke="#b8c9d9" stroke-width="2"/><rect x="22" y="31" width="20" height="5" rx="2.5" fill="#e63946"/><circle cx="28.5" cy="21" r="1.8" fill="#333"/><circle cx="35.5" cy="21" r="1.8" fill="#333"/><polygon points="32,24 40,26 32,27.5" fill="#f77f00"/><circle cx="32" cy="42" r="1.8" fill="#333"/><circle cx="32" cy="49" r="1.8" fill="#333"/><rect x="24" y="8" width="16" height="6" rx="1" fill="#333"/><rect x="21" y="13" width="22" height="3" rx="1.5" fill="#333"/>`],
      ['svicka', 'Svíčka', `<path d="M32 6c5 6 6 10 3.5 13.5a4.5 4.5 0 0 1-7 0C26 16 27 12 32 6z" fill="#ffb703"/><path d="M32 12c2 3 2.5 5 1 6.5a1.6 1.6 0 0 1-2 0c-1.5-1.5-1-3.5 1-6.5z" fill="#fff3b0"/><path d="M32 20v5" stroke="#333" stroke-width="2"/><rect x="24" y="25" width="16" height="31" rx="3" fill="#e63946"/><rect x="27" y="28" width="3" height="24" rx="1.5" fill="#fff" opacity=".35"/><ellipse cx="32" cy="57" rx="14" ry="3.5" fill="#2e8b57"/>`],
      ['hulka', 'Cukrová hůlka', `<path d="M40 58V22a9 9 0 0 0-18 0" fill="none" stroke="#c9ccd1" stroke-width="11" stroke-linecap="round"/><path d="M40 58V22a9 9 0 0 0-18 0" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M40 58V22a9 9 0 0 0-18 0" fill="none" stroke="#d62839" stroke-width="8" stroke-dasharray="5 6"/>`],
      ['vlocka', 'Sněhová vločka', `<g stroke="#4ea8de" stroke-width="4" stroke-linecap="round" fill="none"><path d="M32 8v48M26 13l6 6 6-6M26 51l6-6 6 6"/><path d="M32 8v48M26 13l6 6 6-6M26 51l6-6 6 6" transform="rotate(60 32 32)"/><path d="M32 8v48M26 13l6 6 6-6M26 51l6-6 6 6" transform="rotate(-60 32 32)"/></g>`],
      ['puncocha', 'Punčocha', `<path d="M24 14h18v22l4 6c5 8-1 16-9 14l-15-4c-8-2-8-12 0-14l2-2z" fill="#d62839"/><rect x="21" y="7" width="24" height="10" rx="3" fill="#fff" stroke="#e6d5d5" stroke-width="1.5"/><circle cx="33" cy="44" r="3" fill="#fff" opacity=".7"/>`],
      ['pernicek', 'Perníček', `<g stroke="#b5651d" stroke-width="11" stroke-linecap="round"><path d="M32 28v14M18 33h28M32 42l-9 12M32 42l9 12"/></g><circle cx="32" cy="17" r="10" fill="#b5651d"/><circle cx="28.5" cy="15.5" r="1.8" fill="#fff"/><circle cx="35.5" cy="15.5" r="1.8" fill="#fff"/><path d="M28 20q4 3 8 0" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><circle cx="32" cy="32" r="2" fill="#fff"/><circle cx="32" cy="39" r="2" fill="#fff"/><path d="M14 31v4M50 31v4" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`],
    ],
  },

  priroda: {
    name: 'Příroda',
    icons: [
      ['list', 'List', `<path d="M32 57C12 45 12 19 32 7c20 12 20 38 0 50z" fill="#6abf4b"/><path d="M32 13v44M32 26l-7-5M32 34l8-6M32 42l-8-6" stroke="#3f8f2b" stroke-width="2.5" stroke-linecap="round" fill="none"/>`],
      ['houba', 'Houba', `<rect x="24.5" y="32" width="15" height="22" rx="6" fill="#f5ead0" stroke="#dccfae" stroke-width="1.5"/><path d="M8 35C8 16 56 16 56 35z" fill="#d62839"/><circle cx="22" cy="27" r="3.5" fill="#fff"/><circle cx="36" cy="22" r="3" fill="#fff"/><circle cx="45" cy="30" r="3" fill="#fff"/><circle cx="31" cy="31" r="2.2" fill="#fff"/>`],
      ['zalud', 'Žalud', `<ellipse cx="32" cy="38" rx="13" ry="16" fill="#c68642"/><path d="M17 30c0-9 7-13 15-13s15 4 15 13z" fill="#8b5a2b"/><path d="M21 25h22M19 29h26" stroke="#6e4420" stroke-width="1.5"/><path d="M32 17q1-7 6-9" fill="none" stroke="#6e4420" stroke-width="3" stroke-linecap="round"/><ellipse cx="27" cy="40" rx="3" ry="6" fill="#fff" opacity=".25"/>`],
      ['motyl', 'Motýl', `<g fill="#ff9f1c"><ellipse cx="20" cy="24" rx="12" ry="10" transform="rotate(-25 20 24)"/><ellipse cx="44" cy="24" rx="12" ry="10" transform="rotate(25 44 24)"/></g><g fill="#ffbf69"><ellipse cx="22" cy="43" rx="9" ry="7.5" transform="rotate(20 22 43)"/><ellipse cx="42" cy="43" rx="9" ry="7.5" transform="rotate(-20 42 43)"/></g><circle cx="19" cy="24" r="3.5" fill="#fff" opacity=".7"/><circle cx="45" cy="24" r="3.5" fill="#fff" opacity=".7"/><ellipse cx="32" cy="34" rx="3.5" ry="16" fill="#4a3b31"/><path d="M31 19q-4-8-9-10M33 19q4-8 9-10" fill="none" stroke="#4a3b31" stroke-width="2" stroke-linecap="round"/>`],
      ['beruska', 'Beruška', `<path d="M20 22a12 10 0 0 1 24 0z" fill="#2b2b2b"/><circle cx="32" cy="38" r="18" fill="#e63946"/><path d="M32 20v36" stroke="#2b2b2b" stroke-width="2.5"/><g fill="#2b2b2b"><circle cx="23" cy="32" r="3.5"/><circle cx="41" cy="32" r="3.5"/><circle cx="24" cy="45" r="3"/><circle cx="40" cy="45" r="3"/></g><circle cx="27" cy="17" r="1.8" fill="#fff"/><circle cx="37" cy="17" r="1.8" fill="#fff"/>`],
      ['strom', 'Strom', `<rect x="28" y="38" width="8" height="20" rx="2" fill="#8b5a2b"/><g fill="#4caf50"><circle cx="32" cy="22" r="14"/><circle cx="20" cy="32" r="10"/><circle cx="44" cy="32" r="10"/><circle cx="32" cy="35" r="10"/></g><circle cx="25" cy="18" r="4" fill="#7ccf63"/><circle cx="40" cy="28" r="2.5" fill="#e63946"/><circle cx="24" cy="34" r="2.5" fill="#e63946"/>`],
      ['slunce', 'Sluníčko', `<g stroke="#ffb703" stroke-width="4.5" stroke-linecap="round"><path d="M32 5v9M32 50v9M5 32h9M50 32h9M12.9 12.9l6.4 6.4M44.7 44.7l6.4 6.4M12.9 51.1l6.4-6.4M44.7 19.3l6.4-6.4"/></g><circle cx="32" cy="32" r="13" fill="#ffcf33"/><circle cx="27.5" cy="30" r="1.8" fill="#8a5a00"/><circle cx="36.5" cy="30" r="1.8" fill="#8a5a00"/><path d="M27 35q5 4 10 0" fill="none" stroke="#8a5a00" stroke-width="2" stroke-linecap="round"/>`],
      ['ptacek', 'Ptáček', `<path d="M14 36c0-12 9-20 20-20 9 0 14 6 14 13l8 3-8 3c-2 10-11 16-22 15-7-1-12-6-12-14z" fill="#4ea8de"/><path d="M48 29l9 3-9 3z" fill="#f77f00"/><path d="M20 38q8-10 18-3-6 10-18 3z" fill="#2b86c5"/><circle cx="40" cy="26" r="2.3" fill="#222"/><path d="M14 37l-8-6 2 10z" fill="#2b86c5"/><path d="M28 50v7M34 50v7" stroke="#f77f00" stroke-width="2.5" stroke-linecap="round"/>`],
      ['jablko', 'Jablko', `<path d="M32 18c-6-4-20-3-20 13 0 14 9 25 15 25 3 0 3-2 5-2s2 2 5 2c6 0 15-11 15-25 0-16-14-17-20-13z" fill="#e63946"/><path d="M32 18q-1-8 4-11" fill="none" stroke="#6e4420" stroke-width="3" stroke-linecap="round"/><path d="M34 12q8-6 13 0-7 5-13 0z" fill="#4caf50"/><ellipse cx="21" cy="29" rx="3" ry="6" fill="#fff" opacity=".35"/>`],
      ['snek', 'Šnek', `<path d="M6 52h44c6 0 8-4 8-8V34" fill="none" stroke="#a3c585" stroke-width="8" stroke-linecap="round"/><path d="M54 31l-3-8M60 31l2-8" stroke="#7d9e62" stroke-width="2" stroke-linecap="round"/><circle cx="51" cy="22" r="2" fill="#4a3b31"/><circle cx="62" cy="22" r="2" fill="#4a3b31"/><circle cx="28" cy="34" r="16" fill="#e9a03b"/><path d="M28 34m-3 0a3 3 0 1 1 6 0 6 6 0 1 1-12 0 9 9 0 1 1 18 0 12 12 0 1 1-24 0" fill="none" stroke="#a6651c" stroke-width="2.5"/>`],
    ],
  },

  more: {
    name: 'Moře',
    icons: [
      ['rybka', 'Rybka', `<path d="M44 32 58 20v24z" fill="#f77f00"/><ellipse cx="29" cy="32" rx="20" ry="13" fill="#ff9f1c"/><path d="M27 21q6 11 0 22" fill="none" stroke="#f77f00" stroke-width="2.5"/><circle cx="17" cy="29" r="3" fill="#fff"/><circle cx="16.5" cy="29" r="1.6" fill="#222"/><path d="M22 10q4 4 0 8" fill="none" stroke="#7fc8f8" stroke-width="2"/><circle cx="14" cy="13" r="2.5" fill="none" stroke="#7fc8f8" stroke-width="2"/>`],
      ['muslicka', 'Mušle', `<path d="M32 56 9 30C9 14 55 14 55 30z" fill="#ffb4a2"/><path d="M32 56 17 20M32 56 25 16M32 56V15M32 56l7-40M32 56l15-36" stroke="#e5989b" stroke-width="2.5" fill="none"/><path d="M26 56h12l-2-5h-8z" fill="#e5989b"/>`],
      ['hvezdice', 'Hvězdice', `<polygon points="${STAR}" fill="#ff6f59" stroke="#ff6f59" stroke-width="7" stroke-linejoin="round"/><g fill="#ffd0c2"><circle cx="32" cy="22" r="1.8"/><circle cx="43" cy="30" r="1.8"/><circle cx="39" cy="43" r="1.8"/><circle cx="25" cy="43" r="1.8"/><circle cx="21" cy="30" r="1.8"/><circle cx="32" cy="33" r="2.2"/></g>`],
      ['kotva', 'Kotva', `<g fill="none" stroke="#34495e" stroke-width="5" stroke-linecap="round"><circle cx="32" cy="12" r="5"/><path d="M32 17v39M22 26h20M12 40c2 10 10 16 20 16s18-6 20-16"/></g><path d="M8 42l4-8 5 7zM56 42l-4-8-5 7z" fill="#34495e"/>`],
      ['lodka', 'Loďka', `<path d="M6 42h52l-8 13H14z" fill="#8b5a2b"/><path d="M33 8v34" stroke="#5a3a1c" stroke-width="3"/><polygon points="35,10 35,38 54,38" fill="#fff" stroke="#d0d7de" stroke-width="1.5"/><polygon points="31,14 31,38 14,38" fill="#e63946"/><path d="M4 58q5-4 10 0t10 0 10 0 10 0 10 0 10 0" fill="none" stroke="#4ea8de" stroke-width="3"/>`],
      ['krab', 'Krab', `<g stroke="#c1121f" stroke-width="3" stroke-linecap="round" fill="none"><path d="M18 40l-9 6M18 46l-8 9M46 40l9 6M46 46l8 9M22 30l-6-10M42 30l6-10"/></g><circle cx="14" cy="17" r="6" fill="#e63946"/><circle cx="50" cy="17" r="6" fill="#e63946"/><path d="M11 14l5 4M53 14l-5 4" stroke="#fff" stroke-width="2"/><ellipse cx="32" cy="40" rx="17" ry="12" fill="#e63946"/><path d="M27 29v-6M37 29v-6" stroke="#c1121f" stroke-width="2.5"/><circle cx="27" cy="22" r="3.2" fill="#fff"/><circle cx="37" cy="22" r="3.2" fill="#fff"/><circle cx="27" cy="22" r="1.6" fill="#222"/><circle cx="37" cy="22" r="1.6" fill="#222"/><path d="M27 44q5 3 10 0" fill="none" stroke="#8d0d17" stroke-width="2" stroke-linecap="round"/>`],
      ['chobotnice', 'Chobotnice', `<g fill="none" stroke="#9b5de5" stroke-width="5.5" stroke-linecap="round"><path d="M18 36q-6 8-1 14t-3 10M26 40q-2 9 2 13M38 40q2 9-2 13M46 36q6 8 1 14t3 10"/></g><path d="M12 36C12 18 21 9 32 9s20 9 20 27z" fill="#9b5de5"/><circle cx="25" cy="27" r="3.5" fill="#fff"/><circle cx="39" cy="27" r="3.5" fill="#fff"/><circle cx="25.5" cy="27.5" r="1.8" fill="#222"/><circle cx="39.5" cy="27.5" r="1.8" fill="#222"/><path d="M28 33q4 3 8 0" fill="none" stroke="#5e2ca5" stroke-width="2" stroke-linecap="round"/>`],
      ['majak', 'Maják', `<polygon points="24,22 40,22 44,58 20,58" fill="#fff" stroke="#c9d1d9" stroke-width="1.5"/><polygon points="23,30 41,30 42,38 22,38" fill="#e63946"/><polygon points="21.4,46 42.6,46 43.6,54 20.4,54" fill="#e63946"/><rect x="25" y="12" width="14" height="10" rx="1" fill="#ffd23f" stroke="#34495e" stroke-width="2"/><path d="M23 12 32 5l9 7z" fill="#34495e"/><path d="M39 15l16-5v12zM25 15 9 10v12z" fill="#ffd23f" opacity=".45"/>`],
      ['velryba', 'Velryba', `<path d="M6 36c0-12 12-18 24-18 16 0 22 10 24 16l6-8v18l-7-4c-4 10-14 14-25 14C14 54 6 47 6 36z" fill="#4a7fc1"/><path d="M10 42c6 6 16 8 30 4" fill="none" stroke="#a9c7ef" stroke-width="3" stroke-linecap="round"/><circle cx="18" cy="32" r="2.4" fill="#fff"/><circle cx="18" cy="32" r="1.2" fill="#222"/><path d="M26 18q0-8-4-11M26 18q0-8 4-11M26 18v-11" fill="none" stroke="#7fc8f8" stroke-width="2.5" stroke-linecap="round"/>`],
      ['meduza', 'Medúza', `<g fill="none" stroke="#ff8fab" stroke-width="3" stroke-linecap="round"><path d="M20 34q-3 6 0 11t0 11M28 35q3 6 0 11t0 11M36 35q-3 6 0 11t0 11M44 34q3 6 0 11t0 11"/></g><path d="M12 35C12 20 21 11 32 11s20 9 20 24q-5 3-10 0-5 3-10 0-5 3-10 0-5 3-10 0z" fill="#ff8fab"/><ellipse cx="24" cy="21" rx="4" ry="6" fill="#fff" opacity=".4"/><circle cx="27" cy="27" r="1.8" fill="#7a2944"/><circle cx="37" cy="27" r="1.8" fill="#7a2944"/>`],
    ],
  },

  vesmir: {
    name: 'Vesmír',
    icons: [
      ['raketa', 'Raketa', `<path d="M26 48h12l-2 6q-4 8-8 0z" fill="#ffb703"/><path d="M32 5c9 8 12 20 9 43H23C20 25 23 13 32 5z" fill="#e9eef3" stroke="#b5c0cc" stroke-width="1.5"/><path d="M23 34 14 46l9 2zM41 34l9 12-9 2z" fill="#e63946"/><circle cx="32" cy="25" r="6" fill="#3a86ff" stroke="#b5c0cc" stroke-width="2.5"/><path d="M26 13h12" stroke="#e63946" stroke-width="3"/>`],
      ['planeta', 'Planeta', `<circle cx="32" cy="32" r="15" fill="#f4a261"/><path d="M18 26q14 5 28 0M18.5 37q14 4 27-1" fill="none" stroke="#e07a3f" stroke-width="2.5"/><ellipse cx="32" cy="33" rx="27" ry="8" fill="none" stroke="#e9c46a" stroke-width="4" transform="rotate(-15 32 33)"/>`],
      ['mesic', 'Měsíc', `<path d="M42 8A25 25 0 1 0 56 44 20 20 0 0 1 42 8z" fill="#ffd166"/><circle cx="24" cy="40" r="3.5" fill="#f2b632"/><circle cx="33" cy="49" r="2.5" fill="#f2b632"/><circle cx="20" cy="27" r="2" fill="#f2b632"/>`],
      ['hvezda', 'Hvězda', `<polygon points="${STAR}" fill="#fff3b0" stroke="#ffd166" stroke-width="3" stroke-linejoin="round"/><circle cx="32" cy="32" r="5" fill="#ffd166"/>`],
      ['kometa', 'Kometa', `<path d="M42 22 6 48M44 28 14 56M38 18 4 36" stroke="#ffd166" stroke-width="4" stroke-linecap="round" opacity=".55"/><path d="M40 20 10 52" stroke="#fff3b0" stroke-width="6" stroke-linecap="round" opacity=".6"/><circle cx="45" cy="19" r="10" fill="#ffd166"/><circle cx="42" cy="16" r="3" fill="#fff3b0"/>`],
      ['talir', 'Létající talíř', `<path d="M20 30a12 12 0 0 1 24 0z" fill="#7bdff2" stroke="#4fb3c9" stroke-width="2"/><ellipse cx="32" cy="36" rx="26" ry="9" fill="#9aa5b1"/><ellipse cx="32" cy="33" rx="20" ry="4" fill="#c3ccd5"/><g fill="#ffd23f"><circle cx="16" cy="38" r="2.5"/><circle cx="26" cy="40" r="2.5"/><circle cx="38" cy="40" r="2.5"/><circle cx="48" cy="38" r="2.5"/></g><path d="M22 46l-6 12h32l-6-12z" fill="#fff3b0" opacity=".35"/>`],
      ['druzice', 'Družice', `<g transform="rotate(-30 32 32)"><rect x="4" y="25" width="17" height="14" fill="#3a86ff" stroke="#1f5fbf" stroke-width="1.5"/><rect x="43" y="25" width="17" height="14" fill="#3a86ff" stroke="#1f5fbf" stroke-width="1.5"/><path d="M12.5 25v14M51.5 25v14M4 32h17M43 32h17" stroke="#1f5fbf" stroke-width="1.2"/><path d="M21 32h22" stroke="#9aa5b1" stroke-width="3"/><rect x="25" y="23" width="14" height="18" rx="2" fill="#e9c46a"/><path d="M32 23v-9" stroke="#9aa5b1" stroke-width="2"/><circle cx="32" cy="12" r="3" fill="#e63946"/></g>`],
      ['helma', 'Helma kosmonauta', `<path d="M14 52h36v6H14z" fill="#9aa5b1"/><circle cx="32" cy="30" r="22" fill="#e9eef3" stroke="#b5c0cc" stroke-width="2"/><rect x="16" y="20" width="32" height="20" rx="10" fill="#264f8c"/><path d="M21 27q3-4 8-4" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/><circle cx="50" cy="40" r="2.5" fill="#e63946"/>`],
      ['souhvezdi', 'Souhvězdí', `<path d="M10 44 22 30 36 36 46 16 56 26" fill="none" stroke="#a9c7ef" stroke-width="2" stroke-dasharray="3 3"/><g fill="#fff3b0" stroke="#ffd166" stroke-width="1.5"><circle cx="10" cy="44" r="4"/><circle cx="22" cy="30" r="4.5"/><circle cx="36" cy="36" r="4"/><circle cx="46" cy="16" r="5"/><circle cx="56" cy="26" r="3.5"/></g>`],
      ['zeme', 'Zeměkoule', `<circle cx="32" cy="32" r="22" fill="#3a86ff"/><path d="M16 22c5-4 10-2 12 2s-3 7-1 11-6 8-10 4-6-12-1-17zM36 14c6 0 14 6 16 12-4 2-7-2-11 1s0 9-5 11-6-6-4-10 0-9 4-14zM34 46c4-2 9 0 10 3-3 3-8 4-12 3z" fill="#6abf4b"/><ellipse cx="24" cy="20" rx="4" ry="6" fill="#fff" opacity=".25" transform="rotate(35 24 20)"/>`],
    ],
  },

  sport: {
    name: 'Sport',
    icons: [
      ['mic', 'Míč', `<circle cx="32" cy="32" r="22" fill="#fff" stroke="#333" stroke-width="2.5"/><polygon points="32,23 40.6,29.2 37.3,39.3 26.7,39.3 23.4,29.2" fill="#333"/><path d="M32 23V11M40.6 29.2l11-4M37.3 39.3l7 10M26.7 39.3l-7 10M23.4 29.2l-11-4" stroke="#333" stroke-width="2.5"/>`],
      ['kos', 'Basketbalový míč', `<circle cx="32" cy="32" r="22" fill="#f08a24"/><g fill="none" stroke="#5a2d0c" stroke-width="2.5"><circle cx="32" cy="32" r="22"/><path d="M10 32h44M32 10v44M16 16q10 16 0 32M48 16q-10 16 0 32"/></g>`],
      ['pohar', 'Pohár', `<path d="M18 12h28v10c0 11-6 18-14 18s-14-7-14-18z" fill="#f2b632"/><path d="M18 16H10q0 12 10 14M46 16h8q0 12-10 14" fill="none" stroke="#d49a1c" stroke-width="3.5"/><rect x="29" y="40" width="6" height="9" fill="#d49a1c"/><rect x="20" y="49" width="24" height="7" rx="2" fill="#8b5a2b"/><polygon points="32,17 34,22 39,22 35,25 36.5,30 32,27 27.5,30 29,25 25,22 30,22" fill="#fff3b0"/>`],
      ['medaile', 'Medaile', `<path d="M20 6h10l6 20h-10zM44 6H34l-6 20h10z" fill="#3a86ff"/><path d="M30 6h4l-2 8z" fill="#e63946"/><circle cx="32" cy="40" r="16" fill="#f2b632" stroke="#d49a1c" stroke-width="3"/><polygon points="32,31 34.6,37 41,37.4 36,41.5 37.6,48 32,44.5 26.4,48 28,41.5 23,37.4 29.4,37" fill="#fff3b0"/>`],
      ['pistalka', 'Píšťalka', `<path d="M8 30h22v-6h10a14 14 0 1 1-14 18H14a6 6 0 0 1-6-6z" fill="#4ea8de"/><circle cx="40" cy="38" r="5" fill="#2b86c5"/><rect x="30" y="18" width="7" height="6" rx="1" fill="#2b86c5"/><path d="M8 30h10" stroke="#fff" stroke-width="2" opacity=".5"/><path d="M33 18q-6-10 4-12" fill="none" stroke="#e63946" stroke-width="2.5"/>`],
      ['tenisak', 'Tenisový míček', `<circle cx="32" cy="32" r="21" fill="#c6e03a"/><g fill="none" stroke="#fff" stroke-width="3"><path d="M13 22q14 10 0 22"/><path d="M51 20q-14 12 0 24"/></g>`],
      ['vlajka', 'Cílová vlajka', `<path d="M14 6v52" stroke="#5a3a1c" stroke-width="4" stroke-linecap="round"/><rect x="16" y="8" width="36" height="27" fill="#fff" stroke="#333" stroke-width="1.5"/><g fill="#333"><rect x="16" y="8" width="9" height="9"/><rect x="34" y="8" width="9" height="9"/><rect x="25" y="17" width="9" height="9"/><rect x="43" y="17" width="9" height="9"/><rect x="16" y="26" width="9" height="9"/><rect x="34" y="26" width="9" height="9"/></g>`],
      ['cinka', 'Činka', `<rect x="14" y="29" width="36" height="6" rx="2" fill="#9aa5b1"/><rect x="8" y="18" width="8" height="28" rx="3" fill="#e63946"/><rect x="48" y="18" width="8" height="28" rx="3" fill="#e63946"/><rect x="3" y="24" width="6" height="16" rx="2" fill="#c1121f"/><rect x="55" y="24" width="6" height="16" rx="2" fill="#c1121f"/>`],
      ['kolo', 'Kolo', `<g fill="none" stroke="#333" stroke-width="3.5"><circle cx="15" cy="42" r="10"/><circle cx="49" cy="42" r="10"/></g><path d="M15 42l11-18h18L49 42M26 24l9 18 9-18M35 42H15" fill="none" stroke="#e63946" stroke-width="3.5" stroke-linejoin="round"/><path d="M23 19h7M41 18l3 6" stroke="#333" stroke-width="3.5" stroke-linecap="round"/>`],
      ['kuzelka', 'Kuželka', `<path d="M32 6c5 0 6 5 5 10-1 4-3 6-2 10 3 7 9 14 7 23-1 6-5 9-10 9s-9-3-10-9c-2-9 4-16 7-23 1-4-1-6-2-10-1-5 0-10 5-10z" fill="#fff" stroke="#c9d1d9" stroke-width="2"/><path d="M27.5 18h9M27 22h10" stroke="#e63946" stroke-width="2.5"/>`],
    ],
  },

  jidlo: {
    name: 'Jídlo',
    icons: [
      ['mrkev', 'Mrkev', `<path d="M30 16q-4-10 2-12M34 16q2-10 9-9M32 16q-10-6-12 0" fill="none" stroke="#4caf50" stroke-width="3.5" stroke-linecap="round"/><path d="M22 18c6-4 16-4 20 2L28 60c-2 2-4 1-4-2z" fill="#f77f00"/><path d="M27 28h6M28 38h5M29 48h3" stroke="#d96500" stroke-width="2" stroke-linecap="round"/>`],
      ['rajce', 'Rajče', `<circle cx="32" cy="36" r="20" fill="#e63946"/><path d="M32 18l-4-6 4 3 4-3zM32 18l-11-2 8 5zM32 18l11-2-8 5z" fill="#2e8b57"/><path d="M32 18v-8" stroke="#2e8b57" stroke-width="3" stroke-linecap="round"/><ellipse cx="22" cy="31" rx="3.5" ry="6" fill="#fff" opacity=".35"/>`],
      ['syr', 'Sýr', `<path d="M6 44 48 20l10 8v16z" fill="#ffd166"/><path d="M6 44h52v12H6z" fill="#f4b942"/><circle cx="20" cy="50" r="3" fill="#d99a1f"/><circle cx="40" cy="49" r="4" fill="#d99a1f"/><circle cx="44" cy="34" r="3" fill="#e9b33a"/><circle cx="30" cy="38" r="2.5" fill="#e9b33a"/>`],
      ['muffin', 'Muffin', `<path d="M16 34h32l-5 22H21z" fill="#3a86ff"/><path d="M24 34l2 22M32 34v22M40 34l-2 22" stroke="#1f5fbf" stroke-width="2"/><path d="M13 35c-2-12 8-20 19-20s21 8 19 20z" fill="#8b5a2b"/><g fill="#ffd23f"><circle cx="24" cy="25" r="2"/><circle cx="36" cy="22" r="2"/><circle cx="42" cy="29" r="2"/></g><circle cx="32" cy="12" r="4.5" fill="#e63946"/>`],
      ['hrnec', 'Hrnec', `<path d="M8 28h48" stroke="#5a6470" stroke-width="4" stroke-linecap="round"/><path d="M12 28h40v20c0 6-4 9-10 9H22c-6 0-10-3-10-9z" fill="#e63946"/><path d="M12 34H6M52 34h6" stroke="#5a6470" stroke-width="5" stroke-linecap="round"/><path d="M26 20q0-6 6-6t6 6z" fill="#5a6470"/><path d="M22 10q-3-4 0-7M42 10q-3-4 0-7" fill="none" stroke="#c9d1d9" stroke-width="2.5" stroke-linecap="round"/>`],
      ['vejce', 'Sázené vejce', `<path d="M10 32c-2-12 10-20 20-18 8-6 20 0 22 8 6 6 4 18-4 22-6 8-20 8-26 2-8 0-14-6-12-14z" fill="#fff" stroke="#e3e6ea" stroke-width="2"/><circle cx="32" cy="33" r="10" fill="#ffb703"/><ellipse cx="28.5" cy="29.5" rx="3" ry="2" fill="#fff3b0"/>`],
      ['banan', 'Banán', `<path d="M12 18c2 20 16 32 40 30-4 6-14 10-24 8C14 52 6 36 9 18z" fill="#ffd23f" stroke="#e0a800" stroke-width="2" stroke-linejoin="round"/><path d="M9 18l-1-6 4 1z" fill="#6e4420"/><path d="M14 26q6 16 26 22" fill="none" stroke="#e0a800" stroke-width="1.5"/>`],
      ['citron', 'Citron', `<ellipse cx="32" cy="34" rx="22" ry="16" fill="#ffe14d" transform="rotate(-20 32 34)"/><path d="M50 20l6-4M12 47l-5 3" stroke="#e0b800" stroke-width="4" stroke-linecap="round"/><path d="M36 16q8-10 16-6-6 8-16 6z" fill="#4caf50"/><ellipse cx="24" cy="31" rx="5" ry="3" fill="#fff" opacity=".4" transform="rotate(-20 24 31)"/>`],
      ['hruska', 'Hruška', `<path d="M32 14c-6 0-8 6-8 12 0 4-12 10-12 20 0 8 8 13 20 13s20-5 20-13c0-10-12-16-12-20 0-6-2-12-8-12z" fill="#a3c93a"/><path d="M32 14q0-7 4-10" fill="none" stroke="#6e4420" stroke-width="3" stroke-linecap="round"/><path d="M34 9q8-5 12 1-7 4-12-1z" fill="#4caf50"/><ellipse cx="22" cy="44" rx="3" ry="6" fill="#fff" opacity=".35"/>`],
      ['dort', 'Kousek dortu', `<path d="M8 32 46 18l10 14z" fill="#ffc8dd"/><rect x="8" y="32" width="48" height="24" rx="2" fill="#f5d6a8"/><rect x="8" y="40" width="48" height="5" fill="#e63946"/><path d="M8 32h48" stroke="#ffc8dd" stroke-width="4"/><circle cx="44" cy="14" r="5" fill="#d62839"/><path d="M44 9q2-5 5-5" fill="none" stroke="#2e8b57" stroke-width="2"/>`],
    ],
  },
};

export const DEFAULT_SET = 'zakladni';

/** Sada obrázků motivu (podle theme.icons), jinak základní. */
export function iconSet(theme) {
  return ICON_SETS[theme?.icons] || ICON_SETS[DEFAULT_SET];
}

/** Celé <svg> pro vložení do stránky (obsah je z tohoto souboru, ne od hráče). */
export function iconSvg(icon) {
  return `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">${icon[2]}</svg>`;
}

/** Náhodné pořadí (Fisher–Yates), nový seznam. */
export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * n různých obrázků pro motiv. Když sada nestačí, doplní se ze základní
 * (podle id, aby se nic neopakovalo).
 */
export function pickIcons(theme, n) {
  const own = shuffle(iconSet(theme).icons);
  const ids = new Set(own.map(i => i[0]));
  const extra = shuffle(ICON_SETS[DEFAULT_SET].icons.filter(i => !ids.has(i[0])));
  return [...own, ...extra].slice(0, n);
}
