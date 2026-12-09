// Conjuntos e seleção: resolve uma lista de identificadores com os dados atuais.
// Não cria kit, desconto, reserva ou pedido.
import { projecaoPublica, SITUACAO } from './apresentacao-publica.js';

export const LIMITE_ITENS = 12;
const PADRAO_ID = /^[a-z0-9][a-z0-9-]{0,63}$/;

export function idValido(id) {
  return typeof id === 'string' && PADRAO_ID.test(id);
}

/** Limpa a lista: só IDs válidos, sem repetição, no máximo LIMITE_ITENS, preservando a ordem. */
export function normalizarIds(ids) {
  const vistos = new Set();
  const saida = [];
  for (const id of ids ?? []) {
    if (!idValido(id) || vistos.has(id)) continue;
    vistos.add(id);
    saida.push(id);
    if (saida.length >= LIMITE_ITENS) break;
  }
  return saida;
}

/**
 * Resolve cada lugar do conjunto com o estado atual. Os lugares são preservados:
 * peças inelegíveis não são substituídas nem removidas silenciosamente.
 * Um ID desconhecido (inclusive de outro showroom) vira marcador genérico.
 */
export function resolverConjunto(ids, produtos) {
  const porId = new Map(produtos.map((p) => [p.id, p]));
  const itens = normalizarIds(ids).map((id) => projecaoPublica(porId.get(id), id));
  const elegiveis = itens.filter((i) => i.situacao === SITUACAO.DISPONIVEL);
  const totalCentavos = elegiveis.reduce((soma, i) => soma + i.precoCentavos, 0);
  return {
    itens,
    elegiveis,
    totalCentavos,
    possuiIndisponiveis: elegiveis.length < itens.length,
    podeEnviar: elegiveis.length > 0,
  };
}
