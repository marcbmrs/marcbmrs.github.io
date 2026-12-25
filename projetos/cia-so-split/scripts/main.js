// Interações da demonstração Cia Só Split. As regras ficam em logica.js; os dados, em config.js.
import { CONFIG } from './config.js'
import { montarMensagem, linkWhatsApp, contatoAtivo, indiceMaisProximo, passo, contagemDeGraus, curvaDoFio, linhasDeAr } from './logica.js'

const $ = (seletor, raiz = document) => raiz.querySelector(seletor)
const $$ = (seletor, raiz = document) => [...raiz.querySelectorAll(seletor)]
const parametros = new URLSearchParams(location.search)
const html = document.documentElement
const reduz = matchMedia('(prefers-reduced-motion: reduce)')
const comMovimento = () => !reduz.matches && parametros.get('mov') !== '0'
const dois = n => String(n + 1).padStart(2, '0')

html.classList.add('js')
html.classList.toggle('mov', comMovimento())
reduz.addEventListener('change', () => html.classList.toggle('mov', comMovimento()))

/* ---------- primeira tela: ligar o ar ---------- */
const palco = $('#palco')
const cena = $('.cena', palco)
const numeros = texto => texto.trim().split(/\s+/).map(Number)
{
  const [sx, sy, sw, sh] = numeros(cena.dataset.aparelho)
  const [ax, ay, aw, ah] = numeros(cena.dataset.saida)
  const [vx, vy] = numeros(cena.dataset.visor)
  Object.entries({ sx, sy, sw, sh, ax, ay, aw, ah, vx, vy }).forEach(([nome, valor]) => cena.style.setProperty('--' + nome, valor))
  const caminhos = $$('.cena__ar path', cena)
  linhasDeAr({ x: ax, y: ay, w: aw, h: ah }, 1536, 1024, caminhos.length).forEach((d, i) => caminhos[i].setAttribute('d', d))
  const gradiente = $('#gAr')
  gradiente.setAttribute('y1', (ay + ah) * 1024)
  gradiente.setAttribute('y2', (ay + ah + 0.36) * 1024)
}
let contagem = []
function ligarAr(ligar = palco.dataset.ar !== 'ligado') {
  contagem.forEach(clearTimeout)
  contagem = []
  palco.dataset.ar = ligar ? 'ligado' : 'desligado'
  const controle = $('.controle')
  controle.setAttribute('aria-pressed', String(ligar))
  $('[data-ligar-texto]').textContent = ligar ? 'Desligar' : 'Ligar o ar'
  const mostrar = graus => {
    $('[data-graus]').textContent = graus + '°'
    $('[data-graus-lcd]').textContent = graus + '°'
  }
  if (!ligar) return void ($('[data-graus-lcd]').textContent = '--°')
  const graus = contagemDeGraus(27, 23)
  if (!comMovimento()) return mostrar(graus.at(-1))
  graus.forEach((g, i) => contagem.push(setTimeout(() => mostrar(g), i * 520)))
}
$$('[data-ligar]').forEach(botao => botao.addEventListener('click', () => ligarAr()))

/* ---------- trilhos de deslizar ---------- */
function criarTrilho(trilho, aoMudar) {
  const itens = [...trilho.children]
  const inicios = () => itens.map(item => item.offsetLeft - itens[0].offsetLeft)
  let atual = 0, quadro = 0
  const ir = (indice, suave = true) => {
    const destino = inicios()[indice]
    trilho.scrollTo({ left: destino, behavior: suave && comMovimento() ? 'smooth' : 'instant' })
    if (!suave || !comMovimento()) definir(indice)
  }
  const definir = indice => {
    if (indice === atual) return
    atual = indice
    aoMudar(atual)
  }
  trilho.addEventListener('scroll', () => {
    cancelAnimationFrame(quadro)
    quadro = requestAnimationFrame(() => definir(indiceMaisProximo(trilho.scrollLeft, inicios())))
  }, { passive: true })
  trilho.addEventListener('keydown', evento => {
    const direcao = { ArrowRight: 1, ArrowLeft: -1 }[evento.key]
    if (!direcao) return
    evento.preventDefault()
    ir(passo(atual, itens.length, direcao))
  })
  return { ir, itens, get atual() { return atual } }
}
function ligarSetas(seletor, atributo, trilho) {
  const setas = $$(seletor)
  const atualizar = () => setas.forEach(seta => { seta.disabled = passo(trilho.atual, trilho.itens.length, Number(seta.dataset[atributo])) === trilho.atual })
  setas.forEach(seta => seta.addEventListener('click', () => trilho.ir(passo(trilho.atual, trilho.itens.length, Number(seta.dataset[atributo])))))
  atualizar()
  return atualizar
}

