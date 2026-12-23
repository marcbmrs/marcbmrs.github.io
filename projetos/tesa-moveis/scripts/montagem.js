// O que foi confirmado na casa é independente das visualizações e dos favoritos.
const fabrics=['Terracota','Creme','Oliva','Grafite']
const byId=id=>products.find(p=>p.id===id)
let homeItems=[],fabric=0,homeFabric=0
try{
 const data=JSON.parse(localStorage.getItem('tesa-montagem')||'{}')
 homeItems=rooms.map((_,i)=>byId(data.items?.[i])?.room===i?data.items[i]:null)
 if(fabrics.includes(data.color))fabric=homeFabric=fabrics.indexOf(data.color)
}catch{homeItems=rooms.map(()=>null)}
function persistHouse(){
 draft=null
 try{localStorage.setItem('tesa-montagem',JSON.stringify({items:homeItems,color:fabrics[homeFabric]}))}catch{}
}
function asset(file,alt,small=false,width=1024){
 const path='assets/images/'+file+'-'
 const set=ext=>path+'480w.'+ext+' 480w, '+path+width+'w.'+ext+' '+width+'w'
 const size=file.startsWith('cenas-')?(small?'360px':'(max-width:700px) 200vw, 1400px'):small?'140px':'(max-width:700px) 100vw, 760px'
 return `<picture><source type="image/avif" srcset="${set('avif')}" sizes="${size}"><img width="${width}" height="${width}" sizes="${size}" srcset="${set('webp')}" src="${path}${width}w.webp" alt="${alt}"></picture>`
}
function sofaPhoto(i,small){
 return asset('duna-'+fabrics[i].toLowerCase(),'Sofá Duna · '+fabrics[i],small)
}
function placeButton(p){
 const old=homeItems[p.room]
 const same=old===p.id&&(p.id!==201||fabric===homeFabric)
 const action=same?'Ver na minha casa':(old?'Trocar':'＋ Colocar')+[' na minha sala',' na sala de jantar',' na minha cozinha',' no meu quarto'][p.room]
 return `<button class="pill place" data-place-id="${p.id}">${action}</button>`
}
function houseMessage(){
 const lines=homeItems.map((id,i)=>id?rooms[i]+': '+byId(id).name+(id===201?' · '+fabrics[homeFabric]:'')+(byId(id).demo?' (modelo ilustrativo)':''):'').filter(Boolean)
 return 'Oi, Tesa da Protásio! Montei minha casa na vitrine e gostei destas opções:\n\n'+lines.join('\n')+'\n\nVocês podem confirmar as medidas, os valores e a entrega? Para os modelos ilustrativos, gostaria de conhecer opções parecidas.'
}
// O catálogo e os ambientes usam as mesmas cenas. As fichas preservam o acervo.
const plates=['sala','jantar','cozinha','quarto']
const layouts=[[122,120,121,126],[114,115,116,202],[109,108,110,203],[102,103,104,204]]
function staged(p,small=false,color=fabric){
 if(p.id===201)return sofaPhoto(color,small)
 const pos=layouts[p.room].indexOf(p.id)
 return `<span class="staged tile${pos}">${asset('cenas-'+plates[p.room],p.name+' · ambientação ilustrativa',small,1200)}</span>`
}
function measurements(){
 return `<section class="fit">
 <div class="studio"><div class="photoPair">${asset('duna-medidas','Sofá Duna retrátil em terracota')}</div>
 <span class="height">0,90 m</span><span class="depth">0,95 m</span><span class="width">2,20 m</span>
 <div class="modes"><button aria-pressed="true">Fechado</button><button aria-pressed="false">Aberto</button></div></div>
 <h3><svg aria-hidden="true" viewBox="0 0 30 24"><ellipse cx="11" cy="7" rx="10" ry="5"/><ellipse cx="11" cy="7" rx="4" ry="2"/><path d="M1 7v10q0 5 10 5h18V12H11M21 7v5m-6 10v-5m5 5v-3m5 3v-5"/></svg> Cabe na minha sala?</h3>
 <label for="wall">Largura da parede <output for="wall"></output></label>
 <input id="wall" type="range" min="100" max="400" value="250" step="1">
 <div class="ruler" aria-hidden="true"><div class="partition"></div><div class="scaleSofa"><i></i><i></i></div></div>
 <div class="result" role="status"></div><small>Medidas ilustrativas · Só largura${fabric?` · Cor escolhida: ${fabrics[fabric]}`:""}</small>
 ${placeButton(byId(201))}<button class="pill alternatives" hidden>Ver outros sofás</button></section>`
}
function wireFit(){
 const wall=$('#wall')
 const studio=$('.studio')
 const img=studio.querySelector('img')
 const ready=()=>studio.classList.add('ready')
 img.onload=ready
 if(img.complete&&img.naturalWidth)ready()
 const place=$('.fit .place')
 const caption=place.textContent
 wall.oninput=()=>{
  const gap=Number(wall.value)-220
  const meters=(wall.value/100).toFixed(2).replace('.',',')+' m'
  wall.setAttribute('aria-valuetext',meters)
  $('.fit output').textContent=meters
  const span=Math.max(220,+wall.value)
  $('.ruler').style.setProperty('--wall',100*wall.value/span+'%')
  $('.ruler').style.setProperty('--sofa',22000/span+'%')
  $('.ruler').classList.toggle('blocked',gap<0)
  place.hidden=gap<0
  $('.alternatives').hidden=gap>=0
  place.textContent=gap===0?'Verificar folga antes de escolher':caption
  place.disabled=gap===0
  $('.result').classList.toggle('short',gap<0)
  $('.result').textContent=gap===0?'Largura exata, sem folga':(gap>0?'✓ Sobram ':'Faltam ')+Math.abs(gap)+' cm de largura'
 }
 $('.alternatives').onclick=()=>{
  closeSheet()
  filter=0
  catalog()
  location.hash='catalogo'
 }
 wall.oninput()
 $('.modes').onclick=e=>{
  if(!e.target.matches('button'))return
  const open=e.target===e.currentTarget.lastElementChild
  for(const btn of e.currentTarget.children)btn.setAttribute('aria-pressed',btn===e.target)
  $('.studio').classList.toggle('extended',open)
  $('.depth').textContent=open?'1,50 m':'0,95 m'
 }
}
