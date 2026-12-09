// Ícones do assistente de presentes (linha C, "joias que contam a história").
// Ficam num único arquivo SVG com <symbol>; a cor vem das variáveis --icone-* do tema da loja,
// então o mesmo desenho serve para qualquer showroom personalizado.
import { esc } from './componentes.js';

export const ARQUIVO_ICONES = 'midia/icones-presente.svg';

/** Todos os ícones previstos: id do símbolo → o que representa (ver docs/brief-codex-icones-presentes.md). */
export const ICONES_PREVISTOS = Object.freeze({
  'para-mae': 'Mãe',
  'para-par': 'Par romântico',
  'para-amiga': 'Amiga',
  'para-filha': 'Filha ou jovem',
  'para-avo': 'Avó',
  'para-colega': 'Colega de trabalho',
  'para-para-mim': 'Para mim',
  'para-qualquer': 'Ainda não sei',
  'ocasiao-aniversario': 'Aniversário',
  'ocasiao-dia-das-maes': 'Dia das Mães',
  'ocasiao-romantica': 'Data romântica',
  'ocasiao-formatura': 'Formatura',
  'ocasiao-casamento': 'Casamento ou festa',
  'ocasiao-natal': 'Natal',
  'ocasiao-dia-a-dia': 'Só porque sim',
  'ocasiao-qualquer': 'Outra ocasião',
  'orcamento-ate-60': 'Um mimo',
  'orcamento-ate-150': 'Um presente especial',
  'orcamento-ate-250': 'Para marcar o momento',
  'orcamento-ate-400': 'Inesquecível',
  'orcamento-livre': 'Sem limite definido',
});

/**
 * Ícones já desenhados no arquivo SVG. Ao incluir um símbolo novo, acrescente o id aqui;
 * o teste testes/icones-presentes.test.mjs confere se ele existe e segue as regras de cor.
 */
export const ICONES_PRONTOS = new Set([
  'para-mae',
  'para-par',
  'para-amiga',
  'para-filha',
  'para-avo',
  'para-colega',
  'para-para-mim',
  'para-qualquer',
  'ocasiao-aniversario',
  'ocasiao-dia-das-maes',
  'ocasiao-romantica',
  'ocasiao-formatura',
  'ocasiao-casamento',
  'ocasiao-natal',
  'ocasiao-dia-a-dia',
  'ocasiao-qualquer',
  'orcamento-ate-60',
  'orcamento-ate-150',
  'orcamento-ate-250',
  'orcamento-ate-400',
  'orcamento-livre',
]);

/** Enquanto um ícone não estiver pronto, mostra um símbolo neutro (sem emoji). */
export function icone(id, { classe = '' } = {}) {
  if (!ICONES_PRONTOS.has(id)) {
    return `<span class="icone-presente icone-presente--provisorio ${classe}" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" style="fill:var(--icone-fundo);stroke:var(--icone-borda);stroke-width:1"/><path d="M32 22l4 8-4 8-4-8z" style="fill:var(--icone-metal-claro);stroke:var(--icone-metal);stroke-width:1.2"/></svg></span>`;
  }
  return `<span class="icone-presente ${classe}" aria-hidden="true"><svg viewBox="0 0 64 64"><use href="${ARQUIVO_ICONES}#${esc(id)}"/></svg></span>`;
}
