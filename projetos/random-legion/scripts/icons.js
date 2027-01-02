// Icones e brasoes do jogo, em SVG de 24x24. F = preenchido, S = contorno.
(function () {
  const F = d => `<path fill="currentColor" fill-rule="evenodd" d="${d}"/>`;
  const S = (d, w) => `<path fill="none" stroke="currentColor" stroke-width="${w || 2.4}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
  const O = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
  const star = (n, R, r, rot) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = (i / n) * Math.PI - Math.PI / 2 + (rot || 0), k = i % 2 ? r : R; d += (i ? 'L' : 'M') + (12 + Math.cos(a) * k).toFixed(1) + ' ' + (12 + Math.sin(a) * k).toFixed(1); } return d + 'z'; };
  const SWORD = 'M18.500 2.500H21.500V5.500L10.800 16.200L7.800 13.200zM5.300 12.300L11.700 18.700L10 20.400L8 18.400L5 21.500L2.500 19L5.600 16L3.600 14z';
  const SHIELD = 'M12 1.800L20.500 4.800V11c0 5.200-3.500 9-8.500 11.200C7 20 3.500 16.200 3.500 11V4.800z';
  const HEART = 'M12 21.300C5 15.800 2 12.300 2 8.300A5.200 5.200 0 0 1 12 6a5.200 5.200 0 0 1 10 2.300c0 4-3 7.500-10 13z';
  const CROWN = 'M3.500 17.500L2 6.500L7.300 10.500L12 3L16.700 10.500L22 6.500L20.500 17.500zM3.500 19h17v2.500h-17z';
  const I = {
    dmg: F(SWORD), hp: F(HEART), aspd: F('M14 1.500L4 13.800h6.500L9 22.500L20 9.700h-6.800z'), crit: F(star(8, 11, 5)), critd: F(star(8, 11, 6.5) + O(12, 12, 3)),
    armor: F(SHIELD), dodge: S('M2.500 8.500H14a3 3 0 1 0-3-3M2.500 12.500H18.500a3 3 0 1 1-3 3M2.500 16.500H9.500a2.600 2.600 0 1 1-2.600 2.600'),
    leech: F('M12 1.500c4.500 5.800 7 9.200 7 13.200a7 7 0 0 1-14 0c0-4 2.500-7.400 7-13.200z'), regen: F('M8.800 2.500h6.400v6.300h6.300v6.400h-6.300v6.300H8.800v-6.300H2.500V8.800h6.300z'),
    gold: F(O(12, 12, 10) + O(12, 12, 7.3)) + F('M12 6.800L17.200 12L12 17.200L6.800 12z'), splash: F(star(6, 11, 4.500, 0.3)) + S('M3 3l2.500 2.500M21 3l-2.500 2.500M3 21l2.500-2.500M21 21l-2.500-2.500', 2),
    revive: S('M12 11.500c-6-2.500-5-9 0-9s6 6.500 0 9V22M6 14.500h12', 3), thorns: F(star(12, 11, 6.500) + O(12, 12, 3.500)),
    luck: F('M6 2.500h12A3.500 3.500 0 0 1 21.500 6v12a3.500 3.500 0 0 1-3.500 3.500H6A3.500 3.500 0 0 1 2.500 18V6A3.500 3.500 0 0 1 6 2.500z' + O(7.800, 7.800, 1.800) + O(16.200, 7.800, 1.800) + O(12, 12, 1.800) + O(7.800, 16.200, 1.800) + O(16.200, 16.200, 1.800)),
    boss: F(CROWN), recruit: F(O(8.500, 7, 4.500) + 'M1 21c0-5 3-8 7.500-8s7.500 3 7.500 8z') + S('M19 5v8M15 9h8', 2.600),
    execute: S('M6 22L15 6', 2.800) + F('M12.500 2.500c5.500-1.500 9.500 2 9.500 8-3.500-2-7-2-11 0z'), chaos: S('M4 2v20', 2.600) + F('M5 3h16l-4 5 4 5H5z'),
    shield: S(O(12, 12, 9.500), 2.400) + S('M7 10.500A5.500 5.500 0 0 1 11 6.700', 2.400), slow: F('M5 1.500h14V6l-4.800 6L19 18v4.500H5V18l4.800-6L5 6z'),
    weak: F('M8.500 2h7v9.500H21L12 22L3 11.500h5.500z'), greed: F('M8.500 1.500h7L13.800 6c4.700 2 7.700 6.800 7.700 10.800 0 3.700-3 5.700-9.500 5.700s-9.500-2-9.500-5.700C2.500 12.800 5.500 8 10.200 6z'),
    solo: F(O(12, 6.500, 5) + 'M3 22c0-6 3.500-9 9-9s9 3 9 9z'), clones: F(O(8.500, 7, 4.300) + 'M1 21.500c0-5.500 3-8.500 7.500-8.500s7.500 3 7.500 8.500z') + S('M15 3.200a4.200 4.200 0 0 1 0 7.600M18.500 14c2.700 1.200 4 3.700 4 7', 2.200),
    cap: F('M12 2.500L1.500 21.500h7.300L12 14l3.200 7.500h7.300z'), train: S('M5 12l7-7 7 7M5 20l7-7 7 7', 3),
    r_tank: F(SHIELD), r_melee: F(SWORD), r_ranged: S('M5 3c10 1 15 6 16 16M5 3l16 16M3 21L14.500 9.500M14.500 14V9.500H10', 2.200), r_special: S('M4 21L13.500 10.500', 3) + F(O(16.500, 7.500, 5.500)),
    f_medieval: F('M3 2.500h4v3h3v-3h4v3h3v-3h4V10l-2.500 2v10h-5v-4a1.500 1.500 0 0 0-3 0v4h-5V12L3 10z'), f_futurista: F('M7 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM9 9v6h6V9z') + S('M9 1.500V4M15 1.500V4M9 20v2.500M15 20v2.500M1.500 9H4M1.500 15H4M20 9h2.500M20 15h2.500', 2.200),
    f_arcano: F('M15 1.500L18.500 16h-13L9.500 7zM1.500 17.500h21c-2 3-6 4.500-10.500 4.500s-8.500-1.500-10.500-4.500z'), f_morto: F('M12 1.500c-6 0-10 4-10 9 0 3.500 1.800 6 4.500 7.300V22h11v-4.200C20.200 16.500 22 14 22 10.500c0-5-4-9-10-9z' + O(8, 11, 2.500) + O(16, 11, 2.500) + 'M12 14.500l1.300 2.500h-2.600z'),
    f_fera: F(O(5, 11, 2.600) + O(9.300, 5.500, 2.800) + O(14.700, 5.500, 2.800) + O(19, 11, 2.600) + 'M12 11c3.500 0 6.500 4 6.500 7.300 0 3.200-3.300 3.700-6.500 2.700-3.200 1-6.500.5-6.500-2.700C5.500 15 8.500 11 12 11z'),
    f_pirata: S(O(12, 4.500, 2.500) + 'M12 7v14.500M7.500 10.500h9M2.500 13c.5 5.500 4 8.500 9.500 8.500s9-3 9.500-8.500', 2.500), f_ninja: F(star(4, 11.500, 3.800, 0.300) + O(12, 12, 1.700)),
    f_demonio: F('M2.500 1.500c.3 4.500 2 6 4 7C8 7.300 10 6.800 12 6.800s4 .5 5.500 1.700c2-1 3.700-2.500 4-7 2.500 6.500 1 10.500-1.500 12.500-.5 5-4 8.500-8 8.500s-7.500-3.500-8-8.500C1.500 12 0 8 2.500 1.500zM7 12.500l3.500 2.500L7.500 16.500zM17 12.500L13.500 15l3 1.500z'),
    f_celestial: F(O(12, 12, 5)) + S('M12 1.500v2.500M12 20v2.500M1.500 12H4M20 12h2.500M4.600 4.600l1.700 1.700M17.700 17.700l1.700 1.700M4.600 19.400l1.700-1.700M17.700 6.300l1.700-1.700', 2.600),
    f_slime: F('M12 3c6 0 10 8 10 13.500 0 3.500-3 4.500-10 4.500S2 20 2 16.500C2 11 6 3 12 3z' + O(8.500, 13, 2) + O(15.500, 13, 2)), f_renegado: S('M5 2v20', 2.600) + F('M6 3l15 1-5 3 4 2-5 1 3 4H6z'),
    e_reino: F(CROWN), e_monstro: F('M4 2c4 5 4.500 12 2 20C2 15 1.500 8 4 2zM11.500 2c4 5 4.500 12 2 20C9.500 15 9 8 11.500 2zM19 2c4 5 4.500 12 2 20C17 15 16.500 8 19 2z'),
    e_bandido: F('M1.500 7C6 5 9 5.500 12 7.500 15 5.500 18 5 22.500 7c0 6-2.500 11-6.500 11-2 0-3-1.500-4-2.500-1 1-2 2.500-4 2.500C4 18 1.500 13 1.500 7zM5 10c2-.8 4 0 5 2.200-2 .8-4 0-5-2.200zM19 10c-2-.8-4 0-5 2.200 2 .8 4 0 5-2.200z'),
    e_mercenario: F(SWORD) + `<g transform="matrix(-1 0 0 1 24 0)">${F(SWORD)}</g>`, e_cultista: F('M12 4.500c5 0 9 3.500 11 7.500-2 4-6 7.500-11 7.500S3 16 1 12c2-4 6-7.500 11-7.500z' + O(12, 12, 5)) + F(O(12, 12, 2.600)),
    sound: F('M2 8.500h5L13 3v18l-6-5.500H2z') + S('M16.500 8.500a5 5 0 0 1 0 7M19.300 5.500a9 9 0 0 1 0 13', 2.200),
    mute: F('M2 8.500h5L13 3v18l-6-5.500H2z') + S('M16.500 9.500l5 5M21.500 9.500l-5 5', 2.200),
    music: F('M8.500 5L20.500 2v14.500a3.700 3.700 0 1 1-2.600-3.500V7.600l-6.800 1.700v10a3.700 3.700 0 1 1-2.600-3.500z'),
    nomusic: F('M8.500 5L20.500 2v14.500a3.700 3.700 0 1 1-2.600-3.500V7.600l-6.800 1.700v10a3.700 3.700 0 1 1-2.600-3.500z') + '<path stroke="#0a1516" stroke-width="6" d="M2 2l20 20"/>' + S('M2.500 2.500l19 19', 2.600),
    scout: S(O(12, 12, 9.500), 2.400) + F('M17 7l-3 7-7 3 3-7z'),
    book: F('M2 4.500c3.500-1.300 7-1 9.200.8v15C9 18.700 5.500 18.400 2 19.500zM22 4.500c-3.500-1.300-7-1-9.200.8v15c2.200-1.600 5.700-1.900 9.200-.8z'),
    glory: F(star(5, 11, 5)), sword: F(SWORD), check: S('M4.500 12.500l5 5L19.500 7', 3.400), unknown: S('M7.500 8.500a4.500 4.500 0 1 1 6.500 4c-1.500.8-2 1.500-2 3', 3) + F(O(12, 20, 1.800)),
  };
  // Bonus, funcoes, inimigos e faccoes tem desenho proprio (assets/icons/s_*.webp); o resto e simbolo de uma cor.
  const ART = {}; for (const n of ('dmg aspd crit critd splash execute boss chaos greed solo slow weak hp armor dodge shield regen leech revive thorns gold luck recruit clones cap scout glory r_tank r_melee r_ranged r_special j_guard j_duel j_assa j_shot j_blast j_heal ' +
    'e_reino e_monstro e_bandido e_mercenario e_cultista f_medieval f_futurista f_arcano f_morto f_fera f_pirata f_ninja f_demonio f_celestial f_slime f_renegado').split(' ')) ART[n] = `assets/icons/s_${n}.webp`;
  for (const k in ART) { const [a, b] = k.split('_'); if (a === 'f') ART['e_' + b] = ART[k]; if (a === 'j') ART['n_' + b] = ART['p_' + b] = ART[k]; } // emblemas e efeitos usam a insignia
  for (const n of ['mix', 'rank']) ART[n] = `assets/icons/s_${n}.webp`;
  ART.sword = ART.dmg;
  const line = name => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[name] || I.unknown}</svg>`;
  window.RLIcon = name => ART[name] ? `<img class="ic art" src="${ART[name]}" alt="">` : line(name);
  RLIcon.line = line; RLIcon.art = ART;
  RLIcon.names = Object.keys(I);
})();
