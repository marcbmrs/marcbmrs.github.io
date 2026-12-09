// Descoberta pública: pesquisa, categorias, coleções e filtros.
// Só produtos elegíveis entram em qualquer lista pública.
import { elegivel, CATEGORIAS } from './regras.js';
import { normalizar } from './texto.js';

export const FAIXAS_PRECO = Object.freeze([
  { id: 'ate-150', rotulo: 'Até R$ 150', min: 0, max: 15000 },
  { id: '150-300', rotulo: 'R$ 150 a R$ 300', min: 15001, max: 30000 },
  { id: 'acima-300', rotulo: 'Acima de R$ 300', min: 30001, max: Infinity },
]);

export const ESTILOS = Object.freeze({
  delicado: 'Delicado',
  classico: 'Clássico',
  marcante: 'Marcante',
  contemporaneo: 'Contemporâneo',
});

export const TONALIDADES = Object.freeze({
  dourado: 'Dourado',
  prateado: 'Prateado',
  rose: 'Rosé',
});

export const ORDENACOES = Object.freeze({
  destaque: 'Destaques',
  'menor-preco': 'Menor preço',
  'maior-preco': 'Maior preço',
});

export function produtosElegiveis(produtos) {
  return produtos.filter(elegivel);
}

function correspondeTexto(produto, termo, colecoesPorId) {
  if (!termo) return true;
  const colecoes = (produto.colecoes ?? []).map((id) => colecoesPorId?.[id]?.nome ?? id);
  const campos = [
    produto.nome,
    produto.descricao,
    CATEGORIAS[produto.categoria]?.singular,
    CATEGORIAS[produto.categoria]?.plural,
    ESTILOS[produto.atributos?.estilo],
    TONALIDADES[produto.atributos?.tonalidade],
    ...colecoes,
  ];
  const alvo = normalizar(campos.filter(Boolean).join(' '));
  return normalizar(termo)
    .split(/\s+/)
    .filter(Boolean)
    .every((palavra) => alvo.includes(palavra));
}

/**
 * filtros: { texto, categoria, colecao, estilo, tonalidade, faixa, ordem }
 */
export function buscar(produtos, filtros = {}, colecoesPorId = {}) {
  const faixa = FAIXAS_PRECO.find((f) => f.id === filtros.faixa);
  const lista = produtosElegiveis(produtos).filter((p) =>
    correspondeTexto(p, filtros.texto, colecoesPorId) &&
    (!filtros.categoria || p.categoria === filtros.categoria) &&
    (!filtros.colecao || (p.colecoes ?? []).includes(filtros.colecao)) &&
    (!filtros.estilo || p.atributos?.estilo === filtros.estilo) &&
    (!filtros.tonalidade || p.atributos?.tonalidade === filtros.tonalidade) &&
    (!faixa || (p.precoCentavos >= faixa.min && p.precoCentavos <= faixa.max)),
  );
  if (filtros.ordem === 'menor-preco') lista.sort((a, b) => a.precoCentavos - b.precoCentavos);
  else if (filtros.ordem === 'maior-preco') lista.sort((a, b) => b.precoCentavos - a.precoCentavos);
  else lista.sort((a, b) => (a.ordem ?? 999) - (b.ordem ?? 999));
  return lista;
}

export function contarPorCategoria(produtos) {
  const contagem = Object.fromEntries(Object.keys(CATEGORIAS).map((c) => [c, 0]));
  for (const p of produtosElegiveis(produtos)) contagem[p.categoria] += 1;
  return contagem;
}
