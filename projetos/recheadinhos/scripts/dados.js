/* Dados do conceito. Fonte: cardápio público da casa na Brendi, consultado em 22/12/2026.
   Preço e disponibilidade mudam: o site não mostra preço e manda o pedido para a ficha da Brendi.
   x e y dos ingredientes = posição em % sobre a foto do recheio. */
(function (raiz) {
  const BRENDI = 'https://pedido.brendi.com.br/recheadinhos-petropolis/produto/';
  const CASA = {
    nome: 'Recheadinhos',
    bairro: 'Petrópolis, Porto Alegre',
    endereco: 'Av. Protásio Alves, 2880',
    cidade: 'Porto Alegre',
    uf: 'RS',
    instagram: 'https://instagram.com/recheadinhos',
    cardapio: 'https://pedido.brendi.com.br/recheadinhos-petropolis/',
    fuso: 'America/Sao_Paulo',
    // 0 = domingo. Terça a domingo, das 18h às 23h30 (Brendi, 22/12/2026).
    horario: { 0: ['18:00', '23:30'], 2: ['18:00', '23:30'], 3: ['18:00', '23:30'], 4: ['18:00', '23:30'], 5: ['18:00', '23:30'], 6: ['18:00', '23:30'] },
    fexisval: 'https://gauchazh.clicrbs.com.br/video/qual-o-melhor-xis-do-estado-co-fundador-do-recheadinhos-conta-como-restaurante-venceu-premio-na-capital-cmwtr5wz8000c01axvsixtaqr.html',
    marcosDev: 'https://marcosdevweb.com.br/',
  };

  const XIS = [
    {
      id: 'cura-tpm', nome: 'Cura TPM', sub: 'Nutella empanada, chocolate branco e morango',
      desc: 'Bife crocante de Nutella empanada, muito chocolate branco cremoso e geleia caseira de morango com pedaços.',
      chamada: 'A Nutella escorre. Pode lamber a tela, ninguém tá vendo.',
      brendi: BRENDI + 'xis-de-nutella-empanada-chocolate-branco-e-geleia-de-morango',
      efeito: { tipo: ['calda', 'gotas'], cor: '#4a2312', brilho: '#9a5a33', gota: '#c8233a', y: 0.44, x: [0.58, 0.95] },
      partes: [
        { nome: 'Geleia de morango', det: 'caseira, com pedaços', x: 79, y: 34 },
        { nome: 'Nutella empanada', det: '200 g, em bife crocante', x: 70, y: 62 },
        { nome: 'Pão de xis', det: '16 cm', x: 76, y: 26 },
      ],
    },
    {
      id: 'carne-de-panela', nome: 'Carne de Panela', sub: 'gorgonzola e cebola caramelizada',
      desc: 'Carne de panela com creme de gorgonzola artesanal, cebola caramelizada, queijo, ovo, milho, alface, tomate e maionese verde especial.',
      chamada: 'A carne desfia sozinha. Cozida até desmanchar.',
      brendi: BRENDI + 'xis-carne-de-panela-gorgonzola-e-cebola-caramelizada',
      efeito: { tipo: ['vapor', 'fiapos'], cor: '#5b2d17', y: 0.5 },
      partes: [
        { nome: 'Cebola caramelizada', det: 'escurinha e doce', x: 46, y: 44 },
        { nome: 'Carne de panela', det: 'desfiada', x: 26, y: 78 },
        { nome: 'Queijo e gorgonzola', det: 'creme artesanal', x: 40, y: 62 },
        { nome: 'Milho e maionese verde', det: 'a maionese da casa', x: 77, y: 50 },
      ],
    },
    {
      id: 'queijo-coalho', nome: 'Queijo Coalho', sub: 'mel e bacon',
      desc: 'Bacon em fatias, queijo coalho tostado na chapa, mel, queijo, ovo, milho, alface, tomate e maionese caseira verde especial.',
      chamada: 'Coalho tostado, mel escorrendo e bacon estalando.',
      brendi: BRENDI + 'xis-queijo-coalho-mel-e-bacon',
      efeito: { tipo: ['mel', 'farelos'], cor: '#e7a317', brilho: '#ffe08a', farelo: '#8a2f1c', y: 0.42 },
      partes: [
        { nome: 'Queijo coalho tostado', det: '130 g, na chapa', x: 62, y: 41 },
        { nome: 'Bacon em fatias', det: '120 g', x: 81, y: 48 },
        { nome: 'Milho', det: '', x: 52, y: 53 },
        { nome: 'Maionese verde', det: 'caseira', x: 40, y: 37 },
      ],
    },
    {
      id: 'salada', nome: 'Salada', sub: 'o clássico, bem recheado',
      desc: 'Um bife suculento de 180 g, queijo derretido, ovo, milho, alface, tomate e maionese caseira verde especial Recheadinhos.',
      chamada: 'O xis que todo mundo conhece, do jeito que tem que ser.',
      brendi: BRENDI + 'xis-carne-7',
      efeito: { tipo: ['milho', 'vapor'], y: 0.48 },
      partes: [
        { nome: 'Bife', det: '180 g', x: 40, y: 43 },
        { nome: 'Queijo derretido', det: '', x: 56, y: 34 },
        { nome: 'Tomate e alface', det: '', x: 72, y: 74 },
        { nome: 'Milho', det: '', x: 12, y: 86 },
      ],
    },
    {
      id: 'bacon-com-carne', nome: 'Bacon com Carne', sub: 'bacon crocante transbordando',
      desc: 'Bife, porção de bacon crocante, queijo derretido, ovo, milho, alface, tomate e maionese verde especial Recheadinhos.',
      chamada: 'Nem cabe na tampa. O bacon sai pelos lados.',
      brendi: BRENDI + 'xis-bacon-com-carne-3',
      efeito: { tipo: ['queijo', 'farelos'], cor: '#f6e7b8', farelo: '#9b3522', y: 0.6 },
      partes: [
        { nome: 'Bacon crocante', det: 'em porção', x: 40, y: 63 },
        { nome: 'Queijo derretido', det: '', x: 70, y: 73 },
        { nome: 'Alface', det: '', x: 90, y: 53 },
        { nome: 'Pão de xis', det: '16 cm', x: 50, y: 31 },
      ],
      nota: 'Desse a casa só tem foto fechada: o bacon aparece transbordando.',
    },
    {
      id: 'coracao', nome: 'Coração', sub: 'coração na chapa',
      desc: 'Coração na chapa, queijo derretido, ovo, milho, alface, tomate e maionese caseira verde especial.',
      chamada: 'Direto da chapa, ainda chiando.',
      brendi: BRENDI + 'xis-coracao-3',
      efeito: { tipo: ['chiado', 'vapor'], y: 0.42 },
      partes: [
        { nome: 'Coração na chapa', det: '200 g', x: 46, y: 42 },
        { nome: 'Queijo derretido', det: '', x: 40, y: 34 },
        { nome: 'Milho', det: '', x: 60, y: 51 },
        { nome: 'Tomate', det: '', x: 35, y: 75 },
      ],
    },
    {
      id: 'carne-com-cheddar', nome: 'Carne com Cheddar', sub: 'cheddar cremoso',
      desc: 'Bife de xis de 180 g, cheddar cremoso, queijo, ovo, alface, tomate, milho e maionese caseira verde especial.',
      chamada: 'Cheddar por todo lado. Guardanapo é contigo.',
      brendi: BRENDI + 'xis-carne-com-cheddar-2',
      efeito: { tipo: ['calda'], cor: '#f08a12', brilho: '#ffc55c', y: 0.36 },
      partes: [
        { nome: 'Cheddar cremoso', det: '', x: 57, y: 34 },
        { nome: 'Bife', det: '180 g', x: 45, y: 44 },
        { nome: 'Alface', det: '', x: 45, y: 58 },
        { nome: 'Tomate', det: '', x: 72, y: 89 },
      ],
    },
    {
      id: 'vegetariano', nome: 'Vegetariano', sub: 'queijo coalho e mel',
      desc: 'Queijo coalho tostado na chapa, mel, queijo derretido, ovo, alface, tomate, milho e maionese caseira verde especial.',
      chamada: 'Sem carne e sem economia no recheio.',
      brendi: BRENDI + 'xis-vegetariano-queijo-coalho-e-mel',
      efeito: { tipo: ['mel', 'folhas'], cor: '#e7a317', brilho: '#ffe08a', y: 0.5 },
      partes: [
        { nome: 'Ovo e queijo', det: '', x: 46, y: 40 },
        { nome: 'Milho', det: '', x: 41, y: 57 },
        { nome: 'Alface', det: '', x: 26, y: 72 },
        { nome: 'Queijo coalho', det: '200 g, tostado', x: 66, y: 64 },
      ],
    },
    {
      id: 'frango', nome: 'Frango', sub: 'iscas de frango e queijo',
      desc: '200 g de iscas de frango, maionese caseira verde especial, queijo, ovo, alface, tomate e milho.',
      chamada: 'Puxa que o queijo vem junto.',
      brendi: BRENDI + 'xis-frango-5',
      efeito: { tipo: ['queijo', 'vapor'], cor: '#fbe9a8', y: 0.5 },
      partes: [
        { nome: 'Queijo derretido', det: 'escorrendo', x: 56, y: 55 },
        { nome: 'Iscas de frango', det: '200 g', x: 75, y: 50 },
        { nome: 'Milho', det: '', x: 86, y: 58 },
        { nome: 'Pão de xis', det: '16 cm', x: 40, y: 28 },
      ],
    },
  ];

  const dados = { CASA, XIS };
  if (typeof module === 'object' && module.exports) module.exports = dados;
  else raiz.DADOS = dados;
})(typeof self !== 'undefined' ? self : this);
