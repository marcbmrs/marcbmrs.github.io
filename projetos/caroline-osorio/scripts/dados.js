// Cardápio público da loja, lido em 13/12/2026. Preço ou item muda só aqui.
const LOJA = { nome: 'Caroline Osório Doceria Artesanal', whatsapp: '5551989280213', atelie: '5551981337737', catalogo: 'https://drive.google.com/file/d/1Ug6T5jvu799GTgE6B8jKRH2N-hASO_kD/view', abre: 10, fecha: 20, fuso: 'America/Sao_Paulo' };
if (typeof require !== 'undefined') Object.assign(globalThis, require('./cardapio.js')); // no navegador, cardapio.js já foi carregado
// Destaques: o que aparece na vitrine (andar: prateleira, 0 = de cima; larg: largura em % da vitrine) e as falas do urso.
const DESTAQUES = {
  'mini-torta-duo-brigadeiros-8-fatias': { andar: 0, larg: 19, nome: 'Mini Torta Duo Brigadeiros', nota: 'serve 8 fatias', fala: 'É a mais vendida da casa!' },
  'fatia-de-torta-marta-rocha': { andar: 0, larg: 19, nome: 'Torta Marta Rocha', nota: 'a fatia', jeito: 'camadas', fala: 'Essa tem segredo: são sete camadas. Conta comigo!' },
  'pudim-leite-moca': { andar: 0, larg: 14, nota: 'no pote', fala: 'Cremoso que só ele.' },
  'coxinha-de-brigadeiro-com-morango': { andar: 1, larg: 17, nome: 'Coxinha de Brigadeiro', nota: 'com morango', fala: 'Essa coxinha não é de frango, hein?' },
  'brigadeirao-ferrero-rocher': { andar: 1, larg: 17, nota: 'cerca de 120 g', fala: 'Tem um bombom inteiro escondido aí dentro.' },
  'bombom-de-uva': { andar: 1, larg: 17, nota: 'cerca de 120 g', fala: 'São cinco uvas em cada um.' },
  'brownie-de-chocolate-meio-amargo': { andar: 2, larg: 17, nome: 'Brownie Meio Amargo', nota: 'a unidade', fala: 'Cuidado com o farelo no meu pelo!' },
  'macaron-unidade': { andar: 2, larg: 15, nome: 'Macaron', nota: 'a unidade', fala: 'Esse é levinho, levinho.' },
  'empada-de-frango-com-requeijao': { andar: 2, larg: 17, nota: 'a unidade', fala: 'Para quem quer um salgadinho antes do doce.' },
  'bolo-pizza': { nota: '8 fatias', fala: 'Nasceu das sobras do nivelamento das tortas. Hoje é marca da casa!' },
  'picole-artesanal-marta-rocha': { fala: 'A Marta Rocha virou picolé!' },
};
// Só no cardápio da loja (destaque "Cardápio Loja" do Instagram): servidos no salão, não vão na caixinha.
const SO_NA_LOJA = [
  { id: 'cafe-pra-dois', nome: 'Café pra Dois', grupo: 'Cafés e bebidas', preco: 89, nota: 'para 2 pessoas', soLoja: true, foto: true, texto: 'Pães quentinhos, pães de queijo, folhados, frios, geleia, frutas, brigadeiros, mini bolo de cenoura, café e leite.', fala: 'Esse é pra vir com calma, tchê.' },
  { id: 'croissant-banoffe', nome: 'Croissant Banoffe', grupo: 'Salgados', preco: 48, nota: 'novidade', soLoja: true, foto: true, texto: 'Croissant quentinho com doce de leite, banana caramelizada, chantilly e uma bola de gelato de baunilha.', fala: 'Chega quentinho na mesa.' },
];
const PRODUTOS = [...CARDAPIO.map((p) => ({ nota: '', ...p, ...DESTAQUES[p.id] })), ...SO_NA_LOJA];
// o que cada canto da loja mostra no painel
const CANTOS = { mesa: ['bolo-pizza', 'cafe-pra-dois', 'croissant-banoffe'], freezer: ['picole-artesanal-pudim', 'picole-artesanal-sensacao-de-morango', 'picole-artesanal-marta-rocha'] };
// Jornal do Comércio (GE2), outubro de 2026, e Instagram da loja
const HISTORIA = [
  ['2007', 'A Carol levou cupcakes para os colegas provarem. Começaram a pedir para comprar.', 'mini/cupcake-individual-sabores', 'Um cupcake da casa', 'Os cupcakes', 1],
  ['2015', 'Nasce a fábrica, para dar conta das encomendas de festas.', 'historia-producao', 'A Carol na cozinha de produção, com tortas prontas', 'A fábrica'],
  ['2019', 'Abre a primeira loja, com três mesas.', 'mesa', 'Uma mesinha rosa com duas cadeiras, em miniatura', 'A primeira loja', 1],
  ['2024', 'A loja muda para um espaço com 50 lugares.', 'historia-loja', 'A Carol de braços abertos no balcão da loja nova', 'A loja nova'],
  ['2026', 'Melhor Bolo e Melhor Doce de Viamão, pela Revista Sabores do Sul.', 'historia-premio', 'A Carol com o troféu do Prêmio Revista Sabores do Sul', 'O prêmio'],
];
// números da casa: Jornal do Comércio (19 anos, 50 lugares) e catálogo 2026.2 (mais de 60 tipos de doces por dia)
const NUMEROS = [['19', 'anos de doceria'], ['50', 'lugares na loja'], ['60+', 'tipos de doces por dia'],
];
// vitrine do ateliê no painel de Festas: [título, a partir de, foto do cardápio, aba do catálogo]
const ATELIE = [
  ['Tortas e bolos', 'de 15 a 85 fatias', 'R$ 160', 'torta-marta-rocha-15-fatias', 0],
  ['Docinhos', 'o cento, sabores tradicionais', 'R$ 180', 'caixinha-25-docinhos-especiais-variados', 1],
  ['Doces finos', 'a unidade', 'R$ 3,80', 'macaron-5-unidades', 2],
  ['Kit festinha', 'torta e docinhos para a escola', 'R$ 140', 'cupcake-individual-sabores', 3],
];
const FESTAS = ['Bolos, tortas e docinhos para casamentos, formaturas e aniversários.', 'Eventos fechados no salão, a partir de 30 pessoas.', 'Brunch aos sábados e domingos.'];
// Catálogo de encomendas 2026.2 (PDF público do ateliê, lido em 13/12/2026). Preços em reais.
const CATALOGO = [
  { titulo: 'Tortas e bolos', nota: 'Tamanhos: 15, 24 ou 35 fatias (redonda) e de 55 a 85 fatias (retangular).', itens: [
    ['Tradicionais', 'Duo, Prestígio, doce de leite, ovos moles, coco', 'a partir de 160'],
    ['Especiais', 'Brigadeiro, morango, bombom, frutas, abacaxi com coco', 'a partir de 190'],
    ['Mais que especiais', 'Marta Rocha, Red Velvet, Oreo, Olga, Charge', 'a partir de 230'],
    ['Naked cake', 'Com o teu recheio favorito, 15 fatias', 'a partir de 399'],
    ['Torta Kit Kat', 'Branquinho e negrinho, 15 fatias', 'a partir de 399'],
    ['Torta de sorvete', '10 fatias', '249'],
    ['Bentô cake', 'Cerca de 350 g, com sacola, vela e colher', '79'],
    ['Bolo caseiro com cobertura', 'Chocolate ou cenoura, 24 pedaços', '160'],
  ] },
  { titulo: 'Docinhos', nota: 'Tamanho festa. Mínimo de 25 unidades por sabor.', itens: [
    ['Tradicionais', 'Branquinho, negrinho, cajuzinho, casadinho', '180 o cento'],
    ['Especiais', 'Olho de sogra e outros', '200 o cento'],
    ['Gourmets', 'Paçoca, pistache, churros, Nutella, ninho', '240 o cento'],
    ['Com chocolate belga', 'Ao leite, branco, morango, caramelo', '439 o cento'],
  ] },
  { titulo: 'Doces finos', nota: 'Mínimo de 20 unidades por sabor.', itens: [
    ['Copinho de chocolate', 'Branquinho, negrinho, mousse de limão', '3,80 a unidade'],
    ['Doces finos', 'Box, copinhos, tarteletes e gotas', '4,50 a unidade'],
    ['Mini brownie', '', '4,50 a unidade'],
    ['Mini bombons', 'Cereja, morango, uva, Rafaello, Ferrero', '8,90 a unidade'],
    ['Macarons', 'Cinco sabores', '8 a unidade'],
  ] },
  { titulo: 'Cupcakes e kits', nota: '', itens: [
    ['Babycake', '2 × 2 cm', '3 a unidade'],
    ['Minicupcake', '3,5 × 3,5 cm', '7 a unidade'],
    ['Cupcake grande', '5 × 5 cm', '12 a unidade'],
    ['Kit festinha na escola', 'Torta e docinhos, para 8 pessoas', '140'],
    ['Kit festinha na escola', 'Para 15 pessoas', '260'],
    ['Caixa degustação', '35 doces variados', '159'],
  ] },
];
// Sugestão de encomenda. Tamanhos e preços: tortas tradicionais do catálogo 2026.2 (cobertura de nata ou glacê).
// As quantidades por pessoa são regra prática de festa, não são do catálogo: a loja confirma.
const SUGESTAO = {
  tortas: [[15, 160, 'Torta redonda P'], [24, 200, 'Torta redonda M'], [35, 280, 'Torta redonda G'], [55, 390, 'Bolo retangular'], [65, 480, 'Bolo retangular'], [75, 520, 'Bolo retangular'], [85, 680, 'Bolo retangular']],
  tipos: [['aniversario', 'Aniversário'], ['casamento', 'Casamento ou formatura'], ['escola', 'Festinha na escola'], ['empresa', 'Café ou evento da empresa']],
  docinhosPorPessoa: 4, finosPorPessoa: 2, cento: 180, fino: 4.5,
};
const ENTREGA = 'Entrega de carro em toda a região metropolitana de Porto Alegre, com taxa pela distância. Também dá para retirar na loja.';
// de baixo para cima, como na descrição e na foto da casa
const CAMADAS = [
  ['camada-1-pao-de-lo', 'Pão de ló'], ['camada-2-nata-pessego', 'Nata e pêssego'], ['camada-3-ovos-moles', 'Ovos moles'],
  ['camada-4-massa-chocolate', 'Massa de chocolate'], ['camada-5-nozes', 'Nozes'], ['camada-6-suspiro', 'Suspiro'], ['camada-7-fios-de-ovos', 'Fios de ovos'],
];
if (typeof module !== 'undefined') module.exports = { NUMEROS, ATELIE, SUGESTAO, LOJA, PRODUTOS, CAMADAS, HISTORIA, FESTAS, CATALOGO, ENTREGA, DESTAQUES, CANTOS, GRUPOS };
