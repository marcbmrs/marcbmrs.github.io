/* Severo Garage V6 · Estrada da Fome · desenho da maquete em Canvas 2D.
   Tudo é desenhado em cores de dia. A noite vem depois, em mapa.js: um tom azul-violeta multiplicado por cima
   e as luzes somadas (faróis, postes, janelas, garagens). Vista de cima, levemente inclinada: o que tem altura sobe no eixo y.
   Desenhos autorais e genéricos. Nenhum logotipo de montadora ou de terceiros. */
(function () {
  const R = window.Rota, W = R.LARGURA, H = R.ALTURA, BORDA = 34, TAU = Math.PI * 2;
  const ASFALTO = 44, SOMBRA = 'rgba(22,24,46,.34)';

  function sorteio(semente) {
    return () => { semente |= 0; semente = semente + 0x6D2B79F5 | 0; let t = Math.imul(semente ^ semente >>> 15, 1 | semente); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }

  /* ---------- água ---------- */
  const TAQUARI = R.curva([[905, -40], [880, 160], [838, 318], [716, 452], [644, 532], [622, 640], [646, 762], [700, 846], [730, 902]], 10);
  const JACUI = R.curva([[-40, 802], [120, 790], [262, 842], [384, 868], [500, 882], [600, 852], [690, 866], [730, 902]], 10);
  const MARGEM_OESTE = [[708, 884], [742, 930], [762, 988], [742, 1078], [704, 1180], [692, 1300], [706, 1400], [686, 1470], [652, 1540], [642, 1620], [664, 1720]];
  const MARGEM_LESTE = [[964, 1720], [954, 1600], [962, 1400], [970, 1200], [952, 1040], [902, 1000], [844, 986], [798, 952], [754, 890]];
  const LAGO = R.curva(MARGEM_OESTE, 12).concat(R.curva(MARGEM_LESTE, 12));
  const RIOS = [{ linha: TAQUARI, larg: 26 }, { linha: JACUI, larg: 30 }];

  function noLago(x, y) {
    let dentro = false;
    for (let i = 0, j = LAGO.length - 1; i < LAGO.length; j = i++) {
      const a = LAGO[i], b = LAGO[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) dentro = !dentro;
    }
    return dentro;
  }
  function distLinha(linha, x, y) {
    let d = Infinity;
    for (let i = 1; i < linha.length; i++) {
      const a = linha[i - 1], b = linha[i], dx = b[0] - a[0], dy = b[1] - a[1];
      const f = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
      d = Math.min(d, Math.hypot(x - a[0] - dx * f, y - a[1] - dy * f));
    }
    return d;
  }
  const naAgua = (x, y, folga = 0) => noLago(x, y) || RIOS.some(r => distLinha(r.linha, x, y) < r.larg / 2 + folga) || (folga && distLinha(LAGO, x, y) < folga);
  const distEstrada = (x, y) => Math.min(...Object.values(R.TRECHOS).map(t => distLinha(t.linha, x, y)));

  /* onde nada pode nascer: garagens e marcos das cidades */
  const RESERVAS = [];
  const GARAGENS = Object.values(R.NOS).filter(n => n.porta).map(n => {
    const [px, py] = n.porta;
    RESERVAS.push([px - 104, py - 176, px + 112, py + 40]);
    return { id: n.garagem, px, py };
  });
  const reservar = (x0, y0, x1, y1) => RESERVAS.push([x0, y0, x1, y1]);
  const livre = (x, y, folga) => x > 10 && x < W - 10 && y > 14 && y < H - 8 && !naAgua(x, y, folga * 0.6) && distEstrada(x, y) > ASFALTO / 2 + 8 + folga &&
    !RESERVAS.some(r => x > r[0] - folga && x < r[2] + folga && y > r[1] - folga && y < r[3] + folga);

  /* ---------- utilitários de pintura ---------- */
  function caminho(c, pts, fechar) {
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    if (fechar) c.closePath();
  }
  function elipse(c, x, y, rx, ry, cor) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = cor; c.fill(); }
  function brilho(l, x, y, r, cor, forca = 1, ry) {
    const g = l.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${cor},${forca})`); g.addColorStop(0.45, `rgba(${cor},${forca * 0.32})`); g.addColorStop(1, `rgba(${cor},0)`);
    l.save(); l.translate(x, y); l.scale(1, (ry || r) / r); l.translate(-x, -y);
    l.fillStyle = g; l.fillRect(x - r, y - r, r * 2, r * 2); l.restore();
  }
  const QUENTE = '255,190,92', BRANCA = '255,244,214';

  /* caixa vista de cima e de frente: parede sul visível, telhado deslocado para cima pela altura */
  function caixa(c, x, y, w, d, h, parede, telhado, sombra = true) {
    if (sombra) { caminho(c, [[x, y], [x + w, y], [x + w + h * 0.6, y + h * 0.22], [x + w + h * 0.6, y - d * 0.5 + h * 0.22], [x + w, y - d * 0.5 - h], [x, y - h]], true); c.fillStyle = SOMBRA; c.fill(); }
    c.fillStyle = parede; c.fillRect(x, y - h, w, h);
    c.fillStyle = telhado; c.fillRect(x, y - h - d * 0.5, w, d * 0.5);
    c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(x, y - h - d * 0.5, w, 1.6);
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x, y - h, w, 2);
  }
  function janelas(c, l, x, y, w, h, colunas, linhas, rnd, acesa = 0.6) {
    const lw = w / (colunas * 2 + 1), lh = h / (linhas * 2 + 1);
    for (let i = 0; i < colunas; i++) for (let j = 0; j < linhas; j++) {
      const jx = x + lw * (1 + i * 2), jy = y + lh * (1 + j * 2);
      c.fillStyle = '#33414f'; c.fillRect(jx, jy, lw, lh);
      if (rnd() < acesa) { l.fillStyle = 'rgba(255,205,120,.95)'; l.fillRect(jx, jy, lw, lh); brilho(l, jx + lw / 2, jy + lh / 2, lw * 2.6, QUENTE, 0.3); }
    }
  }

  function arvore(c, x, y, r, rnd) {
    const tom = rnd();
    elipse(c, x + r * 0.85, y + r * 0.2, r * 1.25, r * 0.55, SOMBRA);
    elipse(c, x, y - r * 0.15, r * 0.5, r * 0.22, 'rgba(18,22,30,.4)');
    elipse(c, x, y - r * 0.95, r, r * 0.92, tom < 0.5 ? '#2c4a2a' : '#34512a');
    elipse(c, x - r * 0.14, y - r * 1.1, r * 0.8, r * 0.74, tom < 0.5 ? '#3d6a33' : '#4b6f31');
    elipse(c, x - r * 0.32, y - r * 1.34, r * 0.46, r * 0.4, tom < 0.5 ? '#5d8c40' : '#739043');
    elipse(c, x - r * 0.46, y - r * 1.46, r * 0.18, r * 0.14, 'rgba(255,232,150,.3)');
  }
  /* araucária, o pinheiro do Sul: tronco alto e copa em taça */
  function araucaria(c, x, y, s) {
    elipse(c, x + s * 1.5, y + s * 0.35, s * 1.5, s * 0.45, SOMBRA);
    c.strokeStyle = '#3d2c1e'; c.lineWidth = s * 0.26; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - s * 2.5); c.stroke();
    elipse(c, x, y - s * 2.1, s * 0.85, s * 0.3, '#213c27');
    elipse(c, x, y - s * 2.75, s * 1.3, s * 0.52, '#274830');
    elipse(c, x - s * 0.2, y - s * 2.92, s * 0.95, s * 0.34, '#34603a');
    elipse(c, x - s * 0.45, y - s * 3.02, s * 0.4, s * 0.13, 'rgba(255,232,150,.22)');
  }
  function casa(c, l, x, y, w, h, rnd) {
    const paredes = ['#e4d6b8', '#d8c3a0', '#c9b79a', '#ead9c4', '#b9c4c0'], telhados = ['#9a4a2c', '#84402a', '#a8563a', '#5a5d63'];
    caixa(c, x - w / 2, y, w, w * 0.9, h, paredes[rnd() * paredes.length | 0], telhados[rnd() * telhados.length | 0]);
    c.fillStyle = '#3b2a20'; c.fillRect(x - 2, y - h * 0.62, 4, h * 0.62);
    janelas(c, l, x - w / 2, y - h * 0.95, w, h * 0.6, 2, 1, rnd, 0.75);
  }
  function poste(c, l, x, y, lado = 1) {
    elipse(c, x + 9, y + 2, 9, 2.4, SOMBRA);
    c.strokeStyle = '#2c2d31'; c.lineWidth = 1.7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 30); c.lineTo(x + 9 * lado, y - 32); c.stroke();
    c.fillStyle = '#e9e2c8'; c.fillRect(x + 6 * lado - 2, y - 33, 5, 2.4);
    brilho(l, x + 12 * lado, y + 6, 52, QUENTE, 0.5, 30);
    brilho(l, x + 8 * lado, y - 31, 7, BRANCA, 1);
  }
  function placaBR(c, x, y, numero) {
    c.strokeStyle = '#4a4a4a'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 14); c.stroke();
    caminho(c, [[x - 9, y - 30], [x + 9, y - 30], [x + 9, y - 19], [x, y - 12], [x - 9, y - 19]], true);
    c.fillStyle = '#f4f1e6'; c.fill(); c.strokeStyle = '#1b1b1b'; c.lineWidth = 1; c.stroke();
    c.fillStyle = '#1b1b1b'; c.textAlign = 'center'; c.font = '800 5px Oficina, Arial Narrow, sans-serif'; c.fillText('BR', x, y - 24.5);
    c.font = '800 7.5px Oficina, Arial Narrow, sans-serif'; c.fillText(numero, x, y - 17.2);
  }
  function placaAviso(c, x, y) {
    c.strokeStyle = '#4a4a4a'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 12); c.stroke();
    caminho(c, [[x, y - 28], [x + 8, y - 20], [x, y - 12], [x - 8, y - 20]], true);
    c.fillStyle = '#ffc329'; c.fill(); c.strokeStyle = '#151515'; c.lineWidth = 1.1; c.stroke();
    c.beginPath(); c.moveTo(x - 3, y - 18); c.quadraticCurveTo(x, y - 25, x + 3, y - 18); c.stroke();
  }
  function pneus(c, x, y, n = 3) {
    elipse(c, x + 6, y + 1, 11, 4, SOMBRA);
    for (let i = 0; i < n; i++) { elipse(c, x, y - i * 4.4, 7.5, 3.6, '#17181a'); elipse(c, x, y - i * 4.4 - 0.6, 3.6, 1.6, '#3a3b3f'); }
  }

  /* ---------- terreno ---------- */
  function terreno(c, rnd) {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#48683b'); g.addColorStop(0.32, '#5d7c42'); g.addColorStop(0.62, '#7f9049'); g.addColorStop(1, '#a09a55');
    c.fillStyle = g; c.fillRect(-BORDA, -BORDA, W + BORDA * 2, H + BORDA * 2);
    /* relevo: morros da serra ao norte, coxilhas longas do pampa ao sul */
    for (let i = 0; i < 26; i++) {
      const x = rnd() * W, y = rnd() * H, sul = y > 900, rx = (sul ? 110 : 60) + rnd() * 80, ry = rx * (sul ? 0.28 : 0.5);
      const m = c.createRadialGradient(x - rx * 0.3, y - ry * 0.5, 4, x, y, rx);
      m.addColorStop(0, 'rgba(236,226,150,.16)'); m.addColorStop(0.6, 'rgba(236,226,150,0)'); m.addColorStop(1, 'rgba(20,34,28,.16)');
      c.save(); c.translate(x, y); c.scale(1, ry / rx); c.translate(-x, -y); c.fillStyle = m; c.beginPath(); c.arc(x, y, rx, 0, TAU); c.fill(); c.restore();
    }
    /* lavouras em faixas */
    const cores = ['#b3a650', '#8ea24a', '#c4b259', '#6f9146', '#a98f48', '#93ad5a'];
    for (let i = 0, feitas = 0; i < 400 && feitas < 30; i++) {
      const x = 40 + rnd() * (W - 80), y = 60 + rnd() * (H - 100), w = 46 + rnd() * 60, h = 30 + rnd() * 34, a = (rnd() - 0.5) * 0.9;
      const cantos = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2], [0, 0]].map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]);
      if (!cantos.every(p => livre(p[0], p[1], 10))) continue;
      feitas++;
      c.save(); c.translate(x, y); c.rotate(a);
      c.fillStyle = cores[rnd() * cores.length | 0]; c.globalAlpha = 0.78; c.fillRect(-w / 2, -h / 2, w, h); c.globalAlpha = 1;
      c.strokeStyle = 'rgba(40,52,24,.2)'; c.lineWidth = 1;
      for (let k = -h / 2 + 3; k < h / 2; k += 4.5) { c.beginPath(); c.moveTo(-w / 2, k); c.lineTo(w / 2, k); c.stroke(); }
      c.strokeStyle = 'rgba(40,52,24,.32)'; c.strokeRect(-w / 2, -h / 2, w, h);
      c.restore();
      reservar(x - w / 2, y - h / 2, x + w / 2, y + h / 2);
    }
    /* grão do terreno */
    for (let i = 0; i < 5200; i++) { c.fillStyle = rnd() < 0.5 ? 'rgba(20,40,20,.1)' : 'rgba(240,230,160,.09)'; c.fillRect(rnd() * W, rnd() * H, 1.6, 1.6); }
  }

  function agua(c, rnd) {
    const traco = (larg, cor) => { c.lineWidth = larg; c.strokeStyle = cor; c.lineJoin = c.lineCap = 'round'; for (const r of RIOS) { caminho(c, r.linha); c.lineWidth = r.larg + larg; c.stroke(); } caminho(c, LAGO, true); c.lineWidth = larg; c.stroke(); };
    traco(16, '#6c7f3f'); traco(8, '#cdbb86');
    const g = c.createLinearGradient(0, 300, 0, H);
    g.addColorStop(0, '#3a7d7c'); g.addColorStop(1, '#2a6274');
    c.fillStyle = g; caminho(c, LAGO, true); c.fill();
    c.strokeStyle = g; for (const r of RIOS) { caminho(c, r.linha); c.lineWidth = r.larg; c.stroke(); }
    /* fundo mais escuro longe da margem e reflexos curtos */
    c.save(); caminho(c, LAGO, true); c.clip();
    c.fillStyle = 'rgba(14,42,64,.3)'; caminho(c, LAGO.map(p => [p[0] + (830 - p[0]) * 0.16, p[1]]), true); c.fill();
    c.strokeStyle = 'rgba(255,240,200,.3)'; c.lineWidth = 1.3; c.lineCap = 'round';
    for (let i = 0; i < 90; i++) { const x = 700 + rnd() * 270, y = 900 + rnd() * 780, w = 6 + rnd() * 16; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke(); }
    c.restore();
    /* restinga: a faixa de areia entre a lagoa e o mar */
    c.fillStyle = '#d9c88f'; caminho(c, R.curva([[1040, 980], [972, 1040], [984, 1200], [976, 1400], [968, 1600], [978, 1720], [1040, 1720]], 14), true); c.fill();
    for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(120,100,60,.18)'; c.fillRect(978 + rnd() * 20, 1040 + rnd() * 640, 3, 1.2); }
  }

  function estradas(c, rnd) {
    const todas = Object.values(R.TRECHOS), vias = todas.filter(t => t.tipo === 'estrada'), entradas = todas.filter(t => t.tipo === 'entrada');
    c.lineJoin = c.lineCap = 'round';
    const passar = (lista, larg, cor, traco) => { c.lineWidth = larg; c.strokeStyle = cor; c.setLineDash(traco || []); for (const t of lista) { caminho(c, t.linha); c.stroke(); } c.setLineDash([]); };
    /* pontes primeiro: tabuleiro largo de concreto e a sombra dele na água */
    const pontes = [];
    for (const t of vias) {
      let trecho = null;
      t.linha.forEach((p, i) => {
        if (naAgua(p[0], p[1], 3)) (trecho = trecho || []).push(p);
        else if (trecho) { pontes.push([t.linha[Math.max(0, i - trecho.length - 2)], ...trecho, p]); trecho = null; }
      });
    }
    for (const p of pontes) { c.save(); c.translate(9, 12); c.lineWidth = ASFALTO + 12; c.strokeStyle = 'rgba(10,22,40,.38)'; caminho(c, p); c.stroke(); c.restore(); }
    /* acostamento de brita, entradas de concreto, asfalto */
    passar(vias, ASFALTO + 14, '#8d8468'); passar(entradas, 46, '#8d8468');
    passar(entradas, 38, '#6a665e');
    for (const p of pontes) { c.lineCap = 'butt'; c.lineWidth = ASFALTO + 16; c.strokeStyle = '#b9b3a2'; caminho(c, p); c.stroke(); c.lineCap = 'round'; }
    passar(vias, ASFALTO, '#3b3b40');
    for (const n of Object.values(R.NOS)) elipse(c, n.x, n.y, ASFALTO / 2 + (n.tipo === 'trevo' ? 5 : 2), ASFALTO / 2 + (n.tipo === 'trevo' ? 5 : 2), '#3b3b40');
    /* grão e remendos do asfalto */
    c.save(); c.beginPath(); for (const t of vias) { c.moveTo(t.linha[0][0], t.linha[0][1]); for (const p of t.linha) c.lineTo(p[0], p[1]); } c.lineWidth = ASFALTO - 2; c.strokeStyle = '#000';
    for (let i = 0; i < 2600; i++) { const t = vias[rnd() * vias.length | 0], p = t.linha[rnd() * t.linha.length | 0]; c.fillStyle = rnd() < 0.6 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.14)'; c.fillRect(p[0] + (rnd() - 0.5) * 38, p[1] + (rnd() - 0.5) * 38, 2.2, 1.6); }
    c.restore();
    /* faixas: bordas brancas e eixo amarelo tracejado, interrompidos nos cruzamentos */
    passar(vias, ASFALTO - 7, 'rgba(240,236,220,.7)'); passar(vias, ASFALTO - 10, '#3b3b40');
    passar(vias, 2.3, '#f2bb2e', [13, 11]);
    for (const n of Object.values(R.NOS)) if (R.LIGA[n === R.NOS.am ? 'am' : Object.keys(R.NOS).find(k => R.NOS[k] === n)].length > 2) elipse(c, n.x, n.y, ASFALTO / 2 - 1, ASFALTO / 2 - 1, '#3b3b40');
    /* guarda-corpo das pontes */
    for (const p of pontes) { c.lineCap = 'butt'; for (const [larg, cor] of [[ASFALTO + 16, '#e9e3cf'], [ASFALTO + 11, null]]) { if (!cor) continue; c.save(); c.lineWidth = larg; c.strokeStyle = cor; c.setLineDash([2, 7]); caminho(c, p); c.globalCompositeOperation = 'destination-over'; c.restore(); }
      c.lineWidth = 2; c.strokeStyle = '#efe8d2';
      for (const lado of [-1, 1]) { c.beginPath(); p.forEach((q, i) => { const a = p[Math.min(p.length - 1, i + 1)], b = p[Math.max(0, i - 1)], ang = Math.atan2(a[1] - b[1], a[0] - b[0]) + Math.PI / 2, x = q[0] + Math.cos(ang) * lado * (ASFALTO / 2 + 6), y = q[1] + Math.sin(ang) * lado * (ASFALTO / 2 + 6); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); }
      c.lineCap = 'round';
    }
    /* marcas de borracha no trevo do sul: alguém andou fazendo zerinho */
    c.strokeStyle = 'rgba(12,12,14,.4)'; c.lineWidth = 2.2;
    for (const r of [9, 13]) { c.beginPath(); c.ellipse(R.NOS.c.x + 3, R.NOS.c.y - 2, r, r * 0.86, 0.3, 0.4, TAU * 0.92); c.stroke(); }
    return pontes;
  }

  /* ---------- cidades e achados ---------- */
  function cidades(obj, rnd) {
    const por = (y, f) => obj.push({ y, f });
    /* Porto Alegre: prédios à beira do Guaíba e a chaminé da antiga usina */
    reservar(800, 880, 990, 990);
    [[838, 950, 20, 46], [866, 938, 24, 70], [898, 946, 22, 54], [928, 958, 26, 84], [958, 968, 20, 44]].forEach(([x, y, w, h]) => por(y, (c, l) => {
      caixa(c, x - w / 2, y, w, 16, h, '#b9b2a4', '#77726a'); janelas(c, l, x - w / 2, y - h, w, h, 3, Math.round(h / 9), rnd, 0.55);
    }));
    por(972, (c, l) => { elipse(c, 846, 973, 12, 3, SOMBRA); caminho(c, [[817, 972], [823, 972], [822, 912], [818, 912]], true); c.fillStyle = '#b5593a'; c.fill(); c.fillStyle = '#ead9c4'; c.fillRect(818, 918, 4, 3); c.fillRect(818.4, 930, 3.4, 3); brilho(l, 820, 911, 9, '255,90,60', 0.9); });
    /* Santa Maria: a cidade ferroviária */
    reservar(8, 560, 112, 640);
    por(600, c => { c.strokeStyle = '#5c5448'; c.lineWidth = 5; c.beginPath(); c.moveTo(-BORDA, 606); c.lineTo(112, 606); c.stroke(); c.strokeStyle = '#c9c3b2'; c.lineWidth = 1; for (const d of [-1.8, 1.8]) { c.beginPath(); c.moveTo(-BORDA, 606 + d); c.lineTo(112, 606 + d); c.stroke(); } c.strokeStyle = '#3d362c'; c.lineWidth = 1.4; for (let x = -30; x < 112; x += 6) { c.beginPath(); c.moveTo(x, 602.5); c.lineTo(x, 609.5); c.stroke(); } });
    por(607, (c, l) => { elipse(c, 70, 609, 30, 5, SOMBRA); c.fillStyle = '#1c1d20'; c.fillRect(40, 592, 44, 12); c.fillStyle = '#9a2e22'; c.fillRect(40, 588, 16, 16); c.fillStyle = '#2b2c30'; c.fillRect(74, 584, 5, 9); elipse(c, 78, 580, 5, 3.4, 'rgba(230,230,230,.5)'); elipse(c, 84, 574, 7, 4.6, 'rgba(230,230,230,.3)'); c.fillStyle = '#ffc329'; c.fillRect(40, 598, 44, 1.6); brilho(l, 90, 600, 26, BRANCA, 0.6, 12); l.fillStyle = 'rgba(255,220,140,.9)'; l.fillRect(43, 591, 6, 4); });
    por(580, (c, l) => { caixa(c, 22, 584, 62, 24, 20, '#d9c7a4', '#8a4630'); janelas(c, l, 22, 566, 62, 16, 4, 1, rnd, 0.9); });
    /* Santa Cruz do Sul: a catedral de duas torres */
    reservar(446, 760, 540, 850);
    por(838, (c, l) => { caixa(c, 470, 838, 46, 30, 34, '#d6cdbc', '#6d6f76'); for (const x of [470, 504]) { caixa(c, x, 838, 12, 10, 62, '#e2dacb', '#5d6068', false); caminho(c, [[x - 1, 771], [x + 13, 771], [x + 6, 744]], true); c.fillStyle = '#4c5058'; c.fill(); } c.fillStyle = '#2d3640'; c.beginPath(); c.arc(493, 822, 5, Math.PI, 0); c.fill(); c.fillRect(488, 822, 10, 16); l.fillStyle = 'rgba(255,214,140,.9)'; l.beginPath(); l.arc(493, 812, 3.2, 0, TAU); l.fill(); brilho(l, 493, 826, 28, QUENTE, 0.4); });
    /* Lajeado: silos do Vale do Taquari */
    reservar(566, 262, 650, 326);
    [[584, 318], [606, 314], [628, 320]].forEach(([x, y]) => por(y, c => { elipse(c, x + 12, y + 1, 15, 5, SOMBRA); c.fillStyle = '#c9ccc8'; c.fillRect(x - 10, y - 36, 20, 36); elipse(c, x, y, 10, 3.4, '#b3b6b2'); c.fillStyle = 'rgba(0,0,0,.13)'; c.fillRect(x + 3, y - 36, 7, 36); elipse(c, x, y - 36, 10, 3.6, '#e4e6e1'); caminho(c, [[x - 10, y - 36], [x + 10, y - 36], [x, y - 46]], true); c.fillStyle = '#9b9e9a'; c.fill(); }));
    /* Arroio do Meio: a igrejinha */
    reservar(556, 186, 626, 250);
    por(246, (c, l) => { caixa(c, 574, 246, 34, 26, 22, '#efe6d2', '#8a4630'); caixa(c, 585, 246, 12, 10, 44, '#f4ecda', '#6c3524', false); caminho(c, [[584, 197], [598, 197], [591, 180]], true); c.fillStyle = '#6c3524'; c.fill(); c.fillStyle = '#2d3640'; c.fillRect(588.5, 232, 5, 14); l.fillStyle = 'rgba(255,214,140,.9)'; l.fillRect(589, 212, 4, 6); });
    /* Pelotas: casarão com arcos e palmeiras */
    reservar(440, 1560, 580, 1640);
    por(1622, (c, l) => { caixa(c, 462, 1622, 76, 30, 34, '#ecd9b0', '#8f4a30'); c.fillStyle = '#fff5dc'; c.fillRect(462, 1586, 76, 3); for (let i = 0; i < 5; i++) { const x = 470 + i * 14.6; c.fillStyle = '#3a4450'; c.beginPath(); c.arc(x + 3.5, 1602, 3.5, Math.PI, 0); c.fill(); c.fillRect(x, 1602, 7, i === 2 ? 20 : 10); if (i !== 2) { l.fillStyle = 'rgba(255,210,130,.9)'; l.fillRect(x, 1600, 7, 11); } } brilho(l, 500, 1626, 40, QUENTE, 0.4, 14); });
    for (const x of [448, 552]) por(1626, c => { elipse(c, x + 14, 1628, 14, 4, SOMBRA); c.strokeStyle = '#6a563a'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x, 1626); c.quadraticCurveTo(x + 3, 1606, x, 1588); c.stroke(); c.strokeStyle = '#3f6a33'; c.lineWidth = 2.4; c.lineCap = 'round'; for (let a = 0; a < 7; a++) { const g = a / 7 * TAU; c.beginPath(); c.moveTo(x, 1588); c.quadraticCurveTo(x + Math.cos(g) * 9, 1584 + Math.sin(g) * 5, x + Math.cos(g) * 15, 1590 + Math.sin(g) * 7); c.stroke(); } });
    /* farol na restinga e um veleiro na lagoa */
    por(1300, (c, l) => { elipse(c, 992, 1302, 10, 3, SOMBRA); caminho(c, [[980, 1300], [988, 1300], [986.5, 1262], [981.5, 1262]], true); c.fillStyle = '#f1ecdf'; c.fill(); c.fillStyle = '#b3261e'; c.fillRect(981, 1276, 6, 7); c.fillStyle = '#26282c'; c.fillRect(980.5, 1256, 7, 6); brilho(l, 984, 1258, 34, BRANCA, 0.9); l.fillStyle = 'rgba(255,244,214,.3)'; caminho(l, [[984, 1258], [880, 1228], [880, 1250]], true); l.fill(); });
    por(1250, c => { elipse(c, 846, 1254, 12, 3, 'rgba(10,30,50,.3)'); caminho(c, [[832, 1250], [858, 1250], [853, 1255], [836, 1255]], true); c.fillStyle = '#f1ecdf'; c.fill(); caminho(c, [[844, 1248], [844, 1222], [857, 1248]], true); c.fillStyle = '#ffc329'; c.fill(); caminho(c, [[842, 1248], [842, 1228], [834, 1248]], true); c.fillStyle = '#fff'; c.fill(); });
    /* posto do trevo: cobertura, bombas e letreiro */
    reservar(752, 580, 846, 660);
    por(650, (c, l) => { c.fillStyle = '#6a665e'; c.fillRect(756, 618, 84, 34); elipse(c, 812, 652, 44, 6, SOMBRA); for (const x of [774, 800, 826]) { c.fillStyle = '#b3261e'; c.fillRect(x - 3, 634, 6, 12); c.fillStyle = '#f1ecdf'; c.fillRect(x - 3, 634, 6, 3.4); } for (const x of [762, 836]) { c.fillStyle = '#d7d2c4'; c.fillRect(x, 606, 3, 44); } c.fillStyle = '#ffc329'; c.fillRect(754, 594, 88, 14); c.fillStyle = '#151515'; c.fillRect(754, 605, 88, 3.4); c.font = '800 9px Oficina, Arial Narrow, sans-serif'; c.textAlign = 'center'; c.fillText('POSTO', 798, 603.5); brilho(l, 798, 640, 62, BRANCA, 0.5, 28); l.fillStyle = 'rgba(255,200,60,.5)'; l.fillRect(754, 594, 88, 11); });
    /* a bancada da partida: quiosque com um burger gigante no telhado */
    reservar(200, 946, 300, 1040);
    por(1030, (c, l) => {
      c.fillStyle = '#6a665e'; caminho(c, [[214, 1036], [300, 1036], [318, 1016], [300, 1000], [214, 1000]], true); c.fill();
      caixa(c, 222, 1030, 62, 30, 26, '#5a2d18', '#1e1b19');
      c.fillStyle = '#ffc329'; c.fillRect(222, 1004, 62, 4); c.fillStyle = '#2a1a0c'; c.fillRect(232, 1010, 42, 12);
      l.fillStyle = 'rgba(255,196,96,.95)'; l.fillRect(232, 1010, 42, 12); brilho(l, 253, 1036, 54, QUENTE, 0.75, 22);
      const bx = 253, by = 982;
      elipse(c, bx, by + 3, 22, 7, '#c88a3a'); elipse(c, bx, by, 23, 5, '#5b2f18'); elipse(c, bx, by - 3, 24, 5, '#f2b21e'); elipse(c, bx, by - 5.5, 22, 4, '#8f2f1c');
      c.fillStyle = '#d6923c'; c.beginPath(); c.ellipse(bx, by - 8, 23, 15, 0, Math.PI, 0); c.fill(); elipse(c, bx - 8, by - 17, 6, 2.4, 'rgba(255,240,200,.5)');
      brilho(l, bx, by - 8, 40, QUENTE, 0.45);
    });
    /* kombi no acostamento, capô aberto e triângulo */
    por(940, c => { c.save(); c.translate(112, 936); c.rotate(1.36); elipse(c, 4, 7, 20, 8, SOMBRA); c.fillStyle = '#d7cdb4'; c.beginPath(); c.roundRect(-17, -8, 34, 16, 4); c.fill(); c.fillStyle = '#4d7f86'; c.beginPath(); c.roundRect(-17, -8, 34, 8, [4, 4, 0, 0]); c.fill(); c.fillStyle = '#26303a'; c.fillRect(8, -6, 6, 12); c.fillStyle = '#b9b3a2'; c.fillRect(-21, -6, 5, 12); c.restore(); caminho(c, [[132, 968], [139, 968], [135.5, 961]], true); c.strokeStyle = '#c8281e'; c.lineWidth = 1.5; c.stroke(); });
    /* outdoor do burger antes do trevo do sul */
    reservar(430, 1180, 500, 1250);
    por(1244, (c, l) => { elipse(c, 478, 1246, 26, 4, SOMBRA); c.fillStyle = '#3a3a3e'; c.fillRect(448, 1218, 3, 26); c.fillRect(482, 1218, 3, 26); c.fillStyle = '#151515'; c.fillRect(438, 1192, 58, 28); c.fillStyle = '#ffc329'; c.fillRect(440, 1194, 54, 24); elipse(c, 455, 1209, 9, 3, '#5b2f18'); c.fillStyle = '#c88a3a'; c.beginPath(); c.ellipse(455, 1206, 9, 6, 0, Math.PI, 0); c.fill(); c.fillStyle = '#151515'; c.font = '800 8px Oficina, Arial Narrow, sans-serif'; c.textAlign = 'left'; c.fillText('FOME?', 467, 1205); c.font = '800 5.4px Oficina, Arial Narrow, sans-serif'; c.fillText('SEGUE RETO', 467, 1213); l.fillStyle = 'rgba(255,200,70,.55)'; l.fillRect(440, 1194, 54, 24); brilho(l, 467, 1206, 44, QUENTE, 0.35); });
    /* gado no pampa */
    for (let i = 0, n = 0; i < 300 && n < 14; i++) { const x = 40 + rnd() * 560, y = 1080 + rnd() * 520; if (!livre(x, y, 14)) continue; n++; const cor = rnd() < 0.5 ? '#efe9dc' : '#6a4630'; por(y, c => { elipse(c, x + 3, y + 1, 5, 1.6, SOMBRA); elipse(c, x, y - 2, 4.4, 2.6, cor); elipse(c, x + 4, y - 3.4, 1.7, 1.5, cor); }); }
  }

  function vegetacao(obj, rnd) {
    const por = (y, f) => obj.push({ y, f });
    /* capões de mato: grupos de árvores, mais fechados ao norte */
    for (let i = 0, n = 0; i < 900 && n < 62; i++) {
      const x = rnd() * W, y = rnd() * H, norte = y < 520;
      if (rnd() > (norte ? 1 : 0.45) || !livre(x, y, 16)) continue;
      n++;
      const quantas = 2 + (rnd() * (norte ? 6 : 4) | 0);
      for (let k = 0; k < quantas; k++) {
        const ax = x + (rnd() - 0.5) * 60, ay = y + (rnd() - 0.5) * 42, r = 7 + rnd() * 7;
        if (!livre(ax, ay, r)) continue;
        if (ay < 640 && rnd() < 0.42) por(ay, c => araucaria(c, ax, ay, 4.6 + r * 0.22)); else por(ay, c => arvore(c, ax, ay, r, rnd));
      }
    }
    /* renques de eucalipto ao longo de alguns trechos */
    for (const [id, lado, de, ate] of [['poa-pel', -1, 0.38, 0.62], ['sm-c', 1, 0.3, 0.5], ['s-c', -1, 0.2, 0.8], ['sc-t', 1, 0.25, 0.45]]) {
      const t = R.TRECHOS[id];
      for (let s = t.comp * de; s < t.comp * ate; s += 17) { const p = R.ponto(id, s), x = p.x + Math.cos(p.ang + Math.PI / 2) * lado * 44, y = p.y + Math.sin(p.ang + Math.PI / 2) * lado * 44; if (livre(x, y, 4)) por(y, c => { elipse(c, x + 9, y + 2, 10, 2.6, SOMBRA); elipse(c, x, y - 12, 4.6, 13, '#33583a'); elipse(c, x - 1.2, y - 15, 2.6, 9, '#4a7a48'); }); }
    }
  }

  function mobiliario(obj) {
    const por = (y, f) => obj.push({ y, f });
    /* postes perto das cidades e dos trevos, placas das rodovias no meio dos trechos */
    for (const t of Object.values(R.TRECHOS)) {
      if (t.tipo !== 'estrada') continue;
      for (const [s, lado] of [[52, 1], [118, -1], [t.comp - 52, -1], [t.comp - 118, 1]]) {
        if (s < 30 || s > t.comp - 30) continue;
        const p = R.ponto(t.id, s), x = p.x + Math.cos(p.ang + Math.PI / 2) * lado * 31, y = p.y + Math.sin(p.ang + Math.PI / 2) * lado * 31;
        if (!naAgua(x, y, 4) && !RESERVAS.some(r => x > r[0] && x < r[2] && y > r[1] && y < r[3])) por(y, (c, l) => poste(c, l, x, y, x < p.x ? 1 : -1));
      }
      const m = R.ponto(t.id, t.comp * 0.5), lado = t.id === 'poa-pel' || t.id === 'lj-am' ? -1 : 1, x = m.x + Math.cos(m.ang + Math.PI / 2) * lado * 36, y = m.y + Math.sin(m.ang + Math.PI / 2) * lado * 36;
      if (!naAgua(x, y, 6)) por(y, c => placaBR(c, x, y, t.nome.replace(/\D/g, '')));
    }
    for (const [x, y] of [[352, 1150], [676, 610], [176, 730]]) por(y, c => placaAviso(c, x, y));
  }

  /* ---------- pintura das duas camadas fixas ---------- */
  function pintar(base, luzes) {
    const rnd = sorteio(20261227), obj = [];
    terreno(base, rnd);
    agua(base, rnd);
    cidades(obj, rnd);
    const pontes = estradas(base, rnd);
    vegetacao(obj, rnd);
    mobiliario(obj);
    /* casinhas em volta de cada cidade */
    for (const n of Object.values(R.NOS)) if (n.porta) for (let i = 0, feitas = 0; i < 120 && feitas < 9; i++) {
      const x = n.x + (rnd() - 0.5) * 300, y = n.y + (rnd() - 0.5) * 230, w = 13 + rnd() * 7;
      if (!livre(x, y, 12)) continue;
      feitas++; reservar(x - w, y - 30, x + w, y + 4);
      obj.push({ y, f: (c, l) => casa(c, l, x, y, w, 9 + rnd() * 5, rnd) });
    }
    obj.sort((a, b) => a.y - b.y).forEach(o => o.f(base, luzes));
    /* pilares de luz nas pontes */
    for (const p of pontes) for (const q of [p[1], p[p.length - 2]]) brilho(luzes, q[0], q[1], 40, QUENTE, 0.4);
    /* moldura de madeira da maquete */
    base.lineWidth = BORDA; base.strokeStyle = '#3a1f10'; base.strokeRect(-BORDA / 2, -BORDA / 2, W + BORDA, H + BORDA);
    base.lineWidth = 3; base.strokeStyle = '#8a5a2c'; base.strokeRect(-BORDA + 3, -BORDA + 3, W + BORDA * 2 - 6, H + BORDA * 2 - 6);
    base.strokeStyle = 'rgba(0,0,0,.5)'; base.lineWidth = 5; base.strokeRect(-1, -1, W + 2, H + 2);
    const rm = sorteio(7);
    for (let i = 0; i < 260; i++) { const lado = i % 4, a = rm(), t = 12 + rm() * 60; base.fillStyle = `rgba(${rm() < 0.5 ? '255,200,130' : '0,0,0'},.1)`; if (lado < 2) base.fillRect(a * W, lado ? H + 4 + rm() * 24 : -BORDA + 4 + rm() * 24, t, 1.4); else base.fillRect(lado === 2 ? -BORDA + 4 + rm() * 24 : W + 4 + rm() * 24, a * H, 1.4, t); }
  }

  /* ---------- garagens: desenhadas a cada quadro, porque o portão e as luzes se mexem ---------- */
  const ESTILOS = {
    'porto-alegre': { parede: '#3a2a22', faixa: '#ffc329', telhado: 'serra', cobertura: '#6c7077', extras: ['pneus', 'barris'], portas: 2 },
    'pelotas': { parede: '#4a2f22', faixa: '#ffc329', telhado: 'aguas', cobertura: '#7a4a34', extras: ['pneus', 'bomba'], portas: 1 },
    'santa-maria': { parede: '#3f4449', faixa: '#ffc329', telhado: 'arco', cobertura: '#8a8d90', extras: ['barris', 'caixa'], portas: 1 },
    'santa-cruz': { parede: '#352f2b', faixa: '#ffc329', telhado: 'aguas', cobertura: '#5d6168', extras: ['pneus', 'caixa'], portas: 1 },
    'lajeado': { parede: '#44352a', faixa: '#ffc329', telhado: 'serra', cobertura: '#7b7f85', extras: ['bomba', 'pneus'], portas: 1 },
    'arroio-do-meio': { parede: '#3b3f44', faixa: '#ffc329', telhado: 'plano', cobertura: '#565a60', extras: ['barris', 'pneus'], portas: 1 }
  };
  const MEIA = 84, ALT = 70;
  const medidas = g => ({ x0: g.px - MEIA, yb: g.py - 36, topo: g.py - 36 - ALT });

  function garagem(c, g, e) {
    const v = ESTILOS[g.id], { x0, yb, topo } = medidas(g), px = g.px, lw = MEIA * 2;
    /* sombra longa do entardecer e sombra de contato */
    caminho(c, [[x0, yb], [x0 + lw, yb], [x0 + lw + 44, yb + 15], [x0 + lw + 44, topo - 22], [x0 + lw, topo - 46]], true); c.fillStyle = SOMBRA; c.fill();
    c.fillStyle = 'rgba(14,14,22,.38)'; c.fillRect(x0 - 2, yb - 2, lw + 4, 6);
    /* pátio */
    c.fillStyle = '#6f6a60'; c.fillRect(x0 + 6, yb, lw - 12, 12);
    /* parede com chapa ondulada, rodapé e faixa da casa */
    c.fillStyle = v.parede; c.fillRect(x0, topo, lw, ALT);
    c.strokeStyle = 'rgba(255,255,255,.06)'; c.lineWidth = 1; for (let x = x0 + 4; x < x0 + lw; x += 5) { c.beginPath(); c.moveTo(x, topo + 12); c.lineTo(x, yb); c.stroke(); }
    c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x0, yb - 6, lw, 6);
    c.fillStyle = v.faixa; c.fillRect(x0, topo + 9, lw, 4);
    c.fillStyle = '#151515'; for (let x = x0; x < x0 + lw; x += 12) c.fillRect(x, topo + 9, 6, 4);
    /* telhado */
    const tx = x0 - 5, tw = lw + 10;
    c.fillStyle = v.cobertura;
    if (v.telhado === 'aguas') { caminho(c, [[tx, topo], [tx + tw, topo], [tx + tw - 12, topo - 44], [tx + 12, topo - 44]], true); c.fill(); }
    else if (v.telhado === 'arco') { c.beginPath(); c.moveTo(tx, topo); c.bezierCurveTo(tx + 6, topo - 62, tx + tw - 6, topo - 62, tx + tw, topo); c.fill(); }
    else if (v.telhado === 'serra') { for (let i = 0; i < 3; i++) { const a = tx + tw / 3 * i; caminho(c, [[a, topo], [a + tw / 3, topo], [a + tw / 3, topo - 20], [a + 8, topo - 46]], true); c.fillStyle = v.cobertura; c.fill(); caminho(c, [[a + tw / 3 - 9, topo - 2], [a + tw / 3 - 2, topo - 2], [a + tw / 3 - 2, topo - 20], [a + tw / 3 - 9, topo - 26]], true); c.fillStyle = '#2f3b46'; c.fill(); } }
    else { c.fillRect(tx, topo - 40, tw, 40); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(tx + 5, topo - 35, tw - 10, 30); c.fillStyle = '#9da0a3'; c.fillRect(tx + 18, topo - 30, 22, 14); c.fillRect(tx + tw - 50, topo - 28, 16, 12); }
    c.save(); c.beginPath();
    if (v.telhado === 'arco') { c.moveTo(tx, topo); c.bezierCurveTo(tx + 6, topo - 62, tx + tw - 6, topo - 62, tx + tw, topo); } else c.rect(tx, topo - 46, tw, 46);
    c.clip(); c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 1;
    if (v.telhado !== 'plano') for (let x = tx + 3; x < tx + tw; x += 6) { c.beginPath(); c.moveTo(x, topo); c.lineTo(x + (px - x) * 0.07, topo - 46); c.stroke(); }
    c.restore();
    c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(tx, topo - 1.5, tw, 2);
    if (v.extras.includes('caixa')) { c.fillStyle = '#4f7f96'; c.fillRect(x0 + lw - 34, topo - 62, 18, 16); elipse(c, x0 + lw - 25, topo - 62, 9, 3, '#6aa0b8'); c.fillStyle = '#3a3a3e'; c.fillRect(x0 + lw - 32, topo - 46, 2, 10); c.fillRect(x0 + lw - 20, topo - 46, 2, 10); }
    /* janelinhas */
    const dupla = v.portas === 2;
    for (const jx of dupla ? [x0 + 8] : [x0 + 10, x0 + lw - 30]) { c.fillStyle = '#2c3640'; c.fillRect(jx, yb - 50, 20, 15); c.strokeStyle = '#151515'; c.lineWidth = 1.4; c.strokeRect(jx, yb - 50, 20, 15); c.beginPath(); c.moveTo(jx + 10, yb - 50); c.lineTo(jx + 10, yb - 35); c.stroke(); }
    /* portões de enrolar: a é a abertura, de 0 a 1 */
    const vaos = dupla ? [[px - 28, 62], [px + 38, 50]] : [[px, 80]];
    vaos.forEach(([cx, lv], i) => {
      const a = i ? e.porta * 0.45 : e.porta, hv = 52, x = cx - lv / 2, y = yb - hv;
      c.fillStyle = '#2a190c'; c.fillRect(x, y, lv, hv);
      const hp = hv * (1 - a * 0.93);
      c.fillStyle = '#b9b6ae'; c.fillRect(x, y, lv, hp);
      c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 1; for (let k = y + hp - 2; k > y; k -= 4) { c.beginPath(); c.moveTo(x, k); c.lineTo(x + lv, k); c.stroke(); }
      c.fillStyle = '#ffc329'; c.fillRect(x, y + hp - 3, lv, 3);
      c.fillStyle = '#151515'; for (let k = x; k < x + lv; k += 8) c.fillRect(k, y + hp - 3, 4, 3);
      c.strokeStyle = '#151515'; c.lineWidth = 2.4; c.strokeRect(x, y, lv, hv);
    });
    /* letreiro acima do beiral */
    c.fillStyle = '#3a3a3e'; c.fillRect(px - 52, topo - 20, 3, 20); c.fillRect(px + 49, topo - 20, 3, 20);
    c.fillStyle = '#151515'; c.beginPath(); c.roundRect(px - 62, topo - 34, 124, 24, 3); c.fill();
    c.strokeStyle = '#ffc329'; c.lineWidth = 1.4; c.stroke();
    c.fillStyle = '#c99a20'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 13px Oficina, Arial Narrow, sans-serif'; c.fillText('SEVERO', px, topo - 25.5);
    c.font = '800 5.6px Oficina, Arial Narrow, sans-serif'; c.fillStyle = '#d9d2c0'; c.fillText('G  A  R  A  G  E', px, topo - 15.4); c.textBaseline = 'alphabetic';
    /* coisas de oficina */
    if (v.extras.includes('pneus')) { pneus(c, x0 + lw + 12, yb + 4, 4); pneus(c, x0 + lw + 26, yb + 8, 2); }
    if (v.extras.includes('barris')) for (const [bx, cor] of [[x0 - 12, '#b3261e'], [x0 - 26, '#2f5d7a']]) { elipse(c, bx + 5, yb + 5, 9, 3, SOMBRA); c.fillStyle = cor; c.fillRect(bx - 6, yb - 12, 12, 16); elipse(c, bx, yb - 12, 6, 2.2, '#d7d2c4'); }
    if (v.extras.includes('bomba')) { const bx = x0 - 16; elipse(c, bx + 6, yb + 5, 9, 3, SOMBRA); c.fillStyle = '#b3261e'; c.beginPath(); c.roundRect(bx - 6, yb - 22, 12, 26, 2); c.fill(); c.fillStyle = '#f1ecdf'; c.fillRect(bx - 4, yb - 19, 8, 7); elipse(c, bx, yb - 26, 5, 5, '#ffc329'); }
  }

  /* a parte que emite luz, somada depois do tom da noite. n: 0 dia, 1 noite */
  function garagemLuz(l, g, e, n, tempo) {
    const v = ESTILOS[g.id], { yb, topo } = medidas(g), px = g.px, dupla = v.portas === 2;
    const pisca = e.alerta > 0.02 ? 0.72 + 0.28 * Math.sin(tempo * 26) * e.alerta + 0.28 * (1 - e.alerta) : 1;
    const forca = (0.5 + 0.5 * e.brilho) * pisca, noite = 0.2 + 0.8 * n;
    /* interior quente aparecendo por baixo do portão e derramando no pátio */
    (dupla ? [[px - 28, 62, e.porta], [px + 38, 50, e.porta * 0.45]] : [[px, 80, e.porta]]).forEach(([cx, lv, a]) => {
      if (a < 0.02) return;
      const hv = 52, h = hv * a * 0.93, g2 = l.createLinearGradient(0, yb - h, 0, yb);
      g2.addColorStop(0, `rgba(255,170,60,${0.5 * noite})`); g2.addColorStop(1, `rgba(255,214,130,${0.95 * noite})`);
      l.fillStyle = g2; l.fillRect(cx - lv / 2 + 1.2, yb - h, lv - 2.4, h);
      l.fillStyle = `rgba(60,30,10,${0.5 * noite})`; l.fillRect(cx - lv * 0.3, yb - Math.min(h, 16), lv * 0.16, Math.min(h, 16)); l.fillRect(cx + lv * 0.12, yb - Math.min(h, 22), lv * 0.2, Math.min(h, 22));
      const pool = l.createLinearGradient(0, yb, 0, yb + 96);
      pool.addColorStop(0, `rgba(255,196,96,${0.62 * a * noite})`); pool.addColorStop(1, 'rgba(255,196,96,0)');
      l.fillStyle = pool; caminho(l, [[cx - lv / 2, yb], [cx + lv / 2, yb], [cx + lv / 2 + 34, yb + 96], [cx - lv / 2 - 34, yb + 96]], true); l.fill();
    });
    /* janelas, letreiro e luminária da fachada */
    for (const jx of dupla ? [px - MEIA + 8] : [px - MEIA + 10, px + MEIA - 30]) { l.fillStyle = `rgba(255,205,120,${0.8 * noite})`; l.fillRect(jx + 1, yb - 49, 18, 13); brilho(l, jx + 10, yb - 42, 22, QUENTE, 0.28 * noite); }
    l.textAlign = 'center'; l.textBaseline = 'middle'; l.font = '800 13px Oficina, Arial Narrow, sans-serif';
    l.fillStyle = `rgba(255,200,48,${Math.min(1, 0.6 * noite + 0.5 * forca * noite)})`; l.fillText('SEVERO', px, topo - 25.5); l.textBaseline = 'alphabetic';
    brilho(l, px, topo - 22, 78 + 30 * e.brilho, '255,176,40', (0.42 + 0.36 * e.brilho) * pisca * noite, 34);
    brilho(l, px, yb + 14, 110, QUENTE, (0.4 + 0.3 * e.brilho) * noite, 50);
  }

  /* ---------- carros: vistos de cima, frente para +x ---------- */
  const CARROS = {
    compacto: { comp: 58, larg: 30, cor: '#f1e7cf', cor2: '#d9ccae', capo: 0.3 },
    cupe: { comp: 68, larg: 30, cor: '#ffc329', cor2: '#e0a51a', capo: 0.36 },
    musculoso: { comp: 74, larg: 32, cor: '#c2371f', cor2: '#9a2a16', capo: 0.4 }
  };
  function carro(c, tipo, k) {
    const m = CARROS[tipo], L = m.comp, Wd = m.larg, hx = L / 2, hy = Wd / 2;
    c.save(); c.translate(k.x, k.y);
    /* sombra de contato e sombra projetada, sempre para o mesmo lado do mundo */
    c.save(); c.translate(5, 7); c.rotate(k.ang); c.fillStyle = 'rgba(12,14,30,.42)'; c.beginPath(); c.roundRect(-hx - 1, -hy - 1, L + 2, Wd + 2, 9); c.fill(); c.restore();
    c.rotate(k.ang);
    c.fillStyle = 'rgba(8,8,14,.5)'; c.beginPath(); c.roundRect(-hx + 2, -hy - 1.5, L - 4, Wd + 3, 8); c.fill();
    /* suspensão: a carroceria mergulha na freada e senta na arrancada */
    c.translate(k.mergulho * 1.6, 0); c.scale(1 - Math.abs(k.mergulho) * 0.012, 1 + Math.abs(k.mergulho) * 0.012);
    /* rodas, as da frente viram com a direção */
    for (const [rx, ry, vira] of [[hx - 13, -hy + 0.5, 1], [hx - 13, hy - 0.5, 1], [-hx + 13, -hy + 0.5, 0], [-hx + 13, hy - 0.5, 0]]) {
      c.save(); c.translate(rx, ry); c.rotate(vira ? k.volante : 0); c.fillStyle = '#121214'; c.beginPath(); c.roundRect(-6.5, -3, 13, 6, 2); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1; const g = (k.giro % 5) - 2.5; c.beginPath(); c.moveTo(g, -2.6); c.lineTo(g, 2.6); c.stroke(); c.restore();
    }
    const lataria = c.createLinearGradient(0, -hy, 0, hy);
    lataria.addColorStop(0, m.cor2); lataria.addColorStop(0.22, m.cor); lataria.addColorStop(0.42, '#fff6d8'); lataria.addColorStop(0.5, m.cor); lataria.addColorStop(1, m.cor2);
    c.fillStyle = lataria; c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1;
    if (tipo === 'compacto') {
      /* para-lamas redondos separados do corpo */
      for (const [fx, fy] of [[hx - 13, -hy + 4], [hx - 13, hy - 4], [-hx + 13, -hy + 4], [-hx + 13, hy - 4]]) { c.beginPath(); c.ellipse(fx, fy, 11.5, 5.4, 0, 0, TAU); c.fill(); c.stroke(); }
      c.beginPath(); c.ellipse(0, 0, hx - 1, hy - 3.6, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#1d2630'; c.beginPath(); c.ellipse(-3, 0, 15, hy - 5.6, 0, 0, TAU); c.fill();
      c.fillStyle = m.cor; c.beginPath(); c.ellipse(-4, 0, 9.5, hy - 7.4, 0, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.moveTo(12, 0); c.lineTo(hx - 3, 0); c.stroke();
      /* grade do motor atrás */
      c.strokeStyle = 'rgba(0,0,0,.32)'; for (const y of [-3, 0, 3]) { c.beginPath(); c.moveTo(-hx + 4, y); c.lineTo(-hx + 9, y); c.stroke(); }
    } else {
      const raio = tipo === 'cupe' ? 8 : 5;
      c.beginPath(); c.roundRect(-hx, -hy + 1.4, L, Wd - 2.8, raio); c.fill(); c.stroke();
      const cx0 = tipo === 'cupe' ? -hx + 12 : -hx + 16, cw = tipo === 'cupe' ? 32 : 28;
      c.fillStyle = '#1d2630'; c.beginPath(); c.roundRect(cx0, -hy + 4, cw, Wd - 8, tipo === 'cupe' ? [10, 5, 5, 10] : 4); c.fill();
      c.fillStyle = m.cor; c.beginPath(); c.roundRect(cx0 + (tipo === 'cupe' ? 9 : 6), -hy + 5.6, cw - (tipo === 'cupe' ? 17 : 13), Wd - 11.2, 3); c.fill();
      if (tipo === 'cupe') { c.fillStyle = '#151515'; for (const y of [-4.4, 1.8]) c.fillRect(cx0 + cw, y, hx - cx0 - cw - 2, 2.6); c.fillRect(-hx + 1.5, -4.4, 10, 2.6); c.fillRect(-hx + 1.5, 1.8, 10, 2.6); }
      else { c.fillStyle = '#151515'; c.beginPath(); c.roundRect(cx0 + cw + 5, -5, 15, 10, 2); c.fill(); c.fillStyle = '#3a3a3e'; c.fillRect(cx0 + cw + 8, -3, 9, 6); c.fillStyle = '#151515'; c.fillRect(-hx + 1, -hy + 3.5, 3, Wd - 7); }
    }
    /* reflexo do para-brisa e do vidro de trás */
    c.fillStyle = 'rgba(190,225,255,.34)';
    if (tipo === 'compacto') { c.beginPath(); c.ellipse(8, 0, 3, hy - 7.5, 0, 0, TAU); c.fill(); } else { const cx0 = tipo === 'cupe' ? -hx + 12 : -hx + 16, cw = tipo === 'cupe' ? 32 : 28; c.fillRect(cx0 + cw - 5, -hy + 6, 2.4, Wd - 12); }
    /* para-choques cromados, faróis e lanternas (a luz mesmo vem em carroLuz) */
    c.fillStyle = '#d9d9d4'; c.fillRect(hx - 1.2, -hy + 4, 1.8, Wd - 8); c.fillRect(-hx - 0.6, -hy + 4, 1.8, Wd - 8);
    c.fillStyle = '#fff4c8'; for (const y of tipo === 'musculoso' ? [-hy + 4.6, -hy + 9, hy - 9, hy - 4.6] : [-hy + 6, hy - 6]) { c.beginPath(); c.arc(hx - 2.6, y, tipo === 'musculoso' ? 1.9 : 2.6, 0, TAU); c.fill(); }
    c.fillStyle = '#8f1c12'; if (tipo === 'musculoso') c.fillRect(-hx + 0.6, -hy + 4, 2, Wd - 8); else for (const y of [-hy + 5.4, hy - 5.4]) { c.beginPath(); c.arc(-hx + 2, y, 2.3, 0, TAU); c.fill(); }
    c.restore();
  }
  function carroLuz(l, tipo, k, n) {
    const m = CARROS[tipo], hx = m.comp / 2, hy = m.larg / 2, forca = 0.22 + 0.78 * n;
    l.save(); l.translate(k.x, k.y); l.rotate(k.ang);
    /* dois fachos e a mancha de luz no asfalto */
    for (const y of [-hy + 6, hy - 6]) {
      const g = l.createLinearGradient(hx, 0, hx + 190, 0);
      g.addColorStop(0, `rgba(255,236,170,${0.5 * forca})`); g.addColorStop(0.35, `rgba(255,226,150,${0.2 * forca})`); g.addColorStop(1, 'rgba(255,226,150,0)');
      l.fillStyle = g; caminho(l, [[hx - 2, y - 2.6], [hx + 190, y - 44], [hx + 190, y + 44], [hx - 2, y + 2.6]], true); l.fill();
      brilho(l, hx - 2, y, 9, BRANCA, 0.95 * forca);
    }
    brilho(l, hx + 70, 0, 60, '255,226,150', 0.2 * forca, 30);
    /* lanternas e luz de freio */
    const freio = 0.4 + 0.6 * k.freio;
    for (const y of [-hy + 5.4, hy - 5.4]) brilho(l, -hx + 1, y, 6 + 10 * k.freio, '255,40,24', (0.5 + 0.5 * k.freio) * (0.5 + 0.5 * n));
    if (k.freio > 0.05) brilho(l, -hx - 12, 0, 34, '255,40,24', 0.34 * freio * n, 22);
    l.restore();
  }

  window.Mundo = { W, H, BORDA, GARAGENS, ESTILOS, CARROS, pintar, garagem, garagemLuz, carro, carroLuz, medidas, naAgua, brilho, MEIA, ALT };
})();
