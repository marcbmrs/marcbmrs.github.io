/* Regras puras do conceito (sem DOM), testadas em tests/logica.test.js. */
(function (raiz) {
  const SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const min = (h) => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };

  // Dia da semana e minutos no fuso da casa, para não depender do relógio de quem visita.
  function agoraNoFuso(data, fuso) {
    const p = new Intl.DateTimeFormat('en-US', { timeZone: fuso, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(data).reduce((o, x) => ((o[x.type] = x.value), o), {});
    const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
    return { dia, min: Number(p.hour) * 60 + Number(p.minute) };
  }

  function situacao(casa, data) {
    const { dia, min: m } = agoraNoFuso(data, casa.fuso);
    const h = casa.horario[dia];
    if (h && m >= min(h[0]) && m < min(h[1])) return { aberto: true, texto: `Aberto até ${h[1].replace(':00', 'h').replace(':', 'h')}` };
    for (let i = 0; i < 8; i++) {
      const d = (dia + i) % 7; const hh = casa.horario[d];
      if (!hh || (i === 0 && m >= min(hh[0]))) continue;
      const hora = hh[0].replace(':00', 'h');
      const quando = i === 0 ? 'hoje' : i === 1 ? 'amanhã' : SEMANA[d];
      return { aberto: false, texto: `Fechado · abre ${quando} às ${hora}` };
    }
    return { aberto: false, texto: 'Fechado' };
  }

  function semana(casa, data) {
    const { dia } = agoraNoFuso(data, casa.fuso);
    return [2, 3, 4, 5, 6, 0, 1].map((d) => ({
      dia: SEMANA[d], hoje: d === dia,
      texto: casa.horario[d] ? `${casa.horario[d][0].replace(':00', 'h')} às ${casa.horario[d][1].replace(':', 'h')}` : 'fechado',
    }));
  }

  // Sorteio repetível (mulberry32), para testar e para "jogar de novo" mudar a chave.
  function aleatorio(semente) {
    let a = semente >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function embaralha(lista, semente) {
    const r = aleatorio(semente); const l = lista.slice();
    for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    return l;
  }

  const FASES = { 2: 'Final', 4: 'Semifinal', 8: 'Quartas de final', 16: 'Oitavas de final' };
  const potencia = (n) => { let p = 1; while (p * 2 <= n) p *= 2; return p; };

  /* Mata-mata. Com 9 xis: 1 duelo de repescagem, quartas (4), semi (2) e final (1) = 8 duelos.
     Quem sobra numa fase espera pronto na próxima. */
  function torneio(ids, semente) {
    if (ids.length < 2) throw new Error('precisa de pelo menos dois');
    const ordem = embaralha(ids, semente);
    const t = { ordem, historico: [], campeao: null, fases: [] };
    let vivos = ordem.slice();
    let fila = []; let esperando = []; let nome = '';
    function montaFase() {
      const p = potencia(vivos.length);
      if (vivos.length === 1) { t.campeao = vivos[0]; fila = []; return; }
      if (p === vivos.length) { nome = FASES[p] || 'Rodada'; esperando = []; fila = pares(vivos); }
      else { const extras = vivos.length - p; nome = 'Repescagem'; const jogam = vivos.slice(-extras * 2); esperando = vivos.slice(0, vivos.length - extras * 2); fila = pares(jogam); }
      t.fases.push({ nome, duelos: fila.length, vivos: vivos.slice() });
      vencedores = [];
    }
    let vencedores = [];
    const pares = (l) => { const r = []; for (let i = 0; i < l.length; i += 2) r.push([l[i], l[i + 1]]); return r; };
    montaFase();
    t.total = ids.length - 1;
    t.duelo = () => (t.campeao ? null : fila[0]);
    t.fase = () => (t.campeao ? 'Campeão' : nome);
    t.numero = () => t.historico.length + 1;
    t.escolhe = (id) => {
      const d = fila[0];
      if (!d || !d.includes(id)) throw new Error('escolha fora do duelo');
      t.historico.push({ fase: nome, a: d[0], b: d[1], venceu: id, perdeu: d[0] === id ? d[1] : d[0] });
      vencedores.push(id); fila.shift();
      let terminou = false;
      if (!fila.length) {
        terminou = nome;
        vivos = nome === 'Repescagem' ? esperando.concat(vencedores) : vencedores.slice();
        montaFase();
      }
      return { faseTerminou: terminou, classificados: terminou ? vivos.slice() : null, campeao: t.campeao };
    };
    t.caminho = (id) => t.historico.filter((h) => h.venceu === id).map((h) => h.perdeu);
    return t;
  }

  const sem = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function textoCampeao(nome, eliminados) {
    const lista = eliminados.length > 1 ? `${eliminados.slice(0, -1).join(', ')} e ${eliminados[eliminados.length - 1]}` : eliminados[0] || '';
    return `Meu campeão no mata-mata do Recheadinhos é o Xis ${nome}${lista ? `. Passou por ${lista}` : ''}. E o teu?`;
  }

  // Corte: a linha do dedo precisa atravessar boa parte do pão.
  function corteValido(pontos, caixa) {
    const dentro = pontos.filter((p) => p.x >= caixa.x && p.x <= caixa.x + caixa.w && p.y >= caixa.y && p.y <= caixa.y + caixa.h);
    if (dentro.length < 2) return null;
    const a = dentro[0]; const b = dentro[dentro.length - 1];
    const dx = b.x - a.x; const dy = b.y - a.y; const comp = Math.hypot(dx, dy);
    if (comp < Math.min(caixa.w, caixa.h) * 0.5) return null;
    return { a, b, angulo: Math.atan2(dy, dx) };
  }

  // Polígonos (em %) das duas metades da tampa, cortadas pela reta a-b dentro de uma caixa w x h.
  function metades(a, b, w, h) {
    const dx = b.x - a.x; const dy = b.y - a.y; const c = Math.hypot(dx, dy) || 1;
    const ux = dx / c; const uy = dy / c; const nx = -uy; const ny = ux; const L = 4 * Math.max(w, h);
    const pt = (x, y) => `${((x / w) * 100).toFixed(2)}% ${((y / h) * 100).toFixed(2)}%`;
    const p1 = [a.x - ux * L, a.y - uy * L]; const p2 = [a.x + ux * L, a.y + uy * L];
    const lado = (s) => [p1, p2, [p2[0] + s * nx * L, p2[1] + s * ny * L], [p1[0] + s * nx * L, p1[1] + s * ny * L]].map((p) => pt(p[0], p[1])).join(', ');
    return { a: `polygon(${lado(1)})`, b: `polygon(${lado(-1)})`, normal: { x: nx, y: ny } };
  }

  const L = { situacao, semana, embaralha, torneio, textoCampeao, corteValido, metades, sem, agoraNoFuso };
  if (typeof module === 'object' && module.exports) module.exports = { Logica: L };
  else raiz.Logica = L;
})(typeof self !== 'undefined' ? self : this);
