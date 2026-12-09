// Lojas da demonstração. O motor é um só (catálogo, fotos, disponibilidade, seleção,
// presentes, links e WhatsApp); cada loja muda só a vitrine: identidade, tom de voz,
// composição do início e textos. A loja vem do atributo data-loja do <body> de cada
// página (index.html = Orvalho, cora.html = Cora).
import { SHOWROOM } from './dados/acervo.js';

/** Textos padrão (tom da Orvalho). Cada loja sobrescreve só o que quiser. */
export const TEXTOS_PADRAO = Object.freeze({
  bannerSelo: '✦ Presente ideal',
  bannerTexto: 'Em 4 perguntas, a gente separa peças que cabem no seu orçamento.',
  perguntaPara: 'Para quem é o presente?',
  perguntaOcasiao: 'Qual é a ocasião?',
  perguntaTipo: 'Que tipo de peça?',
  perguntaOrcamento: 'Quanto quer investir?',
  resultadoVarios: 'Separamos {n} presentes para você',
  resultadoUm: 'Separamos para você',
  dicaAbrir: 'Toque para abrir',
  queroPresente: 'Quero este presente',
});

export const LOJAS = Object.freeze({
  orvalho: { ...SHOWROOM, pagina: 'index.html', bannerAssistente: 'midia/banner/presente-desktop.webp', textos: TEXTOS_PADRAO },
  cora: {
    id: 'cora',
    nome: 'Cora Acessórios',
    assinatura: 'Acessórios pra brilhar do seu jeito',
    recomendacoesHabilitadas: true,
    pagina: 'cora.html',
    bannerAssistente: 'midia/banner/cora-desktop.webp',
    textos: {
      ...TEXTOS_PADRAO,
      bannerSelo: '✨ Presente perfeito',
      bannerTexto: '4 perguntinhas e a gente acha o mimo certo pro seu bolso.',
      perguntaPara: 'Pra quem é o mimo?',
      perguntaOcasiao: 'Qual o motivo da comemoração?',
      perguntaTipo: 'Que tipo de peça combina?',
      perguntaOrcamento: 'Quanto cabe no bolso?',
      resultadoVarios: '{n} mimos escolhidos pra você',
      resultadoUm: 'Um mimo escolhido pra você',
      dicaAbrir: 'Toca pra abrir 🎁',
      queroPresente: 'Quero esse!',
    },
  },
});

export function lojaPorId(id) {
  return LOJAS[id] ?? LOJAS.orvalho;
}

/** Texto da loja com {n} substituído. */
export function texto(loja, chave, valores = {}) {
  const t = loja?.textos?.[chave] ?? TEXTOS_PADRAO[chave] ?? '';
  return t.replace(/\{(\w+)\}/g, (_, k) => String(valores[k] ?? ''));
}
