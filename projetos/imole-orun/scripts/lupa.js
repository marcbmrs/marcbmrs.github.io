// Foto da peça em tela cheia: cresce a partir do lugar, amplia com os dedos, dois toques, clique ou roda do mouse.
// Usa dialog, motion e fotoPeca do main.js. Tem entrada própria no histórico: voltar fecha a foto, e não a peça.
const lupa=$('lupa'), mesa=lupa.querySelector('.mesa'), foto=mesa.querySelector('img')
const MAXIMO=4, AMPLIADO=2.5
let peca=null, numero=0, escala=1, px=0, py=0, aberta=0, fechando=false
const pontos=new Map()
let inicio=null, ultimoToque={t:0}

const limitar=(v,m)=>Math.min(m,Math.max(-m,v))
// Aplica zoom e posição, sem deixar a foto sair da tela.
function posicionar(s,x,y,suave){
  escala=Math.min(MAXIMO,Math.max(1,s))
  px=limitar(x,Math.max(0,(foto.offsetWidth*escala-mesa.clientWidth)/2))
  py=limitar(y,Math.max(0,(foto.offsetHeight*escala-mesa.clientHeight)/2))
  foto.style.transition=suave&&motion?'transform .22s cubic-bezier(.2,0,0,1)':'none'
  foto.style.transform=`translate(${px}px,${py}px) scale(${escala})`
  const ampliada=escala>1.01
  lupa.classList.toggle('ampliada',ampliada)
  $('lupazoom').setAttribute('aria-label',ampliada?'Reduzir foto':'Ampliar foto')
  $('lupazoom').querySelector('.mais').style.display=ampliada?'none':''
}
// Amplia mantendo sob o dedo ou o mouse o ponto escolhido.
function zoomEm(s,cx,cy,suave){
  const m=mesa.getBoundingClientRect(), x=cx-m.left-m.width/2, y=cy-m.top-m.height/2
  s=Math.min(MAXIMO,Math.max(1,s))
  posicionar(s,x-(x-px)*s/escala,y-(y-py)*s/escala,suave)
}
const meio=()=>{const m=mesa.getBoundingClientRect();return [m.left+m.width/2,m.top+m.height/2]}
const alternarZoom=(cx,cy)=>escala>1.01?posicionar(1,0,0,true):zoomEm(AMPLIADO,cx,cy,true)

function mostrarFoto(n,passo=0){
  const total=peca.alt.length
  numero=(n+total)%total
  foto.src=fotoPeca(peca.pasta,numero+1,900)
  foto.alt=peca.alt[numero]
  posicionar(1,0,0)
  $('lupaconta').textContent=`${numero+1} de ${total}`
  if(passo&&motion)foto.animate([{translate:passo*60+'px',opacity:0},{translate:'0',opacity:1}],{duration:220,easing:'cubic-bezier(.2,0,0,1)'})
  // A galeria da peça acompanha, para a pessoa voltar à mesma foto.
  const g=dialog.querySelector('.galeria')
  g?.scrollTo({left:g.clientWidth*numero,behavior:'instant'})
}
const passar=passo=>mostrarFoto(numero+passo,passo)
// Do quadro da galeria até a tela cheia, e o caminho de volta.
function voo(){
  const a=dialog.querySelector('.galeria').getBoundingClientRect(), b=foto.getBoundingClientRect()
  return {transform:`translate(${a.left+a.width/2-b.left-b.width/2}px,${a.top+a.height/2-b.top-b.height/2}px) scale(${a.width/b.width})`,borderRadius:'18px'}
}
function abrirLupa(p){
  if(lupa.open)return
  peca=p
  const g=dialog.querySelector('.galeria')
  lupa.showModal()
  mostrarFoto(Math.round(g.scrollLeft/g.clientWidth))
  aberta=performance.now()
  const direto=history.state?.direto||!history.state
  history.pushState({...history.state,d:(history.state?.d||0)+1,direto,k:'lupa'+Date.now()},'',location.hash)
  if(motion){
    foto.animate([voo(),{transform:'none',borderRadius:'0'}],{duration:260,easing:'cubic-bezier(.2,0,0,1)'})
    lupa.animate([{backgroundColor:'#07070700'},{backgroundColor:'#070707'}],{duration:220})
  }
  $('lupafechar').focus({preventScroll:true})
}
const fecharLupa=()=>{if(!fechando)history.back()}
// Chamado pelo voltar do navegador, que é por onde a foto sempre fecha.
function encerrarLupa(){
  fechando=true
  pontos.clear();inicio=null
  const fim=()=>{lupa.close();fechando=false;dialog.querySelector('.ampliar')?.focus({preventScroll:true})}
  if(!motion||!dialog.querySelector('.galeria'))return fim()
  const de=getComputedStyle(foto).transform
  posicionar(1,0,0)
  lupa.animate([{backgroundColor:'#070707'},{backgroundColor:'#07070700'}],{duration:200,fill:'forwards'}).id='fundo'
  const v=foto.animate([{transform:de},voo()],{duration:200,easing:'cubic-bezier(.3,0,.8,1)',fill:'forwards'})
  v.onfinish=()=>{fim();v.cancel();lupa.getAnimations().forEach(a=>a.cancel())}
}

