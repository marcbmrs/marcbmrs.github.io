// Apresentação da marca: navegação entre seções, abas da identidade, construção do símbolo e imagem ampliada.
// A galeria abre por toque ou teclado, navega por botões, setas e deslize, amplia por toque duplo, pinça, roda e botões,
// e fecha por Esc, pelo botão ou pelo voltar do navegador.
const raiz = document.documentElement
raiz.classList.add('js')
const calmo = matchMedia('(prefers-reduced-motion: reduce)')

// ---------- navegação: marca a seção que está na tela ----------
const atalhos = [...document.querySelectorAll('.nav [data-nav]')]
const secoes = atalhos.map(a => document.getElementById(a.dataset.nav)).filter(Boolean)
if ('IntersectionObserver' in window && secoes.length) {
  const naTela = new Set()
  const marcar = () => {
    const ativa = secoes.filter(s => naTela.has(s)).pop() || secoes[0]
    for (const a of atalhos) {
      if (a.dataset.nav === ativa.id) a.setAttribute('aria-current', 'location')
      else a.removeAttribute('aria-current')
    }
  }
  const olho = new IntersectionObserver(entradas => {
    for (const e of entradas) { if (e.isIntersecting) naTela.add(e.target); else naTela.delete(e.target) }
    marcar()
  }, { rootMargin: '-45% 0px -50% 0px' })
  for (const s of secoes) olho.observe(s)
  marcar()
}

// ---------- abas da identidade ----------
const abas = [...document.querySelectorAll('.abas [role=tab]')]
function escolherAba(aba, focar) {
  for (const a of abas) {
    const sim = a === aba
    a.setAttribute('aria-selected', String(sim))
    a.tabIndex = sim ? 0 : -1
    document.getElementById(a.getAttribute('aria-controls')).hidden = !sim
  }
  if (focar) aba.focus()
}
for (const [i, a] of abas.entries()) {
  a.addEventListener('click', () => escolherAba(a))
  a.addEventListener('keydown', e => {
    const para = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: abas.length - 1 }[e.key]
    if (para === undefined) return
    e.preventDefault()
    escolherAba(abas[(para + abas.length) % abas.length], true)
  })
}
if (abas.length) escolherAba(abas[0])
// Ao imprimir, todos os painéis aparecem (regra de impressão no CSS).

// ---------- construção do símbolo ----------
const constr = document.getElementById('constr')
if (constr) {
  const tocar = () => {
    constr.classList.remove('constr--espera', 'constr--ativa')
    void constr.offsetWidth
    constr.classList.add('constr--ativa')
  }
  if (!calmo.matches && 'IntersectionObserver' in window) {
    constr.classList.add('constr--espera')
    const olho = new IntersectionObserver(entradas => {
      if (entradas.some(e => e.isIntersecting)) { olho.disconnect(); tocar() }
    }, { threshold: 0.45 })
    olho.observe(constr)
  }
  const deNovo = constr.querySelector('.constr__de-novo')
  if (deNovo) deNovo.addEventListener('click', tocar)
}

// ---------- imagem ampliada ----------
const LARGURAS = [768, 1200, 1536]
const ESCALA_MAX = 4
const ESCALA_TOQUE = 2.5
const botoes = [...document.querySelectorAll('[data-galeria]')]
const visor = document.getElementById('visor')
const palco = document.getElementById('visor-palco')
const quadro = document.getElementById('visor-quadro')
const img = document.getElementById('visor-img')
const fontes = { avif: document.getElementById('visor-avif'), webp: document.getElementById('visor-webp') }
const titulo = document.getElementById('visor-titulo')
const conta = document.getElementById('visor-conta')
const estado = document.getElementById('visor-estado')
const progresso = document.getElementById('visor-progresso')
const botoesZoom = [...visor.querySelectorAll('[data-visor-zoom]')]
let atual = 0
let origem = null
let escala = 1, tx = 0, ty = 0
let devolver = null
let rolagem = 0

for (let i = 0; i < botoes.length; i++) progresso.append(document.createElement('i'))
const conjunto = (nome, ext) => LARGURAS.map(w => `../assets/images/${nome}-${w}w.${ext} ${w}w`).join(', ')
const limitar = (v, min, max) => Math.min(max, Math.max(min, v))

