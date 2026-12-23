const scenes=[
 {slug:'sala',name:'Sala de estar',title:'Quem vai sentar aqui?',noun:'móvel',ids:[201,122,120,121,126]},
 {slug:'jantar',name:'Sala de jantar',title:'Cabe mais um à mesa?',noun:'mesa',ids:[114,115,116,202]},
 {slug:'cozinha',name:'Cozinha',title:'Quem prepara o café?',noun:'cozinha',ids:[109,108,110,203]},
 {slug:'quarto',name:'Quarto',title:'Tudo no seu lugar?',noun:'roupeiro',ids:[102,103,104,204]}
]
const arrival=$('#arrival')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const plan=$('#plan')
let room=0,current=0, models=[]
let choices=[]
try{
 const saved=JSON.parse(localStorage.getItem('tesa-casa-v2'))
 const legacy=JSON.parse(localStorage.getItem('tesa-sala-v1'))
 choices=Array.isArray(saved)?saved:[legacy?.id]
}catch{}
function setRoom(index){
 room=index
 const scene=scenes[index]
 $('.stage').dataset.place=scene.slug
 $('.stage').classList.remove('empty')
 $('.peek').setAttribute('aria-pressed','false')
 $('.peek').textContent='Ver vazio'
 $('.baseScene').innerHTML=asset('base-'+scene.slug,'',false,1200)
 $('#living').setAttribute('aria-label',scene.name)
 $('.roomName').textContent=scene.name
 $('.samples').setAttribute('aria-label','Escolher '+scene.noun)
 $('.prev').setAttribute('aria-label','Móvel anterior')
 $('.next').setAttribute('aria-label','Próximo móvel')
 const items=scene.ids.map(id=>products.find(p=>p.id===id))
 $('.samples').innerHTML=items.map((p,i)=>`<button data-sample="${i}" aria-label="Experimentar ${p.name}">${staged(p,true)}</button>`).join('')
 $('#furniture').replaceChildren()
 models=items.map(p=>{
  const a=document.createElement('a')
  a.href='#produto-'+p.id
  a.className='model'
  a.hidden=true
  a.dataset.product=p.id
  a.setAttribute('aria-label','Ver detalhes de '+p.name)
  a.innerHTML=staged(p)
  $('#furniture').append(a)
  return a
 })
 current=Math.max(0,scene.ids.indexOf(homeItems[index]??choices[index]))
 switchItem(current)
}
function switchItem(index,dir=1){
 if($('.stage').classList.contains('empty'))$('.peek').click()
 const previous=current
 const scene=scenes[room]
 current=(index+models.length)%models.length
 const p=products.find(item=>item.id===scene.ids[current])
 models.forEach((el,i)=>{
  clearTimeout(el.hideTimer)
  el.style.setProperty('--dir',dir)
  el.inert=i!==current
  el.hidden=i!==current && i!==previous
  el.classList.toggle('leave',i!==current)
  if(i!==current)el.hideTimer=setTimeout(()=>el.hidden=true,430)
 })
 document.querySelectorAll('[data-sample]').forEach((el,i)=>el.setAttribute('aria-pressed',i===current))
 renderInfo()
 choices[room]=p.id
 try{localStorage.setItem('tesa-casa-v2',JSON.stringify(choices))}catch{}
}
// Os diálogos modais precisam de atalhos próprios para continuar acessíveis.
for(const panel of [plan,dialog]){
 const nav=$('body > .bottom').cloneNode(true)
 nav.querySelector('.count').remove()
 nav.onclick=e=>{
  if(panel===dialog)closeSheet()
  else plan.close()
  if(e.target.closest('[data-plan]'))showPlan()
 }
 panel.append(nav)
 const brand=$('.logo').cloneNode(true)
 brand.classList.add('panelLogo')
 brand.onclick=()=>panel===dialog?closeSheet():plan.close()
 panel.prepend(brand)
}
function floorLayer(id,i){
 if(!id)return ''
 let file=layouts[i].indexOf(id)
 if(id===201)file=[3,'creme','oliva','grafite'][homeFabric]
 if(id===126)file='painel'
 return `<div class="layer area${i}" data-model="${id}">${asset('maquete-'+file,'',false,1200)}</div>`
}
let counterFrame
function animateTotal(previous){
 const target=houseCost()
 const el=$('#houseTotal')
 cancelAnimationFrame(counterFrame)
 if(reduced.matches||previous===undefined||previous===target){el.textContent=money(target);return}
 const start=performance.now()
 function tick(now){
  const t=Math.min(1,Math.max(0,(now-start)/620))
  el.textContent=money(Math.round(target+(previous-target)*(1-t)**3))
  if(t<1)counterFrame=requestAnimationFrame(tick)
 }
 counterFrame=requestAnimationFrame(tick)
}
function showPlan(changed,previous){
 const count=homeItems.filter(Boolean).length
 const done=count===4
 plan.classList.toggle('complete',done)
 $('#finish').hidden=!done
 $('#shareStatus').replaceChildren()
 $('#plan-title').textContent=done?'Agora tem a sua cara.':'Minha Casa Tesa'
 $('#progressText').textContent=count+' de 4 ambientes montados'
 $('#plan progress').value=count
 animateTotal(previous)
 $('.map').innerHTML=asset('maquete-vazia','',false,1200)+homeItems.map(floorLayer).join('')+scenes.map((scene,i)=>
  `<button data-place="${i}" class="${homeItems[i]?'furnished':''}" aria-label="${rooms[i]} · ${byId(homeItems[i])?.name||'Escolher móvel'}"><span>${rooms[i]} <b>${homeItems[i]?'✓':'+'}</b></span></button>`).join('')
 const layer=Number.isInteger(changed)&&$('.area'+changed)
 if(layer&&!reduced.matches){
  const img=layer.querySelector('img')
  layer.classList.add('pending')
  img.decode().catch(()=>{}).then(()=>{
   layer.classList.remove('pending')
   layer.classList.add('arriving')
   if(done&&layer.isConnected)$('.planArt').animate([{transform:'scale(1.045)'},{transform:'scale(1)'}],{duration:940,easing:'ease-out'})
  })
 }
 $('#chosen').innerHTML=homeItems.map((id,i)=>id?`<div class="row"><a href="#produto-${id}">${staged(byId(id),true,homeFabric)}<span>${byId(id).name}${id===201?' · '+fabrics[homeFabric]:''}<br>${priceLabel(byId(id))}</span></a><button data-remove="${i}" aria-label="Retirar ${byId(id).name}">×</button></div>`:'').join('')+
 (count&&count<4?'<a class="back" href="#mensagem">Consultar estes móveis</a>':'')+'<small>Ambientes ilustrativos de IA, sem escala. Objetos de decoração não inclusos.</small>'
 $('#continue').innerHTML=(done?'Solicitar orçamento':'Continuar mobiliando')+icon('right')
 if(!plan.open){plan.showModal();$('#plan .sheet').scrollTop=0;plan.scrollTop=0}
}
$('#editHouse').onclick=()=>{
 $('#plan .sheet').scrollTop=0
 plan.scrollTop=0
 $('.map button').focus({preventScroll:true})
 $('#progressText').textContent='Toque no ambiente que deseja mudar.'
}
$('#shareHouse').onclick=async()=>{
 const status=$('#shareStatus')
 const lines=homeItems.map((id,i)=>rooms[i]+': '+byId(id).name+(id===201?' · '+fabrics[homeFabric]:''))
 const data={title:'Minha Casa Tesa',text:['Minha Casa Tesa',...lines,'Total ilustrativo: '+total(homeItems),'Prévia da Marcos Dev · sem validade comercial'].join('\n')}
 if(location.protocol==='https:')data.url=location.href.split('#')[0]+'#casa='+[...homeItems,homeFabric].join('-')
 if(navigator.share){
  try{await navigator.share(data);return}catch(e){if(e.name==='AbortError')return}
 }
 const value=[data.text,data.url].filter(Boolean).join('\n')
 try{await navigator.clipboard.writeText(value);status.textContent='Resumo copiado.'}
 catch{
  const field=document.createElement('textarea')
  field.readOnly=true
  field.value=value
  field.setAttribute('aria-label','Resumo da casa para copiar')
  status.replaceChildren(field)
  field.select()
 }
}
$('.openPlan').onclick=showPlan
$('[data-plan]').onclick=showPlan
$('#plan .close').onclick=()=>plan.close()
function visit(i){
 setRoom(i)
 plan.close()
 $('#inicio').scrollIntoView()
 if(!reduced.matches)$('.stage').animate([{opacity:.4,transform:'scale(.97)'},{opacity:1,transform:'none'}],{duration:450})
}
plan.onclick=e=>{
 if(e.target===plan||e.target.closest('a')){
  if(e.target.closest('a')?.hash==='#produto-201'){fabric=homeFabric;setRoom(0)}
  plan.close()
  return
 }
 if(e.target.closest('.bottom'))return
 const tile=e.target.closest('[data-place]')
 if(tile)visit(+tile.dataset.place)
 const remove=e.target.closest('[data-remove]')
 if(remove){
  const before=houseCost()
  homeItems[+remove.dataset.remove]=null
  persistHouse()
  renderInfo()
  showPlan(null,before)
 }
 if(e.target.closest('#continue')){
  const next=homeItems.findIndex(id=>!id)
  if(next>=0)visit(next)
  else{plan.close();location.hash='mensagem'}
 }
}
document.addEventListener('click',e=>{
 if(!e.target.closest('.menu summary'))$('.menu').open=false
 const button=e.target.closest('[data-place-id]')
 if(!button)return
 const p=byId(+button.dataset.placeId)
 const before=houseCost()
 homeItems[p.room]=p.id
 if(p.id===201)homeFabric=fabric
 persistHouse()
 if(dialog.open)closeSheet()
 choices[p.room]=p.id
 setRoom(p.room)
 showPlan(p.room,before)
})
function houseCost(){return homeItems.reduce((sum,id)=>sum+(exampleCents[id]||0),0)}
function renderInfo(){
 const p=byId(scenes[room].ids[current])
 const duna=p.id===201
 $('.stage').classList.toggle('duna',duna)
 $('.dots').innerHTML=scenes[room].ids.map((id,i)=>`<button data-item="${i}" aria-label="Ver ${byId(id).name}" aria-pressed="${i===current}"></button>`).join('')
 $('.samples').setAttribute('data-label','Modelos')
 $('.colors').setAttribute('data-label','Cores')
 $('.colors').innerHTML=duna?fabrics.map((name,i)=>`<button data-color="${i}" aria-pressed="${i===fabric}" aria-label="${name}">${sofaPhoto(i,true)}</button>`).join(''):''
 $('.sofaInfo').innerHTML=`<div class="productName"><strong>${p.name}</strong>${heart(p)}</div>
 <div class="summary">${duna?'3 lugares &nbsp; • &nbsp; 2,20 m &nbsp; • &nbsp; '+fabrics[fabric]:Object.values(sheets[p.id][1])[0]}</div>
 <div class="scene-price">${priceLabel(p)}</div><div class="disclaimer">Preço ilustrativo · Cena IA</div>
 ${placeButton(p)}<a href="#produto-${p.id}">Ver fotos e medidas</a>`
 refresh()
}
$('.stage').insertAdjacentHTML('afterbegin','<div class="baseScene"></div>')
$('.peek').onclick=()=>{
 const empty=$('.stage').classList.toggle('empty')
 $('.peek').setAttribute('aria-pressed',empty)
 $('.peek').textContent=empty?'Ver móvel':'Ver vazio'
}
setRoom(0)
function sharedHouse(){
 if(!/^#casa=(\d{3}-){4}[0-3]$/.test(location.hash))return
 const list=location.hash.slice(6).split('-').map(Number)
 const color=list.pop()
 if(!list.every((id,i)=>byId(id)?.room===i))return
 homeItems=list
 homeFabric=fabric=color
 draft=null
 history.replaceState(null,'',location.pathname+location.search)
 setRoom(0)
 showPlan()
}
const received=location.hash.startsWith('#casa=')
sharedHouse()
window.addEventListener('hashchange',sharedHouse)
$('#living').onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.move)switchItem(current+Number(b.dataset.move),Number(b.dataset.move))
 const index=Number(b.dataset.item??b.dataset.sample)
 if(Number.isInteger(index)&&index!==current)switchItem(index,Math.sign(index-current))
 if(b.dataset.color!==undefined){
  if($('.stage').classList.contains('empty'))$('.peek').click()
  fabric=+b.dataset.color
  models[current].innerHTML=sofaPhoto(fabric)
  renderInfo()
  catalog()
  $('.colors [aria-pressed=true]').focus({preventScroll:true})
 }
}
$('#living').onkeydown=e=>{
 if(['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault()
  const dir=e.key==='ArrowLeft'?-1:1
  switchItem(current+dir,dir)
  if(e.target.matches('[data-item],[data-sample]'))$('[data-item][aria-pressed=true]').focus()
 }
}
let origin
$('.stage').ontouchstart=e=>origin=e.touches[0]
$('.stage').ontouchend=e=>{
 const dx=e.changedTouches[0].clientX-origin.clientX
 if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-origin.clientY)){
  const dir=dx<0?1:-1
  switchItem(current+dir,dir)
 }
}
let timer = 0
function enter(){
 if(arrival.classList.contains('opening'))return
 arrival.classList.add('opening')
 timer=setTimeout(()=>{
  arrival.close()
  scrollTo(0,0)
  if(!reduced.matches)$('#furniture').animate([
   {opacity:0,transform:'translateY(3%) scale(.98)'},{opacity:0,offset:.23},{opacity:1,transform:'none'}
  ],{duration:720,easing:'cubic-bezier(.18,.75,.16,1)'})
  $('#living').focus({preventScroll:true})
 },reduced.matches?0:2300)
}
function replay(){
 setRoom(0)
 scrollTo(0,0)
 arrival.classList.remove('opening')
 arrival.showModal()
}
arrival.onclose=()=>clearTimeout(timer)
$('#enter').onclick=enter
$('.door').onclick=enter
$('.again').onclick=replay
if(!received&&!location.hash){
 history.scrollRestoration='manual'
 scrollTo(0,0)
 if(firstEntry())replay()
}
function firstEntry(){
 try{if(sessionStorage.getItem('tesa-entered'))return false;sessionStorage.setItem('tesa-entered','1')}catch{}
 return true
}
$('#skip').onclick=()=>{
 arrival.close()
 location.hash='catalogo'
 $('#catalogo').scrollIntoView()
}
