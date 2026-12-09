// Projeção pública de uma peça, conforme a tabela "Apresentação pública por estado".
// Nunca inclui campos internos (referência, fornecedor, nota operacional).
import { PUBLICACAO, DISPONIBILIDADE, elegivel, dadosMinimosValidos } from './regras.js';

export const SITUACAO = Object.freeze({
  DISPONIVEL: 'disponivel',
  INDISPONIVEL: 'indisponivel',
  VENDIDO: 'vendido',
  GENERICA: 'generica',
});

export function situacaoPublica(produto) {
  if (!produto || produto.publicacao !== PUBLICACAO.PUBLICADO || !dadosMinimosValidos(produto)) {
    return SITUACAO.GENERICA;
  }
  if (elegivel(produto)) return SITUACAO.DISPONIVEL;
  if (produto.disponibilidade === DISPONIBILIDADE.VENDIDO) return SITUACAO.VENDIDO;
  return SITUACAO.INDISPONIVEL;
}

/** Retorna somente o que pode ser exibido publicamente para o estado atual. */
export function projecaoPublica(produto, idSolicitado = produto?.id) {
  const situacao = situacaoPublica(produto);
  if (situacao === SITUACAO.GENERICA) {
    return { id: idSolicitado, situacao };
  }
  const atributos = produto.atributos ?? {};
  return {
    id: produto.id,
    situacao,
    nome: produto.nome,
    descricao: produto.descricao,
    precoCentavos: produto.precoCentavos,
    categoria: produto.categoria,
    colecoes: [...(produto.colecoes ?? [])],
    fotos: (produto.fotos ?? []).map(({ src, alt, principal, uso }) => ({ src, alt, principal: Boolean(principal), uso: Boolean(uso) })),
    atributos: { estilo: atributos.estilo, tonalidade: atributos.tonalidade },
    caracteristicas: (produto.caracteristicas ?? [])
      .filter((c) => c && c.confirmado)
      .map(({ rotulo, valor }) => ({ rotulo, valor })),
  };
}