function comecar(){
  const [a,b]=[...pontos.values()]
  inicio=a&&{a:{...a},px,py,escala,andou:inicio?.andou||false,dois:!!b,
    distancia:b?Math.hypot(a.x-b.x,a.y-b.y):0,mx:b?(a.x+b.x)/2:0,my:b?(a.y+b.y)/2:0}
}
mesa.addEventListener('pointerdown',e=>{
  if(e.button||fechando)return
  mesa.setPointerCapture(e.pointerId)
  if(!pontos.size)inicio=null
  pontos.set(e.pointerId,{x:e.clientX,y:e.clientY})
  comecar()
})
mesa.addEventListener('pointermove',e=>{
  if(!pontos.has(e.pointerId)||!inicio)return
  pontos.set(e.pointerId,{x:e.clientX,y:e.clientY})
  const [a,b]=[...pontos.values()]
  if(b){
    inicio.andou=true
    const m=mesa.getBoundingClientRect(), s=Math.min(MAXIMO,Math.max(1,inicio.escala*Math.hypot(a.x-b.x,a.y-b.y)/inicio.distancia))
    const ox=inicio.mx-m.left-m.width/2, oy=inicio.my-m.top-m.height/2
    posicionar(s,(a.x+b.x)/2-m.left-m.width/2-(ox-inicio.px)*s/inicio.escala,(a.y+b.y)/2-m.top-m.height/2-(oy-inicio.py)*s/inicio.escala)
    return
  }
  const dx=a.x-inicio.a.x, dy=a.y-inicio.a.y
  if(Math.hypot(dx,dy)>8)inicio.andou=true
  if(!inicio.andou)return
  if(escala>1.01)posicionar(escala,inicio.px+dx,inicio.py+dy)
  // Sem zoom, a foto acompanha o dedo: para os lados troca, para baixo fecha.
  else if(!inicio.dois){foto.style.transition='none';foto.style.transform=Math.abs(dx)>Math.abs(dy)?`translate(${dx}px,0)`:`translate(0,${Math.max(0,dy)}px)`}
})
function soltar(e){
  if(!pontos.delete(e.pointerId)||!inicio)return
  if(pontos.size){comecar();inicio.dois=true;return}
  const dx=e.clientX-inicio.a.x, dy=e.clientY-inicio.a.y, {andou,dois}=inicio
  inicio=null
  if(e.type==='pointercancel')return posicionar(escala,px,py,true)
  if(andou){
    if(escala>1.01||dois)return
    if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy))return passar(dx<0?1:-1)
    if(dy>100&&dy>Math.abs(dx))return fecharLupa()
    return posicionar(1,0,0,true)
  }
  // O segundo toque do gesto que abriu a foto não vale como zoom.
  if(performance.now()-aberta<400)return
  if(e.pointerType==='mouse')return alternarZoom(e.clientX,e.clientY)
  const agora=performance.now()
  if(agora-ultimoToque.t<320&&Math.hypot(e.clientX-ultimoToque.x,e.clientY-ultimoToque.y)<40){ultimoToque={t:0};alternarZoom(e.clientX,e.clientY)}
  else ultimoToque={t:agora,x:e.clientX,y:e.clientY}
}
mesa.addEventListener('pointerup',soltar)
mesa.addEventListener('pointercancel',soltar)
mesa.addEventListener('wheel',e=>{e.preventDefault();zoomEm(escala*Math.exp(-e.deltaY*.002),e.clientX,e.clientY)},{passive:false})
lupa.addEventListener('cancel',e=>{e.preventDefault();fecharLupa()})
// Setas trocam de foto; com zoom, andam pela foto. Mais e menos ampliam e reduzem.
lupa.addEventListener('keydown',e=>{
  const [x,y]={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key]||[0,0]
  if(x||y){
    e.preventDefault()
    if(escala>1.01)posicionar(escala,px+x*90,py+y*90,true)
    else if(x)passar(-x)
  }
  if(e.key==='+'||e.key==='=')zoomEm(escala*1.5,...meio(),true)
  if(e.key==='-')zoomEm(escala/1.5,...meio(),true)
})
addEventListener('resize',()=>{if(lupa.open)posicionar(1,0,0)})
