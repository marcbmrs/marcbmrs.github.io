// Regras comerciais do contrato da Etapa 1 (docs/contratos-v1-etapa-1.md).
// Módulo puro: não depende de navegador, armazenamento ou interface.

export const PUBLICACAO = Object.freeze({
  RASCUNHO: 'rascunho',
  PUBLICADO: 'publicado',
  OCULTO: 'oculto',
  ARQUIVADO: 'arquivado',
});

export const DISPONIBILIDADE = Object.freeze({
  DISPONIVEL: 'disponivel',
  INDISPONIVEL: 'indisponivel',
  VENDIDO: 'vendido',
});

export const CATEGORIAS = Object.freeze({
  colar: { singular: 'Colar', plural: 'Colares' },
  brinco: { singular: 'Brinco', plural: 'Brincos' },
  pulseira: { singular: 'Pulseira', plural: 'Pulseiras' },
  anel: { singular: 'Anel', plural: 'Anéis' },
  pingente: { singular: 'Pingente', plural: 'Pingentes' },
  tornozeleira: { singular: 'Tornozeleira', plural: 'Tornozeleiras' },
  piercing: { singular: 'Piercing', plural: 'Piercings' },
});

const ROTULOS_CAMPOS = {
  nome: 'Nome',
  descricao: 'Descrição',
  preco: 'Preço maior que zero',
  categoria: 'Categoria',
  foto: 'Foto principal',
};

export function rotuloCampo(campo) {
  return ROTULOS_CAMPOS[campo] ?? campo;
}

function textoPreenchido(valor) {
  return typeof valor === 'string' && valor.trim().length > 0;
}

export function fotoPrincipal(produto) {
  const fotos = Array.isArray(produto?.fotos) ? produto.fotos : [];
  return fotos.find((f) => f && f.principal && textoPreenchido(f.src)) ?? null;
}

/** Dados mínimos para publicar: nome, descrição, preço > 0, categoria e foto principal. */
export function camposFaltantes(produto) {
  const faltam = [];
  if (!produto || !textoPreenchido(produto.nome)) faltam.push('nome');
  if (!produto || !textoPreenchido(produto.descricao)) faltam.push('descricao');
  if (!produto || !Number.isInteger(produto.precoCentavos) || produto.precoCentavos <= 0) faltam.push('preco');
  if (!produto || !Object.hasOwn(CATEGORIAS, produto.categoria)) faltam.push('categoria');
  if (!fotoPrincipal(produto)) faltam.push('foto');
  return faltam;
}

export function dadosMinimosValidos(produto) {
  return camposFaltantes(produto).length === 0;
}

/** Elegibilidade comercial única: publicado, disponível e com dados mínimos válidos. */
export function elegivel(produto) {
  return Boolean(
    produto &&
      produto.publicacao === PUBLICACAO.PUBLICADO &&
      produto.disponibilidade === DISPONIBILIDADE.DISPONIVEL &&
      dadosMinimosValidos(produto),
  );
}

function resultado(ok, produto, erro, faltam = []) {
  return ok ? { ok: true, produto } : { ok: false, produto, erro, faltam };
}

/** Publicar exige dados mínimos e confirmação explícita. Aceito a partir de rascunho ou oculto. */
export function publicar(produto, { confirmado = false } = {}) {
  if (![PUBLICACAO.RASCUNHO, PUBLICACAO.OCULTO].includes(produto.publicacao)) {
    const erro = produto.publicacao === PUBLICACAO.ARQUIVADO
      ? 'Peça arquivada precisa ser reativada como rascunho antes de publicar.'
      : 'A peça já está publicada.';
    return resultado(false, produto, erro);
  }
  const faltam = camposFaltantes(produto);
  if (faltam.length) {
    return resultado(false, produto, 'Faltam dados mínimos para publicar.', faltam);
  }
  if (!confirmado) {
    return resultado(false, produto, 'A publicação precisa ser confirmada pelo lojista.');
  }
  return resultado(true, { ...produto, publicacao: PUBLICACAO.PUBLICADO });
}

export function ocultar(produto) {
  if (produto.publicacao !== PUBLICACAO.PUBLICADO) {
    return resultado(false, produto, 'Só uma peça publicada pode ser ocultada.');
  }
  return resultado(true, { ...produto, publicacao: PUBLICACAO.OCULTO });
}

export function arquivar(produto) {
  if (![PUBLICACAO.PUBLICADO, PUBLICACAO.OCULTO].includes(produto.publicacao)) {
    return resultado(false, produto, 'Só uma peça publicada ou oculta pode ser arquivada.');
  }
  return resultado(true, { ...produto, publicacao: PUBLICACAO.ARQUIVADO });
}

/** Arquivado volta primeiro a rascunho, para revisão. */
export function reativar(produto) {
  if (produto.publicacao !== PUBLICACAO.ARQUIVADO) {
    return resultado(false, produto, 'Só uma peça arquivada pode ser reativada.');
  }
  return resultado(true, { ...produto, publicacao: PUBLICACAO.RASCUNHO });
}

/** Mudança de disponibilidade não altera a publicação. */
export function definirDisponibilidade(produto, disponibilidade) {
  if (!Object.values(DISPONIBILIDADE).includes(disponibilidade)) {
    return resultado(false, produto, 'Disponibilidade desconhecida.');
  }
  return resultado(true, { ...produto, disponibilidade });
}

/**
 * Edição de dados. Se a peça está publicada, a alteração que remova um dado
 * obrigatório é rejeitada (contrato, transição 5).
 */
export function editar(produto, mudancas) {
  const proibidas = ['id', 'publicacao', 'disponibilidade'];
  const limpas = Object.fromEntries(Object.entries(mudancas).filter(([k]) => !proibidas.includes(k)));
  const novo = { ...produto, ...limpas };
  if (produto.publicacao === PUBLICACAO.PUBLICADO) {
    const faltam = camposFaltantes(novo);
    if (faltam.length) {
      return resultado(false, produto, 'Esta alteração deixaria a peça publicada sem dados mínimos. Oculte a peça antes ou mantenha os dados.', faltam);
    }
  }
  return resultado(true, novo);
}

const formatador = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatarPreco(centavos) {
  return formatador.format(centavos / 100).replace(/ /g, ' ');
}

/** Converte "189,90" ou "189" em centavos inteiros. Retorna null se inválido. */
export function lerPreco(texto) {
  if (typeof texto !== 'string') return null;
  const limpo = texto.trim().replace(/^R\$\s*/i, '').replace(/\./g, '').replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(limpo)) return null;
  return Math.round(Number(limpo) * 100);
}
