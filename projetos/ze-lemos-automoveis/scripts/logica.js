/* Regras puras do conceito Zé Lemos: sem DOM, testadas em tests/logica.test.js. */
(function (g) {
  'use strict';

  var CHAVE_ARMAZENAMENTO = 'zelemos-chaves-v1';

  // Cada chave do painel é uma intenção de compra. A regra usa só campos que a ficha da loja publica.
  var INTENCOES = [
    {
      id: 'primeira', nome: 'Primeira conquista', etiqueta: ['1ª', 'conquista'], teto: 55000, tipoChave: 'carro',
      intro: 'Carros de entrada: hatch ou sedã, do mais em conta pra cima.',
      combina: function (v) { return v.tipo === 'carro' && (v.categoria === 'Hatch' || v.categoria === 'Sedã'); },
      motivos: function (v) { return [v.categoria, v.cambio]; }
    },
    {
      id: 'familia', nome: 'Família', etiqueta: ['Família'], teto: 67000, tipoChave: 'carro',
      intro: 'Câmbio automático em hatch, sedã ou SUV.',
      combina: function (v) { return v.tipo === 'carro' && v.cambio === 'Automático' && ['Hatch', 'Sedã', 'SUV'].indexOf(v.categoria) >= 0; },
      motivos: function (v) { return ['Automático', v.categoria]; }
    },
    {
      id: 'estrada', nome: 'Estrada', etiqueta: ['Estrada'], teto: 100000, tipoChave: 'carro',
      intro: 'Motor 2.0 ou maior, pra quem pega estrada seguido.',
      combina: function (v) { return v.tipo === 'carro' && motorLitros(v) >= 2; },
      motivos: function (v) { return ['Motor ' + v.motor, v.categoria]; }
    },
    {
      id: 'picape', nome: 'Picape', etiqueta: ['Picape'], teto: 110000, tipoChave: 'carro',
      intro: 'Picapes com caçamba, do trabalho ao passeio.',
      combina: function (v) { return v.tipo === 'carro' && /Picape/.test(v.categoria); },
      motivos: function (v) { return [v.categoria, v.cambio]; }
    },
    {
      id: 'moto', nome: 'Moto', etiqueta: ['Moto'], teto: 60000, tipoChave: 'moto',
      intro: 'Só motos: da custom de cidade às big trails.',
      combina: function (v) { return v.tipo === 'moto'; },
      motivos: function (v) { return [v.categoria].concat(v.motor ? [v.motor + ' cc'] : []); }
    }
  ];

  var TETO_MIN = 20000, TETO_MAX = 180000, TETO_PASSO = 1000;

  function motorLitros(v) {
    var n = parseFloat(String(v.motor || '').replace(',', '.'));
    return isNaN(n) || n > 50 ? 0 : n; // motos trazem cilindrada (350, 800): não contam como litros
  }

  function intencao(id) {
    for (var i = 0; i < INTENCOES.length; i++) if (INTENCOES[i].id === id) return INTENCOES[i];
    return null;
  }

  function precoBR(n) {
    return 'R$ ' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function precoCurto(n) {
    if (n % 1000 === 0) return 'R$ ' + n / 1000 + ' mil';
    return precoBR(n);
  }

  function nome(v) { return (v.marca ? v.marca + ' ' : '') + v.modelo; }
  function nomeCompleto(v) { return nome(v) + (v.versao ? ' ' + v.versao : ''); }
  function ano(v) { return v.anoFab === v.anoMod ? String(v.anoMod) : v.anoFab + '/' + v.anoMod; }

  function porPreco(a, b) { return a.preco - b.preco || (a.cod < b.cod ? -1 : 1); }

  function limitarTeto(n) {
    n = Math.round(Number(n) / TETO_PASSO) * TETO_PASSO;
    if (!isFinite(n)) return TETO_MIN;
    return Math.min(TETO_MAX, Math.max(TETO_MIN, n));
  }

  /* Sugestões de uma chave: o que cabe no teto e o que fica acima, com o motivo de cada uma. */
  function sugerir(lista, idIntencao, teto) {
    var it = intencao(idIntencao);
    if (!it) throw new Error('Intenção desconhecida: ' + idIntencao);
    var lim = teto == null ? it.teto : teto;
    var dentro = [], acima = [];
    lista.filter(it.combina).sort(porPreco).forEach(function (v) {
      var item = { v: v, motivos: it.motivos(v).filter(Boolean) };
      (v.preco <= lim ? dentro : acima).push(item);
    });
    return { intencao: it, teto: lim, dentro: dentro, acima: acima, proximoTeto: acima.length ? acima[0].v.preco : null };
  }

  /* Estoque completo, para quem já sabe o que quer. */
  function filtrarEstoque(lista, filtro) {
    filtro = filtro || {};
    var tipo = filtro.tipo || 'todos';
    var r = lista.filter(function (v) { return tipo === 'todos' || v.tipo === tipo; });
    r.sort(porPreco);
    if (filtro.ordem === 'maior') r.reverse();
    return r;
  }

  function existe(lista, cod) {
    for (var i = 0; i < lista.length; i++) if (lista[i].cod === cod) return lista[i];
    return null;
  }

  /* Chaveiro: guardar e remover sem repetir. */
  function alternarChave(chaves, cod) {
    return chaves.indexOf(cod) >= 0 ? removerChave(chaves, cod) : chaves.concat([cod]);
  }
  function removerChave(chaves, cod) {
    return chaves.filter(function (c) { return c !== cod; });
  }

  /* Duelo entre duas chaves: diferença de valor sem sinal e quem custa mais. */
  function comparar(a, b) {
    var dif = Math.abs(a.preco - b.preco);
    var caro = a.preco === b.preco ? null : (a.preco > b.preco ? a : b);
    var texto = caro
      ? 'O ' + nome(caro) + ' custa ' + precoBR(dif) + ' a mais.'
      : 'Mesmo preço: ' + precoBR(a.preco) + ' cada. Aí a escolha é pelo ano, pelo tipo e pelo teu uso.';
    return { diferenca: dif, maisCaro: caro ? caro.cod : null, texto: texto };
  }

  /* Par do duelo: os dois escolhidos, se ainda guardados; senão os dois primeiros do chaveiro. */
  function parDoDuelo(chaves, duelo) {
    var par = (duelo || []).filter(function (c) { return chaves.indexOf(c) >= 0; });
    for (var i = 0; i < chaves.length && par.length < 2; i++) if (par.indexOf(chaves[i]) < 0) par.push(chaves[i]);
    return par.slice(0, 2);
  }

  function linhaVeiculo(v) {
    return nomeCompleto(v) + ' ' + ano(v) + ' (cód. ' + v.cod + ')';
  }

  /* Mensagem para o WhatsApp: só com chaves que ainda existem e estão guardadas ou escolhidas. */
  function montarMensagem(lista, cods) {
    var vs = [];
    (cods || []).forEach(function (c) {
      var v = existe(lista, c);
      if (v && vs.indexOf(v) < 0) vs.push(v);
    });
    var fim = 'Quando posso passar aí pra conhecer e tomar um café?';
    if (!vs.length) return 'Oi, Zé Lemos! Tô procurando a minha próxima chave e queria conversar. ' + fim;
    if (vs.length === 1) return 'Oi, Zé Lemos! Vi o ' + linhaVeiculo(vs[0]) + ' e fiquei de olho. ' + fim;
    return 'Oi, Zé Lemos! Separei ' + (vs.length === 2 ? 'duas chaves' : vs.length + ' chaves') + ' pra ver de perto:\n' +
      vs.map(function (v) { return '• ' + linhaVeiculo(v); }).join('\n') + '\n' + fim;
  }

  /* Estado guardado no aparelho. Códigos que saíram da amostra são descartados ao carregar. */
  function estadoVazio() { return { chaves: [], duelo: [], tetos: {} }; }

  function carregar(armazenamento, lista) {
    var e = estadoVazio();
    try {
      var bruto = JSON.parse(armazenamento.getItem(CHAVE_ARMAZENAMENTO) || 'null');
      if (bruto && typeof bruto === 'object') {
        var valido = function (c) { return typeof c === 'string' && !!existe(lista, c); };
        e.chaves = (bruto.chaves || []).filter(valido).filter(function (c, i, a) { return a.indexOf(c) === i; });
        e.duelo = (bruto.duelo || []).filter(function (c) { return e.chaves.indexOf(c) >= 0; }).slice(0, 2);
        Object.keys(bruto.tetos || {}).forEach(function (k) { if (intencao(k)) e.tetos[k] = limitarTeto(bruto.tetos[k]); });
      }
    } catch (err) { /* armazenamento indisponível ou corrompido: começa vazio */ }
    return e;
  }

  function salvar(armazenamento, estado) {
    try {
      armazenamento.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify({ chaves: estado.chaves, duelo: estado.duelo, tetos: estado.tetos }));
      return true;
    } catch (err) { return false; }
  }

  var Logica = {
    INTENCOES: INTENCOES, TETO_MIN: TETO_MIN, TETO_MAX: TETO_MAX, TETO_PASSO: TETO_PASSO, CHAVE_ARMAZENAMENTO: CHAVE_ARMAZENAMENTO,
    intencao: intencao, precoBR: precoBR, precoCurto: precoCurto, nome: nome, nomeCompleto: nomeCompleto, ano: ano,
    limitarTeto: limitarTeto, sugerir: sugerir, filtrarEstoque: filtrarEstoque, existe: existe,
    alternarChave: alternarChave, removerChave: removerChave, comparar: comparar, parDoDuelo: parDoDuelo,
    montarMensagem: montarMensagem, carregar: carregar, salvar: salvar, estadoVazio: estadoVazio
  };
  if (typeof module !== 'undefined') module.exports = Logica; else g.Logica = Logica;
})(this);
