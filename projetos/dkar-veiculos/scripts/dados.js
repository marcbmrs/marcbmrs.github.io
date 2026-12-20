// Dados editáveis do conceito. O estoque fica em estoque.js.
const LOJA = {
  whatsapp: '', // vazio no conceito: a mensagem abre sem destinatário. No site oficial: 55 + DDD + número, só dígitos
  fuso: 'America/Sao_Paulo',
  // domingo a sábado: [abre, fecha] ou null
  ultimoDia: '2026-12-22', // depois disso a loja avisou férias coletivas, sem data de volta. Com a volta confirmada, trocar por ''
  semana: [null, [9, 18], [9, 18], [9, 18], [9, 18], [9, 18], [9, 16]],
};
const FAIXAS = [
  { id: 'ate50', nome: 'Até 50 mil', de: 0, ate: 50000 },
  { id: 'ate90', nome: '50 a 90 mil', de: 50000, ate: 90000 },
  { id: 'mais90', nome: 'Acima de 90 mil', de: 90000, ate: Infinity },
];
// Ordem de quem abre o mirante. Escolha da Marcos Dev, não é promoção da loja.
const ABERTURA = ['5928433', '5909522', '5658260', '5903602', '5915884', '5681006'];
// Do cartaz "Operação Zera Estoque" (Instagram da loja, 11/12/2026). Cada brinde varia conforme a negociação: nunca prometer.
// largo e alto: onde o brinde está em cada imagem, em % [x, y]. Sem posição, aparece só como botão.
const CAMPANHA = { ate: '2026-12-22' };
const BRINDES = [
  { id: 'ps5', nome: 'PlayStation 5', largo: [39.7, 50.8], alto: [36.9, 60.2] },
  { id: 'iphone', nome: 'iPhone 17 Pro Max', largo: [48.4, 53.7], alto: [47.1, 62.4] },
  { id: 'tv', nome: 'TV de 75 polegadas', largo: [84, 62.5], alto: [87.4, 67.7] },
  { id: 'geladeira', nome: 'Geladeira', largo: [15.5, 62], alto: [12.2, 69] },
  { id: 'micro', nome: 'Micro-ondas', largo: [57.6, 54.2], alto: [60, 62.4] },
  { id: 'ar', nome: 'Ar-condicionado', largo: [49.3, 78], alto: [49.3, 80.1] },
  { id: 'ipva', nome: 'IPVA 2027 grátis' },
  { id: 'entrada', nome: 'Desconto na entrada' },
];
if (typeof module !== 'undefined') module.exports = { LOJA, FAIXAS, ABERTURA, CAMPANHA, BRINDES };
