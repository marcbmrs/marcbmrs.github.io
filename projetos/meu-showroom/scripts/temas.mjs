// Seis lojas fictícias para mostrar a mesma vitrine com identidades diferentes.
// Cada uma corresponde a um tema base do processo de criação (briefing, decisão 9).
export const temas = {
  luxuosa: {
    rotulo: 'Luxuosa',
    loja: 'Maison Íris',
    simbolo: 'Mi',
    corTema: '#121110',
    sobretitulo: 'Armações selecionadas',
    titulo: ['Encontre o par que combina com ', 'você.'],
    texto: 'Explore os modelos com calma, guarde os favoritos e chame a loja já sabendo qual armação chamou sua atenção.',
    selo: 'escolha\ncom calma',
    heroProduto: 'EX-001',
  },
  acolhedora: {
    rotulo: 'Acolhedora',
    loja: 'Ótica Bem-Te-Vi',
    simbolo: 'bt',
    corTema: '#B4472A',
    sobretitulo: 'A ótica do bairro',
    titulo: ['Óculos para o dia a dia, ', 'sem pressa.'],
    texto: 'Veja as armações daqui de casa, separe as que gostou e mande para a gente pelo WhatsApp.',
    selo: 'feito\npra você',
    heroProduto: 'EX-008',
  },
  moderna: {
    rotulo: 'Moderna',
    loja: 'Visto',
    simbolo: 'V',
    corTema: '#4B2BD6',
    sobretitulo: 'Ótica · armações e solares',
    titulo: ['Seu próximo óculos está a ', 'um toque.'],
    texto: 'Filtre, compare e salve. Quando decidir, a mensagem para a loja já sai pronta com o modelo escolhido.',
    selo: 'novo\nolhar',
    heroProduto: 'EX-005',
  },
  classica: {
    rotulo: 'Clássica',
    loja: 'Óptica Monteverde',
    simbolo: 'M',
    corTema: '#1F3D2B',
    sobretitulo: 'Tradição em armações',
    titulo: ['O olhar de sempre, com cuidado ', 'de família.'],
    texto: 'Atendimento de quem conhece você pelo nome. Veja as armações, guarde as que gostou e fale com a gente.',
    selo: 'tradição\nde família',
    heroProduto: 'EX-003',
  },
  vibrante: {
    rotulo: 'Vibrante',
    loja: 'Ótica Carmim',
    simbolo: 'C',
    corTema: '#C8102E',
    sobretitulo: 'Armações com atitude',
    titulo: ['Óculos que ', 'chamam atenção.'],
    texto: 'Modelos com personalidade. Escolha, guarde os favoritos e chame a loja já com o modelo certo.',
    selo: 'olha\nisso!',
    heroProduto: 'EX-001',
  },
  fresca: {
    rotulo: 'Fresca',
    loja: 'Ótica Maré',
    simbolo: 'm',
    corTema: '#0D7F7A',
    sobretitulo: 'Ótica · grau e sol',
    titulo: ['Enxergar bem é ', 'leve assim.'],
    texto: 'Navegue pelas armações, separe as preferidas e fale com a gente pelo WhatsApp com o modelo já escolhido.',
    selo: 'dia de\nsol',
    heroProduto: 'EX-004',
  },
};

export const temaPadrao = 'luxuosa';

export function resolverTema(valor) {
  return Object.hasOwn(temas, valor) ? valor : temaPadrao;
}
