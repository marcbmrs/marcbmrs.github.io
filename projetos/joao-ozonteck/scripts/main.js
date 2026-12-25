// Interface: navegação, caixa, prateleira, seletor de fragrâncias, rede, kit e mensagens.
import { CONFIG } from './config.js'
import {
  CATEGORIAS, PERGUNTAS, NOS_REDE, PASSOS_EQUIPE, APOIO, ORIGENS_APOIO, JORNADA, ITENS_KIT, IMAGENS_AROMA,
  CAMINHOS_GANHO, NIVEIS_REDE, REGRAS_PLANO,
} from './catalogo.js'
import {
  vistaDoHash, indiceCircular, sugerirFragrancia, mensagemEquipe, mensagemProdutos, mensagemSimulacao, mensagemKits,
  mensagemTabela, mensagemConversa, linkWhatsapp, linkCadastro, contatosAtivos, condicaoParaTela, dataPorExtenso,
  formatarReais, lerValor, limitarQuantidade, simular, niveisDaVitrine, rotuloSimulacao, bonusDoNivel,
} from './logica.js'

const $ = (s, pai = document) => pai.querySelector(s)
const $$ = (s, pai = document) => [...pai.querySelectorAll(s)]
const el = (tag, attrs = {}, texto) => {
  const e = document.createElement(tag)
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v)
  if (texto != null) e.textContent = texto
  return e
}
const parametros = new URLSearchParams(location.search)
const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches || parametros.get('mov') === '0'
if (reduzido) document.documentElement.dataset.mov = '0'
const vibrar = () => { try { if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(8) } catch {} }
const nome = CONFIG.representante.nome

const estado = { vista: 'inicio', categoria: 0, quiz: null, sugestao: null, etapaRede: 0, noAtivo: null, subEquipe: 'rede', subComecar: 'simular', ganho: 'venda', nivel: 1 }
let cena = null

// ---------- textos vindos da configuração ----------
$$('[data-rep-nome]').forEach(e => (e.textContent = nome))
$$('[data-rep-papel]').forEach(e => (e.textContent = CONFIG.representante.papel))
const avisos = { ...CONFIG.avisos, independente: CONFIG.marca.avisoIndependente }
$$('[data-aviso]').forEach(e => (e.textContent = avisos[e.dataset.aviso] || ''))
$('.selo-previa').hidden = !CONFIG.previa

// ---------- palco 3D ----------
const canvas = $('#palco')
async function iniciarCena() {
  try {
    // ?sem3d=1 simula um aparelho sem WebGL (usado nos testes)
    if (parametros.get('sem3d') === '1') throw new Error('3D desligado por parâmetro')
    const { criarCena } = await import('./cena.js')
    cena = criarCena(canvas, { categorias: CATEGORIAS, itensKit: ITENS_KIT, imagensAroma: IMAGENS_AROMA, reduzido })
  } catch (erro) {
    console.warn('Cena 3D indisponível, seguindo sem ela.', erro)
  }
  if (!cena) {
    document.body.dataset.sem3d = ''
    canvas.hidden = true
    return
  }
  medirAlvo()
  cena.selecionarCategoria(estado.categoria)
  cena.irPara(estado.vista, subVista())
  sincronizarRede()
  window.__previa.cena = cena
}

function medirAlvo() {
  if (!cena) return
  const alvo = $(`[data-tela="${estado.vista}"] [data-alvo]`)
  if (!alvo) return
  cena.redimensionar()
  const r = alvo.getBoundingClientRect()
  cena.definirAlvo({ x: r.left, y: r.top, w: r.width, h: r.height })
}
addEventListener('resize', medirAlvo)
if ('ResizeObserver' in window) {
  const ro = new ResizeObserver(medirAlvo)
  $$('.painel').forEach(p => ro.observe(p))
}

// ---------- navegação ----------
function subVista() {
  if (estado.vista === 'produtos') return estado.quiz ? 'perfume' : null
  if (estado.vista === 'equipe') {
    if (estado.subEquipe === 'apoio') return 'apoio'
    return estado.subEquipe === 'ganhos' && estado.ganho !== 'venda' ? 'ganhos' : null
  }
  return null
}

