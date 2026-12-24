const $ = s => document.querySelector(s);
const money = cents => (cents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const groups = [
  [['À la minuta de coxão mole',2290,'ala-minuta'],['Strogonoff de frango',2090,'strogonoff-frango'],['Strogonoff de coxão mole',2290,'strogonoff-carne'],
   ['À la minuta de frango',2090,'minuta-frango'],['Carré suíno acebolado',2090,'carre']],
  [['Fruki Guaraná · 350 ml',500,'fruki'],['Coca-Cola · 350 ml',600,'coca'],['Sprite · 350 ml',600,'sprite'],
   ['Água tônica Sarandi · 350 ml',450,'sarandi'],['Italakinho · 200 ml',350,'italakinho'],['Água sem gás · 500 ml',300,'garrafa-sem-gas'],['Água com gás · 500 ml',300,'garrafa-com-gas']],
  [['Mini pudim de leite · 80 ml',500,'pudim'],['Mini brigadeiro · 30 ml',300,'mini-brigadeiro'],['Mini beijinho · 30 ml',300,'mini-beijinho'],
   ['Brigadeiro de colher · 145 ml',600,'brigadeiro'],['Beijinho de colher · 145 ml',600,'beijinho']]
];
const products = groups.flat();
const qty = products.map(()=>0);
const tabs = [...document.querySelectorAll('nav button')];
const modal = $('dialog');
let category = 0;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
reduced.addEventListener('change',()=>{
  if(reduced.matches) document.getAnimations().filter(a=>a.id==='feedback').forEach(a=>a.cancel());
});
const root = document.documentElement;
document.addEventListener('keydown',()=>root.classList.add('keyboard'));
document.addEventListener('pointerdown',()=>root.classList.remove('keyboard'));
function motion(node,frames,duration,delay=0){
  if(reduced.matches || root.classList.contains('keyboard')) return;
  node.getAnimations().filter(a=>a.id==='feedback').forEach(a=>a.cancel());
  node.animate(frames,{id:'feedback',duration,delay,fill:'backwards',easing:'cubic-bezier(.2,.8,.25,1)'});
}
function controls(i) {
  const name = products[i][0];
  return '<div class="controls">'+(qty[i] ? '<button data-minus="'+i+'" aria-label="Remover '+name+'">−</button><b>'+qty[i]+'</b>' : '')+
    '<button data-plus="'+i+'" aria-label="Adicionar '+name+'">+</button></div>';
}
function render(changed){
  if(changed!==undefined){
    const current=$('#list [data-plus="'+changed+'"]');
    if(current) current.closest('.controls').outerHTML=controls(changed);
  }else{
  $('#list').classList.toggle('drinks',category===1);
  $('#intro').textContent = ['750 ml • Arroz, feijão à parte e salada fresca','Pra acompanhar a marmita','Doces artesanais da Ruiva'][category];
  $('#list').innerHTML = groups[category].map(item=>{
    const [name,price,photo] = item;
    const profile = ['ala-minuta','strogonoff-frango','strogonoff-carne'].includes(photo);
    const generated = category===1 ? photo.startsWith('garrafa-') : !profile;
    const src = 'assets/images/'+photo+(profile?'-640w':'-480w');
    const image = !photo ? '' : '<picture class="photo"><source type="image/avif" srcset="'+src+'.avif"><img alt="" width="480" height="480" src="'+src+'.webp">'+(generated?'<span class="ai">IA</span>':'')+'</picture>';
    return '<article>'+image+'<div class="info"><h3>'+name+'</h3><div class="row"><strong>'+money(price)+'</strong>'+controls(products.indexOf(item))+'</div></div></article>';
  }).join('');
  }
  const chosen = products.map((_,i)=>i).filter(i=>qty[i]);
  const sum = money(chosen.reduce((s,i)=>s+products[i][1]*qty[i],0));
  $('#count').textContent = qty.reduce((a,b)=>a+b,0);
  $('#sum').textContent = sum;
  $('#items').innerHTML = chosen.map(i=>'<div class="row"><div>'+products[i][0]+'<br><b>'+money(products[i][1]*qty[i])+'</b></div>'+controls(i)+'</div>').join('') || 'Escolhe uma opção no cardápio pra começar.';
  $('#total').textContent = 'Subtotal dos itens · '+sum;
  $('#checkout').hidden = !chosen.length;
  const link = $('#whatsapp');
  if(!chosen.length){
    link.removeAttribute('href');
    return;
  }
  const message = ['*Pedido de teste — não preparar*','Oi, Ruiva! Quero pedir:',
    ...chosen.map(i=>qty[i]+' × '+products[i][0]+' — '+money(qty[i]*products[i][1])),
    'Subtotal: '+sum,'Pode confirmar a disponibilidade e o valor da entrega?'].join('\n');
  link.href = 'https://wa.me/5551991584285?text='+encodeURIComponent(message);
}
function select(i){
  const switching=category!==i;
  category=i;
  tabs.forEach((t,j)=>t.setAttribute('aria-pressed',i===j));
  render();
  if(switching) document.querySelectorAll('article').forEach((card,index)=>{
    motion(card,[{opacity:.35,transform:'translateY(9px)'},{opacity:1,transform:'none'}],190,Math.min(index,4)*22);
  });
  tabs[i].focus({preventScroll:true});
  $('nav').scrollIntoView();
}
tabs.forEach((t,i)=>t.onclick=()=>select(i));
document.addEventListener('click',e=>{
  const {plus,minus}=e.target.dataset;
  const i=plus??minus;
  if(i===undefined) return;
  const host=modal.open?'#items':'#list';
  qty[i]+=plus===undefined?-1:1;
  render(i);
  motion($(modal.open?'#title svg':'#cart svg'),[
    {transform:'none'},{transform:'translateY(-5px) rotate(-12deg)'},
    {transform:'rotate(7deg)'},{transform:'none'}
  ],340);
  motion($(modal.open?'#total':'#count'),[{transform:'scale(1.1)'},{transform:'none'}],210);
  const next=$(host+' [data-'+(minus!==undefined && qty[i]?'minus':'plus')+'="'+i+'"]');
  (next||$('#more')).focus({preventScroll:true});
  $('[role=status]').textContent=products[i][0]+', quantidade '+qty[i]+', subtotal '+$('#sum').textContent;
});
$('#cart').onclick=()=>{
  modal.showModal();
  history.pushState({cart:true},'','#pedido');
};
modal.onclose=()=>{
  if(history.state?.cart) history.back();
};
window.onpopstate=()=>{
  if(!history.state?.cart && modal.open) modal.close();
  else if(history.state?.cart && !modal.open) modal.showModal();
};
$('#close').onclick=$('#more').onclick=()=>modal.close();
modal.onclick=e=>{
  const r=modal.getBoundingClientRect();
  if(e.target===modal && (e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)) modal.close();
};
$('.handle').onpointerdown=e=>{
  const start=e.clientY;
  e.target.setPointerCapture(e.pointerId);
  e.target.onpointerup=end=>{if(end.clientY-start>45) modal.close()};
};
document.querySelectorAll('#extras button').forEach((b,i)=>b.onclick=()=>{
  window.addEventListener('popstate',()=>select(i+1),{once:true});
  modal.close();
});
render();





