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

  function dataNoFuso(data, fuso) {
    return new Intl.DateTimeFormat('en-CA', { timeZone: fuso, year: 'numeric', month: '2-digit', day: '2-digit' }).format(data);
  }
  function pausaEm(casa, data) {
    const hoje = dataNoFuso(data, casa.fuso);
    return (casa.pausas || []).find((p) => hoje >= p.de && hoje < p.ate) || null;
  }
  function situacao(casa, data) {
    const pausa = pausaEm(casa, data);
    if (pausa) { const [, mm, dd] = pausa.ate.split('-'); return { aberto: false, pausa: true, texto: `Fechado: ${pausa.nome} · volta ${dd}/${mm}` }; }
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

  /* Etiquetas dos ingredientes: o nome vai para o lado oposto ao ponto da foto, sem uma cobrir a outra.
     Devolve, na ordem original, { ...parte, lado: 'esq'|'dir', ly } com ly em % da altura. */
  function etiquetas(partes, passo = 19, topo = 9, base = 91) {
    const lados = { esq: [], dir: [] };
    partes.forEach((p, i) => lados[p.x >= 50 ? 'esq' : 'dir'].push({ ...p, i }));
    const lista = [];
    for (const lado of ['esq', 'dir']) {
      const g = lados[lado].sort((a, b) => a.y - b.y);
      let y = topo; g.forEach((p) => { p.ly = Math.max(p.y, y); y = p.ly + passo; });
      const excesso = g.length ? g[g.length - 1].ly - base : 0;
      if (excesso > 0) g.forEach((p) => { p.ly -= excesso; });
      g.forEach((p) => lista.push({ ...p, lado }));
    }
    return lista.sort((a, b) => a.i - b.i);
  }


  /* ---------- Pedido pelo WhatsApp ---------- */
  // Item: { tipo: 'xis' | 'bebida', id, nome (exato da Brendi), preco, qtd, obs }
  const preco = (n) => 'R$ ' + Number(n).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const total = (itens) => Math.round(itens.reduce((s, i) => s + i.preco * i.qtd, 0) * 100) / 100;
  const contar = (itens) => itens.reduce((s, i) => s + i.qtd, 0);
  const lerCep = (t) => { const n = String(t || '').replace(/\D/g, ''); return n.length === 8 ? n : null; };
  const limpa = (t) => String(t || '').replace(/\s+/g, ' ').trim();

  function faltaEntrega(e) {
    if (!e.modo) return { campo: 'modo', texto: 'Escolhe entrega ou retirada.' };
    if (e.modo === 'entrega') {
      const a = e.endereco || {};
      if (!limpa(a.rua)) return { campo: 'rua', texto: 'Falta a rua.' };
      if (!limpa(a.numero)) return { campo: 'numero', texto: 'Falta o número.' };
      if (!limpa(a.bairro)) return { campo: 'bairro', texto: 'Falta o bairro.' };
    }
    if (!limpa(e.nome)) return { campo: 'nome', texto: 'Diz teu nome para a casa chamar.' };
    return null;
  }
  const faltaPagamento = (e, formas) => (formas.some((f) => f.id === e.pagamento) ? null : { campo: 'pagamento', texto: 'Escolhe como vai pagar.' });

  function textoPedido(itens, e = {}, formas = []) {
    if (!itens.length) return 'Oi! Quero fazer um pedido.';
    const linhas = itens.flatMap((i) => [
      `${i.qtd}x ${i.nome}: ${preco(i.preco * i.qtd)}`,
      ...(limpa(i.obs) ? [`Observação: ${limpa(i.obs)}`] : []),
    ]);
    const fim = [`Total dos itens: ${preco(total(itens))}`];
    const forma = formas.find((f) => f.id === e.pagamento);
    if (forma) fim.push(`Forma de pagamento: ${forma.brendi}`);
    if (e.modo === 'retirada') fim.push('Vou retirar no local.');
    if (e.modo === 'entrega') {
      const a = e.endereco;
      fim.push('É para entrega.', `Endereço: ${limpa(a.rua)}, ${limpa(a.numero)}, bairro ${limpa(a.bairro)}${a.cidade ? `, ${limpa(a.cidade)}` : ''}`);
      if (limpa(a.complemento)) fim.push(`Complemento: ${limpa(a.complemento)}`);
      if (limpa(a.referencia)) fim.push(`Referência: ${limpa(a.referencia)}`);
      if (lerCep(a.cep)) fim.push(`CEP: ${lerCep(a.cep).replace(/(\d{5})/, '$1-')}`);
    }
    if (limpa(e.nome)) fim.push(`Nome: ${limpa(e.nome)}`);
    return ['Oi! Quero fazer este pedido:', '', ...linhas, '', ...fim].join('\n');
  }
  const linkWhatsapp = (numero, texto) => `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;

  const L = { situacao, pausaEm, semana, preco, total, contar, lerCep, faltaEntrega, faltaPagamento, textoPedido, linkWhatsapp, embaralha, torneio, textoCampeao, etiquetas, sem, agoraNoFuso };
  if (typeof module === 'object' && module.exports) module.exports = { Logica: L };
  else raiz.Logica = L;
})(typeof self !== 'undefined' ? self : this);
