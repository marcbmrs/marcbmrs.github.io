// Nomes, ingredientes e preços do cardápio público da Astro Burger, lidos em 13/12/2026.
// estrelas/linhas: desenho simplificado da constelação, em uma grade de 100 x 100.
const CARDAPIO = 'https://menu.brendi.com.br/o-astro-burger';

// WhatsApp público da casa, com código do país
const WHATSAPP = '5551993284838';

const ACOMPANHAMENTOS = [
  { id: 'batata-palito', nome: 'Batata palito', preco: 9.9, detalhe: '120 g, com astro molho' },
  { id: 'batata-rustica', nome: 'Batata rústica', preco: 10.9, detalhe: 'Com astro molho' },
  { id: 'batata-sorriso', nome: 'Batata sorriso', preco: 10.9, detalhe: '9 unidades' },
  { id: 'aneis-de-cebola-premium', nome: 'Anéis de cebola', preco: 16.9, detalhe: '9 unidades, com barbecue' },
  { id: 'dadinhos-de-aipim', nome: 'Dadinhos de aipim', preco: 11.9, detalhe: 'Com astro molho' },
  { id: 'polenta-frita', nome: 'Polenta frita', preco: 9.9, detalhe: '250 g' },
  { id: 'batata-astronomica', nome: 'Batata Astronômica', preco: 38.9, detalhe: '400 g, cream cheddar e bacon' },
  { id: 'piscininha-de-cheddar', nome: 'Piscininha de cheddar', preco: 18.9, detalhe: 'Para molhar o lanche e a batata' },
];

// Formas de pagamento ativas na Brendi (cardápio público, 20/12/2026). O Pix só existe online; o vale só aceita duas bandeiras
const PAGAMENTOS = [
  { id: 'pix', quando: 'online', nome: 'Pix' },
  { id: 'credito-online', quando: 'online', nome: 'Crédito', brendi: 'Cartão de crédito' },
  { id: 'credito', quando: 'receber', nome: 'Crédito', brendi: 'Cartão de crédito' },
  { id: 'debito', quando: 'receber', nome: 'Débito', brendi: 'Cartão de débito' },
  { id: 'dinheiro', quando: 'receber', nome: 'Dinheiro' },
  { id: 'vale', quando: 'receber', nome: 'Vale-refeição', bandeiras: ['Alelo', 'Sodexo'] },
];

// Segunda a sábado, das 19h às 23h30 (cardápio público, 13/12/2026)
const FUNCIONAMENTO = { dias: [1, 2, 3, 4, 5, 6], abre: 19 * 60, fecha: 23 * 60 + 30 };
const ELEMENTOS = [
  { id: 'fogo', nome: 'Fogo', signos: ['aries', 'leao', 'sagitario'], traco: 'M12 4 21 20H3Z' },
  { id: 'terra', nome: 'Terra', signos: ['touro', 'virgem', 'capricornio'], traco: 'M12 20 21 4H3ZM5 13.5h14' },
  { id: 'ar', nome: 'Ar', signos: ['gemeos', 'libra', 'aquario'], traco: 'M12 4 21 20H3ZM5 10.5h14' },
  { id: 'agua', nome: 'Água', signos: ['cancer', 'escorpiao', 'peixes'], traco: 'M12 20 21 4H3Z' },
];