function mostrarVista(vista, focar) {
  estado.vista = vista
  document.body.dataset.vista = vista
  $$('[data-tela]').forEach(t => (t.hidden = t.dataset.tela !== vista))
  $$('[data-nav]').forEach(a => (a.dataset.nav === vista ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')))
  aplicarAcento()
  medirAlvo()
  if (cena) cena.irPara(vista, subVista())
  sincronizarRede()
  if (focar) {
    // foco na seção inteira: o leitor de tela anuncia o título e o Tab segue desde o primeiro controle
    const tela = $(`[data-tela="${vista}"]`)
    tela.tabIndex = -1
    tela.focus({ preventScroll: true })
  }
}
addEventListener('hashchange', () => mostrarVista(vistaDoHash(location.hash), true))

function aplicarAcento() {
  let cor = ''
  if (estado.vista === 'produtos') cor = estado.quiz && estado.quiz.resultado ? estado.quiz.resultado.principal.cor : CATEGORIAS[estado.categoria].cor
  document.body.style.setProperty('--acento', cor || 'var(--esmeralda-viva)')
}

// ---------- início: a caixa ----------
const areaCaixa = $('#areaCaixa')
function estadoCaixa(v) {
  document.body.dataset.caixa = v
  $('[data-estado="fechada"]').hidden = v !== 'fechada'
  $('[data-estado="aberta"]').hidden = v !== 'aberta'
  medirAlvo()
}
async function abrirCaixa(instantaneo = false) {
  if (document.body.dataset.caixa !== 'fechada') return
  vibrar()
  estadoCaixa('abrindo')
  if (cena) await cena.abrirCaixa(instantaneo)
  estadoCaixa('aberta')
  $('#t-caminhos').focus({ preventScroll: true })
}
{
  let inicio = null
  areaCaixa.addEventListener('pointerdown', e => {
    inicio = { y: e.clientY, x: e.clientX, arrasto: 0 }
    areaCaixa.setPointerCapture(e.pointerId)
  })
  areaCaixa.addEventListener('pointermove', e => {
    if (!inicio) return
    inicio.arrasto = Math.max(0, inicio.y - e.clientY)
    if (cena && inicio.arrasto > 6) cena.arrastarTampa(inicio.arrasto / 170)
  })
  const soltar = e => {
    if (!inicio) return
    const toque = Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) < 10
    const abriu = inicio.arrasto / 170 > 0.3
    inicio = null
    if (toque || abriu) abrirCaixa()
    else if (cena) cena.soltarTampa()
  }
  areaCaixa.addEventListener('pointerup', soltar)
  areaCaixa.addEventListener('pointercancel', () => { inicio = null; if (cena) cena.soltarTampa() })
  areaCaixa.addEventListener('click', e => { if (e.detail === 0) abrirCaixa() }) // teclado
}
$('#abrirCaixa').addEventListener('click', () => abrirCaixa())
$('#pularAbertura').addEventListener('click', () => abrirCaixa(true))
$('#reverAbertura').addEventListener('click', async () => {
  estadoCaixa('abrindo')
  if (cena) await cena.fecharCaixa()
  estadoCaixa('fechada')
  $('#abrirCaixa').focus({ preventScroll: true })
})

// ---------- produtos: prateleira ----------
const abasCat = $('#abasCategorias')
CATEGORIAS.forEach((c, i) => {
  const b = el('button', { class: 'pilula', type: 'button', role: 'tab', id: 'cat-' + c.id, 'aria-controls': 'fichaCategoria', 'aria-selected': 'false', tabindex: '-1' }, c.nome)
  b.addEventListener('click', () => selecionarCategoria(i))
  abasCat.append(b)
})
abasCat.addEventListener('keydown', e => {
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
  if (!d) return
  e.preventDefault()
  selecionarCategoria(estado.categoria + d)
  abasCat.children[estado.categoria].focus()
})
function selecionarCategoria(i, rolar = true) {
  i = indiceCircular(i, CATEGORIAS.length)
  if (estado.quiz) sairDoQuiz()
  estado.categoria = i
  const c = CATEGORIAS[i]
  ;[...abasCat.children].forEach((b, k) => {
    b.setAttribute('aria-selected', k === i)
    b.tabIndex = k === i ? 0 : -1
  })
  if (rolar) abasCat.children[i].scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduzido ? 'auto' : 'smooth' })
  $('#fichaCategoria').setAttribute('aria-labelledby', 'cat-' + c.id)
  $('#fichaRotulo').textContent = `${String(i + 1).padStart(2, '0')} de ${String(CATEGORIAS.length).padStart(2, '0')} · item ilustrativo`
  $('#fichaNome').textContent = c.produto
  $('#fichaTexto').textContent = c.descricao
  $('#fichaAcao').textContent = c.destaque ? 'Descubra sua fragrância' : 'Quero conhecer os produtos'
  $('#fichaAcao2').hidden = !c.destaque
  const ficha = $('#fichaCategoria')
  ficha.classList.remove('troca')
  void ficha.offsetWidth
  ficha.classList.add('troca')
  aplicarAcento()
  if (cena) cena.selecionarCategoria(i)
}
$('#catAnterior').addEventListener('click', () => selecionarCategoria(estado.categoria - 1))
$('#catProxima').addEventListener('click', () => selecionarCategoria(estado.categoria + 1))
$('#fichaAcao').addEventListener('click', () => {
  if (CATEGORIAS[estado.categoria].destaque) iniciarQuiz()
  else abrirContato('produtos', { categoria: CATEGORIAS[estado.categoria].id })
})
$('#fichaAcao2').addEventListener('click', () => abrirContato('produtos', { categoria: CATEGORIAS[estado.categoria].id }))

