// Assistente de presentes: destinatário, ocasião, tipo de peça, orçamento e estilo.
// Usa apenas peças elegíveis e respeita o orçamento com o preço atual.
import { elegivel, CATEGORIAS } from './regras.js';
import { ESTILOS } from './catalogo.js';
import { sugerirComplementos } from './recomendacoes.js';

export const DESTINATARIOS = Object.freeze({
  mae: 'Mãe',
  par: 'Par romântico',
  amiga: 'Amiga',
  filha: 'Filha ou jovem',
  avo: 'Avó',
  colega: 'Colega de trabalho',
  'para-mim': 'Para mim',
});

export const OCASIOES = Object.freeze({
  aniversario: 'Aniversário',
  'dia-das-maes': 'Dia das Mães',
  romantica: 'Data romântica',
  formatura: 'Formatura',
  casamento: 'Casamento ou festa',
  natal: 'Natal',
  'dia-a-dia': 'Só porque sim',
});

/** Até quanto acima do orçamento o upgrade "inesquecível" pode ir (1,8 = até 80% a mais). */
export const TETO_INESQUECIVEL = 1.8;

export const ORCAMENTOS = Object.freeze([
  { id: 'ate-60', rotulo: 'Até R$ 60', max: 6000 },
  { id: 'ate-150', rotulo: 'Até R$ 150', max: 15000 },
  { id: 'ate-250', rotulo: 'Até R$ 250', max: 25000 },
  { id: 'ate-400', rotulo: 'Até R$ 400', max: 40000 },
  { id: 'livre', rotulo: 'Sem limite definido', max: Infinity },
]);

/**
 * criterios: { destinatario, ocasiao, categoria, orcamento (id de ORCAMENTOS), estilo }
 * Ocasião, categoria, orçamento e estilo filtram; destinatário ordena (e não exclui peças).
 */
export function sugerirPresentes(produtos, criterios = {}, { limite = 8 } = {}) {
  const orcamento = ORCAMENTOS.find((o) => o.id === criterios.orcamento) ?? ORCAMENTOS.at(-1);
  const resultados = produtos
    .filter(elegivel)
    .filter((p) => p.precoCentavos <= orcamento.max)
    .filter((p) => !criterios.ocasiao || (p.presente?.ocasioes ?? []).includes(criterios.ocasiao))
    .filter((p) => !criterios.categoria || p.categoria === criterios.categoria)
    .filter((p) => !criterios.estilo || p.atributos?.estilo === criterios.estilo)
    .map((p) => ({
      produto: p,
      pontos: criterios.destinatario && (p.presente?.destinatarios ?? []).includes(criterios.destinatario) ? 2 : 0,
    }))
    .sort((a, b) => b.pontos - a.pontos || (a.produto.ordem ?? 999) - (b.produto.ordem ?? 999))
    .slice(0, limite)
    .map(({ produto, pontos }) => ({ produto, indicadaPara: pontos > 0 }));

  return { resultados, orcamentoMaxCentavos: orcamento.max };
}

export function descreverCriterios(criterios) {
  const partes = [];
  if (criterios.destinatario) partes.push(`para ${DESTINATARIOS[criterios.destinatario]?.toLowerCase()}`);
  if (criterios.ocasiao) partes.push(OCASIOES[criterios.ocasiao]?.toLowerCase());
  if (criterios.categoria) partes.push(CATEGORIAS[criterios.categoria]?.plural.toLowerCase());
  const orc = ORCAMENTOS.find((o) => o.id === criterios.orcamento);
  if (orc && orc.max !== Infinity) partes.push(orc.rotulo.replace('Até', 'até'));
  if (criterios.estilo) partes.push(`estilo ${ESTILOS[criterios.estilo]?.toLowerCase() ?? ''}`);
  return partes.filter(Boolean).join(' · ');
}

/**
 * Pergunta "Que tipo de peça?": tipos com peças disponíveis para a ocasião escolhida (qualquer orçamento).
 * Com destinatário definido, só entram tipos que a loja indica para ele (ex.: piercing não aparece para
 * avó); se isso deixar menos de 2 tipos, mostra todos os que têm peças, para a pergunta não ficar vazia.
 * Retorna [{ categoria, quantidade, exemplo }] na ordem de CATEGORIAS.
 */
export function tiposParaPresente(produtos, criterios = {}) {
  const base = sugerirPresentes(produtos, { ...criterios, categoria: '', orcamento: 'livre', estilo: '' }, { limite: Infinity }).resultados;
  const montar = (filtro) => Object.keys(CATEGORIAS)
    .map((categoria) => {
      const daCategoria = base.filter((r) => r.produto.categoria === categoria);
      return { categoria, quantidade: daCategoria.length, exemplo: (daCategoria.find((r) => r.indicadaPara) ?? daCategoria[0])?.produto ?? null, indicadas: daCategoria.filter((r) => r.indicadaPara).length };
    })
    .filter(filtro);
  const comPecas = montar((t) => t.quantidade > 0);
  if (!criterios.destinatario) return comPecas;
  const indicados = comPecas.filter((t) => t.indicadas > 0);
  return indicados.length >= 2 ? indicados : comPecas;
}

