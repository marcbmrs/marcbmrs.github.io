// Acervo FICTÍCIO da demonstração. Marca, peças, preços e características são exemplos
// criados para a apresentação do Meu Showroom; não representam estoque real de nenhuma loja.
// As fotos em demo/midia/fotos/ foram geradas por IA (scripts/fotos/gerar-fotos.mjs):
// não retratam peças reais. As 75 peças de acervo-ampliado.js entram no fim da lista.
import { PECAS_AMPLIADAS } from './acervo-ampliado.js';

export const SHOWROOM = Object.freeze({
  id: 'orvalho',
  nome: 'Orvalho Semijoias',
  assinatura: 'Semijoias para levar o brilho no dia a dia',
  recomendacoesHabilitadas: true,
});

export const COLECOES = Object.freeze({
  brisa: {
    id: 'brisa',
    nome: 'Brisa',
    resumo: 'Peças leves para usar todos os dias, sozinhas ou em camadas.',
  },
  gala: {
    id: 'gala',
    nome: 'Noite de Gala',
    resumo: 'Brilho prateado para festas, casamentos e formaturas.',
  },
  jardim: {
    id: 'jardim',
    nome: 'Jardim de Inverno',
    resumo: 'Formas orgânicas e pedras em tons de folha e flor.',
  },
  mare: {
    id: 'mare',
    nome: 'Maré',
    resumo: 'Pérolas, conchas e estrelas-do-mar para levar o verão o ano inteiro.',
  },
  essenciais: {
    id: 'essenciais',
    nome: 'Essenciais',
    resumo: 'Correntes, argolas e aros para montar a base de qualquer produção.',
  },
});

const ACABAMENTO = {
  dourado: 'Banho de ouro 18k',
  prateado: 'Banho de ródio branco',
  rose: 'Banho de ouro rosé',
};

let ordem = 0;

/** Monta uma peça com 3 fotos padronizadas: estúdio (principal), detalhe e em uso. */
function peca(dados) {
  ordem += 1;
  const { id, nome, atributos, caracteristicas = [], semFotos = false } = dados;
  const fotos = semFotos
    ? []
    : [
        { src: `midia/fotos/${id}-1.webp`, alt: `${nome}, foto de estúdio sobre fundo claro`, principal: true },
        { src: `midia/fotos/${id}-2.webp`, alt: `${nome}, detalhe aproximado` },
        { src: `midia/fotos/${id}-3.webp`, alt: `${nome} em uso, para dar noção de tamanho`, uso: true },
      ];
  return {
    ordem,
    publicacao: 'publicado',
    disponibilidade: 'disponivel',
    colecoes: [],
    presente: { destinatarios: [], ocasioes: [] },
    recomendacoes: { manuais: [], vetos: [], desabilitadas: false },
    interno: {},
    ...dados,
    fotos,
    caracteristicas: [
      { rotulo: 'Acabamento', valor: ACABAMENTO[atributos.tonalidade], confirmado: true },
      ...caracteristicas,
    ],
  };
}

