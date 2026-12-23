const $=q=>document.querySelector(q)
for(const a of document.querySelectorAll('a.cta')){
 const message=a.closest('.invite')?'Oi, Marcos! Quero te contar a história do meu negócio.':'Oi, Marcos! Quero uma prévia gratuita para o meu negócio.'
 if(!a.hasAttribute('href'))a.href='https://wa.me/5551980109047?text='+encodeURIComponent(message)
 a.insertAdjacentHTML('afterbegin','<svg width="23" height="23" aria-hidden="true"><use href="#i-wa"/></svg>')
}
const projects=[
 ['astro-burger','Astro Burger'],
 ['floricultura-lumertz','Floricultura Lumertz'],
 ['ct-imperio-arena','CT Império'],
 ['classe-veiculos','Classe Veículos']
]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const gallery=$('#phones')
let active=0,paused=reduced.matches||navigator.connection?.saveData===true
let visible=false
const cycle=i=>(i+projects.length)%projects.length
const previews=projects.map(([slug,title],index)=>{
 const link=document.createElement('a')
 link.className='phone'
 link.href='https://marcosdevweb.com.br/projetos/'+slug+'/'
 link.target='_blank'
 link.rel='noopener'
 link.draggable=false
 link.setAttribute('aria-label','Abrir '+title+' em nova aba')
 const clip=document.createElement('video')
 clip.muted=true
 clip.defaultMuted=true
 clip.loop=true
 clip.playsInline=true
 clip.preload='none'
 clip.poster='assets/images/marca-que-ganha-vida/'+slug+'-inicio.webp'
 clip.setAttribute('aria-hidden','true')
 clip.disablePictureInPicture=true
 link.append(clip)
 gallery.append(link)
 return {link,clip,index,url:'assets/media/marca-que-ganha-vida/'+slug+'.mp4',timer:null}
})
function playback(){
 const run=visible&&!document.hidden&&!paused
 for(const entry of previews){
  const {link,clip}=entry
  if(!run||link.inert){
   clearTimeout(entry.timer)
   entry.timer=null
   clip.pause()
   continue
  }
  if(!clip.paused||entry.timer!==null)continue
  const delay=clip.src||link.classList.contains('center')?0:link.classList.contains('left')?650:1300
  const start=()=>{
   entry.timer=null
   if(!clip.src)clip.src=entry.url
   clip.play().catch(error=>{
    if(error.name==='NotAllowedError'&&!paused){paused=true;playback()}
   })
  }
  if(delay)entry.timer=setTimeout(start,delay)
  else start()
 }
 $('#pause').textContent=paused?'▷ Reproduzir':'Ⅱ Pausar'
}
function show(i){
 active=cycle(i)
 for(const {index,link} of previews){
  const slot=cycle(index-active)
  link.className='phone '+['center','right','rear','left'][slot]
  link.inert=slot===2
 }
 $('#open').href=previews[active].link.href
 $('#open span').textContent=projects[active][1]
 playback()
}
show(0)
const galleryObserver=new IntersectionObserver(([entry])=>{
 visible=entry.isIntersecting
 playback()
})
galleryObserver.observe(gallery)
document.addEventListener('visibilitychange',playback)
$('#pause').onclick=()=>{paused=!paused;playback()}
reduced.addEventListener('change',()=>{paused=reduced.matches;playback()})
$('#open').previousElementSibling.onclick=()=>show(active-1)
$('#open').nextElementSibling.onclick=()=>show(active+1)
gallery.onkeydown=e=>{
 if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
 e.preventDefault()
 show(active+(e.key==='ArrowLeft'?-1:1))
 previews[active].link.focus({preventScroll:true})
}
let swipe,swiped=false
gallery.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 swiped=false
 swipe={id:e.pointerId,x:e.clientX,y:e.clientY}
}
gallery.onpointermove=e=>{
 if(!swipe||swipe.id!==e.pointerId||swiped)return
 const dx=Math.abs(e.clientX-swipe.x),dy=Math.abs(e.clientY-swipe.y)
 if(dy>dx&&dy>8){swipe=null;return}
 if(dx>10){
  swiped=true
  gallery.setPointerCapture(e.pointerId)
 }
}
gallery.onpointerup=e=>{
 if(!swipe||swipe.id!==e.pointerId)return
 const dx=e.clientX-swipe.x
 if(swiped&&Math.abs(dx)>38)show(active-Math.sign(dx))
 swipe=null
}
gallery.onpointercancel=()=>{swipe=null}
gallery.onclick=e=>{if(swiped&&e.detail)e.preventDefault()}

