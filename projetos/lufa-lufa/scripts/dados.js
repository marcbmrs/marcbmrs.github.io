// Conteúdo editável da sala comunal: pontos da cena, recados do mural e livro de receitas.
// Tudo aqui é fictício e autoral. Sem DOM: conferido em tests/dados.test.js.
(function (raiz, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.LufaLufaDados = api;
})(typeof self !== 'undefined' ? self : this, function () {
  // Posições em fração do quadro 9:16 (mesmo sistema do pôster e do vídeo).
  const CENAS = {
    entrada: {
      proporcao: 9 / 16,
      essencial: { x0: 0.2, x1: 0.8, y0: 0.18, y1: 0.82 },
      texugo: { x: 0.5, y: 0.511, largura: 0.2 },
      aro: { x: 0.5, y: 0.505, diametro: 0.4815 },
    },
    sala: {
      proporcao: 9 / 16,
      essencial: { x0: 0.03, x1: 0.97, y0: 0.08, y1: 0.86 },
      pontos: {
        mesa: { x: 0.476, y: 0.711, rotulo: 'Bilhete' },
        mural: { x: 0.139, y: 0.431, rotulo: 'Mural' },
        cozinha: { x: 0.855, y: 0.452, rotulo: 'Cozinha' },
        sobre: { x: 0.489, y: 0.361, rotulo: 'Quem criou?' },
      },
      // Camadas da mesa, medidas no pôster original de 1536 × 2720.
      segundoLugar: { x: 250 / 1536, y: 1840 / 2720, largura: 360 / 1536, altura: 230 / 2720 },
      vaporSegundo: { x: 512 / 1536, y: 1838 / 2720 },
      servido: { x: 0.59, y: 0.745, largura: 0.105 },
      luz: { x: 0.44, y: 0.71 },
    },
  };

  const RECADO_PRINCIPAL = 'primeiro-dia';

  const RECADOS = [
    {
      id: 'primeiro-dia',
      tipo: 'pedido',
      titulo: 'Primeiro dia',
      texto: 'É meu primeiro dia. Ainda não conheço ninguém por aqui. Alguém pode almoçar comigo?',
      assinatura: 'alguém do primeiro ano',
      papel: 'creme',
    },
    {
      id: 'parceiro-de-estudos',
      tipo: 'pedido',
      titulo: 'Parceiro de estudos',
      texto: 'Procuro alguém para estudar para a prova de quinta. Eu explico as plantas, tu me explica as contas. Levo biscoito.',
      assinatura: 'Téo, mesa perto da janela',
      papel: 'mostarda',
    },
    {
      id: 'cachecol-encontrado',
      tipo: 'achado',
      titulo: 'Cachecol encontrado',
      texto: 'Achei um cachecol amarelo e preto perto da lareira. Deixei dobrado no braço da poltrona, esperando o dono.',
      assinatura: 'Lia',
      papel: 'creme',
    },
    {
      id: 'bolo-na-cozinha',
      tipo: 'aviso',
      titulo: 'Bolo na cozinha',
      texto: 'Sobrou bolo de mel na cozinha. Não precisa pedir. Só deixa um pedaço para quem chegar depois.',
      assinatura: 'o pessoal do terceiro ano',
      papel: 'verde',
      ir: 'cozinha',
    },
    {
      id: 'samambaias',
      tipo: 'pedido',
      titulo: 'Samambaias sozinhas',
      texto: 'Vou passar o fim de semana fora. Alguém rega as samambaias da janela? Elas gostam de água de manhã e de conversa.',
      assinatura: 'Duda',
      papel: 'creme',
    },
    {
      id: 'noite-de-jogos',
      tipo: 'aviso',
      titulo: 'Noite de jogos',
      texto: 'Sexta tem jogo de tabuleiro na mesa redonda. Não precisa saber jogar. A gente ensina e ainda perde junto.',
      assinatura: 'Caio e Mel',
      papel: 'mostarda',
    },
    {
      id: 'saudade-de-casa',
      tipo: 'pedido',
      titulo: 'Saudade de casa',
      texto: 'Bateu saudade de casa hoje. Se alguém topar um chá depois da aula, eu levo a caneca.',
      assinatura: 'Nanda',
      papel: 'creme',
    },
  ];

  const ROTULO_TIPO = { pedido: 'Pedido de ajuda', achado: 'Achado', aviso: 'Aviso' };

  const HUMORES = [
    { id: 'calma', rotulo: 'Preciso de calma', receita: 'cha-de-mel-e-canela' },
    { id: 'animo', rotulo: 'Quero fazer bagunça boa', receita: 'biscoitos-do-texugo' },
    { id: 'saudade', rotulo: 'Bateu saudade de casa', receita: 'torta-de-abobora' },
    { id: 'cansaco', rotulo: 'O dia foi comprido', receita: 'chocolate-quente' },
    { id: 'partilha', rotulo: 'Quero dividir com alguém', receita: 'pao-da-amizade' },
  ];

  const RECEITAS = [
    {
      id: 'cha-de-mel-e-canela',
      nome: 'Chá de mel e canela',
      frase: 'Para baixar os ombros e respirar devagar.',
      tempo: '10 min',
      rende: '2 canecas',
      ingredientes: [
        '500 ml de água',
        '1 pau de canela',
        '2 rodelas de laranja',
        '1 saquinho de chá preto ou de camomila',
        '2 colheres de sopa de mel',
      ],
      preparo: [
        'Ferve a água com a canela e a laranja por 5 minutos.',
        'Desliga o fogo, põe o chá e tampa por 3 minutos.',
        'Tira o saquinho e deixa amornar um pouco antes do mel, que ele não gosta de fervura.',
        'Serve em duas canecas. A segunda é de quem estiver por perto.',
      ],
    },
    {
      id: 'biscoitos-do-texugo',
      nome: 'Biscoitos do texugo',
      frase: 'Amanteigados com listra de cacau, como o dono da casa.',
      tempo: '40 min',
      rende: 'umas 24 unidades',
      ingredientes: [
        '200 g de manteiga em temperatura ambiente',
        '100 g de açúcar',
        '300 g de farinha de trigo',
        '1 pitada de sal',
        '2 colheres de sopa de cacau em pó',
        '1 colher de chá de baunilha',
      ],
      preparo: [
        'Mistura a manteiga, o açúcar e a baunilha até virar um creme.',
        'Junta a farinha e o sal e amassa só até a massa se soltar das mãos.',
        'Divide em duas partes e põe o cacau em uma delas.',
        'Abre tiras claras e escuras, encosta uma na outra e corta em rodelas listradas.',
        'Assa a 180 °C por 12 a 15 minutos, até a borda dourar. Espera esfriar para ficarem crocantes.',
      ],
    },
    {
      id: 'torta-de-abobora',
      nome: 'Torta de abóbora',
      frase: 'Tem gosto de cozinha de casa em dia de chuva.',
      tempo: '1 h 20 min',
      rende: '8 fatias',
      ingredientes: [
        '200 g de biscoito maisena triturado',
        '100 g de manteiga derretida',
        '500 g de abóbora cabotiá cozida e amassada',
        '1 lata de leite condensado',
        '2 ovos',
        '1 colher de chá de canela',
        '1 pitada de noz-moscada e outra de sal',
      ],
      preparo: [
        'Mistura o biscoito com a manteiga e forra o fundo e os lados de uma forma de 22 cm.',
        'Assa essa base a 180 °C por 10 minutos.',
        'Bate a abóbora com o leite condensado, os ovos, a canela, a noz-moscada e o sal.',
        'Despeja sobre a base e assa por 40 a 45 minutos, até o centro ficar firme e ainda tremer um pouco.',
        'Deixa esfriar e leva à geladeira por pelo menos 2 horas antes de cortar.',
      ],
    },
    {
      id: 'chocolate-quente',
      nome: 'Chocolate quente',
      frase: 'Grosso, escuro e quente. Para dia comprido.',
      tempo: '15 min',
      rende: '2 canecas',
      ingredientes: [
        '500 ml de leite',
        '1 colher de sopa de amido de milho',
        '2 colheres de sopa de cacau em pó',
        '2 colheres de sopa de açúcar',
        '80 g de chocolate meio amargo picado',
        '1 pitada de canela e outra de sal',
      ],
      preparo: [
        'Dissolve o amido, o cacau e o açúcar em um pouco do leite frio.',
        'Junta o resto do leite e leva ao fogo baixo, mexendo sempre, até engrossar.',
        'Desliga, põe o chocolate picado, a canela e o sal e mexe até derreter.',
        'Serve bem quente. Se tiver chantili, melhor ainda.',
      ],
    },
    {
      id: 'pao-da-amizade',
      nome: 'Pão da amizade',
      frase: 'A massa rende dois. Um fica, o outro vai para alguém.',
      tempo: '2 h 30 min, com o descanso',
      rende: '2 pães',
      ingredientes: [
        '500 g de farinha de trigo',
        '10 g de fermento biológico seco',
        '250 ml de leite morno',
        '2 colheres de sopa de mel',
        '50 g de manteiga',
        '1 ovo, mais 1 gema para pincelar',
        '1 colher de chá de sal',
      ],
      preparo: [
        'Mistura o fermento com o leite morno e o mel e espera 10 minutos, até espumar.',
        'Junta a farinha, o ovo, a manteiga e o sal e sova por uns 10 minutos, até ficar lisa.',
        'Cobre e deixa crescer por 1 hora, até dobrar de tamanho.',
        'Divide a massa em duas bolas, põe em formas e deixa crescer mais 30 minutos.',
        'Pincela com a gema e assa a 180 °C por 30 a 35 minutos.',
        'Fica com um e leva o outro, ainda morno, para alguém.',
      ],
    },
  ];

  const TEXTOS = {
    bilheteChegada: 'Guardei teu lugar.',
    sentar: 'Sentar à mesa',
    guardar: 'Guardar um lugar',
    voltarMural: 'Voltar ao mural',
    viradaUm: 'Quando tu chegou, alguém guardou teu lugar. Agora foi a tua vez.',
    viradaDois: 'Na Lufa-Lufa, sempre cabe mais um.',
    retornoMesmoDia: 'Obrigado por guardar meu lugar.',
    retornoDiaSeguinte: 'Obrigado por ontem. Hoje eu guardei teu lugar.',
    retornoDepois: 'Que bom que tu voltou. Guardei teu lugar.',
  };

  // Contato oficial publicado no site da Marcos Dev (index.html da raiz), conferido em 25/12/2026.
  const CONTATO = {
    whatsapp: '5551980109047',
    mensagem: 'Oi, Marcos! Entrei na sala da Lufa-Lufa e quero conversar sobre um site interativo para a minha marca.',
    site: 'https://marcosdevweb.com.br/',
  };

  return { CENAS, RECADOS, RECADO_PRINCIPAL, ROTULO_TIPO, HUMORES, RECEITAS, TEXTOS, CONTATO };
});
