// Produtos fictícios. Referências no formato 'tradicao:Entidade' ou só 'tradicao'.
// Cada linha da sacola é uma peça em um tamanho: op é a posição em opcoes, e n é a quantidade.
const sacola=[]
const products=pecas.map((p,id)=>({id,name:p.nome,price:p.preco,category:p.categoria,refs:p.refs,peca:p,stock:8,
  get qty(){return sacola.reduce((n,i)=>n+(i.p===this?i.n:0),0)}}))

// Identidade de cada ambiente. As cores ficam em styles/main.css, em [data-mundo].
const visual = {
  batuque:{frase:'O axé do Sul, no toque do tambor.',capa:'bara-3',elementos:true,
    linha:'<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 4 16 4 16 0V6M4 10l4 10 4-11 4 11 4-10"/>'},
  candomble:{frase:'A força dos Orixás em cada detalhe.',capa:'candomble-xango-2',elementos:true,
    linha:'<path d="M12 3c4.8 0 7.5 3.4 7.5 8S16.5 21 12 21 4.5 15.6 4.5 11 7.2 3 12 3zM12 3c-2.6 5-2.6 13 0 18M10.3 9h3.5M10 12.5h3.5M10.5 16h3"/>'},
  umbanda:{frase:'Luz, fé e caridade para o caminho.',capa:'umbanda-oxala-3',elementos:true,
    linha:'<path d="M12 9.5c-3.8-1.7-2.7-4.7 0-6.5 2.7 1.8 3.8 4.8 0 6.5zv3M8 21v-8.5h8V21M4.5 21h15"/>'},
  quimbanda:{frase:'Presença e força nas encruzilhadas.',capa:'quimbanda-exu-pantera-1',elementos:true,
    linha:'<path d="M12 21V3M9.5 5.5 12 3l2.5 2.5M4.5 6v3.5c0 6.5 15 6.5 15 0V6M2.7 7.8 4.5 6l1.8 1.8M17.7 7.8 19.5 6l1.8 1.8M9 18h6"/>'}
}
const $ = id=>document.getElementById(id)
const dialog=document.querySelector('dialog')
const money=cents=>(cents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const orders=[]
const requests=[]
let world=null
let category='Todos'
let mais=0
let entidade=''
const vitrine=12

const button=(act,label,id='',cls='')=>`<button data-act="${act}" data-id="${id}" class="${cls}">${label}</button>`
const cta=(act,label,id)=>button(act,label,id,'cta')
const href=(...parts)=>'#/'+parts.map(encodeURIComponent).join('/')
const link=(to,label,cls='link')=>`<a class="${cls}" href="${to}">${label}</a>`
const trad=id=>tradicoes.find(t=>t.id===id)
const symbol=id=>`<img class="symbol" src="assets/images/religioes/${id}-216w.webp" alt="" width="216" height="216">`
const refLabel=r=>{const [t,n]=r.split(':');return trad(t).nome+(n?' · '+n:'')}
const inTrad=(p,t)=>p.refs.some(r=>r.split(':')[0]===t)
const tags=p=>[...new Set(p.refs.map(r=>trad(r.split(':')[0]).nome))].join(' · ')
const findItem=(t,name)=>t&&t.grupos.flatMap(([,itens])=>itens).find(i=>i[0]===name)
const fields=c=>Object.entries(c).map(([k,v])=>`<p><b>${k}</b> · ${v}</p>`).join('')

// Bolinhas de cor lidas do próprio texto de cores do guia. Nomes compostos vêm antes dos simples.
const tons={'azul-marinho':'#1f3a7a','azul-escuro':'#23459a','azul-turquesa':'#2fb8c4','azul-claro':'#9fd0f2','azul fraco':'#9fd0f2',azul:'#2f6fd0',
  'amarelo queimado':'#c98a12','amarelo-ouro':'#e8b923',amarelo:'#f4d233',vermelho:'#cf2b2b',verde:'#2f8f4a',branco:'#ffffff',preto:'#000000',
  roxo:'#6d2f9c','lilás':'#b99be0',rosa:'#f08bb4',marrom:'#7a4a2a',dourado:'#d9a441',prata:'#c4c9cf',coral:'#ff7f5c',
  colorido:'conic-gradient(#cf2b2b,#f4d233,#2f8f4a,#2f6fd0,#f08bb4,#cf2b2b)'}
const tonsRegex=new RegExp(Object.keys(tons).join('|'),'gi')
const cores=text=>[...new Set((text||'').toLowerCase().match(tonsRegex))]
  .flatMap(c=>c==='colorido'?['vermelho','amarelo','verde','azul','rosa']:c).map(c=>tons[c])
// Elementos próprios de um ambiente: ferramentas em ícone e guias de contas nas cores de cada Orixá.
const icone=nome=>icones[nome]?`<svg class="icone" viewBox="0 0 64 64" aria-hidden="true">${icones[nome]}</svg>`:''
// "Ofá e abebê" vira duas ferramentas. Explicações entre parênteses ficam só no texto do guia.
const simbolos=(text,m=world)=>(text||'').split(visual[m]?.elementos?/, | ou (?=muleta)| e (?=abebê|escudo|caveira)/:', ').filter(Boolean)
  .map(s=>visual[m]?.elementos?s.replace(/ \(.*\)| prateado/g,''):s).map(s=>s[0].toUpperCase()+s.slice(1))
const buzio=(x,y,g=0)=>`<g class="buzio" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${g})"><ellipse rx="6.500" ry="9.500"/><path d="M0-7c-2 4-2 10 0 14M-3-4h2M-3.500 0h2M-3 4h2M3-4H1M3.500 0h-2M3 4H1"/></g>`
const flor=(x,y,g=0)=>`<g class="flor" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${g})">${[0,72,144,216,288].map(a=>`<ellipse cy="-5.500" rx="3.600" ry="5" transform="rotate(${a})"/>`).join('')}<circle r="2.600"/></g>`
// Enfeite entre as contas, um por religião.
const rosinha=(x,y,g=0)=>`<g class="rosinha" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${g})"><path class="folha" d="M-6 4c-6 0-8 3-8 6 5 1 8-1 8-6zM6 4c6 0 8 3 8 6-5 1-8-1-8-6z"/><circle r="8"/><path d="M0 0c0-2 3-1 3 1 0 3-6 3-6-1 0-5 8-5 9 1 0 6-9 7-12 2"/></g>`
const enfeites={candomble:buzio,umbanda:flor,quimbanda:rosinha}
const contas=(nome,c,m=world)=>cores(cenas[m][nome].contas||c.Cores)
const conta=(x,y,r,c)=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${c}"/><circle class="luz" cx="${(x-r*.3).toFixed(1)}" cy="${(y-r*.3).toFixed(1)}" r="${(r*.3).toFixed(1)}"/>`
function anel(c){
  const n=Math.round(30/c.length)*c.length
  return `<svg class="anel" viewBox="0 0 100 100" aria-hidden="true">${Array.from({length:n},(_,i)=>
    conta(50+44.5*Math.sin(i/n*2*Math.PI),50-44.5*Math.cos(i/n*2*Math.PI),4.3,c[i%c.length])).join('')}</svg>`
}
const medalha=(nome,c,m=world)=>`<span class="medalha">${anel(contas(nome,c,m))}${icone(cenas[m][nome].icone||simbolos(c.Símbolos,m)[0])}</span>`
// Fios de contas pendurados, um arco por Orixá, na ordem do guia.
function fios(t){
  const vao=150, itens=t.grupos.flatMap(g=>g[1])
  return `<svg class="fios" viewBox="0 0 ${vao*itens.length} 74" aria-hidden="true">${itens.map(([nome,c],k)=>{
    const lista=contas(nome,c)
    return Array.from({length:18},(_,i)=>{const u=(i+.5)/18;return conta((k+u)*vao,8+220*u*(1-u),4.4,lista[i%lista.length])}).join('')+(enfeites[world]?.(k*vao,12)||'')
  }).join('')}</svg>`
}
const dots=text=>[...new Set((text||'').toLowerCase().match(tonsRegex))].map(c=>`<i style="background:${tons[c]}"></i>`).join('')

const fotoPeca=(pasta,n,w)=>`assets/images/pecas/${pasta}/${n}-${w}w.webp`
// O recorte quadrado desce nos colares e nas pulseiras com pingente, para o pingente aparecer inteiro.
const comPingente=new Set('bara-2 candomble-exu-3 candomble-ibeji-3 candomble-logunede-4 candomble-xango-3 iemanja-3 nana-4 oia-4 orunmilaia-4 ossain-4 otim-3 oxum-3 oxum-ibeji-3 quimbanda-exu-caveira-3 quimbanda-exu-pantera-4 quimbanda-maria-padilha-4 quimbanda-menina-da-praia-4 quimbanda-tranca-ruas-3 umbanda-baianos-4 umbanda-criancas-3 umbanda-ibeji-3 umbanda-oxum-4 umbanda-pretos-velhos-3 umbanda-xango-3 xango-3 xango-ibeji-2 xapana-2'.split(' '))
const recorte=p=>/^(Colar|Gargantilha) /.test(p.nome)||p.pasta==='oxum-5'?' colar':comPingente.has(p.pasta)?' pingente':''
function photo(id){
  const {peca}=products[id]
  return `<span class="photo${recorte(peca)}"><img src="${fotoPeca(peca.pasta,1,400)}" alt="" loading="lazy" width="400" height="600"></span>`
}
// Vitrine do topo da página inicial: uma peça de cada religião e um chapéu em uso. Troque as pastas para mudar as peças.
const destaques=['xango-2','candomble-eua-3','umbanda-nana-3','quimbanda-exu-pantera-2','umbanda-malandros-1'].map(pasta=>products.find(p=>p.peca.pasta===pasta))
let quadro=0
function montarVitrine(){
  $('vitrine').innerHTML=destaques.map(p=>`<div class="quadro ${p.category==='Chapéus'?'uso':''}">${[2,4].map(n=>`<span><img data-n="${n}" alt="${p.peca.alt[n-1]}" width="900" height="1350"></span>`).join('')}</div>`).join('')
  $('marcas').innerHTML=destaques.map((p,i)=>`<button data-act="quadro" data-id="${i}" aria-label="Ver ${p.name}"><i></i></button>`).join('')+
    '<button class="pausa" data-act="pausa" aria-label="Pausar a troca de peças" aria-pressed="false"></button>'
  verQuadro(0)
}
function verQuadro(i){
  quadro=(i+destaques.length)%destaques.length
  const p=destaques[quadro], quadros=[...$('vitrine').children]
  // Carrega a peça em tela e a seguinte; as outras esperam a vez.
  for(const k of [quadro,(quadro+1)%destaques.length])quadros[k].querySelectorAll('img:not([src])').forEach(img=>img.src=fotoPeca(destaques[k].peca.pasta,img.dataset.n,900))
  quadros.forEach((q,k)=>{q.classList.toggle('ativo',k===quadro);q.setAttribute('aria-hidden',k!==quadro)})
  document.querySelectorAll('#marcas [data-act=quadro]').forEach((b,k)=>{b.classList.toggle('vista',k<quadro);k===quadro?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current')})
  $('destaque').href=href(p.refs[0].split(':')[0],'peca',p.id)
  $('destaque').innerHTML=`<strong>${p.name}</strong><span>${tags(p)} · ${money(p.price)}</span><span class="ver">Ver peça →</span>`
}
// O detalhe de uma peça do catálogo ilustra o cartão de cada religião e a apresentação da loja.
const detalhe=pasta=>`<span class="photo"><img src="${fotoPeca(pasta,2,900)}" alt="" loading="lazy" width="900" height="1350"></span>`
const capa=id=>detalhe(visual[id].capa)
const worldCards=atual=>tradicoes.map(t=>`<a class="world" data-mundo="${t.id}" href="${href(t.id)}" ${t.id===atual?'aria-current="page"':''}>${t.id===atual?'<em class="aqui">Você está aqui</em>':''}${capa(t.id)}${symbol(t.id)}<strong>${t.nome}</strong><span>${visual[t.id].frase}</span></a>`).join('')

// Medalhas que filtram a vitrine da religião: só entram as entidades que têm peça.
const daEntidade=(p,nome)=>p.refs.includes(world+':'+nome)
function medalhas(){
  const t=trad(world), itens=t?t.grupos.flatMap(g=>g[1]).filter(([n])=>products.some(p=>daEntidade(p,n))):[]
  $('entidades').hidden=!itens.length
  $('entidades').innerHTML=itens.length?`<button data-act="entidade" data-id="" class="todas"><span class="medalha"><svg viewBox="0 0 24 24" aria-hidden="true">${visual[world].linha}</svg></span>Todas</button>`+
    itens.map(([n,c])=>`<button data-act="entidade" data-id="${n}">${medalha(n,c)}${n}</button>`).join(''):''
}
// Peças ligadas a uma referência do guia: as dela ou, nos reinos, as das entidades que o guia lista pelo mesmo nome.
const listadas=(t,c)=>(c.Entidades||'').split(', ').filter(n=>findItem(t,n))
const pecasDe=(t,nome,c)=>{const nomes=c.Entidades?listadas(t,c):[nome];return nomes.flatMap(n=>products.filter(p=>p.refs.includes(t.id+':'+n)))}
// Cartão da vitrine. Dentro da religião, mostra a entidade e o símbolo que a própria peça cita.
const simboloDe=p=>citados(p).simbolos[0]
function cartao(p){
  const s=world!=='inicio'&&simboloDe(p), nome=entidade?s:p.refs[0].split(':')[1]
  return `<article><a class="product" href="${href(world,'peca',p.id)}">${photo(p.id)}${p.name}${world==='inicio'?`<span class="tag">${tags(p)||'Sem tradição específica'}</span>`:nome?`<span class="tag de">${s?icone(s):''}${nome}</span>`:''}</a>
    <p>${p.stock?money(p.price):'Esgotado'}</p>
    ${p.stock?`<button class="add" aria-label="${nomeAdd(p)}" aria-disabled="${p.qty===p.stock}" data-act="add" data-id="${p.id}">${selo(p)}</button>`:''}</article>`
}
// Fileira do início: peças das quatro religiões, diferentes das que abrem "Toda a coleção".
const fileira=()=>$('fileira').innerHTML=alternar([...products]).filter(p=>!destaques.includes(p)).slice(vitrine,vitrine+8).map(cartao).join('')
// Número da peça dentro da entidade.
const ordem=p=>Number(p.peca.pasta.split('-').pop())
function grid(){
  const daqui=products.filter(p=>world==='inicio'||(entidade?daEntidade(p,entidade):inTrad(p,world)))
  if(!daqui.some(p=>p.category===category))category='Todos'
  document.querySelectorAll('#entidades button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===entidade))
  $('lojatitle').textContent=world==='inicio'?'Toda a coleção':'Peças prontas'+(entidade?' · '+entidade:'')
  $('conhecer').innerHTML=entidade?link(href(world,'entidade',entidade),`Conhecer ${entidade} ›`):''
  $('filters').innerHTML=['Todos',...['Joias','Semijoias','Chapéus'].filter(c=>daqui.some(p=>p.category===c))].map(c=>
    `<button data-act="filter" aria-pressed="${category===c}">${c}</button>`).join('')
  let lista=daqui.filter(p=>category==='Todos'||category===p.category).sort((a,b)=>ordem(a)-ordem(b))
  if(!entidade)lista=alternar(lista)
  // A vitrine da religião abre com uma peça de cada entidade; depois vêm mais 12 por vez.
  const inicial=world!=='inicio'&&!entidade&&category==='Todos'?Math.max(vitrine,new Set(lista.map(p=>p.refs[0])).size):vitrine
  const n=Math.min(lista.length,inicial+mais*vitrine), resta=lista.length-n
  $('mais').innerHTML=resta?`<p class="tag">${n} de ${lista.length} peças</p>${button('mais',`Ver mais ${contar(Math.min(vitrine,resta))}`,'','cta')}`:''
  $('grid').innerHTML=lista.slice(0,n).map(cartao).join('')
}
// Na página inicial as religiões se revezam, e o tipo de peça muda de uma entidade para a outra.
function alternar(lista){
  const filas=tradicoes.map((t,i)=>{
    const l=lista.filter(p=>p.refs[0].startsWith(t.id+':')), entidades=[...new Set(l.map(p=>p.refs[0]))]
    const posicao=p=>entidades.indexOf(p.refs[0]), volta=p=>ordem(p)>4?4:(ordem(p)+3*(posicao(p)+i+1))%4
    return l.sort((a,b)=>volta(a)-volta(b)||posicao(a)-posicao(b))
  })
  return Array.from({length:Math.max(...filas.map(f=>f.length))},(_,k)=>filas.map(f=>f[k])).flat().filter(Boolean)
}
function count(){
  const n=products.reduce((sum,p)=>sum+p.qty,0)
  document.querySelectorAll('.count').forEach(el=>{
    el.textContent=n>99?'99+':n
    el.hidden=!n
    el.parentNode.setAttribute('aria-label',n?`Sacola, ${n} ${n===1?'item':'itens'}`:'Sacola, vazia')
  })
  guardar()
  // Espera um quadro: adicionar dentro da peça abre a sacola por cima da barra.
  requestAnimationFrame(()=>chegada(n))
}
// O contador reage quando a barra está à vista; com um painel aberto, espera ele fechar.
function chegada(n){
  if(dialog.open)return
  if(n>contado){
    const aba=document.querySelector('.tabbar [data-view=sacola]')
    aba.classList.remove('chegou')
    void aba.offsetWidth
    aba.classList.add('chegou')
  }
  contado=n
}
// A sacola fica guardada só neste aparelho e volta ao recarregar. Sem permissão de guardar, a loja segue normal.
function guardar(){
  try{localStorage.setItem('imole-sacola',JSON.stringify(bag().map(i=>[i.p.name,i.n,i.p.peca.opcoes[i.op]])))}catch{}
}
function recuperar(){
  try{
    for(const item of JSON.parse(localStorage.getItem('imole-sacola'))||[]){
      const p=products.find(p=>p.name===item?.[0])
      if(!p||!(item[1]>=1))continue
      // Sacola antiga, sem o tamanho de uma peça que tem opções, não volta: a loja não adivinha a medida.
      const op=p.peca.opcoes.length?p.peca.opcoes.indexOf(item[2]):0, n=Math.min(p.stock-p.qty,Math.floor(item[1]))
      if(op>=0&&n>0)colocar(p,op,n)
    }
  }catch{}
  return products.reduce((sum,p)=>sum+p.qty,0)
}
let contado=recuperar()
function page(){
  limparAviso()
  const t=trad(world)
  document.documentElement.dataset.mundo=world
  document.title=t?t.nome+' • Imole Orun':'Imole Orun • Joias, semijoias e chapéus'
  document.querySelector('[name=theme-color]').content=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()
  document.querySelectorAll('[data-view]').forEach(a=>a.href=a.dataset.view?href(world,a.dataset.view):'#/inicio')
  $('menu').innerHTML=[['inicio','Início'],...tradicoes.map(x=>[x.id,x.nome])].map(([id,nome])=>
    `<a href="${href(id)}" ${id===world?'aria-current="page"':''}>${nome}</a>`).join('')
  // Aba atual da barra: Início ou, dentro de uma religião, Religiões com o símbolo dela em linha.
  const [abaInicio,abaReligioes]=document.querySelectorAll('.tabbar a')
  abaReligioes.querySelector('.simbolo')?.remove()
  if(t){
    abaInicio.removeAttribute('aria-current')
    abaReligioes.setAttribute('aria-current','true')
    abaReligioes.insertAdjacentHTML('afterbegin',`<svg class="simbolo" viewBox="0 0 24 24" aria-hidden="true">${visual[world].linha}</svg>`)
  }else{
    abaReligioes.removeAttribute('aria-current')
    abaInicio.setAttribute('aria-current','page')
  }
  $('home').hidden=!!t
  if(!t)fileira()
  medalhas()
  $('world').innerHTML=t?`<section class="worldhero ${cenas[world]?'comcena':''}">${cenas[world]?cena('capa',1536)+`<canvas class="particulas" data-efeito="${cenas[world].capa.efeito}" aria-hidden="true"></canvas>`:''}<div class="intro"><small>Imole Orun</small><h1>${t.nome}</h1>
    <p class="phrase">${visual[world].frase}</p><p>${t.intro}</p>
    <div class="buttons">${cta('pecas','Ver peças')}${button('refs','Encomendar por referência','','ghost')}</div></div>
    ${cenas[world]?'':`<div class="cover">${capa(world)}<span>${symbol(world)}</span></div>`}</section>${visual[world].elementos?`<div class="varal">${fios(t)}</div>`:''}`:''
  $('refs').innerHTML=t?`<div class="wrap"><p class="note">${t.validado?'Referências da Imole Orun.':'Conteúdo de pesquisa, em validação pela loja.'} As correspondências podem variar entre casas e tradições.</p>${t.nota?`<p class="note">${t.nota}</p>`:''}
    ${t.grupos.map(([titulo,itens])=>`<h2>${titulo}</h2><div class="entities">${itens.map(([nome,c])=>
      `<a class="entity" href="${href(world,'entidade',nome)}">${visual[world].elementos?cena(nome,640,'loading="lazy" width="640" height="427"')+medalha(nome,c):`<span class="dots">${dots(c.Cores)}</span>`}<strong>${nome}</strong><span>${c.Símbolos||c.Domínio||c.Cores}</span>${(c.Símbolos||c.Entidades)&&!pecasDe(t,nome,c).length?'<em class="aqui">Sob encomenda</em>':''}</a>`).join('')}</div>`).join('')}
    ${visual[world].elementos?`<h2>Ferramentas e símbolos</h2><p class="lead">Toque em uma ferramenta para ver a quem ela pertence.</p><div class="ferramentas">${
      [...new Set(t.grupos.flatMap(([,itens])=>itens.flatMap(([,c])=>simbolos(c.Símbolos))))].map(s=>
      `<a href="${href(world,'simbolo',s)}">${icone(s)}${s}</a>`).join('')}</div>`:''}
    ${link(href('inicio'),'← Voltar à página principal')}</div>`:''
  $('worlds').innerHTML=worldCards()
  $('pair').innerHTML=detalhe('oxum-doko-3')+detalhe('umbanda-ogum-1')
  grid()
  count()
  reveal()
  if(motion)document.querySelectorAll('#world .particulas').forEach(particulas)
  scrollTo(0,0)
}

function show(title,html,classe='',luz=''){
  limparAviso()
  trocouTela=true
  dialog.className=classe
  delete dialog.dataset.mundo
  dialog.style.cssText=luz?`--hi:${luz};--fill:${luz};--on:#15100c`:''
  $('title').textContent=title
  $('body').innerHTML=html
  dialog.querySelector('[data-act=back]').hidden=!(history.state?.d>1)
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  if(motion)dialog.querySelectorAll('.particulas').forEach(particulas)
  ;($('query')||dialog.querySelector('[data-act=close]')).focus()
}
// Tela imersiva: cenário inteiro, contas nas cores do Orixá e passagem na ordem do guia.
const fio=(nome,c)=>{const l=contas(nome,c);return `<svg class="fio" viewBox="0 0 900 120" aria-hidden="true">${Array.from({length:76},(_,i)=>{const u=(i+.5)/76;const y=-6+400*u*(1-u);return enfeites[world]&&i%15===7?enfeites[world](u*900,y+3,(.5-u)*50):conta(u*900,y,5.4,l[i%l.length])}).join('')}</svg>`}
// Trocar de entidade: o cenário antigo fica parado embaixo até o novo carregar e entrar por cima, do lado do gesto.
let sentido=0
function congelar(){
  if(!dialog.open||!dialog.classList.contains('imersivo'))return []
  const pilha=[...dialog.querySelectorAll('.palco .cena:not(.espera)')]
  for(const el of [...pilha,...pilha.map(p=>p.querySelector('img'))]){
    const {transform,opacity,translate}=getComputedStyle(el)
    Object.assign(el.style,{transform,opacity,translate,animation:'none'})
  }
  return pilha
}
async function revelar(antigas){
  const nova=dialog.querySelector('.palco .cena'), img=nova.querySelector('img')
  nova.classList.add('espera')
  nova.style.setProperty('--lado',sentido)
  dialog.querySelector('.ficha').classList.add('chegando')
  dialog.querySelector('.ficha').style.setProperty('--lado',sentido)
  nova.before(...antigas)
  await img.decode().catch(()=>{})
  if(!nova.isConnected)return
  nova.classList.replace('espera','entra')
  const tirar=()=>antigas.forEach(a=>a.remove())
  if(motion)nova.addEventListener('animationend',e=>{if(e.target===nova)tirar()})
  else tirar()
}
function orixa(t,item,prontas){
  const antigas=congelar()
  const [nome,c]=item, d=cenas[world][nome], lista=t.grupos.flatMap(g=>g[1]), k=lista.indexOf(item)
  const titulo=c.Símbolos?'Peças prontas':c.Entidades?'Peças das entidades deste reino':'Peças da religião'
  const vizinho=(passo,rotulo)=>{const [n]=lista[(k+passo+lista.length)%lista.length];return `<a data-troca="${passo}" href="${href(world,'entidade',n)}" aria-label="${rotulo}: ${n}">${passo<0?'‹ ':''}${n}${passo>0?' ›':''}</a>`}
  show(nome,`<div class="palco" aria-hidden="true">${cena(nome,1536)}<canvas class="particulas" data-efeito="${d.efeito}"></canvas>${fio(nome,c)}</div>
    <div class="ficha">${medalha(nome,c)}<p class="lugar">${d.lugar}</p><p class="nomeorixa" aria-hidden="true">${nome}</p>
    <dl>${c.Cores?`<dt>Cores</dt><dd><span class="dots">${dots(c.Cores)}</span>${c.Cores}</dd>`:''}${Object.entries(c).filter(([k])=>!['Cores','Símbolos'].includes(k)).map(([k,v])=>`<dt>${k}</dt><dd>${k==='Entidades'?v.split(', ').map(n=>findItem(t,n)?link(href(world,'entidade',n),n+' ›'):`<span>${n}</span>`).join(''):v}</dd>`).join('')}</dl>
    ${c.Símbolos?`<div class="ferramentas" role="group" aria-label="Símbolos de ${nome}">${simbolos(c.Símbolos).map(s=>`<button data-act="destacar" data-id="${s}" aria-pressed="false">${icone(s)}${s}</button>`).join('')}</div>`:''}
    ${c.Símbolos?link(href(world,'encomendar',nome),'Encomendar peça artesanal','cta'):''}
    ${prontas.length?`<h3 class="titulopecas" aria-live="polite">${titulo}</h3><div class="prontas">${prontas.map(p=>`<a href="${href(world,'peca',p.id)}" data-simbolos="${citados(p).simbolos.join('|')}"><span class="comselo">${photo(p.id)}${simboloDe(p)?`<i class="selo">${icone(simboloDe(p))}</i>`:''}</span><span>${p.name}</span><b>${money(p.price)}</b></a>`).join('')}</div>`:
      c.Símbolos?'':'<p>Ainda não há peça pronta para esta referência.</p>'}
    ${c.Símbolos?'<p class="quem" hidden></p>':`<p class="saidas">${button('vitrine','Ver todas as peças ›','','link')}${button('vitrine','Encomendar por referência ›','refs','link')}</p>`}
    <p class="note">Cenário ilustrativo. ${t.validado?'A ligação com a natureza está':'Conteúdo de pesquisa,'} em validação pela loja.</p></div>
    <nav class="vizinhos" aria-label="Outras referências">${vizinho(-1,'Anterior')}<span>${k+1} de ${lista.length}</span>${vizinho(1,'Próximo')}</nav>`,'imersivo',d.luz)
  if(antigas.length)revelar(antigas)
  sentido=0
  // Os cenários vizinhos carregam antes, para a próxima troca ser imediata.
  for(const passo of [1,-1])document.createElement('div').innerHTML=cena(lista[(k+passo+lista.length)%lista.length][0],1536)
}
// Galeria deslizante com miniaturas e ficha das peças que têm quatro fotos.
const galeria=d=>`<div class="fotos"><div class="galeria${d.categoria==='Chapéus'?' chapeu':''}" tabindex="0" role="group" aria-label="Fotos da peça">${d.alt.map((a,i)=>
  `<img src="${fotoPeca(d.pasta,i+1,900)}" alt="${a}" ${i?'loading="lazy"':''} width="900" height="1350">`).join('')}</div>
  <div class="miniaturas">${d.alt.map((a,i)=>`<button data-act="foto" data-id="${i}" aria-label="Foto ${i+1} de ${d.alt.length}" ${i?'':'aria-current="true"'}><img src="${fotoPeca(d.pasta,i+1,400)}" alt="" width="400" height="600"></button>`).join('')}</div>
  <button class="ampliar" data-act="ampliar" aria-label="Ver foto em tela cheia"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6"/></svg></button>
  <button class="lado" data-act="passarfoto" data-id="-1" aria-label="Foto anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 4-8 8 8 8"/></svg></button><button class="lado proxima" data-act="passarfoto" data-id="1" aria-label="Próxima foto"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 8 8-8 8"/></svg></button></div>`
// Por que a peça é da entidade: o texto é o último parágrafo da descrição; símbolos e cores vêm do guia e só entram
// quando a própria peça os cita. Nestas duas, gravata e bengala falam de como usar, e não do desenho.
const soNoUso={'ze-pelintra-1':['Gravata','Bengala'],'quimbanda-ze-pelintra-2':['Gravata']}
const paragrafos=d=>d.descricao.split(/\n+/)
function citados(p){
  const [m,nome]=p.refs[0].split(':'), c=findItem(trad(m),nome)[1]
  const texto=new Set(separar((p.peca.resumo+' '+paragrafos(p.peca).at(-1)).replaceAll(nome,' ')).map(raiz))
  const cita=s=>separar(s.replace(/\(.*\)/,'')).map(raiz).every(w=>texto.has(w))
  // O símbolo que dá nome à peça vem primeiro.
  const doNome=new Set(separar(p.name.replaceAll(nome,' ')).map(raiz)), noNome=s=>separar(s).map(raiz).some(w=>doNome.has(w))
  return {simbolos:simbolos(c.Símbolos,m).filter(s=>cita(s)&&!soNoUso[p.peca.pasta]?.includes(s)).sort((a,b)=>noNome(b)-noNome(a)),
    cores:[...new Set((c.Cores||'').toLowerCase().match(tonsRegex))].filter(x=>x!=='colorido'&&cita(x))}
}
function porque(p){
  const [m,nome]=p.refs[0].split(':'), t=trad(m), c=findItem(t,nome)[1], tem=citados(p)
  const tipo=p.category==='Chapéus'?'Chapéu':({Gargantilha:'Colar',Oxum:'Colar',Bracelete:'Pulseira',Anel:'Anel',Colar:'Colar',Pulseira:'Pulseira',Brincos:'Brincos'})[p.name.split(' ')[0]]||''
  return `<section class="porque"><div class="cabeca"><a href="${href(m,'entidade',nome)}" aria-label="Conhecer ${nome}">${medalha(nome,c,m)}</a><h3>Por que esta peça é de ${nome}</h3></div>
    <p>${paragrafos(p.peca).at(-1)}</p>
    ${tem.simbolos.length||tem.cores.length?`<div class="sugestoes" role="group" aria-label="Símbolos e cores de ${nome} nesta peça">${tem.simbolos.map(s=>`<a href="${href(m,'simbolo',s)}">${icone(s)}${s}</a>`).join('')}${
      tem.cores.map(x=>`<span><i style="background:${tons[x]}"></i>${x[0].toUpperCase()+x.slice(1)}</span>`).join('')}</div>`:''}
    ${t.validado?'':'<p class="note">Significado em validação pela loja.</p>'}
    <div class="caminhos">${link(href(m,'entidade',nome),`Conhecer ${nome} ›`)}${link(href(m,'encomendar',nome,tem.simbolos[0]||'',tipo),'Quero uma feita para mim ›')}</div></section>`
}
// Medidas em linhas curtas, separadas só onde começa outra medida.
function medidasEmLinhas(texto){
  let t=texto.replace(/^Medidas ilustrativas( aproximadas)?( de (?=\d))?/,'').replace(/ \(medidas ilustrativas\)/,'').replace(/\.$/,'').trim(), antes=''
  const m=t.match(/^([^\d:—–]*(?:aro \d+)?)\s*[:—–]\s*/)
  if(m){antes=m[1].trim().replace(/^(de|do|da|para o) /,'');t=t.slice(m[0].length)}
  const linhas=t.split(/; |\. |, (?!incluindo|sem |por |\d+ e \d)| e (?=\D+\d|[\d,]+(?: × [\d,]+)? (?:cm|mm) (?:de|para|no|na) )/)
  return [antes,...linhas].map(l=>l.replace(/^(com|de|da|do|e|para o) /,'').replace(/,$/,'').trim()).filter(Boolean).map(l=>l[0].toUpperCase()+l.slice(1))
}
const fichaPeca=d=>`<p class="resumo">${d.resumo}</p>${paragrafos(d).slice(0,-1).map(t=>`<p>${t}</p>`).join('')}
  <h3>Detalhes</h3><ul>${d.detalhes.map(t=>`<li>${t}</li>`).join('')}</ul>
  <h3>Medidas${d.medidas.includes('ilustrativas aproximadas')?' aproximadas':''}</h3><ul class="medidas">${medidasEmLinhas(d.medidas).map(l=>`<li>${l}</li>`).join('')}</ul>
  ${button('namao','Ver o tamanho na mão ↑','','link')}
  <p class="note">Peça, medidas e valor ilustrativos, para avaliação dos sócios.</p>`
function bag(){return sacola.filter(i=>i.n)}
function colocar(p,op,n){
  const i=sacola.find(i=>i.p===p&&i.op===op)
  if(i)i.n+=n
  else sacola.push({p,op,n})
}
const total=()=>bag().reduce((sum,i)=>sum+i.p.price*i.n,0)
const linhaPeca=i=>`<a class="achado" href="${href(world,'peca',i.p.id)}">${photo(i.p.id)}<span><strong>${i.n} × ${i.p.name}</strong>${tamanho(i)?`<small>${tamanho(i)}</small>`:''}<b>${money(i.p.price*i.n)}</b></span></a>`
const summary=()=>bag().map(i=>`<div class="row"><div>${i.n} × ${i.p.name}${tamanho(i)?`<small>${tamanho(i)}</small>`:''}</div><b>${money(i.p.price*i.n)}</b></div>`).join('')
// Tamanho: o nome da medida muda com a peça, e a opção aparece curta ("Aro 18" vira "18").
const medida=p=>p.category==='Chapéus'?'Medida da cabeça':({Anel:'Aro',Pulseira:'Tamanho',Bracelete:'Tamanho'})[p.name.split(' ')[0]]||'Comprimento'
const curto=o=>o.replace(/^(Aro|Corrente de|Pulso de) /,'').replace(/ \((.+)\)$| — (.+)$/,' · $1$2').replace(' de largura interna','')
const tamanho=i=>i.p.peca.opcoes.length?`${medida(i.p)}: ${curto(i.p.peca.opcoes[i.op])}`:''
const escolha=p=>`Escolha ${({Aro:'o aro',Comprimento:'o comprimento','Medida da cabeça':'a medida'})[medida(p)]||'o tamanho'}`
const tamanhos=p=>p.peca.opcoes.length&&p.stock>p.qty?`<fieldset class="tamanhos"><legend>${medida(p)}</legend><div>${p.peca.opcoes.map((o,k)=>
  `<label><input type="radio" name="tamanho" value="${k}"><span>${curto(o)}</span></label>`).join('')}</div></fieldset>`:''
const rows=list=>list.map(p=>`<div class="row">${link(href(world,'peca',p.id),p.name+' ↗')}${money(p.price)}</div>`).join('')

// Sacola: a lista é desenhada uma vez; mudar a quantidade só troca textos, e o foco fica no botão tocado.
let removida=null
const escolhas={delivery:'0',payment:'Pix'}
const entregas=[['0','Retirada na loja','Grátis'],['1500','Entrega simulada','R$ 15,00']]
const contar=n=>n===1?'1 peça':n+' peças'
const desligar=(b,sim)=>b.setAttribute('aria-disabled',sim)
const codigo=i=>i.p.id+':'+i.op, nomear=i=>i.p.name+(tamanho(i)?', '+tamanho(i):'')
const linha=i=>{const p=i.p, id=codigo(i), nome=nomear(i);return i.n?`<li class="item" data-item="${id}">${photo(p.id)}<div>
    <a href="${href(world,'peca',p.id)}">${p.name}</a>
    ${tamanho(i)?`<label class="tam">${medida(p)}<select data-tam="${id}" aria-label="${medida(p)} de ${p.name}">${p.peca.opcoes.map((o,k)=>`<option value="${k}" ${k===i.op?'selected':''}>${curto(o)}</option>`).join('')}</select></label>`:''}
    <p class="valor"><b></b> <span></span></p>
    <div class="ajuste"><div class="qty" role="group" aria-label="Quantidade de ${nome}"><button data-act="minus" data-id="${id}" aria-label="Diminuir quantidade de ${nome}">−</button><b></b><button data-act="plus" data-id="${id}" aria-label="Aumentar quantidade de ${nome}">+</button></div>
    <button class="remover" data-act="remover" data-id="${id}" aria-label="Remover ${nome}">Remover</button></div>
    <p class="limite">Quantidade máxima na sacola</p></div></li>`:
  `<li class="removida"><span>${nome} saiu da sacola.</span><button class="link" data-act="desfazer" data-id="${id}" aria-label="Desfazer a remoção de ${nome}">Desfazer</button></li>`}
// Outras peças reais do catálogo com a mesma referência; a religião aberta tem preferência.
function vejaTambem(){
  const refs=bag().flatMap(i=>i.p.refs).sort((a,b)=>b.includes(':')-a.includes(':')||b.startsWith(world)-a.startsWith(world))
  for(const r of refs){
    const lista=products.filter(p=>(r.includes(':')?p.refs.includes(r):inTrad(p,r))&&!p.qty&&p.stock&&p!==removida?.i.p).slice(0,4)
    if(lista.length)return `<h3>Veja também</h3><p class="tag">${refLabel(r)}</p><div class="prontas">${lista.map(p=>`<a href="${href(world,'peca',p.id)}">${photo(p.id)}<span>${p.name}</span><b>${money(p.price)}</b></a>`).join('')}</div>`
  }
  return ''
}
function desenharSacola(){
  const lista=sacola.filter(i=>i.n||i===removida?.i), cheia=bag().length
  $('itens').innerHTML=(lista.length?`<ul class="itens">${lista.map(linha).join('')}</ul>`:'')+(cheia?
    `${button('close','Continuar comprando','','link')}${vejaTambem()}
    <div class="sticky"><p class="subtotal"><span></span><b></b></p><p class="tag">A entrega você escolhe na próxima etapa.</p>${link(href(world,'finalizar'),'Finalizar compra','cta')}</div>`:
    `<div class="vazia"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16l1 15H3zM8 10V6a4 4 0 0 1 8 0v4"/></svg><h3>Sua sacola está vazia</h3><p>Toque no + de uma peça e ela aparece aqui.</p></div>
    <div class="sticky">${cta('vitrine','Ver as peças')}</div>`)
  bag().forEach(ajustar)
}
function ajustar(i){
  const {p,n}=i, li=dialog.querySelector(`[data-item="${codigo(i)}"]`)
  li.querySelector('.valor b').textContent=money(p.price*n)
  li.querySelector('.valor span').textContent=n>1?`${n} × ${money(p.price)}`:''
  li.querySelector('.qty b').textContent=n
  desligar(li.querySelector('[data-act=minus]'),n===1)
  desligar(li.querySelector('[data-act=plus]'),p.qty===p.stock)
  li.querySelector('.limite').hidden=p.qty<p.stock
  dialog.querySelector('.subtotal span').textContent='Subtotal · '+contar(bag().reduce((n,x)=>n+x.n,0))
  dialog.querySelector('.subtotal b').textContent=money(total())
}
// Vitrine: o + mostra quantas já estão na sacola, sem redesenhar a lista.
const selo=p=>p.qty?`+<b>${p.qty}</b>`:'+'
const nomeAdd=p=>`Adicionar ${p.name}${p.qty?`, ${p.qty} na sacola`:''}`
const selos=()=>document.querySelectorAll('article .add').forEach(b=>{
  const p=products[b.dataset.id]
  b.innerHTML=selo(p);b.setAttribute('aria-label',nomeAdd(p));desligar(b,p.qty===p.stock)
})
// Aviso curto ao adicionar pela vitrine. Espera enquanto o mouse ou o foco estiver nele.
let relogio, origem
function avisar(p,texto){
  const novo=!$('aviso').firstChild
  $('aviso').innerHTML=`<div class="${novo?'novo':''}">${photo(p.id)}<p><strong>${p.name}</strong><span>${texto}</span></p>${link(href(world,'sacola'),'Ver sacola')}</div>`
  clearTimeout(relogio);relogio=setTimeout(function sair(){
    if($('aviso').matches(matchMedia('(hover:hover)').matches?':hover,:focus-within':':focus-within'))relogio=setTimeout(sair,2000)
    else limparAviso()
  },6000)
}
// O + de uma peça com opções pergunta o tamanho ali mesmo, sem sair da vitrine. Fica até a pessoa escolher ou fechar.
function perguntar(p){
  clearTimeout(relogio)
  $('aviso').innerHTML=`<div class="novo pergunta">${photo(p.id)}<p><strong>${p.name}</strong><span>${escolha(p)}</span></p><button data-act="fecharaviso" aria-label="Fechar">×</button>
    <div class="opcoes" role="group" aria-label="${medida(p)}">${p.peca.opcoes.map((o,k)=>`<button data-act="tamanho" data-id="${p.id}:${k}">${curto(o)}</button>`).join('')}</div></div>`
  $('aviso').querySelector('[data-act=tamanho]').focus({preventScroll:true})
}
function limparAviso(){
  clearTimeout(relogio)
  if($('aviso').contains(document.activeElement))origem?.focus({preventScroll:true})
  $('aviso').innerHTML=''
}

// Busca: a religião aberta vem primeiro; cada grupo mostra 12 peças e abre o resto quando a pessoa pede.
const abertos=new Set()
const achado=p=>{const [t,n]=p.refs[0].split(':');return `<a class="achado" href="${href(world,'peca',p.id)}">${photo(p.id)}<span><strong>${p.name}</strong><small>${n} · ${trad(t).nome}</small><b>${money(p.price)}</b></span></a>`}
const grupo=(id,titulo,lista)=>lista.length?`<h3>${titulo} <small>${contar(lista.length)}</small></h3><div class="achados">${lista.slice(0,abertos.has(id)?undefined:12).map(achado).join('')}</div>${
  lista.length>12&&!abertos.has(id)?button('maisbusca',`Ver todas as ${lista.length}`,id,'ghost'):''}`:''
const sugestao=(texto,antes='')=>`<button data-act="sugerir" data-id="${texto}">${antes}${texto}</button>`
function sugestoes(){
  const t=trad(world), itens=(t?[t]:tradicoes).flatMap(x=>x.grupos.flatMap(g=>g[1]))
  const tipos=[['Anel'],['Colar'],['Pulseira'],['Brincos'],['Broche'],['Chapéu','Chapéus']].filter(([n,c])=>products.some(p=>(!t||inTrad(p,world))&&(c?p.category===c:p.name.startsWith(n))))
  const tonsDaqui=Object.keys(tons).filter(c=>!/[- ]|colorido/.test(c)&&itens.some(([,x])=>(x.Cores||'').toLowerCase().match(tonsRegex)?.includes(c)))
  return `<h3>Tipo de peça</h3><div class="sugestoes">${tipos.map(([n])=>sugestao(n)).join('')}</div>
    <h3>Cores</h3><div class="sugestoes">${tonsDaqui.map(c=>sugestao(c[0].toUpperCase()+c.slice(1),`<i style="background:${tons[c]}"></i>`)).join('')}</div>
    ${t?`<h3>Símbolos ${world==='umbanda'||world==='quimbanda'?'da':'do'} ${t.nome}</h3><div class="sugestoes">${[...new Set(itens.flatMap(([,c])=>simbolos(c.Símbolos)))].map(s=>sugestao(s,icone(s))).join('')}</div>`:''}`
}
function resultados(){
  const texto=$('query').value.trim()
  if(!separar(texto).length){$('results').innerHTML=sugestoes();$('fala').textContent='';return}
  const r=procurar(texto), t=trad(world)
  const daqui=l=>l.filter(p=>inTrad(p,world)), fora=l=>l.filter(p=>!inTrad(p,world)), na=t&&(/^(umbanda|quimbanda)$/.test(world)?'Na ':'No ')+t.nome
  const entidades=t?[...r.entidades.filter(f=>f.t===t),...r.entidades.filter(f=>f.t!==t)]:r.entidades
  const n=r.pecas.length
  $('results').innerHTML=(r.corrigida?`<p class="tag">Mostrando resultados para <b>${r.corrigida}</b></p>`:'')+
    (r.parcial?'<p class="note">Não achamos tudo isso em uma peça só. Veja as mais parecidas.</p>':'')+
    (entidades.length?`<div class="achadas" role="group" aria-label="Entidades">${entidades.map(f=>`<a href="${href(f.t.id,'entidade',f.nome)}">${medalha(f.nome,f.c,f.t.id)}<strong>${f.nome}</strong><small>${f.t.nome}</small></a>`).join('')}</div>`:'')+
    (t?grupo('daqui',na,daqui(r.pecas))+grupo('fora',daqui(r.pecas).length?'Em outras religiões':'Só em outras religiões',fora(r.pecas)):grupo('daqui','Peças',r.pecas))+
    grupo('outras','Outras peças dessas entidades',t&&daqui(r.outras).length?daqui(r.outras):r.outras)||
    ''
  if(!$('results').innerHTML||(!n&&!entidades.length))$('results').innerHTML=`<h3 id="nada"></h3><p>Tente o nome da entidade, um símbolo ou uma cor.${t?' Ou peça uma feita à mão a partir das referências da religião.':''}</p>
    ${cta('vitrine',t?'Encomendar por referência':'Escolher minha religião',t?'refs':'escolha')}${sugestoes()}`
  if($('nada'))$('nada').textContent=`Nada encontrado para “${texto}”`
  $('fala').textContent=n?contar(n)+(n===1?' encontrada':' encontradas'):entidades.length?entidades.length+' referências encontradas':'Nada encontrado'
}

// Medalha com o símbolo escolhido no centro do fio de contas.
const medalhaCom=(nome,c,m,simbolo)=>`<span class="medalha">${anel(contas(nome,c,m))}${icone(simbolo)}</span>`
const marcada=nome=>dialog.querySelector(`[name=${nome}]:checked`).value
const resumoEncomenda=r=>[r.piece,r.finish,r.symbol].filter(Boolean).join(' · ')
const lerEncomenda=()=>({piece:marcada('piece'),finish:marcada('piece')==='Chapéu'?'':marcada('finish'),symbol:marcada('symbol')})
function escolhida(){
  const e=lerEncomenda()
  $('finishlabel').hidden=!e.finish
  $('escolhida').textContent=resumoEncomenda(e)
}
// Entrega e total acompanham o cartão marcado em Finalizar.
function somar(){
  $('frete').textContent=entregas.find(([v])=>v===escolhas.delivery)[2]
  $('total').querySelector('b').textContent=money(total()+Number(escolhas.delivery))
}
// Sol da marca que se desenha quando o pedido termina.
const sol=()=>`<div class="sol">${document.querySelector('#abertura .marca svg').outerHTML}</div>`

// Cada tela tem endereço próprio, por isso o botão voltar do aparelho funciona. Retornar false fecha o painel.
const views={
  religioes(){show('Escolha sua religião',`<div class="worlds">${worldCards(world)}</div>${link('#/inicio','Página principal da loja')}`)},
  peca(id){
    const p=products[id]
    if(!p)return false
    const d=p.peca
    show(p.name,galeria(d)+`<h3>${money(p.price)}</h3><p>${p.category} · Imagem ilustrativa</p>`+tamanhos(p)+porque(p)+fichaPeca(d)+
      `<div class="sticky">${p.stock>p.qty?cta('add',(p.peca.opcoes.length?escolha(p):'Adicionar à sacola')+' · '+money(p.price),p.id):p.stock?link(href(world,'sacola'),'Estoque já na sacola','cta'):'Esgotado'}</div>`)
  },
  entidade(name){
    const t=trad(world), item=findItem(t,name)
    if(!item)return false
    // Sem símbolos nem entidades no guia (regra de cores), a tela mostra uma amostra da religião.
    const c=item[1], prontas=c.Símbolos||c.Entidades?pecasDe(t,name,c):alternar(products.filter(p=>inTrad(p,world))).slice(0,8)
    const rico=visual[world].elementos
    if(rico)return orixa(t,item,prontas)
    show(name,`<span class="dots big">${dots(item[1].Cores)}</span><p class="tag">${t.nome}</p>${fields(item[1])}
      ${t.validado?'':'<p class="note">Conteúdo de pesquisa, em validação pela loja.</p>'}
      ${prontas.length?'<h3>Peças prontas</h3>'+rows(prontas):''}
      ${item[1].Símbolos?`<div class="sticky">${link(href(world,'encomendar',name),'Encomendar peça artesanal','cta')}</div>`:''}`)
  },
  simbolo(nome){
    const t=trad(world)
    if(!t||!visual[world].elementos)return false
    const donos=t.grupos.flatMap(([,itens])=>itens).filter(([,c])=>simbolos(c.Símbolos).includes(nome))
    if(!donos.length)return false
    show(nome,`<div class="altar solto">${icone(nome)}</div><h3>Pertence a</h3><div class="entities">${donos.map(([n,c])=>
      `<a class="entity" href="${href(world,'entidade',n)}">${medalha(n,c)}<strong>${n}</strong></a>`).join('')}</div>
      <h3>Encomendar com ${nome}</h3><p>Escolha para quem é a peça. O símbolo já vai marcado.</p>
      <div class="sugestoes">${donos.map(([n])=>`<a href="${href(world,'encomendar',n,nome)}">${n} ›</a>`).join('')}</div>`)
  },
  encomendar(name,simbolo,tipo){
    const t=trad(world), item=findItem(t,name)
    if(!item||!item[1].Símbolos)return false
    const c=item[1], lista=simbolos(c.Símbolos), tipos=['Pingente','Anel','Brincos','Pulseira','Colar','Chapéu']
    // Quem vem de um símbolo ou de uma peça já encontra a escolha marcada.
    const marcado=lista.includes(simbolo)?simbolo:lista[0], tipoMarcado=tipos.includes(tipo)?tipo:tipos[0]
    const opcoes=(nome,valores,atual)=>`<div>${valores.map(v=>`<label><input type="radio" name="${nome}" value="${v}" ${v===atual?'checked':''}><span>${v}</span></label>`).join('')}</div>`
    const prontas=products.filter(p=>p.refs.includes(world+':'+name))
    show('Encomendar peça',`<div class="bancada"><div class="previa">${medalhaCom(name,c,world,marcado)}</div><div><p class="lugar">${name} · ${t.nome}</p><h3>Joias feitas à mão por um dos sócios</h3><p id="escolhida" role="status"></p></div></div>
      <ol class="passos"><li><b>Você escolhe</b>Peça, acabamento e símbolo.</li><li><b>O artesão confirma</b>Medidas, prazo e valor, antes de produzir.</li><li><b>Ele faz a sua</b>A partir da referência de ${name}.</li></ol>
      <fieldset class="principal"><legend>Símbolo principal</legend><div class="ferramentas">${lista.map(s=>
        `<label><input type="radio" name="symbol" value="${s}" ${s===marcado?'checked':''}>${icone(s)}${s}</label>`).join('')}</div></fieldset>
      <fieldset class="tamanhos"><legend>Peça</legend>${opcoes('piece',tipos,tipoMarcado)}</fieldset>
      <fieldset class="tamanhos" id="finishlabel"><legend>Acabamento</legend>${opcoes('finish',['Semijoia','Joia'],'Semijoia')}</fieldset>
      ${prontas.length?`<h3>Inspire-se nas peças prontas</h3><div class="prontas">${prontas.map(p=>`<a href="${href(world,'peca',p.id)}">${photo(p.id)}<span>${p.name}</span><b>${money(p.price)}</b></a>`).join('')}</div>`:''}
      <p class="note">Demonstração sem cobrança. Nenhum dado pessoal é necessário.</p>
      <div class="sticky">${cta('pedir','Simular pedido de encomenda',name)}</div>`,'encomenda')
    escolhida()
  },
  buscar(){
    show('Buscar na loja','<input id="query" type="search" aria-label="Pesquisar" placeholder="Ex.: colar de Ogum" autocomplete="off" enterkeyhint="search"><p class="sr" id="fala" role="status"></p><div id="results"></div>')
    abertos.clear()
    $('query').oninput=()=>{abertos.clear();resultados()}
    resultados()
  },
  sacola(){
    removida=null
    show('Sua sacola','<div id="itens"></div><p class="sr" id="fala" role="status"></p>','compra')
    desenharSacola()
  },
  finalizar(){
    if(!bag().length)return views.sacola()
    const cartoes=(nome,titulo,itens)=>`<fieldset class="cartoes"><legend>${titulo}</legend><div>${itens.map(([v,rotulo,extra])=>`<label><input type="radio" name="${nome}" value="${v}" ${escolhas[nome]===v?'checked':''}><span>${rotulo}${extra?`<b>${extra}</b>`:''}</span></label>`).join('')}</div></fieldset>`
    // Voltar à sacola não perde a entrega e o pagamento já escolhidos.
    show('Finalizar compra',`<div class="achados">${bag().map(linhaPeca).join('')}</div>${cartoes('delivery','Entrega',entregas)}${cartoes('payment','Pagamento',[['Pix','Pix'],['Cartão de crédito','Cartão de crédito']])}
      <p class="note">Demonstração sem cobrança. Nenhum dado pessoal é necessário.</p>
      <div class="sticky"><p class="parcela"><span>Subtotal · ${contar(bag().reduce((n,i)=>n+i.n,0))}</span><span>${money(total())}</span></p><p class="parcela"><span>Entrega</span><span id="frete"></span></p><p id="total" class="subtotal"><span>Total</span><b></b></p>${cta('pay','Simular pagamento')}</div>`,'compra')
    somar()
  },
  pedido(number){
    const encomenda=requests.find(r=>r.number===number)
    if(!encomenda&&!orders.some(o=>String(o.number)===number))return /^E?\d+$/.test(number)&&
      show('Pedido reiniciado','<p>Esta é uma demonstração: os pedidos ficam só enquanto a página está aberta e recomeçam ao recarregar.</p>'+cta('close','Voltar à loja'))
    const feito=orders.find(o=>String(o.number)===number)
    // A conclusão usa as cores da religião das peças; com mais de uma religião, fica a da página.
    const refs=encomenda?[encomenda.id]:[...new Set(feito.linhas.flatMap(i=>i.p.refs))], mundos=[...new Set(refs.map(r=>r.split(':')[0]))], m=mundos.length===1?mundos[0]:world
    const medalhao=r=>{const [x,n]=r.split(':'),c=findItem(trad(x),n)[1];return `<a href="${href(x,'entidade',n)}">${encomenda?medalhaCom(n,c,x,encomenda.symbol):medalha(n,c,x)}<strong>${n}</strong><small>${trad(x).nome}</small></a>`}
    show((encomenda?'Encomenda #':'Pedido #')+number,`<div class="concluido">${sol()}<h3>${encomenda?'Encomenda enviada ao artesão':'Pedido concluído'}</h3>${trad(m)?`<p class="phrase">${visual[m].frase}</p>`:''}
      <p class="note">${encomenda?'Pedido de orçamento simulado':'Pagamento simulado'}. Nenhum valor foi cobrado.</p></div>
      <div class="achadas" role="group" aria-label="Entidades">${refs.map(medalhao).join('')}</div>`+(encomenda?
      `<dl class="dados"><dt>Peça</dt><dd>${encomenda.piece}</dd>${encomenda.finish?`<dt>Acabamento</dt><dd>${encomenda.finish}</dd>`:''}<dt>Símbolo</dt><dd>${encomenda.symbol}</dd></dl>
      <p>Na loja real, o artesão confirma medidas, prazo e valor antes da produção.</p>`:
      `<div class="achados">${feito.linhas.map(linhaPeca).join('')}</div>
      <div class="row"><div>Total<small>${feito.payment} · ${feito.delivery}</small></div><b>${money(feito.value)}</b></div>`)+
      cta('close','Voltar à loja')+link(href(world,'painel'),'Ver no painel (sócios)'))
    if(trad(m))dialog.dataset.mundo=m
  },
  painel(){
    show('Painel administrativo','<p class="note">Ambiente de demonstração. Recarregue a página para reiniciar pedidos e estoque.</p>'+
      `<h3>Pedidos · ${orders.length}</h3>`+
      (orders.map(o=>`<details open><summary>#${o.number} · ${money(o.value)} · ${o.ready?'Separado':'Pago (simulação)'}</summary>
      ${o.items}<p>${o.payment} · ${o.delivery}</p>${o.ready?'':cta('ready','Marcar como separado',o.number)}</details>`).join('')||'<p>Simule uma compra para ver o primeiro pedido.</p>')+
      `<h3>Encomendas artesanais · ${requests.length}</h3>`+
      (requests.map(r=>`<div class="row">#${r.number} · ${r.piece}${r.finish?' · '+r.finish:''}<b>${r.ref}</b><span>Símbolo: ${r.symbol} · Aguardando orçamento</span></div>`).join('')||'<p>Simule uma encomenda para ver o primeiro pedido.</p>')+
      '<h3>Estoque</h3>'+products.map(p=>`<div class="row">${p.name}<b>${p.stock} un.</b></div>`).join(''))
  }
}

// Voltar devolve a tela como estava: rolagem, busca, foto da galeria, filtro e lista aberta.
const memoria=new Map(), chave=()=>history.state?.k||'primeira'
let atual=chave()
const roladas=['.prontas','.galeria','.achadas']
function guardarTela(){
  memoria.set(atual,{hash:tela,y:scrollY,category,mais,entidade,destaque:dialog.querySelector('.ferramentas [aria-pressed=true]')?.dataset.id,abertos:[...abertos],topo:dialog.scrollTop,busca:$('query')?.value,marcados:[...dialog.querySelectorAll('input:checked')].map(i=>[i.name,i.value]),
    foco:dialog.contains(document.activeElement)&&document.activeElement.getAttribute('href'),lados:roladas.map(s=>dialog.querySelector(s)?.scrollLeft)})
}
function voltarTela(){
  if(lupa.open){
    encerrarLupa()
    if(location.hash===tela&&chave()===atual)return
  }
  guardarTela()
  atual=chave()
  const m=memoria.get(atual)
  route(m?.hash===location.hash?m:null)
}
let tela=location.hash
function route(m){
  const [w,view='',arg='',...resto]=location.hash.slice(2).split('/').map(decodeURIComponent)
  const next=trad(w)?w:'inicio'
  tela=location.hash
  if(next!==world){
    world=next;category=m?.category||'Todos';mais=m?.mais||0;entidade=m?.entidade||''
    page()
    if(m)scrollTo(0,m.y)
  }
  if(!Object.hasOwn(views,view)||views[view](arg,...resto)===false){if(dialog.open)dialog.close()}
  else if(m){
    if(m.busca){$('query').value=m.busca;m.abertos.forEach(a=>abertos.add(a));resultados()}
    for(const [n,v] of m.marcados)dialog.querySelector(`[name="${n}"][value="${v}"]:not(:checked)`)?.click()
    if(m.destaque)destacar(m.destaque)
    if(m.foco)[...dialog.querySelectorAll('a')].find(a=>a.getAttribute('href')===m.foco)?.focus({preventScroll:true})
    roladas.forEach((s,i)=>{const el=dialog.querySelector(s);if(el&&m.lados[i])el.scrollTo({left:m.lados[i],behavior:'instant'})})
    dialog.scrollTo({top:m.topo,behavior:'instant'})
  }
}
// d conta quantas telas foram abertas sobre a página, para fechar todas de uma vez.
function go(hash,replace){
  guardarTela()
  // Painel de outra religião: a página dela entra no histórico antes, para fechar e permanecer nela.
  const parts=hash.split('/')
  if(parts.length>2&&parts[1]!==world&&!replace)history.pushState({d:0,k:Date.now()+'p'},'',parts.slice(0,2).join('/'))
  const d=hash.split('/').length>2?(history.state?.d||0)+(replace?0:1):0
  // Painel aberto por link direto não tem página da loja antes dele: fechar vai para a religião.
  const direto=d>0&&(history.state?.direto||(!history.state&&location.hash.split('/').length>2))
  atual=Date.now()+'-'+memoria.size+Math.random()
  history[replace?'replaceState':'pushState']({d,direto,k:atual},'',hash)
  // Ao trocar de religião, a nova identidade se abre como luz a partir do toque.
  const next=trad(parts[1])?parts[1]:'inicio'
  if(motion&&next!==world&&document.startViewTransition)document.startViewTransition(()=>route())
  else route()
}
function close(){
  if(history.state?.d&&!history.state.direto)history.go(-history.state.d)
  else go(href(world),true)
}
// Movimento: entradas na rolagem, céu de estrelas e abertura. Nada disso roda com redução de movimento.
const root=document.documentElement
const motion=root.classList.contains('motion')
const seen=motion&&new IntersectionObserver(list=>list.forEach(e=>{
  if(!e.isIntersecting)return
  e.target.classList.add('in')
  seen.unobserve(e.target)
}),{rootMargin:'0px 0px -8% 0px'})
// A vitrine filtrada entra de leve, em vez de piscar.
function suavizar(){const g=$('grid');g.classList.remove('troca');void g.offsetWidth;g.classList.add('troca')}
// Com os filtros presos no alto, a lista nova começa logo abaixo deles.
function aoTopo(){
  const falta=$('grid').getBoundingClientRect().top-$('filters').getBoundingClientRect().bottom
  if(falta<0)scrollBy({top:falta-16,behavior:'instant'})
}
// Símbolo tocado na tela da entidade: destaca as peças que o citam e leva o símbolo para a encomenda.
function destacar(s){
  const f=dialog.querySelector('.ficha'), nome=$('title').textContent, titulo=f.querySelector('.titulopecas'), quem=f.querySelector('.quem')
  f.querySelectorAll('[data-act=destacar]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===s))
  let n=0
  f.querySelectorAll('.prontas a').forEach(a=>{const tem=!s||a.dataset.simbolos.split('|').includes(s);a.classList.toggle('fora',!tem);n+=tem})
  if(titulo)titulo.textContent=!s?'Peças prontas':n?`${contar(n)} com ${s}`:`Nenhuma peça pronta com ${s}`
  const c=f.querySelector('.cta')
  c.textContent=s?`Encomendar com ${s}`:'Encomendar peça artesanal'
  c.setAttribute('href',s?href(world,'encomendar',nome,s):href(world,'encomendar',nome))
  quem.hidden=!s
  quem.innerHTML=s?link(href(world,'simbolo',s),`Ver de quem mais é ${s} ›`):''
}
function reveal(){
  if(!motion)return
  document.querySelectorAll('.worlds>.world,#grid>article,#refs .entity,#refs .ferramentas>a').forEach(el=>{
    el.dataset.reveal=''
    el.style.setProperty('--i',[...el.parentNode.children].indexOf(el)%4)
  })
  document.querySelectorAll('[data-reveal]:not(.in)').forEach(el=>seen.observe(el))
}
function sky(canvas){
  const ctx=canvas.getContext('2d')
  let stars=[], visible=false, last=0
  const draw=time=>{
    ctx.clearRect(0,0,canvas.width,canvas.height)
    for(const s of stars){
      ctx.globalAlpha=s.a*(.55+.45*Math.sin(time/1000*s.v+s.f))
      ctx.beginPath();ctx.arc(s.x*canvas.width,s.y*canvas.height,s.r*devicePixelRatio,0,7);ctx.fill()
    }
  }
  const loop=time=>{
    if(!visible)return
    if(time-last>40){last=time;draw(time)}
    requestAnimationFrame(loop)
  }
  new ResizeObserver(()=>{
    canvas.width=canvas.clientWidth*devicePixelRatio
    canvas.height=canvas.clientHeight*devicePixelRatio
    ctx.fillStyle='#ffe9bd'
    const n=Math.min(170,canvas.clientWidth*canvas.clientHeight/5200)
    while(stars.length<n)stars.push({x:Math.random(),y:Math.random(),r:.4+Math.random()**3*1.5,a:.35+Math.random()*.65,v:.6+Math.random()*1.6,f:Math.random()*6})
    stars.length=Math.ceil(n)
    draw(0)
  }).observe(canvas)
  if(motion)new IntersectionObserver(([e])=>{
    const start=e.isIntersecting&&!visible
    visible=e.isIntersecting
    if(start)requestAnimationFrame(loop)
  }).observe(canvas)
}
// A abertura dura 3 s: 2,5 s de cena e 0,5 s clareando sobre a página. Toque, Esc ou Pular encerram.
let timers=[]
function abertura(){
  scrollTo(0,0)
  root.classList.add('abertura')
  root.classList.remove('clareia')
  // A contagem começa no primeiro quadro desenhado, para não encurtar em aparelho lento.
  requestAnimationFrame(()=>{
    if(!abrindo())return
    root.classList.add('toca')
    timers=[setTimeout(clarear,2500)]
  })
  try{sessionStorage.setItem('abertura','1')}catch{}
}
function clarear(){
  timers.forEach(clearTimeout)
  root.classList.add('clareia')
  timers=[setTimeout(()=>root.classList.remove('abertura','toca','clareia'),500)]
}
const abrindo=()=>root.classList.contains('abertura')&&!root.classList.contains('clareia')
const scrollToId=id=>$(id).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})

addEventListener('popstate',voltarTela)
// A miniatura marcada acompanha a foto em tela. O evento scroll não sobe, por isso a captura.
dialog.addEventListener('scroll',e=>{
  if(!e.target.classList?.contains('galeria'))return
  const n=Math.round(e.target.scrollLeft/e.target.clientWidth)
  dialog.querySelectorAll('.miniaturas button').forEach((b,i)=>i===n?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))
},true)
// Passar entre referências com as setas do teclado ou deslizando o dedo.
const trocar=passo=>dialog.classList.contains('imersivo')&&dialog.querySelector(`[data-troca="${passo}"]`).click()
document.addEventListener('keydown',e=>{if(e.target.closest?.('.prontas'))return;if(e.key==='ArrowRight')trocar(1);if(e.key==='ArrowLeft')trocar(-1)})
// Na fileira de peças prontas, deslizar passa as peças e não troca de referência.
let toque=null
dialog.addEventListener('touchstart',e=>{toque=e.target.closest('.prontas')?null:e.changedTouches[0]},{passive:true})
dialog.addEventListener('touchend',e=>{
  if(!toque)return
  const f=e.changedTouches[0], dx=f.clientX-toque.clientX
  if(Math.abs(dx)>70&&Math.abs(f.clientY-toque.clientY)<45)trocar(dx<0?1:-1)
},{passive:true})
// Vitrine: a barra da peça em tela marca o tempo e, ao encher, chama a próxima. Fora da tela ela espera.
montarVitrine()
$('marcas').addEventListener('animationend',()=>verQuadro(quadro+1))
new IntersectionObserver(([e])=>$('marcas').classList.toggle('longe',!e.isIntersecting),{threshold:.3}).observe($('vitrine'))
const topo=$('vitrine').parentNode
// A foto do topo inteira abre a peça em tela; o link com o nome atende o teclado.
topo.addEventListener('click',e=>{
  const v=$('vitrine').getBoundingClientRect()
  if(e.isTrusted&&!e.target.closest('a,button,.herotext')&&e.clientX>=v.left&&e.clientY<=v.bottom)$('destaque').click()
})
let dedo=null
topo.addEventListener('touchstart',e=>{dedo=e.changedTouches[0]},{passive:true})
topo.addEventListener('touchend',e=>{
  const f=e.changedTouches[0], dx=f.clientX-dedo.clientX
  if(Math.abs(dx)>50&&Math.abs(f.clientY-dedo.clientY)<45)verQuadro(quadro+(dx<0?1:-1))
},{passive:true})
dialog.addEventListener('close',()=>{trocouTela=true;count()})
// Outra aba da loja mudou a sacola: esta acompanha, em vez de gravar por cima.
addEventListener('storage',e=>{
  if(e.key!=='imole-sacola')return
  sacola.length=0;removida=null
  recuperar();count();selos()
  if($('itens'))views.sacola()
  else if($('frete'))views.finalizar()
})
dialog.addEventListener('change',e=>{
  // Escolher o tamanho libera o botão de compra da peça.
  if(e.target.name==='symbol')dialog.querySelector('.previa .icone').outerHTML=icone(e.target.value)
  if(['symbol','piece','finish'].includes(e.target.name))escolhida()
  if(Object.hasOwn(escolhas,e.target.name)){escolhas[e.target.name]=e.target.value;somar()}
  if(e.target.name==='tamanho'){
    const b=dialog.querySelector('.sticky [data-act=add]')
    b.textContent='Adicionar à sacola · '+money(products[b.dataset.id].price)
  }
  // Trocar o tamanho na sacola; se ele já estiver lá, as duas linhas viram uma.
  if(e.target.dataset.tam){
    const [id,op]=e.target.dataset.tam.split(':').map(Number), i=sacola.find(i=>i.p.id===id&&i.op===op), novo=Number(e.target.value)
    const igual=sacola.findIndex(x=>x.p===i.p&&x.op===novo)
    removida=null
    if(igual>=0)i.n+=sacola.splice(igual,1)[0].n
    i.op=novo
    guardar();desenharSacola()
    $('fala').textContent=`${nomear(i)}: ${i.n}.`
    dialog.querySelector(`[data-tam="${codigo(i)}"]`).focus()
  }
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open&&$('aviso').querySelector('.pergunta'))limparAviso()})
dialog.addEventListener('cancel',e=>{e.preventDefault();close()})
document.addEventListener('keydown',e=>{if(abrindo()&&['Escape','Enter',' '].includes(e.key)){e.preventDefault();clarear()}})
// Toque duplo: o segundo toque no mesmo ponto não vale para o que acabou de aparecer ali.
let ultimo={}, trocouTela=false
document.addEventListener('keydown',()=>{ultimo={}},true)
document.addEventListener('click',e=>{
  if(!e.isTrusted||e.target.closest('[data-troca]'))return
  if((trocouTela||e.target.closest('#aviso'))&&e.timeStamp-ultimo.t<400&&Math.hypot(e.clientX-ultimo.x,e.clientY-ultimo.y)<24){e.preventDefault();e.stopPropagation();return}
  trocouTela=false
  ultimo={t:e.timeStamp,x:e.clientX,y:e.clientY}
},true)
document.addEventListener('click',e=>{
  root.style.setProperty('--px',(e.clientX||innerWidth/2)+'px')
  root.style.setProperty('--py',(e.clientY||innerHeight/2)+'px')
  const a=e.target.closest('a[href^="#/"]')
  if(a){
    if(e.ctrlKey||e.metaKey||e.shiftKey)return
    e.preventDefault()
    const hash=a.getAttribute('href')
    if(hash===location.hash||(hash==='#/inicio'&&!location.hash))scrollTo(0,0)
    else{sentido=Number(a.dataset.troca||0);go(hash,!!a.dataset.troca)}
    return
  }
  if(e.target.closest('.galeria img'))return abrirLupa(products[location.hash.split('/')[3]].peca)
  const el=e.target.closest('[data-act]')
  if(!el)return
  const {act,id}=el.dataset
  const [peca,op]=(id||'').split(':').map(Number)
  const p=products[peca], item=sacola.find(i=>i.p===p&&i.op===op)
  switch(act){
    case 'mais':{
      const antes=$('grid').children.length
      mais++;grid();document.querySelectorAll('#grid .product')[antes].focus({preventScroll:true});break
    }
    case 'destacar':{
      destacar(el.getAttribute('aria-pressed')==='true'?'':id)
      const primeira=dialog.querySelector('.prontas a:not(.fora)')
      if(primeira)primeira.parentNode.scrollTo({left:primeira.offsetLeft-primeira.parentNode.firstElementChild.offsetLeft,behavior:motion?'smooth':'auto'})
      break
    }
    case 'entidade':
      entidade=id;category='Todos';mais=0;grid();suavizar()
      el.scrollIntoView({block:'nearest',inline:'center',behavior:motion?'smooth':'auto'});break
    case 'sugerir':
      $('query').value=id;$('query').oninput()
      dialog.scrollTo({top:0,behavior:'instant'});$('query').focus({preventScroll:true});break
    case 'maisbusca':{
      abertos.add(id)
      const antes=el.previousElementSibling, k=[...dialog.querySelectorAll('.achados')].indexOf(antes)
      resultados()
      dialog.querySelectorAll('.achados')[k].children[12].focus({preventScroll:true});break
    }
    case 'filter':category=el.textContent;mais=0;grid();suavizar();document.querySelector('#filters [aria-pressed=true]').focus({preventScroll:true});aoTopo();break
    case 'pular':if(abrindo())clarear();break
    case 'abertura':go('#/inicio');abertura();break
    case 'quadro':verQuadro(Number(id));break
    case 'pausa':{
      const parada=$('marcas').classList.toggle('parada')
      el.setAttribute('aria-pressed',parada)
      el.setAttribute('aria-label',parada?'Continuar a troca de peças':'Pausar a troca de peças')
      break
    }
    case 'escolher':scrollToId('escolha');break
    case 'pecas':scrollToId('loja');break
    case 'refs':scrollToId(world==='inicio'?'escolha':'refs');break
    case 'add':{
      const cabe=p.qty<p.stock, marcado=dialog.open&&dialog.querySelector('[name=tamanho]:checked')
      if(cabe&&p.peca.opcoes.length&&!marcado){
        if(!dialog.open){limparAviso();origem=el;perguntar(p);break}
        const f=dialog.querySelector('.tamanhos')
        f.scrollIntoView({block:'center',behavior:motion?'smooth':'auto'})
        f.querySelector('input').focus({preventScroll:true})
        f.classList.remove('chama');void f.offsetWidth;f.classList.add('chama')
        break
      }
      if(cabe)colocar(p,Number(marcado?.value||0),1)
      count();selos()
      if(dialog.open)go(href(world,'sacola'))
      else{origem=el;avisar(p,cabe?`${p.qty} na sacola`:'Quantidade máxima na sacola')}
      break
    }
    case 'tamanho':
      if(p.qty<p.stock)colocar(p,op,1)
      count();selos()
      origem?.focus({preventScroll:true})
      avisar(p,`${tamanho({p,op})} · ${p.qty} na sacola`);break
    case 'fecharaviso':limparAviso();break
    case 'plus':case 'minus':{
      if(act==='plus'?p.qty===p.stock:item.n===1)break
      item.n+=act==='plus'?1:-1
      // O limite é da peça: outra linha dela, em outro tamanho, também muda.
      count();selos();bag().forEach(ajustar)
      $('fala').textContent=`${nomear(item)}: ${item.n}. Subtotal ${money(total())}.`;break
    }
    case 'remover':{
      removida={i:item,n:item.n};item.n=0
      count();selos();desenharSacola()
      $('fala').textContent=nomear(item)+' saiu da sacola.'
      trocouTela=true
      dialog.querySelector('[data-act=desfazer]').focus();break
    }
    case 'desfazer':{
      item.n=Math.min(removida.n,p.stock-p.qty);removida=null
      count();selos();desenharSacola()
      $('fala').textContent=nomear(item)+' voltou para a sacola.'
      trocouTela=true
      dialog.querySelector(`[data-item="${id}"] .remover`)?.focus();break
    }
    // Espera o navegador devolver a rolagem antiga antes de levar às peças.
    case 'vitrine':{
      const volta=history.state?.d&&!history.state.direto
      if(volta)addEventListener('popstate',()=>setTimeout(scrollToId,60,id||'loja'),{once:true})
      close()
      if(!volta)scrollToId(id||'loja')
      break
    }
    case 'pay':{
      if(!bag().length)return
      const number=1001+orders.length
      orders.unshift({number,items:summary(),linhas:bag().map(i=>({...i})),value:total()+Number(escolhas.delivery),payment:escolhas.payment,
        delivery:entregas.find(([v])=>v===escolhas.delivery).slice(1).join(' · '),ready:false})
      for(const i of bag())i.p.stock-=i.n
      sacola.length=0
      Object.assign(escolhas,{delivery:'0',payment:'Pix'})
      count();grid();if(world==='inicio')fileira();go(href(world,'pedido',number),true);break
    }
    case 'pedir':{
      const number='E'+(requests.length+1)
      requests.unshift({number,id:world+':'+id,ref:trad(world).nome+' · '+id,...lerEncomenda()})
      go(href(world,'pedido',number),true);break
    }
    case 'ready':orders.find(o=>o.number===Number(id)).ready=true;views.painel();break
    case 'namao':
      dialog.querySelector('.miniaturas [data-id="2"]').click()
      dialog.scrollTo({top:0,behavior:motion?'smooth':'auto'});break
    case 'foto':{
      const g=dialog.querySelector('.galeria')
      g.scrollTo({left:g.clientWidth*id,behavior:motion?'smooth':'auto'});break
    }
    case 'passarfoto':{
      const g=dialog.querySelector('.galeria'), n=g.children.length
      g.scrollTo({left:g.clientWidth*((Math.round(g.scrollLeft/g.clientWidth)+Number(id)+n)%n),behavior:motion?'smooth':'auto'});break
    }
    case 'ampliar':abrirLupa(products[location.hash.split('/')[3]].peca);break
    case 'lupafechar':fecharLupa();break
    case 'lupazoom':alternarZoom(...meio());break
    case 'lupapassar':passar(Number(id));break
    case 'back':history.back();break
    case 'close':close();break
  }
})
route()
document.querySelector('.nome').innerHTML=[...'Imole Orun'].map((c,i)=>c===' '?' ':`<span aria-hidden="true" style="--i:${i}">${c}</span>`).join('')
document.querySelectorAll('.sky').forEach(sky)
if(root.classList.contains('abertura'))abertura()