/** Quantas peças elegíveis cada faixa de orçamento oferece para os critérios já escolhidos. */
export function contarPorOrcamento(produtos, criterios = {}) {
  return Object.fromEntries(ORCAMENTOS.map((o) => [
    o.id,
    sugerirPresentes(produtos, { ...criterios, orcamento: o.id }, { limite: Infinity }).resultados.length,
  ]));
}

/**
 * Resultado do assistente no formato "Separamos para você":
 * - principal: a mais indicada (destinatário primeiro, depois a ordem da loja);
 * - maisMarcante: upgrade "inesquecível"; pode passar do orçamento até TETO_INESQUECIVEL × o orçamento (acimaDoOrcamento: true);
 * - maisEmConta: a de menor preço;
 * - complementos: peças que combinam com a principal e que, todas somadas a ela, cabem no orçamento.
 * Tudo vem só de peças elegíveis, com o preço atual. Só o upgrade pode passar do orçamento.
 */
export function montarSugestaoPresente(produtos, criterios = {}, { habilitadoNoShowroom = true } = {}) {
  const { resultados, orcamentoMaxCentavos } = sugerirPresentes(produtos, criterios, { limite: Infinity });
  if (!resultados.length) return { principal: null, maisMarcante: null, maisEmConta: null, complementos: [], outras: [], total: 0, orcamentoMaxCentavos };

  // Havendo peças indicadas ao destinatário, as alternativas também saem delas. Sem nenhuma no orçamento,
  // ficam só os tipos de peça que a loja indica para ele em alguma faixa (ex.: nada de piercing para avó).
  let base = resultados.filter((r) => r.indicadaPara);
  if (!base.length && criterios.destinatario) {
    const tipos = new Set(sugerirPresentes(produtos, { ...criterios, orcamento: 'livre', estilo: '' }, { limite: Infinity }).resultados
      .filter((r) => r.indicadaPara).map((r) => r.produto.categoria));
    base = resultados.filter((r) => tipos.has(r.produto.categoria));
  }
  if (!base.length) base = resultados;
  const principal = base[0];
  const porPreco = [...base].sort((a, b) => a.produto.precoCentavos - b.produto.precoCentavos);
  const caro = porPreco.at(-1);
  const barato = porPreco[0];
  // "Inesquecível": como no projeto Lumertz, pode passar do orçamento (decisão de Marcos, 2026-12-09),
  // mas com teto de 1,8× o orçamento e sempre marcado como acima dele. Sem peça acima, usa a mais cara dentro.
  let maisMarcante = null;
  if (Number.isFinite(orcamentoMaxCentavos)) {
    const teto = Math.round(orcamentoMaxCentavos * TETO_INESQUECIVEL);
    const acima = sugerirPresentes(produtos, { ...criterios, orcamento: 'livre' }, { limite: Infinity }).resultados
      .filter((r) => r.produto.precoCentavos > orcamentoMaxCentavos && r.produto.precoCentavos <= teto)
      .sort((a, b) => Number(b.indicadaPara) - Number(a.indicadaPara) || b.produto.precoCentavos - a.produto.precoCentavos);
    if (acima.length) maisMarcante = { ...acima[0], acimaDoOrcamento: true };
  }
  if (!maisMarcante && caro.produto.precoCentavos > principal.produto.precoCentavos) maisMarcante = { ...caro, acimaDoOrcamento: false };
  const maisEmConta = barato.produto.precoCentavos < principal.produto.precoCentavos && barato.produto.id !== maisMarcante?.produto.id ? barato : null;

  // Escolhe complementos enquanto o total (sugestão + complementos) couber no orçamento.
  let sobra = orcamentoMaxCentavos - principal.produto.precoCentavos;
  const complementos = [];
  for (const p of sugerirComplementos(principal.produto, produtos, { habilitadoNoShowroom, limite: 12 })) {
    if (complementos.length === 3) break;
    if (p.precoCentavos <= sobra) {
      complementos.push(p);
      sobra -= p.precoCentavos;
    }
  }

  const usados = new Set([principal, maisMarcante, maisEmConta].filter(Boolean).map((r) => r.produto.id));
  const outras = resultados.filter((r) => !usados.has(r.produto.id));
  return { principal, maisMarcante, maisEmConta, complementos, outras, total: resultados.length, orcamentoMaxCentavos };
}

/** Como o destinatário e a ocasião aparecem dentro de uma frase de motivo. */
const PARA_QUEM_FRASE = Object.freeze({
  mae: 'mães', par: 'o seu amor', amiga: 'amigas', filha: 'filhas e jovens', avo: 'avós',
  colega: 'colegas de trabalho', 'para-mim': 'quem quer se dar um mimo',
});
const OCASIAO_FRASE = Object.freeze({
  aniversario: 'aniversários', 'dia-das-maes': 'o Dia das Mães', romantica: 'datas românticas',
  formatura: 'formaturas', casamento: 'casamentos e festas', natal: 'o Natal', 'dia-a-dia': 'presentear sem data marcada',
});

