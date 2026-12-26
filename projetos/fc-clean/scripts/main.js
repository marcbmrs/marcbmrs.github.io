/* FC Clean • interações da prévia. Regras em logica.js, desenhos em sofa.js. */
const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const calmo = matchMedia('(prefers-reduced-motion: reduce)')
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';')
const vibra = () => { try { navigator.vibrate?.(8) } catch {} }
const {sofaSVG, aplica, toca, colchaoSVG} = window.FCDesenho

/* ---------- Ícones (traço único, 24 px) ---------- */
const tracos = {
  casa:'M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10M10 19.5v-5h4v5',
  lista:'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
  pedido:'M9 4.5h6v3H9zM9 6H6.5v14.5h11V6H15M9.3 13.6l2 2 3.6-4.2',
  brilho:'M11 4c.6 4.2 2.3 5.9 6.5 6.5-4.2.6-5.9 2.3-6.5 6.5-.6-4.2-2.3-5.900-6.500-6.500C8.700 9.900 10.400 8.200 11 4zM18.500 15v4M16.500 17h4',
  zap:'M4 20l1.300-4.200A8.500 8.500 0 1 1 8.400 18.900zM9.200 8.300c-.7 1.400.200 3.300 1.700 4.800s3.400 2.400 4.800 1.700l.5-1.600-1.900-.900-.800.800c-1-.400-2.300-1.700-2.700-2.700l.800-.800-.900-1.900z',
  camera:'M4 8h3l1.500-2.500h7L17 8h3v11H4zM12 16.700a3.300 3.300 0 1 0 0-6.600 3.300 3.300 0 0 0 0 6.600z',
  lapis:'M4 20l1-4L16.500 4.500l3 3L8 19zM14.500 6.500l3 3',
  seta:'M5 12h14M13 6l6 6-6 6', atras:'M19 12H5M11 6l-6 6 6 6',
  voltar:'M4.500 12a7.500 7.500 0 1 0 2.300-5.400M4.500 4.500V9H9',
  gira:'M4 12c0-2.200 3.600-4 8-4s8 1.800 8 4-3.600 4-8 4M9.500 13.500 12 16l-2.500 2.500',
  x:'M6 6l12 12M18 6 6 18', check:'M5 12.500l4.500 4.500L19 7.500', mais:'M12 5v14M5 12h14', menos:'M5 12h14',
  toque:'M9 11V5.500a1.500 1.500 0 0 1 3 0V10l5 1.200c1.300.300 2 1.400 1.800 2.700L18 19.500h-7.500L6 14.500c-.800-1 .500-2.300 1.500-1.500L9 14.500',
  lixo:'M5 7h14M9.500 7V4.500h5V7M7 7l.800 12.500h8.400L17 7M10 10.500v6M14 10.500v6',
  copia:'M9 9h10.500v10.500H9zM15 9V4.500H4.500V15H9',
  sofa:'M5 11V8a2.500 2.500 0 0 1 2.500-2.500h9A2.500 2.500 0 0 1 19 8v3M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3zM6 18v2M18 18v2',
  cama:'M3 19V6M3 15h18v4M21 15v-2.500a2.500 2.500 0 0 0-2.500-2.500H10v5M5.500 11.500h2',
  cadeira:'M7 12V5.500A1.500 1.500 0 0 1 8.500 4h7A1.500 1.500 0 0 1 17 5.500V12M5.500 12h13v3h-13zM7 15v5M17 15v5',
  poltrona:'M7 11V7.500A3.500 3.500 0 0 1 10.500 4h3A3.500 3.500 0 0 1 17 7.500V11M4 12.500a1.800 1.800 0 0 1 3.600 0V15h8.800v-2.500a1.800 1.800 0 0 1 3.600 0V18H4zM7 18v2M17 18v2',
  tapete:'M5.500 5h13v14h-13zM8.500 5V3M12 5V3M15.500 5V3M8.500 21v-2M12 21v-2M15.500 21v-2M9 9h6v6H9z',
  rolo:'M3 4h18v3H3zM5.500 7v10h11V7M5.500 13.500h11M19 7v11.500M19 20.500v.01',
  carro:'M4 16v-4l2-5h12l2 5v4M3 16h18v2.500H3zM6 12h12M7 18.500V20M17 18.500V20M7.500 14.300h.01M16.500 14.300h.01'
}
const icone = k => `<svg class="ic" aria-hidden="true" viewBox="0 0 24 24"><path d="${tracos[k]}"/></svg>`
$$('[data-icon]').forEach(i => i.innerHTML = icone(i.dataset.icon))

/* ---------- Estado (fica só neste aparelho, até fechar a aba) ---------- */
let itens = [], foto = false, rascunho, editando = -1, passo = 0, origem = null, removido = null, pinAtivo = null
let rascMsg = null          // {texto, base}: mensagem editada à mão e o texto automático de onde partiu
let depois = 0, salvando = false   // transição agendada após adicionar uma peça
let novos = [], sofaVivo = null     // peças adicionadas desde que a folha abriu; sofá em tela
const CHAVE = 'fcclean-pedido-v2'
try {
  const s = JSON.parse(sessionStorage.getItem(CHAVE) || 'null')
  if(s && Array.isArray(s.itens)){
    itens = s.itens.filter(i => servicos[i.tipo]).slice(0, 30); foto = !!s.foto
    if(s.msg && typeof s.msg.texto === 'string') rascMsg = {texto:s.msg.texto.slice(0, 1500), base:String(s.msg.base)}
  }
} catch {}
const guarda = () => { try { sessionStorage.setItem(CHAVE, JSON.stringify({itens, foto, msg:rascMsg})) } catch {} }
const fala = t => { $('#voz').textContent = ''; setTimeout(() => $('#voz').textContent = t, 60) }

/* ---------- Casa interativa ---------- */
const cena = $('#cena'), palco = $('#palco'), pins = $('#pins'), foco = $('.foco')
const fotos = $$('img[data-comodo]', cena)
let comodo = 0, trocando = 0

$('#comodos').innerHTML = ambientes.map((a, i) =>
  `<button type="button" data-room="${i}" aria-pressed="${!i}"><span class="mini m${i}"></span><span class="nome">${a.nome}</span><i class="tem" hidden></i></button>`).join('')

function desenhaPins(){
  pins.innerHTML = Object.entries(ambientes[comodo].pontos).map(([k, [x, y]], i) =>
    `<button type="button" class="pin${x > 62 ? ' esq' : ''}" data-item="${k}" style="left:${x}%;top:${y}%;--i:${i}">
      <span class="bolha">${icone('mais')}${icone('check')}</span><span class="rot">${servicos[k].nome}<b></b></span></button>`).join('')
  marca()
}