/* ---------- de perto: pontos, detalhes e o fio azul ---------- */
const grade = $('#perto')
const pontos = $$('.ponto', grade)
const fio = $('.fio', grade)
const doca = $('#doca')
let setasDetalhe = () => {}
const detalhes = criarTrilho($('#detalhes'), indice => marcarDetalhe(indice, true))

function desenharFio(animar) {
  const base = grade.getBoundingClientRect()
  const ponto = pontos[detalhes.atual].getBoundingClientRect()
  const cartao = detalhes.itens[detalhes.atual]
  const trilho = $('#detalhes').getBoundingClientRect()
  const inicio = { x: ponto.left + ponto.width / 2 - base.left, y: ponto.top + ponto.height / 2 - base.top }
  const aoLado = trilho.left > ponto.right
  // o cartão ativo fica sempre no começo do trilho, então a linha termina no canto de cima dele
  const fim = { x: trilho.left - base.left + 1, y: trilho.top - base.top + (aoLado ? 20 : 0) }
  const caminho = $('path', fio)
  caminho.setAttribute('d', curvaDoFio(inicio, fim, aoLado ? 'lado' : 'baixo'))
  void cartao
  fio.classList.remove('desenha', 'some')
  if (animar) void caminho.getBoundingClientRect()
  fio.classList.add('desenha')
}
function marcarDetalhe(indice, escolhido) {
  pontos.forEach((ponto, i) => i === indice ? ponto.setAttribute('aria-current', 'true') : ponto.removeAttribute('aria-current'))
  detalhes.itens.forEach((item, i) => item.classList.toggle('ativo', i === indice))
  $('[data-detalhe-atual]').textContent = dois(indice)
  setasDetalhe()
  desenharFio(true)
  if (escolhido) {
    doca.classList.add('ligada')
    clearTimeout(marcarDetalhe.espera)
    marcarDetalhe.espera = setTimeout(() => doca.classList.remove('ligada'), 2200)
  }
}
pontos.forEach((ponto, i) => ponto.addEventListener('click', () => {
  if (detalhes.atual === i) return desenharFio(true)
  fio.classList.add('some')
  detalhes.ir(i)
}))
setasDetalhe = ligarSetas('[data-detalhe-passo]', 'detalhePasso', detalhes)
marcarDetalhe(0, false)
new ResizeObserver(() => desenharFio(false)).observe(grade)

/* ---------- serviços: modo instalação ou manutenção ---------- */
const servicos = $('#servicos')
const teclas = $$('.modo__tecla', servicos)
function escolherModo(modo, focar) {
  servicos.dataset.modo = modo
  teclas.forEach(tecla => {
    const ativa = tecla.dataset.modo === modo
    tecla.setAttribute('aria-selected', String(ativa))
    tecla.tabIndex = ativa ? 0 : -1
    $('#' + tecla.getAttribute('aria-controls')).hidden = !ativa
    if (ativa && focar) tecla.focus()
  })
}
teclas.forEach((tecla, i) => {
  tecla.addEventListener('click', () => escolherModo(tecla.dataset.modo))
  tecla.addEventListener('keydown', evento => {
    if (evento.key !== 'ArrowRight' && evento.key !== 'ArrowLeft') return
    evento.preventDefault()
    escolherModo(teclas[(i + 1) % teclas.length].dataset.modo, true)
  })
})
escolherModo('instalacao')

/* ---------- ambientes: galeria e imagem ampliada ---------- */
let setasAmbiente = () => {}
const galeria = criarTrilho($('#galeria'), () => setasAmbiente())
setasAmbiente = ligarSetas('[data-ambiente-passo]', 'ambientePasso', galeria)
const visor = $('#visor')
function aproximar(sim) {
  visor.classList.toggle('zoom', sim)
  $('#visor-zoom').setAttribute('aria-pressed', String(sim))
  $('#visor-zoom').setAttribute('aria-label', sim ? 'Ver a imagem inteira' : 'Aproximar a imagem')
  const area = $('#visor-area')
  if (sim) requestAnimationFrame(() => area.scrollTo((area.scrollWidth - area.clientWidth) / 2, (area.scrollHeight - area.clientHeight) / 2))
}
$$('[data-ampliar]').forEach(botao => botao.addEventListener('click', () => {
  const figura = botao.closest('.ambiente'), imagem = $('img', figura)
  $('#visor-imagem').src = imagem.dataset.grande || imagem.currentSrc || imagem.src
  $('#visor-imagem').alt = imagem.alt
  $('#visor-titulo').textContent = figura.dataset.ambiente
  aproximar(false)
  visor.showModal()
}))
$('#visor-zoom').addEventListener('click', () => aproximar(!visor.classList.contains('zoom')))
$('#visor-fechar').addEventListener('click', () => visor.close())
$('#visor-imagem').addEventListener('click', () => aproximar(!visor.classList.contains('zoom')))