// ---------- produtos: descubra sua fragrância ----------
function iniciarQuiz() {
  estado.quiz = { passo: 0, respostas: {}, resultado: null }
  $('#modoPrateleira').hidden = true
  $('#modoQuiz').hidden = false
  $$('.seta').forEach(s => (s.hidden = true))
  if (cena) { cena.focarPerfume(true); cena.mostrarElementos(null) }
  desenharQuiz(true)
}
function sairDoQuiz() {
  estado.quiz = null
  $('#modoPrateleira').hidden = false
  $('#modoQuiz').hidden = true
  $$('.seta').forEach(s => (s.hidden = false))
  if (cena) { cena.focarPerfume(false); cena.mostrarElementos(null) }
  aplicarAcento()
  medirAlvo()
}
function desenharQuiz(focar) {
  const q = estado.quiz
  const total = PERGUNTAS.length
  const fim = q.passo >= total
  $('#quizPergunta').hidden = fim
  $('#quizResultado').hidden = !fim
  $('#quizBarra').style.transform = `scaleX(${Math.min(1, q.passo / total)})`
  if (!fim) {
    const p = PERGUNTAS[q.passo]
    $('#quizPasso').textContent = `Pergunta ${q.passo + 1} de ${total}`
    $('#quizTitulo').textContent = p.titulo
    const caixa = $('#quizOpcoes')
    caixa.replaceChildren(...p.opcoes.map(o => {
      const b = el('button', { class: 'opcao', type: 'button' }, o.nome)
      b.addEventListener('click', () => {
        vibrar()
        q.respostas[p.id] = o.id
        q.passo++
        if (q.passo >= total) concluirQuiz()
        desenharQuiz(true)
      })
      return b
    }))
    if (focar) $('#quizTitulo').focus({ preventScroll: true })
  } else {
    const r = q.resultado
    $('#quizPasso').textContent = 'Resultado'
    $('#resNome').innerHTML = ''
    $('#resNome').append('Família ', el('em', {}, r.principal.nome))
    $('#resTexto').textContent = `${r.principal.descricao} Combina com um estilo ${r.estilo.nome.toLowerCase()}, ${r.ocasiao.frase}. Em volta do frasco: ${r.principal.nomesElementos}.`
    $('#resAlt').textContent = `Também vale conhecer: família ${r.alternativa.nome}.`
    if (focar) $('#resNome').focus({ preventScroll: true })
  }
  aplicarAcento()
  medirAlvo()
}
function concluirQuiz() {
  const q = estado.quiz
  q.resultado = sugerirFragrancia(q.respostas)
  estado.sugestao = q.resultado
  if (cena) cena.mostrarElementos(q.resultado.principal.elementos)
}
$('#quizVoltar').addEventListener('click', () => {
  const q = estado.quiz
  if (!q || q.passo === 0) { sairDoQuiz(); $('#fichaAcao').focus({ preventScroll: true }); return }
  q.passo = Math.min(q.passo, PERGUNTAS.length) - 1
  q.resultado = null
  if (cena) cena.mostrarElementos(null)
  desenharQuiz(true)
})
$('#resRefazer').addEventListener('click', iniciarQuiz)
$('#resAcao').addEventListener('click', () => abrirContato('produtos', { sugestao: estado.sugestao }))

// ---------- abas internas ----------
const trocarAba = {}
function ligarSubabas(lista, aoTrocar) {
  const abas = $$('[role="tab"]', lista)
  const ativar = (aba, focar) => {
    abas.forEach(a => {
      const ativa = a === aba
      a.setAttribute('aria-selected', ativa)
      a.tabIndex = ativa ? 0 : -1
      $('#' + a.getAttribute('aria-controls')).hidden = !ativa
    })
    if (focar) aba.focus()
    aoTrocar(aba.id)
    medirAlvo()
  }
  abas.forEach((a, i) => {
    trocarAba[a.id] = () => ativar(a)
    a.addEventListener('click', () => ativar(a))
    a.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      if (d) { e.preventDefault(); ativar(abas[indiceCircular(i + d, abas.length)], true) }
    })
  })
}

// ---------- equipe: rede ----------
const noPorId = id => NOS_REDE.find(n => n.id === id)
const rotulosRede = $('#rotulosRede')
const botoesNo = {}
NOS_REDE.forEach(n => {
  const b = el('button', { class: 'rotulo-no', type: 'button', 'aria-pressed': 'false' }, n.nome)
  b.addEventListener('click', () => tocarNo(n.id))
  rotulosRede.append(b)
  botoesNo[n.id] = b
})
const listaPassos = $('#listaPassos')
PASSOS_EQUIPE.forEach((p, i) => {
  const li = el('li')
  const b = el('button', { type: 'button', 'aria-label': `Passo ${i + 1}: ${p.titulo}` }, String(i + 1).padStart(2, '0'))
  b.addEventListener('click', () => irParaEtapa(i + 1))
  li.append(b)
  listaPassos.append(li)
})
let passoAtual = 1
$('#redeAvancar').addEventListener('click', () => irParaEtapa(passoAtual % PASSOS_EQUIPE.length + 1))
const revelados = () => (estado.etapaRede ? PASSOS_EQUIPE[estado.etapaRede - 1].revela : 0)
function irParaEtapa(n, mostrarPasso = true) {
  passoAtual = n
  $('#redeAvancar').textContent = n === PASSOS_EQUIPE.length ? 'Rever desde o início' : 'Próximo passo →'
  estado.etapaRede = Math.max(estado.etapaRede, n)
  $('#redeInicio').hidden = true
  $('#redePassos').hidden = false
  ;[...listaPassos.querySelectorAll('button')].forEach((b, i) => {
    b.classList.toggle('feito', i < estado.etapaRede)
    if (i === n - 1) b.setAttribute('aria-current', 'step')
    else b.removeAttribute('aria-current')
  })
  if (cena) cena.redeEtapa(revelados())
  if (mostrarPasso) {
    const p = PASSOS_EQUIPE[n - 1]
    mostrarNo(p.no, `${String(n).padStart(2, '0')}. ${p.titulo}`, p.texto)
  }
  medirAlvo()
}
function mostrarNo(id, titulo, texto) {
  estado.noAtivo = id
  const n = noPorId(id)
  const cartao = $('#cartaoNo')
  cartao.replaceChildren(el('strong', {}, titulo || n.nome), el('p', {}, texto || n.texto))
  if (titulo) cartao.append(el('p', {}, `${n.nome}: ${n.texto}`))
  for (const [k, b] of Object.entries(botoesNo)) b.setAttribute('aria-pressed', k === id)
  if (cena) cena.redeDestacar(id)
}
function comecarRede() {
  vibrar()
  irParaEtapa(1)
  listaPassos.querySelector('button').focus({ preventScroll: true })
}
function tocarNo(id) {
  if (estado.subEquipe !== 'rede') trocarAba.abaRede()
  if (id === 'voce' && estado.etapaRede === 0) return comecarRede()
  $('#redeInicio').hidden = true
  $('#redePassos').hidden = false
  mostrarNo(id)
  ;[...listaPassos.querySelectorAll('button')].forEach(b => b.removeAttribute('aria-current'))
  medirAlvo()
}
$('#redeComecar').addEventListener('click', comecarRede)
function garantirJoaoVisivel() {
  if (estado.etapaRede < 1) { estado.etapaRede = 1; if (cena) cena.redeEtapa(1) }
  if (cena) cena.redeDestacar('joao')
}
// Mantém a cena coerente com a aba interna: rede de pontos, anéis de níveis ou o João em destaque.
function sincronizarRede() {
  if (!cena || estado.vista !== 'equipe') return
  cena.irPara('equipe', subVista())
  if (estado.subEquipe === 'ganhos') {
    const c = CAMINHOS_GANHO.find(c => c.id === estado.ganho)
    if (c.id === 'venda') {
      cena.redeNiveis(null)
      cena.redeEtapa(Math.max(revelados(), 3))
      cena.redeDestacar(c.no)
    } else cena.redeNiveis({ nivel: estado.nivel, alcance: c.alcance })
    return
  }
  cena.redeNiveis(null)
  if (estado.subEquipe === 'apoio') garantirJoaoVisivel()
  cena.redeEtapa(revelados())
  cena.redeDestacar(estado.subEquipe === 'apoio' ? 'joao' : estado.noAtivo)
}
ligarSubabas($('#equipe .subabas'), id => {
  estado.subEquipe = id === 'abaApoio' ? 'apoio' : id === 'abaGanhos' ? 'ganhos' : 'rede'
  sincronizarRede()
})
// rótulos acompanham os pontos 3D
function posicionarRotulos() {
  requestAnimationFrame(posicionarRotulos)
  if (!cena || estado.vista !== 'equipe') return
  const base = rotulosRede.getBoundingClientRect()
  for (const r of cena.rotulos()) {
    const b = botoesNo[r.id]
    b.classList.toggle('visivel', r.visivel)
    b.style.transform = `translate(${Math.round(r.x - base.left - b.offsetWidth / 2)}px, ${Math.round(r.y - base.top)}px)`
  }
}