function vaiPara(i, dir){
  const n = ambientes.length, novo = (i + n) % n
  if(novo === comodo) return
  dir ??= novo > comodo ? 1 : -1
  const sai = fotos[comodo], entra = fotos[novo]
  comodo = novo
  entra.alt = ambientes[novo].alt; sai.alt = ''
  clearTimeout(trocando)
  fotos.forEach(f => f.classList.remove('entra', 'saindo', 'on'))
  sai.classList.add('saindo'); entra.classList.add('on')
  if(!calmo.matches){
    cena.dataset.dir = dir
    entra.classList.add('entra'); cena.classList.remove('passa'); void cena.offsetWidth; cena.classList.add('passa')
  }
  trocando = setTimeout(() => { sai.classList.remove('saindo'); entra.classList.remove('entra'); cena.classList.remove('passa') }, 720)
  $$('#comodos button').forEach((b, k) => b.setAttribute('aria-pressed', k === novo))
  desenhaPins()
  $('#dica').classList.add('some')
  fala('Ambiente: ' + ambientes[novo].nome)
}

function ilumina(pin){
  if(!pin){ foco.classList.remove('on'); return }
  const [x, y, rx, ry] = ambientes[comodo].pontos[pin.dataset.item]
  foco.style.cssText = `--x:${x}%;--y:${y}%;--rx:${rx}%;--ry:${ry}%`
  foco.classList.add('on')
}
pins.addEventListener('pointerover', e => { const p = e.target.closest('.pin'); if(p && e.pointerType === 'mouse') ilumina(p) })
pins.addEventListener('pointerout', e => { if(e.pointerType === 'mouse' && !pinAtivo) ilumina(null) })
pins.addEventListener('focusin', e => ilumina(e.target.closest('.pin')))
pins.addEventListener('focusout', () => { if(!pinAtivo) ilumina(null) })

function aproxima(pin){
  pinAtivo = pin
  ilumina(pin)
  cena.style.transformOrigin = pin.style.left + ' ' + pin.style.top
  cena.classList.add('zoom')
}
function afasta(){ pinAtivo = null; cena.classList.remove('zoom'); ilumina(null) }

/* Gesto de arrastar para trocar de ambiente e leve paralaxe com o mouse */
let toqueIni = null
palco.addEventListener('pointerdown', e => { toqueIni = e.pointerType === 'mouse' ? null : {x:e.clientX, y:e.clientY} })
palco.addEventListener('pointerup', e => {
  if(!toqueIni) return
  const dx = toqueIni.x - e.clientX, dy = toqueIni.y - e.clientY
  toqueIni = null
  if(Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) vaiPara(comodo + Math.sign(dx), Math.sign(dx))
})
palco.addEventListener('pointercancel', () => toqueIni = null)
palco.addEventListener('pointermove', e => {
  if(e.pointerType !== 'mouse' || calmo.matches) return
  const r = palco.getBoundingClientRect()
  cena.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5).toFixed(3))
  cena.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5).toFixed(3))
})
palco.addEventListener('pointerleave', () => { cena.style.setProperty('--px', 0); cena.style.setProperty('--py', 0) })
$('#comodos').addEventListener('keydown', e => {
  const d = {ArrowRight:1, ArrowLeft:-1}[e.key]
  if(!d) return
  e.preventDefault(); vaiPara(comodo + d, d); $('#comodos [aria-pressed=true]').focus()
})

/* ---------- Lista de serviços ---------- */
$('#grid').innerHTML = Object.entries(servicos).map(([k, s]) =>
  `<li><button type="button" class="serv" data-item="${k}"><span class="serv-ic">${icone(k)}</span><span class="serv-tx"><strong>${s.nome}</strong><small>${s.dica}</small></span><span class="serv-mais">${icone('mais')}<b></b></span></button></li>`).join('')

let contaAnt = null
const repete = (el, classe) => { el.classList.remove(classe); void el.offsetWidth; el.classList.add(classe) }
const pulsa = () => { if(!calmo.matches) repete($('.aba-central'), 'pulsa') }

/* Depois de adicionar e fechar a folha, a peça segue da casa até o botão do orçamento */
function voa(tipos){
  const g = $('.gota'), d = (g.offsetWidth ? g : $('.aba-central')).getBoundingClientRect()
  const x1 = d.left + d.width / 2, y1 = d.top + d.height / 2
  ;[...new Set(tipos)].slice(0, 3).forEach((t, i) => {
    const o = $(`#pins [data-item="${t}"] .bolha`)?.getBoundingClientRect()
    if(!o || o.bottom < 60 || o.top > innerHeight - 60) return
    const el = document.createElement('span')
    el.className = 'voa'; el.innerHTML = icone(t); el.setAttribute('aria-hidden', 'true')
    document.body.append(el)
    const x0 = o.left + o.width / 2, y0 = o.top + o.height / 2
    el.animate([
      {transform:`translate(${x0}px,${y0}px) scale(.6)`, opacity:0},
      {transform:`translate(${x0}px,${y0 - 10}px) scale(1)`, opacity:1, offset:.18},
      {transform:`translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - 26}px) scale(1.05)`, opacity:1, offset:.6},
      {transform:`translate(${x1}px,${y1}px) scale(.4)`, opacity:.3}
    ], {duration:640, delay:60 + i * 110, easing:'cubic-bezier(.45,0,.25,1)', fill:'both'}).onfinish = () => { el.remove(); pulsa() }
  })
}

/* Reflete o pedido em toda a página: bolhas, ambientes, lista e aba central */
function marca(){
  const n = total(itens) + (foto ? 1 : 0)
  $('#conta').textContent = n; $('#conta').hidden = !n
  if(contaAnt !== null && contaAnt !== n) pulsa()
  contaAnt = n
  $('.aba-central').setAttribute('aria-label', n ? `Meu orçamento, ${n} ${n > 1 ? 'itens' : 'item'}` : 'Meu orçamento')
  $$('.pin, .serv').forEach(b => {
    const q = contagem(itens, b.dataset.item)
    b.classList.toggle('tem', q > 0)
    $('b', b).textContent = q || ''
    if(b.classList.contains('pin')) b.setAttribute('aria-label', servicos[b.dataset.item].nome + (q ? `, ${q} no pedido` : ', adicionar ao pedido'))
  })
  $$('#comodos button').forEach((b, i) => $('.tem', b).hidden = !Object.keys(ambientes[i].pontos).some(t => contagem(itens, t)))
}

