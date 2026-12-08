// Pedido de orçamento: sugestão de lente + receita + armação numa mensagem só.
// A sugestão de lente foi adaptada do teste criado para a prévia da Ótica D'Olho,
// sem prazos, marcas de lente ou promessas que dependem de cada loja.
import { formatarGrau } from './receita.mjs';
import { rotuloComPreco } from './catalogo.mjs';

export const PERFIS = {
  crianca: 'Criança ou adolescente',
  adulto: 'Adulto até 40 anos',
  '40mais': 'Mais de 40 anos',
};

export const USOS = {
  telas: 'Muito celular ou computador',
  sol: 'Bastante tempo no sol',
  dirigir: 'Dirijo, principalmente à noite',
  perto: 'Ler de perto cansa',
};

// "adicao" vem da receita, quando o cliente preencheu: ela confirma a necessidade de perto.
export function recomendarLente({ perfil, usos = [], adicao = 0 } = {}) {
  if (!PERFIS[perfil]) return null;
  const tem = (uso) => usos.includes(uso);
  let base = { id: 'visao-simples', nome: 'Lente de visão simples',
    texto: 'Corrige um único foco, conforme a sua receita. É a lente do dia a dia, para longe ou para perto.' };

  if (adicao > 0 && perfil !== 'crianca') {
    base = { id: 'multifocal', nome: 'Lente multifocal',
      texto: 'Sua receita tem adição: a multifocal resolve longe, meio e perto num óculos só. Se preferir, também dá para fazer um óculos só de leitura.' };
  } else if (perfil === '40mais') {
    base = { id: 'multifocal', nome: 'Lente multifocal',
      texto: tem('perto')
        ? 'Um óculos só para enxergar longe, no meio e de perto, sem ficar tirando e colocando. A loja explica as diferenças de cada opção.'
        : 'Depois dos 40, é comum a leitura de perto começar a cansar. Se a sua receita tiver "adição", a multifocal resolve longe e perto num óculos só. Sem adição, a visão simples atende.' };
  } else if (perfil === 'adulto' && tem('perto')) {
    base.texto = 'Se a dificuldade é só de perto, uma lente de visão simples para leitura costuma resolver. Vale confirmar no exame se é isso mesmo.';
  }

  const tratamentos = [{ id: 'antirreflexo', nome: 'Antirreflexo',
    texto: tem('dirigir') ? 'Diminui o reflexo dos faróis e das luzes à noite.' : 'Deixa a visão mais limpa e diminui reflexos.' }];
  if (tem('telas')) tratamentos.push({ id: 'filtro-azul', nome: 'Filtro de luz azul', texto: 'Para quem passa horas em celular, computador, TV e tablet.' });
  if (tem('sol')) tratamentos.push({ id: 'fotossensivel', nome: 'Fotossensível', texto: 'Escurece no sol e volta a ficar clara em ambientes internos: dois óculos em um.' });

  const extra = perfil === 'crianca'
    ? { id: 'controle-miopia', nome: 'Controle da miopia', texto: 'Se a miopia da criança está aumentando, existem lentes feitas para desacelerar a progressão. A indicação vem do oftalmologista.' }
    : null;

  return { perfil, usos: usos.filter((uso) => USOS[uso]), base, tratamentos, extra };
}

export function resumoDaLente(lente) {
  const tratamentos = lente.tratamentos.map((t) => t.nome.toLocaleLowerCase('pt-BR'));
  const lista = tratamentos.length > 1 ? `${tratamentos.slice(0, -1).join(', ')} e ${tratamentos.at(-1)}` : tratamentos[0];
  return `${lente.base.nome} com ${lista}`;
}

// Tudo é opcional: sem nada preenchido, vira um pedido de orçamento direto.
export function mensagemOrcamento({ armacoes = [], lente = null, receita = null } = {}) {
  const linhas = ['Olá! Quero um orçamento de óculos.'];
  if (armacoes.length === 1) linhas.push('', `Armação: ${rotuloComPreco(armacoes[0])}`);
  if (armacoes.length > 1) linhas.push('', 'Armações que separei:', ...armacoes.map((p) => `• ${rotuloComPreco(p)}`));
  if (lente) {
    linhas.push('', `Lente sugerida na vitrine: ${resumoDaLente(lente).toLocaleLowerCase('pt-BR')}.`, `Para: ${PERFIS[lente.perfil].toLocaleLowerCase('pt-BR')}.`);
    if (lente.usos.length) linhas.push(`Rotina: ${lente.usos.map((uso) => USOS[uso].toLocaleLowerCase('pt-BR')).join('; ')}.`);
  }
  if (receita?.valido) {
    const olho = (o) => `${o.nome[0].toUpperCase()}${o.nome.slice(1)}: esf ${formatarGrau(o.esf)} / cil ${formatarGrau(o.cil)}`;
    linhas.push('', 'Minha receita:', olho(receita.olhos.od), olho(receita.olhos.oe));
    if (receita.adicao) linhas.push(`Adição: ${formatarGrau(receita.adicao)}`);
  } else {
    linhas.push('', 'Posso mandar a foto da receita por aqui.');
  }
  linhas.push('', 'Podem me passar o orçamento?');
  return linhas.join('\n');
}