// Aplica escala e deslocamento, sem deixar a foto sair da área útil.
function aplicar(anunciar) {
  const mx = Math.max(0, (quadro.offsetWidth * escala - palco.clientWidth) / 2)
  const my = Math.max(0, (quadro.offsetHeight * escala - palco.clientHeight) / 2)
  tx = limitar(tx, -mx, mx)
  ty = limitar(ty, -my, my)
  quadro.style.transform = escala === 1 && !tx ? '' : `translate(${tx}px, ${ty}px) scale(${escala})`
  visor.dataset.escala = escala.toFixed(2)
  palco.classList.toggle('com-zoom', escala > 1)
  for (const b of botoesZoom) {
    const d = Number(b.dataset.visorZoom)
    b.setAttribute('aria-disabled', String(d > 0 ? escala >= ESCALA_MAX : escala <= 1))
  }
  if (anunciar) estado.textContent = escala > 1 ? `Imagem ampliada ${String(Math.round(escala * 10) / 10).replace('.', ',')} vezes` : 'Imagem no tamanho inicial'
}
// Muda a escala mantendo parado o ponto (x, y) da tela; sem ponto, usa o centro.
function escalar(nova, x, y) {
  nova = limitar(nova, 1, ESCALA_MAX)
  if (Math.abs(nova - 1) < 0.04) nova = 1
  const r = palco.getBoundingClientRect()
  const cx = (x === undefined ? r.left + r.width / 2 : x) - (r.left + r.width / 2)
  const cy = (y === undefined ? r.top + r.height / 2 : y) - (r.top + r.height / 2)
  tx = cx - (cx - tx) * (nova / escala)
  ty = cy - (cy - ty) * (nova / escala)
  escala = nova
  if (escala === 1) { tx = 0; ty = 0 }
  aplicar(true)
}
const restaurar = () => { escala = 1; tx = 0; ty = 0; aplicar(false) }

function mostrar(i, direcao = 0) {
  atual = (i + botoes.length) % botoes.length
  const botao = botoes[atual]
  const nome = botao.dataset.nome
  restaurar()
  fontes.avif.srcset = conjunto(nome, 'avif')
  fontes.webp.srcset = conjunto(nome, 'webp')
  img.src = `../assets/images/${nome}-1200w.webp`
  img.alt = botao.querySelector('img').alt
  titulo.textContent = botao.dataset.titulo
  conta.textContent = `${atual + 1} de ${botoes.length}`
  visor.dataset.atual = String(atual)
  for (const [n, p] of [...progresso.children].entries()) p.classList.toggle('ativo', n === atual)
  if (direcao && !calmo.matches) {
    quadro.style.setProperty('--de', `${direcao * 28}px`)
    quadro.classList.remove('entra')
    void quadro.offsetWidth
    quadro.classList.add('entra')
  }
}

function abrir(i, comHistorico = true) {
  if (visor.open) return
  origem = botoes[i]
  arrumado = false
  rolagem = scrollY
  quadro.classList.remove('entra')
  raiz.classList.add('tem-visor')
  visor.showModal()
  mostrar(i)
  titulo.focus({ preventScroll: true })
  // a entrada no histórico mantém o mesmo endereço: voltar fecha a galeria sem mexer na âncora nem no foco
  if (comHistorico) {
    // ao voltar, o navegador não deve rolar a página sozinho (por exemplo, até a âncora do endereço)
    history.scrollRestoration = 'manual'
    history.pushState({ visor: true }, '')
  }
}

// Qualquer fechamento (botão, Esc, voltar do navegador) termina em arrumar(): restaura a escala, devolve o foco
// ao elemento de origem e, se a entrada da galeria ainda estiver no histórico, retira essa entrada.
let arrumado = true
function arrumar() {
  if (arrumado) return
  arrumado = true
  restaurar()
  raiz.classList.remove('tem-visor')
  manterRolagem()
  focar(origem)
  // voltar no histórico para um endereço com âncora pode tirar o foco: ele é devolvido de novo depois do retorno
  if (history.state && history.state.visor) { devolver = origem; history.back() }
}
function fechar() { if (visor.open) visor.close(); arrumar() }
// o navegador também pode fechar o diálogo por conta própria (Esc): o evento close cobre esse caminho
// (o evento chega depois; se a galeria já foi reaberta, não há nada a arrumar)
visor.addEventListener('close', () => { if (!visor.open) arrumar() })
function focar(el) {
  if (!el) return
  el.focus({ preventScroll: true })
  setTimeout(() => { if (!visor.open && document.activeElement === document.body) el.focus({ preventScroll: true }) }, 60)
}
// A página fica exatamente onde estava antes de a galeria abrir.
function manterRolagem() {
  if (Math.abs(scrollY - rolagem) > 1) scrollTo({ top: rolagem, behavior: 'instant' })
}
// O botão e o Esc fecham pelo histórico: assim fazem o mesmo que o voltar do navegador.
const pedirFechar = () => { if (history.state && history.state.visor) history.back(); else fechar() }

