// Conteúdo editável: categorias, seletor de fragrâncias, rede, jornada e apoio.
// Os produtos são ilustrativos. Nenhum nome, fórmula ou frasco oficial é reproduzido.

export const CATEGORIAS = [
  {
    id: 'perfumaria',
    nome: 'Perfumaria',
    destaque: true,
    cor: '#e6c98f',
    modelo: 'perfume',
    produto: 'Perfume de assinatura',
    descricao:
      'O carro-chefe do João. A apresentação da marca cita frascos de bolso de 17 ml e frascos de 100 ml. As fragrâncias disponíveis você confirma com ele.',
  },
  {
    id: 'cosmeticos',
    nome: 'Cosméticos',
    cor: '#f1b9c6',
    modelo: 'cosmetico',
    produto: 'Cuidado facial',
    descricao:
      'Itens para a rotina do rosto, como sérum e esfoliante. Modo de uso e composição, sempre pelo rótulo oficial de cada produto.',
  },
  {
    id: 'capilares',
    nome: 'Cuidados capilares',
    cor: '#58e0cf',
    modelo: 'capilar',
    produto: 'Rotina capilar',
    descricao:
      'Uma linha pensada para diferentes tipos de cabelo. O João te ajuda a entender qual item combina com a tua rotina.',
  },
  {
    id: 'pessoais',
    nome: 'Cuidados pessoais',
    cor: '#cfdbe4',
    modelo: 'pessoal',
    produto: 'Cuidado diário',
    descricao:
      'Higiene e cuidado do dia a dia: sabonete líquido, creme dental e desodorante estão entre os itens citados na apresentação.',
  },
  {
    id: 'bem-estar',
    nome: 'Bem-estar',
    cor: '#a6e67a',
    modelo: 'bemestar',
    produto: 'Autocuidado corporal',
    descricao:
      'Hidratantes e géis corporais para a rotina de autocuidado. Este site não faz alegações de saúde: as informações de cada item estão no rótulo.',
  },
  {
    id: 'nutraceuticos',
    nome: 'Nutracêuticos',
    cor: '#4fd39a',
    modelo: 'suplemento',
    produto: 'Suplemento alimentar',
    descricao:
      'Suplementos alimentares da linha. Não substituem alimentação equilibrada nem a orientação de um profissional de saúde.',
  },
]

export const FAMILIAS = [
  {
    id: 'amadeirada',
    nome: 'Amadeirada',
    descricao: 'Madeiras e raízes, com presença seca e elegante.',
    elementos: ['madeira', 'madeira', 'especiaria', 'gota', 'madeira', 'gota'],
    nomesElementos: 'madeiras, especiarias e gotas de água',
    cor: '#c79a63',
  },
  {
    id: 'citrica',
    nome: 'Cítrica',
    descricao: 'Frutas cítricas e frescor leve, para qualquer hora.',
    elementos: ['citrico', 'gota', 'citrico', 'gota', 'citrico', 'gota'],
    nomesElementos: 'frutas cítricas e gotas de água',
    cor: '#f2c94c',
  },
  {
    id: 'floral',
    nome: 'Floral',
    descricao: 'Pétalas e buquês, do delicado ao envolvente.',
    elementos: ['flor', 'gota', 'flor', 'flor', 'gota', 'flor'],
    nomesElementos: 'flores e gotas de água',
    cor: '#f3a6bd',
  },
  {
    id: 'adocicada',
    nome: 'Adocicada',
    descricao: 'Baunilha e notas gourmand, quentes e acolhedoras.',
    elementos: ['baunilha', 'ambar', 'flor', 'baunilha', 'ambar', 'baunilha'],
    nomesElementos: 'baunilha, flores e âmbar',
    cor: '#e9b872',
  },
  {
    id: 'oriental',
    nome: 'Oriental',
    descricao: 'Especiarias, resinas e âmbar, com rastro marcante.',
    elementos: ['especiaria', 'ambar', 'madeira', 'especiaria', 'baunilha', 'ambar'],
    nomesElementos: 'especiarias, âmbar e madeira',
    cor: '#d9824a',
  },
]

