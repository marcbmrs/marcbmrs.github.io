/* Desenha cada burger a partir das camadas reais do cardápio. */
(function (raiz, fabrica) {
  const a = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = a;
  else raiz.AliancaArte = a;
})(typeof self !== 'undefined' ? self : this, function () {
  const T = 'stroke="#1a0f08" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
  const p = (d, cor) => `<path d="${d}" fill="${cor}" ${T}/>`;
  const brilho = (d) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>`;

  const molho = (cor, h = 10) => ({ h, svg: p('M22 0H218Q226 0 226 6Q226 12 216 12H196Q192 26 184 26Q176 26 174 12H136Q132 20 126 20Q120 20 118 12H82Q78 30 69 30Q60 30 58 12H26Q14 12 14 6Q14 0 22 0Z', cor) + brilho('M34 5H92') });
  const queijo = (cor) => ({ h: 9, svg: p('M18 0H222Q228 0 224 5L206 9H188L168 28L146 9H92L70 24L50 9H30L16 6Q12 0 18 0Z', cor) + brilho('M36 4H70') });
  const onda = (cor, h = 15) => ({ h, svg: p('M12 4Q12 0 20 0H220Q228 0 228 4Q230 18 216 16Q206 26 194 16Q182 26 170 17Q158 27 146 17Q134 27 120 17Q106 27 94 17Q82 27 70 17Q58 26 46 16Q34 26 24 16Q10 18 12 4Z', cor) + brilho('M30 6Q60 12 90 6') });
  const bife = (cor, h = 30) => ({
    h,
    svg: `<rect x="16" y="0" width="208" height="${h + 4}" rx="${(h + 4) / 2}" fill="${cor}" ${T}/>` +
      [48, 84, 120, 156, 192].map((x) => `<path d="M${x} 8l-9 ${h - 14}" stroke="#1a0f08" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>`).join('') + brilho('M34 8H62')
  });
  const rodelas = (cor, miolo, n, h = 15) => {
    const w = 196 / n;
    let s = '';
    for (let i = 0; i < n; i++) {
      const x = 22 + i * w;
      s += `<rect x="${x}" y="0" width="${w + 2}" height="${h + 4}" rx="${(h + 4) / 2}" fill="${cor}" ${T}/><path d="M${x + 14} ${(h + 4) / 2}h${w - 28}" stroke="${miolo}" stroke-width="5" stroke-linecap="round"/>`;
    }
    return { h, svg: s };
  };
  // Padrão fixo: o desenho sai igual em toda visita.
  const fios = (cores, h = 18, n = 17) => {
    let s = '';
    for (let i = 0; i < n; i++) {
      const x = 18 + (i * 182) / n;
      const y = 5 + (((i * 7) % 11) * (h - 8)) / 10;
      const d = `M${x} ${y}q10 ${i % 2 ? -10 : 10} 22 ${i % 3 ? 3 : -4}`;
      s += `<path d="${d}" fill="none" stroke="#1a0f08" stroke-width="14" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${cores[i % cores.length]}" stroke-width="9" stroke-linecap="round"/>`;
    }
    return { h, svg: s };
  };
  const aros = (cor, claro) => {
    let s = '';
    for (let i = 0; i < 4; i++) s += `<ellipse cx="${46 + i * 49}" cy="10" rx="31" ry="9" fill="${claro}" ${T}/><ellipse cx="${46 + i * 49}" cy="10" rx="22" ry="4" fill="none" stroke="${cor}" stroke-width="4"/>`;
    return { h: 14, svg: s };
  };
  const paoTopo = (cor, sombra) => ({
    h: 70,
    svg: p('M20 60C14 18 66 0 120 0S226 18 220 60Q220 74 206 74H34Q20 74 20 60Z', cor) +
      `<path d="M24 60Q60 70 120 70T216 60Q216 72 206 72H34Q24 72 24 60Z" fill="${sombra}"/>` +
      [[78, 24, 20], [112, 14, -10], [150, 22, 25], [96, 42, -20], [134, 42, 10], [176, 40, 30], [62, 46, -30]]
        .map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="4" transform="rotate(${r} ${x} ${y})" fill="#ffeec2" stroke="#1a0f08" stroke-width="2"/>`).join('') +
      brilho('M40 40Q48 22 66 15')
  });
  const paoBase = (cor, sombra) => ({ h: 40, svg: p('M22 6Q22 0 30 0H210Q218 0 218 6V18Q218 40 190 40H50Q22 40 22 18Z', cor) + `<path d="M24 22Q26 38 50 38H190Q214 38 216 22Q180 30 120 30T24 22Z" fill="${sombra}"/>` });

  const C = {
    paoTopo: ['Pão', paoTopo('#f0a23a', '#d6802a')],
    paoBase: ['Pão', paoBase('#f0a23a', '#d6802a')],
    paoTopoAustraliano: ['Pão australiano', paoTopo('#7a4420', '#5c3015')],
    paoBaseAustraliano: ['Pão australiano', paoBase('#7a4420', '#5c3015')],
    bife: ['Bife', bife('#6b3a1e')],
    bifeSmash: ['Bife smash', bife('#6b3a1e', 19)],
    bifeDefumado: ['Bife defumado', bife('#4b2413')],
    bifeFrango: ['Bife de frango', bife('#e0a04d')],
    cheddar: ['Queijo cheddar', queijo('#ffac1c')],
    mussarela: ['Queijo mussarela', queijo('#ffe9a8')],
    cremeCheddar: ['Creme cheddar', molho('#ff9412')],
    provolone: ['Disco de provolone', { h: 26, svg: `<rect x="24" y="0" width="192" height="30" rx="13" fill="#e8b765" ${T}/><rect x="36" y="8" width="168" height="13" rx="6" fill="#fff0c4"/>` }],
    bacon: ['Bacon crocante', { h: 17, svg: p('M10 4Q28 -6 46 4T82 4T118 4T154 4T190 4T230 4L230 18Q210 8 190 18T154 18T118 18T82 18T46 18T10 18Z', '#b3321f') + '<path d="M16 11Q30 3 46 11T82 11T118 11T154 11T190 11T224 11" fill="none" stroke="#ffc9a3" stroke-width="5"/>' }],
    alface: ['Alface', onda('#8fd145')],
    rucula: ['Rúcula', onda('#4c9a3a')],
    tomate: ['Tomate', rodelas('#ea3d2c', '#ffb199', 3)],
    picles: ['Picles americano', rodelas('#8aa83a', '#d7e69a', 5, 12)],
    anelCebola: ['Anel de cebola frito', { h: 24, svg: [22, 122].map((x) => `<rect x="${x}" y="0" width="96" height="28" rx="14" fill="#e08a24" ${T}/><rect x="${x + 20}" y="10" width="56" height="8" rx="4" fill="#fff3d6"/>`).join('') }],
    cebolaCrispy: ['Cebola crispy', fios(['#e79a35', '#f7c15c', '#d07a1f'], 20)],
    cebolaCaramelizada: ['Cebola caramelizada', fios(['#a35a22', '#c77b31'], 16)],
    cebolaRoxa: ['Cebola roxa', aros('#8d2f78', '#f1cfe6')],
    cebolaChapa: ['Cebola na chapa', aros('#d8b26a', '#fff6df')],
    pimentao: ['Pimentão na chapa', fios(['#3e9b3a', '#e2382a', '#f4b52b'], 14, 13)],
    coleslaw: ['Salada coleslaw', fios(['#f7f2dc', '#b9d98a', '#ff9a4a'], 20)],
    pulled: ['Pulled de carne suína', fios(['#9c4f27', '#b9683a', '#7d3b1c'], 26, 22)],
    maionese: ['Maionese caseira', molho('#fff3cf')],
    maioneseBacon: ['Maionese de bacon', molho('#ffdfb5')],
    barbecue: ['Barbecue', molho('#6e1f12')],
    geleia: ['Geleia de pimenta', molho('#e0281f')],
    molhoSweet: ['Molho sweet', molho('#ff8f5c')],
    nutella: ['Nutella', molho('#5a2f1a')],
    morango: ['Morango', { h: 28, svg: [44, 82, 120, 158, 196].map((x) => p(`M${x - 24} 4Q${x} -6 ${x + 24} 4Q${x + 16} 32 ${x} 34Q${x - 16} 32 ${x - 24} 4Z`, '#f0334a') + `<path d="M${x - 7} 12v4M${x + 7} 12v4M${x} 20v4" stroke="#ffd0c0" stroke-width="3" stroke-linecap="round"/>`).join('') }]
  };

  const existe = (id) => Object.prototype.hasOwnProperty.call(C, id);
  const nomeCamada = (id) => C[id][0];

  function burger(camadas) {
    let y = 4;
    const pos = camadas.map((id) => { const atual = y; y += C[id][1].h; return atual; });
    // De baixo para cima: o queijo derrete por cima do bife.
    const g = camadas.map((id, i) => `<g transform="translate(0 ${pos[i]})"><g class="camada" style="--c:${camadas.length - 1 - i}">${C[id][1].svg}</g></g>`).reverse().join('');
    return `<svg class="burger" viewBox="0 0 240 ${y + 8}" aria-hidden="true" focusable="false">${g}</svg>`;
  }

  const camada = (id) => `<svg viewBox="4 -6 232 ${C[id][1].h + 26}" aria-hidden="true" focusable="false">${C[id][1].svg}</svg>`;

  return { burger, camada, nomeCamada, existe };
});
