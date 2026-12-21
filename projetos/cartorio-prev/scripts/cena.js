// Ilustração da estrada. Desenho autoral em SVG, montado a partir das medidas de logica.js.
// Nada aqui decide regra: só desenha e acompanha a rolagem.
(() => {
  const N = '#0b3258', B = '#1f63c4', LB = '#a8d5f7', M = '#f2b134', C = '#fff4dc', T = '#2f8f83',
    R = '#d9704a', G = '#5d9c48', MAD = '#7a5236', P1 = '#b9774f', P2 = '#8d5a3c', P3 = '#e0a57d', GRIS = '#ecebe8';

  const pessoa = (x, y, s, pele, roupa, cabelo) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4.5 0v9M4.5 0v9" stroke="${N}" stroke-width="4.6" stroke-linecap="round"/>` +
    `<path d="M-8.5 1v-15a8.5 8.5 0 0 1 17 0v15z" fill="${roupa}"/><circle cy="-29" r="7" fill="${pele}"/>` +
    `<path d="M-7.4-29a7.4 7.4 0 0 1 14.8 0q-7.4-5.5-14.8 0z" fill="${cabelo}"/></g>`;
  const chao = '<ellipse cx="75" cy="92" rx="60" ry="6.5" fill="#0b3258" opacity=".13"/>';

  const cenas = {
    0: chao +
      `<rect x="12" y="40" width="48" height="50" rx="3" fill="${C}"/><path d="M8 41h56l-6-13H14z" fill="${R}"/>` +
      `<path d="M20 41l2-13h8l-1 13zM40 41l-1-13h8l2 13z" fill="${C}" opacity=".75"/><rect x="29" y="60" width="14" height="30" rx="2" fill="${N}"/>` +
      `<rect x="47" y="52" width="9" height="9" rx="2" fill="${LB}"/>` + pessoa(66, 81, .95, P1, M, '#2b1d16') +
      `<g transform="rotate(-9 104 54)"><rect x="80" y="20" width="50" height="66" rx="5" fill="#123f8a"/><rect x="84" y="20" width="46" height="66" rx="4" fill="${B}"/>` +
      `<circle cx="107" cy="43" r="10" fill="none" stroke="${M}" stroke-width="2.6"/><path d="M102 43l4 4 6-8" fill="none" stroke="${M}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<rect x="93" y="62" width="28" height="3.6" rx="1.8" fill="${C}"/><rect x="97" y="70" width="20" height="3.6" rx="1.8" fill="${C}" opacity=".7"/></g>`,
    6: chao +
      `<g transform="rotate(11 118 60)"><path d="M100 34h32v50l-5.3-3.5-5.3 3.5-5.4-3.5-5.3 3.5-5.3-3.5-5.4 3.5z" fill="${C}"/>` +
      `<path d="M106 44h20M106 52h20M106 60h13" stroke="${N}" stroke-width="2.4" stroke-linecap="round" opacity=".45"/><path d="M106 70h20" stroke="${T}" stroke-width="3" stroke-linecap="round"/></g>` +
      `<rect x="26" y="20" width="66" height="66" rx="8" fill="#fff"/><path d="M26 38V28a8 8 0 0 1 8-8h50a8 8 0 0 1 8 8v10z" fill="${R}"/>` +
      `<rect x="41" y="13" width="5.5" height="14" rx="2.7" fill="${N}"/><rect x="71" y="13" width="5.5" height="14" rx="2.7" fill="${N}"/>` +
      [0, 1, 2].map(l => [0, 1, 2, 3].map(c => {
        const ok = [0, 1, 2, 4, 5, 7].includes(l * 4 + c), x = 38 + c * 14, y = 49 + l * 12.5;
        return `<circle cx="${x}" cy="${y}" r="4.3" fill="${ok ? T : '#dbe6ef'}"/>` + (ok ? `<path d="M${x - 2} ${y}l1.6 1.6 2.6-3.2" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>` : '');
      }).join('')).join('') +
      `<circle cx="24" cy="80" r="10" fill="${M}"/><circle cx="24" cy="80" r="6" fill="none" stroke="#c98a12" stroke-width="1.8"/>`,
    3: chao +
      `<rect x="27" y="44" width="7" height="44" rx="2" fill="${MAD}"/><g class="folha"><circle cx="30" cy="32" r="23" fill="${T}"/><circle cx="14" cy="45" r="13" fill="#277a70"/><circle cx="47" cy="44" r="14" fill="#3aa093"/></g>` +
      `<path d="M112 26q5-7 9 0 4-7 9 0-1 8-9 13-8-5-9-13z" fill="${R}" opacity=".9" transform="translate(1 2) scale(.7) translate(50 6)"/>` +
      pessoa(86, 78, 1.3, P1, M, '#2b1d16') +
      `<ellipse cx="93" cy="56" rx="11" ry="7.5" fill="${C}" transform="rotate(-18 93 56)"/><circle cx="101" cy="50" r="5.2" fill="${P3}"/>` +
      `<path d="M77 60q11 9 24 1" fill="none" stroke="${P1}" stroke-width="4.6" stroke-linecap="round"/>`,
    2: chao +
      `<rect x="42" y="42" width="66" height="46" rx="3" fill="${C}"/><path d="M34 44l41-29 41 29z" fill="${R}"/>` +
      `<rect x="67" y="60" width="16" height="28" rx="2" fill="${B}"/><rect x="49" y="53" width="11" height="11" rx="2" fill="${LB}"/><rect x="90" y="53" width="11" height="11" rx="2" fill="${LB}"/>` +
      pessoa(28, 82, 1.08, P2, B, GRIS) + pessoa(124, 82, 1.12, P1, T, N) + pessoa(104, 84, .72, P3, M, '#3b2a22'),
    1: chao +
      `<rect x="96" y="12" width="34" height="30" rx="5" fill="${LB}"/><circle cx="118" cy="24" r="6" fill="${M}"/><path d="M113 12v30M96 27h34" stroke="#fff" stroke-width="2"/>` +
      `<rect x="10" y="68" width="14" height="20" rx="3" fill="${R}"/><g class="folha"><path d="M17 68q-12-10-6-26 9 8 6 26zM17 68q12-12 4-30-9 12-4 30z" fill="${G}"/></g>` +
      `<path d="M38 52a11 11 0 0 1 11-11h24a11 11 0 0 1 11 11v26H38z" fill="${T}"/><rect x="30" y="58" width="15" height="28" rx="7" fill="#25766c"/><rect x="77" y="58" width="15" height="28" rx="7" fill="#25766c"/>` +
      `<rect x="50" y="46" width="22" height="26" rx="9" fill="${M}"/><circle cx="61" cy="36" r="8" fill="${P2}"/><path d="M52.6 35.5a8.4 8.4 0 0 1 16.8 0q-8.4-6-16.8 0z" fill="${GRIS}"/>` +
      `<path d="M58 72h14v14" fill="none" stroke="${N}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M62 71h42" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M84 67v8M92 67v8" stroke="#cfd9e2" stroke-width="1.6"/>` +
      `<rect x="98" y="77" width="24" height="6" rx="3" fill="${MAD}"/><path d="M103 83v7M117 83v7" stroke="${MAD}" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M136 30l-7 60M130 30h13" stroke="${MAD}" stroke-width="3.6" stroke-linecap="round"/>`,
    4: chao +
      `<path d="M38 50a37 37 0 0 1 74 0z" fill="${M}"/><path d="M75 4v7M40 16l5 5M110 16l-5 5M22 40h7M121 40h7" stroke="${M}" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M4 90l38-42h66l38 42z" fill="#c9983a"/><path d="M4 90l38-42h66l38 42z" fill="url(#terra)"/>` +
      [10, 36, 62, 88, 114, 140].map(x => `<path d="M${x} 90L${75 + (x - 75) * .36} 51" stroke="${G}" stroke-width="6" stroke-dasharray=".1 8.5" stroke-linecap="round"/>`).join('') +
      pessoa(116, 76, 1.12, P2, B, P2) +
      `<ellipse cx="116" cy="38" rx="14" ry="3.6" fill="#e9c77a"/><path d="M108 38a8 6.5 0 0 1 16 0z" fill="#e9c77a"/><path d="M131 34l-4 54" stroke="${MAD}" stroke-width="3" stroke-linecap="round"/><path d="M124 88h9" stroke="#6b7f8f" stroke-width="4" stroke-linecap="round"/>` +
      `<g class="folha"><path d="M30 86q-9-7-5-17 8 5 5 17zM30 86q9-9 4-20-8 8-4 20z" fill="#3f8a34"/></g>`,
    5: chao +
      `<path d="M14 36l61 9 61-9v46l-61 9-61-9z" fill="${N}"/><path d="M19 32l56 9v46l-56-9z" fill="${C}"/><path d="M131 32l-56 9v46l56-9z" fill="#fff"/><path d="M75 41v46" stroke="#d9c9a6" stroke-width="1.6"/>` +
      `<g transform="rotate(8 43 58)"><rect x="29" y="43" width="28" height="30" rx="2" fill="#fff"/><rect x="32" y="46" width="22" height="19" fill="${LB}"/><circle cx="39" cy="55" r="3.4" fill="${P2}"/><circle cx="47" cy="56" r="3" fill="${P1}"/><path d="M33 65a6 6 0 0 1 12 0zM43 65a5 5 0 0 1 10 0z" fill="${B}"/></g>` +
      `<g transform="rotate(-9 104 58)"><rect x="89" y="42" width="30" height="24" rx="2" fill="${C}"/><rect x="92" y="45" width="24" height="14" fill="#f5d48c"/><circle cx="104" cy="52" r="3.6" fill="${P3}"/><path d="M97 59a7 6 0 0 1 14 0z" fill="${T}"/></g>` +
      `<path d="M92 76h26" stroke="${N}" stroke-width="2.2" stroke-linecap="round" opacity=".35"/><path d="M75 41v52l-5-5-5 5V43z" fill="${R}" transform="translate(52 -6) scale(.6)"/>` +
      `<g class="folha"><path d="M140 92q-3-22 2-40" fill="none" stroke="${G}" stroke-width="2.6" stroke-linecap="round"/>` +
      [0, 72, 144, 216, 288].map(a => `<ellipse cx="142" cy="44" rx="3.6" ry="6.4" fill="#fff" transform="rotate(${a} 142 50)"/>`).join('') + `<circle cx="142" cy="50" r="3.4" fill="${M}"/></g>`,
    7: chao +
      `<path d="M75 96q-4-26-56-36M75 96q4-26 56-36" fill="none" stroke="#e8b97a" stroke-width="15" stroke-linecap="round"/>` +
      `<rect x="72" y="18" width="6.5" height="72" rx="2" fill="${MAD}"/>` +
      `<path d="M30 24h46v18H30l-10-9z" fill="${C}"/><path d="M74 46h46l10 9-10 9H74z" fill="${M}"/>` +
      `<text x="50" y="38" text-anchor="middle" font-size="15" font-weight="800" fill="${N}">?</text><text x="98" y="60" text-anchor="middle" font-size="15" font-weight="800" fill="${N}">?</text>` +
      pessoa(116, 84, 1, P1, B, '#2b1d16')
  };

  const arvore = (x, y, s, c1, c2) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="1" rx="20" ry="4" fill="#0b3258" opacity=".12"/><rect x="-3.5" y="-32" width="7" height="33" rx="2" fill="${MAD}"/>` +
    `<g class="folha"><circle cy="-48" r="22" fill="${c1}"/><circle cx="-15" cy="-35" r="13" fill="${c2}"/><circle cx="15" cy="-36" r="14" fill="${c2}"/><circle cx="-4" cy="-56" r="9" fill="#fff" opacity=".13"/></g></g>`;
  const araucaria = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="1" rx="16" ry="3.5" fill="#0b3258" opacity=".12"/><rect x="-2.6" y="-62" width="5.2" height="63" rx="2" fill="#6b4a34"/>` +
    `<g class="folha"><path d="M-24-58q24-16 48 0-24-7-48 0z" fill="#1f6b55"/><path d="M-19-46q19-13 38 0-19-6-38 0z" fill="#267a61"/><path d="M-13-35q13-10 26 0-13-5-26 0z" fill="#2c8a6d"/></g></g>`;
  const casa = (x, y, s, parede, telhado) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-17" y="-22" width="34" height="23" rx="2" fill="${parede}"/><path d="M-22-21L0-38l22 17z" fill="${telhado}"/><rect x="-4" y="-12" width="8" height="13" rx="1" fill="${N}"/><rect x="7" y="-15" width="6" height="6" rx="1" fill="${LB}"/></g>`;
  const moita = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-9" cy="-6" r="9" fill="${c}"/><circle cx="2" cy="-10" r="11" fill="${c}"/><circle cx="12" cy="-5" r="8" fill="${c}"/></g>`;
  const flores = (x, y, c) => [[0, 0], [9, -5], [17, 2], [-8, 4]].map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r="2.3" fill="${c}"/><circle cx="${x + a}" cy="${y + b}" r=".9" fill="#fff"/>`).join('');

  function desenho() {
    const {largura: W, altura: H, ceu, inicio, fim} = CENA;
    const cores = ['#a9d2d6', '#96cbb9', '#86c394', '#79bb78', '#8ec268', '#dfc55a', '#d2b448', '#93bf66', '#73af66', '#5ea362', '#4c965b'];
    const faixas = cores.map((cor, k) => {
      const y0 = 22 + k * 130;
      let d = `M-4 ${H + 4}V${y0}`;
      for (let x = -4; x <= W + 4; x += 13) d += `L${x} ${(y0 + 9 * Math.sin(x / 58 + k * 1.9) + 5 * Math.sin(x / 21 + k)).toFixed(1)}`;
      return `<path d="${d}V${H + 4}z" fill="${cor}"/><path d="${d}V${H + 4}z" fill="url(#luz)" opacity=".5"/>`;
    }).join('');
    let esq = '', dir = '', linha = '';
    for (let y = inicio; y <= fim; y += 5) {
      const c = centro(y), w = largura(y) / 2;
      esq += `${(c - w).toFixed(1)} ${y} `; dir = `${(c + w).toFixed(1)} ${y} ` + dir;
      linha += (linha ? 'L' : 'M') + c.toFixed(1) + ' ' + y;
    }
    const ramos = 'M195 1190C170 1250 70 1262 14 1440M195 1190C220 1250 320 1262 376 1440';
    const lavoura = [0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${120 + i * 46} 944L${178 + i * 30} 806" stroke="#7fae45" stroke-width="5" stroke-dasharray=".1 11" stroke-linecap="round" opacity=".8"/>`).join('');
    const itens = [
      [58, casa(118, 58, .34, C, R) + casa(232, 62, .3, '#fde9c8', '#b85c3c') + casa(262, 60, .36, C, '#c96b45') + moita(150, 60, .35, '#6fae8e') + moita(300, 64, .4, '#6fae8e')],
      [96, araucaria(338, 96, .5) + araucaria(356, 104, .42)], [118, arvore(40, 118, .4, '#4f9d7a', '#3f8a6a')],
      [226, arvore(352, 226, .55, '#f2c230', '#e3ad1c')], [246, araucaria(26, 246, .7)], [262, moita(300, 262, .6, '#5aa06c')],
      [372, arvore(30, 372, .62, '#3f9a63', '#2f8553')], [396, casa(352, 396, .62, C, R)], [404, flores(96, 404, '#fff')],
      [512, arvore(362, 512, .7, '#d98bb8', '#c873a4')], [530, moita(24, 530, .8, '#4f9a5a')], [548, flores(280, 548, M)],
      [652, araucaria(28, 652, 1)], [664, arvore(360, 664, .7, '#3f9a63', '#2f8553')],
      [792, arvore(28, 800, .8, '#f2c230', '#e3ad1c')], [938, casa(40, 942, .85, '#fde9c8', '#b85c3c')], [960, moita(86, 962, .8, '#6aa84f')],
      [1076, arvore(364, 1076, .95, '#3a9160', '#2a7b4f')], [1090, flores(36, 1090, '#fff')], [1100, moita(22, 1118, 1, '#3f8f55')],
      [1232, arvore(26, 1236, 1.05, '#d98bb8', '#c873a4')], [1246, arvore(366, 1246, 1.1, '#f2c230', '#e3ad1c')],
      [1396, moita(196, 1404, 1.5, '#3f8f55') + flores(180, 1380, '#fff') + flores(214, 1392, M)]
    ].map(i => i[1]).join('');
    return `<svg class="arte" viewBox="0 ${-ceu} ${W} ${H + ceu}" aria-hidden="true" focusable="false">
<defs><linearGradient id="luz" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#0b3258" stop-opacity=".16"/></linearGradient>
<radialGradient id="halo"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".95"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
<linearGradient id="terra" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9c15c"/><stop offset="1" stop-color="#b9862f"/></linearGradient>
<clipPath id="feito"><rect x="0" y="0" width="${W}" height="0"/></clipPath></defs>
<circle class="sol-halo" cx="182" cy="14" r="150" fill="url(#halo)"/><circle cx="182" cy="16" r="62" fill="#f6b93b"/><circle cx="182" cy="16" r="62" fill="#fff" opacity=".12"/>
<path d="M-4 40V4l44-22 38 26 52-34 50 30 46-28 58 34 54-26 56 30v26z" fill="#b9d9e4"/><path d="M-4 44V20l60-18 70 20 64-16 80 18 70-14 54 16v18z" fill="#a9d2d6"/>
${faixas}${lavoura}
<polygon points="${esq}${dir}" fill="#c58f58"/><path d="${ramos}" fill="none" stroke="#c58f58" stroke-width="78" stroke-linecap="round"/>
<polygon points="${esq}${dir}" fill="#ecc089" transform="translate(0 -1.5)"/><path d="${ramos}" fill="none" stroke="#ecc089" stroke-width="72" stroke-linecap="round"/>
<polygon points="${esq}${dir}" fill="url(#luz)" opacity=".7"/>
<path d="${linha}" fill="none" stroke="#fff6e2" stroke-width="2.6" stroke-dasharray="9 11" stroke-linecap="round" opacity=".85"/>
<g clip-path="url(#feito)"><path d="${linha}" fill="none" stroke="#009dda" stroke-width="4" stroke-linecap="round"/><path d="${linha}" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".7"/></g>
${itens}
<g class="viajante"><circle r="17" fill="url(#halo)"/><circle r="6.2" fill="#fff"/><circle r="4" fill="#f6b93b"/></g>
</svg>`;
  }

  const box = document.querySelector('#estrada');
  if (!box) return;
  box.insertAdjacentHTML('afterbegin', desenho());
  const total = CENA.altura + CENA.ceu;
  const lista = box.querySelector('.marcos');
  lista.innerHTML = marcos.map((m, i) => {
    const p = posicaoMarco(i);
    return `<li style="--x:${(p.x / CENA.largura * 100).toFixed(2)}%;--y:${((p.y + CENA.ceu) / total * 100).toFixed(2)}%;--s:${p.escala.toFixed(2)}">` +
      `<button class="marco" data-topic="${m.id}" data-y="${p.y}"><svg class="arte cena" viewBox="0 0 150 100" aria-hidden="true" focusable="false">${cenas[m.id]}</svg>` +
      `<span class="chip"><small>${m.cena}</small>${m.rotulo}</span></button></li>`;
  }).join('');

  const jornada = box.closest('.jornada'), botoes = [...box.querySelectorAll('.marco')];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const viajante = box.querySelector('.viajante'), feito = box.querySelector('#feito rect'), svg = box.querySelector('svg');
  let pedido = 0, maior = 0;
  function acompanhar() {
    pedido = 0;
    const r = svg.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const y = Math.max(CENA.inicio, Math.min(CENA.fim, (innerHeight * .62 - r.top) / r.height * total - CENA.ceu));
    viajante.setAttribute('transform', `translate(${centro(y).toFixed(1)} ${y.toFixed(1)}) scale(${(.55 + y / CENA.altura).toFixed(2)})`);
    if (y > maior) { maior = y; feito.setAttribute('height', y); }
    botoes.forEach(b => { if (y >= b.dataset.y - 46) b.classList.add('visto'); });
  }
  function preparar() {
    if (calmo.matches) {
      jornada.classList.add('calma');
      botoes.forEach(b => b.classList.add('visto'));
      feito.setAttribute('height', CENA.fim);
    } else {
      jornada.classList.remove('calma');
      acompanhar();
    }
  }
  addEventListener('scroll', () => { if (!calmo.matches && !pedido) pedido = requestAnimationFrame(acompanhar); }, {passive: true});
  addEventListener('resize', preparar);
  calmo.addEventListener('change', preparar);
  // Nuvens e folhas só se mexem enquanto a estrada está na tela.
  new IntersectionObserver(e => jornada.classList.toggle('viva', e[0].isIntersecting)).observe(jornada);
  preparar();
})();
