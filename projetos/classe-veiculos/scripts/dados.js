// Dados editáveis do conceito. O estoque fica em estoque.js.
const LOJA = {
  nome: 'Classe Veículos',
  desde: 2001,
  whatsapp: '', // vazio no conceito: a mensagem abre sem destinatário. No site oficial: 55 + DDD + número, só dígitos
  endereco: 'Av. Senador Salgado Filho, 1130, Viamão, RS',
  mapa: 'https://www.google.com/maps/search/?api=1&query=Classe+Ve%C3%ADculos+Av.+Senador+Salgado+Filho+1130+Viam%C3%A3o',
  instagram: 'classeveiculos_',
  fuso: 'America/Sao_Paulo',
  // domingo a sábado: [abre, fecha] ou null
  semana: [null, [8.5, 18 + 20 / 60], [8.5, 18 + 20 / 60], [8.5, 18 + 20 / 60], [8.5, 18 + 20 / 60], [8.5, 18 + 20 / 60], [8.5, 14]],
  google: { nota: '4,7', avaliacoes: 308 },
  lidoEm: '19/12/2026',
};

// Os três do meio na abertura. Escolha de exemplo da Marcos Dev, não é promoção da loja.
const OFERTAS = ['2170', '2153', '2177'];

const PORTOES = [
  { id: 'hatch', nome: 'Hatch', lado: 1 },
  { id: 'sedan', nome: 'Sedan', lado: 1 },
  { id: 'suv', nome: 'SUV', lado: 1 },
  { id: 'picape', nome: 'Picape', lado: -1 },
  { id: 'hibrido', nome: 'Híbrido', lado: -1 },
  { id: 'ate90', nome: 'Até 90 mil', lado: -1 },
];

// Medidas das duas imagens do salão, em px da própria imagem.
// hor: linha do horizonte. k: px por metro para cada px abaixo do horizonte.
// vao: cantos do portão (perto em cima, longe em cima, longe embaixo, perto embaixo). placa: topo do letreiro.
const CENAS = {
  celular: {
    w: 941, h: 1672, hor: 754, k: 0.38, centro: 470, ancora: 0.6,
    frente: [1060, 1280], fundo: 0.38, abre: 262, placar: [470, 655, 250],
    vaos: {
      hatch: { vao: [[20, 556], [118, 600], [118, 908], [20, 942]], placa: 440 },
      sedan: { vao: [[157, 624], [210, 648], [210, 866], [157, 891]], placa: 540 },
      suv: { vao: [[233, 667], [284, 687], [284, 833], [233, 857]], placa: 598 },
      ate90: { vao: [[714, 667], [664, 687], [664, 833], [714, 857]], placa: 598 },
      hibrido: { vao: [[790, 624], [736, 648], [736, 866], [790, 891]], placa: 540 },
      picape: { vao: [[923, 556], [826, 600], [826, 908], [923, 942]], placa: 440 },
    },
  },
  computador: {
    w: 1672, h: 941, hor: 454, k: 0.46, centro: 836, ancora: 0.75,
    frente: [600, 775], fundo: 0.5, abre: 400, placar: [836, 392, 230],
    vaos: {
      hatch: { vao: [[49, 314], [241, 353], [241, 588], [49, 630]], placa: 214 },
      sedan: { vao: [[305, 369], [404, 387], [404, 553], [305, 577]], placa: 302 },
      suv: { vao: [[446, 406], [516, 418], [516, 529], [446, 544]], placa: 352 },
      ate90: { vao: [[1228, 406], [1159, 418], [1159, 529], [1228, 544]], placa: 352 },
      hibrido: { vao: [[1368, 369], [1271, 387], [1271, 553], [1368, 577]], placa: 302 },
      picape: { vao: [[1625, 314], [1433, 353], [1433, 588], [1625, 630]], placa: 214 },
    },
  },
};

if (typeof module !== 'undefined') module.exports = { LOJA, OFERTAS, PORTOES, CENAS };