for(const selector of ['.wheel','.petals']){
 Array.from('♈♉♊♋♌♍♎♏♐♑♒♓').forEach((symbol,i)=>{
  const part=document.createElement('span')
  part.style.setProperty('--angle',i*30+'deg')
  if(selector==='.wheel')part.textContent=symbol+'\uFE0E'
  $(selector).append(part)
 })
}
let turns=0
$('.astro button').onclick=()=>{
 const changed=$('.astro').classList.toggle('changed')
 $('.wheel').style.setProperty('--turn',(++turns*360+(changed?60:0))+'deg')
 $('.astro output').textContent=changed?'Aquário · Aquariano':'Áries · Ariano'
}
$('.garage button').onclick=()=>{
 const open=$('.garage').classList.toggle('changed')
 $('.garage button').textContent=open?'Fechar o portão ↓':'Abrir o portão ↑'
 $('.garage output').textContent=open?'Hatch · Kwid':'Garagem · Portão 01'
}
$('.flowers button').onclick=()=>{
 const open=$('.flowers').classList.toggle('changed')
 $('.flowers button').textContent=open?'Voltar à ocasião ↑':'Descobrir uma sugestão ↓'
 $('.flowers output').textContent=open?'Um buquê de rosas':'Pra dizer “eu te amo”'
}
const goals=document.querySelectorAll('.goals button')
goals.forEach(btn=>btn.onclick=()=>{
 goals.forEach(option=>option.setAttribute('aria-pressed',String(option===btn)))
 $('.gym').classList.add('changed')
 $('.gym b').textContent='Tu quer aulas coletivas?'
 $('.gym output').textContent='Objetivo · '+btn.textContent
})
const track=$('#stories')
const cards=[...track.querySelectorAll('.story')]
const pager=$('.orbit-nav')
let position=0,target=0,frame,gesture,blockClick=false
function place(angle){
 position=angle
 cards.forEach((card,i)=>{
  const a=(i-angle)*2*Math.PI/cards.length
  const side=Math.sin(a),depth=(1-Math.cos(a))/2
  card.style.transform='translate3d(calc(var(--radius) * '+side+'),'+(-depth*11)+'%,'+(-depth*360)+'px) rotateY('+(-side*32)+'deg) rotateZ('+(side*3)+'deg) scale('+(1-depth*.36)+')'
  card.style.opacity=Math.max(0,1-depth*.95)
  card.style.zIndex=String(Math.round(100-90*depth))
 })
}
function rotateTo(next){
 cancelAnimationFrame(frame)
 target=next
 const current=((target%cards.length)+cards.length)%cards.length
 const selected=cards[current]
 if(track.contains(document.activeElement)&&!selected.contains(document.activeElement))pager.querySelector('button').focus({preventScroll:true})
 cards.forEach(card=>{
  card.inert=card!==selected
  card.classList.toggle('front',card===selected)
 })
 $('#story-status').textContent=(current+1)+' de '+cards.length+' · '+selected.querySelector('small').textContent.trim().slice(3).trim()
 $('#criar').style.setProperty('--glow',getComputedStyle(selected).getPropertyValue('--tone'))
 const from=position,t0=performance.now()
 function draw(now){
  const t=reduced.matches?1:Math.min(1,Math.max(0,(now-t0)/670))
  place(from+(next-from)*(1-(1-t)**4))
  if(t<1)frame=requestAnimationFrame(draw)
 }
 if(from===next)place(next)
 else draw(t0)
}
rotateTo(0)
pager.firstElementChild.onclick=()=>rotateTo(target-1)
pager.lastElementChild.onclick=()=>rotateTo(target+1)
$('#orbit').onkeydown=e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault()
  rotateTo(target+(e.key==='ArrowLeft'?-1:1))
 }
}
track.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 blockClick=false
 gesture={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false}
}
track.onpointermove=e=>{
 if(!gesture||e.pointerId!==gesture.id)return
 const x=e.clientX-gesture.x,y=e.clientY-gesture.y
 if(!gesture.drag){
  if(Math.abs(y)>9&&Math.abs(y)>Math.abs(x)){gesture=null;return}
  if(Math.abs(x)<10)return
  gesture.drag=blockClick=true
  track.setPointerCapture(e.pointerId)
  cancelAnimationFrame(frame)
 }
 if(!reduced.matches)place(target-Math.max(-1,Math.min(1,x/track.clientWidth*1.6)))
}
track.onpointerup=e=>{
 if(!gesture||gesture.id!==e.pointerId)return
 const x=e.clientX-gesture.x
 if(gesture.drag)rotateTo(target-(Math.abs(x)>42?Math.sign(x):0))
 else if(!e.target.closest('.front')){
  const box=track.getBoundingClientRect()
  rotateTo(target+(e.clientX<box.left+box.width/2?-1:1))
 }
 gesture=null
}
track.onpointercancel=()=>{if(gesture?.drag)rotateTo(target);gesture=null}
track.addEventListener('click',e=>{
 if(blockClick&&e.detail){e.preventDefault();e.stopPropagation()}
},true)
const reveal=new IntersectionObserver(entries=>{
 if(entries.some(entry=>entry.isIntersecting)){
  track.classList.add('seen')
  reveal.disconnect()
 }
},{threshold:.2})
reveal.observe(track)
const steps=$('#como-funciona')
const bouquet=$('.bouquet')
bouquet.onclick=()=>{
 const sun=bouquet.classList.toggle('sun')
 $('.sentiment').textContent=sun?'Gratidão':'Eu te amo'
 bouquet.classList.add('unfold')
 for(const animation of $('.letter').getAnimations({subtree:true})){
  animation.currentTime=0
  animation.play()
 }
}
function playSteps(){
 bouquet.classList.remove('unfold')
 steps.classList.remove('playing')
 void steps.offsetWidth
 steps.classList.add('playing')
}
$('.again').onclick=playSteps
const playWhenVisible=new IntersectionObserver(entries=>{
 if(entries.some(entry=>entry.isIntersecting)){
  playSteps()
  playWhenVisible.disconnect()
 }
},{threshold:.35})
playWhenVisible.observe(steps)

