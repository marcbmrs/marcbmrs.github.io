// Sugestões de peças complementares.
// Ordem do contrato: listas manuais e regra automática geram candidatos;
// vetos do lojista são removidos; a elegibilidade comercial é aplicada por último.
import { elegivel } from './regras.js';

const ESTILOS_COMPATIVEIS = {
  delicado: ['delicado', 'classico'],
  classico: ['classico', 'delicado', 'marcante'],
  marcante: ['marcante', 'classico', 'contemporaneo'],
  contemporaneo: ['contemporaneo', 'marcante'],
};

function vetado(a, b) {
  return (a.recomendacoes?.vetos ?? []).includes(b.id) || (b.recomendacoes?.vetos ?? []).includes(a.id);
}

/** Regra automática: categoria complementar, mesma tonalidade e estilo compatível. */
export function compativelPorRegra(base, outro) {
  if (base.id === outro.id || base.categoria === outro.categoria) return false;
  const ta = base.atributos?.tonalidade;
  const tb = outro.atributos?.tonalidade;
  if (!ta || ta !== tb) return false;
  const ea = base.atributos?.estilo;
  const eb = outro.atributos?.estilo;
  return Boolean(ea && eb && (ESTILOS_COMPATIVEIS[ea] ?? []).includes(eb));
}

function pontuar(base, outro) {
  let pontos = 0;
  if (base.atributos?.estilo === outro.atributos?.estilo) pontos += 2;
  const colecoesBase = new Set(base.colecoes ?? []);
  if ((outro.colecoes ?? []).some((c) => colecoesBase.has(c))) pontos += 3;
  return pontos;
}

/**
 * @param base produto atual (pode estar indisponível; sugestões continuam filtradas)
 * @param produtos todos os produtos do mesmo showroom
 * @param opcoes { habilitadoNoShowroom = true, limite = 4 }
 */
export function sugerirComplementos(base, produtos, { habilitadoNoShowroom = true, limite = 4 } = {}) {
  if (!base || !habilitadoNoShowroom || base.recomendacoes?.desabilitadas) return [];
  const porId = new Map(produtos.map((p) => [p.id, p]));

  const manuais = (base.recomendacoes?.manuais ?? []).map((id) => porId.get(id)).filter(Boolean);
  const automaticos = produtos
    .filter((p) => compativelPorRegra(base, p))
    .sort((a, b) => pontuar(base, b) - pontuar(base, a) || (a.ordem ?? 999) - (b.ordem ?? 999));

  const vistos = new Set([base.id]);
  const candidatos = [];
  for (const p of [...manuais, ...automaticos]) {
    if (vistos.has(p.id)) continue;
    vistos.add(p.id);
    candidatos.push(p);
  }

  return candidatos
    .filter((p) => !vetado(base, p))
    .filter(elegivel)
    .slice(0, limite);
}

/**
 * Sugestões para a seleção inteira ("Completa o seu conjunto"): alterna os complementos de
 * cada peça escolhida (a mais recente primeiro), sem repetir nem sugerir o que já está na
 * seleção. Se faltar, completa com peças disponíveis de categorias que ainda não estão nela.
 */
export function sugerirParaSelecao(ids, produtos, { habilitadoNoShowroom = true, limite = 8 } = {}) {
  const porId = new Map(produtos.map((p) => [p.id, p]));
  const escolhidas = ids.map((id) => porId.get(id)).filter(Boolean);
  if (!escolhidas.length) return [];
  const jaTem = new Set(ids);
  const saida = [];
  const incluir = (p) => {
    if (saida.length < limite && !jaTem.has(p.id)) { jaTem.add(p.id); saida.push(p); }
  };

  const listas = [...escolhidas].reverse()
    .map((p) => sugerirComplementos(p, produtos, { habilitadoNoShowroom, limite: limite + ids.length }));
  for (let i = 0; saida.length < limite && listas.some((l) => i < l.length); i += 1) {
    for (const l of listas) if (l[i]) incluir(l[i]);
  }

  if (saida.length < limite && habilitadoNoShowroom) {
    const categorias = new Set(escolhidas.map((p) => p.categoria));
    produtos
      .filter((p) => elegivel(p) && !categorias.has(p.categoria))
      .sort((a, b) => (a.ordem ?? 999) - (b.ordem ?? 999))
      .forEach(incluir);
  }
  return saida;
}
