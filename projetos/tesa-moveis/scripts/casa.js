// Pontos medidos nas três fotos quadradas, em porcentagem da imagem.
const silhouettes={
 122:'1.79 41.27,14.98 40.27,15.98 40.99,15.98 23.50,16.84 23.07,23.86 23.79,27.73 23.79,37.33 22.79,45.64 21.78,47.36 21.35,48.08 21.93,48.65 21.35,58.40 21.50,68.86 20.78,74.88 19.92,75.59 21.50,75.59 25.94,75.74 30.38,76.31 31.67,76.60 35.97,77.17 36.54,77.74 38.41,86.63 38.84,93.36 40.70,93.36 41.27,96.09 42.13,95.23 64.92,90.21 65.78,89.35 67.21,60.98 71.08,60.26 70.65,59.83 71.08,26.58 74.81,23.72 74.38,11.97 75.09,3.08 65.63,2.51 63.20',
 120:'2 41,14 40.1,15.8 40.5,14.9 24.5,16 23,42 22,46.6 22.5,48 21.6,59 21.4,74.8 20.5,76.2 21,78 27,79.5 35,81 35.8,81.7 38,88 38.4,98 41.5,97.3 42.7,96.2 65,90 66.9,89 68,59 71.3,58 70.6,57 71.6,25 74.6,24.4 75.4,23.7 75.5,23 74.8,10 75.5,3.6 65',
 121:'1.7 40,13.4 39.7,13 25.6,14.4 24.9,28 25,46.4 24.1,48 24.9,49 23.9,65 24.1,80 23.5,81 25,81 31,80 36,80.4 37.6,85 37.9,98.3 43.1,97.1 65.1,91 67.3,90.5 68.2,60 71.6,59 71.2,58 71.8,19 74.6,18.5 75.4,17.5 75.3,17 74.7,7 74.9,2.5 62'
}
// Contornos de catálogo das fotos em coordenadas de 480 × 480. Os laços internos deixam o piso aparecer.
const outlines={
 102:'18 59 458 59 460 424 25 431',
 103:'64 16 439 41 431 411 65 460',
 104:'33 30 429 20 428 414 318 414 318 456 46 453',
 108:'64 26 393 17 389 417 245 417 242 443 237 443 235 417 94 416 93 449 86 449 85 416 81 396 59 395 81 391 81 384 71 383 67 150 61 148 61 62 64 62',
 109:'38 17 431 11 433 190 427 191 428 274 438 275 434 409 334 409 333 440 327 440 326 409 148 408 146 439 140 439 139 408 51 407 50 438 45 438 44 407 41 406',
 110:'23 31 130 29 145 36 145 47 458 46 459 398 341 399 340 421 334 424 333 400 234 400 233 425 227 425 226 400 135 400 134 433 128 433 126 400 40 399 40 430 34 430 33 399 28 399',
 114:'5 168 40 149 53 183 59 183 49 134 111 128 119 168 123 168 119 128 179 121 185 109 219 106 231 111 248 106 269 122 259 142 247 148 287 145 333 151 339 114 396 119 395 151 416 150 422 144 471 137 442 253 451 315 445 316 433 257 412 267 410 325 404 326 402 269 391 266 392 344 385 344 380 275 343 294 344 367 337 367 333 293 320 304 320 378 312 379 307 306 275 311 279 350 272 350 265 313 231 322 226 403 218 403 217 322 190 307 190 370 181 370 179 301 163 300 164 347 156 347 155 303 143 306 147 381 139 381 130 307 122 306 122 334 115 334 112 306 71 306 70 344 62 344 60 305 45 304 44 376 37 376 34 300 | 70 203 126 214 127 222 71 227 | 131 216 161 221 160 222 131 224 | 219 209 259 198 257 258 233 259',
 115:'17 41 118 34 125 106 136 105 135 32 230 26 234 93 284 89 292 90 293 64 300 55 362 62 366 54 459 47 464 57 444 235 432 239 450 347 433 348 416 243 371 258 368 298 361 301 382 418 366 420 332 306 305 309 315 376 298 378 279 352 260 358 228 345 228 455 212 458 213 345 171 349 171 408 155 409 155 348 127 350 140 235 134 235 127 296 116 296 122 237 99 244 105 354 94 355 84 243 50 229 39 317 29 316 36 225 25 218 17 130 11 126 19 121 | 165 166 184 161 183 188 165 190 | 206 157 243 151 248 232 240 233 241 214 221 218 218 235 203 238 | 268 148 283 146 271 226 | 163 231 179 228 179 241 163 244',
 116:'8 102 31 113 65 121 87 186 91 185 88 176 92 133 82 128 60 116 60 105 81 100 79 67 172 57 180 87 269 79 343 91 354 59 438 71 435 106 469 120 453 201 473 402 468 403 452 276 419 282 420 356 415 356 411 283 313 297 306 438 301 438 306 298 265 293 255 382 250 382 256 292 228 287 224 373 216 373 210 276 122 258 122 286 65 278 53 408 48 408 66 274 31 248 12 365 7 365 27 244 22 241 34 173 30 165 | 34 175 68 195 66 220 26 237 | 97 134 146 148 137 187 98 175 | 154 151 179 159 151 177 | 93 190 142 199 118 207 94 210 | 166 202 218 187 211 299 207 265 165 252 | 229 170 244 164 249 215 260 204 250 292 230 290 | 254 164 326 149 331 165 278 173 263 186 260 224 254 228 | 333 148 355 143 356 166 337 164 | 362 142 380 138 376 172 395 188 396 205 366 166 | 274 204 334 215 335 229 273 248 | 349 212 387 203 396 226 353 227 | 402 191 425 202 427 242 408 231'
}
function contour(id){
 if(silhouettes[id])return silhouettes[id].split(',').map(point=>point.replace(' ','% ')+'%').join(',')
 const rings=outlines[id].split('|').map(loop=>{
  const nums=loop.trim().split(/ +/).map(Number)
  const points=[]
  for(let i=0;i<nums.length;i+=2)points.push(nums[i]/4.8+'% '+nums[i+1]/4.8+'%')
  return points.concat(points[0])
 })
 const [outer,...holes]=rings
 return 'evenodd,'+outer.concat(...holes.map(h=>h.concat(outer[0]))).join(',')
}
const scenes=[
 {slug:'sala',name:'Sala de estar',title:'Quem vai sentar aqui?',noun:'sofá',ids:[122,120,121,201]},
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
function cutout(p,thumb=false){
 if(p.demo)return `<div class="cutout">${image(p,thumb?'small':'big')}</div>`
 return `<div class="cutout" style="clip-path:polygon(${contour(p.id)})">${image(p,thumb?'small':'big')}</div>`
}
function setRoom(index){
 room=index
 const scene=scenes[index]
 $('.stage').dataset.place=scene.slug
 $('.intro .label').textContent=scene.name
 $('.intro h2').textContent=scene.title
 $('.samples').setAttribute('aria-label','Escolher '+scene.noun)
 $('.prev').setAttribute('aria-label','Móvel anterior')
 $('.next').setAttribute('aria-label','Próximo móvel')
 const items=scene.ids.map(id=>products.find(p=>p.id===id))
 $('.samples').innerHTML=items.map((p,i)=>`<button data-item="${i}" aria-label="Experimentar ${p.name}">${cutout(p,true)}</button>`).join('')
 $('#furniture').replaceChildren()
 models=items.map(p=>{
  const a=document.createElement('a')
  a.href='#produto-'+p.id
  a.className='model'
  a.hidden=true
  a.dataset.product=p.id
  a.setAttribute('aria-label','Ver foto original de '+p.name)
  a.innerHTML=cutout(p)
  $('#furniture').append(a)
  return a
 })
 current=Math.max(0,scene.ids.indexOf(choices[index]))
 switchItem(current)
}
function switchItem(index,dir=1){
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
 document.querySelectorAll('[data-item]').forEach((el,i)=>el.setAttribute('aria-pressed',i===current))
 $('.sofaInfo').innerHTML=`<div><small>0${current+1} / 0${models.length}${p.demo?' · Modelo IA':''}</small><strong>${p.name}</strong><span class="scene-price">${priceLabel(p)} · simulado</span></div>${heart(p)}<a class="pill" href="#produto-${p.id}">Ver ficha ${icon('right')}</a>`
 refresh()
 choices[room]=p.id
 try{localStorage.setItem('tesa-casa-v2',JSON.stringify(choices))}catch{}
}
setRoom(0)
$('.openPlan').onclick=()=>{
 $('.map').innerHTML=scenes.map((scene,i)=>{
  const saved=selection(ids).filter(p=>p.room===i).length
  return `<button data-place="${i}" aria-current="${room===i}" class="${saved?'furnished':''}"><span>${rooms[i]}${saved?' '+icon('heart')+saved:''}</span></button>`
 }).join('')
 plan.showModal()
}
$('#plan .close').onclick=()=>plan.close()
plan.onclick=e=>{
 if(e.target===plan){plan.close();return}
 const tile=e.target.closest('[data-place]')
 if(!tile)return
 const index=Number(tile.dataset.place)
 if(index!==room){
  setRoom(index)
  if(!reduced.matches)$('.stage').animate([{opacity:.4,transform:'scale(.97)'},{opacity:1,transform:'none'}],{duration:450})
 }
 plan.close()
 $('#inicio').scrollIntoView()
}
$('#living').onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.move)switchItem(current+Number(b.dataset.move),Number(b.dataset.move))
 if(b.dataset.item && +b.dataset.item!==current)switchItem(+b.dataset.item,Math.sign(+b.dataset.item-current))
}
$('#living').onkeydown=e=>{
 if(['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault()
  const dir=e.key==='ArrowLeft'?-1:1
  switchItem(current+dir,dir)
  if(e.target.hasAttribute('data-item'))$('[data-item][aria-pressed=true]').focus()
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
  if(!reduced.matches)$('#furniture').animate([
   {opacity:0,transform:'translateX(-75%)'}, {opacity:1,transform:'none'}
  ],{duration:720,easing:'cubic-bezier(.18,.75,.16,1)'})
  $('.samples [aria-pressed=true]').focus({preventScroll:true})
 },reduced.matches?0:2300)
}
function replay(){
 if(room!==0)setRoom(0)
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