/* ---------- Folha (dialog) ---------- */
const folha = $('#folha'), sheet = $('#sheet')
function abre(titulo, corpo, {classe = '', voltar = ''} = {}){
  clearTimeout(depois); depois = 0; salvando = false
  sofaVivo?.pausa(); sofaVivo = null
  if(fechando){ clearTimeout(fechando); fechando = 0 }
  const jaAberta = folha.open
  sheet.innerHTML = `<div class="cab">${voltar ? `<button type="button" class="cab-voltar" data-action="${voltar}" aria-label="Voltar">${icone('atras')}</button>` : ''}<h2 id="titulo" tabindex="-1">${titulo}</h2></div>${corpo}`
  folha.className = classe
  if(jaAberta && !calmo.matches) repete(sheet, 'troca'); else sheet.classList.remove('troca')
  if(!folha.open){
    origem = document.activeElement; novos = []
    folha.showModal()
    document.documentElement.classList.add('travado')
  }
  sheet.scrollTop = 0
  $('#titulo').focus({preventScroll:true})
}
folha.addEventListener('close', () => {
  clearTimeout(depois); depois = 0; salvando = false
  sofaVivo?.pausa(); sofaVivo = null
  clearTimeout(fechando); fechando = 0
  folha.classList.remove('saindo'); folha.style.removeProperty('--dy')
  document.documentElement.classList.remove('travado')
  afasta()
  if(location.hash === '#orcamento') history.replaceState(null, '', location.pathname + location.search)
  const alvo = origem?.isConnected ? origem : $('.aba-central')
  alvo.focus({preventScroll:true})
  if(novos.length && !calmo.matches) voa(novos)
  novos = []
})
/* Fechar com saída animada. Abrir outra vista no meio do caminho cancela o fechamento. */
let fechando = 0
function fecha(){
  if(!folha.open || fechando) return
  clearTimeout(depois); depois = 0; salvando = false
  if(calmo.matches) return folha.close()
  folha.classList.add('saindo')
  fechando = setTimeout(() => { fechando = 0; folha.close() }, 200)
}
folha.addEventListener('cancel', e => { if(!calmo.matches && !fechando){ e.preventDefault(); fecha() } })
folha.addEventListener('click', e => { if(e.target === folha) fecha() })
/* Arrastar a pega para baixo fecha */
const pega = $('#pega')
pega.addEventListener('pointerdown', e => {
  const y0 = e.clientY
  pega.setPointerCapture(e.pointerId)
  const move = m => folha.style.transform = `translateY(${Math.max(0, m.clientY - y0)}px)`
  const fim = u => {
    pega.removeEventListener('pointermove', move); pega.removeEventListener('pointerup', fim); pega.removeEventListener('pointercancel', fim)
    const dy = Math.max(0, u.clientY - y0)
    folha.style.transform = ''
    if(dy > 70){ folha.style.setProperty('--dy', dy + 'px'); fecha() }
  }
  pega.addEventListener('pointermove', move); pega.addEventListener('pointerup', fim); pega.addEventListener('pointercancel', fim)
})
/* Teclado virtual: mantém a folha acima dele */
if(window.visualViewport){
  const vv = visualViewport, ajusta = () => {
    document.documentElement.style.setProperty('--teclado', Math.max(0, innerHeight - vv.height - vv.offsetTop) + 'px')
    document.documentElement.style.setProperty('--vh', vv.height + 'px')
  }
  vv.addEventListener('resize', ajusta); vv.addEventListener('scroll', ajusta)
}
sheet.addEventListener('focusin', e => { if(e.target.matches('input[type=text],textarea')) setTimeout(() => e.target.scrollIntoView({block:'center', behavior:'auto'}), 250) })

const btn = (acao, rotulo, classe = 'cheio', extra = '') => `<button type="button" class="btn ${classe}" data-action="${acao}" ${extra}>${rotulo}</button>`
const linhaServico = k => `<button type="button" class="serv" data-item="${k}"><span class="serv-ic">${icone(k)}</span><span class="serv-tx"><strong>${servicos[k].nome}</strong><small>${servicos[k].dica}</small></span><span class="serv-mais">${icone('seta')}</span></button>`

/* ---------- Vistas do orçamento ---------- */
function comoPedir(aviso = ''){
  abre('Como você prefere pedir?', `${aviso}
    <div class="caminhos">
      <button type="button" class="caminho" data-action="photo"><span class="caminho-ic">${icone('camera')}</span><span><strong>Tenho uma foto</strong><small>O jeito mais rápido. Você manda a foto na conversa.</small></span>${icone('seta')}</button>
      <button type="button" class="caminho" data-action="describe"><span class="caminho-ic">${icone('lapis')}</span><span><strong>Quero descrever</strong><small>Sem foto agora? A gente pergunta só o essencial.</small></span>${icone('seta')}</button>
    </div>
    <p class="fino">Dá pra juntar várias peças no mesmo pedido.</p>`)
}

function descrever(){
  abre('O que você quer higienizar?', `<div class="escolha">${Object.keys(servicos).map(linhaServico).join('')}</div>`,
    {voltar: itens.length || foto ? 'order' : 'como'})
}

function miniatura(item){
  if(item.tipo === 'sofa') return `<span class="item-fig sofa-fig" data-sofa='${esc(JSON.stringify(item))}'>${sofaSVG({mini:true})}</span>`
  return `<span class="item-fig">${icone(item.tipo)}</span>`
}

function pedido(aviso = '', destaque = -1){
  if(!itens.length && !foto) return comoPedir(aviso)
  const linhas = itens.map((it, i) => {
    const d = detalhes(it), semQtd = it.tipo === 'carro'
    return `<li class="item${i === destaque ? ' novo' : ''}">${miniatura(it)}
      <div class="item-tx"><strong>${servicos[it.tipo].nome}</strong>${d.length ? `<p>${d.map(esc).join(' · ')}</p>` : ''}${it.obs ? `<p class="item-obs">“${esc(it.obs)}”</p>` : ''}
        <div class="item-acoes"><button type="button" data-edit="${i}">Editar</button><button type="button" data-remove="${i}" aria-label="Remover ${servicos[it.tipo].nome}">Remover</button></div></div>
      ${semQtd ? '' : `<div class="qtd" role="group" aria-label="Quantidade de ${servicos[it.tipo].plural}"><button type="button" data-q="${i}:-1" aria-label="Diminuir"${it.qtd < 2 ? ' disabled' : ''}>${icone('menos')}</button><output>${it.qtd}</output><button type="button" data-q="${i}:1" aria-label="Aumentar">${icone('mais')}</button></div>`}</li>`
  }).join('')
  const soFoto = foto ? `<li class="item"><span class="item-fig">${icone('camera')}</span><div class="item-tx"><strong>${itens.length ? 'Foto de outra peça' : 'Orçamento por foto'}</strong><p>Você anexa a foto na conversa.</p><div class="item-acoes"><button type="button" data-action="semfoto">Remover</button></div></div></li>` : ''
  const sug = sugestoes(itens)
  abre('Seu pedido', `${aviso}<ul class="itens">${linhas}${soFoto}</ul>
    ${sug.length ? `<div class="sug"><p>Aproveite e inclua</p><div>${sug.map(k => `<button type="button" data-item="${k}">${icone(k)}${servicos[k].nome}${icone('mais')}</button>`).join('')}</div></div>` : ''}
    <div class="pe-folha">${btn('zap', 'Ver a mensagem' + icone('seta'))}${btn('describe', icone('mais') + 'Adicionar outra peça', 'linha')}</div>
    <p class="fino">O valor é definido pela FC Clean depois de avaliar cada peça.</p>`)
  $$('.sofa-fig', sheet).forEach(f => aplica($('svg', f), JSON.parse(f.dataset.sofa)))
}