export const PRODUTOS = Object.freeze([
  peca({
    id: 'orv-colar-gota-orvalho',
    nome: 'Colar Gota de Orvalho',
    descricao: 'Corrente fina com um pingente em gota cravejado de um ponto de luz. Discreto para o dia a dia e bonito em camadas.',
    precoCentavos: 18900,
    categoria: 'colar',
    colecoes: ['brisa'],
    atributos: { estilo: 'delicado', tonalidade: 'dourado' },
    caracteristicas: [{ rotulo: 'Comprimento', valor: '45 cm com extensor de 5 cm', confirmado: true }],
    presente: { destinatarios: ['mae', 'par', 'amiga', 'para-mim'], ocasioes: ['aniversario', 'dia-das-maes', 'romantica', 'dia-a-dia'], porque: 'Delicado o bastante para usar todo dia, e quem ganha lembra de quem deu a cada vez que coloca.' },
    recomendacoes: { manuais: ['orv-brinco-ponto-luz', 'orv-pulseira-elos-finos'], vetos: [], desabilitadas: false },
  }),
  peca({
    id: 'orv-brinco-ponto-luz',
    nome: 'Brinco Ponto de Luz',
    descricao: 'Brinco pequeno com um ponto de luz central. Combina com qualquer produção e acompanha bem colares delicados.',
    precoCentavos: 11900,
    categoria: 'brinco',
    colecoes: ['brisa'],
    atributos: { estilo: 'delicado', tonalidade: 'dourado' },
    caracteristicas: [{ rotulo: 'Fecho', valor: 'Tarraxa', confirmado: true }],
    presente: { destinatarios: ['filha', 'amiga', 'colega', 'mae'], ocasioes: ['aniversario', 'formatura', 'dia-a-dia', 'natal'], porque: 'Um ponto de luz que combina com tudo: acerta mesmo sem saber o estilo de quem vai ganhar.' },
  }),
  peca({
    id: 'orv-pulseira-elos-finos',
    nome: 'Pulseira Elos Finos',
    descricao: 'Pulseira de elos delicados que acompanha o movimento do pulso. Fica bem sozinha ou com outras pulseiras.',
    precoCentavos: 15900,
    categoria: 'pulseira',
    colecoes: ['brisa'],
    atributos: { estilo: 'delicado', tonalidade: 'dourado' },
    caracteristicas: [{ rotulo: 'Comprimento', valor: '18 cm com extensor de 3 cm', confirmado: true }],
    presente: { destinatarios: ['amiga', 'filha', 'para-mim'], ocasioes: ['aniversario', 'dia-a-dia', 'natal'] },
  }),
  peca({
    id: 'orv-anel-aparador',
    nome: 'Anel Aparador Liso',
    descricao: 'Aro fino e polido, para usar sozinho ou acompanhar outros anéis.',
    precoCentavos: 8900,
    categoria: 'anel',
    colecoes: ['brisa'],
    atributos: { estilo: 'classico', tonalidade: 'dourado' },
    presente: { destinatarios: ['para-mim', 'amiga', 'colega'], ocasioes: ['dia-a-dia', 'natal'], porque: 'Fininho, faz par com outros anéis e vira aquele que a gente nunca tira.' },
  }),
  peca({
    id: 'orv-colar-perola-unica',
    nome: 'Colar Pérola Única',
    descricao: 'Uma pérola sintética solitária em corrente fina. Um clássico que atravessa gerações.',
    precoCentavos: 21900,
    categoria: 'colar',
    colecoes: ['brisa'],
    atributos: { estilo: 'classico', tonalidade: 'dourado' },
    caracteristicas: [{ rotulo: 'Comprimento', valor: '42 cm', confirmado: true }],
    presente: { destinatarios: ['mae', 'avo', 'par'], ocasioes: ['dia-das-maes', 'aniversario', 'casamento'], porque: 'A pérola única é um clássico que atravessa gerações, por isso emociona mães e avós.' },
  }),
  peca({
    id: 'orv-brinco-perola-classica',
    nome: 'Brinco Pérola Clássica',
    descricao: 'Pérola sintética sobre base polida. Elegante do escritório ao jantar.',
    precoCentavos: 12900,
    categoria: 'brinco',
    colecoes: ['brisa'],
    atributos: { estilo: 'classico', tonalidade: 'dourado' },
    caracteristicas: [{ rotulo: 'Fecho', valor: 'Tarraxa', confirmado: true }],
    presente: { destinatarios: ['mae', 'avo', 'colega'], ocasioes: ['dia-das-maes', 'natal', 'formatura'], porque: 'Pérola é elegância sem esforço: vai do trabalho ao jantar de família.' },
  }),
  peca({
    id: 'orv-colar-riviera-gala',
    nome: 'Colar Riviera de Gala',
    descricao: 'Fileira contínua de pontos de luz que contorna o colo. Feito para decotes e ocasiões especiais.',
    precoCentavos: 42900,
    categoria: 'colar',
    colecoes: ['gala'],
    atributos: { estilo: 'marcante', tonalidade: 'prateado' },
    caracteristicas: [{ rotulo: 'Comprimento', valor: '40 cm com extensor de 5 cm', confirmado: true }],
    presente: { destinatarios: ['par', 'para-mim'], ocasioes: ['casamento', 'formatura', 'romantica'] },
    recomendacoes: { manuais: ['orv-brinco-cascata-gala', 'orv-anel-solitario-estelar'], vetos: [], desabilitadas: false },
  }),
  peca({
    id: 'orv-brinco-cascata-gala',
    nome: 'Brinco Cascata',
    descricao: 'Brinco longo com pontos de luz em queda. Movimento e brilho para a noite.',
    precoCentavos: 23900,
    categoria: 'brinco',
    colecoes: ['gala'],
    atributos: { estilo: 'marcante', tonalidade: 'prateado' },
    caracteristicas: [{ rotulo: 'Fecho', valor: 'Tarraxa', confirmado: true }],
    presente: { destinatarios: ['par', 'filha', 'para-mim'], ocasioes: ['casamento', 'formatura'] },
  }),
  peca({
    // Fixture: publicada e vendida (C03).
    id: 'orv-anel-solitario-estelar',
    nome: 'Anel Solitário Estelar',
    descricao: 'Solitário com um ponto de luz em garras finas.',
    precoCentavos: 18900,
    categoria: 'anel',
    colecoes: ['gala'],
    disponibilidade: 'vendido',
    atributos: { estilo: 'classico', tonalidade: 'prateado' },
    presente: { destinatarios: ['par'], ocasioes: ['romantica', 'casamento'], porque: 'O solitário fala por si: é o presente para dizer algo importante.' },
    interno: { referencia: 'CONS-0412', fornecedor: 'Fornecedor fictício A' },
  }),
  peca({
    // Fixture: oculta, com campos internos de consignação (C04).
    id: 'orv-pulseira-riviera-gala',
    nome: 'Pulseira Riviera',
    descricao: 'Pulseira de pontos de luz alinhados, par do colar riviera.',
    precoCentavos: 32900,
    categoria: 'pulseira',
    colecoes: ['gala'],
    publicacao: 'oculto',
    atributos: { estilo: 'marcante', tonalidade: 'prateado' },
    presente: { destinatarios: ['par', 'para-mim'], ocasioes: ['casamento', 'formatura'] },
    interno: { referencia: 'CONS-0388', fornecedor: 'Fornecedor fictício B', nota: 'Aguardando reposição do fecho' },
  }),
  peca({
    id: 'orv-colar-folha-verde',
    nome: 'Colar Folha Verde',
    descricao: 'Pingente orgânico com pedra verde, inspirado em folhas depois da chuva.',
    precoCentavos: 24900,
    categoria: 'colar',
    colecoes: ['jardim'],
    atributos: { estilo: 'contemporaneo', tonalidade: 'dourado' },
    caracteristicas: [
      { rotulo: 'Comprimento', valor: '50 cm', confirmado: true },
      // Não confirmado pelo lojista: não aparece na página pública.
      { rotulo: 'Pedra', valor: 'Zircônia verde', confirmado: false },
    ],
    presente: { destinatarios: ['amiga', 'para-mim', 'mae'], ocasioes: ['aniversario', 'dia-a-dia', 'natal'] },
    // Recomendação manual para uma peça indisponível (C08).
    recomendacoes: { manuais: ['orv-brinco-gota-verde', 'orv-anel-buque'], vetos: [], desabilitadas: false },
  }),
  peca({
    // Fixture: publicada e indisponível no momento.
    id: 'orv-brinco-gota-verde',
    nome: 'Brinco Gota Verde',
    descricao: 'Gota de pedra verde em moldura polida, par do Colar Folha Verde.',
    precoCentavos: 16900,
    categoria: 'brinco',
    colecoes: ['jardim'],
    disponibilidade: 'indisponivel',
    atributos: { estilo: 'contemporaneo', tonalidade: 'dourado' },
    presente: { destinatarios: ['amiga', 'para-mim'], ocasioes: ['aniversario', 'dia-a-dia'] },
  }),
  peca({
    id: 'orv-anel-buque',
    nome: 'Anel Buquê',
    descricao: 'Pequenas pedras reunidas como um buquê. Cor e volume na medida.',
    precoCentavos: 19900,
    categoria: 'anel',
    colecoes: ['jardim'],
    atributos: { estilo: 'contemporaneo', tonalidade: 'dourado' },
    caracteristicas: [{ rotulo: 'Ajuste', valor: 'Aro regulável', confirmado: true }],
    presente: { destinatarios: ['amiga', 'filha', 'para-mim'], ocasioes: ['aniversario', 'formatura'] },
  }),
  peca({
    id: 'orv-pulseira-pingentes',
    nome: 'Pulseira Pingentes do Jardim',
    descricao: 'Corrente com pequenos pingentes em gota de pedra verde.',
    precoCentavos: 22900,
    categoria: 'pulseira',
    colecoes: ['jardim'],
    atributos: { estilo: 'contemporaneo', tonalidade: 'dourado' },
    presente: { destinatarios: ['filha', 'amiga', 'mae'], ocasioes: ['aniversario', 'natal', 'dia-das-maes'], porque: 'Cada pingente pode lembrar um momento juntas, e dá para ir completando com o tempo.' },
  }),
  peca({
    id: 'orv-ear-cuff-folhas',
    nome: 'Ear Cuff Folhas',
    descricao: 'Ear cuff em forma de ramo, sem necessidade de furo. Fica bem com brincos pequenos.',
    precoCentavos: 9900,
    categoria: 'brinco',
    colecoes: ['jardim'],
    atributos: { estilo: 'contemporaneo', tonalidade: 'dourado' },
    presente: { destinatarios: ['filha', 'amiga', 'para-mim'], ocasioes: ['aniversario', 'dia-a-dia', 'formatura'] },
  }),
  peca({
    id: 'orv-colar-disco-rose',
    nome: 'Colar Disco Rosé',
    descricao: 'Medalha lisa em tom rosé, pronta para ser usada sozinha ou com outras correntes.',
    precoCentavos: 17900,
    categoria: 'colar',
    colecoes: ['brisa'],
    atributos: { estilo: 'contemporaneo', tonalidade: 'rose' },
    caracteristicas: [{ rotulo: 'Comprimento', valor: '45 cm', confirmado: true }],
    presente: { destinatarios: ['filha', 'amiga', 'par', 'para-mim'], ocasioes: ['aniversario', 'romantica', 'dia-a-dia'], porque: 'O tom rosé deixa a pele iluminada e o disco tem um ar moderno, sem exagero.' },
  }),
  peca({
    id: 'orv-argola-media-rose',
    nome: 'Argola Média Rosé',
    descricao: 'Argola de espessura média em tom rosé. Básica, mas nunca sem graça.',
    precoCentavos: 13900,
    categoria: 'brinco',
    colecoes: ['brisa'],
    atributos: { estilo: 'classico', tonalidade: 'rose' },
    caracteristicas: [{ rotulo: 'Fecho', valor: 'Click', confirmado: true }],
    presente: { destinatarios: ['filha', 'amiga', 'colega', 'para-mim'], ocasioes: ['aniversario', 'natal', 'dia-a-dia'] },
  }),
  peca({
    id: 'orv-anel-pedra-rose',
    nome: 'Anel Pedra Rosé',
    descricao: 'Pedra rosada em base delicada. Romântico sem exagero.',
    precoCentavos: 14900,
    categoria: 'anel',
    colecoes: ['brisa'],
    atributos: { estilo: 'delicado', tonalidade: 'rose' },
    caracteristicas: [{ rotulo: 'Ajuste', valor: 'Aro regulável', confirmado: true }],
    presente: { destinatarios: ['par', 'filha', 'amiga'], ocasioes: ['romantica', 'aniversario', 'formatura'] },
  }),
  peca({
    id: 'orv-bracelete-arco-rose',
    nome: 'Bracelete Arco Rosé',
    descricao: 'Bracelete rígido aberto, com linhas limpas e acabamento polido.',
    precoCentavos: 25900,
    categoria: 'pulseira',
    colecoes: [],
    atributos: { estilo: 'contemporaneo', tonalidade: 'rose' },
    presente: { destinatarios: ['para-mim', 'par', 'amiga'], ocasioes: ['aniversario', 'romantica', 'natal'] },
  }),
  peca({
    id: 'orv-colar-barra-minimal',
    nome: 'Colar Barra Minimal',
    descricao: 'Barra horizontal polida em corrente fina. Linhas retas para produções modernas.',
    precoCentavos: 15900,
    categoria: 'colar',
    colecoes: [],
    atributos: { estilo: 'contemporaneo', tonalidade: 'prateado' },
    caracteristicas: [{ rotulo: 'Comprimento', valor: '45 cm', confirmado: true }],
    presente: { destinatarios: ['amiga', 'colega', 'para-mim'], ocasioes: ['aniversario', 'dia-a-dia', 'formatura'] },
    // Veto do lojista (C09): a regra automática combinaria com a argola grande.
    recomendacoes: { manuais: [], vetos: ['orv-argola-grande-prata'], desabilitadas: false },
  }),
  peca({
    id: 'orv-argola-grande-prata',
    nome: 'Argola Grande Prata',
    descricao: 'Argola de diâmetro amplo e brilho espelhado. Presença sem esforço.',
    precoCentavos: 14900,
    categoria: 'brinco',
    colecoes: [],
    atributos: { estilo: 'marcante', tonalidade: 'prateado' },
    caracteristicas: [{ rotulo: 'Fecho', valor: 'Click', confirmado: true }],
    presente: { destinatarios: ['amiga', 'filha', 'para-mim'], ocasioes: ['aniversario', 'formatura', 'dia-a-dia'] },
  }),
  peca({
    id: 'orv-anel-trio-pontos',
    nome: 'Anel Trio de Pontos',
    descricao: 'Três pontos de luz alinhados em aro fino.',
    precoCentavos: 12900,
    categoria: 'anel',
    colecoes: ['gala'],
    atributos: { estilo: 'delicado', tonalidade: 'prateado' },
    presente: { destinatarios: ['filha', 'amiga', 'par'], ocasioes: ['formatura', 'aniversario', 'romantica'] },
  }),
  peca({
    id: 'orv-pulseira-elos-marcantes',
    nome: 'Pulseira Elos Marcantes',
    descricao: 'Elos largos e polidos que dão peso visual ao pulso.',
    precoCentavos: 27900,
    categoria: 'pulseira',
    colecoes: ['gala'],
    atributos: { estilo: 'marcante', tonalidade: 'prateado' },
    caracteristicas: [{ rotulo: 'Comprimento', valor: '19 cm', confirmado: true }],
    presente: { destinatarios: ['para-mim', 'par'], ocasioes: ['casamento', 'aniversario'] },
  }),
  peca({
    // Fixture: arquivada, com dados internos que nunca podem aparecer (C05, C13).
    id: 'orv-colar-barra-dourada',
    nome: 'Colar Barra Dourada',
    descricao: 'Versão dourada da barra minimal, de uma coleção anterior.',
    precoCentavos: 14900,
    categoria: 'colar',
    publicacao: 'arquivado',
    atributos: { estilo: 'contemporaneo', tonalidade: 'dourado' },
    interno: { referencia: 'CONS-0107', fornecedor: 'Fornecedor fictício C', nota: 'Devolvida ao fornecedor' },
  }),
  peca({
    // Fixture: rascunho sem preço (C01).
    id: 'orv-anel-ondas',
    nome: 'Anel Ondas',
    descricao: 'Aro ondulado, em preparação para a próxima coleção.',
    precoCentavos: 0,
    categoria: 'anel',
    publicacao: 'rascunho',
    atributos: { estilo: 'contemporaneo', tonalidade: 'dourado' },
  }),
  ...PECAS_AMPLIADAS.map(peca),
]);