// Fotos ilustrativas dos elementos aromáticos (assets/images/<nome>-384w.webp).
// Sem arquivo, a cena usa um modelo 3D simples no lugar.
export const IMAGENS_AROMA = {
  citrico: ['aroma-citrico-lima', 'aroma-citrico-laranja'],
  madeira: ['aroma-madeira'],
  flor: ['aroma-flor-rosa', 'aroma-flor-branca'],
  baunilha: ['aroma-baunilha'],
  especiaria: ['aroma-especiaria-anis', 'aroma-especiaria-canela'],
  ambar: ['aroma-ambar'],
  gota: ['aroma-gota'],
}

// afinidade: pontos somados às famílias para sugerir uma segunda opção.
export const PERGUNTAS = [
  {
    id: 'estilo',
    titulo: 'Qual estilo combina mais contigo?',
    opcoes: [
      { id: 'elegante', nome: 'Elegante', afinidade: { amadeirada: 2, floral: 1 } },
      { id: 'marcante', nome: 'Marcante', afinidade: { oriental: 2, amadeirada: 1 } },
      { id: 'refrescante', nome: 'Refrescante', afinidade: { citrica: 2, floral: 1 } },
      { id: 'romantico', nome: 'Romântico', afinidade: { floral: 2, adocicada: 1 } },
      { id: 'discreto', nome: 'Discreto', afinidade: { citrica: 1, floral: 1, amadeirada: 1 } },
    ],
  },
  {
    id: 'ocasiao',
    titulo: 'Para qual ocasião?',
    opcoes: [
      { id: 'trabalho', nome: 'Trabalho', frase: 'para o trabalho', afinidade: { citrica: 1, amadeirada: 1 } },
      { id: 'dia-a-dia', nome: 'Dia a dia', frase: 'para o dia a dia', afinidade: { citrica: 2 } },
      { id: 'encontro', nome: 'Encontro', frase: 'para um encontro', afinidade: { oriental: 1, adocicada: 1 } },
      { id: 'festa', nome: 'Festa', frase: 'para festa', afinidade: { oriental: 2, adocicada: 1 } },
      { id: 'presente', nome: 'Presente', frase: 'para presentear', afinidade: { floral: 2 } },
    ],
  },
  {
    id: 'familia',
    titulo: 'Qual família olfativa prefere?',
    opcoes: FAMILIAS.map(f => ({ id: f.id, nome: f.nome })),
  },
]

// Rede educativa. Quantidade fixa de pontos: não representa tamanho de equipe nem ganhos.
export const NOS_REDE = [
  {
    id: 'voce',
    nome: 'Você',
    texto: 'Tudo começa contigo: conhecer os produtos e decidir como quer atuar.',
  },
  {
    id: 'joao',
    nome: 'João',
    texto: 'Quem te apresenta os produtos, indica o cadastro oficial e te acompanha no começo.',
  },
  {
    id: 'interessados',
    nome: 'Pessoas interessadas',
    texto: 'Gente do teu convívio que quer conhecer ou experimentar um produto. Nem todo interesse vira venda.',
  },
  {
    id: 'clientes',
    nome: 'Clientes',
    texto: 'Quem compra contigo. Na venda direta, o resultado vem das vendas que você realiza.',
  },
  {
    id: 'revendedores',
    nome: 'Revendedores',
    texto: 'Pessoas que também decidem revender. Cada uma faz o próprio cadastro oficial e a própria compra de produtos.',
  },
  {
    id: 'equipe',
    nome: 'Integrantes da equipe',
    texto: 'Revendedores que entram por tua indicação e que você passa a orientar. As regras estão no plano oficial da empresa.',
  },
]

