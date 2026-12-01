/* Regras puras, sem DOM. Testadas em tests/logica.test.js */
(function (raiz, fabrica) {
  const l = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = l;
  else raiz.AliancaLogica = l;
})(typeof self !== 'undefined' ? self : this, function () {
  const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const QTD_MAX = 20;

  const hora = (m) => Math.floor(m / 60) + 'h' + (m % 60 ? String(m % 60).padStart(2, '0') : '');

  // Sempre no fuso da loja, não no do aparelho de quem visita.
  function agoraNaLoja(data) {
    const p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(data).forEach((x) => { p[x.type] = x.value; });
    return { dia: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), min: Number(p.hour) * 60 + Number(p.minute) };
  }

  function statusLoja(data, horarios) {
    const { dia, min } = agoraNaLoja(data);
    const hoje = horarios[dia];
    if (hoje && min >= hoje[0] && min < hoje[1]) return { aberto: true, dia, texto: 'Aberto até ' + hora(hoje[1]) };
    if (hoje && min < hoje[0]) return { aberto: false, dia, texto: 'Abre hoje às ' + hora(hoje[0]) };
    for (let i = 1; i <= 7; i++) {
      const d = (dia + i) % 7;
      if (horarios[d]) return { aberto: false, dia, texto: 'Abre ' + (i === 1 ? 'amanhã' : DIAS[d]) + ' às ' + hora(horarios[d][0]) };
    }
    return { aberto: false, dia, texto: 'Fechado' };
  }

  const semAcento = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  function filtrar(itens, categoria, busca) {
    const termos = semAcento(busca || '').split(/\s+/).filter(Boolean);
    // Com texto na busca, procura no cardápio inteiro.
    if (!termos.length) return itens.filter((i) => i.tags.includes(categoria));
    return itens.filter((i) => { const alvo = semAcento(i.nome + ' ' + i.desc); return termos.every((t) => alvo.includes(t)); });
  }

  function mudarQtd(lista, id, delta) {
    const nova = Object.assign({}, lista);
    const q = Math.min(QTD_MAX, Math.max(0, (nova[id] || 0) + delta));
    if (q) nova[id] = q; else delete nova[id];
    return nova;
  }

  // Descarta o que não existe mais no cardápio ou veio corrompido do armazenamento.
  function sanear(lista, itens) {
    const nova = {};
    if (lista && typeof lista === 'object') {
      itens.forEach(({ id }) => {
        const q = lista[id];
        if (Number.isInteger(q) && q > 0) nova[id] = Math.min(q, QTD_MAX);
      });
    }
    return nova;
  }

  const total = (lista) => Object.values(lista).reduce((a, n) => a + n, 0);

  function textoLista(lista, itens) {
    return 'Minha pedida no Aliança 🍔\n' + itens.filter((i) => lista[i.id]).map((i) => lista[i.id] + 'x ' + i.nome).join('\n');
  }

  // Um peteleco rápido vale tanto quanto arrastar longe.
  function decidirGesto(distancia, ms, limite) {
    const v = Math.abs(distancia) / Math.max(ms, 1);
    if (Math.abs(distancia) >= limite || (v > 0.5 && Math.abs(distancia) > 24)) return Math.sign(distancia);
    return 0;
  }

  return { DIAS, hora, statusLoja, filtrar, mudarQtd, sanear, total, textoLista, decidirGesto };
});
