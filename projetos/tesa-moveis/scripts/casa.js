// Pontos medidos nas três fotos quadradas, em porcentagem da imagem.
const silhouettes={
 122:'1.79 41.27,14.98 40.27,15.98 40.99,15.98 23.50,16.84 23.07,23.86 23.79,27.73 23.79,37.33 22.79,45.64 21.78,47.36 21.35,48.08 21.93,48.65 21.35,58.40 21.50,68.86 20.78,74.88 19.92,75.59 21.50,75.59 25.94,75.74 30.38,76.31 31.67,76.60 35.97,77.17 36.54,77.74 38.41,86.63 38.84,93.36 40.70,93.36 41.27,96.09 42.13,95.23 64.92,90.21 65.78,89.35 67.21,60.98 71.08,60.26 70.65,59.83 71.08,26.58 74.81,23.72 74.38,11.97 75.09,3.08 65.63,2.51 63.20',
 120:'2 41,14 40.1,15.8 40.5,14.9 24.5,16 23,42 22,46.6 22.5,48 21.6,59 21.4,74.8 20.5,76.2 21,78 27,79.5 35,81 35.8,81.7 38,88 38.4,98 41.5,97.3 42.7,96.2 65,90 66.9,89 68,59 71.3,58 70.6,57 71.6,25 74.6,24.4 75.4,23.7 75.5,23 74.8,10 75.5,3.6 65',
 121:'1.7 40,13.4 39.7,13 25.6,14.4 24.9,28 25,46.4 24.1,48 24.9,49 23.9,65 24.1,80 23.5,81 25,81 31,80 36,80.4 37.6,85 37.9,98.3 43.1,97.1 65.1,91 67.3,90.5 68.2,60 71.6,59 71.2,58 71.8,19 74.6,18.5 75.4,17.5 75.3,17 74.7,7 74.9,2.5 62'
}
const sofas=[122,120,121].map(id=>products.find(p=>p.id===id))
const arrival=$('#arrival')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let current=0
function cutout(p,thumb=false){
 const shape=silhouettes[p.id].split(',').map(point=>point.split(' ').join('% ')+'%').join(',')
 return `<div class="cutout" style="clip-path:polygon(${shape})">${image(p,thumb?'small':'big')}</div>`
}
$('.samples').innerHTML=sofas.map((p,i)=>`<button data-sofa="${i}" aria-label="Experimentar ${p.name}">${cutout(p,true)}</button>`).join('')
const models=sofas.map(p=>{
 const a=document.createElement('a')
 a.href='#produto-'+p.id
 a.className='model'
 a.hidden=true
 a.setAttribute('aria-label','Ver foto original de '+p.name)
 a.innerHTML=cutout(p)
 $('#furniture').append(a)
 return a
})
function switchSofa(index,dir=1){
 const previous=current
 current=(index+sofas.length)%sofas.length
 const p=sofas[current]
 models.forEach((el,i)=>{
  clearTimeout(el.hideTimer)
  el.style.setProperty('--dir',dir)
  el.inert=i!==current
  el.hidden=i!==current && i!==previous
  el.classList.toggle('leave',i!==current)
  if(i!==current)el.hideTimer=setTimeout(()=>el.hidden=true,430)
 })
 document.querySelectorAll('[data-sofa]').forEach((el,i)=>el.setAttribute('aria-pressed',i===current))
 $('.sofaInfo').innerHTML=`<div><small>0${current+1} / 03</small><strong>${p.name}</strong></div>${heart(p)}<a class="pill" href="#produto-${p.id}">Ver sofá ${icon('right')}</a>`
 refresh()
 if(!arrival.open && document.readyState==='complete')remember()
}
function remember(){
 try{localStorage.setItem('tesa-sala-v1',JSON.stringify({id:sofas[current].id,night:$('.stage').classList.contains('night')}))}catch{}
}
function setLighting(night){
 $('.stage').classList.toggle('night',night)
 $('.light').setAttribute('aria-pressed',night)
 $('.light span').textContent=night?'Dia':'Noite'
 $('.light').setAttribute('aria-label',night?'Voltar à luz do dia':'Ver à noite')
}
let savedRoom
try{savedRoom=JSON.parse(localStorage.getItem('tesa-sala-v1'))}catch{}
switchSofa(Math.max(0,sofas.findIndex(p=>p.id===savedRoom?.id)))
setLighting(savedRoom?.night===true)
$('.light').onclick=()=>{
 setLighting(!$('.stage').classList.contains('night'))
 remember()
}
$('#living').onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.move)switchSofa(current+Number(b.dataset.move),Number(b.dataset.move))
 if(b.dataset.sofa && +b.dataset.sofa!==current)switchSofa(+b.dataset.sofa,Math.sign(+b.dataset.sofa-current))
}
$('#living').onkeydown=e=>{
 if(['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault()
  const dir=e.key==='ArrowLeft'?-1:1
  switchSofa(current+dir,dir)
  if(e.target.hasAttribute('data-sofa'))$('[data-sofa][aria-pressed=true]').focus()
 }
}
let origin
$('.stage').ontouchstart=e=>origin=e.touches[0]
$('.stage').ontouchend=e=>{
 const dx=e.changedTouches[0].clientX-origin.clientX
 if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-origin.clientY)){
  const dir=dx<0?1:-1
  switchSofa(current+dir,dir)
 }
}
let timer = 0
function enter(){
 if(arrival.classList.contains('opening'))return
 arrival.classList.add('opening')
 timer=setTimeout(()=>{
  arrival.close()
  if(!reduced.matches)$('#furniture').animate([
   {opacity:0,transform:'translateX(-75%)'}, {opacity:1,transform:'none'}
  ],{duration:720,easing:'cubic-bezier(.18,.75,.16,1)'})
  $('.samples [aria-pressed=true]').focus({preventScroll:true})
 },reduced.matches?0:2300)
}
function replay(){
 scrollTo(0,0)
 arrival.classList.remove('opening')
 arrival.showModal()
}
arrival.onclose=()=>clearTimeout(timer)
$('#enter').onclick=enter
$('.door').onclick=enter
$('.again').onclick=replay
$('#skip').onclick=()=>{
 arrival.close()
 location.hash='catalogo'
 $('#catalogo').scrollIntoView()
}
if(!location.hash)replay()