// Sequência da rede. "revela" diz quantos pontos (além de Você) já aparecem na etapa.
export const PASSOS_EQUIPE = [
  { no: 'joao', revela: 1, titulo: 'Você começa revendendo.', texto: 'Compra os produtos e oferece a quem tem interesse, com o João por perto.' },
  { no: 'interessados', revela: 3, titulo: 'Conhece e apresenta os produtos.', texto: 'Mostra as linhas a pessoas do teu convívio. Parte delas vira cliente.' },
  { no: 'revendedores', revela: 4, titulo: 'Ajuda outros revendedores a começar.', texto: 'Quem quiser revender faz o próprio cadastro e a própria compra. Você orienta.' },
  { no: 'equipe', revela: 5, titulo: 'Sua equipe realiza vendas e compras.', texto: 'Cada integrante cuida do próprio negócio. As compras de produtos da equipe geram pontos no plano.' },
  { no: 'voce', revela: 5, titulo: 'Você pode receber bonificações conforme o plano.', texto: 'Elas dependem das compras reais da equipe, de você estar ativo e das regras vigentes. Nada é automático.' },
]

// Benefícios. origem: 'joao' (o que o João oferece) ou 'empresa' (o que a Ozonteck disponibiliza).
// icone: traço para um SVG 24 × 24.
export const ORIGENS_APOIO = [
  { id: 'joao', nome: 'Com o João' },
  { id: 'empresa', nome: 'Pela Ozonteck' },
]
export const APOIO = [
  { id: 'acompanhamento', origem: 'joao', titulo: 'Acompanhamento pessoal', texto: 'O João fica por perto nos teus primeiros passos.',
    icone: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2.5 19c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5M17 11.5a2.5 2.5 0 1 0 0-5M16.5 14.6c2.4.3 4.2 1.7 4.9 4.4' },
  { id: 'cadastro', origem: 'joao', titulo: 'Orientação para o cadastro', texto: 'Ele te mostra o caminho no site oficial da empresa, passo a passo.',
    icone: 'M9 4h6v3H9zM7 5.5H5.5v15h13v-15H17M9 13.5l2.2 2.2 4-4.4' },
  { id: 'produtos', origem: 'joao', titulo: 'Apoio para conhecer os produtos', texto: 'As linhas, os itens e como falar sobre eles.',
    icone: 'M10 3.5h4M10.5 3.5v4M13.5 3.5v4M8 9.5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2zM8 13h8' },
  { id: 'revenda', origem: 'joao', titulo: 'Suporte para começar a revender', texto: 'Como oferecer, atender e organizar os primeiros pedidos.',
    icone: 'M5.5 8.5h13l-1 11.5h-11zM9 8.5V7a3 3 0 0 1 6 0v1.5' },
  { id: 'grupo', origem: 'joao', titulo: 'Grupo da equipe', texto: 'Você participa do grupo dos revendedores que o João acompanha.',
    icone: 'M4 6h11v7H9l-3 2.5V13H4zM15.5 10H20v6.5h-2V19l-2.8-2.5H11' },
  { id: 'academy', origem: 'empresa', titulo: 'Treinamentos da Ozon Academy', texto: 'Conteúdos de formação oferecidos pela empresa.',
    icone: 'M12 5l9 4-9 4-9-4zM7 11.2v4c1.4 1.2 3 1.8 5 1.8s3.6-.6 5-1.8v-4M21 9v5' },
  { id: 'escritorio', origem: 'empresa', titulo: 'Escritório virtual', texto: 'Sistema online da empresa para pedidos, cadastros e acompanhamento.',
    icone: 'M4 5h16v10.5H4zM9 19.5h6M12 15.5v4M7.5 12l2.5-2.5 2 1.8L16.5 8' },
  { id: 'link', origem: 'empresa', titulo: 'Link personalizado de cadastro', texto: 'Teu link próprio para indicar quem quiser começar.',
    icone: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1' },
  { id: 'equipe', origem: 'empresa', titulo: 'Sua própria equipe', texto: 'Possibilidade de desenvolver uma equipe, conforme as regras do plano.',
    icone: 'M12 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM5.5 19.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18.5 19.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM10.6 9.2L6.6 15.7M13.4 9.2l4 6.5' },
  { id: 'carreira', origem: 'empresa', titulo: 'Plano de carreira e incentivos', texto: 'Graduações e incentivos previstos no regulamento da empresa, cada um com requisitos próprios.',
    icone: 'M4 19.5h4v-4h4v-4h4v-4h4M6.5 3l1 2.2 2.3.3-1.7 1.6.4 2.4-2-1.2-2 1.2.4-2.4L3.2 5.5l2.3-.3z' },
]

export const JORNADA = [
  { titulo: 'Conheça os produtos', texto: 'Explore as linhas nesta apresentação e veja o que chama tua atenção.' },
  { titulo: 'Converse com o João', texto: 'Tire as dúvidas direto com ele, sem compromisso.' },
  { titulo: 'Entenda as condições e escolha seu kit', texto: 'Peça os valores e as regras vigentes e veja qual kit faz sentido para você.' },
  { titulo: 'Faça seu cadastro com orientação', texto: 'O cadastro acontece no site da empresa, pelo link do João. Nada é cadastrado aqui.' },
  { titulo: 'Receba o suporte da equipe', texto: 'Você entra no grupo e tem a quem recorrer nos primeiros passos.' },
  { titulo: 'Comece a revender e desenvolver seu negócio', texto: 'No teu ritmo: primeiro as vendas. Depois, se quiser, a tua equipe.' },
]

// "Como funcionam os ganhos": textos que explicam o plano. Os percentuais ficam em CONFIG.plano.
// Único bloco de texto autorizado a falar de percentuais do plano; nunca em reais.
export const CAMINHOS_GANHO = [
  {
    id: 'venda', nome: 'Venda direta', no: 'clientes',
    titulo: 'Você vende e fica com a diferença',
    texto: 'É a diferença entre o que você paga pelo produto e o preço de venda, menos as tuas despesas.',
    detalhe: 'O manual da empresa sugere revender pelo dobro do custo. Dobrar o custo é 100% de acréscimo sobre o custo e 50% de margem bruta sobre a venda. Nem todo produto permite essa diferença, e a tabela de preços ao consumidor precisa ser respeitada.',
  },
  {
    id: 'primeira', nome: 'Primeiras compras', alcance: 5,
    titulo: 'Quando alguém da equipe faz a primeira compra',
    texto: 'A primeira compra de produtos de quem entra gera pontos. O plano prevê um percentual desses pontos até o 5º nível.',
  },
  {
    id: 'recompra', nome: 'Recompras', alcance: 9,
    titulo: 'Quando a equipe volta a comprar',
    texto: 'As compras seguintes também geram pontos. O percentual muda a cada nível, até o 9º.',
  },
]
export const NIVEIS_REDE = [
  'Quem você indicou diretamente.',
  'Quem foi indicado pelos teus diretos.',
  'A indicação seguinte: três passos de distância de você.',
  'Quatro passos de distância de você.',
  'Cinco passos de distância de você.',
  'Seis passos de distância de você.',
  'Sete passos de distância de você.',
  'Oito passos de distância de você.',
  'O nível mais distante previsto no plano.',
]
export const REGRAS_PLANO = [
  'Os percentuais incidem sobre os pontos dos produtos, não sobre o preço do kit.',
  'Cadastrar pessoas não gera ganho. Só compras de produtos pagas geram pontos.',
  'Você precisa estar com a compra mensal de ativação em dia. Não há pagamento retroativo.',
  'O percentual de cada nível vale para aquele nível: eles não se somam sobre uma mesma compra.',
  'Esta apresentação não converte pontos em reais. Peça ao João a tabela atual.',
  'As regras podem mudar: vale o plano vigente da empresa.',
]

// Itens ilustrativos dentro da caixa (experiência "Seu primeiro passo").
export const ITENS_KIT = [
  { id: 'kit-perfume', categoria: 'perfumaria', nome: 'Perfume' },
  { id: 'kit-bolso', categoria: 'perfumaria', nome: 'Perfume de bolso' },
  { id: 'kit-capilar', categoria: 'capilares', nome: 'Capilar' },
  { id: 'kit-facial', categoria: 'cosmeticos', nome: 'Facial' },
  { id: 'kit-pessoal', categoria: 'pessoais', nome: 'Cuidado diário' },
  { id: 'kit-corporal', categoria: 'bem-estar', nome: 'Corporal' },
  { id: 'kit-suplemento', categoria: 'nutraceuticos', nome: 'Suplemento' },
]
