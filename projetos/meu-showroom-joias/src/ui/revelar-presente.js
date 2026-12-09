// Resultado do assistente de presentes revelado uma sugestão por vez: cada uma vem numa
// caixa de presente que abre (tampa sobe, brilhos, a joia aparece). O estado fica em
// memória por combinação de respostas, então adicionar à seleção (que redesenha a página)
// não fecha de novo as caixas já abertas. Com movimento reduzido, abre sem animação.

const estados = new Map();
const ABERTURA_MS = 820;

export function estadoRevelacao(chave) {
  if (!estados.has(chave)) estados.set(chave, { atual: 0, abertas: new Set() });
  return estados.get(chave);
}

function contexto(el) {
  const secao = el.closest('[data-revelar]');
  return secao ? { secao, estado: estadoRevelacao(secao.dataset.revelar) } : null;
}

function itens(secao) {
  return [...secao.querySelectorAll('.caixa-presente')];
}

function atualizarTrilha(secao, estado) {
  secao.querySelectorAll('.revelar__marco').forEach((m) => {
    const i = Number(m.dataset.indice);
    m.toggleAttribute('aria-current', i === estado.atual);
    m.classList.toggle('revelar__marco--aberto', estado.abertas.has(i));
  });
  const resumo = secao.querySelector('.revelar__resumo');
  const todas = estado.abertas.size >= itens(secao).length;
  if (resumo) resumo.hidden = !todas;
  const pular = secao.querySelector('.revelar__pular');
  if (pular) pular.hidden = todas;
}

function marcarAberta(item, estado) {
  const i = Number(item.dataset.indice);
  estado.abertas.add(i);
  item.dataset.estado = 'aberta';
}

function focarTitulo(item) {
  item.querySelector('.caixa-presente__nome')?.focus({ preventScroll: true });
}

export function abrirPresente(botao) {
  const ctx = contexto(botao);
  const item = botao.closest('.caixa-presente');
  if (!ctx || !item || item.dataset.estado !== 'fechada') return;
  const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduzido) {
    marcarAberta(item, ctx.estado);
    atualizarTrilha(ctx.secao, ctx.estado);
    focarTitulo(item);
    return;
  }
  item.dataset.estado = 'abrindo';
  setTimeout(() => {
    marcarAberta(item, ctx.estado);
    item.classList.add('recem-aberta');
    atualizarTrilha(ctx.secao, ctx.estado);
    focarTitulo(item);
    setTimeout(() => item.classList.remove('recem-aberta'), 1200);
  }, ABERTURA_MS);
}

export function irParaPresente(botao) {
  const ctx = contexto(botao);
  if (!ctx) return;
  const lista = itens(ctx.secao);
  const destino = Math.max(0, Math.min(lista.length - 1, Number(botao.dataset.indice)));
  ctx.estado.atual = destino;
  lista.forEach((it, i) => { it.hidden = i !== destino; });
  atualizarTrilha(ctx.secao, ctx.estado);
  const alvo = lista[destino];
  const topo = ctx.secao.getBoundingClientRect().top;
  if (topo < 0) ctx.secao.scrollIntoView({ block: 'start', behavior: 'smooth' });
  (alvo.dataset.estado === 'aberta' ? alvo.querySelector('.caixa-presente__nome') : alvo.querySelector('.caixa'))?.focus({ preventScroll: true });
}

export function revelarTodos(botao) {
  const ctx = contexto(botao);
  if (!ctx) return;
  itens(ctx.secao).forEach((it) => marcarAberta(it, ctx.estado));
  atualizarTrilha(ctx.secao, ctx.estado);
  const resumo = ctx.secao.querySelector('.revelar__resumo');
  resumo?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  resumo?.querySelector('h2')?.focus({ preventScroll: true });
}
