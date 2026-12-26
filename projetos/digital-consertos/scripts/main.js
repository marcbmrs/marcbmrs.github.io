// Interações da prévia. As regras ficam em logica.js; os dados, em dados.js e config.js.
import { CONFIG } from './config.js'
import { CIDADE_ATALHO } from './dados.js'
import * as L from './logica.js'

const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const raiz = document.documentElement
const parametros = new URLSearchParams(location.search)

const semMovimento = parametros.get('mov') === '0' || matchMedia('(prefers-reduced-motion: reduce)').matches
raiz.classList.toggle('sem-movimento', semMovimento)

/* ---------- pedido guardado só nesta aba ---------- */
const CHAVE = 'digital-consertos:pedido'
function ler() {
  try { return L.normalizarPedido(JSON.parse(sessionStorage.getItem(CHAVE))) } catch { return L.pedidoVazio() }
}
let pedido = ler()
function guardar(novo) {
  pedido = L.normalizarPedido(novo)
  try { sessionStorage.setItem(CHAVE, JSON.stringify(pedido)) } catch { /* sem armazenamento: segue só na memória */ }
}
const toque = () => { try { navigator.vibrate && navigator.vibrate(8) } catch { /* sem vibração */ } }
// Marca a troca de aparelho: a etapa do problema explica por que está pedindo de novo.
let trocouAparelho = false
function escolherAparelho(id) {
  const antes = pedido
  guardar(L.definirAparelho(pedido, id))
  if (antes.aparelho && antes.aparelho !== pedido.aparelho && (antes.problema || antes.detalhe)) trocouAparelho = true
}

// Altura realmente visível (sem o teclado virtual): as folhas e a primeira tela se medem por ela.
const vv = window.visualViewport
function medirTela() {
  if (!vv) return
  const teclado = innerHeight - vv.height > 120
  raiz.style.setProperty('--tela-folha', teclado ? vv.height + 'px' : '')
}
if (vv) { vv.addEventListener('resize', medirTela); medirTela() }
document.addEventListener('focusin', e => {
  if (e.target.matches('input[type="text"], textarea')) setTimeout(() => { if (document.activeElement === e.target) e.target.scrollIntoView({ block: 'center', behavior: semMovimento ? 'auto' : 'smooth' }) }, 250)
})

/* ---------- navegação: cada folha e cada etapa é uma entrada do histórico ---------- */
const dlgPedido = $('#pedido')
const folhas = $$('dialog.folha')
const nivel = () => (history.state && history.state.p) || 0
const rotaAtual = () => L.interpretarRota(location.hash)

function ir(rota, extra = {}) {
  history.pushState({ p: nivel() + 1, ...extra }, '', '#' + rota)
  aplicar()
}
function trocar(rota, extra = {}) {
  history.replaceState({ p: nivel(), ...extra }, '', rota ? '#' + rota : location.pathname + location.search)
  aplicar()
}
function inicio() {
  if (nivel() > 0) history.go(-nivel())
  else trocar('')
}
// Abre o assistente com uma entrada por etapa já respondida, para o voltar do aparelho funcionar etapa a etapa.
function abrirPedido(ate = L.passoPermitido(pedido, 'revisao')) {
  const alvo = L.passoPermitido(pedido, ate)
  const r = rotaAtual()
  if (r.tela === 'pedido') { if (r.passo !== alvo) ir('pedido/' + alvo); return }
  if (r.tela === 'folha') history.replaceState({ p: nivel() }, '', '#pedido/aparelho')
  else history.pushState({ p: nivel() + 1 }, '', '#pedido/aparelho')
  for (const passo of L.PASSOS.slice(1, L.PASSOS.indexOf(alvo) + 1)) history.pushState({ p: nivel() + 1 }, '', '#pedido/' + passo)
  aplicar()
}

function aplicar() {
  let r = rotaAtual()
  if (r.tela === 'pedido') {
    const permitido = L.passoPermitido(pedido, r.passo)
    if (permitido !== r.passo || location.hash !== '#pedido/' + permitido) history.replaceState(history.state || { p: 0 }, '', '#pedido/' + permitido)
    r = { tela: 'pedido', passo: permitido }
  }
  const alvo = r.tela === 'pedido' ? dlgPedido : r.tela === 'folha' ? $('#folha-' + r.folha) : null
  for (const d of folhas) if (d !== alvo && d.open) d.close()
  if (alvo && !alvo.open) alvo.showModal()
  raiz.classList.toggle('tem-folha', !!alvo)
  if (r.tela === 'pedido') mostrarPasso(r.passo)
  if (r.tela === 'folha' && r.folha === 'contato') prepararContato()
  const aba = r.tela === 'pedido' ? 'pedido' : r.tela === 'folha' ? r.folha : 'inicio'
  for (const b of $$('.abas [data-aba]')) b.dataset.aba === aba ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')
}
// só popstate: ele também dispara quando o # muda. Ouvir hashchange junto reabria uma folha recém-fechada.
addEventListener('popstate', aplicar)