function porFoto(){
  const ja = new Set(tiposComFoto(itens))
  abre('Orçamento por foto', `
    <div class="visor" aria-hidden="true"><i></i><i></i><i></i><i></i>${sofaSVG({mini:true})}</div>
    <ul class="dicas-foto"><li>${icone('check')}Enquadre a peça inteira, com boa luz.</li><li>${icone('check')}Tem mancha? Faça também uma foto de perto.</li></ul>
    <fieldset class="grupo"><legend>O que vai aparecer na foto? <small>opcional</small></legend>
      <div class="ops fichas">${Object.keys(servicos).map(k => `<button type="button" class="op" data-nafoto="${k}" aria-pressed="${ja.has(k)}">${icone(k)}${servicos[k].nome}</button>`).join('')}</div></fieldset>
    <div class="pe-folha">${btn('fotopronta', 'Preparar mensagem' + icone('seta'))}</div>
    <p class="fino">Você anexa a foto na conversa do WhatsApp. O site não recebe nem envia arquivos.</p>`,
    {voltar: itens.length ? 'order' : 'como'})
  aplica($('.visor svg'), {lugares:'3', cor:'Azul'})
}

function verMensagem(){
  const comFoto = foto || itens.some(i => i.foto)
  const auto = mensagem(itens, foto), m = textoMensagem(auto, rascMsg)
  if(m.estado === 'auto') rascMsg = null
  const aviso = {
    editada: `Você editou este texto. <button type="button" data-action="msgauto">Voltar ao automático</button>`,
    desatualizada: `<strong>O pedido mudou depois da sua edição.</strong> Seu texto foi mantido. <button type="button" data-action="msgauto">Atualizar com o pedido atual</button>`
  }[m.estado]
  abre('Sua mensagem', `
    <div class="conversa">
      <div class="conversa-topo"><img src="assets/icons/fc.svg" alt="" width="34" height="34"><span><strong>FC Clean</strong><small>conversa simulada</small></span></div>
      <div class="conversa-corpo"><label class="so-leitor" for="msg">Mensagem editável</label><textarea id="msg" rows="6" maxlength="1500" spellcheck="false"></textarea></div>
    </div>
    <p class="aviso-folha msg-aviso" id="msg-aviso" role="status"${aviso ? '' : ' hidden'}>${aviso || ''}</p>
    ${comFoto ? `<p class="lembrete">${icone('camera')}Na conversa, anexe a foto da peça inteira.</p>` : ''}
    <div class="pe-folha">${btn('enviar', icone('zap') + 'Enviar pelo WhatsApp', 'zapbtn')}${btn('copy', icone('copia') + 'Copiar mensagem', 'linha')}</div>
    <p class="fino" role="status" id="retorno">Pode editar o texto antes de enviar.</p>`, {voltar:'order'})
  const t = $('#msg')
  t.value = m.texto
  const cresce = () => { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight + 2, 320) + 'px' }
  t.addEventListener('input', () => {
    cresce()
    /* Guarda a edição junto com o texto automático de onde ela partiu (só neste aparelho, até fechar a aba) */
    rascMsg = t.value === auto ? null : {texto:t.value, base:rascMsg?.base ?? auto}
    guarda()
    if(rascMsg && $('#msg-aviso').hidden){ $('#msg-aviso').innerHTML = aviso || `Você editou este texto. <button type="button" data-action="msgauto">Voltar ao automático</button>`; $('#msg-aviso').hidden = false }
    if(!rascMsg) $('#msg-aviso').hidden = true
  })
  cresce()
}

/* ---------- Assistente por peça ---------- */
const rot = {
  assento:{Fixo:'Não', 'Retrátil':'Sim, estica'},
  almofadas:{Fixas:'Não, são fixas', 'Removíveis':'Sim, saem'},
  lugares:{'5 ou mais':'5+'}
}
const op = (chave, valor, miolo, classe = '') => `<button type="button" class="op ${classe}" data-field="${chave}" data-value="${valor}" aria-pressed="${rascunho[chave] === valor}">${miolo ?? (rot[chave]?.[valor] || valor)}</button>`
const grupo = (legenda, miolo, ajuda = '') => `<fieldset class="grupo"><legend>${legenda}</legend>${ajuda ? `<p class="ajuda">${ajuda}</p>` : ''}${miolo}</fieldset>`
const campo = (chave, rotulo, exemplo) => `<label class="campo"><span>${rotulo} <small>opcional</small></span><input type="text" maxlength="100" autocomplete="off" enterkeyhint="done" data-key="${chave}" placeholder="${exemplo}" value="${esc(rascunho[chave])}"></label>`
const formas = {
  Reto:'<svg class="forma" viewBox="0 0 64 40" aria-hidden="true"><rect x="6" y="8" width="52" height="16" rx="5"/><rect x="2" y="13" width="9" height="20" rx="4"/><rect x="53" y="13" width="9" height="20" rx="4"/><rect x="10" y="20" width="44" height="13" rx="4"/></svg>',
  'Em L':'<svg class="forma" viewBox="0 0 64 40" aria-hidden="true"><rect x="6" y="4" width="52" height="14" rx="5"/><rect x="2" y="8" width="9" height="18" rx="4"/><rect x="53" y="8" width="9" height="18" rx="4"/><rect x="30" y="14" width="24" height="12" rx="4"/><rect x="10" y="14" width="21" height="24" rx="4"/></svg>'
}
const final = () => `${campo('obs', 'Quer contar mais alguma coisa?', rascunho.tipo === 'carro' ? 'Ex.: bancos e teto' : 'Ex.: mancha de café no assento')}
  <label class="marca-foto"><input type="checkbox" id="foto" ${rascunho.foto ? 'checked' : ''}><span>Vou mandar foto desta peça</span></label>`
