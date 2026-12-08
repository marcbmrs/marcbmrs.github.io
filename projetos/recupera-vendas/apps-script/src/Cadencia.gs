/* GERADO por apps-script/tools/montar.js. Não edite aqui: edite o protótipo e rode o montador. */
/* Recupera Vendas — regras puras da cadência de follow-up, sem DOM.
   O mesmo arquivo serve ao protótipo (navegador) e ao Apps Script (V8).
   Testes: node --test tests/cadencia.test.js (na pasta do projeto). */
(function (raiz, fabrica) {
  const l = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = l;
  else raiz.Cadencia = l;
})(typeof self !== 'undefined' ? self : this, function () {
  const PRODUTO = { nome: 'Recupera Vendas', assinatura: 'Uma ferramenta Marcos Dev' };

  // Situações possíveis de um orçamento. Nenhuma regra automática leva a "recusado":
  // só o dono marca recusa, fechamento ou arquivamento.
  const STATUS = [
    { id: 'negociacao', nome: 'Em negociação' },
    { id: 'revisar', nome: 'Para revisar' },
    { id: 'fechado', nome: 'Venda fechada' },
    { id: 'recusado', nome: 'Recusado' },
    { id: 'arquivado', nome: 'Arquivado' }
  ];
  const ABERTOS = ['negociacao', 'revisar'];

  const CONFIG_PADRAO = {
    nome_empresa: 'Minha empresa',
    email_notificacao: '',
    prazos: [2, 3, 5], // dias entre cadastro → 1º contato → 2º contato → último contato
    notificacoes_ativas: true,
    max_tentativas: 3
  };

  const MODELOS_PADRAO = [
    'Olá, {nome}! Aqui é da {empresa}. Conseguiu avaliar o orçamento de {servico} que te encaminhei?',
    'Olá, {nome}! Ficou alguma dúvida sobre a proposta de {servico}? Posso te ajudar?',
    'Olá, {nome}! Gostaria de saber se ainda tem interesse na nossa proposta de {servico}.'
  ];

  /* ---------- Datas (ISO local, AAAA-MM-DD) ---------- */

  function isoLocal(d) {
    const p = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function paraData(iso) {
    const [a, m, d] = iso.split('-').map(Number);
    return new Date(a, m - 1, d, 12);
  }
  function somarDias(iso, n) {
    const d = paraData(iso);
    d.setDate(d.getDate() + n);
    return isoLocal(d);
  }
  function diasEntre(de, ate) {
    return Math.round((paraData(ate) - paraData(de)) / 864e5);
  }
  function dataCurta(iso) {
    if (!iso) return '';
    const [, m, d] = iso.split('-');
    return d + '/' + m;
  }

  /* ---------- Formatação ---------- */

  function moeda(v) {
    const n = Number(v) || 0;
    const [int, dec] = n.toFixed(2).split('.');
    return 'R$ ' + int.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + dec;
  }
  function moedaCurta(v) {
    const n = Number(v) || 0;
    if (n >= 1e6) return 'R$ ' + (n / 1e6).toFixed(1).replace('.', ',') + ' mi';
    if (n >= 1e4) return 'R$ ' + (n / 1e3).toFixed(1).replace('.', ',').replace(',0', '') + ' mil';
    return moeda(n).replace(/,00$/, '');
  }
  function primeiroNome(nome) {
    return String(nome || '').trim().split(/\s+/)[0] || '';
  }
  function statusPorId(id) {
    return STATUS.find((s) => s.id === id);
  }

  /* ---------- Telefone e WhatsApp ---------- */

  // Devolve o número em E.164 só com dígitos (ex.: 5551980109047) ou null.
  function normalizarTelefone(tel) {
    let d = String(tel || '').replace(/\D/g, '');
    if (d.startsWith('0')) d = d.replace(/^0+/, '');
    if (d.length === 10 || d.length === 11) d = '55' + d;
    if ((d.length === 12 || d.length === 13) && d.startsWith('55')) return d;
    return null;
  }
  function linkWhatsApp(telefone, texto) {
    const num = telefone ? normalizarTelefone(telefone) : null;
    return 'https://wa.me/' + (num || '') + '?text=' + encodeURIComponent(texto);
  }

  /* ---------- Validação e cadastro ---------- */

  function lerValor(v) {
    if (typeof v === 'number') return v;
    let s = String(v || '').replace(/[R$\s]/g, '');
    if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); // "8.400" = oito mil e quatrocentos
    const n = Number(s);
    return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN;
  }

  function validar(dados, hoje) {
    const erros = {};
    if (!String(dados.cliente || '').trim()) erros.cliente = 'Informe o nome do cliente.';
    if (!normalizarTelefone(dados.telefone)) erros.telefone = 'Informe o WhatsApp com DDD, por exemplo (51) 99999-9999.';
    if (!String(dados.descricao || '').trim()) erros.descricao = 'Diga o que foi orçado.';
    const v = lerValor(dados.valor);
    if (!(v > 0)) erros.valor = 'Informe um valor maior que zero.';
    if (dados.data_cadastro && hoje && dados.data_cadastro > hoje) erros.data_cadastro = 'A data de envio não pode ser no futuro.';
    return erros;
  }

  function prazoDaTentativa(config, tentativas) {
    const prazos = (config && config.prazos) || CONFIG_PADRAO.prazos;
    return Number(prazos[Math.min(tentativas, prazos.length - 1)]) || 1;
  }
  function maxTentativas(config) {
    return Number((config && config.max_tentativas) || CONFIG_PADRAO.max_tentativas);
  }

  function criarOrcamento(dados, hoje, config, id) {
    const erros = validar(dados, hoje);
    if (Object.keys(erros).length) throw Object.assign(new Error('Orçamento inválido'), { erros });
    const cadastro = dados.data_cadastro || hoje;
    return {
      id: id,
      cliente: String(dados.cliente).trim().replace(/\s+/g, ' '),
      telefone: normalizarTelefone(dados.telefone),
      descricao: String(dados.descricao).trim(),
      valor: lerValor(dados.valor),
      data_cadastro: cadastro,
      status: 'negociacao',
      proximo_contato: somarDias(cadastro, prazoDaTentativa(config, 0)),
      ultimo_contato: '',
      total_tentativas: 0,
      data_fechamento: ''
    };
  }

  // Edição não mexe na cadência; só muda os dados do cliente e do orçamento.
  function editarOrcamento(orc, dados, hoje) {
    const junto = Object.assign({}, orc, dados);
    const erros = validar(junto, hoje);
    if (Object.keys(erros).length) throw Object.assign(new Error('Orçamento inválido'), { erros });
    return Object.assign({}, orc, {
      cliente: String(junto.cliente).trim().replace(/\s+/g, ' '),
      telefone: normalizarTelefone(junto.telefone),
      descricao: String(junto.descricao).trim(),
      valor: lerValor(junto.valor)
    });
  }

  /* ---------- Cadência ---------- */

  function historico(orc, hoje, resultado, observacao, id) {
    return {
      id: id, orcamento_id: orc.id, data_contato: hoje, tentativa: orc.total_tentativas,
      observacao: observacao || '', resultado: resultado
    };
  }

  // O dono confirma que enviou a mensagem. Abrir o link do WhatsApp não conta como contato.
  function registrarContato(orc, hoje, config, observacao, idHistorico) {
    if (orc.status !== 'negociacao') throw new Error('Só orçamentos em negociação recebem contato.');
    const tentativas = orc.total_tentativas + 1;
    const atualizado = Object.assign({}, orc, { total_tentativas: tentativas, ultimo_contato: hoje });
    if (tentativas >= maxTentativas(config)) {
      atualizado.status = 'revisar';
      atualizado.proximo_contato = '';
    } else {
      atualizado.proximo_contato = somarDias(hoje, prazoDaTentativa(config, tentativas));
    }
    return { orcamento: atualizado, contato: historico(atualizado, hoje, 'mensagem enviada', observacao, idHistorico) };
  }

  function encerrar(orc, hoje, status, resultado, observacao, idHistorico) {
    if (!ABERTOS.includes(orc.status)) throw new Error('Este orçamento já está encerrado.');
    const atualizado = Object.assign({}, orc, {
      status: status, proximo_contato: '', data_fechamento: status === 'fechado' ? hoje : orc.data_fechamento
    });
    return { orcamento: atualizado, contato: historico(atualizado, hoje, resultado, observacao, idHistorico) };
  }
  const fecharVenda = (orc, hoje, obs, id) => encerrar(orc, hoje, 'fechado', 'venda fechada', obs, id);
  const marcarRecusa = (orc, hoje, obs, id) => encerrar(orc, hoje, 'recusado', 'cliente recusou', obs, id);
  const arquivar = (orc, hoje, obs, id) => encerrar(orc, hoje, 'arquivado', 'arquivado pelo dono', obs, id);

  // Depois da revisão, o dono pode dar mais um prazo. O próximo contato volta para "revisar".
  function darMaisPrazo(orc, hoje, dias, observacao, idHistorico) {
    if (orc.status !== 'revisar') throw new Error('Só orçamentos para revisar recebem novo prazo.');
    const n = Math.max(1, Math.round(Number(dias) || 0));
    const atualizado = Object.assign({}, orc, { status: 'negociacao', proximo_contato: somarDias(hoje, n) });
    return { orcamento: atualizado, contato: historico(atualizado, hoje, 'novo prazo de ' + n + ' dias', observacao, idHistorico) };
  }

  // Reabre orçamento encerrado por engano, mantendo as tentativas já feitas.
  function reabrir(orc, hoje, config) {
    if (ABERTOS.includes(orc.status)) return orc;
    const esgotado = orc.total_tentativas >= maxTentativas(config);
    return Object.assign({}, orc, {
      status: esgotado ? 'revisar' : 'negociacao',
      data_fechamento: '',
      proximo_contato: esgotado ? '' : hoje
    });
  }

  // Ao mudar os prazos nos Ajustes, recalcula quem ainda está dentro da cadência normal.
  function recalcularProximo(orc, config) {
    if (orc.status !== 'negociacao' || orc.total_tentativas >= maxTentativas(config)) return orc;
    const base = orc.ultimo_contato || orc.data_cadastro;
    return Object.assign({}, orc, { proximo_contato: somarDias(base, prazoDaTentativa(config, orc.total_tentativas)) });
  }

  // Ponto único das ações do dono, usado pelo protótipo e pelo Apps Script.
  const ACOES = ['enviei', 'fechou', 'recusou', 'arquivar', 'prazo', 'reabrir'];
  function aplicarAcao(orc, acao, hoje, config, idHistorico, extra) {
    const obs = (extra && extra.observacao) || '';
    switch (acao) {
      case 'enviei': return registrarContato(orc, hoje, config, obs, idHistorico);
      case 'fechou': return fecharVenda(orc, hoje, obs, idHistorico);
      case 'recusou': return marcarRecusa(orc, hoje, obs, idHistorico);
      case 'arquivar': return arquivar(orc, hoje, obs, idHistorico);
      case 'prazo': return darMaisPrazo(orc, hoje, (extra && extra.dias) || 7, obs, idHistorico);
      case 'reabrir': {
        if (ABERTOS.includes(orc.status)) throw new Error('Este orçamento já está em aberto.');
        const o = reabrir(orc, hoje, config);
        return { orcamento: o, contato: historico(o, hoje, 'negociação reaberta', obs, idHistorico) };
      }
      default: throw new Error('Ação desconhecida: ' + acao);
    }
  }

  // Próximo identificador sequencial (ORC-001, CON-0001…) a partir dos já usados.
  function proximoId(ids, prefixo, casas) {
    const max = ids.reduce((m, id) => {
      const n = Number(String(id || '').replace(prefixo + '-', ''));
      return String(id || '').startsWith(prefixo + '-') && n > m ? n : m;
    }, 0);
    return prefixo + '-' + String(max + 1).padStart(casas || 3, '0');
  }

  /* ---------- Leitura do dia ---------- */

  function diasSemRetorno(orc, hoje) {
    return Math.max(0, diasEntre(orc.ultimo_contato || orc.data_cadastro, hoje));
  }

  // Situação visual; nunca altera o status.
  function situacao(orc, hoje) {
    if (orc.status !== 'negociacao') return orc.status;
    if (!orc.proximo_contato) return 'aguardando';
    if (orc.proximo_contato < hoje) return 'atrasado';
    if (orc.proximo_contato === hoje) return 'hoje';
    return 'aguardando';
  }

  function devidos(lista, hoje) {
    return lista
      .filter((o) => o.status === 'negociacao' && o.proximo_contato && o.proximo_contato <= hoje)
      .sort((a, b) => (a.proximo_contato < b.proximo_contato ? -1 : a.proximo_contato > b.proximo_contato ? 1 : b.valor - a.valor));
  }
  const paraRevisar = (lista) => lista.filter((o) => o.status === 'revisar').sort((a, b) => b.valor - a.valor);

  function indicadores(lista, hoje) {
    const soma = (f) => lista.filter(f).reduce((t, o) => t + Number(o.valor || 0), 0);
    const conta = (st) => lista.filter((o) => o.status === st).length;
    const fechados = conta('fechado');
    const base = fechados + conta('recusado') + conta('arquivado');
    return {
      emNegociacao: soma((o) => ABERTOS.includes(o.status)),
      retornosPendentes: devidos(lista, hoje).length,
      paraRevisar: conta('revisar'),
      vendasFechadas: soma((o) => o.status === 'fechado'),
      conversao: base ? Math.round((fechados / base) * 100) : null,
      baseConversao: base,
      fechados: fechados
    };
  }

  /* ---------- Mensagens ---------- */

  function modeloDaTentativa(orc, modelos) {
    const m = modelos && modelos.length ? modelos : MODELOS_PADRAO;
    return m[Math.min(orc.total_tentativas, m.length - 1)];
  }
  function mensagem(orc, config, modelos) {
    return modeloDaTentativa(orc, modelos)
      .replace(/\{nome\}/g, primeiroNome(orc.cliente))
      .replace(/\{empresa\}/g, (config && config.nome_empresa) || CONFIG_PADRAO.nome_empresa)
      .replace(/\{servico\}/g, String(orc.descricao || '').toLowerCase())
      .replace(/\{valor\}/g, moeda(orc.valor));
  }
  function rotuloTentativa(orc, config) {
    const max = maxTentativas(config);
    if (orc.total_tentativas >= max - 1) return 'Último acompanhamento';
    return (orc.total_tentativas + 1) + 'º acompanhamento';
  }

  // Texto do e-mail diário. Devolve null quando não há nada a fazer.
  function resumoEmail(lista, hoje, config) {
    const lista1 = devidos(lista, hoje);
    const rev = paraRevisar(lista);
    if (!lista1.length && !rev.length) return null;
    const ind = indicadores(lista, hoje);
    const linhas = [];
    linhas.push('Bom dia! Resumo do Recupera Vendas de ' + dataCurta(hoje) + ' — ' + ((config && config.nome_empresa) || ''));
    linhas.push('');
    if (lista1.length) {
      linhas.push('Retomar contato hoje (' + lista1.length + '):');
      lista1.forEach((o) => linhas.push('• ' + o.cliente + ' — ' + o.descricao + ' — ' + moeda(o.valor) + ' — ' + diasSemRetorno(o, hoje) + ' dias sem retorno'));
      linhas.push('');
    }
    if (rev.length) {
      linhas.push('Para revisar (' + rev.length + '): decida se fechou, recusou, arquiva ou dá mais um prazo.');
      rev.forEach((o) => linhas.push('• ' + o.cliente + ' — ' + o.descricao + ' — ' + moeda(o.valor)));
      linhas.push('');
    }
    linhas.push('Em negociação: ' + moeda(ind.emNegociacao));
    return { assunto: 'Recupera Vendas: ' + lista1.length + ' retorno(s) para hoje', corpo: linhas.join('\n'), itens: lista1, revisar: rev };
  }

  /* ---------- Dados fictícios do protótipo ---------- */

  const NEGOCIO_FICTICIO = 'Marcenaria Nó de Pinho';

  function orcamentosFicticios(hoje) {
    // [cliente, descrição, valor, dias desde o cadastro, contatos feitos (dias atrás), status final]
    const base = [
      ['Paula R.', 'Armário de cozinha planejado', 8400, 3, [], null],
      ['Diego M.', 'Painel de TV com rack', 2350, 7, [5], null],
      ['Fernanda L.', 'Guarda-roupa de casal', 6900, 13, [11, 8], null],
      ['Sérgio A.', 'Mesa de jantar em madeira maciça', 4200, 1, [], null],
      ['Camila T.', 'Balcão para loja', 5600, 4, [2], null],
      ['Roberto N.', 'Deck de madeira na varanda', 9800, 22, [20, 17, 12], null],
      ['Helena B.', 'Estante para home office', 1900, 9, [7], 'fechado'],
      ['Rafael V.', 'Cama infantil com gaveteiro', 3100, 15, [13, 10], 'fechado'],
      ['Tânia S.', 'Porta de entrada pivotante', 4700, 18, [16, 13], 'recusado'],
      ['Júlio C.', 'Prateleiras de lavanderia', 980, 6, [], null]
    ];
    const lista = [];
    const contatos = [];
    base.forEach((b, i) => {
      const id = 'ORC-' + String(i + 1).padStart(3, '0');
      let o = criarOrcamento({
        cliente: b[0], telefone: '(51) 90000-00' + String(i + 10), descricao: b[1], valor: b[2],
        data_cadastro: somarDias(hoje, -b[3])
      }, hoje, CONFIG_PADRAO, id);
      b[4].forEach((dias, k) => {
        const r = registrarContato(o, somarDias(hoje, -dias), CONFIG_PADRAO, '', id + '-C' + (k + 1));
        o = r.orcamento; contatos.push(r.contato);
      });
      if (b[5]) {
        const dia = somarDias(hoje, -1 - (i % 3));
        const r = b[5] === 'fechado' ? fecharVenda(o, dia, '', id + '-F') : marcarRecusa(o, dia, '', id + '-F');
        o = r.orcamento; contatos.push(r.contato);
      }
      lista.push(o);
    });
    return { orcamentos: lista, contatos: contatos };
  }

  return {
    PRODUTO, STATUS, ABERTOS, CONFIG_PADRAO, MODELOS_PADRAO, NEGOCIO_FICTICIO,
    isoLocal, somarDias, diasEntre, dataCurta, moeda, moedaCurta, primeiroNome, statusPorId,
    normalizarTelefone, linkWhatsApp, lerValor, validar, criarOrcamento, editarOrcamento,
    registrarContato, fecharVenda, marcarRecusa, arquivar, darMaisPrazo, reabrir, recalcularProximo, ACOES, aplicarAcao, proximoId,
    diasSemRetorno, situacao, devidos, paraRevisar, indicadores, mensagem, rotuloTentativa, resumoEmail,
    orcamentosFicticios
  };
});