for (const d of folhas) {
  // "close" cobre Esc, botão, toque fora e arrasto: se a rota ainda é a desta folha, volta ao início.
  d.addEventListener('close', () => {
    const r = rotaAtual()
    const dela = (r.tela === 'pedido' && d === dlgPedido) || (r.tela === 'folha' && d.id === 'folha-' + r.folha)
    if (dela) inicio()
    else raiz.classList.toggle('tem-folha', folhas.some(f => f.open))
  })
  d.addEventListener('click', e => { if (e.target === d) d.close() })
  arrastar(d)
}

function arrastar(d) {
  const pega = $('[data-pega]', d), caixa = $('.folha__caixa', d)
  if (!pega) return
  let y0 = null
  pega.addEventListener('pointerdown', e => { y0 = e.clientY; pega.setPointerCapture(e.pointerId); caixa.style.transition = 'none' })
  pega.addEventListener('pointermove', e => { if (y0 !== null) caixa.style.transform = `translateY(${Math.max(0, e.clientY - y0)}px)` })
  const soltar = e => {
    if (y0 === null) return
    const dy = e.clientY - y0
    y0 = null
    caixa.style.transition = ''
    caixa.style.transform = ''
    if (dy > 90) d.close()
  }
  pega.addEventListener('pointerup', soltar)
  pega.addEventListener('pointercancel', soltar)
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-ir], [data-pedir], [data-fechar], [data-inicio], [data-voltar]')
  if (!el) return
  if (el.matches('[data-fechar]')) return el.closest('dialog').close()
  if (el.matches('[data-inicio]')) { inicio(); return scrollTo({ top: 0 }) }
  if (el.matches('[data-voltar]')) return voltar()
  if (el.matches('[data-pedir]')) return abrirPedido()
  const rota = el.dataset.ir
  rotaAtual().tela === 'inicio' ? ir(rota) : trocar(rota)
})

/* ---------- aparelhos da primeira tela ---------- */
const aparelhos = $$('.palco .ap')
for (const b of aparelhos) {
  b.setAttribute('aria-label', `${$('.ap__nome', b).textContent}: solicitar conserto`)
  b.addEventListener('click', () => {
    toque()
    escolherAparelho(b.dataset.aparelho)
    abrirPedido('problema')
  })
}
// Miniaturas do assistente: cópias dos mesmos aparelhos da primeira tela.
function copiaDoAparelho(id, vivo) {
  const fonte = aparelhos.find(b => b.dataset.aparelho === id)
  const caixa = document.createElement('span')
  caixa.className = fonte.className.replace(/\bis-\S+/g, '').trim() + (vivo ? ' is-vivo' : '')
  caixa.style.cssText = fonte.getAttribute('style')
  caixa.style.setProperty('--atraso', '0s')
  caixa.style.padding = '0'
  caixa.append($('.ap__cena', fonte).cloneNode(true))
  return caixa
}
// O aparelho escolhido acompanha as etapas: no cabeçalho do assistente e no resumo.
let contextoDe = null
function mostrarContexto(acordar) {
  const a = L.aparelhoPorId(pedido.aparelho)
  const mini = $('#contexto-mini')
  $('#contexto-nome').textContent = a ? a.nome : 'Novo pedido'
  if ((a ? a.id : '') !== contextoDe) {
    contextoDe = a ? a.id : ''
    mini.dataset.ap = contextoDe
    if (a) mini.replaceChildren(copiaDoAparelho(a.id, false))
    else mini.replaceChildren(simboloDaMarca('contexto__simbolo'))
  }
  const copia = $('.ap', mini)
  if (copia && acordar && !semMovimento) {
    copia.classList.add('is-vivo')
    clearTimeout(mostrarContexto.t)
    mostrarContexto.t = setTimeout(() => copia.classList.remove('is-vivo'), 2400)
  }
}
const SVG = 'http://www.w3.org/2000/svg'
function icone(id, classe = 'ic') {
  const svg = document.createElementNS(SVG, 'svg')
  svg.setAttribute('class', classe)
  svg.setAttribute('aria-hidden', 'true')
  const use = document.createElementNS(SVG, 'use')
  use.setAttribute('href', '#' + id)
  svg.append(use)
  return svg
}
const simboloDaMarca = classe => icone('i-simbolo', classe)
for (const m of $$('[data-mini]')) m.replaceChildren(copiaDoAparelho(m.dataset.mini, false))

