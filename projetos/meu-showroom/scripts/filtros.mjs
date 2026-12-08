// Filtros do catálogo, montados a partir da estrutura de cadastro.
// Dentro de um grupo, as opções somam ("Preto" ou "Dourado"); entre grupos, todas valem juntas.
// Um grupo só aparece quando o catálogo da loja tem pelo menos duas opções nele.
import { PUBLICOS, FORMATOS, MATERIAIS, AROS, CORES } from './cadastro.mjs';
import { precoFinal, tamanhoDaArmacao } from './catalogo.mjs';

export const FAIXAS_DE_PRECO = [
  { rotulo: 'Até R$ 300', ate: 300 },
  { rotulo: 'R$ 300 a R$ 500', ate: 500 },
  { rotulo: 'R$ 500 a R$ 800', ate: 800 },
  { rotulo: 'Acima de R$ 800', ate: Infinity },
];

export function faixaDePreco(produto) {
  const preco = precoFinal(produto);
  if (typeof preco !== 'number') return null;
  return FAIXAS_DE_PRECO.find((faixa) => preco <= faixa.ate).rotulo;
}

export const FACETAS = [
  { id: 'oferta', rotulo: 'Ofertas', valor: (p) => (p.promocao ? 'Em promoção' : null), opcoes: ['Em promoção'], minimo: 1 },
  { id: 'publico', rotulo: 'Para quem', valor: (p) => p.publico, opcoes: PUBLICOS },
  { id: 'preco', rotulo: 'Preço', valor: faixaDePreco, opcoes: FAIXAS_DE_PRECO.map((f) => f.rotulo) },
  { id: 'formato', rotulo: 'Formato', valor: (p) => p.formato, opcoes: FORMATOS },
  { id: 'cor', rotulo: 'Cor', valor: (p) => p.corBase, opcoes: Object.keys(CORES) },
  { id: 'tamanho', rotulo: 'Tamanho', valor: tamanhoDaArmacao, opcoes: ['P', 'M', 'G', 'Infantil'] },
  { id: 'material', rotulo: 'Material', valor: (p) => p.material, opcoes: MATERIAIS },
  { id: 'aro', rotulo: 'Aro', valor: (p) => p.aro, opcoes: AROS },
  { id: 'marca', rotulo: 'Marca', valor: (p) => p.marca ?? null, opcoes: null },
];

export const ORDENS = {
  destaques: 'Destaques',
  'menor-preco': 'Menor preço',
  'maior-preco': 'Maior preço',
};

const faceta = (id) => FACETAS.find((f) => f.id === id);

// Opções que existem no catálogo, na ordem da lista fechada (marca: ordem alfabética).
export function opcoesDisponiveis(lista, id) {
  const f = faceta(id);
  const presentes = new Set(lista.map(f.valor).filter(Boolean));
  const base = f.opcoes ?? [...presentes].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  return base.filter((opcao) => presentes.has(opcao));
}

export function facetasVisiveis(lista) {
  return FACETAS.filter((f) => opcoesDisponiveis(lista, f.id).length >= (f.minimo ?? 2));
}

function passa(produto, selecao, ignorar = null) {
  return Object.entries(selecao).every(([id, valores]) => {
    if (id === ignorar || !valores?.length) return true;
    return valores.includes(faceta(id)?.valor(produto));
  });
}

export function aplicarFiltros(lista, selecao = {}) {
  return lista.filter((produto) => passa(produto, selecao));
}

// Quantos modelos cada opção mostraria, considerando os outros grupos já escolhidos.
export function contarOpcoes(lista, selecao, id) {
  const f = faceta(id);
  const contagem = {};
  for (const produto of lista) {
    if (!passa(produto, selecao, id)) continue;
    const valor = f.valor(produto);
    if (valor) contagem[valor] = (contagem[valor] ?? 0) + 1;
  }
  return contagem;
}

export function alternarOpcao(selecao, id, valor) {
  const atuais = selecao[id] ?? [];
  const novos = atuais.includes(valor) ? atuais.filter((v) => v !== valor) : [...atuais, valor];
  const resultado = { ...selecao, [id]: novos };
  if (!novos.length) delete resultado[id];
  return resultado;
}

export const totalEscolhido = (selecao) => Object.values(selecao).reduce((soma, valores) => soma + valores.length, 0);

// Sem preço vai para o fim nos dois sentidos; empate mantém a ordem do catálogo.
export function ordenarProdutos(lista, ordem = 'destaques') {
  if (ordem === 'destaques') return [...lista];
  const sentido = ordem === 'menor-preco' ? 1 : -1;
  return lista
    .map((produto, indice) => ({ produto, indice, preco: precoFinal(produto) }))
    .sort((a, b) => {
      if (a.preco == null || b.preco == null) return (a.preco == null) - (b.preco == null) || a.indice - b.indice;
      return (a.preco - b.preco) * sentido || a.indice - b.indice;
    })
    .map(({ produto }) => produto);
}