const qtdCampo = () => `<div class="linha-qtd"><span id="rq">Quantas?</span><div class="qtd grande" role="group" aria-labelledby="rq"><button type="button" data-action="menos" aria-label="Diminuir">${icone('menos')}</button><output id="qtd">${rascunho.qtd}</output><button type="button" data-action="mais" aria-label="Aumentar">${icone('mais')}</button></div></div>`

function camposDoPasso(){
  const k = rascunho.tipo
  if(k === 'sofa') return [
    grupo('Formato', `<div class="ops duas">${opcoes.formato.map(v => op('formato', v, formas[v] + `<span>${v}</span>`, 'cartao')).join('')}</div>`)
      + `<div id="lado-l"${rascunho.formato === 'Em L' ? '' : ' hidden'}>${grupo('A chaise fica de que lado?', `<div class="ops">${opcoes.lado.map(v => op('lado', v)).join('')}</div>`, 'Olhando o sofá de frente.')}</div>`
      + grupo('Quantos lugares?', `<div class="ops seg">${opcoes.lugares.map(v => op('lugares', v)).join('')}</div>`)
      + campo('medida', 'Ou a medida aproximada', 'Ex.: 2,20 m'),
    grupo('O assento estica?', `<div class="ops">${opcoes.assento.map(v => op('assento', v)).join('')}</div>`, 'No sofá retrátil, o assento desliza pra frente.')
      + grupo('As almofadas saem?', `<div class="ops">${opcoes.almofadas.map(v => op('almofadas', v)).join('')}</div>`, 'Removíveis são as que dá pra tirar do sofá.'),
    grupo('Cor mais próxima', `<div class="ops cores">${Object.entries(cores).map(([n, h]) => op('cor', n, `<i style="background:${h}"></i><span>${n}</span>`, 'cor')).join('')}</div><div class="ops">${op('cor', 'Outra')}${op('cor', 'Não sei')}</div>`)
      + grupo('Tecido', `<div class="ops">${opcoes.tecido.map(v => op('tecido', v, /^(Outro|Não sei)$/.test(v) ? null : `<i class="amostra a-${v.toLowerCase()}"></i>${v}`)).join('')}</div>`, 'Não tem certeza? Marque “Não sei” e siga em frente.')
      + final()
  ][passo]
  if(k === 'cama') return grupo('Qual o tamanho?', `<div class="ops tamanhos">${opcoes.tamanho.map((v, i) => op('tamanho', v, (i < 5 ? `<i class="cama-mini" style="--l:${[.46, .58, .73, .85, 1][i]}"></i>` : '') + `<span>${v}</span>`, 'cartao')).join('')}</div>`) + qtdCampo() + final()
  if(k === 'carro') return `<p class="nota-servico">A higienização automotiva é <strong>sob consulta</strong>. Conte o que precisa e a FC Clean avalia.</p>` + final()
  return (k === 'rolo' ? `<p class="nota-servico">Somente <strong>cortina de rolo</strong>. Cortina tradicional de tecido não entra.</p>` : '')
    + qtdCampo() + (k === 'tapete' || k === 'rolo' ? campo('medida', 'Medida aproximada', 'Ex.: 2 m × 1,50 m') : '') + final()
}

function previa(){
  if(rascunho.tipo === 'sofa'){ sofaVivo?.aplica(rascunho); $('#legenda').textContent = legendaSofa(rascunho) }
  if(rascunho.tipo === 'cama'){ $('#previa .quadro').innerHTML = colchaoSVG(rascunho.tamanho); $('#legenda').textContent = 'Colchão' + (rascunho.tamanho && rascunho.tamanho !== 'Não sei' && rascunho.tamanho !== 'Outro' ? ' ' + rascunho.tamanho.toLowerCase() : '') }
}

function passoAtual(dir = 0){
  const et = etapas[rascunho.tipo] || [{}], ultimo = passo === et.length - 1
  $('#campos').innerHTML = (et.length > 1 ? `<div class="trilha" role="img" aria-label="Passo ${passo + 1} de ${et.length}: ${et[passo].titulo}">${et.map((_, i) => `<i class="${i <= passo ? 'on' : ''}"></i>`).join('')}<span>${passo + 1} de ${et.length} · ${et[passo].titulo}</span></div>` : '') + camposDoPasso()
  $('#form-pe').innerHTML = btn('back', 'Voltar', 'linha') + btn(ultimo ? 'save' : 'next', ultimo ? (editando < 0 ? 'Adicionar ao pedido' : 'Salvar alterações') : 'Continuar' + icone('seta'))
  $('#campos').scrollTop = 0; sheet.scrollTop = 0
  $('#campos').classList.remove('vem-d', 'vem-e')
  if(dir && !calmo.matches) repete($('#campos'), dir > 0 ? 'vem-d' : 'vem-e')
  if(rascunho.tipo === 'sofa' && sofa3d === undefined) agendaSofa3d()
}

function formulario(tipo, indice = -1){
  editando = indice
  rascunho = indice < 0 ? {tipo, qtd:1} : {...itens[indice]}
  passo = 0
  const visual = tipo === 'sofa' || tipo === 'cama'
  abre(servicos[tipo].nome, `<div class="config${visual ? ' visual' : ''}">
    ${visual ? `<div class="previa" id="previa"><div class="quadro"></div><p class="legenda" id="legenda" aria-live="polite"></p></div>` : ''}
    <div class="lado"><div id="campos"></div><div class="pe-folha dupla" id="form-pe"></div></div></div>`, {classe: visual ? 'larga' : ''})
  passoAtual()
  if(tipo === 'sofa'){ montaSofa(); sofaVivo.aplica(rascunho, {imediato:true}); sofaVivo.toca('monta') }
  previa()
}

/* Sofá do configurador: 3D quando o aparelho permite, desenho SVG como alternativa.
   O contexto só é criado ao configurar um sofá e é reaproveitado a cada abertura.
   Enquanto o 3D não fica pronto, o desenho SVG aparece no lugar e é trocado sem interromper nada. */