// Abertura: depois que o ponto da marca acende, os três aparelhos mostram que voltaram a funcionar,
// um logo após o outro. Nada bloqueia o toque. Depois, só de vez em quando um deles "acorda".
let vez = 0, palcoVisivel = true
if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { palcoVisivel = e.isIntersecting }).observe($('#palco'))
const parado = () => document.hidden || !palcoVisivel || raiz.classList.contains('tem-folha')
function acordar(b, ms, espiar) {
  if (parado()) return
  b.classList.toggle('is-espiando', !!espiar)
  b.classList.add('is-vivo')
  setTimeout(() => b.classList.remove('is-vivo'), ms)
  setTimeout(() => b.classList.remove('is-espiando'), ms + 800)
}
if (!semMovimento) {
  aparelhos.forEach((b, i) => setTimeout(() => acordar(b, 1500, true), 1150 + i * 200))
  setTimeout(() => setInterval(() => acordar(aparelhos[[1, 0, 2][vez++ % 3]], 2400), 7000), 2500)
  // qualquer toque no palco encerra a apresentação na hora
  $('#palco').addEventListener('pointerdown', () => { for (const b of aparelhos) b.classList.remove('is-vivo', 'is-espiando') })
}

/* ---------- assistente ---------- */
const secoes = $$('[data-passo]', dlgPedido)
const btContinuar = $('#continuar'), btEnviarLink = $('#enviar-link'), btEnviarDemo = $('#enviar-demo')
const erro = $('#pedido-erro'), campoDetalhe = $('#detalhe'), campoCidade = $('#cidade'), campoBairro = $('#bairro'), atalho = $('#atalho-cidade')
const editando = () => !!(history.state && history.state.volta)
let passoVisivel = null

function mostrarPasso(passo) {
  const i = L.PASSOS.indexOf(passo)
  const mudou = passoVisivel !== passo
  passoVisivel = passo
  for (const s of secoes) s.hidden = s.dataset.passo !== passo
  $('#progresso-texto').textContent = `Etapa ${i + 1} de ${L.PASSOS.length}`
  $$('.progresso__barra i', dlgPedido).forEach((b, n) => { b.className = n < i ? 'feito' : n === i ? 'atual' : '' })
  $('[data-voltar]', dlgPedido).classList.toggle('is-oculto', i === 0)
  erro.textContent = ''
  mostrarContexto(mudou)

  const comBotao = passo === 'problema' || passo === 'local'
  btContinuar.hidden = !comBotao
  btContinuar.textContent = editando() ? 'Salvar e voltar ao resumo' : 'Continuar'
  const link = passo === 'revisao' ? L.linkWhatsapp(CONFIG.whatsapp, L.montarMensagem(pedido)) : null
  btEnviarLink.hidden = !link
  btEnviarDemo.hidden = passo !== 'revisao' || !!link
  $('#enviar-ajuda').hidden = btEnviarDemo.hidden
  if (link) btEnviarLink.href = link
  $('.folha__rodape', dlgPedido).hidden = !(comBotao || passo === 'revisao')

  if (passo === 'aparelho') for (const b of $$('[data-escolher-aparelho]')) b.setAttribute('aria-pressed', String(b.dataset.escolherAparelho === pedido.aparelho))
  if (passo === 'problema') montarProblemas()
  if (passo === 'atendimento') for (const b of $$('[data-escolher-atendimento]')) b.setAttribute('aria-pressed', String(b.dataset.escolherAtendimento === pedido.atendimento))
  if (passo === 'local') {
    campoCidade.value = pedido.cidade
    campoBairro.value = pedido.bairro
    campoCidade.removeAttribute('aria-invalid')
    atalho.setAttribute('aria-pressed', String(pedido.cidade === CIDADE_ATALHO))
  }
  if (passo === 'revisao') montarFicha()
  if (mudou) {
    $('.folha__corpo', dlgPedido).scrollTop = 0
    $('.folha__caixa', dlgPedido).scrollTop = 0
    const titulo = $('h2', secoes[i])
    if (titulo) titulo.focus({ preventScroll: true })
  }
}

