/* The Union Gastronomia · regras puras da mesa interativa.
   Sem DOM: roda no navegador (window.UnionLogica) e no Node (node --test). */
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.UnionLogica = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* Deixe vazio enquanto a página for demonstração. Na versão oficial,
     preencher com o número confirmado pela cliente em E.164, só dígitos. */
  const WHATSAPP = '';

  const SERVICOS = {
    coffee: { nome: 'Coffee break' },
    antepastos: { nome: 'Mesa de antepastos' },
    volante: { nome: 'Buffet volante' }
  };
  const ORDEM_SERVICOS = ['coffee', 'antepastos', 'volante'];

  const OCASIOES = {
    empresa: 'Evento de empresa',
    confraternizacao: 'Confraternização',
    aniversario: 'Aniversário',
    casa: 'Encontro em casa',
    outra: 'Outra ocasião'
  };

  /* Peças ilustrativas de cada serviço. faixa = a partir de qual tamanho
     de evento a peça entra; porte G ocupa um lugar grande, P um pequeno. */
  const PECAS = {
    coffee: [
      { id: 'cafe', faixa: 0, porte: 'G' },
      { id: 'sanduiches', faixa: 0, porte: 'G' },
      { id: 'xicaras', faixa: 0, porte: 'P' },
      { id: 'quiche', faixa: 1, porte: 'G' },
      { id: 'frutas', faixa: 1, porte: 'G' },
      { id: 'pasteis', faixa: 2, porte: 'G' },
      { id: 'xicaras2', arte: 'xicaras', faixa: 2, porte: 'P' }
    ],
    antepastos: [
      { id: 'tabua', faixa: 0, porte: 'G' },
      { id: 'paes', faixa: 0, porte: 'G' },
      { id: 'azeitonas', faixa: 0, porte: 'P' },
      { id: 'frescas', faixa: 1, porte: 'G' },
      { id: 'quiche', faixa: 1, porte: 'G' },
      { id: 'frutas', faixa: 2, porte: 'G' },
      { id: 'azeitonas2', arte: 'azeitonas', faixa: 2, porte: 'P' }
    ],
    volante: [
      { id: 'pratos', faixa: 0, porte: 'P' },
      { id: 'pratos2', arte: 'pratos', faixa: 2, porte: 'P' }
    ]
  };

  const NOMES_PECAS = {
    cafe: 'Café passado e xícaras',
    sanduiches: 'Torre de mini sanduíches',
    xicaras: 'Xícaras de café',
    quiche: 'Quiche dourada',
    frutas: 'Frutas esculpidas',
    pasteis: 'Pastéis de forno',
    tabua: 'Tábua de queijos e charcutaria',
    paes: 'Pães com sementes',
    azeitonas: 'Azeitonas',
    frescas: 'Frutas frescas e queijos',
    pratos: 'Pratos e guardanapos',
    bandeja: 'Bandeja do buffet volante'
  };

  /* Lugares na mesa, no sistema de coordenadas do desenho (720 × 600). */
  const LUGARES_G = [
    { x: 205, y: 300, r: -5 }, { x: 515, y: 300, r: 6 },
    { x: 112, y: 172, r: 8 }, { x: 608, y: 430, r: -7 },
    { x: 608, y: 172, r: -4 }, { x: 112, y: 430, r: 5 },
    { x: 360, y: 152, r: 3 }, { x: 360, y: 452, r: -3 }
  ];
  const LUGARES_P = [
    { x: 236, y: 166, r: -10 }, { x: 486, y: 438, r: 12 },
    { x: 486, y: 166, r: 7 }, { x: 236, y: 438, r: -6 },
    { x: 66, y: 300, r: 4 }, { x: 654, y: 300, r: -8 }
  ];
  const BANDEJAS = [
    { x: 210, y: 52, dx: 110 }, { x: 510, y: 548, dx: -110 },
    { x: 560, y: 52, dx: -70 }, { x: 160, y: 548, dx: 70 }
  ];

  const LIMITE_CONVIDADOS = 2000;

  /* '' ou nulo = a definir (null). Inteiro de 1 a 2000 = número. Resto = NaN. */
  function lerConvidados(valor) {
    if (valor === null || valor === undefined) return null;
    const texto = String(valor).trim();
    if (texto === '') return null;
    if (!/^\d{1,4}$/.test(texto)) return NaN;
    const n = Number(texto);
    return n >= 1 && n <= LIMITE_CONVIDADOS ? n : NaN;
  }

  /* 0 = encontro pequeno, 1 = mesa cheia, 2 = grande recepção. */
  function faixa(convidados) {
    if (convidados === null || convidados === undefined || Number.isNaN(convidados)) return 1;
    if (convidados <= 30) return 0;
    if (convidados <= 80) return 1;
    return 2;
  }
  const NOMES_FAIXA = ['Encontro pequeno', 'Mesa cheia', 'Grande recepção'];

  function servicosValidos(lista) {
    const escolhidos = new Set(lista || []);
    return ORDEM_SERVICOS.filter(function (s) { return escolhidos.has(s); });
  }

  /* Decide o que aparece na mesa. A ordem intercala os serviços para que
     a mesa fique equilibrada; peças repetidas entre serviços entram uma vez. */
  function composicao(estado) {
    const servicos = servicosValidos(estado && estado.servicos);
    const f = faixa(estado ? estado.convidados : null);
    const filas = servicos.map(function (s) {
      return PECAS[s].filter(function (p) { return p.faixa <= f; })
        .map(function (p) { return { id: p.id, arte: p.arte || p.id, porte: p.porte, faixa: p.faixa, servico: s }; });
    });
    const ordenadas = [];
    for (let nivel = 0; nivel <= 2; nivel++) {
      const doNivel = filas.map(function (fila) { return fila.filter(function (p) { return p.faixa === nivel; }); });
      const maior = Math.max.apply(null, [0].concat(doNivel.map(function (l) { return l.length; })));
      for (let i = 0; i < maior; i++) doNivel.forEach(function (l) { if (l[i]) ordenadas.push(l[i]); });
    }
    const vistos = new Set();
    const pecas = [];
    let g = 0, p = 0;
    ordenadas.forEach(function (peca) {
      if (vistos.has(peca.id)) return;
      const lugares = peca.porte === 'G' ? LUGARES_G : LUGARES_P;
      const indice = peca.porte === 'G' ? g : p;
      if (indice >= lugares.length) return;
      vistos.add(peca.id);
      if (peca.porte === 'G') g++; else p++;
      const lugar = lugares[indice];
      pecas.push({ id: peca.id, arte: peca.arte, servico: peca.servico, porte: peca.porte, x: lugar.x, y: lugar.y, r: lugar.r, nome: NOMES_PECAS[peca.arte] });
    });
    const bandejas = servicos.indexOf('volante') >= 0 ? BANDEJAS.slice(0, f + 2) : [];
    return { servicos: servicos, faixa: f, pecas: pecas, bandejas: bandejas };
  }

  function descricaoMesa(estado) {
    const c = composicao(estado);
    if (!c.servicos.length) return 'Mesa posta, esperando as suas escolhas.';
    const nomes = c.pecas.map(function (p) { return p.nome.toLowerCase(); });
    if (c.bandejas.length) nomes.push(c.bandejas.length + ' bandejas circulando');
    return 'Na mesa ilustrada: ' + nomes.join(', ') + '.';
  }

  function formatarData(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    return m ? m[3] + '/' + m[2] + '/' + m[1] : '';
  }

  function limpar(texto, maximo) {
    return String(texto || '').replace(/\s+/g, ' ').trim().slice(0, maximo);
  }

  function juntar(lista) {
    if (lista.length < 2) return lista.join('');
    return lista.slice(0, -1).join(', ') + ' e ' + lista[lista.length - 1];
  }

  /* Linhas do resumo, usadas no cartão e na mensagem. */
  function resumo(estado) {
    const e = estado || {};
    const servicos = servicosValidos(e.servicos).map(function (s) { return SERVICOS[s].nome; });
    const convidados = lerConvidados(e.convidados);
    return [
      ['Evento', limpar(e.nome, 40) || 'A definir'],
      ['Ocasião', OCASIOES[e.ocasiao] || 'A definir'],
      ['Para servir', servicos.length ? juntar(servicos) : 'Gostaria de uma sugestão da chef'],
      ['Convidados', convidados && !Number.isNaN(convidados) ? 'cerca de ' + convidados : 'A definir'],
      ['Data', formatarData(e.data) || 'A definir'],
      ['Horário', /^\d{2}:\d{2}$/.test(e.hora || '') ? e.hora : 'A definir'],
      ['Cidade', limpar(e.cidade, 60) || 'A definir']
    ];
  }

  function mensagem(estado) {
    const linhas = resumo(estado).filter(function (l) { return !(l[0] === 'Evento' && l[1] === 'A definir'); });
    const obs = limpar(estado && estado.obs, 240);
    const texto = ['Olá, The Union! Montei a mesa do meu evento no site e gostaria de um orçamento.', '']
      .concat(linhas.map(function (l) { return l[0] + ': ' + l[1]; }));
    if (obs) texto.push('Observações: ' + obs);
    texto.push('', 'Podem me indicar as opções de cardápio e a disponibilidade?');
    return texto.join('\n');
  }

  /* Só gera link com número válido em E.164 (apenas dígitos). */
  function linkWhatsApp(numero, texto) {
    if (!/^\d{10,15}$/.test(numero || '')) return '';
    return 'https://wa.me/' + numero + '?text=' + encodeURIComponent(texto);
  }

  function hojeISO(agora) {
    const d = agora || new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }

  return {
    WHATSAPP: WHATSAPP, SERVICOS: SERVICOS, ORDEM_SERVICOS: ORDEM_SERVICOS, OCASIOES: OCASIOES,
    NOMES_PECAS: NOMES_PECAS, NOMES_FAIXA: NOMES_FAIXA, LUGARES_G: LUGARES_G, LUGARES_P: LUGARES_P,
    LIMITE_CONVIDADOS: LIMITE_CONVIDADOS,
    lerConvidados: lerConvidados, faixa: faixa, composicao: composicao, descricaoMesa: descricaoMesa,
    formatarData: formatarData, resumo: resumo, mensagem: mensagem, linkWhatsApp: linkWhatsApp, hojeISO: hojeISO
  };
});