let sofa3d
const quadroSofa = () => rascunho?.tipo === 'sofa' ? $('#previa .quadro') : null
function sofaPlano(q){
  q.classList.remove('vivo')
  q.innerHTML = sofaSVG()
  const svg = $('svg', q)
  return {plano:true, aplica(d){ aplica(svg, d); svg.style.scale = d.formato === 'Em L' && d.lado === 'Direito' ? '-1 1' : '' }, toca: c => toca(svg, c), pausa(){}}
}
function sofaVolume(q){
  q.classList.add('vivo')
  q.innerHTML = ''
  q.append(sofa3d)
  q.insertAdjacentHTML('beforeend', `<span class="gire">${icone('gira')}Arraste para girar</span>`)
  sofa3d.fc.reinicia()
  return sofa3d.fc
}
function preparaSofa3d(){
  if(sofa3d !== undefined) return
  const cv = document.createElement('canvas')
  cv.className = 'sofa3d'; cv.setAttribute('aria-hidden', 'true')
  cv.fc = window.FCSofa3D?.cria(cv, {calmo:calmo.matches,
    aoPronto(){
      const q = quadroSofa()
      if(q && sofaVivo?.plano && folha.open && !fechando && !salvando){
        sofaVivo = sofaVolume(q)
        sofaVivo.aplica(rascunho, {imediato:true})
        sofaVivo.toca('monta')
      }
    },
    aoFalhar(){
      sofa3d = null
      const q = quadroSofa()
      if(q && folha.open && !sofaVivo?.plano){ sofaVivo = sofaPlano(q); sofaVivo.aplica(rascunho) }
    }})
  sofa3d = cv.fc ? cv : null
}
let espera3d
function agendaSofa3d(){
  // Não compile durante a abertura ou uma sequência rápida de trocas de etapa.
  clearTimeout(espera3d)
  const q = quadroSofa()
  espera3d = setTimeout(() => {
    if(q.isConnected && folha.open && !fechando && !salvando) preparaSofa3d()
  }, 550)
}
function montaSofa(){
  const q = quadroSofa()
  sofaVivo = sofa3d?.fc.pronto ? sofaVolume(q) : sofaPlano(q)
}

function salvar(){
  if(salvando) return                      // toques repetidos não duplicam a peça
  delete rascunho.soFoto                   // passou pelo assistente: deixa de ser peça só de foto
  if(editando < 0){ itens.push(rascunho); novos.push(rascunho.tipo) } else itens[editando] = rascunho
  const onde = editando < 0 ? itens.length - 1 : editando
  removido = null
  guarda(); marca()
  fala(servicos[rascunho.tipo].nome + (editando < 0 ? ' adicionado ao pedido.' : ' atualizado.'))
  if(rascunho.tipo === 'sofa' && sofaVivo && !calmo.matches){
    /* O brilho do sofá dura um instante; se a pessoa fechar ou abrir outra coisa, a ida ao pedido é cancelada */
    salvando = true
    sofaVivo.toca('brilha')
    depois = setTimeout(() => { salvando = false; depois = 0; if(folha.open) pedido('', onde) }, 460)
  } else pedido('', onde)
}

/* ---------- Ações ---------- */
const acoes = {
  close: fecha,
  order: () => pedido(), como: () => comoPedir(), describe: descrever, photo: porFoto,
  zap: () => itens.length || foto ? verMensagem() : comoPedir('<p class="aviso-folha">Monte o pedido primeiro. A mensagem sai pronta no final.</p>'),
  fotopronta(){
    const marcados = $$('[data-nafoto][aria-pressed=true]', sheet).map(b => b.dataset.nafoto)
    ;({itens, foto} = conciliaFoto(itens, marcados))
    removido = null
    guarda(); marca(); verMensagem()
  },
  semfoto(){ foto = false; guarda(); marca(); pedido() },
  desfazer(){ if(removido){ const i = removido.i; itens.splice(i, 0, removido.item); removido = null; guarda(); marca(); pedido('', i) } },
  back(){ if(passo){ passo--; passoAtual(-1); $('#titulo').focus({preventScroll:true}) } else if(editando >= 0 || itens.length || foto) pedido(); else descrever() },
  next(){ passo++; passoAtual(1); $('#titulo').focus({preventScroll:true}) },
  save: salvar,
  menos(){ rascunho.qtd = Math.max(1, rascunho.qtd - 1); $('#qtd').textContent = rascunho.qtd },
  mais(){ rascunho.qtd = Math.min(99, rascunho.qtd + 1); $('#qtd').textContent = rascunho.qtd },
  async copy(){
    const t = $('#msg'), r = $('#retorno')
    try { await navigator.clipboard.writeText(t.value); r.textContent = 'Mensagem copiada. É só colar na conversa.' }
    catch { t.focus(); t.select(); r.textContent = 'Texto selecionado. Use Copiar no seu aparelho.' }
  },
  msgauto(){ rascMsg = null; guarda(); verMensagem(); fala('Mensagem atualizada com o pedido atual.') },
  enviar(){ $('#retorno').innerHTML = '<strong>Nesta prévia nada é enviado.</strong> No site oficial, este botão abre a conversa com a FC Clean já com a mensagem escrita.' }
}

sheet.addEventListener('input', ({target:t}) => {
  if(t.dataset.key) rascunho[t.dataset.key] = t.value
  if(t.id === 'foto') rascunho.foto = t.checked
})
sheet.addEventListener('keydown', e => { if(e.key === 'Enter' && e.target.matches('input[type=text]')){ e.preventDefault(); e.target.blur() } })

document.addEventListener('click', e => {
  const b = e.target.closest('button')
  if(!b) return
  const d = b.dataset
  if(d.action) return acoes[d.action]?.()
  if(d.room !== undefined) return vaiPara(+d.room)
  if(d.item){
    if(b.classList.contains('pin')) aproxima(b)
    $('#dica').classList.add('some')
    return formulario(d.item)
  }
  if((d.edit !== undefined || d.remove !== undefined || d.q) && $('.item.sai', sheet)) return
  if(d.edit !== undefined) return formulario(itens[d.edit].tipo, +d.edit)
  if(d.remove !== undefined){
    const i = +d.remove, linha = b.closest('.item')
    removido = {i, item:itens.splice(i, 1)[0]}
    guarda(); marca()
    const mostra = () => pedido(`<p class="aviso-folha" role="status">${servicos[removido.item.tipo].nome} removido. <button type="button" data-action="desfazer">Desfazer</button></p>`)
    if(calmo.matches || !linha) return mostra()
    /* a linha sai antes de a lista se reorganizar; abrir outra vista cancela */
    linha.classList.add('sai')
    depois = setTimeout(() => { depois = 0; if(folha.open && removido) mostra() }, 170)
    return
  }
  if(d.q){
    const [i, dq] = d.q.split(':').map(Number)
    itens[i].qtd = Math.min(99, Math.max(1, itens[i].qtd + dq))
    guarda(); marca(); pedido()
    return ($(`[data-q="${d.q}"]:not(:disabled)`, sheet) || $(`[data-q="${i}:1"]`, sheet)).focus()
  }
  if(d.nafoto){ vibra(); b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); if(!calmo.matches && b.getAttribute('aria-pressed') === 'true') repete(b, 'pop'); return }
  if(d.field){
    vibra()
    const igual = rascunho[d.field] === d.value
    if(igual) delete rascunho[d.field]; else rascunho[d.field] = d.value
    $$(`[data-field="${d.field}"]`, sheet).forEach(o => o.setAttribute('aria-pressed', !igual && o === b))
    if(!igual && !calmo.matches) repete(b, 'pop')
    previa()
    if(d.field === 'formato' && $('#lado-l')) $('#lado-l').hidden = rascunho.formato !== 'Em L'
    if(d.field === 'almofadas' && d.value === 'Removíveis' && !igual) sofaVivo?.toca('salta')
  }
})

