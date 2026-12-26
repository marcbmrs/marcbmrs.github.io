// Regras puras da prévia: nada aqui toca na página. Testes em tests/logica.test.js.
import { APARELHOS, MODALIDADES } from './dados.js'

export const PASSOS = ['aparelho', 'problema', 'atendimento', 'local', 'revisao']
export const FOLHAS = ['sobre', 'garantia', 'como-funciona', 'regiao', 'duvidas', 'contato']
export const LIMITES = { detalhe: 240, cidade: 60, bairro: 60 }

export const pedidoVazio = () => ({ aparelho: null, problema: null, detalhe: '', atendimento: null, cidade: '', bairro: '' })

export const aparelhoPorId = id => APARELHOS.find(a => a.id === id) || null
export const modalidadePorId = id => MODALIDADES.find(m => m.id === id) || null
export function problemaPorId(aparelhoId, problemaId) {
  const a = aparelhoPorId(aparelhoId)
  return (a && a.problemas.find(p => p.id === problemaId)) || null
}

// Tudo o que a pessoa digita é tratado como texto simples: sem quebras, sem caracteres de
// controle, sem os invisíveis que invertem a direção do texto, com tamanho limitado.
export function limparTexto(valor, max = 240) {
  if (typeof valor !== 'string') return ''
  const limpo = valor
    .replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return Array.from(limpo).slice(0, max).join('').trim()
}

// Aceita qualquer objeto (por exemplo, o que estava guardado na sessão) e devolve um pedido coerente.
export function normalizarPedido(bruto) {
  const p = pedidoVazio()
  if (!bruto || typeof bruto !== 'object') return p
  if (aparelhoPorId(bruto.aparelho)) p.aparelho = bruto.aparelho
  if (p.aparelho && problemaPorId(p.aparelho, bruto.problema)) p.problema = bruto.problema
  if (modalidadePorId(bruto.atendimento)) p.atendimento = bruto.atendimento
  p.detalhe = limparTexto(bruto.detalhe, LIMITES.detalhe)
  p.cidade = limparTexto(bruto.cidade, LIMITES.cidade)
  p.bairro = limparTexto(bruto.bairro, LIMITES.bairro)
  return p
}

// Escolher de novo o mesmo aparelho não muda nada. Trocar de aparelho mantém atendimento, cidade
// e bairro, mas zera o problema e o detalhe: eles descreviam o aparelho anterior e precisam ser
// confirmados de novo (um "barulho ao centrifugar" não pode acompanhar uma geladeira).
export function definirAparelho(pedido, id) {
  const p = normalizarPedido(pedido)
  if (!aparelhoPorId(id) || p.aparelho === id) return p
  return { ...p, aparelho: id, problema: null, detalhe: '' }
}

export function passoCompleto(pedido, passo) {
  const p = normalizarPedido(pedido)
  if (passo === 'aparelho') return !!p.aparelho
  if (passo === 'problema') return !!p.problema
  if (passo === 'atendimento') return !!p.atendimento
  if (passo === 'local') return p.cidade.length >= 2
  return false
}
export const pedidoCompleto = pedido => PASSOS.slice(0, 4).every(s => passoCompleto(pedido, s))

// Até onde a pessoa pode ir: o passo pedido, ou o primeiro que ainda falta antes dele.
export function passoPermitido(pedido, passo) {
  const alvo = PASSOS.includes(passo) ? PASSOS.indexOf(passo) : 0
  for (let i = 0; i < alvo; i++) if (!passoCompleto(pedido, PASSOS[i])) return PASSOS[i]
  return PASSOS[alvo]
}

export function interpretarRota(hash) {
  const rota = String(hash || '').replace(/^#/, '')
  if (rota === 'pedido') return { tela: 'pedido', passo: 'aparelho' }
  if (rota.startsWith('pedido/')) {
    const passo = rota.slice(7)
    return { tela: 'pedido', passo: PASSOS.includes(passo) ? passo : 'aparelho' }
  }
  if (FOLHAS.includes(rota)) return { tela: 'folha', folha: rota }
  return { tela: 'inicio' }
}

// Linhas do resumo, usadas na revisão e na mensagem.
export function linhasDoPedido(pedido) {
  const p = normalizarPedido(pedido)
  const linhas = []
  const a = aparelhoPorId(p.aparelho)
  if (a) linhas.push({ passo: 'aparelho', rotulo: 'Aparelho', valor: a.nome })
  const pr = problemaPorId(p.aparelho, p.problema)
  if (pr) linhas.push({ passo: 'problema', rotulo: 'Problema', valor: pr.nome })
  if (p.detalhe) linhas.push({ passo: 'problema', rotulo: 'Detalhes', valor: p.detalhe })
  const m = modalidadePorId(p.atendimento)
  if (m) linhas.push({ passo: 'atendimento', rotulo: 'Atendimento', valor: m.naMensagem })
  if (p.cidade) linhas.push({ passo: 'local', rotulo: 'Cidade', valor: p.cidade })
  if (p.bairro) linhas.push({ passo: 'local', rotulo: 'Bairro', valor: p.bairro })
  return linhas
}

export const SAUDACAO = 'Olá! Conheci a Digital Consertos pelo site e gostaria de solicitar um atendimento.'
export const FECHO = 'Gostaria de combinar uma avaliação.'

export function montarMensagem(pedido) {
  const linhas = linhasDoPedido(pedido).map(l => `${l.rotulo}: ${l.valor}`)
  return [SAUDACAO, linhas.join('\n'), FECHO].filter(Boolean).join('\n\n')
}

export const mensagemDireta = () => 'Olá! Conheci a Digital Consertos pelo site e gostaria de falar sobre um conserto.'

// Número em E.164 só com dígitos: 55 + DDD (2) + número (8 ou 9).
export const whatsappValido = numero => typeof numero === 'string' && /^55[1-9]\d(?:\d{8}|9\d{8})$/.test(numero)

// null enquanto o destino não estiver configurado: a página fica em modo de demonstração.
export function linkWhatsapp(numero, mensagem) {
  if (!whatsappValido(numero)) return null
  return `https://wa.me/${numero}?text=${encodeURIComponent(String(mensagem || ''))}`
}
