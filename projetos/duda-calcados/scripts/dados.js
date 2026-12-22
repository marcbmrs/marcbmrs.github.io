/* Dados do conceito Duda Calçados. Tudo aqui veio de fonte pública lida em 22/12/2026
   (ver README). Não há telefone, preço, estoque nem horário: nada disso foi confirmado. */
(function (g) {
  'use strict';

  var LOJA = {
    nome: 'Duda Calçados',
    unidade: 'Santa Isabel',
    endereco: { rua: 'Av. Liberdade, 1572', bairro: 'Santa Isabel', cidade: 'Viamão', uf: 'RS' },
    mapa: 'https://www.google.com/maps/place/?q=place_id:ChIJBf3G8M-dGZURPoUpd8zeIMU',
    instagram: 'https://www.instagram.com/dudacalcadosrs/',
    coleta: '22/12/2026',
    // O WhatsApp da unidade ainda não foi confirmado. Enquanto for null, a página só copia a mensagem.
    whatsapp: null
  };

  // Classificação editorial da Marcos Dev, não da loja.
  var OCASIOES = [
    { id: 'todas', nome: 'Todas' },
    { id: 'festa', nome: 'Festa' },
    { id: 'dia-a-dia', nome: 'Dia a dia' },
    { id: 'verao', nome: 'Verão' }
  ];

  // "grade.divulgada" só é true quando a própria publicação informa a numeração.
  // Nas demais, a grade é apenas a faixa em que o visitante pode perguntar.
  // "caixa" é a cor da caixa ilustrada com a marca da Duda (preta, creme ou kraft).
  // "recorte" é o tamanho da ilustração de 720 px gerada com IA a partir da foto (assets/images/revelacao).
  var PARES = [
    {
      id: 'sandalia-vizzano-dourada', tipo: 'Sandália', marca: 'Vizzano',
      nome: 'Sandália dourada com brilho', etiqueta: 'Dourada com brilho',
      detalhe: 'Salto bloco e tira no tornozelo.',
      ocasioes: ['festa'], caixa: 'preta', recorte: { w: 720, h: 540 },
      grade: { de: 34, ate: 39, divulgada: true },
      alt: 'Par de sandálias douradas com brilho, salto bloco e fivela, sobre a caixa preta.',
      post: 'https://www.instagram.com/dudacalcadosrs/p/Dg2z00-RJox/'
    },
    {
      id: 'sandalia-prateada', tipo: 'Sandália', marca: 'Vizzano',
      nome: 'Sandália prateada com brilho', etiqueta: 'Prateada com brilho',
      detalhe: 'Salto bloco baixo e tira no tornozelo.',
      ocasioes: ['festa'], caixa: 'preta', recorte: { w: 720, h: 960 },
      grade: { de: 33, ate: 40, divulgada: false },
      alt: 'Sandália prateada com brilho, salto bloco baixo e palmilha caramelo.',
      post: 'https://www.instagram.com/dudacalcadosrs/p/DhGBlvMEe7X/'
    },
    {
      id: 'sandalia-clara', tipo: 'Sandália', marca: 'Vizzano',
      nome: 'Sandália clara de salto bloco', etiqueta: 'Clara, salto bloco',
      detalhe: 'Cor clara lisa e tira no tornozelo.',
      ocasioes: ['festa', 'verao'], caixa: 'creme', recorte: { w: 720, h: 960 },
      grade: { de: 33, ate: 40, divulgada: false },
      alt: 'Par de sandálias claras de salto bloco, com fivela dourada, sobre a caixa preta.',
      post: 'https://www.instagram.com/dudacalcadosrs/p/DhLLMp8kciB/'
    },
    {
      id: 'chinelo-plataforma', tipo: 'Chinelo', marca: 'Beira Rio',
      nome: 'Chinelo plataforma dourado', etiqueta: 'Plataforma dourado',
      detalhe: 'Tira de dedo e sola com corda.',
      ocasioes: ['verao', 'dia-a-dia'], caixa: 'kraft', recorte: { w: 720, h: 480 },
      grade: { de: 33, ate: 40, divulgada: false },
      alt: 'Par de chinelos dourados de plataforma, com sola revestida de corda clara.',
      post: 'https://www.instagram.com/dudacalcadosrs/p/DhNiR1gI_qm/'
    },
    {
      id: 'tenis-cinza', tipo: 'Tênis', marca: 'Ecko Unltd.',
      nome: 'Tênis preto com cinza', etiqueta: 'Preto com cinza',
      detalhe: 'Cadarço grosso e solado preto.',
      ocasioes: ['dia-a-dia'], caixa: 'kraft', recorte: { w: 720, h: 540 },
      grade: { de: 34, ate: 44, divulgada: false },
      alt: 'Par de tênis pretos com detalhes cinza e cadarço grosso, diante da caixa vermelha.',
      post: 'https://www.instagram.com/dudacalcadosrs/p/DhLfyMOIwjn/'
    },
    {
      id: 'tenis-sola-clara', tipo: 'Tênis', marca: 'Ecko Unltd.',
      nome: 'Tênis cinza de sola clara', etiqueta: 'Cinza, sola clara',
      detalhe: 'Acabamento camurçado, sola branca e caramelo.',
      ocasioes: ['dia-a-dia'], caixa: 'creme', recorte: { w: 720, h: 480 },
      grade: { de: 34, ate: 44, divulgada: false },
      alt: 'Par de tênis cinza com sola branca e caramelo, ao lado da caixa vermelha.',
      post: 'https://www.instagram.com/dudacalcadosrs/p/DhI7Bfdo1V7/'
    }
  ];

  var Dados = { LOJA: LOJA, OCASIOES: OCASIOES, PARES: PARES };
  if (typeof module !== 'undefined') module.exports = Dados; else g.Dados = Dados;
})(this);