// ---------- equipe: como funcionam os ganhos ----------
const plano = CONFIG.plano
const botoesGanho = {}
CAMINHOS_GANHO.forEach(c => {
  const b = el('button', { class: 'pilula', type: 'button', 'aria-pressed': 'false' }, c.nome)
  b.addEventListener('click', () => { vibrar(); mostrarGanho(c.id) })
  $('#caminhosGanho').append(b)
  botoesGanho[c.id] = b
})
const botoesNivel = plano.recompra.map((_, i) => {
  const b = el('button', { class: 'nivel', type: 'button', 'aria-pressed': 'false', 'aria-label': `${i + 1}º nível` }, `${i + 1}º`)
  b.addEventListener('click', () => {
    vibrar()
    estado.nivel = i + 1
    desenharNivel()
    sincronizarRede()
    b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduzido ? 'auto' : 'smooth' })
  })
  $('#listaNiveis').append(b)
  return b
})
function mostrarGanho(id) {
  estado.ganho = id
  const c = CAMINHOS_GANHO.find(c => c.id === id)
  for (const [k, b] of Object.entries(botoesGanho)) b.setAttribute('aria-pressed', k === id)
  $('#ganhoTitulo').textContent = c.titulo
  $('#ganhoTexto').textContent = c.texto
  const venda = id === 'venda'
  $('#ganhoVenda').hidden = !venda
  $('#ganhoNiveis').hidden = venda
  if (!venda) {
    botoesNivel.forEach((b, i) => (b.hidden = i >= c.alcance))
    if (estado.nivel > c.alcance) estado.nivel = 1
    desenharNivel()
  }
  const ficha = $('#fichaGanho')
  ficha.classList.remove('troca')
  void ficha.offsetWidth
  ficha.classList.add('troca')
  sincronizarRede()
  medirAlvo()
}
function desenharNivel() {
  const n = estado.nivel
  const b = bonusDoNivel(plano, n)
  const primeira = estado.ganho === 'primeira'
  botoesNivel.forEach((bt, i) => {
    bt.setAttribute('aria-pressed', i === n - 1)
    bt.classList.toggle('antes', i < n - 1)
  })
  const numero = el('strong', { class: 'pct' }, `${primeira ? b.primeiraCompra : b.recompra}%`)
  const base = el('span', { class: 'pct-base' }, primeira ? 'dos pontos da primeira compra' : 'dos pontos das recompras')
  const topo = el('div', { class: 'pct-linha' })
  topo.append(numero, base)
  const cartao = $('#cartaoNivel')
  cartao.replaceChildren(el('p', { class: 'rotulo' }, `${n}º nível · ${primeira ? 'primeira compra' : 'recompra'}`), topo, el('p', {}, NIVEIS_REDE[n - 1]))
  if (!primeira && b.requisito) cartao.append(el('p', { class: 'requisito' }, `Exige a qualificação ${b.requisito}, que depende das tuas próprias compras no mês.`))
  else cartao.append(el('p', { class: 'requisito' }, 'Exige estar com a compra mensal de ativação em dia.'))
  cartao.classList.remove('troca')
  void cartao.offsetWidth
  cartao.classList.add('troca')
}
{
  // venda direta: a conta do dobro, com os mesmos valores fictícios da calculadora
  const ex = simular({ quantidade: 1, custo: CONFIG.simulacao.custoUnitario, preco: CONFIG.simulacao.precoRevenda })
  const barra = (classe, rotulo, valor, largura) => {
    const d = el('div', { class: 'barra ' + classe, style: `--l:${largura}%` })
    d.append(el('span', {}, rotulo), el('b', {}, formatarReais(valor)))
    return d
  }
  const nota = el('p', { class: 'conta-nota' })
  nota.append(el('span', { class: 'selo' }, rotuloSimulacao(CONFIG.simulacao)), ` ${ex.acrescimo}% sobre o custo · ${ex.margem}% da venda`)
  $('#ganhoConta').append(
    barra('custo', 'Custo', ex.custoUnitario, ex.precoUnitario ? Math.round((ex.custoUnitario / ex.precoUnitario) * 100) : 0),
    barra('venda', 'Venda', ex.precoUnitario, 100), nota)
  $('#ganhoDetalhe').textContent = CAMINHOS_GANHO[0].detalhe
  $('#listaRegras').append(...REGRAS_PLANO.map(r => el('li', {}, r)))
  $('#avisoPlano').textContent = `Percentuais do ${plano.fonte}, lidos em ${dataPorExtenso(plano.lidoEm)}`
    + `${plano.confirmadoPeloJoao ? '' : ` e ainda não confirmados pelo ${nome}`}. Valem sobre pontos, não sobre reais. ${CONFIG.avisos.resultados}`
  const abrir = $('#regrasAbrir')
  abrir.addEventListener('click', () => {
    const aberto = abrir.getAttribute('aria-expanded') === 'true'
    abrir.setAttribute('aria-expanded', String(!aberto))
    $('#listaRegras').hidden = aberto
    medirAlvo()
  })
}