function dock(){
 const area=$('#criar').getBoundingClientRect()
 $('.dock').classList.toggle('visible',area.top>innerHeight-90&&$('.intro .cta').getBoundingClientRect().bottom<0&&$('footer').getBoundingClientRect().top>innerHeight-80)
}
let scrollFrame=0
function scheduleScroll(){
 if(scrollFrame)return
 scrollFrame=requestAnimationFrame(()=>{
  scrollFrame=0
  dock()
  if(closing.classList.contains('in-view')&&!reduced.matches)spreadPhones()
 })
}
addEventListener('scroll',scheduleScroll,{passive:true})
dock()


// O trecho exibido na demonstração é a função usada pelo contador.
function montarPedido(qtd) {
  const item = qtd === 1
    ? 'hambúrguer'
    : 'hambúrgueres'
  return 'Oi! Quero pedir ' +
    qtd + ' ' + item + ' Ariano.'
}
const demo=$('.code-demo')
const [less,more]=demo.querySelectorAll('.counter button')
const views=demo.querySelectorAll('.switch-view button')
let qty=1
function changeQty(value){
 qty=Math.min(99,Math.max(1,value))
 $('.counter b').textContent=qty
 less.disabled=qty===1
 more.disabled=qty===99
 $('.message-preview output').textContent=montarPedido(qty)
}
less.onclick=()=>changeQty(qty-1)
more.onclick=()=>changeQty(qty+1)
changeQty(1)
const source=$('#demo-source code')
for(const token of montarPedido.toString().split(/('.*?'|function|const|return|montarPedido|qtd)/)){
 const part=document.createElement('span')
 part.className=token.startsWith("'")?'string':token==='montarPedido'?'method':token==='qtd'?'variable':/^(function|const|return)$/.test(token)?'keyword':''
 part.textContent=token
 source.append(part)
}
views.forEach(btn=>btn.onclick=()=>{
 views.forEach(option=>{
  option.setAttribute('aria-pressed',String(option===btn))
  document.getElementById(option.getAttribute('aria-controls')).hidden=option!==btn
 })
})
const aboutObserver=new IntersectionObserver(entries=>{
 if(entries.some(e=>e.isIntersecting)){
  $('#marcos').classList.add('introduced')
  aboutObserver.disconnect()
 }
},{threshold:.28})
aboutObserver.observe($('#marcos'))

const closing=$('#contato')
const endArt=$('.final-art')
for(let i=0;i<28;i++){
 const point=document.createElement('i')
 point.style.left=(i*43%101)+'%'
 point.style.top=(i*67%97)+'%'
 point.style.setProperty('--delay',(i%6)*.1+'s')
 $('.glints').append(point)
}
let lastProgress
function spreadPhones(){
 const rect=closing.getBoundingClientRect()
 const progress=reduced.matches?1:Math.min(1,Math.max(0,(innerHeight-rect.top)/Math.min(rect.height*.75,innerHeight*.72)))
 if(progress===lastProgress)return
 lastProgress=progress
 endArt.style.setProperty('--spread',(28+70*progress)+'%')
 endArt.style.setProperty('--tilt',(5+12*progress)+'deg')
 endArt.style.setProperty('--lift',(14-14*progress)+'%')
 endArt.style.setProperty('--pop',.42+.58*progress)
 $('.final-copy').style.setProperty('--rise',(1-progress)*38+'px')
}
const endObserver=new IntersectionObserver(entries=>{
 const visible=entries[0].isIntersecting
 closing.classList.toggle('in-view',visible)
 if(visible)spreadPhones()
})
endObserver.observe(closing)
reduced.addEventListener('change',spreadPhones)
addEventListener('resize',spreadPhones)
spreadPhones()

// The page stays readable without JS and on direct anchor landings.
const entrances=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(!isIntersecting)continue
  entrances.unobserve(target)
  if(!reduced.matches)target.classList.add('enter-section')
 }
},{rootMargin:'0px 0px -6% 0px'})
document.querySelectorAll('main > section, footer').forEach(el=>entrances.observe(el))
