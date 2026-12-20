// O que dá para escolher em cada lanche. Fonte: cardápio público da Brendi, lido em 20/12/2026.
// "nome" aparece no site; "brendi" é o nome exato do cardápio deles e vai na mensagem do WhatsApp.
const MONTAGEM = {
  carnes: [
    { id: 'costela', nome: 'Costela', preco: 0 },
    { id: 'frango', nome: 'Frango empanado', preco: 0 },
    { id: 'vegetariano', nome: 'Vegetariano', brendi: 'Vegetariano (Fazenda Futuro)', preco: 3 },
  ],
  pontos: [
    { id: 'mal', nome: 'Mal passado' },
    { id: 'ao', nome: 'Ao ponto' },
    { id: 'bem', nome: 'Bem passado' },
  ],
  // a troca depende do queijo que o lanche já tem
  trocas: {
    cheddar: [
      { id: 'mussarela', nome: 'Mussarela', brendi: 'Trocar Cheddar por Mussarela', preco: 0 },
      { id: 'gorgonzola', nome: 'Gorgonzola', brendi: 'Trocar Cheddar por creme de Gorgonzola', preco: 5 },
    ],
    mussarela: [
      { id: 'cheddar', nome: 'Cheddar', brendi: 'Trocar Mussarela por cheddar', preco: 0 },
      { id: 'gorgonzola', nome: 'Gorgonzola', brendi: 'Trocar Mussarela por creme de Gorgonzola', preco: 5 },
    ],
    gorgonzola: [
      { id: 'mussarela', nome: 'Mussarela', brendi: 'Trocar queijo por mussarela', preco: 0 },
      { id: 'cheddar', nome: 'Cheddar', brendi: 'Trocar queijo por cheddar', preco: 0 },
    ],
    'molho 4 queijos': [
      { id: 'cheddar', nome: 'Cheddar', brendi: 'Trocar por cheddar', preco: 0 },
      { id: 'mussarela', nome: 'Mussarela', brendi: 'Trocar por mussarela', preco: 0 },
      { id: 'gorgonzola', nome: 'Gorgonzola', brendi: 'Trocar por gorgonzola', preco: 6.5 },
    ],
  },
  queijoDe: { gemeos: 'gorgonzola', leao: 'molho 4 queijos', virgem: 'mussarela', peixes: 'mussarela' }, // os outros são cheddar
  maxExtras: 10,
  extras: [
    { grupo: 'fogo', nome: 'Carnes', itens: [
      { id: 'bacon', nome: 'Bacon', preco: 4.5 },
      { id: 'calabresa', nome: 'Calabresa', preco: 4.5 },
      { id: 'costela', nome: 'Costela 160 g', brendi: 'Steak de costela 160g Extra', preco: 10 },
      { id: 'smash', nome: 'Smash de costela 80 g', brendi: 'Smash de costela 80g Extra', preco: 7 },
      { id: 'frango', nome: 'Frango empanado', brendi: 'Frango empanado Extra', preco: 9 },
      { id: 'vegetariano', nome: 'Vegetariano 150 g', brendi: 'Steak vegetariano 150g Extra', preco: 10 },
    ] },
    { grupo: 'terra', nome: 'Saladas', itens: [
      { id: 'alface', nome: 'Alface americana', preco: 1.5 },
      { id: 'rucula', nome: 'Rúcula', preco: 1.5 },
      { id: 'tomate', nome: 'Tomate', preco: 3 },
      { id: 'cebola-roxa', nome: 'Cebola roxa', preco: 1.5 },
      { id: 'picles', nome: 'Picles', preco: 1.5 },
      { id: 'cebola-caramelizada', nome: 'Cebola caramelizada', preco: 5 },
      { id: 'abacaxi', nome: 'Abacaxi caramelizado', preco: 6 },
      { id: 'onion-rings', nome: 'Onion rings, 3 unidades', brendi: 'Onion Rings (dentro do hambúrguer)', preco: 4 },
      { id: 'cebola-crispy', nome: 'Cebola crispy', brendi: 'Cebola Crispy', preco: 4 },
    ] },
    { grupo: 'ar', nome: 'Queijos', itens: [
      { id: 'cheddar', nome: 'Cheddar, 2 fatias', brendi: 'Cheddar - 2 fatias', preco: 3.5 },
      { id: 'mussarela', nome: 'Mussarela, 2 fatias', brendi: 'Mussarela 2 fatias', preco: 3 },
      { id: 'gorgonzola', nome: 'Creme de gorgonzola', brendi: 'Creme de Gorgonzola', preco: 7 },
      { id: 'cream-cheddar', nome: 'Cream cheddar', brendi: 'Cream Cheddar', preco: 6 },
    ] },
    { grupo: 'agua', nome: 'Molhos', itens: [
      { id: 'quatro-queijos', nome: '4 queijos', brendi: 'Molho especial 4 queijos', preco: 7 },
      { id: 'barbecue', nome: 'Barbecue', brendi: 'Molho barbecue extra dentro do burger', preco: 3.5 },
      { id: 'tartaro', nome: 'Tártaro', brendi: 'Molho Tártaro extra dentro do burger', preco: 4 },
      { id: 'pimenta', nome: 'Pimenta agridoce', brendi: 'Molho de pimenta agridoce extra dentro do burger', preco: 4 },
      { id: 'mostarda-mel', nome: 'Mostarda e mel', brendi: 'Molho mostarda e mel extra dentro do burger', preco: 4 },
      { id: 'maionese', nome: 'Maionese de alho', brendi: 'Maionese de alho extra dentro do burger', preco: 3 },
    ] },
  ],
  // a porção pedida junto do lanche custa menos que a avulsa. Batata sorriso está em falta na Brendi
  porcoes: [
    { id: 'batata-palito', nome: 'Batata palito', brendi: 'Batata Palito', preco: 8.9 },
    { id: 'batata-rustica', nome: 'Batata rústica', preco: 8.9 },
    { id: 'dadinhos-de-aipim', nome: 'Dadinhos de aipim', brendi: 'Dadinhos de Aipim', preco: 9.9 },
    { id: 'polenta-frita', nome: 'Polenta frita', brendi: 'Polenta Frita', preco: 9.9 },
    { id: 'aneis-de-cebola-premium', nome: 'Anéis de cebola', brendi: 'Onion Rings (Porção 9 unidades)', preco: 14.9 },
    { id: 'batata-astronomica', nome: 'Batata Astronômica', preco: 37.9 },
  ],
};

if (typeof module !== 'undefined') module.exports = { MONTAGEM };