function montarProblemas() {
  const a = L.aparelhoPorId(pedido.aparelho)
  $('#problema-aparelho').textContent = a.comArtigo
  $('#aviso-aparelho').textContent = a.comArtigo
  $('#aviso-troca').hidden = !(trocouAparelho && !pedido.problema)
  const lista = $('#lista-problemas')
  if (lista.dataset.de !== a.id) {
    lista.dataset.de = a.id
    lista.replaceChildren(...a.problemas.map(p => {
      const rotulo = document.createElement('label')
      rotulo.className = 'radio'
      const entrada = document.createElement('input')
      entrada.type = 'radio'
      entrada.name = 'problema'
      entrada.value = p.id
      rotulo.append(entrada, p.nome)
      return rotulo
    }))
  }
  for (const r of $$('input', lista)) r.checked = r.value === pedido.problema
  campoDetalhe.value = pedido.detalhe
}
$('#lista-problemas').addEventListener('change', e => {
  toque()
  erro.textContent = ''
  trocouAparelho = false
  $('#aviso-troca').hidden = true
  guardar({ ...pedido, problema: e.target.value })
})
campoDetalhe.addEventListener('input', () => guardar({ ...pedido, detalhe: campoDetalhe.value }))

function avancar(passo) {
  if (editando()) return history.back()
  ir('pedido/' + L.PASSOS[L.PASSOS.indexOf(passo) + 1])
}
function voltar() {
  const i = L.PASSOS.indexOf(rotaAtual().passo)
  if (i <= 0) return
  if (nivel() > 0) history.back()
  else trocar('pedido/' + L.PASSOS[i - 1])
}

for (const b of $$('[data-escolher-aparelho]')) {
  b.addEventListener('click', () => {
    toque()
    escolherAparelho(b.dataset.escolherAparelho)
    // ao trocar de aparelho na revisão, o problema e o detalhe eram do aparelho anterior: pede de novo
    if (editando() && !pedido.problema) return trocar('pedido/problema', { volta: true })
    avancar('aparelho')
  })
}
for (const b of $$('[data-escolher-atendimento]')) {
  b.addEventListener('click', () => {
    toque()
    guardar({ ...pedido, atendimento: b.dataset.escolherAtendimento })
    avancar('atendimento')
  })
}
atalho.addEventListener('click', () => {
  toque()
  const ligado = atalho.getAttribute('aria-pressed') !== 'true'
  campoCidade.value = ligado ? CIDADE_ATALHO : ''
  atalho.setAttribute('aria-pressed', String(ligado))
  guardarLocal()
  ligado ? campoBairro.focus() : campoCidade.focus()
})
function guardarLocal() {
  guardar({ ...pedido, cidade: campoCidade.value, bairro: campoBairro.value })
  atalho.setAttribute('aria-pressed', String(pedido.cidade === CIDADE_ATALHO))
  if (pedido.cidade) { campoCidade.removeAttribute('aria-invalid'); erro.textContent = '' }
}
campoCidade.addEventListener('input', guardarLocal)
campoBairro.addEventListener('input', guardarLocal)
for (const c of [campoCidade, campoBairro]) c.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); btContinuar.click() } })

btContinuar.addEventListener('click', () => {
  const passo = rotaAtual().passo
  if (passo === 'problema' && !L.passoCompleto(pedido, 'problema')) {
    erro.textContent = 'Escolha uma das opções para continuar. Se não souber, toque em “Não sei identificar”.'
    const primeiro = $('#lista-problemas input')
    return primeiro && primeiro.focus()
  }
  if (passo === 'local' && !L.passoCompleto(pedido, 'local')) {
    erro.textContent = 'Informe a sua cidade para continuar.'
    campoCidade.setAttribute('aria-invalid', 'true')
    return campoCidade.focus()
  }
  avancar(passo)
})

