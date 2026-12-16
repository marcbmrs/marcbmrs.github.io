// Dados da Fênix lidos em 15/12/2026. `ficticio: true` = valor de mercado inventado para o conceito.
const LOJA = {
  nome: 'Fênix Padaria e Confeitaria', endereco: 'Av. Plácido Mottin, 950, Cecília, Viamão', fuso: 'America/Sao_Paulo',
  horarios: [[8, 20], [7.5, 20.5], [7.5, 20.5], [7.5, 20.5], [7.5, 20.5], [7.5, 20.5], [7.5, 20.5]], // domingo a sábado
  mapa: 'https://www.google.com/maps/search/?api=1&query=F%C3%AAnix+Padaria+e+Confeitaria+Viam%C3%A3o', instagram: 'https://www.instagram.com/fenixpadariaviamao/',
};
// programação publicada no destaque "Padaria" do Instagram (índice = dia da semana)
const SEMANA = [
  { dia: 'Domingo', curto: 'Dom', nome: 'Buffet de Vó', texto: 'Mais de 30 variedades de doces e salgados na mesa, das 9h30 às 18h30.', foto: 'buffet', acao: 'buffet', botao: 'Ver a mesa' },
  { dia: 'Segunda', curto: 'Seg', nome: 'Dia do Pão', texto: 'Começa a semana com o cesto cheio e o pão ainda quente.', foto: 'dia-pao', item: 'cacetinho' },
  { dia: 'Terça', curto: 'Ter', nome: 'Cuca alemã', texto: 'Massa fofa e farofa dourada, do jeito que o gaúcho conhece.', foto: 'dia-cuca', item: 'cuca' },
  { dia: 'Quarta', curto: 'Qua', nome: 'Baguete', texto: 'Tu escolhe o recheio e ele é montado na hora, a partir das 12h.', foto: 'baguete', acao: 'baguete', botao: 'Montar o meu' },
  { dia: 'Quinta', curto: 'Qui', nome: 'Pastel', texto: 'Frito na hora, para comer fazendo barulho.', foto: 'dia-pastel', item: 'pastel' },
  { dia: 'Sexta', curto: 'Sex', nome: 'Pizza', texto: 'Em fatia ou inteira, assada em 10 minutos.', foto: 'dia-pizza', item: 'pizza-fatia' },
  { dia: 'Sábado', curto: 'Sáb', nome: 'Buffet de Vó', texto: 'Mais de 30 variedades de doces e salgados na mesa, das 9h30 às 18h30.', foto: 'buffet', acao: 'buffet', botao: 'Ver a mesa' },
];
const PRODUTOS = [
  // salgados de festa: vendidos de 25 em 25; preço do cento
  { id: 'coxinha', nome: 'Coxinha', grupo: 'festa', preco: 59.9, ficticio: true },
  { id: 'bolinha-de-queijo', nome: 'Bolinha de queijo', grupo: 'festa', preco: 59.9, ficticio: true },
  { id: 'risoles', nome: 'Risoles', grupo: 'festa', preco: 59.9, ficticio: true },
  { id: 'croquete', nome: 'Croquete', grupo: 'festa', preco: 59.9, ficticio: true },
  { id: 'enroladinho', nome: 'Enroladinho', grupo: 'festa', preco: 59.9, ficticio: true },
  { id: 'folhado', nome: 'Folhado', grupo: 'festa', preco: 74.9, ficticio: true },
  { id: 'cacetinho', nome: 'Pão cacetinho', nota: 'o quilo', grupo: 'balcao', preco: 15.9, ficticio: true },
  { id: 'cuca', nome: 'Cuca alemã', nota: 'a unidade', grupo: 'balcao', preco: 22.9, ficticio: true },
  { id: 'pastel', nome: 'Pastel frito na hora', grupo: 'balcao', preco: 9.9, ficticio: true },
  { id: 'pizza-fatia', nome: 'Pizza', nota: 'a fatia', grupo: 'balcao', preco: 12, ficticio: true },
  { id: 'mini-pizza', nome: 'Pizza brotinho', grupo: 'balcao', preco: 8.9, ficticio: true },
  { id: 'torta-chocolate', nome: 'Torta de chocolate', nota: '20 fatias', grupo: 'balcao', preco: 119.9, ficticio: true },
  { id: 'torta-bolacha', nome: 'Torta de bolacha', nota: 'a fatia', grupo: 'balcao', preco: 12.9, ficticio: true },
  { id: 'pave', nome: 'Pavê', nota: 'a taça', grupo: 'balcao', preco: 11.9, ficticio: true },
  { id: 'torta-fria', nome: 'Torta fria de frango', nota: 'média', grupo: 'balcao', preco: 69.9, ficticio: true },
];
// ingredientes do cartaz "Festival do Baguete" da padaria
const BAGUETE = { preco: 24.9, meio: 13.9, ficticio: true, recheios: [
  { id: 'alface', nome: 'Alface' }, { id: 'tomate', nome: 'Tomate' }, { id: 'cebola', nome: 'Cebola roxa' }, { id: 'queijo', nome: 'Queijo' }, { id: 'presunto', nome: 'Presunto' }, { id: 'salamito', nome: 'Salamito' }, { id: 'frango', nome: 'Frango' }, { id: 'maionese', nome: 'Maionese' }, { id: 'ketchup', nome: 'Ketchup' }, { id: 'mostarda', nome: 'Mostarda' } ] };
const BUFFET = { preco: 34.99, abre: 9.5, fecha: 18.5, semReserva: 4 }; // publicado em 14/11/2026; até 7 anos paga meia
// kit publicado em 12/2026: torta de 20 fatias, 150 fritos e 25 assados, até 20 pessoas
const FESTA = { kit: { preco: 199.99, pessoas: 20, fritos: 150, assados: 25 }, meia: { preco: 109.9, pessoas: 10, fritos: 75, assados: 15 }, min: 10, max: 100, passo: 10 };
const HISTORIA = [
  ['2022', 'No susto', 'Elenice Duarte e o marido venderam o carro e assumiram uma padaria conhecida do bairro, com as contas no vermelho.', 'fachada'],
  ['O recomeço', 'Na fritadeira', 'Com mais de 30 anos de panificação, ele foi para a cozinha. Os salgados entraram no cardápio e a clientela gostou.', 'panela'],
  ['A ideia', 'A mesa da vó', 'Elenice pensou: e se a gente colocasse tudo da padaria em cima da mesa? Nasceu o Buffet de Vó.', 'mesa'],
  ['Novembro de 2026', 'Dois metros de bolo', 'A Fênix saiu de Viamão e levou um bolo de 2 metros para a ExpoFavela, em Porto Alegre.', 'bolo'],
  ['Hoje', 'Não para de voar', 'São mais de 30 mil salgados nos fins de semana, fritos na hora, na esquina da Plácido Mottin.', 'fenix'],
];
if (typeof module !== 'undefined') module.exports = { LOJA, SEMANA, PRODUTOS, BAGUETE, BUFFET, FESTA, HISTORIA };