// ---------- equipe: apoio ----------
const svgIcone = d => {
  const ns = $('.marca-simbolo').namespaceURI // espaço de nomes SVG, lido de um ícone da própria página
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  const p = document.createElementNS(ns, 'path')
  p.setAttribute('d', d)
  p.setAttribute('pathLength', '1')
  svg.append(p)
  return svg
}
const apoio = { origem: ORIGENS_APOIO[0].id, item: null }
function desenharApoio(focar) {
  for (const b of $$('#origensApoio button')) b.setAttribute('aria-pressed', b.dataset.origem === apoio.origem)
  const itens = APOIO.filter(a => a.origem === apoio.origem)
  if (!itens.some(a => a.id === apoio.item)) apoio.item = itens[0].id
  $('#listaApoio').replaceChildren(...itens.map((a, i) => {
    const li = el('li', { style: `--i:${i}` })
    const b = el('button', { type: 'button', 'aria-pressed': String(a.id === apoio.item) })
    b.append(svgIcone(a.icone), el('span', {}, a.titulo))
    b.addEventListener('click', () => { vibrar(); apoio.item = a.id; desenharApoio(a.id) })
    b.dataset.apoio = a.id
    li.append(b)
    return li
  }))
  const a = APOIO.find(a => a.id === apoio.item)
  const origem = a.origem === 'joao' ? `Oferecido pelo ${nome}` : `Disponibilizado pela ${CONFIG.marca.nome}`
  $('#cartaoApoio').replaceChildren(el('strong', {}, a.titulo), el('p', {}, a.texto), el('p', {}, origem))
  if (focar) { const b = $(`#listaApoio [data-apoio="${focar}"]`); if (b) b.focus({ preventScroll: true }) }
  medirAlvo()
}
{
  const rep = CONFIG.representante
  const retrato = $('#retrato')
  if (rep.foto) retrato.append(el('img', { src: rep.foto, alt: rep.fotoAlt || `Foto de ${rep.nome}`, width: '152', height: '152', loading: 'lazy' }))
  else { retrato.textContent = rep.nome.charAt(0); retrato.setAttribute('aria-hidden', 'true') }
  $('#boasVindas').textContent = `“${rep.boasVindas}”`
  ORIGENS_APOIO.forEach(o => {
    const b = el('button', { type: 'button', 'aria-pressed': 'false' }, o.nome)
    b.dataset.origem = o.id
    b.addEventListener('click', () => { apoio.origem = o.id; apoio.item = null; desenharApoio() })
    $('#origensApoio').append(b)
  })
  desenharApoio()
}