/* ---------- Extratora: simulação ilustrativa ---------- */
;(function extratora(){
  const lab = $('#lab'), img = $('img', lab), sujo = $('#lab-sujo'), agua = $('#lab-agua'), bico = $('#bico'), range = $('#lab-range')
  const c = sujo.getContext('2d'), a = agua.getContext('2d')
  const W = sujo.width, H = sujo.height, GW = 48, GH = 32, LARG = 118
  let grade = new Uint8Array(GW * GH), limpos = 0, pronto = false, ativo = false, ult = null, quadro = 0, parado = 0, tocou = false

  function suja(){
    c.globalCompositeOperation = 'source-over'; c.shadowBlur = 0
    c.clearRect(0, 0, W, H)
    try { c.drawImage(img, 0, 0, W, H) } catch { c.fillStyle = '#cdbfae'; c.fillRect(0, 0, W, H) }
    c.globalCompositeOperation = 'multiply'
    c.fillStyle = '#c2ae95'; c.fillRect(0, 0, W, H)
    let semente = 11
    const sorte = () => (semente = (semente * 16807) % 2147483647) / 2147483647
    const borrao = (x, y, r, f) => {
      const g = c.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, `rgba(104,74,44,${f})`); g.addColorStop(.6, `rgba(112,84,54,${f * .5})`); g.addColorStop(1, 'rgba(120,92,62,0)')
      c.fillStyle = g; c.beginPath(); c.ellipse(x, y, r, r * (.5 + sorte() * .4), sorte() * 3, 0, 7); c.fill()
    }
    /* Manchas irregulares: cada uma é um grupo de borrões sobrepostos */
    ;[[.33,.68,.13],[.63,.8,.11],[.8,.6,.07],[.5,.55,.05],[.2,.86,.08],[.9,.88,.09]].forEach(([x, y, r]) => {
      for(let i = 0; i < 9; i++) borrao((x + (sorte() - .5) * r * 1.5) * W, (y + (sorte() - .5) * r * 1.1) * H, r * W * (.3 + sorte() * .55), .16 + sorte() * .16)
    })
    for(let i = 0; i < 26; i++) borrao(sorte() * W, (.3 + sorte() * .7) * H, 14 + sorte() * 46, .05 + sorte() * .08)
    c.globalCompositeOperation = 'source-over'
    a.clearRect(0, 0, agua.width, agua.height)
    grade.fill(0); limpos = 0; pronto = false
    sujo.classList.remove('limpo'); lab.classList.remove('pronto')
    $('#lab-reset').hidden = true; $('#lab-cta').classList.remove('chama')
    mede()
  }

  function mede(fixo){
    const p = pronto ? 100 : fixo ?? Math.round(limpos / grade.length * 100)
    $('#pct').textContent = p + '%'
    $('#pct-barra').style.transform = `scaleX(${p / 100})`
    if(document.activeElement !== range) range.value = Math.round(p / 5) * 5
    range.setAttribute('aria-valuetext', p + '% da demonstração')
    if(!pronto && p >= 88) conclui()
  }

  function conclui(){
    pronto = true
    sujo.classList.add('limpo'); lab.classList.add('pronto')
    $('#lab-reset').hidden = false
    $('#lab-cta').classList.add('chama')
    bico.classList.remove('on', 'suga')
    mede()
    fala('Prontinho! Olha a diferença. Simulação ilustrativa.')
  }

  /* Uma passada: tira a sujeira, deixa o brilho de tecido úmido, a espuma na boca do bocal e gotas sugadas */
  const gotas = []
  let sorteio = 7
  const acaso = () => (sorteio = (sorteio * 16807) % 2147483647) / 2147483647
  function passa(x0, y0, x1, y1){
    c.globalCompositeOperation = 'destination-out'
    c.lineCap = 'round'; c.lineWidth = LARG; c.shadowColor = '#000'; c.shadowBlur = 22
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke()
    const e = agua.width / W, dist = Math.hypot(x1 - x0, y1 - y0)
    a.globalCompositeOperation = 'source-over'
    a.lineCap = 'butt'; a.lineWidth = LARG * e * .86; a.strokeStyle = 'rgba(170,236,255,.2)'
    a.beginPath(); a.moveTo(x0 * e, y0 * e); a.lineTo(x1 * e, y1 * e); a.stroke()
    a.lineWidth = LARG * e * .3; a.strokeStyle = 'rgba(255,255,255,.16)'
    a.beginPath(); a.moveTo(x0 * e, (y0 - LARG * .16) * e); a.lineTo(x1 * e, (y1 - LARG * .16) * e); a.stroke()
    if(dist > 1.5 && !calmo.matches){
      /* espuma discreta na borda da passada e gotas que correm para o bocal */
      for(let i = 0; i < 2; i++){
        const k = acaso() - .5, fx = (x1 + k * LARG * .95) * e, fy = (y1 + (acaso() - .5) * LARG * .7) * e
        a.fillStyle = `rgba(255,255,255,${.35 + acaso() * .4})`
        a.beginPath(); a.arc(fx, fy, .6 + acaso() * 1.7, 0, 7); a.fill()
      }
      if(gotas.length < 34) for(let i = 0; i < 2; i++) gotas.push({x:(x1 + (acaso() - .5) * LARG * 1.1) * e, y:(y1 + 8 + acaso() * 26) * e, v:0})
    }
    const n = Math.max(1, Math.ceil(dist / 10)), r = LARG / 2 / (W / GW)
    for(let i = 0; i <= n; i++){
      const gx = (x0 + (x1 - x0) * i / n) / W * GW, gy = (y0 + (y1 - y0) * i / n) / H * GH
      for(let y = Math.max(0, Math.floor(gy - r)); y <= Math.min(GH - 1, gy + r); y++)
        for(let x = Math.max(0, Math.floor(gx - r)); x <= Math.min(GW - 1, gx + r); x++)
          if(!grade[y * GW + x] && (x + .5 - gx) ** 2 + (y + .5 - gy) ** 2 <= r * r){ grade[y * GW + x] = 1; limpos++ }
    }
    alvo = {x:x1 * e, y:(y1 - 6) * e}
    parado = 0
    if(!quadro) quadro = requestAnimationFrame(seca)
  }
  let alvo = {x:0, y:0}
  function seca(){
    a.globalCompositeOperation = 'destination-out'; a.fillStyle = 'rgba(0,0,0,.06)'; a.fillRect(0, 0, agua.width, agua.height)
    a.globalCompositeOperation = 'source-over'; a.fillStyle = 'rgba(214,246,255,.85)'
    for(let i = gotas.length - 1; i >= 0; i--){
      const g = gotas[i]
      g.v = Math.min(.34, g.v + .05)
      g.x += (alvo.x - g.x) * g.v; g.y += (alvo.y - g.y) * g.v
      a.beginPath(); a.arc(g.x, g.y, 1.1, 0, 7); a.fill()
      if(Math.abs(g.x - alvo.x) + Math.abs(g.y - alvo.y) < 5) gotas.splice(i, 1)
    }
    quadro = ++parado < 80 ? requestAnimationFrame(seca) : 0
    if(!quadro) gotas.length = 0
  }

  /* O bocal segue o ponteiro, inclina com o movimento e fica acima do dedo no toque */
  const ponto = e => { const r = sujo.getBoundingClientRect(); return {x:(e.clientX - r.left) / r.width * W, y:(e.clientY - r.top) / r.height * H, cx:e.clientX - r.left, cy:e.clientY - r.top, toque:e.pointerType === 'touch'} }
  let giro = 0, ultX = null, tSuga = 0
  const leva = p => {
    const vx = ultX === null ? 0 : p.cx - ultX
    ultX = p.cx
    giro += (Math.max(-13, Math.min(13, vx * 1.1)) - giro) * .3
    bico.style.transform = `translate(${p.cx}px,${p.cy - (p.toque ? 6 : 0)}px) translate(-50%,-93%) rotate(${giro.toFixed(1)}deg)`
    bico.classList.add('on')
  }
  const suga = () => { bico.classList.add('suga'); clearTimeout(tSuga); tSuga = setTimeout(() => bico.classList.remove('suga'), 260) }
  const larguraBico = () => { const r = sujo.getBoundingClientRect(); if(r.width) bico.style.width = Math.round(r.width * LARG / W * 1.2) + 'px' }
  larguraBico(); addEventListener('resize', larguraBico)
  lab.addEventListener('pointerdown', e => {
    if(pronto || e.target !== sujo || e.button > 0) return
    tocou = true; ativo = true; ultX = null; ult = ponto(e); leva(ult)
    $('#lab-dica').classList.add('some')
    try { lab.setPointerCapture(e.pointerId) } catch {}
    passa(ult.x, ult.y, ult.x + .1, ult.y); mede(); suga()
  })
  lab.addEventListener('pointermove', e => {
    if(pronto) return
    const p = ponto(e)
    if(e.pointerType === 'mouse' || ativo) leva(p)
    if(!ativo) return
    passa(ult.x, ult.y, p.x, p.y); ult = p; mede(); suga()
  })
  const solta = () => { ativo = false; ultX = null; bico.classList.remove('on', 'suga') }
  lab.addEventListener('pointerup', solta); lab.addEventListener('pointercancel', solta)
  lab.addEventListener('pointerleave', () => { if(!ativo) bico.classList.remove('on') })

  range.addEventListener('input', () => {
    const v = +range.value
    tocou = true; $('#lab-dica').classList.add('some')
    suja()
    if(v >= 100) return conclui()
    const cols = Math.round(v / 100 * GW)
    c.globalCompositeOperation = 'destination-out'; c.fillRect(0, 0, cols / GW * W, H); c.globalCompositeOperation = 'source-over'
    for(let y = 0; y < GH; y++) for(let x = 0; x < cols; x++) grade[y * GW + x] = 1
    limpos = cols * GH
    mede(v)
  })
  $('#lab-reset').addEventListener('click', () => { suja(); $('#lab-cta').focus({preventScroll:true}) })

  if(img.complete && img.naturalWidth) suja(); else { img.addEventListener('load', suja); c.fillStyle = '#b9a58c'; c.fillRect(0, 0, W, H) }

  /* Uma passada de demonstração quando a seção aparece */
  if('IntersectionObserver' in window) new IntersectionObserver((es, o) => {
    if(!es[0].isIntersecting) return
    o.disconnect()
    if(calmo.matches || tocou) return
    larguraBico()
    const t0 = performance.now(), r = sujo.getBoundingClientRect()
    let ant = {x:.14 * W, y:.74 * H}
    ;(function anda(t){
      if(tocou) return bico.classList.remove('on')
      const k = Math.min(1, (t - t0) / 1100), s = k * k * (3 - 2 * k)
      const p = {x:(.14 + .5 * s) * W, y:(.74 - .12 * s) * H}
      passa(ant.x, ant.y, p.x, p.y); ant = p; mede()
      leva({cx:p.x / W * r.width, cy:p.y / H * r.height}); suga()
      if(k < 1) requestAnimationFrame(anda); else setTimeout(() => bico.classList.remove('on', 'suga'), 300)
    })(t0)
  }, {threshold:.65}).observe(lab)
})()

/* ---------- Abas e rolagem ---------- */
function abaAtiva(){
  const atual = ['servicos', 'resultados'].find(id => { const r = $('#' + id).getBoundingClientRect(); return r.top < innerHeight * .5 && r.bottom > innerHeight * .3 }) || 'inicio'
  $$('.abas a').forEach(l => l.classList.toggle('ativa', l.dataset.aba === atual))
  document.documentElement.classList.toggle('rolou', scrollY > 8)
}
addEventListener('scroll', abaAtiva, {passive:true})
addEventListener('hashchange', () => { if(location.hash === '#orcamento') pedido() })

if('IntersectionObserver' in window) new IntersectionObserver(es => $('.hero').classList.toggle('longe', !es[0].isIntersecting)).observe($('.hero'))

desenhaPins(); abaAtiva()
if(location.hash === '#orcamento') pedido()