const SIGNOS = [
  { id: 'aries', signo: 'Áries', glifo: '♈', burger: 'Ariano', preco: 38.9, inicio: [3, 21], slug: 'ariano-3',
    ingredientes: 'Costela 160 g, cheddar duplo, bacon, onion rings, molho tártaro, alface americana, astro molho e pão brioche',
    estrelas: [[12, 62], [52, 38], [76, 44], [84, 56]], linhas: [[0, 1], [1, 2], [2, 3]] },
  { id: 'touro', signo: 'Touro', glifo: '♉', burger: 'Taurino', preco: 49.9, inicio: [4, 20], slug: 'taurino-3',
    ingredientes: '2 costelas de 160 g, 4 fatias de cheddar, 4 de bacon, barbecue, alface americana, astro molho e pão brioche',
    estrelas: [[10, 18], [42, 46], [50, 56], [58, 48], [22, 8], [78, 72], [90, 84]], linhas: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6]] },
  { id: 'gemeos', signo: 'Gêmeos', glifo: '♊', burger: 'Geminiano', preco: 43.9, inicio: [5, 21], slug: 'geminiano-3',
    ingredientes: 'Costela 160 g, creme de gorgonzola, bacon crispy, abacaxi caramelizado, rúcula, astro molho e pão brioche',
    estrelas: [[30, 12], [58, 16], [28, 42], [60, 46], [20, 82], [38, 84], [62, 80], [80, 76]], linhas: [[0, 2], [1, 3], [2, 3], [2, 4], [2, 5], [3, 6], [3, 7]] },
  { id: 'cancer', signo: 'Câncer', glifo: '♋', burger: 'Canceriano', preco: 35.9, inicio: [6, 21], slug: 'canceriano-3',
    ingredientes: 'Costela 160 g, 2 fatias de cheddar, 2 de bacon, cebola caramelizada, astro molho e pão australiano',
    estrelas: [[48, 10], [50, 42], [52, 56], [20, 84], [84, 80]], linhas: [[0, 1], [1, 2], [2, 3], [2, 4]] },
  { id: 'leao', signo: 'Leão', glifo: '♌', burger: 'Leonino', preco: 39.9, inicio: [7, 23], slug: 'leonino-3',
    ingredientes: '2 smash de costela, molho 4 queijos, bacon crispy, astro molho e pão brioche',
    estrelas: [[86, 18], [74, 10], [64, 24], [68, 40], [78, 52], [80, 70], [26, 56], [8, 72], [28, 74]], linhas: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [3, 6], [6, 7], [7, 8], [8, 5]] },
  { id: 'virgem', signo: 'Virgem', glifo: '♍', burger: 'Virginiano', preco: 37.9, inicio: [8, 23], slug: 'virginiano-3',
    ingredientes: 'Costela 160 g, 2 fatias de mussarela, cebola crispy, cebola roxa, tomate, alface, astro molho e pão com gergelim',
    estrelas: [[50, 86], [44, 58], [60, 44], [80, 36], [94, 22], [30, 40], [36, 14], [20, 66], [6, 60]], linhas: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5], [5, 6], [5, 2], [1, 7], [7, 8]] },
  { id: 'libra', signo: 'Libra', glifo: '♎', burger: 'Libriano', preco: 44.9, inicio: [9, 23], slug: 'libriano-3',
    ingredientes: '2 smash de costela, cream cheddar, bacon crispy, pimenta agridoce, picles, tomate, rúcula, astro molho e pão brioche',
    estrelas: [[50, 12], [22, 38], [74, 36], [16, 78], [82, 74]], linhas: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4]] },
  { id: 'escorpiao', signo: 'Escorpião', glifo: '♏', burger: 'Escorpiano', preco: 39.9, inicio: [10, 23], slug: 'escorpiano-3',
    ingredientes: 'Costela 160 g, 2 fatias de cheddar, calabresa, pimenta agridoce, alface americana, astro molho e pão brioche',
    estrelas: [[90, 12], [94, 28], [90, 44], [72, 32], [62, 42], [52, 64], [46, 82], [30, 92], [12, 84], [14, 68]], linhas: [[0, 3], [1, 3], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9]] },
  { id: 'sagitario', signo: 'Sagitário', glifo: '♐', burger: 'Sagitariano', preco: 39.9, inicio: [11, 22], slug: 'sagitariano-3',
    ingredientes: 'Costela 160 g, 2 fatias de cheddar, 2 de bacon, cebola caramelizada, 3 onion rings, rúcula, maionese de alho e pão brioche',
    estrelas: [[50, 16], [64, 38], [38, 36], [24, 30], [12, 48], [26, 64], [66, 68], [88, 50]], linhas: [[0, 1], [0, 2], [2, 1], [2, 3], [3, 4], [4, 5], [5, 2], [5, 6], [6, 1], [1, 7], [7, 6]] },
  { id: 'capricornio', signo: 'Capricórnio', glifo: '♑', burger: 'Capricorniano', preco: 30.9, inicio: [12, 22], slug: 'capricorniano-3',
    ingredientes: '2 smash de costela, 2 fatias de cheddar, astro molho e pão brioche',
    estrelas: [[92, 16], [88, 30], [62, 74], [48, 82], [24, 54], [8, 34], [40, 38]], linhas: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 1]] },
  { id: 'aquario', signo: 'Aquário', glifo: '♒', burger: 'Aquariano', preco: 36.9, inicio: [1, 20], slug: 'aquariano-3',
    ingredientes: 'Costela 160 g, 2 fatias de cheddar, 2 de bacon, cebola roxa, mostarda e mel, rúcula, astro molho e pão com gergelim',
    estrelas: [[94, 40], [72, 24], [52, 20], [42, 14], [34, 24], [44, 46], [24, 58], [34, 82], [60, 62]], linhas: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6], [6, 7], [1, 8]] },
  { id: 'peixes', signo: 'Peixes', glifo: '♓', burger: 'Pisciano', preco: 36.9, inicio: [2, 19], slug: 'pisciano-3',
    ingredientes: 'Costela 160 g, muçarela, 2 fatias de bacon, tomate, alface, astro molho e pão brioche',
    estrelas: [[26, 8], [18, 22], [30, 30], [20, 88], [50, 72], [70, 60], [84, 54], [94, 62], [86, 72]], linhas: [[0, 1], [1, 2], [2, 0], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 5]] },
];

if (typeof module !== 'undefined') module.exports = { CARDAPIO, WHATSAPP, ACOMPANHAMENTOS, PAGAMENTOS, SIGNOS, ELEMENTOS, FUNCIONAMENTO };