// ---------- como começar: simulação ilustrativa ----------
const cfgSim = CONFIG.simulacao
const sim = { quantidade: cfgSim.quantidadeInicial, custo: cfgSim.custoUnitario, preco: cfgSim.precoRevenda, despesas: cfgSim.despesas }
const mostrado = new Map()
// troca suave de um número na tela; sem animação quando o movimento é reduzido
function animarValor(alvo, destino, formatar) {
  const atual = mostrado.get(alvo)
  const de = atual ? atual.valor : destino
  if (atual) cancelAnimationFrame(atual.raf)
  if (reduzido || de === destino) { mostrado.set(alvo, { valor: destino, raf: 0 }); alvo.textContent = formatar(destino); return }
  const t0 = performance.now()
  const reg = { valor: de, raf: 0 }
  const passo = agora => {
    const v = Math.min(1, (agora - t0) / 380)
    reg.valor = de + (destino - de) * (1 - Math.pow(1 - v, 3))
    alvo.textContent = formatar(v === 1 ? destino : Math.round(reg.valor * 100) / 100)
    if (v < 1) reg.raf = requestAnimationFrame(passo)
    else reg.valor = destino
  }
  reg.raf = requestAnimationFrame(passo)
  mostrado.set(alvo, reg)
}
const campoQtd = $('#simQuantidade')
const frascos = []
{
  campoQtd.max = cfgSim.quantidadeMaxima
  for (let i = 0; i < 10; i++) {
    const f = el('span', { class: 'frasco', style: `--i:${i}` })
    for (const classe of ['apagado', 'cheio'])
      f.append(el('img', { class: classe, src: 'assets/images/prod-perfume-ambar.webp', alt: '', width: '467', height: '768', loading: 'lazy', decoding: 'async' }))
    $('#vitrineFrascos').append(f)
    frascos.push(f)
  }
  cfgSim.atalhos.forEach(q => {
    const b = el('button', { class: 'pilula', type: 'button', 'aria-pressed': 'false', 'aria-label': `${q} perfumes por mês` }, String(q))
    b.dataset.q = q
    b.addEventListener('click', () => { vibrar(); sim.quantidade = q; desenharSimulacao() })
    $('#simAtalhos').append(b)
  })
  $('#simSelo').textContent = rotuloSimulacao(cfgSim)
  $('[data-sim="aviso"]').textContent = cfgSim.aviso
  $('[data-sim="nota"]').textContent = cfgSim.notaValores
}
function desenharSimulacao() {
  const r = simular(sim, cfgSim.quantidadeMaxima)
  sim.quantidade = r.quantidade
  campoQtd.value = r.quantidade
  campoQtd.style.setProperty('--p', `${(r.quantidade / cfgSim.quantidadeMaxima) * 100}%`)
  const saldo = r.despesas > 0 ? `, resultado após despesas de ${formatarReais(r.resultado)}` : ''
  campoQtd.setAttribute('aria-valuetext', `${r.quantidade} perfumes por mês, lucro bruto de ${formatarReais(r.lucroBruto)}${saldo}`)
  $('#simNumero').textContent = r.quantidade
  $('#vitrineNumero').textContent = r.quantidade
  for (const b of $$('#simAtalhos button')) b.setAttribute('aria-pressed', Number(b.dataset.q) === r.quantidade)
  animarValor($('#simLucro'), r.lucroBruto, formatarReais)
  animarValor($('#simCusto'), r.custoTotal, formatarReais)
  animarValor($('#simFaturamento'), r.faturamento, formatarReais)
  animarValor($('#simFinal'), r.resultado, v => formatarReais(v) + (v < 0 ? ' · prejuízo' : ''))
  $('#simQtd').textContent = r.quantidade === 1 ? '1 perfume' : `${r.quantidade} perfumes`
  $('#simPorVenda').textContent = r.lucroUnitario < 0
    ? 'Preço abaixo do custo: cada venda sai no prejuízo.'
    : `${formatarReais(r.lucroUnitario)} por perfume vendido, antes das despesas`
  const comDespesas = r.despesas > 0
  const principal = comDespesas ? $('#simFinal') : $('#simLucro')
  const detalhe = comDespesas ? $('#simLucro') : $('#simFinal')
  if (!$('#simPrincipal').contains(principal)) {
    $('#simPrincipal').append(principal)
    $('#simLinhaFinal dd').append(detalhe)
  }
  $('#simTitulo').textContent = comDespesas ? 'Resultado após despesas informadas' : 'Lucro bruto no mês'
  $('#simLinhaFinal dt').textContent = comDespesas ? 'Lucro bruto no mês' : 'Resultado após despesas informadas'
  $('#simLinhaFinal').classList.toggle('prejuizo', r.lucroBruto < 0)
  $('.sim-destaque').classList.toggle('prejuizo', r.prejuizo)
  $('#simResumo').textContent = `${r.prejuizo ? 'Prejuízo' : 'Saldo'} após despesas · ${formatarReais(r.resultado)}`
  $('#simResumo').classList.toggle('prejuizo', r.prejuizo)
  const media = (r.quantidade / 30).toLocaleString('pt-BR', { maximumFractionDigits: 2 })
  $('#simMeta').textContent = r.quantidade === 0 ? 'Nenhuma venda no mês' :
    `Meta em 30 dias · ${media} ${r.quantidade === 30 ? 'perfume' : 'perfumes'} por dia em média`
  niveisDaVitrine(r.quantidade, cfgSim.quantidadeMaxima, frascos.length).forEach((n, i) => {
    frascos[i].style.setProperty('--n', n.toFixed(3))
    frascos[i].classList.toggle('aceso', n > 0)
  })
}
campoQtd.addEventListener('input', () => { sim.quantidade = limitarQuantidade(campoQtd.value, cfgSim.quantidadeMaxima); desenharSimulacao() })
const camposSim = { custo: $('#simCampoCusto'), preco: $('#simCampoPreco'), despesas: $('#simCampoDespesas') }
const emTexto = v => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
function preencherCampos() {
  for (const [k, campo] of Object.entries(camposSim)) { campo.value = emTexto(sim[k]); campo.removeAttribute('aria-invalid') }
  $('#simErro').textContent = ''
}
for (const [k, campo] of Object.entries(camposSim)) {
  campo.addEventListener('input', () => {
    const texto = campo.value.trim()
    const v = texto === '' && k === 'despesas' ? 0 : lerValor(texto)
    if (v === null) campo.setAttribute('aria-invalid', 'true')
    else { campo.removeAttribute('aria-invalid'); sim[k] = v; desenharSimulacao() }
    const invalido = Object.values(camposSim).some(c => c.getAttribute('aria-invalid') === 'true')
    $('#simErro').textContent = invalido ? 'Use só números, como 30 ou 30,50. O último valor válido continua na conta.' : ''
  })
  campo.addEventListener('blur', () => { if (campo.getAttribute('aria-invalid') !== 'true') campo.value = emTexto(sim[k]) })
  campo.addEventListener('focus', () => campo.select())
}
$('#simPersonalizar').addEventListener('click', () => {
  const b = $('#simPersonalizar')
  const aberto = b.getAttribute('aria-expanded') === 'true'
  b.setAttribute('aria-expanded', String(!aberto))
  $('#simCampos').hidden = aberto
  medirAlvo()
  if (!aberto) $('#simCampos').scrollIntoView({ block: 'nearest', behavior: reduzido ? 'auto' : 'smooth' })
})
$('#simRestaurar').addEventListener('click', () => {
  Object.assign(sim, { custo: cfgSim.custoUnitario, preco: cfgSim.precoRevenda, despesas: cfgSim.despesas })
  preencherCampos()
  desenharSimulacao()
})
preencherCampos()
desenharSimulacao()