export const PAPEIS_PRESENTE = Object.freeze({
  certeira: 'A certeira',
  surpreender: 'Para surpreender',
  'em-conta': 'Mais em conta',
  outra: 'Outro caminho',
});

function reais(centavos) {
  return `R$ ${Math.round(centavos / 100).toLocaleString('pt-BR')}`;
}

function juntar(partes) {
  return partes.length < 2 ? (partes[0] ?? '') : `${partes.slice(0, -1).join(', ')} e ${partes.at(-1)}`;
}

/**
 * Motivos da escolha, só a partir de dados cadastrados (destinatários e ocasiões indicados
 * pela loja, preço atual, estilo) e do papel da peça entre as sugestões. Nada é inventado:
 * sem dado, sem motivo. O texto livre "porque" vem do cadastro (revisado pela loja).
 */
export function motivosDoPresente(produto, criterios, { papel, orcamentoMaxCentavos = Infinity, total = 0 } = {}) {
  const motivos = [];
  if (papel === 'certeira' && total > 1 && produto.presente?.destinatarios?.includes(criterios.destinatario)) motivos.push(`é a mais indicada entre as ${total} opções`);
  if (papel === 'surpreender') motivos.push('é a mais marcante que encontramos');
  if (papel === 'em-conta') motivos.push('é a de menor preço da seleção');
  if (criterios.destinatario && (produto.presente?.destinatarios ?? []).includes(criterios.destinatario)) {
    motivos.push(`a loja indica para ${PARA_QUEM_FRASE[criterios.destinatario]}`);
  }
  if (Number.isFinite(orcamentoMaxCentavos)) {
    const dif = orcamentoMaxCentavos - produto.precoCentavos;
    if (dif < 0) motivos.push(`passa ${reais(-dif)} do seu orçamento`);
    else motivos.push(dif >= 1000 ? `cabe no orçamento com ${reais(dif)} de folga` : 'cabe no seu orçamento');
  }
  if (criterios.ocasiao && (produto.presente?.ocasioes ?? []).includes(criterios.ocasiao)) {
    motivos.push(`é pensada para ${OCASIAO_FRASE[criterios.ocasiao]}`);
  }
  if (!criterios.estilo && produto.atributos?.estilo && ESTILOS[produto.atributos.estilo]) {
    motivos.push(`tem estilo ${ESTILOS[produto.atributos.estilo].toLowerCase()}`);
  }
  const usados = motivos.slice(0, 3);
  return {
    motivos: usados,
    frase: usados.length ? `${juntar(usados).replace(/^./, (c) => c.toUpperCase())}.` : '',
    daLoja: produto.presente?.porque?.trim() || '',
  };
}

/**
 * Até 3 sugestões diferentes para revelar uma a uma: a certeira, a que surpreende (pode passar
 * do orçamento, sempre marcada) e a mais em conta. Faltando alguma, completa com outra peça
 * elegível, de preferência de outro tipo ou estilo, para as três não parecerem iguais.
 */
export function escolherPresentes(produtos, criterios = {}, opcoes = {}) {
  const s = montarSugestaoPresente(produtos, criterios, opcoes);
  if (!s.principal) return { ...s, escolhas: [] };
  const escolhas = [{ papel: 'certeira', ...s.principal }];
  if (s.maisMarcante) escolhas.push({ papel: 'surpreender', ...s.maisMarcante });
  if (s.maisEmConta) escolhas.push({ papel: 'em-conta', ...s.maisEmConta });
  const restantes = [...s.outras];
  while (escolhas.length < 3 && restantes.length) {
    const cats = new Set(escolhas.map((e) => e.produto.categoria));
    const ests = new Set(escolhas.map((e) => e.produto.atributos?.estilo));
    const candidatas = [
      (r) => r.indicadaPara && !cats.has(r.produto.categoria),
      (r) => r.indicadaPara && !ests.has(r.produto.atributos?.estilo),
      (r) => !cats.has(r.produto.categoria),
      () => true,
    ];
    const i = candidatas.map((f) => restantes.findIndex(f)).find((x) => x >= 0);
    escolhas.push({ papel: 'outra', ...restantes.splice(i, 1)[0] });
  }
  // Ordem de revelação: certeira, surpresa, em conta (as "outras" no fim).
  const ordem = ['certeira', 'surpreender', 'em-conta', 'outra'];
  escolhas.sort((a, b) => ordem.indexOf(a.papel) - ordem.indexOf(b.papel));
  const ids = new Set(escolhas.map((e) => e.produto.id));
  return {
    ...s,
    outras: s.outras.filter((r) => !ids.has(r.produto.id)),
    escolhas: escolhas.map((e) => ({
      ...e,
      rotulo: PAPEIS_PRESENTE[e.papel],
      ...motivosDoPresente(e.produto, criterios, { papel: e.papel, orcamentoMaxCentavos: s.orcamentoMaxCentavos, total: s.total }),
    })),
  };
}
