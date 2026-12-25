// Dados editáveis da apresentação. Trocar aqui, sem mexer na interface.
// Nada neste arquivo foi confirmado pelo João ainda: ver README, "O que pedir ao João".
//
// Três tipos de dado convivem aqui e NÃO se misturam:
//   1. simulacao  → exemplo fictício da calculadora (ilustrativa: true). Não é tabela da empresa.
//   2. plano      → percentuais lidos no Manual de Negócios oficial. Incidem sobre pontos, não sobre reais.
//   3. condicoes, kits, pontuacao, contatos → dados comerciais do João. Só aparecem com confirmado: true.
export const CONFIG = {
  // Enquanto for prévia: contatos externos desativados, faixa de aviso e noindex.
  previa: true,

  representante: {
    nome: 'João',
    papel: 'Revendedor independente',
    // Caminho da foto autorizada (ex.: 'assets/images/joao-640w.webp'). Sem foto, aparece o monograma.
    foto: null,
    fotoAlt: '',
    boasVindas:
      'Meu objetivo é te ajudar a conhecer os produtos, entender como funciona o negócio e dar os primeiros passos na revenda. Ao entrar para a minha equipe, você poderá contar com o meu suporte.',
  },

  marca: {
    nome: 'Ozonteck',
    avisoIndependente:
      'Apresentação independente do João. Não é o site oficial da Ozonteck.',
  },

  contatos: {
    // WhatsApp no formato E.164, só dígitos (ex.: '5551999999999'). null mantém o botão desativado.
    whatsapp: null,
    // Link oficial de cadastro vinculado ao João (https). null mantém o botão desativado.
    linkCadastro: null,
  },

  // ---------- 1. CALCULADORA (exemplo fictício) ----------
  // ilustrativa: true mantém o selo "Exemplo fictício" e o aviso permanente ao lado dos resultados.
  // Só mude para false depois de trocar custo e preço pela tabela oficial confirmada pelo João
  // (e preencha tabelaConferidaEm). Mesmo assim o aviso de "não há garantia de ganhos" continua.
  simulacao: {
    ilustrativa: true,
    tabelaConferidaEm: null, // ex.: '2027-01-10', só com ilustrativa: false
    custoUnitario: 30, // reais por perfume (fictício)
    precoRevenda: 60, // reais por perfume (fictício)
    despesas: 0, // despesas adicionais do mês (frete, embalagem, deslocamento...)
    quantidadeInicial: 10,
    quantidadeMaxima: 100,
    atalhos: [10, 30, 50, 100],
    aviso:
      'Simulação ilustrativa com valores fictícios. Os resultados dependem das vendas realizadas, dos custos e das condições comerciais vigentes. Não há garantia de ganhos.',
    notaValores: 'Os valores do exemplo não representam a tabela oficial da Ozonteck.',
  },

  // ---------- 2. PLANO (Manual de Negócios oficial) ----------
  // Percentuais do Manual de Negócios publicado no portal da empresa, lidos em 25/12/2026 (§§ 7, 9.1 a 9.3 e 9.6).
  // Incidem sobre os PONTOS dos produtos. Não há fator de conversão de pontos em reais neste arquivo:
  // a interface nunca transforma estes percentuais em dinheiro nem soma os níveis.
  plano: {
    fonte: 'Manual de Negócios Ozonteck',
    lidoEm: '2026-12-25',
    confirmadoPeloJoao: false, // true depois de o João confirmar que as regras continuam valendo
    base: 'pontos',
    // Primeira compra de quem entra na equipe: percentual por nível (1º ao 5º).
    primeiraCompra: [20, 5, 5, 5, 5],
    // Recompras da equipe: percentual por nível (1º ao 9º) e qualificação exigida, quando há.
    recompra: [
      { percentual: 12, requisito: null },
      { percentual: 8, requisito: null },
      { percentual: 8, requisito: null },
      { percentual: 4, requisito: null },
      { percentual: 4, requisito: null },
      { percentual: 4, requisito: null },
      { percentual: 6, requisito: 'Ozon Silver' },
      { percentual: 6, requisito: 'Ozon Gold' },
      { percentual: 8, requisito: 'Ozon Platinum' },
    ],
  },

  // ---------- 3. DADOS COMERCIAIS DO JOÃO (a confirmar) ----------
  // Kits de entrada vigentes. Vazio = a interface manda consultar o João.
  // ex.: { nome: 'Kit inicial', valor: 0, pontos: 0, itens: ['...'], confirmado: true }
  kits: [],
  // Pontuação por produto (tabela do escritório virtual). Vazio = não aparece.
  // ex.: { produto: 'Perfume 100 ml', custo: 0, preco: 0, pontos: 0, confirmado: true }
  pontuacao: [],

  // Investimento inicial e compromissos recorrentes.
  // Referências ainda não validadas (não vão para a tela): vídeo recebido cita primeira compra a partir de
  // R$ 249,90; João estimou cerca de R$ 300; o manual cita ativação mensal mínima de R$ 89,90 em produtos.
  // valor: número em reais ou null. confirmado: true só depois de o João confirmar a regra vigente.
  condicoesConferidasEm: null, // ex.: '2027-01-10'
  condicoes: [
    {
      id: 'cadastro',
      rotulo: 'Cadastro',
      valor: null,
      texto: 'Gratuito, segundo a apresentação recebida',
      detalhe: 'O cadastro em si não tem taxa, mas ele não é o único passo: veja a primeira compra.',
      confirmado: false,
    },
    {
      id: 'primeira-compra',
      rotulo: 'Primeira compra de produtos',
      valor: null,
      texto: 'Valor mínimo a confirmar',
      detalhe: 'É o seu kit inicial: você paga por produtos que recebe, não por uma taxa de serviço. O valor mínimo depende dos kits disponíveis.',
      confirmado: false,
    },
    {
      id: 'ativacao',
      rotulo: 'Compra mensal para se manter ativo',
      valor: null,
      texto: 'Valor e regra a confirmar',
      detalhe: 'O plano prevê uma compra mínima de produtos por mês. Sem ela, descontos e algumas bonificações do mês não valem.',
      confirmado: false,
    },
    {
      id: 'escolha',
      rotulo: 'Escolha dos produtos',
      valor: null,
      texto: 'Livre, segundo a apresentação recebida',
      detalhe: 'Você monta a primeira compra com os itens que quiser usar ou revender.',
      confirmado: false,
    },
  ],

  avisos: {
    previa: 'Prévia de conceito desenvolvida pela Marcos Dev.',
    ilustrativo: 'Apresentação independente. Imagens e condições comerciais ilustrativas.',
    resultados:
      'Resultados dependem de vendas, atividade, condições do plano e trabalho individual. Não há garantia de ganhos.',
    caixa:
      'A caixa e os produtos são uma representação conceitual. O kit oficial pode vir em outra embalagem e com outros itens.',
  },
}