/* ---------- contato: mensagem pronta, sem cadastro ---------- */
const folha = $('#folha')
const formulario = $('#folha-form')
const estado = { referencia: null }
const ativo = contatoAtivo(CONFIG)
const dados = () => {
  const campos = new FormData(formulario)
  return { responsavel: CONFIG.responsavel, empresa: CONFIG.empresa, servico: campos.get('servico'), cidade: campos.get('cidade'), observacao: campos.get('observacao'), referencia: estado.referencia }
}
function atualizarMensagem() {
  $('#previa-mensagem').textContent = montarMensagem(dados())
  $('#folha-estado').textContent = ''
  const referencia = $('#referencia')
  referencia.hidden = !estado.referencia
  if (estado.referencia) $('[data-referencia-texto]').textContent = (estado.referencia.tipo === 'detalhe' ? 'Detalhe: ' : 'Ambiente: ') + estado.referencia.nome
}
function abrirFolha({ referencia = null, servico } = {}) {
  estado.referencia = referencia
  if (servico) formulario.elements.servico.value = servico
  atualizarMensagem()
  folha.showModal()
}
$('#folha-aviso').hidden = ativo
$$('[data-contato]').forEach(botao => botao.addEventListener('click', () => {
  const tipo = botao.dataset.contato
  if (tipo === 'direto' && ativo) return void (location.href = linkWhatsApp(CONFIG.whatsapp, montarMensagem({ responsavel: CONFIG.responsavel, empresa: CONFIG.empresa })))
  if (tipo === 'detalhe') return abrirFolha({ referencia: { tipo, nome: botao.closest('[data-detalhe]').dataset.detalhe } })
  if (tipo === 'ambiente') return abrirFolha({ referencia: { tipo, nome: botao.closest('[data-ambiente]').dataset.ambiente } })
  if (tipo === 'servico') return abrirFolha({ servico: botao.dataset.servico })
  abrirFolha()
}))
formulario.addEventListener('input', atualizarMensagem)
// tocar de novo numa opção marcada desfaz a escolha: nada aqui é obrigatório
$$('input[type=radio]', formulario).forEach(opcao => {
  opcao.addEventListener('pointerdown', () => { opcao.dataset.estava = String(opcao.checked) })
  opcao.addEventListener('click', () => {
    if (opcao.dataset.estava === 'true') { opcao.checked = false; atualizarMensagem() }
    opcao.dataset.estava = 'false'
  })
})
$('[data-referencia-remover]').addEventListener('click', () => { estado.referencia = null; atualizarMensagem() })
$('#folha-abrir').addEventListener('click', () => {
  const mensagem = montarMensagem(dados())
  if (ativo) return void window.open(linkWhatsApp(CONFIG.whatsapp, mensagem), '_blank', 'noopener')
  $('#folha-estado').textContent = `Simulação: esta mensagem abriria no WhatsApp do ${CONFIG.responsavel}. Nada foi enviado.`
})
$('#folha-copiar').addEventListener('click', async () => {
  const mensagem = montarMensagem(dados())
  try {
    await navigator.clipboard.writeText(mensagem)
    $('#folha-estado').textContent = 'Mensagem copiada.'
  } catch {
    $('#folha-estado').textContent = 'Não consegui copiar aqui. Selecione o texto da mensagem acima.'
  }
})
// tocar fora fecha; Esc e o foco de volta ficam por conta do <dialog>
for (const janela of [folha, visor]) janela.addEventListener('click', evento => { if (evento.target === janela) janela.close() })
formulario.addEventListener('keydown', evento => { if (evento.key === 'Enter' && evento.target.matches('input')) evento.preventDefault() })

/* ---------- entrada das seções ---------- */
const observador = new IntersectionObserver(entradas => entradas.forEach(entrada => {
  if (!entrada.isIntersecting) return
  entrada.target.classList.add('visto')
  if (entrada.target === grade) desenharFio(true)
  observador.unobserve(entrada.target)
}), { threshold: 0.25 })
$$('.revela, .contato, #perto').forEach(alvo => observador.observe(alvo))

if (parametros.get('autoteste')) import('../tests/autoteste.js').then(modulo => modulo.rodar())
