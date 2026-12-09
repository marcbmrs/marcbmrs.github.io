// Estado da simulação de cadastro: converte o formulário em produto e aplica as regras do contrato.
import { lerPreco, editar, publicar, ocultar, arquivar, reativar, definirDisponibilidade, fotoPrincipal } from '../dominio/regras.js';

function texto(valor, max) {
  return String(valor ?? '').trim().slice(0, max);
}

function lista(valor) {
  return Array.isArray(valor) ? valor.filter((v) => typeof v === 'string') : [];
}

/** Converte os valores do formulário em campos de produto (sem estado de publicação). */
export function camposDoFormulario(valores, atual) {
  const nome = texto(valores.nome, 80);
  const srcAtual = fotoPrincipal(atual)?.src;
  let fotos = [];
  if (valores.foto && valores.foto === srcAtual) fotos = atual.fotos;
  else if (valores.foto) fotos = [{ src: valores.foto, alt: `${nome || 'Peça'}, imagem de exemplo`, principal: true }];

  return {
    nome,
    descricao: texto(valores.descricao, 600),
    precoCentavos: lerPreco(String(valores.preco ?? '')) ?? 0,
    categoria: valores.categoria || '',
    fotos,
    atributos: { ...(atual?.atributos ?? {}), estilo: valores.estilo || undefined, tonalidade: valores.tonalidade || undefined },
    presente: { ocasioes: lista(valores.ocasioes), destinatarios: lista(valores.destinatarios), porque: texto(valores.porque, 160) || undefined },
    interno: { ...(atual?.interno ?? {}), referencia: texto(valores.referencia, 40), fornecedor: texto(valores.fornecedor, 60) },
  };
}

function novoProduto(id) {
  return {
    id,
    ordem: 1000,
    publicacao: 'rascunho',
    disponibilidade: 'disponivel',
    colecoes: [],
    caracteristicas: [],
    recomendacoes: { manuais: [], vetos: [], desabilitadas: false },
    fotos: [],
    atributos: {},
    presente: { ocasioes: [], destinatarios: [] },
    interno: {},
  };
}

/**
 * Salva (e opcionalmente publica) a partir do formulário.
 * Se a publicação falhar, nada é gravado e os campos faltantes são retornados.
 */
export function salvarFormulario(repo, { id, valores, intencao, confirmado }) {
  const nova = id === 'nova';
  const atual = nova ? novoProduto(repo.criarIdLocal()) : repo.obter(id);
  if (!atual) return { ok: false, erro: 'Peça não encontrada.' };

  const editado = editar(atual, camposDoFormulario(valores, atual));
  if (!editado.ok) return editado;

  let final = editado.produto;
  if (intencao === 'publicar') {
    const publicado = publicar(final, { confirmado });
    if (!publicado.ok) return publicado;
    final = publicado.produto;
  }
  if (!repo.salvar(final)) return { ok: false, erro: 'Não foi possível salvar neste navegador.' };
  return { ok: true, produto: final };
}

const OPERACOES = {
  ocultar,
  arquivar,
  reativar,
  vendido: (p) => definirDisponibilidade(p, 'vendido'),
  indisponivel: (p) => definirDisponibilidade(p, 'indisponivel'),
  disponivel: (p) => definirDisponibilidade(p, 'disponivel'),
};

export function aplicarOperacao(repo, id, operacao) {
  const atual = repo.obter(id);
  const fn = OPERACOES[operacao];
  if (!atual || !fn) return { ok: false, erro: 'Operação indisponível.' };
  const r = fn(atual);
  if (r.ok && !repo.salvar(r.produto)) return { ok: false, erro: 'Não foi possível salvar neste navegador.' };
  return r;
}