// ---------- como começar ----------
const cartaoKit = $('#cartaoKit')
const botoesKit = {}
ITENS_KIT.forEach(item => {
  const b = el('button', { class: 'pilula', type: 'button', 'aria-pressed': 'false' }, item.nome)
  b.addEventListener('click', () => tocarItemKit(item.id))
  $('#itensKit').append(b)
  botoesKit[item.id] = b
})
function tocarItemKit(id) {
  vibrar()
  const item = ITENS_KIT.find(i => i.id === id)
  const cat = CATEGORIAS.find(c => c.id === item.categoria)
  for (const [k, b] of Object.entries(botoesKit)) b.setAttribute('aria-pressed', k === id)
  botoesKit[id].scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduzido ? 'auto' : 'smooth' })
  const ver = el('button', { class: 'btn-texto', type: 'button' }, `Ver ${cat.nome.toLowerCase()} na prateleira`)
  ver.addEventListener('click', () => { selecionarCategoria(CATEGORIAS.indexOf(cat), false); location.hash = '#produtos' })
  cartaoKit.replaceChildren(el('strong', {}, cat.nome), el('p', {}, cat.descricao), ver)
  if (cena) cena.destacarItemKit(id)
  medirAlvo()
}
$('#listaCondicoes').append(...CONFIG.condicoes.map(c => {
  const t = condicaoParaTela(c)
  const d = el('div', { class: 'condicao' + (t.confirmado ? ' confirmada' : '') })
  d.append(el('dt', {}, t.rotulo), el('span', { class: 'selo' }, t.selo), el('dd', { class: 'valor' }, t.principal), el('dd', { class: 'detalhe' }, t.detalhe))
  return d
}))
{
  const data = dataPorExtenso(CONFIG.condicoesConferidasEm)
  $('#notaCondicoes').textContent = data
    ? `Condições conferidas com ${nome} em ${data}. Confirme antes de decidir: a empresa pode alterar as regras.`
    : `Valores e regras ainda não foram confirmados para esta prévia. Peça ao ${nome} as condições vigentes antes de decidir. ${CONFIG.avisos.resultados}`
}
const listaJornada = $('#listaJornada')
JORNADA.forEach((j, i) => {
  const li = el('li')
  const b = el('button', { type: 'button', 'aria-expanded': i === 0 ? 'true' : 'false' })
  const desc = el('span', { class: 'desc' })
  desc.append(el('span', {}, j.texto))
  b.append(el('span', { class: 'num', 'aria-hidden': 'true' }, String(i + 1).padStart(2, '0')), el('span', { class: 'nome' }, j.titulo), desc)
  b.addEventListener('click', () => {
    const aberto = b.getAttribute('aria-expanded') === 'true'
    $$('button', listaJornada).forEach(o => o.setAttribute('aria-expanded', 'false'))
    b.setAttribute('aria-expanded', String(!aberto))
    // sequência progressiva: as etapas anteriores ficam marcadas e a linha acompanha
    ;[...listaJornada.children].forEach((item, k) => item.classList.toggle('feito', k < i))
    listaJornada.style.setProperty('--progresso', i / (JORNADA.length - 1))
    setTimeout(medirAlvo, 320)
  })
  li.append(b)
  listaJornada.append(li)
})
ligarSubabas($('#comecar .subabas'), id => {
  estado.subComecar = { abaSimular: 'simular', abaKit: 'kit', abaCustos: 'custos', abaJornada: 'jornada' }[id]
  document.body.dataset.comecar = estado.subComecar
  $('#seloComecar').textContent = estado.subComecar === 'simular' ? 'Frascos ilustrativos' : 'Caixa e itens ilustrativos'
})
document.body.dataset.comecar = estado.subComecar
$('#seloComecar').textContent = 'Frascos ilustrativos'

// atalhos entre telas: data-ir="vista:idDaAba" abre a tela já na aba interna certa
$$('[data-ir]').forEach(e => e.addEventListener('click', ev => {
  const [vista, aba] = e.dataset.ir.split(':')
  ev.preventDefault()
  if (trocarAba[aba]) trocarAba[aba]()
  if (estado.vista !== vista) location.hash = '#' + vista
  else $('#' + aba).focus({ preventScroll: true })
}))

