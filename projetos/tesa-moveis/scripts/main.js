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
 const file='assets/images/'+p.file
 const sizes=size==='small'?'(max-width:700px) 46vw, 320px':size==='hero'?'(max-width:700px) 94vw, 670px':'660px'
 const set=ext=>file+'-480w.'+ext+' 480w, '+file+'-1200w.'+ext+' 1200w'
 return `<picture><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><img width="1200" height="1200" src="${file}-1200w.webp" srcset="${set('webp')}" sizes="${sizes}" alt="${p.name}" ${size==='small'?'loading="lazy"':'fetchpriority="high"'}></picture>`
}
function heart(p){
 return `<button class="heart" data-save="${p.id}" aria-pressed="${ids.includes(p.id)}" aria-label="Salvar ${p.name}">${icon('heart')}</button>`
}
function catalog(){
 const group=products.filter(p=>filter===-1||filter===p.room)
 $('#total').textContent=group.length+' produtos'
 $('#filters').innerHTML=['Todos',...rooms].map((name,i)=>`<button data-room="${i-1}" aria-pressed="${filter===i-1}">${name}</button>`).join('')
 $('#grid').innerHTML=group.map(p=>`<article><a href="#produto-${p.id}">${image(p)}<small>${rooms[p.room]}</small><strong>${p.name}</strong></a>${heart(p)}</article>`).join('')
}
function refresh(){
 document.querySelectorAll('.count').forEach(el=>el.textContent=ids.length)
 document.querySelectorAll('[data-save]').forEach(el=>{
  const saved=ids.includes(+el.dataset.save)
  el.setAttribute('aria-pressed',saved)
  if(el.classList.contains('pill'))el.innerHTML=icon('heart')+(saved?'Remover da seleção':'Salvar na seleção')
 })
}
const heading=t=>`<h2 id="heading">${t}</h2>`
function route(){
 const key=location.hash.slice(1)
 const p=products.find(item=>key==='produto-'+item.id)
 let html=''
 if(p)html=heading(p.name)+`<button class="zoom" aria-label="Alternar ampliação">${image(p,'big')}${icon('expand')}</button><p>${tips[p.room]}</p><div class="actions"><button class="pill" data-save="${p.id}"></button><a href="#selecao">Ver seleção</a></div><small>Foto de referência · Modelo, medidas e preço sob consulta.</small>`
 else if(key==='selecao')html=heading('Minha seleção')+(ids.length?selection(ids).map(item=>`<div class="row"><a href="#produto-${item.id}">${image(item)}${item.name}</a><button data-save="${item.id}" aria-label="Remover ${item.name}">×</button></div>`).join('')+'<a class="pill" href="#mensagem">Preparar consulta '+icon('chat')+'</a>':'<p>Toque no coração dos móveis que você quer guardar.</p>')+'<a class="back" href="#catalogo">Explorar o catálogo</a>'
 else if(key==='mensagem')html=heading('Consulta pelo WhatsApp')+'<p>Prévia sem envio. Revise a mensagem e ajuste o que quiser.</p><textarea aria-label="Mensagem"></textarea><button class="pill" id="copy">Copiar mensagem</button><span role="status" id="feedback"></span>'
 else if(key==='loja')html=heading('Tesa da Protásio')+'<p>Protásio Alves · Porto Alegre, RS</p><p>Segunda a sexta, das 9h às 18h<br>Sábado, das 9h às 17h30<br>Domingo, fechada</p><small>Horários habituais. Consulte a loja em feriados.</small><a class="pill" href="#mensagem">Preparar consulta</a>'
 else {if(dialog.open)dialog.close();return}
 if(key==='selecao' && ids.length>1){
  const choices=selection(ids)
  const side=index=>`<div><select aria-label="Móvel ${index+1}">${choices.map((item,i)=>`<option value="${item.id}" ${i===index?'selected':''}>${item.name}</option>`).join('')}</select><div>${image(choices[index],'big')}</div></div>`
  html+=`<details><summary>Comparar dois móveis</summary><div class="compare">${side(0)}${side(1)}</div><small>Fotos em escalas diferentes. Confira as medidas com a loja.</small></details>`
 }
 $('#content').innerHTML=html
 const selects=[...document.querySelectorAll('select')]
 function compare(){
  selects.forEach((select,i)=>{
   for(const option of select.options)option.disabled=option.value===selects[1-i].value
   select.onchange=()=>{
    select.nextElementSibling.innerHTML=image(products.find(item=>item.id===+select.value),'big')
    compare()
   }
  })
 }
 compare()
 if(key==='mensagem'){$('textarea').value=draft??message(ids);$('textarea').oninput=e=>draft=e.target.value}
 dialog.showModal()
 dialog.scrollTop=0
 $('.close').focus({preventScroll:true})
 refresh()
}
function closeSheet(){
 history.replaceState(null,'',location.pathname+location.search)
 dialog.close()
}
dialog.oncancel=e=>{e.preventDefault();closeSheet()}
dialog.onclick=e=>{if(e.target===dialog)closeSheet()}
$('.close').onclick=closeSheet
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
 if(b.classList.contains('zoom'))b.classList.toggle('enlarged')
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
