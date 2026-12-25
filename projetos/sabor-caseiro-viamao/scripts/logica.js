/*
 * Sabor Caseiro · regras puras (sem DOM)
 * Horário, estado do cardápio, comanda, mensagem e link do WhatsApp.
 * Testado em tests/logica.test.js com `node --test`.
 */
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.SCLogica = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var QTD_MIN = 1;
  var QTD_MAX = 20;
  var OBS_MAX = 240;
  var BAIRRO_MAX = 60;
  var ESTADOS = ['disponivel', 'nao-divulgado', 'fechado'];
  var DIAS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  /* ---------- texto ---------- */

  function limparTexto(valor, maximo) {
    var texto = String(valor == null ? '' : valor)
      .replace(/[\u0000-\u001F\u007F]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return texto.slice(0, maximo || OBS_MAX).trim();
  }

  function limitarQuantidade(valor) {
    var n = Math.round(Number(valor));
    if (!isFinite(n)) n = QTD_MIN;
    return Math.min(QTD_MAX, Math.max(QTD_MIN, n));
  }

  /* ---------- horário ---------- */

  function minutos(hhmm) {
    var partes = String(hhmm).split(':');
    return Number(partes[0]) * 60 + Number(partes[1] || 0);
  }

  function agoraNoFuso(data, fuso) {
    var partes = new Intl.DateTimeFormat('en-US', {
      timeZone: fuso, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(data);
    var p = {};
    partes.forEach(function (x) { p[x.type] = x.value; });
    return {
      dia: DIAS[p.weekday],
      minutos: Number(p.hour) * 60 + Number(p.minute),
      iso: p.year + '-' + p.month + '-' + p.day
    };
  }

  function formatarHora(hhmm) {
    var partes = String(hhmm).split(':');
    var h = Number(partes[0]);
    var m = partes[1] || '00';
    return m === '00' ? h + 'h' : h + 'h' + m;
  }

  /** Diz se o momento cai dentro do horário geral informado pela loja. */
  function statusFuncionamento(loja, data) {
    var agora = agoraNoFuso(data || new Date(), loja.fuso);
    var faixa = null;
    (loja.horarios || []).forEach(function (h) {
      if (h.dias.indexOf(agora.dia) !== -1 && agora.minutos >= minutos(h.abre) && agora.minutos < minutos(h.fecha)) faixa = h;
    });
    return {
      noHorario: !!faixa,
      hoje: agora.iso,
      texto: resumoHorarios(loja)
    };
  }

  function resumoHorarios(loja) {
    var nomes = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
    return (loja.horarios || []).map(function (h) {
      var dias = h.dias.slice().sort();
      var seguidos = dias.every(function (d, i) { return i === 0 || d === dias[i - 1] + 1; });
      var rotulo = dias.length > 2 && seguidos
        ? nomes[dias[0]] + ' a ' + nomes[dias[dias.length - 1]]
        : dias.map(function (d) { return nomes[d]; }).join(', ');
      return rotulo.charAt(0).toUpperCase() + rotulo.slice(1) + ', ' + formatarHora(h.abre) + ' às ' + formatarHora(h.fecha);
    }).join(' · ');
  }

  /* ---------- estado do cardápio ---------- */

  /**
   * 'disponivel' | 'nao-divulgado' | 'fechado'.
   * `forcar` permite demonstrar os estados (ex.: ?demo=fechado).
   * Com `data` preenchida, um cardápio de outro dia conta como ainda não divulgado.
   */
  function estadoCardapio(cardapio, hojeIso, forcar) {
    if (forcar && ESTADOS.indexOf(forcar) !== -1) return forcar;
    if (ESTADOS.indexOf(cardapio.estado) !== -1 && cardapio.estado !== 'disponivel') return cardapio.estado;
    if (cardapio.data && hojeIso && cardapio.data !== hojeIso) return 'nao-divulgado';
    if (!cardapio.pratos || !cardapio.pratos.length) return 'nao-divulgado';
    return 'disponivel';
  }

  function pratoPorId(cardapio, id) {
    return (cardapio.pratos || []).filter(function (p) { return p.id === id; })[0] || null;
  }

  function primeiroDisponivel(cardapio) {
    var lista = cardapio.pratos || [];
    for (var i = 0; i < lista.length; i++) if (lista[i].disponivel !== false) return i;
    return lista.length ? 0 : -1;
  }

  /* ---------- itens ---------- */

  function criarItemPrato(prato, escolhas, quantidade) {
    if (!prato || prato.disponivel === false) return null;
    var detalhes = [];
    (prato.opcoes || []).forEach(function (op) {
      var escolhida = escolhas && escolhas[op.id];
      if (op.escolhas.indexOf(escolhida) === -1) escolhida = op.escolhas[0];
      detalhes.push({ opcao: op.id, rotulo: op.nome, valor: escolhida });
    });
    return {
      tipo: 'prato',
      ref: prato.id,
      titulo: prato.nomeNaComanda || prato.nome,
      acompanhamentos: (prato.acompanhamentos || []).slice(),
      detalhes: detalhes,
      complementos: [],
      preco: typeof prato.preco === 'number' ? prato.preco : null,
      quantidade: limitarQuantidade(quantidade)
    };
  }

  function criarItemAcai(acai, tamanhoId, complementoIds, quantidade) {
    if (!acai || acai.disponivel === false) return null;
    var tamanho = (acai.tamanhos || []).filter(function (t) { return t.id === tamanhoId; })[0] || null;
    if (!tamanho && acai.tamanhos && acai.tamanhos.length) {
      tamanho = acai.tamanhos.filter(function (t) { return t.id === acai.tamanhoPadrao; })[0] || acai.tamanhos[0];
    }
    var ids = complementoIds || [];
    var escolhidos = (acai.complementos || []).filter(function (c) {
      return c.disponivel !== false && ids.indexOf(c.id) !== -1;
    });
    var preco = null;
    var base = tamanho && typeof tamanho.preco === 'number' ? tamanho.preco : (typeof acai.preco === 'number' ? acai.preco : null);
    if (base !== null) {
      preco = base;
      escolhidos.forEach(function (c) { if (typeof c.preco === 'number') preco += c.preco; });
    }
    return {
      tipo: 'acai',
      ref: tamanho ? tamanho.id : '',
      titulo: acai.nome + (tamanho ? ' ' + tamanho.nome : ''),
      acompanhamentos: [],
      detalhes: [],
      complementos: escolhidos.map(function (c) { return { id: c.id, nome: c.nome }; }),
      preco: preco,
      quantidade: limitarQuantidade(quantidade)
    };
  }

  /** Itens com a mesma chave são o mesmo pedido e somam quantidade. */
  function chaveItem(item) {
    return [
      item.tipo,
      item.ref,
      item.detalhes.map(function (d) { return d.opcao + '=' + d.valor; }).join(','),
      item.complementos.map(function (c) { return c.id; }).sort().join(',')
    ].join('|');
  }

  /* ---------- comanda (sempre devolve uma lista nova) ---------- */

  function adicionar(comanda, item) {
    if (!item) return comanda.slice();
    var chave = chaveItem(item);
    var achou = false;
    var nova = comanda.map(function (atual) {
      if (chaveItem(atual) !== chave) return atual;
      achou = true;
      return Object.assign({}, atual, { quantidade: limitarQuantidade(atual.quantidade + item.quantidade) });
    });
    if (!achou) nova.push(item);
    return nova;
  }

  function alterarQuantidade(comanda, chave, quantidade) {
    if (Number(quantidade) < QTD_MIN) return remover(comanda, chave);
    return comanda.map(function (item) {
      return chaveItem(item) === chave ? Object.assign({}, item, { quantidade: limitarQuantidade(quantidade) }) : item;
    });
  }

  function remover(comanda, chave) {
    return comanda.filter(function (item) { return chaveItem(item) !== chave; });
  }

  /** Troca o item editado pelo novo, mantendo a posição e juntando duplicatas. */
  function substituir(comanda, chaveAntiga, item) {
    if (!item) return comanda.slice();
    var posicao = -1;
    comanda.forEach(function (atual, i) { if (chaveItem(atual) === chaveAntiga) posicao = i; });
    if (posicao === -1) return adicionar(comanda, item);
    var semAntigo = remover(comanda, chaveAntiga);
    var chaveNova = chaveItem(item);
    if (semAntigo.some(function (x) { return chaveItem(x) === chaveNova; })) return adicionar(semAntigo, item);
    semAntigo.splice(posicao, 0, item);
    return semAntigo;
  }

  function totalItens(comanda) {
    return comanda.reduce(function (soma, item) { return soma + item.quantidade; }, 0);
  }

  function temTipo(comanda, tipo) {
    return comanda.some(function (item) { return item.tipo === tipo; });
  }

  /** Só existe total quando TODOS os itens têm preço oficial. */
  function totalEstimado(comanda) {
    if (!comanda.length) return null;
    var total = 0;
    for (var i = 0; i < comanda.length; i++) {
      if (typeof comanda[i].preco !== 'number') return null;
      total += comanda[i].preco * comanda[i].quantidade;
    }
    return Math.round(total * 100) / 100;
  }

  function formatarPreco(valor) {
    if (typeof valor !== 'number') return '';
    return 'R$ ' + valor.toFixed(2).replace('.', ',');
  }

  /** Restaura uma comanda salva, descartando o que não tem o formato esperado. */
  function restaurarComanda(bruto) {
    if (!Array.isArray(bruto)) return [];
    return bruto.filter(function (item) {
      return item && (item.tipo === 'prato' || item.tipo === 'acai') &&
        typeof item.titulo === 'string' && Array.isArray(item.detalhes) &&
        Array.isArray(item.complementos) && Array.isArray(item.acompanhamentos);
    }).slice(0, 30).map(function (item) {
      return {
        tipo: item.tipo,
        ref: String(item.ref || ''),
        titulo: limparTexto(item.titulo, 80),
        acompanhamentos: item.acompanhamentos.slice(0, 12).map(function (a) { return limparTexto(a, 40); }),
        detalhes: item.detalhes.slice(0, 6).map(function (d) {
          return { opcao: limparTexto(d.opcao, 30), rotulo: limparTexto(d.rotulo, 30), valor: limparTexto(d.valor, 40) };
        }),
        complementos: item.complementos.slice(0, 20).map(function (c) {
          return { id: limparTexto(c.id, 30), nome: limparTexto(c.nome, 40) };
        }),
        preco: typeof item.preco === 'number' ? item.preco : null,
        quantidade: limitarQuantidade(item.quantidade)
      };
    });
  }

  /* ---------- pedido ---------- */

  function taxaDoBairro(loja, bairro) {
    var alvo = limparTexto(bairro, BAIRRO_MAX).toLowerCase();
    var lista = (loja.entrega && loja.entrega.bairros) || [];
    var achado = lista.filter(function (b) { return b.nome.toLowerCase() === alvo; })[0];
    return achado && typeof achado.taxa === 'number' ? achado.taxa : null;
  }

  function validarPedido(comanda, pedido) {
    var erros = [];
    if (!comanda.length) erros.push('comanda-vazia');
    if (pedido.modalidade === 'entrega' && !limparTexto(pedido.bairro, BAIRRO_MAX)) erros.push('bairro');
    return erros;
  }

  function montarMensagem(comanda, pedido, loja) {
    var linhas = ['Olá, ' + loja.nome + '! Gostaria de consultar este pedido:', ''];
    comanda.forEach(function (item) {
      linhas.push(item.quantidade + 'x ' + item.titulo);
      item.detalhes.forEach(function (d) { linhas.push('- ' + d.rotulo + ': ' + d.valor); });
      item.complementos.forEach(function (c) { linhas.push('- ' + c.nome); });
      linhas.push('');
    });
    var obs = limparTexto(pedido.observacoes, OBS_MAX);
    if (obs) linhas.push('Observações: ' + obs, '');
    var entrega = pedido.modalidade === 'entrega';
    linhas.push('Modalidade: ' + (entrega ? 'Entrega' : 'Retirada no local'));
    if (entrega) linhas.push('Bairro: ' + limparTexto(pedido.bairro, BAIRRO_MAX));
    linhas.push('');
    linhas.push(entrega
      ? 'Poderiam confirmar a disponibilidade, o valor total e o prazo de entrega?'
      : 'Poderiam confirmar a disponibilidade, o valor total e o horário para retirada?');
    return linhas.join('\n');
  }

  /** `null` enquanto o número oficial não estiver configurado: o envio fica desativado. */
  function linkWhatsApp(numero, mensagem) {
    var digitos = String(numero == null ? '' : numero);
    if (!/^[1-9]\d{9,14}$/.test(digitos)) return null;
    return 'https://wa.me/' + digitos + '?text=' + encodeURIComponent(mensagem);
  }

  return {
    QTD_MIN: QTD_MIN, QTD_MAX: QTD_MAX, OBS_MAX: OBS_MAX, BAIRRO_MAX: BAIRRO_MAX, ESTADOS: ESTADOS,
    limparTexto: limparTexto, limitarQuantidade: limitarQuantidade,
    statusFuncionamento: statusFuncionamento, resumoHorarios: resumoHorarios,
    estadoCardapio: estadoCardapio, pratoPorId: pratoPorId, primeiroDisponivel: primeiroDisponivel,
    criarItemPrato: criarItemPrato, criarItemAcai: criarItemAcai, chaveItem: chaveItem,
    adicionar: adicionar, alterarQuantidade: alterarQuantidade, remover: remover, substituir: substituir,
    totalItens: totalItens, temTipo: temTipo, totalEstimado: totalEstimado, formatarPreco: formatarPreco,
    restaurarComanda: restaurarComanda, taxaDoBairro: taxaDoBairro, validarPedido: validarPedido,
    montarMensagem: montarMensagem, linkWhatsApp: linkWhatsApp
  };
});