/** Conjuntos sugeridos pela loja. São apenas listas de IDs, resolvidas com os dados atuais. */
export const CONJUNTOS_SUGERIDOS = Object.freeze([
  {
    id: 'brisa',
    nome: 'Trio Brisa',
    resumo: 'Colar, brinco e pulseira delicados para o dia a dia.',
    ids: ['orv-colar-gota-orvalho', 'orv-brinco-ponto-luz', 'orv-pulseira-elos-finos'],
  },
  {
    // Fixture: conjunto com parte das peças indisponível (uma vendida e uma oculta).
    id: 'gala',
    nome: 'Composição de Gala',
    resumo: 'Brilho completo para uma noite especial.',
    ids: ['orv-colar-riviera-gala', 'orv-brinco-cascata-gala', 'orv-anel-solitario-estelar', 'orv-pulseira-riviera-gala'],
  },
  {
    id: 'jardim',
    nome: 'Composição Jardim',
    resumo: 'Formas orgânicas e um toque de cor.',
    ids: ['orv-colar-folha-verde', 'orv-ear-cuff-folhas', 'orv-anel-buque'],
  },
]);

/** Critérios de presente que não encontram peças no acervo (demonstra o estado vazio, C10). */
export const PRESENTE_SEM_RESULTADO = Object.freeze({
  destinatario: 'colega',
  ocasiao: 'casamento',
  orcamento: 'ate-60',
  estilo: 'marcante',
});

/** Imagens de exemplo que a simulação de cadastro pode usar para uma peça nova. */
export const IMAGENS_DE_EXEMPLO = Object.freeze([
  { src: 'midia/exemplo-colar.svg', alt: 'Ilustração de colar de exemplo', categoria: 'colar' },
  { src: 'midia/exemplo-brinco.svg', alt: 'Ilustração de brinco de exemplo', categoria: 'brinco' },
  { src: 'midia/exemplo-pulseira.svg', alt: 'Ilustração de pulseira de exemplo', categoria: 'pulseira' },
  { src: 'midia/exemplo-anel.svg', alt: 'Ilustração de anel de exemplo', categoria: 'anel' },
]);