for (const [i, b] of botoes.entries()) b.addEventListener('click', () => abrir(i))
visor.addEventListener('click', e => {
  if (e.target.closest('[data-visor-fechar]')) pedirFechar()
  const ir = e.target.closest('[data-visor-ir]')
  if (ir) mostrar(atual + Number(ir.dataset.visorIr), Number(ir.dataset.visorIr))
  const zoom = e.target.closest('[data-visor-zoom]')
  if (zoom) {
    const d = Number(zoom.dataset.visorZoom)
    escalar(d === 0 ? 1 : Math.round(escala) + d)
  }
})
visor.addEventListener('cancel', e => { e.preventDefault(); pedirFechar() })
visor.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return
  if (e.key === 'ArrowRight') mostrar(atual + 1, 1)
  else if (e.key === 'ArrowLeft') mostrar(atual - 1, -1)
  else if (e.key === '+' || e.key === '=') escalar(Math.round(escala) + 1)
  else if (e.key === '-') escalar(Math.round(escala) - 1)
  else if (e.key === '0') escalar(1)
})
addEventListener('popstate', () => {
  // só interessa o retorno que fecha a galeria; âncoras da navegação não passam por aqui
  const fechando = visor.open || devolver
  if (visor.open) fechar()
  else if (devolver) focar(devolver)
  devolver = null
  if (!fechando) return
  manterRolagem()
  // o navegador pode reposicionar a página logo depois do retorno; a posição é conferida mais duas vezes
  setTimeout(() => { if (!visor.open) manterRolagem() }, 0)
  setTimeout(() => { if (!visor.open) { manterRolagem(); history.scrollRestoration = 'auto' } }, 120)
})
addEventListener('resize', () => { if (visor.open) aplicar(false) })
// Página recarregada com a galeria aberta: o estado antigo do histórico não vale mais.
if (history.state && history.state.visor) history.replaceState(null, '')

// Gestos no palco. Um dedo: na escala inicial desliza para trocar de imagem; com zoom, arrasta a foto.
// Dois dedos: pinça. Dois toques seguidos: amplia no ponto tocado ou volta à escala inicial.
// Só o palco trata os gestos; no resto da página e nas barras da galeria os gestos do navegador continuam livres.
const dedos = new Map()
let gesto = null
let ultimoToque = null
const distancia = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1 }
const meio = () => { const [a, b] = [...dedos.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } }

palco.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse' && e.button !== 0) return
  dedos.set(e.pointerId, { x: e.clientX, y: e.clientY })
  try { palco.setPointerCapture(e.pointerId) } catch {}
  if (dedos.size === 2) {
    gesto = { tipo: 'pinca', d0: distancia(), e0: escala }
    palco.classList.add('arrastando')
  } else if (dedos.size === 1) {
    gesto = { tipo: 'um', x: e.clientX, y: e.clientY, tx0: tx, ty0: ty, andou: false }
  }
})
palco.addEventListener('pointermove', e => {
  if (!dedos.has(e.pointerId) || !gesto) return
  dedos.set(e.pointerId, { x: e.clientX, y: e.clientY })
  if (gesto.tipo === 'pinca' && dedos.size === 2) {
    const m = meio()
    escalar(gesto.e0 * distancia() / gesto.d0, m.x, m.y)
    return
  }
  if (gesto.tipo !== 'um') return
  const dx = e.clientX - gesto.x, dy = e.clientY - gesto.y
  if (!gesto.andou && Math.hypot(dx, dy) < 8) return
  gesto.andou = true
  palco.classList.add('arrastando')
  if (escala > 1) { tx = gesto.tx0 + dx; ty = gesto.ty0 + dy; aplicar(false) }
  else quadro.style.transform = `translateX(${dx}px)`
})
function soltar(e) {
  if (!dedos.has(e.pointerId)) return
  dedos.delete(e.pointerId)
  const g = gesto
  if (!g) return
  if (g.tipo === 'pinca') {
    // terminou a pinça: o dedo que sobrar não vira deslize nem toque
    gesto = dedos.size ? { tipo: 'resto' } : null
    if (!dedos.size) palco.classList.remove('arrastando')
    if (escala < 1.08) escalar(1)
    return
  }
  gesto = null
  palco.classList.remove('arrastando')
  if (g.tipo !== 'um') return
  const dx = e.clientX - g.x, dy = e.clientY - g.y
  if (escala > 1) { if (g.andou && e.type === 'pointerup') { tx = g.tx0 + dx; ty = g.ty0 + dy } aplicar(false) } else quadro.style.transform = ''
  if (e.type !== 'pointerup') return
  if (!g.andou) {
    const agora = performance.now()
    if (ultimoToque && agora - ultimoToque.t < 340 && Math.hypot(e.clientX - ultimoToque.x, e.clientY - ultimoToque.y) < 44) {
      ultimoToque = null
      escalar(escala > 1 ? 1 : ESCALA_TOQUE, e.clientX, e.clientY)
    } else ultimoToque = { t: agora, x: e.clientX, y: e.clientY }
    return
  }
  ultimoToque = null
  if (escala === 1 && Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) mostrar(atual + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1)
}
// dois cliques não podem selecionar texto nem iniciar o arraste nativo do navegador, que cancelaria o gesto
palco.addEventListener('dragstart', e => e.preventDefault())
palco.addEventListener('mousedown', e => { if (e.detail > 1) e.preventDefault() })
palco.addEventListener('pointerup', soltar)
palco.addEventListener('pointercancel', soltar)
palco.addEventListener('wheel', e => {
  e.preventDefault()
  escalar(escala * (e.deltaY < 0 ? 1.25 : 0.8), e.clientX, e.clientY)
}, { passive: false })
