// Conteúdo confirmado no briefing de 25/12/2026. Não acrescentar serviços, cidades,
// prazos ou valores sem confirmação do cliente.
const COMUNS_FIM = [
  { id: 'outro', nome: 'Outro problema' },
  { id: 'nao-sei', nome: 'Não sei identificar' },
]

export const APARELHOS = [
  {
    id: 'lavadora',
    nome: 'Máquina de lavar',
    comArtigo: 'a máquina de lavar',
    problemas: [
      { id: 'nao-liga', nome: 'Não liga' },
      { id: 'nao-centrifuga', nome: 'Não centrifuga' },
      { id: 'nao-enche', nome: 'Não enche de água' },
      { id: 'nao-escoa', nome: 'Não escoa a água' },
      { id: 'vazando', nome: 'Está vazando' },
      { id: 'barulho', nome: 'Está fazendo barulho' },
      ...COMUNS_FIM,
    ],
  },
  {
    id: 'geladeira',
    nome: 'Geladeira',
    comArtigo: 'a geladeira',
    problemas: [
      { id: 'nao-gela', nome: 'Não está gelando' },
      { id: 'nao-liga', nome: 'Não liga' },
      { id: 'congela-demais', nome: 'Está congelando demais' },
      { id: 'vazando-agua', nome: 'Está vazando água' },
      { id: 'barulho', nome: 'Está fazendo barulho' },
      ...COMUNS_FIM,
    ],
  },
  {
    id: 'micro-ondas',
    nome: 'Micro-ondas',
    comArtigo: 'o micro-ondas',
    problemas: [
      { id: 'nao-liga', nome: 'Não liga' },
      { id: 'nao-esquenta', nome: 'Não esquenta' },
      { id: 'prato-nao-gira', nome: 'O prato não gira' },
      { id: 'painel', nome: 'O painel não funciona' },
      { id: 'barulho', nome: 'Está fazendo barulho' },
      ...COMUNS_FIM,
    ],
  },
]

export const MODALIDADES = [
  { id: 'em-casa', nome: 'Atendimento na minha casa', naMensagem: 'Na minha casa', apoio: 'O técnico vai até você.' },
  { id: 'busca-entrega', nome: 'Busca e entrega do aparelho', naMensagem: 'Busca e entrega do aparelho', apoio: 'O aparelho é buscado e devolvido.' },
  { id: 'combinar', nome: 'Quero combinar com o técnico', naMensagem: 'A combinar com o técnico', apoio: 'Vocês decidem juntos na conversa.' },
]

// Região confirmada: só estas duas. Viamão é o atalho; outra cidade a pessoa digita e o técnico confirma.
export const REGIAO = ['Viamão', 'Grande Porto Alegre']
export const CIDADE_ATALHO = 'Viamão'
