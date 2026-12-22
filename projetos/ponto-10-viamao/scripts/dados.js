// Dados públicos das duas lojas, lidos no Instagram e no Google em 18/12/2026. Conferir antes de publicar.
// Horário normal: o Google mostrava as duas abertas até 19h. Os especiais de dezembro vêm do post fixado de @pontodezviamao.
const dezembro = {
  '2026-12-20': [9, 18], '2026-12-21': [9, 20], '2026-12-22': [9, 20], '2026-12-23': [9, 20], '2026-12-24': [9, 18],
  '2026-12-14': [9, 20], '2026-12-15': [9, 20], '2026-12-16': [9, 20], '2026-12-17': [9, 20], '2026-12-18': [9, 20], '2026-12-19': [9, 20],
  '2026-12-13': [9, 18],
};
const semana = [null, [9, 19], [9, 19], [9, 19], [9, 19], [9, 19], [9, 19]]; // domingo a sábado (domingo fechado: a confirmar)

const LOJAS = [
  {
    id: 'santa-isabel', nome: 'Santa Isabel', instagram: 'pontodezviamao',
    endereco: 'Av. Liberdade, 1577, Santa Isabel, Viamão', mapa: 'https://www.google.com/maps/search/?api=1&query=Ponto+10+Santa+Isabel+Av.+Liberdade+1577+Viam%C3%A3o',
    whatsapp: '5551993899407', telefone: '(51) 3045-2030',
    google: { nota: 4.5, avaliacoes: 262 },
    semana, especiais: dezembro,
  },
  {
    id: 'centro', nome: 'Centro', instagram: 'pontodezviamaocentro',
    endereco: 'Av. Bento Gonçalves, 1061, Tarumã, Viamão', mapa: 'https://www.google.com/maps/search/?api=1&query=Loja+Ponto+10+Viam%C3%A3o+Centro+Av.+Bento+Gon%C3%A7alves+1061',
    whatsapp: '5551993851980', telefone: '(51) 99385-1980',
    google: null,
    semana, especiais: dezembro,
  },
];

// "Natal Premiado": a cada R$ 100 em compras, um cupom; sorteio em 28/12 (post de 27/11/2026)
const PROMO = { nome: 'Natal Premiado', passo: 100, inicio: '2026-11-27', fim: '2026-12-27', sorteio: '28/12' };
const FUSO = 'America/Sao_Paulo';

const PARA = [
  { id: 'mulher', nome: 'Mulher' },
  { id: 'homem', nome: 'Homem' },
  { id: 'crianca', nome: 'Criança' },
];
const SLOTS = [
  { id: 'cima', nome: 'Parte de cima' },
  { id: 'baixo', nome: 'Parte de baixo' },
  { id: 'inteira', nome: 'Peça inteira' },
  { id: 'pes', nome: 'Calçado' },
];
// o look que aparece quando a cortina abre
const LOOK_INICIAL = { mulher: { cima: 'blusa-suede-corrente', baixo: 'calca-colegial' }, homem: { cima: 'regata-masculina', baixo: 'bermuda-tactel' }, crianca: { inteira: 'conjunto-menino-tubarao' } };

if (typeof module !== 'undefined') module.exports = { LOJAS, PROMO, FUSO, PARA, SLOTS, LOOK_INICIAL };