// ---------- contato ----------
const folha = $('#folhaContato')
const ativos = contatosAtivos(CONFIG)
let ultimoFoco = null
const ASSUNTOS = {
  equipe: { titulo: 'Quero fazer parte da equipe', texto: () => mensagemEquipe(nome) },
  produtos: { titulo: 'Quero conhecer os produtos', texto: extra => mensagemProdutos(nome, extra) },
  simulacao: { titulo: `Quero começar com o ${nome}`, texto: () => mensagemSimulacao(nome) },
  kits: { titulo: 'Consultar os kits', texto: () => mensagemKits(nome) },
  tabela: { titulo: 'Pedir a tabela atual', texto: () => mensagemTabela(nome) },
  conversa: { titulo: `Falar com o ${nome}`, texto: () => mensagemConversa(nome) },
}
function abrirContato(tipo, extra = {}) {
  if (tipo === 'produtos' && !extra.sugestao && !extra.categoria && estado.sugestao) extra = { sugestao: estado.sugestao }
  const assunto = ASSUNTOS[tipo] || ASSUNTOS.produtos
  const texto = assunto.texto(extra)
  $('#folhaTitulo').textContent = assunto.titulo
  $('#folhaIntro').textContent = `Esta é a mensagem que chega ao ${nome}. Você pode ajustar antes de enviar.`
  $('#folhaMensagem').textContent = texto
  const whats = $('#folhaWhats')
  const link = ativos.whatsapp ? linkWhatsapp(CONFIG.contatos.whatsapp, texto) : null
  if (link) {
    whats.href = link
    whats.target = '_blank'
    whats.rel = 'noopener'
    whats.removeAttribute('aria-disabled')
    $('#folhaNota').textContent = ''
  } else {
    whats.removeAttribute('href')
    whats.setAttribute('aria-disabled', 'true')
    whats.tabIndex = 0
    $('#folhaNota').textContent = 'Nesta prévia o WhatsApp está desativado e nada é enviado. Copie a mensagem para ver como ela fica.'
  }
  ultimoFoco = document.activeElement
  folha.showModal()
}
$$('[data-contato]').forEach(b => b.addEventListener('click', () => abrirContato(b.dataset.contato)))
$('#folhaFechar').addEventListener('click', () => folha.close())
folha.addEventListener('click', e => { if (e.target === folha) folha.close() })
folha.addEventListener('close', () => { if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus({ preventScroll: true }) })
{
  let y0 = null
  const pega = $('.folha-pega')
  pega.addEventListener('pointerdown', e => { y0 = e.clientY; pega.setPointerCapture(e.pointerId) })
  pega.addEventListener('pointerup', e => { if (y0 !== null && e.clientY - y0 > 50) folha.close(); y0 = null })
}
$('#folhaCopiar').addEventListener('click', async () => {
  const texto = $('#folhaMensagem').textContent
  let ok = false
  try { await navigator.clipboard.writeText(texto); ok = true } catch {}
  if (!ok) {
    const sel = getSelection()
    const faixa = document.createRange()
    faixa.selectNodeContents($('#folhaMensagem'))
    sel.removeAllRanges()
    sel.addRange(faixa)
    try { ok = document.execCommand('copy') } catch {}
  }
  $('#folhaNota').textContent = ok ? 'Mensagem copiada.' : 'Não deu para copiar sozinho. A mensagem está selecionada: copie manualmente.'
})
{
  const btn = $('#btnCadastro')
  const link = ativos.cadastro ? linkCadastro(CONFIG.contatos.linkCadastro) : null
  if (link) {
    $('#notaCadastro').textContent = 'O cadastro acontece no site oficial da empresa, em outra aba. Confira as condições antes de concluir.'
    btn.addEventListener('click', () => window.open(link, '_blank', 'noopener'))
  } else {
    btn.setAttribute('aria-disabled', 'true')
    $('#notaCadastro').textContent = `O link oficial de cadastro será informado pelo ${nome}. Nenhum cadastro é feito nesta demonstração e nenhum dado é coletado.`
  }
}

// ---------- toques no palco ----------
{
  let p0 = null
  canvas.addEventListener('pointerdown', e => { p0 = { x: e.clientX, y: e.clientY } })
  canvas.addEventListener('pointerup', e => {
    if (!p0 || !cena) return
    const dx = e.clientX - p0.x, dy = e.clientY - p0.y
    p0 = null
    if (estado.vista === 'produtos' && !estado.quiz && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      vibrar()
      return selecionarCategoria(estado.categoria + (dx < 0 ? 1 : -1))
    }
    if (Math.hypot(dx, dy) > 10) return
    const r = canvas.getBoundingClientRect()
    const alvo = cena.tocar(e.clientX - r.left, e.clientY - r.top)
    if (!alvo) return
    if (alvo.tipo === 'no' && estado.vista === 'equipe') tocarNo(alvo.id)
    if (alvo.tipo === 'kit' && estado.vista === 'comecar') tocarItemKit(alvo.id)
  })
  if (matchMedia('(hover: hover)').matches && !reduzido)
    addEventListener('pointermove', e => { if (cena) cena.ponteiro((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1) })
}

// ---------- modo de captura (arte de compartilhamento e registros) ----------
// ?captura=og monta a composição da arte 1200 × 630; ?abrir=1 já começa com a caixa aberta.
if (parametros.get('captura') === 'og') document.body.dataset.captura = 'og'
if (parametros.get('abrir') === '1' || parametros.get('captura') === 'og') {
  const tentar = () => (cena || document.body.dataset.sem3d !== undefined ? abrirCaixa(true) : setTimeout(tentar, 50))
  tentar()
}

// ---------- roteiro automático (tests/autoteste.js), só com ?autoteste=1 ----------
if (parametros.get('autoteste') === '1') import('../tests/autoteste.js').then(m => m.rodar(parametros.get('ate')))

// ---------- partida ----------
window.__previa = { estado, cena: null, abrirCaixa, selecionarCategoria, abrirContato }
selecionarCategoria(0, false)
mostrarGanho(estado.ganho)
mostrarVista(vistaDoHash(location.hash), false)
requestAnimationFrame(posicionarRotulos)
iniciarCena()
