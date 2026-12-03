/* Desenha uma faca em SVG a partir das escolhas (lâmina, polegadas, aço, cabo, bainha).
   Usado no montador e na sequência "Do fogo à bainha". Sem DOM: devolve texto SVG. */
(function (raiz, fabrica) {
  const a = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = a;
  else raiz.LidaArte = a;
})(typeof self !== 'undefined' ? self : this, function () {
  const BX = 640;     // onde a lâmina encontra o cabo
  const Y = 120;      // linha central
  const r = (n) => Math.round(n * 10) / 10;

  const comprimento = (pol) => 60 + Math.min(12, Math.max(4, Number(pol) || 8)) * 48;

  // Cada perfil devolve o contorno da lâmina e a linha do fio (para o brilho de afiação).
  const PERFIS = {
    tradicional(L) {
      const t = BX - L;
      const fio = `M${r(t)},112 Q${r(BX - L * 0.78)},144 ${r(BX - L * 0.45)},143 L${BX},142`;
      return { corpo: `M${BX},96 L${r(BX - L * 0.8)},96 Q${r(BX - L * 0.97)},97 ${r(t)},112 Q${r(BX - L * 0.78)},144 ${r(BX - L * 0.45)},143 L${BX},142 Z`, fio, marca: [BX - 46, 116] };
    },
    chimango(L) {
      const t = BX - L;
      return { corpo: `M${BX},100 Q${r(BX - L * 0.55)},98 ${r(t)},118 Q${r(BX - L * 0.55)},140 ${BX},138 Z`, fio: `M${r(t)},118 Q${r(BX - L * 0.55)},140 ${BX},138`, marca: [BX - 46, 122] };
    },
    javalizeira(L) {
      const t = BX - L;
      return { corpo: `M${BX},98 L${r(BX - L * 0.7)},101 Q${r(BX - L * 0.92)},104 ${r(t)},116 Q${r(BX - L * 0.8)},138 ${r(BX - L * 0.5)},139 L${BX},140 Z`, fio: `M${r(t)},116 Q${r(BX - L * 0.8)},138 ${r(BX - L * 0.5)},139 L${BX},140`, marca: [BX - 46, 122] };
    },
    adaga(L) {
      const t = BX - L;
      return { corpo: `M${BX},94 L${r(t)},120 L${BX},146 Z`, fio: `M${BX},94 L${r(t)},120 L${BX},146`, nervura: `M${BX - 4},120 L${r(BX - L * 0.95)},120`, guarda: true, marca: [BX - 54, 112] };
    },
    skinner(L) {
      const t = BX - L;
      return { corpo: `M${BX},96 L${r(BX - L * 0.45)},96 Q${r(BX - L * 0.75)},96 ${r(t)},82 Q${r(BX - L * 0.95)},150 ${r(BX - L * 0.45)},148 L${BX},144 Z`, fio: `M${r(t)},82 Q${r(BX - L * 0.95)},150 ${r(BX - L * 0.45)},148 L${BX},144`, gancho: [BX - L * 0.62, 96], marca: [BX - 40, 122] };
    },
    unha(L) {
      const t = BX - L;
      const cx = r(BX - L * 0.24);
      const furo = ` M${r(cx + 13)},118 a13,13 0 1,0 -26,0 a13,13 0 1,0 26,0 Z`;
      return { corpo: `M${BX},88 L${r(BX - L * 0.55)},86 Q${r(BX - L * 0.95)},86 ${r(t)},110 Q${r(BX - L * 0.85)},150 ${r(BX - L * 0.4)},150 L${BX},150 Z` + furo, fio: `M${r(t)},110 Q${r(BX - L * 0.85)},150 ${r(BX - L * 0.4)},150 L${BX},150`, marca: [BX - L * 0.5, 116] };
    }
  };

  const ACOS = {
    carbono: ['#353a41', '#5f666e', '#a9b0b7', '#e4e8ec'],
    inox: ['#8d959d', '#c9cfd5', '#eef1f4', '#ffffff'],
    grosa: ['#3a3f45', '#666d75', '#a3a9b0', '#dfe3e7'],
    tosquia: ['#7d858d', '#b9c0c7', '#e3e7eb', '#fbfcfd']
  };

  const CABOS = {
    osso: { a: '#f4ecdb', b: '#d6c8a9', listra: null },
    'osso-torcido': { a: '#f1e7d1', b: '#c9b993', listra: '#bfae86' },
    'madeira-torcida': { a: '#9a663a', b: '#5f3a1d', listra: '#4a2b14' },
    roxinho: { a: '#9b3442', b: '#561722', listra: null, veio: '#3e0f18' },
    imbuia: { a: '#6a4528', b: '#33200f', listra: null, veio: '#24160a', aneis: true },
    perolado: { a: '#fbf8f2', b: '#dfe3ea', listra: '#efe6f3' },
    missioneira: { a: '#23805e', b: '#0d3f2e', listra: null, veio: '#0a3022', cruz: true }
  };

  function desenhar(op, id) {
    const p = id || 'f';
    const L = comprimento(op.polegadas);
    const perfil = (PERFIS[op.lamina] || PERFIS.tradicional)(L);
    const aco = ACOS[op.aco] || ACOS.carbono;
    const cabo = CABOS[op.cabo] || CABOS.osso;
    const ouro = `url(#${p}-ouro)`;
    const t = BX - L;
    const bainha = op.bainha !== false;

    const defs = `
      <linearGradient id="${p}-aco" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${aco[0]}"/><stop offset=".45" stop-color="${aco[1]}"/>
        <stop offset=".75" stop-color="${aco[2]}"/><stop offset="1" stop-color="${aco[3]}"/>
      </linearGradient>
      <linearGradient id="${p}-quente" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#ffe29a"/><stop offset=".45" stop-color="#ff9a2e"/><stop offset="1" stop-color="#c2360f"/>
      </linearGradient>
      <linearGradient id="${p}-ouro" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#f6dc93"/><stop offset=".5" stop-color="#b8863b"/><stop offset="1" stop-color="#7a5320"/>
      </linearGradient>
      <linearGradient id="${p}-cabo" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${cabo.a}"/><stop offset=".55" stop-color="${cabo.b}"/><stop offset="1" stop-color="${cabo.a}" stop-opacity=".85"/>
      </linearGradient>
      <linearGradient id="${p}-couro" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#7a4d2a"/><stop offset="1" stop-color="#3f2410"/>
      </linearGradient>
      <linearGradient id="${p}-luz" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
      </linearGradient>
      <pattern id="${p}-grosa" width="9" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
        <path d="M1,6 L5,1" stroke="#22262b" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>
        <path d="M2,6.5 L6,1.5" stroke="#f3f5f7" stroke-width=".7" opacity=".55"/>
      </pattern>
      <pattern id="${p}-cetim" width="6" height="3" patternUnits="userSpaceOnUse">
        <path d="M0,1.5 H6" stroke="#fff" stroke-width=".5" opacity=".35"/>
      </pattern>
      <pattern id="${p}-torcido" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
        <rect width="6" height="14" fill="${cabo.listra || 'transparent'}" opacity=".75"/>
      </pattern>
      <pattern id="${p}-veio" width="60" height="12" patternUnits="userSpaceOnUse">
        <path d="M0,4 C15,1 25,8 40,5 S55,2 60,4 M0,10 C12,8 30,12 60,9" stroke="${cabo.veio || 'transparent'}" stroke-width="1" fill="none" opacity=".6"/>
      </pattern>
      <clipPath id="${p}-clip"><path d="${perfil.corpo}" fill-rule="evenodd"/></clipPath>`;

    const caboPath = `M${BX + 14},99 L${BX + 228},95 Q${BX + 256},95 ${BX + 258},120 Q${BX + 256},145 ${BX + 228},145 L${BX + 14},141 Z`;

    let textura = '';
    if (op.aco === 'grosa') textura = `<rect class="f-textura" x="${r(t)}" y="80" width="${L}" height="80" fill="url(#${p}-grosa)" clip-path="url(#${p}-clip)"/>`;
    if (op.aco === 'tosquia') textura = `<rect class="f-textura" x="${r(t)}" y="80" width="${L}" height="80" fill="url(#${p}-cetim)" clip-path="url(#${p}-clip)"/>`;

    const bainhaSvg = !bainha ? '' : `
      <g class="f-bainha" transform="translate(0 10) rotate(-3 ${BX} 150)">
        <path d="M${BX + 46},136 L${r(t + 24)},140 Q${r(t - 10)},152 ${r(t + 22)},170 L${BX + 46},172 Q${BX + 58},154 ${BX + 46},136 Z" fill="url(#${p}-couro)"/>
        <path d="M${BX + 40},141 L${r(t + 26)},145 Q${r(t + 2)},153 ${r(t + 25)},165 L${BX + 40},167" fill="none" stroke="#e7cb94" stroke-width="1.6" stroke-dasharray="5 4" opacity=".8"/>
        <circle cx="${BX + 22}" cy="148" r="3.2" fill="${ouro}"/><circle cx="${BX + 22}" cy="162" r="3.2" fill="${ouro}"/>
        <circle cx="${r(BX - L * 0.35)}" cy="156" r="8" fill="none" stroke="${ouro}" stroke-width="2"/>
      </g>`;

    let enfeites = '';
    if (cabo.aneis) enfeites += `<rect x="${BX + 92}" y="96" width="9" height="48" rx="2" fill="${ouro}"/><rect x="${BX + 178}" y="95" width="9" height="50" rx="2" fill="${ouro}"/>`;
    if (cabo.cruz) {
      const cx = BX + 136;
      enfeites += `<g stroke="${ouro}" stroke-width="3.2" stroke-linecap="round"><path d="M${cx},103 V137"/><path d="M${cx - 11},111 H${cx + 11}"/><path d="M${cx - 8},122 H${cx + 8}"/></g>`;
    }

    const guarda = perfil.guarda
      ? `<rect x="${BX - 6}" y="76" width="14" height="88" rx="5" fill="url(#${p}-aco)" stroke="#2a2d31" stroke-width="1"/>`
      : '';
    const gancho = perfil.gancho ? `<circle cx="${r(perfil.gancho[0])}" cy="${perfil.gancho[1] + 3}" r="7" fill="var(--faca-fundo, #120e0b)"/>` : '';
    const nervura = perfil.nervura ? `<path d="${perfil.nervura}" stroke="#2b3035" stroke-width="1.4" opacity=".55"/>` : '';

    // ajustar: enquadra só a faca (forja); sem ele, a régua é fixa e o tamanho aparece (montador)
    const x0 = op.ajustar ? Math.floor(t - 24) : -20;
    const largura = BX + 290 - x0;
    return `<svg class="faca-svg" viewBox="${x0} 62 ${largura} 128" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Desenho da faca escolhida">
      <defs>${defs}</defs>
      ${bainhaSvg}
      <g class="f-faca">
        <g class="f-lamina">
          <path class="f-corpo" d="${perfil.corpo}" fill="url(#${p}-aco)" fill-rule="evenodd" stroke="#24282d" stroke-width="1"/>
          <path class="f-calor" d="${perfil.corpo}" fill="url(#${p}-quente)" fill-rule="evenodd"/>
          ${textura}${nervura}${gancho}
          <text class="f-marca" x="${r(perfil.marca[0])}" y="${perfil.marca[1]}" font-family="Georgia, serif" font-size="13" font-weight="700" fill="#1d2024" opacity=".45">LF</text>
          <path class="f-fio" d="${perfil.fio}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" pathLength="1"/>
          <rect class="f-brilho" x="${r(t - 120)}" y="70" width="110" height="100" fill="url(#${p}-luz)" clip-path="url(#${p}-clip)"/>
        </g>
        <g class="f-cabo">
          ${guarda}
          <rect x="${BX}" y="95" width="18" height="50" rx="4" fill="${ouro}" stroke="#5c3d16" stroke-width="1"/>
          <path d="${caboPath}" fill="url(#${p}-cabo)" stroke="rgba(0,0,0,.35)" stroke-width="1"/>
          <path d="${caboPath}" fill="url(#${p}-torcido)"/>
          <path d="${caboPath}" fill="url(#${p}-veio)"/>
          ${enfeites}
          <path d="M${BX + 248},100 Q${BX + 270},100 ${BX + 272},120 Q${BX + 270},140 ${BX + 248},140 Z" fill="${ouro}" stroke="#5c3d16" stroke-width="1"/>
        </g>
      </g>
    </svg>`;
  }

  return { desenhar, comprimento, PERFIS: Object.keys(PERFIS), ACOS: Object.keys(ACOS), CABOS: Object.keys(CABOS) };
});