function montarFicha() {
  const nomes = { aparelho: 'o aparelho', problema: 'o problema', atendimento: 'a forma de atendimento', local: 'a cidade e o bairro' }
  const icones = { aparelho: 'i-aparelho', problema: 'i-chave', atendimento: { 'em-casa': 'i-casa', 'busca-entrega': 'i-busca', combinar: 'i-combinar' }[pedido.atendimento], local: 'i-regiao' }
  const mini = $('#ficha-mini')
  mini.dataset.ap = pedido.aparelho
  mini.replaceChildren(copiaDoAparelho(pedido.aparelho, false))
  // um grupo por etapa (aparelho, problema e detalhes, atendimento, cidade e bairro), cada um com o seu "Alterar"
  const grupos = []
  for (const l of L.linhasDoPedido(pedido)) {
    let g = grupos.find(x => x.passo === l.passo)
    if (!g) grupos.push(g = { passo: l.passo, linhas: [] })
    g.linhas.push(l)
  }
  $('#ficha-linhas').replaceChildren(...grupos.map(g => {
    const grupo = document.createElement('div')
    grupo.className = 'ficha__grupo'
    const ic = document.createElement('span')
    ic.className = 'ficha__ic'
    ic.append(icone(icones[g.passo]))
    const linhas = document.createElement('div')
    linhas.className = 'ficha__linhas' + (g.passo === 'local' && g.linhas.length === 2 ? ' ficha__linhas--par' : '')
    for (const l of g.linhas) {
      const linha = document.createElement('div')
      linha.className = 'ficha__linha' + (l.rotulo === 'Detalhes' ? ' ficha__linha--detalhe' : '')
      const dt = document.createElement('dt')
      dt.textContent = l.rotulo
      const dd = document.createElement('dd')
      dd.textContent = l.valor
      linha.append(dt, dd)
      linhas.append(linha)
    }
    const alterar = document.createElement('button')
    alterar.type = 'button'
    alterar.className = 'ficha__alterar'
    alterar.dataset.alterar = g.passo
    alterar.setAttribute('aria-label', `Alterar ${nomes[g.passo]}`)
    const rotulo = document.createElement('span')
    rotulo.textContent = 'Alterar'
    alterar.append(icone('i-editar'), rotulo)
    alterar.addEventListener('click', () => ir('pedido/' + g.passo, { volta: true }))
    grupo.append(ic, linhas, alterar)
    return grupo
  }))
  $('#demo').hidden = true
}
btEnviarDemo.addEventListener('click', () => {
  // modo de demonstração: nada é aberto nem enviado, só mostramos a mensagem
  $('#demo-mensagem').textContent = L.montarMensagem(pedido)
  const demo = $('#demo')
  demo.hidden = false
  $('h3', demo).focus({ preventScroll: true })
  demo.scrollIntoView({ block: 'nearest', behavior: semMovimento ? 'auto' : 'smooth' })
})
$('#recomecar').addEventListener('click', () => {
  guardar(L.pedidoVazio())
  trocouAparelho = false
  $('#lista-problemas').dataset.de = ''
  const i = L.PASSOS.indexOf(rotaAtual().passo)
  if (i > 0 && nivel() >= i) history.go(-i)
  else trocar('pedido/aparelho')
})

/* ---------- contato direto e cópia ---------- */
function prepararContato() {
  const mensagem = L.mensagemDireta()
  const link = L.linkWhatsapp(CONFIG.whatsapp, mensagem)
  $('#contato-mensagem').textContent = mensagem
  $('#contato-link').hidden = !link
  $('#contato-copiar').hidden = !!link
  if (link) {
    $('#contato-link').href = link
    $('#contato-apoio').textContent = 'A conversa abre com esta mensagem pronta. Você pode mudar o texto antes de enviar.'
  }
}
async function copiar(texto) {
  try {
    await navigator.clipboard.writeText(texto)
    return true
  } catch {
    const antes = document.activeElement
    const area = document.createElement('textarea')
    area.value = texto
    area.setAttribute('readonly', '')
    area.style.cssText = 'position:fixed;opacity:0'
    ;(document.querySelector('dialog[open]') || document.body).append(area)
    area.select()
    let ok = false
    try { ok = document.execCommand('copy') } catch { ok = false }
    area.remove()
    if (antes && antes.focus) antes.focus({ preventScroll: true }) // sem isso o foco se perde e a folha não o devolve ao fechar
    return ok
  }
}
for (const b of $$('[data-copiar]')) {
  b.addEventListener('click', async () => {
    const ok = await copiar($('#' + b.dataset.copiar).textContent)
    $(`[data-status="${b.dataset.copiar}"]`).textContent = ok ? 'Mensagem copiada. Agora é só colar na conversa.' : 'Não foi possível copiar. Selecione o texto acima e copie.'
  })
}

// Sem número configurado, os atalhos de contato dizem antes do toque que só mostram a mensagem.
if (!L.whatsappValido(CONFIG.whatsapp)) $('#direto-rotulo').textContent = 'Ver mensagem do WhatsApp'

aplicar()
if (parametros.get('autoteste') || parametros.get('cena')) import('../tests/autoteste.js')
