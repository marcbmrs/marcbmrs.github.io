// A ordem dos produtos define as chaves salvas em akva-demo-v1: não reordenar.
const products = [
  ['Camiseta Hipomóvel','Camisetas',11990,'campo','O cavaleiro e a lança vermelha ocupam as costas da camiseta preta.'],
  ['Long Range','Camisetas',9700,'blindado-arte','O blindado sob o céu listrado da estampa Long Range Shooting Club.'],
  ['Patch Cavalaria','Patches',3800,'patch','Cavaleiro em contraste sobre fundo preto. Compare a aplicação na bolsa e no colete.'],
  ['Moletom AKVA','Moletons',17990,'moletom-akva-extra-1','Capuz preto, cordão vermelho e lettering AKVA no peito.'],
  // Do índice 4 em diante: produtos inventados para a prévia, com imagens geradas. Acrescentar só no fim.
  ['Camiseta Mecanizada','Camisetas',11990,'camiseta-mecanizada-1','Blindado sobre lagartas e o risco vermelho nas costas da camiseta preta.'],
  ['Patch Mecanizada','Patches',3800,'patch-mecanizada-1','Blindado bordado em contraste sobre fundo preto, com velcro.'],
  ['Boné Cavalaria','Bonés',8990,'bone-cavalaria-1','Cavaleiro e lança vermelha bordados na frente do boné preto.'],
  ['Moletom Hipomóvel','Moletons',18990,'moletom-hipomovel-1','Capuz preto, cordão vermelho e o cavaleiro com a lança nas costas.']
]
const INVENTADO = 4, unico = ['Patches','Bonés']
// Hipótese editorial da prévia: a qual linha cada peça pertence, e as fotos reais de cada uma.
const lineOf = ['hipo','meca','hipo','','meca','meca','hipo','hipo']
const views = [
  [['campo','Costas','Camiseta Hipomóvel vista de costas'],['cavalo','A cavalo','Cavaleiro em campo usando a camiseta'],['hipomovel-extra-1','Peça','Camiseta Hipomóvel estendida, imagem ilustrativa',1],['hipomovel-extra-2','Detalhe','Detalhe da estampa Hipomóvel, imagem ilustrativa',1]],
  [['blindado-arte','A estampa','Estampa Long Range com o blindado'],['long-range-extra-1','Peça','Camiseta Long Range estendida, imagem ilustrativa',1],['long-range-extra-2','Em uso','Camiseta Long Range vista de costas, imagem ilustrativa',1]],
  [['patch','Na bolsa','Patch Cavalaria aplicado na bolsa'],['colete','No colete','Patch Cavalaria aplicado no colete'],['patch-cavalaria-extra-1','Peça','Patch Cavalaria em fundo escuro, imagem ilustrativa',1],['patch-cavalaria-extra-2','Detalhe','Detalhe do bordado do patch, imagem ilustrativa',1]],
  [['moletom-akva-extra-1','Peça','Moletom AKVA estendido, imagem ilustrativa',1],['moletom-akva-extra-2','Detalhe','Detalhe do cordão vermelho, imagem ilustrativa',1],['moletom','No corpo','Moletom AKVA preto com cordão vermelho']],
  ...['camiseta-mecanizada','patch-mecanizada','bone-cavalaria','moletom-hipomovel'].map((n,i)=>
    [['Peça','Produto'],['Detalhe','Detalhe'],['Em uso','Em uso']].map(([l,a],j)=>[n+'-'+(j+1),l,a+' de '+products[INVENTADO+i][0]+', produto inventado para a prévia',2]))
]
const selos = ['','Imagem ilustrativa','Produto inventado']
const selo = k => k?'<s>'+selos[k]+'</s>':''
const lines = {
  hipo:{name:'Hipomóvel',split:80,product:0,text:'A cavalo, com a lança vermelha. A Cavalaria na sua forma de origem.',
    views:[['cavalo','A cavalo','Cavaleiro em campo usando a camiseta AKVA'],['campo','A estampa','Camiseta Hipomóvel vista de costas']]},
  meca:{name:'Mecanizada',split:20,product:4,text:'O mesmo espírito sobre lagartas. O blindado ocupa as costas da camiseta.',
    views:[['camiseta-mecanizada-3','Em uso','Camiseta Mecanizada vista de costas, produto inventado para a prévia',4],['blindado-arte','Long Range','Estampa Long Range com o blindado',1]]}
}
const $ = s => document.querySelector(s)
const dialog = $('dialog'), hero = $('.hero'), range = $('#split')
const money = cents => (cents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
let product, size, method, line = '', heroView = 0, category = 'Tudo', fresh = {}
let state = {cart:{},paid:{},orders:0}
try { state = JSON.parse(localStorage.getItem('akva-demo-v1')) || state } catch {}
function save(){
  $('#count').textContent = total(state.cart)
  try { localStorage.setItem('akva-demo-v1',JSON.stringify(state)) } catch {}
}
function total(items){return Object.values(items).reduce((a,b)=>a+b,0)}
function picture(name,alt,sizes,eager){
  const arte = name==='blindado-arte', [a,b] = arte?[380,760]:[480,800]
  const alto = arte||/-\d$/.test(name)?1000:1422
  const path = 'assets/images/'+name+'-'
  return `<picture><source type="image/avif" srcset="${path+a}w.avif ${a}w,${path+b}w.avif ${b}w" sizes="${sizes||'(max-width:800px) 50vw, 32vw'}">
  <img width="${b}" height="${alto}" src="${path+b}w.webp" alt="${alt}" ${eager?'fetchpriority="high"':'loading="lazy"'}></picture>`
}
function asset(name){return 'assets/images/'+name+'.webp'}
// fim-picture
function button(action,label,value='',extra=''){
  return `<button data-act="${action}" data-value="${value}" ${extra}>${label}</button>`
}
function cta(action,label,value=''){return button(action,label,value,'class="cta"')}

/* Showroom: a divisão entre as duas linhas */
// Enquanto ninguém escolhe, a lança balança sozinha para mostrar os dois lados.
function parar(){
  if(!hero.classList.contains('balanca')) return
  hero.classList.add('arrasta')
  hero.style.setProperty('--s',getComputedStyle(hero).getPropertyValue('--s'))
  hero.classList.remove('balanca')
  void hero.offsetWidth
  hero.classList.remove('arrasta')
}
function balancar(){ if(!line && !dialog.open) hero.classList.add('balanca') }
hero.addEventListener('animationend',e=>{ if(e.target===hero && e.animationName==='abre') balancar() })
function setSplit(v){
  v = Math.max(14,Math.min(86,+v))
  hero.style.setProperty('--s',v)
  range.value = v
}
function story(){
  const l = lines[line], alvo = l ? l.views[heroView][3] ?? l.product : 0
  $('#story').innerHTML = l ? `<p><b>Linha ${l.name}.</b> ${l.text}</p>
    ${l.views.length>1?'<div class="vistas" role="group" aria-label="Fotos da linha">'+l.views.map((v,i)=>button('heroView',v[1],i,'aria-pressed="'+(i===heroView)+'"')).join('')+'</div>':''}
    ${cta('lineProduct','Ver '+products[alvo][0]+' <span aria-hidden="true">'+money(products[alvo][2])+'</span>',alvo)}`
    : '<p>Duas formas de combater, uma só arma. Escolha um lado ou arraste a lança.</p>'
}
function setLine(next,keepSplit){
  parar()
  line = lines[next] ? next : ''
  heroView = 0
  hero.dataset.line = line
  hero.dataset.view = 0
  if(!keepSplit) setSplit(line?lines[line].split:50)
  document.querySelectorAll('[data-act=line]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.value===line))
  story()
  filter(category)
}
range.addEventListener('input',()=>{
  parar()
  hero.classList.add('arrasta')
  setSplit(range.value)
  const next = range.value>62?'hipo':range.value<38?'meca':''
  if(next!==line) setLine(next,true)
})
;['change','pointerup','keyup','blur'].forEach(e=>range.addEventListener(e,()=>hero.classList.remove('arrasta')))
$('#ph-hipo').innerHTML = lines.hipo.views.map((v,i)=>picture(v[0],v[2],'100vw',!i)).join('')
$('#ph-meca').innerHTML = picture('blindado-arte',lines.meca.views[1][2],'(max-width:800px) 100vw, 50vw')
$('#ph-meca-uso').innerHTML = picture('camiseta-mecanizada-3',lines.meca.views[0][2],'100vw',true)
if('IntersectionObserver' in window) new IntersectionObserver(([e])=>hero.classList.toggle('fora',!e.isIntersecting)).observe(hero)

/* Coleção */
function filter(c){
  category = c
  $('#filters').innerHTML = ['Tudo','Camisetas','Patches','Moletons','Bonés'].map(c=>button('filter',c,c,'aria-pressed="'+(category===c)+'"')).join('')
  $('#grid').innerHTML = products.map(([name,type,price,img],id)=>category==='Tudo'||category===type?
    button('product',`<span class="frame ${img}">${picture(img,name)}${selo(views[id][0][3])}</span>${lineOf[id]?'<em>'+lines[lineOf[id]].name+'</em>':''}<i aria-hidden="true">↗</i><b>${name}</b><small>${money(price)}</small>`,id,
    'class="card'+(line&&lineOf[id]===line?' vez':'')+'"'):'').join('')
  $('#nota').innerHTML = (line?'Linha '+lines[line].name+' em destaque · ':'')+'Peças sob encomenda · Preços e tamanhos ilustrativos'
}
function openView(title,body,wide){
  dialog.classList.toggle('largo',!!wide)
  $('#view').innerHTML = '<h2 id="title" tabindex="-1">'+title+'</h2>'+body
  if(!dialog.open) dialog.showModal()
  dialog.scrollTop=0
  $('#title').focus()
}
function detail(id,view=0){
  product = +id
  const [name,type,price,,desc] = products[id], v = views[id]
  size = unico.includes(type)?'Único':''
  openView(name,`<div class="galeria"><div class="frame ${v[view][0]}">${picture(v[view][0],v[view][2],'(max-width:800px) 100vw, 420px')}${selo(v[view][3])}</div>
    ${v.length>1?'<div class="vistas minis" role="group" aria-label="Fotos da peça">'+v.map((x,i)=>button('view','<span class="frame '+x[0]+'">'+picture(x[0],'','80px')+'</span><span>'+x[1]+'</span>',i,'aria-pressed="'+(i===view)+'"')).join('')+'</div>':''}</div>
    <div class="ficha">${lineOf[id]?'<em>Linha '+lines[lineOf[id]].name+'</em>':''}<b class="preco">${money(price)}</b><p>${desc}</p>
    ${size?'<span>Tamanho único</span>':'<span id="tam">Escolha o tamanho</span><p class="sizes" role="group" aria-labelledby="tam">'+['P','M','G','GG','XG'].map(s=>button('size',s,s,'aria-pressed="false"')).join('')+'</p>'}
    <small class="aviso">Sob encomenda: a peça é fabricada depois do fechamento do drop e então enviada. Valores ilustrativos.</small>
    <div class="barra"><div role="alert"></div><b>${money(price)}</b>${cta('add','Adicionar à sacola')}</div></div>`,true)
}
function change(key,delta){
  state.cart[key]=(state.cart[key]||0)+delta
  if(!state.cart[key]) delete state.cart[key]
  save()
  bag()
}
function lines_(items,edit,novo={},bars){
  const max = Math.max(1,...Object.values(items))
  return Object.entries(items).sort().map(([key,qty])=>{
    const [id,s]=key.split('/')
    const [name,,price]=products[id]
    return `<div class="line${novo[key]?' novo':''}"><div>${name}${novo[key]?' <mark>+'+novo[key]+' agora</mark>':''}<small>${s} · ${money(price*qty)}</small></div><div class="sizes">
    ${edit?button('minus','−',key,'aria-label="Diminuir quantidade"'):''}${qty} un.
    ${edit?button('plus','+',key,'aria-label="Aumentar quantidade"'):''}</div>${bars?'<u style="--w:'+qty/max*100+'%"></u>':''}</div>`
  }).join('')
}
function amount(){
  const sum=Object.entries(state.cart).reduce((a,[key,n])=>a+products[key.split('/')[0]][2]*n,0)
  return '<b class="line">Total dos produtos <span>'+money(sum)+'</span></b>'
}
function bag(){
  openView('Sacola', (total(state.cart)?lines_(state.cart,true)+amount()+cta('checkout','Ir para pagamento'):'<p>Sua sacola está vazia.</p>')+button('close','Continuar explorando'))
}
function checkout(){
  openView('Pagamento',lines_(state.cart)+amount()+
    '<ol class="mini"><li>Pedido pago entra no lote do drop.</li><li>O lote fecha e segue para produção.</li><li>O envio acontece depois da fabricação.</li></ol>'+
    '<p>Simulação do Mercado Pago. Sem cobrança, frete ou envio real.</p><div class="sizes" role="group" aria-label="Forma de pagamento">'+
    ['Pix','Cartão','Boleto'].map(m=>button('method',m,m,'aria-pressed="'+(m===method)+'"')).join('')+'</div>'+
    cta('confirm','Simular pagamento aprovado')+button('bag','Voltar à sacola'))
}
function confirmOrder(){
  if(!total(state.cart)) return
  fresh = {...state.cart}
  for(const [key,n] of Object.entries(state.cart)) state.paid[key]=(state.paid[key]||0)+n
  state.orders++
  state.cart={}
  save()
  openView('Pedido no lote','<p class="selo">Pagamento por '+method+' simulado</p><p>'+total(fresh)+' peça(s) entraram no resumo de produção deste navegador. Veja como quem administra a marca enxerga o lote.</p>'+cta('panel','Ver produção','novo')+button('close','Voltar à loja'))
}
function panel(novo){
  const mostra = novo==='novo'?fresh:{}
  openView('Produção · Drop 01','<p>Somente pagamentos simulados neste navegador. Peças agrupadas por modelo e tamanho.</p><b class="line">'+state.orders+' pedido(s) · '+total(state.paid)+' peça(s)</b>'+
    (state.orders?lines_(state.paid,false,mostra,true)+cta('csv','Baixar produção em CSV')+button('reset','Limpar pedidos simulados'):'<p>Simule uma compra para montar o primeiro lote.</p>'+cta('close','Voltar à loja')))
}
function exportCSV(){
  const rows = Object.entries(state.paid).sort().map(([key,n])=>{
    const [id,s]=key.split('/')
    return [products[id][0],s,n].join(';')
  })
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob(['\ufeffProduto;Tamanho;Quantidade\r\n'+rows.join('\r\n')],{type:'text/csv;charset=utf-8'}))
  link.download='producao-demo.csv'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
const actions={
  filter,product:detail,lineProduct:detail,bag,panel,csv:exportCSV,
  line:v=>setLine(v===line?'':v),
  heroView:i=>{heroView=+i;hero.dataset.view=i;story();$('[data-act=heroView][aria-pressed=true]').focus()},
  view:i=>{detail(product,+i);$('[data-act=view][aria-pressed=true]').focus()},
  close:()=>dialog.close(),
  info:()=>openView('Como funciona','<p>Escolha a estampa e o tamanho. Durante o drop, os pedidos pagos formam o lote que segue para produção. O envio acontece depois da fabricação.</p><p>Esta prévia usa preços e opções de exemplo. Nenhum pedido será enviado.</p>'+cta('close','Entendi')),
  size:s=>{
    size=s
    document.querySelectorAll('[data-act=size]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.value===s))
    $('[role=alert]').textContent=''
  },
  add:()=>{
    if(!size){$('[role=alert]').textContent='Selecione um tamanho.';return}
    change(product+'/'+size,1)
  },
  plus:key=>change(key,1),minus:key=>change(key,-1),
  checkout:()=>{method='Pix';checkout()},
  method:m=>{method=m;checkout()},
  confirm:confirmOrder,
  reset:()=>openView('Limpar o lote?',cta('clear','Sim, apagar pedidos simulados')+button('panel','Cancelar')),
  clear:()=>{state.paid={};state.orders=0;fresh={};save();panel()}
}
document.addEventListener('click',event=>{
  const b=event.target.closest('[data-act]')
  if(b) actions[b.dataset.act](b.dataset.value)
})
dialog.addEventListener('click',e=>{if(e.target===dialog) dialog.close()})

/* Abertura: a carga da Hipomóvel passa e os blindados vêm atrás. Uma vez por sessão, sempre pulável. */
function carga(force){
  let visto = false
  try { visto = sessionStorage.getItem('akva-carga'); sessionStorage.setItem('akva-carga',1) } catch {}
  if(!force && (visto || matchMedia('(prefers-reduced-motion:reduce)').matches)) return
  if(dialog.open) dialog.close()
  parar()
  const el = document.createElement('div')
  el.className = 'carga'
  const fila = (n,nome,w,h) => Array.from({length:n},(_,i)=>`<img src="${asset(nome)}" width="${w}" height="${h}" alt="" style="--i:${i}">`).join('')
  el.innerHTML = `<div class="poeira"></div><div class="coluna">${fila(4,'silhueta-blindado',560,227)}</div><div class="tropa">${fila(8,'silhueta-cavaleiro',560,509)}</div>
    <div class="chao"></div><div class="golpe"></div><p><span>Hipomóvel</span><span>Mecanizada</span></p><button data-act="pular">Pular abertura</button>`
  document.body.append(el)
  hero.style.animationDelay = '3.1s'
  hero.style.animationName = 'none'; void hero.offsetWidth; hero.style.animationName = ''
  el.addEventListener('animationend',e=>{if(e.target===el) fim()})
  function fim(){ el.remove(); hero.style.animationDelay = '' ; document.removeEventListener('keydown',tecla) }
  function tecla(e){ if(e.key==='Escape') fim() }
  document.addEventListener('keydown',tecla)
  actions.pular = () => { fim(); balancar() }
  el.addEventListener('click',e=>{ if(!e.target.closest('button')) actions.pular() })
  el.querySelector('button').focus({preventScroll:true})
}
actions.carga = () => { scrollTo(0,0); carga(true) }
setLine('')
save()
carga()
