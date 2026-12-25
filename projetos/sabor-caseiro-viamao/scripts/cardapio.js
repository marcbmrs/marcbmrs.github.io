/*
 * Sabor Caseiro · cardápio do dia e dados da loja
 * ------------------------------------------------------------------
 * ÚNICO arquivo que precisa mudar no dia a dia. Um futuro painel
 * administrativo só precisa gerar este mesmo objeto (ou um JSON igual).
 *
 * ATENÇÃO: os pratos, opções, tamanhos e complementos abaixo são
 * DEMONSTRATIVOS. Nada aqui foi confirmado pela Sabor Caseiro.
 * Preço fica `null` até a loja informar o valor oficial.
 */
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.SC_CARDAPIO = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var loja = {
    nome: 'Sabor Caseiro',
    assinatura: 'Marmitas e prato feito',
    bairro: 'Valença',
    cidade: 'Viamão',
    uf: 'RS',
    instagram: 'https://www.instagram.com/saborcaseiro259/',
    fuso: 'America/Sao_Paulo',
    // Horário geral lido na bio do Instagram em 25/12/2026. Feriados a confirmar.
    horarios: [
      { dias: [1, 2, 3, 4, 5], abre: '07:30', fecha: '16:00' }
    ],
    // E.164 só com dígitos (ex.: 5551999999999). Vazio = envio desativado.
    // Só preencher depois que a loja confirmar o número oficial de atendimento.
    whatsapp: '',
    entrega: {
      ativa: true,
      // Opcional: [{ nome: 'Valença', taxa: 0 }]. Vazio = taxa confirmada no atendimento.
      bairros: []
    }
  };

  var cardapio = {
    demonstrativo: true,
    // Data do cardápio (AAAA-MM-DD). `null` na demonstração = vale para qualquer dia.
    data: null,
    // 'disponivel' | 'nao-divulgado' | 'fechado'
    estado: 'disponivel',
    pratos: [
      {
        id: 'bife-acebolado',
        categoria: 'marmita',
        nome: 'Bife acebolado',
        nomeNaComanda: 'Marmita de bife acebolado',
        descricao: 'Bife suculento coberto de cebola dourada na chapa.',
        acompanhamentos: ['Arroz soltinho', 'Feijão com caldo', 'Batatas douradas', 'Salada fresca'],
        imagem: 'marmita-bife-acebolado',
        preco: null,
        disponivel: true,
        opcoes: [
          { id: 'salada', nome: 'Salada', escolhas: ['Junto na marmita', 'Separada no pote'] }
        ]
      },
      {
        id: 'frango-grelhado',
        categoria: 'marmita',
        nome: 'Frango grelhado',
        nomeNaComanda: 'Marmita de frango grelhado',
        descricao: 'Filé de frango grelhado, dourado por fora e macio por dentro.',
        acompanhamentos: ['Arroz soltinho', 'Feijão com caldo', 'Legumes salteados', 'Salada fresca'],
        imagem: 'marmita-frango-grelhado',
        preco: null,
        disponivel: true,
        opcoes: [
          { id: 'salada', nome: 'Salada', escolhas: ['Junto na marmita', 'Separada no pote'] }
        ]
      },
      {
        id: 'bife-milanesa',
        categoria: 'marmita',
        nome: 'Bife à milanesa',
        nomeNaComanda: 'Marmita de bife à milanesa',
        descricao: 'Empanado na hora, crocante de verdade.',
        acompanhamentos: ['Arroz soltinho', 'Feijão com caldo', 'Purê de batata', 'Salada fresca'],
        imagem: 'marmita-bife-milanesa',
        preco: null,
        disponivel: true,
        opcoes: [
          { id: 'salada', nome: 'Salada', escolhas: ['Junto na marmita', 'Separada no pote'] }
        ]
      },
      {
        id: 'massa-ao-molho',
        categoria: 'marmita',
        nome: 'Massa ao molho',
        nomeNaComanda: 'Marmita de massa ao molho',
        descricao: 'Espaguete com molho de tomate e carne, queijo ralado por cima.',
        acompanhamentos: ['Molho de tomate com carne', 'Queijo ralado', 'Salada fresca'],
        imagem: 'marmita-massa-ao-molho',
        preco: null,
        disponivel: true,
        opcoes: []
      },
      {
        id: 'alaminuta',
        categoria: 'alaminuta',
        nome: 'Alaminuta',
        nomeNaComanda: 'Alaminuta',
        descricao: 'O clássico gaúcho: bife, ovo frito e batata frita.',
        acompanhamentos: ['Arroz', 'Feijão', 'Bife', 'Ovo frito', 'Batata frita', 'Salada'],
        imagem: 'marmita-alaminuta',
        preco: null,
        disponivel: true,
        opcoes: []
      }
    ]
  };

  var acai = {
    demonstrativo: true,
    disponivel: true,
    nome: 'Açaí',
    imagem: 'acai-copo-topo',
    preco: null,
    // `imagem` mostra o copo em escala na escolha de tamanho (todas no mesmo quadro, alinhadas pela base).
    tamanhos: [
      { id: '300', nome: '300 ml', imagem: 'acai-copo-300', preco: null },
      { id: '400', nome: '400 ml', imagem: 'acai-copo-400', preco: null },
      { id: '500', nome: '500 ml', imagem: 'acai-copo-500', preco: null },
      { id: '700', nome: '700 ml', imagem: 'acai-copo-700', preco: null }
    ],
    tamanhoPadrao: '400',
    // Complementos que já vêm sugeridos no copo ao entrar na montagem.
    sugestao: ['banana', 'morango', 'granola'],
    // `camada` define a ordem de empilhamento; `x`/`y` (% do centro), `escala` e `giro`
    // posicionam o complemento sobre o copo visto de cima.
    // `imagem` é a vista de cima (convite ao lado da marmita); `imagemFrente` é o montinho visto de frente (montagem no copo).
    complementos: [
      { id: 'leite-em-po', nome: 'Leite em pó', imagem: 'comp-leite-em-po', imagemFrente: 'frente-leite-em-po', camada: 1, x: 0, y: -2, escala: 0.5, giro: 12, preco: null, disponivel: true },
      { id: 'pacoca', nome: 'Paçoca', imagem: 'comp-pacoca', imagemFrente: 'frente-pacoca', camada: 2, x: 19, y: 19, escala: 0.4, giro: -18, preco: null, disponivel: true },
      { id: 'granola', nome: 'Granola', imagem: 'comp-granola', imagemFrente: 'frente-granola', camada: 3, x: -18, y: 18, escala: 0.44, giro: 24, preco: null, disponivel: true },
      { id: 'banana', nome: 'Banana', imagem: 'comp-banana', imagemFrente: 'frente-banana', camada: 4, x: -21, y: -18, escala: 0.5, giro: -12, preco: null, disponivel: true },
      { id: 'morango', nome: 'Morango', imagem: 'comp-morango', imagemFrente: 'frente-morango', camada: 5, x: 21, y: -17, escala: 0.46, giro: 16, preco: null, disponivel: true },
      { id: 'creme-de-avela', nome: 'Creme de avelã', imagem: 'comp-creme-de-avela', imagemFrente: 'frente-creme-de-avela', camada: 6, x: 0, y: 1, escala: 0.34, giro: 0, preco: null, disponivel: true },
      { id: 'leite-condensado', nome: 'Leite condensado', imagem: 'comp-leite-condensado', imagemFrente: 'frente-leite-condensado', camada: 7, x: 0, y: 0, escala: 0.64, giro: -28, preco: null, disponivel: true }
    ]
  };

  return { loja: loja, cardapio: cardapio, acai: acai };
});
