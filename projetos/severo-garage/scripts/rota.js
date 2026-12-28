/* Severo Garage V6 · Estrada da Fome · malha de estradas e regras puras (sem DOM, sem desenho).
   Mundo em unidades próprias: 1000 de largura por 1700 de altura, norte para cima.
   As posições guardam a relação geográfica das cidades no RS, com escala adaptada para caber no celular. */
(function (raiz) {
  const LARGURA = 1000, ALTURA = 1660;

  /* cidade = tem garagem · trevo = só cruzamento · partida = onde o carro espera */
  const NOS = {
    am: { x: 720, y: 268, tipo: 'cidade', garagem: 'arroio-do-meio', porta: [720, 196] },
    lj: { x: 520, y: 432, tipo: 'cidade', garagem: 'lajeado', porta: [452, 372] },
    sm: { x: 170, y: 548, tipo: 'cidade', garagem: 'santa-maria', porta: [160, 432] },
    sc: { x: 398, y: 718, tipo: 'cidade', garagem: 'santa-cruz', porta: [318, 652] },
    t: { x: 715, y: 652, tipo: 'trevo' },
    poa: { x: 800, y: 908, tipo: 'cidade', garagem: 'porto-alegre', porta: [884, 842] },
    s: { x: 330, y: 1012, tipo: 'partida' },
    c: { x: 385, y: 1272, tipo: 'trevo' },
    pel: { x: 500, y: 1518, tipo: 'cidade', garagem: 'pelotas', porta: [500, 1446] }
  };

  /* Cada estrada passa pelos pontos dados (curva suave entre eles). nome: referência livre à rodovia real. */
  const ESTRADAS = [
    { id: 'sm-sc', de: 'sm', ate: 'sc', nome: 'BR-287', pts: [[236, 640], [322, 714]] },
    { id: 'sc-t', de: 'sc', ate: 't', nome: 'RSC-287', pts: [[500, 752], [612, 706]] },
    { id: 'sc-lj', de: 'sc', ate: 'lj', nome: 'RSC-453', pts: [[452, 622], [482, 512]] },
    { id: 'lj-t', de: 'lj', ate: 't', nome: 'BR-386', pts: [[604, 470], [668, 560]] },
    { id: 'lj-am', de: 'lj', ate: 'am', nome: 'RS-130', pts: [[606, 404], [684, 350]] },
    { id: 't-poa', de: 't', ate: 'poa', nome: 'BR-386', pts: [[736, 732], [752, 824]] },
    { id: 'poa-pel', de: 'poa', ate: 'pel', nome: 'BR-116', pts: [[722, 984], [644, 1092], [612, 1250], [626, 1392], [596, 1488]] },
    { id: 'sc-s', de: 'sc', ate: 's', nome: 'BR-471', pts: [[404, 822], [352, 922]] },
    { id: 's-c', de: 's', ate: 'c', nome: 'BR-471', pts: [[318, 1100], [346, 1192]] },
    { id: 'sm-c', de: 'sm', ate: 'c', nome: 'BR-392', pts: [[128, 682], [146, 862], [208, 1042], [298, 1204]] },
    { id: 'c-pel', de: 'c', ate: 'pel', nome: 'BR-392', pts: [[408, 1362], [368, 1458], [418, 1518]] }
  ];

  /* ---------- geometria ---------- */
  function curva(pontos, passo) {
    /* Catmull-Rom uniforme pelos pontos, amostrada em trechos de até `passo` unidades */
    const p = [pontos[0], ...pontos, pontos[pontos.length - 1]];
    const saida = [];
    for (let i = 1; i < p.length - 2; i++) {
      const [a, b, c, d] = [p[i - 1], p[i], p[i + 1], p[i + 2]];
      const n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / passo));
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        saida.push([0, 1].map(e => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t2 + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t3)));
      }
    }
    saida.push(pontos[pontos.length - 1].slice());
    return saida;
  }

  function montar() {
    const trechos = {};
    const liga = {};
    for (const k of Object.keys(NOS)) liga[k] = [];
    const criar = (id, de, ate, pontos, extra) => {
      const linha = curva(pontos, 7);
      const acum = [0];
      for (let i = 1; i < linha.length; i++) acum.push(acum[i - 1] + Math.hypot(linha[i][0] - linha[i - 1][0], linha[i][1] - linha[i - 1][1]));
      trechos[id] = Object.assign({ id, de, ate, linha, acum, comp: acum[acum.length - 1] }, extra);
      liga[de].push(id);
      if (ate) liga[ate].push(id);
    };
    for (const e of ESTRADAS) criar(e.id, e.de, e.ate, [[NOS[e.de].x, NOS[e.de].y], ...e.pts, [NOS[e.ate].x, NOS[e.ate].y]], { nome: e.nome, tipo: 'estrada' });
    for (const [k, n] of Object.entries(NOS)) if (n.porta) {
      /* entrada da garagem: sai do nó e termina de frente para o portão, apontando para o norte */
      const [px, py] = n.porta;
      criar('porta-' + k, k, null, [[n.x, n.y], [px + (n.x - px) * 0.35, n.y - (n.y - py) * 0.3], [px, py + 26], [px, py]], { tipo: 'entrada', garagem: n.garagem });
    }
    return { trechos, liga };
  }
  const { trechos: TRECHOS, liga: LIGA } = montar();

  /* ponto e direção a `s` unidades do começo do trecho */
  function ponto(id, s) {
    const t = TRECHOS[id];
    s = Math.min(t.comp, Math.max(0, s));
    let i = 1;
    while (i < t.acum.length - 1 && t.acum[i] < s) i++;
    const a = t.linha[i - 1], b = t.linha[i], f = (s - t.acum[i - 1]) / ((t.acum[i] - t.acum[i - 1]) || 1);
    return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  }

  /* s do ponto do trecho mais perto de (x, y). Com `perto` e `janela`, procura só em volta de onde o carro está. */
  function projetar(id, x, y, perto, janela) {
    const t = TRECHOS[id];
    let melhor = { s: 0, d: Infinity };
    for (let i = 1; i < t.linha.length; i++) {
      if (perto != null && (t.acum[i] < perto - janela || t.acum[i - 1] > perto + janela)) continue;
      const a = t.linha[i - 1], b = t.linha[i], dx = b[0] - a[0], dy = b[1] - a[1];
      const f = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
      const d = Math.hypot(x - a[0] - dx * f, y - a[1] - dy * f);
      if (d < melhor.d) melhor = { s: t.acum[i - 1] + (t.acum[i] - t.acum[i - 1]) * f, d };
    }
    return melhor;
  }

  const noDaPonta = (id, ponta) => (ponta === 0 ? TRECHOS[id].de : TRECHOS[id].ate);

  /* No cruzamento, o gesto escolhe a saída: vence o trecho cujo começo fica mais perto do dedo. */
  function escolherSaida(no, x, y, alcance) {
    let melhor = null;
    for (const id of LIGA[no]) {
      const t = TRECHOS[id], daqui = t.de === no;
      const s = daqui ? Math.min(t.comp, alcance) : Math.max(0, t.comp - alcance);
      const p = ponto(id, s), d = Math.hypot(p.x - x, p.y - y);
      if (!melhor || d < melhor.d) melhor = { id, d, ponta: daqui ? 0 : 1 };
    }
    return melhor;
  }

  /* Menor caminho da posição atual até a porta de uma garagem.
     Devolve as pernas em ordem: { id, de, ate } com s inicial e final em cada trecho. */
  function caminho(pos, garagemId) {
    const alvo = Object.keys(NOS).find(k => NOS[k].garagem === garagemId);
    if (!alvo) return null;
    const porta = 'porta-' + alvo, aqui = TRECHOS[pos.id];
    if (pos.id === porta) return { pernas: [{ id: porta, de: pos.s, ate: aqui.comp }], comp: aqui.comp - pos.s };
    const dist = {}, veio = {}, fila = [];
    const visita = (no, d, por) => { if (dist[no] == null || d < dist[no]) { dist[no] = d; veio[no] = por; fila.push(no); } };
    visita(aqui.de, pos.s, { id: pos.id, de: pos.s, ate: 0, antes: null });
    if (aqui.ate) visita(aqui.ate, aqui.comp - pos.s, { id: pos.id, de: pos.s, ate: aqui.comp, antes: null });
    while (fila.length) {
      fila.sort((a, b) => dist[a] - dist[b]);
      const no = fila.shift();
      for (const id of LIGA[no]) {
        const t = TRECHOS[id];
        if (t.tipo !== 'estrada') continue;
        const outro = t.de === no ? t.ate : t.de;
        visita(outro, dist[no] + t.comp, { id, de: t.de === no ? 0 : t.comp, ate: t.de === no ? t.comp : 0, antes: no });
      }
    }
    if (dist[alvo] == null) return null;
    const pernas = [{ id: porta, de: 0, ate: TRECHOS[porta].comp }];
    for (let no = alvo; veio[no]; no = veio[no].antes) {
      pernas.unshift({ id: veio[no].id, de: veio[no].de, ate: veio[no].ate });
      if (!veio[no].antes) break;
    }
    const limpas = pernas.filter(p => Math.abs(p.ate - p.de) > 0.01);
    return { pernas: limpas, comp: limpas.reduce((v, p) => v + Math.abs(p.ate - p.de), 0) };
  }

  /* posição a `d` unidades do começo de um caminho */
  function noCaminho(rota, d) {
    d = Math.min(rota.comp, Math.max(0, d));
    for (const p of rota.pernas) {
      const c = Math.abs(p.ate - p.de);
      if (d <= c || p === rota.pernas[rota.pernas.length - 1]) {
        const sentido = p.ate >= p.de ? 1 : -1, s = p.de + sentido * Math.min(c, d), q = ponto(p.id, s);
        return { id: p.id, s, x: q.x, y: q.y, ang: sentido > 0 ? q.ang : q.ang + Math.PI };
      }
      d -= c;
    }
  }

  /* garagem cuja porta está a menos de `raio` do ponto */
  function garagemPerto(x, y, raio) {
    let melhor = null;
    for (const n of Object.values(NOS)) if (n.porta) {
      const d = Math.hypot(n.porta[0] - x, n.porta[1] + 30 - y);
      if (d < raio && (!melhor || d < melhor.d)) melhor = { id: n.garagem, d };
    }
    return melhor;
  }

  const PARTIDA = { id: 's-c', s: 0 };
  /* carro de cada burger: categorias genéricas, sem marca de montadora */
  const CARROS = { fuca: 'compacto', opalao: 'cupe', dojao: 'musculoso' };

  const api = { LARGURA, ALTURA, NOS, ESTRADAS, TRECHOS, LIGA, PARTIDA, CARROS, curva, ponto, projetar, noDaPonta, escolherSaida, caminho, noCaminho, garagemPerto };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Rota = api;
})(typeof window !== 'undefined' ? window : globalThis);
