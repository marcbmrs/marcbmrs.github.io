/* Cardápio e horários copiados do cardápio público (Qualyjet) em 30/11/2026.
   Preços não são reproduzidos de propósito: quem manda é o cardápio oficial.
   `camadas` monta a ilustração, de cima para baixo, só com ingredientes descritos lá. */
(function (raiz, fabrica) {
  const d = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = d;
  else raiz.AliancaDados = d;
})(typeof self !== 'undefined' ? self : this, function () {
  const b = (id, nome, desc, camadas, cor, tags) => ({ id, nome, desc, camadas, cor, tags: ['burgers'].concat(tags || []) });

  const burgers = [
    b('alianca', 'Aliança', 'Bife de 180g, queijo cheddar, creme cheddar, bacon crocante, anel de cebola frito, geleia de pimenta e maionese caseira.',
      ['paoTopo', 'maionese', 'geleia', 'anelCebola', 'bacon', 'cremeCheddar', 'cheddar', 'bife', 'paoBase'], 'ouro', ['bacon']),
    b('monster', 'Monster Burguer', 'Bife de 180g, queijo cheddar, creme cheddar, bacon crocante, pimentão e cebola na chapa, cebola roxa ao molho barbecue, cebola caramelizada, alface americana, tomate e maionese caseira.',
      ['paoTopo', 'maionese', 'alface', 'tomate', 'cebolaCaramelizada', 'cebolaRoxa', 'barbecue', 'pimentao', 'cebolaChapa', 'bacon', 'cremeCheddar', 'cheddar', 'bife', 'paoBase'], 'brasa', ['bacon']),
    b('smash-crispy', 'Smash Cebola Crispy', 'Pão de 70g, dois bifes de 90g cada, bacon crocante, queijo mussarela, cebola crispy e maionese de bacon.',
      ['paoTopo', 'maioneseBacon', 'cebolaCrispy', 'bacon', 'mussarela', 'bifeSmash', 'mussarela', 'bifeSmash', 'paoBase'], 'verde', ['bacon', 'smash']),
    b('smash', 'Smash Burguer', 'Dois bifes de 90g cada, bacon crocante, queijo cheddar, creme cheddar e molho sweet.',
      ['paoTopo', 'molhoSweet', 'bacon', 'cremeCheddar', 'cheddar', 'bifeSmash', 'cheddar', 'bifeSmash', 'paoBase'], 'ouro', ['bacon', 'smash']),
    b('costela', 'Costela Defumado', 'Pão de 70g, bife de 180g defumado, queijo mussarela, picles americano, salada coleslaw e maionese de bacon.',
      ['paoTopo', 'maioneseBacon', 'coleslaw', 'picles', 'mussarela', 'bifeDefumado', 'paoBase'], 'roxo', ['defumados']),
    b('pulled-pork', 'Pulled Pork', 'Bife de 120g, 140g de pulled de carne suína, queijo mussarela, tomate, rúcula, barbecue e maionese caseira.',
      ['paoTopo', 'maionese', 'rucula', 'tomate', 'barbecue', 'pulled', 'mussarela', 'bife', 'paoBase'], 'brasa'),
    b('provolone', 'Provolone', 'Bife de 120g, queijo cheddar, bacon crocante, disco de provolone de 130g, alface americana e maionese caseira.',
      ['paoTopo', 'maionese', 'alface', 'provolone', 'bacon', 'cheddar', 'bife', 'paoBase'], 'verde', ['bacon']),
    b('cebola-caramelizada', 'Cebola Caramelizada', 'Bife de 180g, creme de queijo cheddar, bacon crocante, cebola caramelizada, tomate e maionese caseira.',
      ['paoTopo', 'maionese', 'tomate', 'cebolaCaramelizada', 'bacon', 'cremeCheddar', 'bife', 'paoBase'], 'ouro', ['bacon']),
    b('cebola-roxa', 'Cebola Roxa', 'Bife de 180g, queijo cheddar, bacon crocante, cebola roxa, tomate, alface americana, barbecue e maionese caseira.',
      ['paoTopo', 'maionese', 'alface', 'tomate', 'cebolaRoxa', 'barbecue', 'bacon', 'cheddar', 'bife', 'paoBase'], 'roxo', ['bacon']),
    b('gaucho', 'Gaúcho', 'Bife de 180g, queijo cheddar, bacon crocante, cebola e pimentão na chapa, tomate, alface americana e maionese caseira.',
      ['paoTopo', 'maionese', 'alface', 'tomate', 'pimentao', 'cebolaChapa', 'bacon', 'cheddar', 'bife', 'paoBase'], 'verde', ['bacon']),
    b('acebolado', 'Acebolado', 'Bife de 180g, queijo cheddar, bacon crocante, cebola branca na chapa, tomate, alface e maionese caseira.',
      ['paoTopo', 'maionese', 'alface', 'tomate', 'cebolaChapa', 'bacon', 'cheddar', 'bife', 'paoBase'], 'ouro', ['bacon']),
    b('tradicional', 'Tradicional', 'Bife de 180g, queijo cheddar, bacon crocante, tomate, alface americana e maionese caseira.',
      ['paoTopo', 'maionese', 'alface', 'tomate', 'bacon', 'cheddar', 'bife', 'paoBase'], 'brasa', ['bacon']),
    b('tradicional-frango', 'Tradicional de Frango', 'Bife de frango de 180g, queijo mussarela, tomate, alface americana e maionese caseira.',
      ['paoTopo', 'maionese', 'alface', 'tomate', 'mussarela', 'bifeFrango', 'paoBase'], 'ouro'),
    b('combo-costela', 'Combo Costela Defumado', 'Pão de 70g, bife de 180g defumado, queijo mussarela, picles americano, salada coleslaw e maionese de bacon, com batata frita de acompanhamento.',
      ['paoTopo', 'maioneseBacon', 'coleslaw', 'picles', 'mussarela', 'bifeDefumado', 'paoBase'], 'roxo', ['defumados', 'combos']),
    b('combo-smash', 'Combo Smash Crispy', 'Pão australiano de 70g, dois bifes de 90g cada, bacon crocante, queijo mussarela, cebola crispy e maionese de bacon. Acompanha 6 almofadinhas de queijo gouda e geleia de pimenta.',
      ['paoTopoAustraliano', 'maioneseBacon', 'cebolaCrispy', 'bacon', 'mussarela', 'bifeSmash', 'mussarela', 'bifeSmash', 'paoBaseAustraliano'], 'verde', ['bacon', 'smash', 'combos']),
    b('kids-grande', 'Kids Grande', 'Pão de 105g, bife de 180g e queijo cheddar.', ['paoTopo', 'cheddar', 'bife', 'paoBase'], 'ouro', ['kids']),
    b('kids-pequeno', 'Kids Pequeno', 'Pão de 60g, bife de 120g e queijo cheddar.', ['paoTopo', 'cheddar', 'bife', 'paoBase'], 'ouro', ['kids']),
    b('nutella', 'Nutella com Morango', 'Também tem no tamanho grande.', ['paoTopo', 'nutella', 'morango', 'paoBase'], 'brasa', ['doces'])
  ];

  const s = (id, nome, desc, tag) => ({ id, nome, desc, tags: [tag] });
  const outros = [
    s('batata', 'Batata frita', 'Pequena, média ou grande.', 'porcoes'),
    s('batata-cheddar', 'Batata com cheddar e bacon', 'Pequena, média ou grande.', 'porcoes'),
    s('batata-pulled', 'Batata com pulled pork', '', 'porcoes'),
    s('gouda', 'Almofadinha de queijo gouda', '12 unidades, acompanha 1 potinho de geleia.', 'porcoes'),
    s('aneis', 'Anel de cebola', 'Dois tamanhos.', 'porcoes'),
    s('pork-balls', 'Pork balls', '8 unidades e potinho de barbecue.', 'porcoes'),
    s('camarao', 'Porção de camarão', 'Pura ou com fritas.', 'porcoes'),
    s('tilapia', 'Porção de tilápia', 'Pura ou com fritas.', 'porcoes'),
    s('refri', 'Refrigerantes', 'Coca, Pepsi, Fruki, Fanta e Sprite.', 'bebidas'),
    s('agua-suco', 'Águas e sucos', 'Água, com gás, saborizada, tônica, suco e Del Valle.', 'bebidas'),
    s('chopp', 'Chopp', 'Lager ou Red Ale.', 'bebidas'),
    s('cerveja', 'Cervejas', 'Heineken, Corona, Original e Brahma.', 'bebidas'),
    s('vinho', 'Vinhos e espumantes', 'Rótulos no cardápio oficial.', 'bebidas'),
    s('energetico', 'Energéticos', 'Red Bull, Monster e 2 litros.', 'bebidas')
  ];

  const categorias = [
    ['burgers', 'Burgers'], ['smash', 'Smash'], ['defumados', 'Defumados'], ['combos', 'Combos'],
    ['kids', 'Kids'], ['doces', 'Doces'], ['porcoes', 'Porções'], ['bebidas', 'Bebidas']
  ].map(([id, nome]) => ({ id, nome }));

  // 0 = domingo. Minutos desde a meia-noite.
  const horarios = [[1080, 1320], null, null, [1080, 1320], [1080, 1320], [1080, 1380], [1080, 1380]];

  return { burgers, itens: burgers.concat(outros), categorias, horarios, urlPedido: 'https://qualyjet.app.br/alianca_gastronomia/' };
});
