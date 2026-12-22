/* Regras puras do conceito Duda Calçados: sem DOM, testadas em tests/logica.test.js. */
(function (g) {
  'use strict';

  var CHAVE_ARMAZENAMENTO = 'duda-balcao-v1';
  var LIMITE_PARES = 12;

  function acharPar(pares, id) {
    for (var i = 0; i < pares.length; i++) if (pares[i].id === id) return pares[i];
    return null;
  }

  // Ids dos pares que combinam com a ocasião. "todas" (ou ocasião desconhecida) devolve todos.
  function filtrar(pares, ocasiao) {
    return pares.filter(function (p) {
      return !ocasiao || ocasiao === 'todas' || p.ocasioes.indexOf(ocasiao) !== -1;
    }).map(function (p) { return p.id; });
  }

  function numerosDaGrade(par) {
    var lista = [];
    for (var n = par.grade.de; n <= par.grade.ate; n++) lista.push(n);
    return lista;
  }

  function numeroValido(par, numero) {
    return !!par && Number.isInteger(numero) && numero >= par.grade.de && numero <= par.grade.ate;
  }

  function textoGrade(par) {
    return par.grade.divulgada
      ? 'Numeração divulgada na publicação: ' + par.grade.de + ' ao ' + par.grade.ate + '.'
      : 'A publicação não informa a numeração deste modelo.';
  }

  function rotuloEtiqueta(par) {
    return par.grade.divulgada ? 'nº ' + par.grade.de + ' ao ' + par.grade.ate : 'nº a consultar';
  }

  function estadoVazio() { return { seq: 0, itens: [] }; }

  // Cada par guardado é independente: o mesmo modelo pode entrar duas vezes com números diferentes.
  function adicionar(estado, pares, parId, numero) {
    var par = acharPar(pares, parId);
    if (!numeroValido(par, numero) || estado.itens.length >= LIMITE_PARES) return estado;
    var seq = estado.seq + 1;
    return { seq: seq, itens: estado.itens.concat([{ id: seq, par: parId, numero: numero }]) };
  }

  function alterarNumero(estado, pares, itemId, numero) {
    return {
      seq: estado.seq,
      itens: estado.itens.map(function (item) {
        if (item.id !== itemId) return item;
        return numeroValido(acharPar(pares, item.par), numero)
          ? { id: item.id, par: item.par, numero: numero } : item;
      })
    };
  }

  function remover(estado, itemId) {
    return { seq: estado.seq, itens: estado.itens.filter(function (i) { return i.id !== itemId; }) };
  }

  function limpar(estado) { return { seq: estado.seq, itens: [] }; }

  // Números de um modelo que estão no balcão, em ordem e sem repetir.
  function numerosGuardados(estado, parId) {
    var vistos = {};
    return estado.itens.filter(function (i) { return i.par === parId; })
      .map(function (i) { return i.numero; })
      .filter(function (n) { if (vistos[n]) return false; vistos[n] = true; return true; })
      .sort(function (a, b) { return a - b; });
  }

  // Texto do selo da caixa na parede. Vazio quando não há nada daquele modelo no balcão.
  function rotuloGuardado(numeros) {
    if (!numeros.length) return '';
    return 'Guardado no balcão: ' + listaDeNumeros(numeros);
  }

  function textoConfirmacao(numero) { return 'Número ' + numero + ' guardado no balcão'; }

  function rotuloContagem(n) { return n === 1 ? '1 par' : n + ' pares'; }

  function listaDeNumeros(numeros) {
    if (numeros.length === 1) return 'número ' + numeros[0];
    return 'números ' + numeros.slice(0, -1).join(', ') + ' e ' + numeros[numeros.length - 1];
  }

  // Uma linha por modelo, na ordem em que entraram no balcão, com todos os números dele e o link uma vez só.
  function montarMensagem(estado, pares, loja) {
    if (!estado.itens.length) return '';
    var ordem = [];
    estado.itens.forEach(function (item) { if (ordem.indexOf(item.par) === -1) ordem.push(item.par); });
    var umModelo = ordem.length === 1, total = 0;
    var linhas = [
      'Oi, ' + loja.nome + '! Vi ' + (umModelo ? 'este modelo' : 'estes modelos') +
      ' no Instagram de vocês e queria saber se tem na loja da ' + loja.unidade + ':',
      ''
    ];
    ordem.forEach(function (parId, i) {
      var par = acharPar(pares, parId), numeros = numerosGuardados(estado, parId);
      total += numeros.length;
      linhas.push((i + 1) + '. ' + par.nome + ' (' + par.marca + '), ' + listaDeNumeros(numeros));
      linhas.push(par.post);
    });
    linhas.push('');
    linhas.push(total === 1 ? 'Tem nesse número? Obrigado!' : 'Tem nesses números? Obrigado!');
    return linhas.join('\n');
  }

  // Só existe link quando o WhatsApp da unidade estiver confirmado, em E.164 só com dígitos.
  function linkWhatsApp(loja, mensagem) {
    if (!loja.whatsapp || !/^\d{12,13}$/.test(loja.whatsapp) || !mensagem) return null;
    return 'https://wa.me/' + loja.whatsapp + '?text=' + encodeURIComponent(mensagem);
  }

  // Lê o que ficou salvo no aparelho e descarta o que não fecha com os dados atuais.
  function carregar(texto, pares) {
    var bruto;
    try { bruto = JSON.parse(texto); } catch (e) { return estadoVazio(); }
    if (!bruto || !Array.isArray(bruto.itens)) return estadoVazio();
    var itens = [], maior = 0, vistos = {};
    bruto.itens.forEach(function (item) {
      if (!item || !Number.isInteger(item.id) || item.id < 1 || vistos[item.id]) return;
      if (!numeroValido(acharPar(pares, item.par), item.numero)) return;
      if (itens.length >= LIMITE_PARES) return;
      vistos[item.id] = true;
      maior = Math.max(maior, item.id);
      itens.push({ id: item.id, par: item.par, numero: item.numero });
    });
    var seq = Number.isInteger(bruto.seq) ? Math.max(bruto.seq, maior) : maior;
    return { seq: seq, itens: itens };
  }

  function salvar(estado) { return JSON.stringify(estado); }

  var Logica = {
    CHAVE_ARMAZENAMENTO: CHAVE_ARMAZENAMENTO, LIMITE_PARES: LIMITE_PARES,
    acharPar: acharPar, filtrar: filtrar, numerosDaGrade: numerosDaGrade, numeroValido: numeroValido,
    textoGrade: textoGrade, rotuloEtiqueta: rotuloEtiqueta, estadoVazio: estadoVazio,
    adicionar: adicionar, alterarNumero: alterarNumero, remover: remover, limpar: limpar,
    rotuloContagem: rotuloContagem, numerosGuardados: numerosGuardados, rotuloGuardado: rotuloGuardado,
    textoConfirmacao: textoConfirmacao, montarMensagem: montarMensagem, linkWhatsApp: linkWhatsApp,
    carregar: carregar, salvar: salvar
  };
  if (typeof module !== 'undefined') module.exports = Logica; else g.Logica = Logica;
})(this);
