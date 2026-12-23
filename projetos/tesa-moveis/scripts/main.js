const $=s=>document.querySelector(s)
const paths={
 heart:'M12 21 3 12C-3 4 7 0 12 6c5-6 15-2 9 6Z',
 left:'M20 12H4m7-7-7 7 7 7',right:'M4 12h16m-7-7 7 7-7 7',
 home:'M3 10 12 3l9 7v11h-7v-7h-4v7H3Z',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 shop:'M4 12v9h16v-9M2 9l2-6h16l2 6q-2 6-7 1-3 5-6 0-5 5-7-1ZM9 21v-6h6v6',
 chat:'M4 17a10 10 0 1 1 4 4l-6 1zM8 7q-2 6 7 10l2-2-3-2-1 1q-3-1-3-4l1-1-2-3Z',
 expand:'M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6'
}
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon))
const tips=['Confira a largura livre da parede e a passagem até a sala.','Meça o espaço com as cadeiras afastadas da mesa.','Anote a posição da pia, das tomadas e dos eletrodomésticos.','Meça a altura do teto e o espaço entre a cama e o roupeiro.']
let filter=-1,ids=[],draft=null
try{ids=selection(JSON.parse(localStorage.getItem('tesa-v1')||'[]')).map(p=>p.id)}catch{}
const dialog=$('#details')
function image(p,size='small'){
 if(p.id===201)return `<span class="dunaPhoto angle-${p.angle??fabric}">${sofaPhoto(p.angle??fabric,size==='small')}</span>`
 const file='assets/images/'+p.file
 const sizes=size==='small'?'(max-width:700px) 46vw, 320px':size==='hero'?'(max-width:700px) 94vw, 670px':'660px'
 const set=ext=>file+'-480w.'+ext+' 480w, '+file+'-1200w.'+ext+' 1200w'
 const picture=`<picture><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><img width="1200" height="1200" src="${file}-1200w.webp" srcset="${set('webp')}" sizes="${sizes}" alt="${p.name}" ${size==='small'?'loading="lazy"':'fetchpriority="high"'}></picture>`
 if(!p.demo)return picture
 return `<span class="atlas angle-${p.angle||0}">${picture}</span>`
}
function heart(p){
 return `<button class="heart" data-save="${p.id}" aria-pressed="${ids.includes(p.id)}" aria-label="Salvar ${p.name}">${icon('heart')}</button>`
}
function catalog(){
 const group=products.filter(p=>filter===-1||filter===p.room)
 $('#total').textContent=group.length+' produtos'
 $('#filters').innerHTML=['Todos',...rooms].map((name,i)=>`<button data-room="${i-1}" aria-pressed="${filter===i-1}">${name}</button>`).join('')
 $('#grid').innerHTML=group.map(p=>`<article><a href="#produto-${p.id}">${staged(p,true)}<small>${rooms[p.room]}${p.demo?' · Modelo IA':''}</small><strong>${p.name}</strong><span class="card-price">${priceLabel(p)} <span>· simulado</span></span></a>${heart(p)}</article>`).join('')
}
function refresh(){
 document.querySelectorAll('.count').forEach(el=>el.textContent=ids.length||'')
 document.querySelectorAll('[data-save]').forEach(el=>{
  const saved=ids.includes(+el.dataset.save)
  el.setAttribute('aria-pressed',saved)
  if(el.classList.contains('pill'))el.innerHTML=icon('heart')+(saved?'Remover dos favoritos':'Salvar nos favoritos')
 })
}
const heading=t=>`<h2 id="heading">${t}</h2>`
function productSheet(p){
 const [model,specs,...views]=sheets[p.id]
 const rows=Object.entries(specs).map(([term,value])=>`<div><dt>${term}</dt><dd>${value}</dd></div>`).join('')
 const labels=[p.id===201?'Terracota':'Foto principal',...views]
 const pictures=labels.map((label,i)=>({
  ...p,angle:i,name:p.name+' · '+label,
  file:p.demo||i===0||p.id===126?p.file:'movel-'+p.id+'-'+i,
  crop:p.id===126?['','upper','lower'][i]:''
 }))
 return heading(p.name)+(p.id===201?measurements():'')+`<div class="pricing"><strong>${priceLabel(p)} <span>· preço simulado</span></strong><button class="quote" data-quote="${p.id}">Consultar loja</button></div>
 ${p.demo?'<div class="fiction">Modelo ilustrativo · Imagens geradas por IA</div>':''}
 <div class="gallery" aria-label="Galeria do produto">
 <button class="zoom" aria-label="Ampliar foto" aria-pressed="false">${pictures.map((item,i)=>`<span class="frame ${item.crop}" ${i?'hidden':''}>${image(item,'big')}</span>`).join('')}${icon('expand')}</button>
 <div class="thumbnails">${pictures.map((item,i)=>`<button class="thumb ${item.crop}" aria-label="${labels[i]}" aria-pressed="${!i}" data-slide="${i}">${image(item)}</button>`).join('')}<span aria-live="polite" class="caption"></span></div></div>
 ${p.id!==201?placeButton(p):''}<div class="actions"><button class="pill" data-save="${p.id}"></button><a href="#selecao">Ver favoritos</a></div>
 <h3>Especificações</h3><dl class="specs">${model?'<div><dt>Modelo</dt><dd>'+model+'</dd></div>':''}${rows}</dl>
 <p>${tips[p.room]}</p><small>${p.demo?'Produto e medidas fictícios para demonstração.':'Referência da Tesa de dezembro de 2023. Confirme medidas, disponibilidade e itens inclusos com a loja.'} Os valores são exemplos, sem validade comercial.</small>`
}
function galleryControls(){
 const gallery=$('.gallery')
 const thumbs=[...gallery.querySelectorAll('.thumb')]
 const zoom=gallery.querySelector('.zoom')
 let slide=0,startX,startY
 function enlarge(on){
  zoom.classList.toggle('enlarged',on)
  zoom.setAttribute('aria-pressed',on)
  zoom.setAttribute('aria-label',on?'Reduzir foto':'Ampliar foto')
 }
 function select(i){
  slide=(i+thumbs.length)%thumbs.length
  thumbs.forEach((t,j)=>t.setAttribute('aria-pressed',j===slide))
  gallery.querySelectorAll('.frame').forEach((el,j)=>el.hidden=j!==slide)
  gallery.querySelector('.caption').textContent=(slide+1)+' / '+thumbs.length+' · '+thumbs[slide].getAttribute('aria-label')
  enlarge(false)
 }
 select($('#wall')?fabric:0)
 thumbs.forEach((t,i)=>t.onclick=()=>select(i))
 zoom.onclick=()=>enlarge(!zoom.classList.contains('enlarged'))
 gallery.onkeydown=e=>{
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
  e.preventDefault()
  select(slide+(e.key==='ArrowLeft'?-1:1))
  if(e.target!==zoom)thumbs[slide].focus({preventScroll:true})
 }
 zoom.ontouchstart=e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY}
 zoom.ontouchend=e=>{
  const dx=e.changedTouches[0].clientX-startX
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-startY))select(slide+(dx<0?1:-1))
 }
}
function compareTile(item){
 return staged(item)+'<b>'+priceLabel(item)+'</b><br>Preço simulado'+(item.demo?' · Modelo IA':'')
}
function route(){
 const query=products.find(item=>location.hash==='#consulta-'+item.id)
 const key=location.hash.slice(1)
 const p=products.find(item=>key==='produto-'+item.id)
 let html=''
 if(p)html=productSheet(p)
 else if(key==='selecao')html=heading('Meus favoritos')+(ids.length?selection(ids).map(item=>`<div class="row"><a href="#produto-${item.id}">${staged(item,true)}<span>${item.name}${item.demo?' · Modelo IA':''}<br>${priceLabel(item)} · simulado</span></a><button data-save="${item.id}" aria-label="Remover ${item.name}">×</button></div>`).join('')+'<a class="pill" href="#favoritos">Preparar consulta '+icon('chat')+'</a>':'<p>Toque no coração dos móveis que você quer guardar.</p>')+'<a class="back" href="#catalogo">Explorar o catálogo</a>'
 else if(query||key==='mensagem'||key==='favoritos')html=heading('Consulta pelo WhatsApp')+'<p>Prévia sem envio. Revise a mensagem e ajuste o que quiser.</p><textarea aria-label="Mensagem"></textarea><button class="pill" id="copy">Copiar mensagem</button><span role="status" id="feedback"></span>'
 else if(key==='loja')html=heading('Tesa da Protásio')+'<p>Protásio Alves · Porto Alegre, RS</p><p>Segunda a sexta, das 9h às 18h<br>Sábado, das 9h às 17h30<br>Domingo, fechada</p><small>Horários habituais. Consulte a loja em feriados.</small><a class="pill" href="#mensagem">Preparar consulta</a>'
 else {if(dialog.open)dialog.close();return}
 if(key==='selecao' && ids.length>1){
  const choices=selection(ids)
  const side=index=>`<div><select aria-label="Móvel ${index+1}">${choices.map((item,i)=>`<option value="${item.id}" ${i===index?'selected':''}>${item.name}</option>`).join('')}</select><div>${compareTile(choices[index])}</div></div>`
  html+=`<details><summary>Comparar dois móveis</summary><div class="compare">${side(0)}${side(1)}</div><small>Fotos em escalas diferentes. Confira as medidas com a loja.</small></details>`
 }
 $('#content').innerHTML=html
 const selects=[...document.querySelectorAll('select')]
 function compare(){
  selects.forEach((select,i)=>{
   for(const option of select.options)option.disabled=option.value===selects[1-i].value
   select.onchange=()=>{
    select.nextElementSibling.innerHTML=compareTile(products.find(item=>item.id===+select.value))
    compare()
   }
  })
 }
 compare()
 if(p)galleryControls()
 if(p?.id===201)wireFit()
 dialog.classList.toggle('sizing',p?.id===201)
 if(key==='favoritos')$('textarea').value=message(ids)
 if(query)$('textarea').value=message([query.id])
 if(key==='mensagem'){$('textarea').value=draft??(homeItems.some(Boolean)?houseMessage():message(ids));$('textarea').oninput=e=>draft=e.target.value}
 dialog.showModal()
 dialog.querySelector('.sheet').scrollTop=0
 dialog.querySelector('.close').focus({preventScroll:true})
 refresh()
}
function closeSheet(){
 history.replaceState(null,'',location.pathname+location.search)
 dialog.close()
}
dialog.oncancel=e=>{e.preventDefault();closeSheet()}
dialog.onclick=e=>{if(e.target===dialog)closeSheet()}
dialog.querySelector('.close').onclick=closeSheet
let start
$('.handle').onpointerdown=e=>{start=e.clientY;e.target.setPointerCapture(e.pointerId)}
$('.handle').onpointerup=e=>{if(e.clientY-start>50)closeSheet()}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.hasAttribute('data-room')){filter=+b.dataset.room;catalog();$('#filters [aria-pressed=true]').focus({preventScroll:true})}
 if(b.dataset.save){
  const id=+b.dataset.save
  ids=ids.includes(id)?ids.filter(n=>n!==id):[...ids,id]
  draft=null
  try{localStorage.setItem('tesa-v1',JSON.stringify(ids))}catch{}
  refresh()
  if(location.hash==='#selecao')route()
 }
 if(b.dataset.quote)location.hash='consulta-'+b.dataset.quote
 if(b.id==='copy'){
  const field=$('textarea')
  try{await navigator.clipboard.writeText(field.value);$('#feedback').textContent=' Mensagem copiada.'}
  catch{field.select();$('#feedback').textContent=' Texto selecionado para copiar.'}
 }
})
function statusText(){$('#status').textContent=opened(new Date())?'Loja aberta':'Loja fechada'}
statusText()
setInterval(statusText,60000)
window.addEventListener('hashchange',route)
catalog()
refresh()
route()
