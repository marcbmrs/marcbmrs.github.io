// Cenas decorativas. Todas as escolhas continuam disponíveis como botões de texto.
const hero = $('.hero');
const repeat = (n, fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
// Duas escalas de graduação e a faixa vermelha, sem nós por traço.
const marks = `<g fill="none">
  <path d="M37 196a143 143 0 0 1 286 0" pathLength="40" stroke="white" stroke-width="8" stroke-dasharray=".1 .9" stroke-dashoffset=".05"/>
  <path d="M42 196a138 138 0 0 1 276 0" pathLength="8" stroke="white" stroke-width="18" stroke-dasharray=".075 .925" stroke-dashoffset=".0375"/>
  <path d="M307.5 143.2a138 138 0 0 1 10.5 52.8" pathLength="1" stroke="#ff6447" stroke-width="18" stroke-dasharray=".075 .925" stroke-dashoffset=".0375"/>
</g>`;
const dial = `<svg class="dial" viewBox="0 0 360 220" aria-hidden="true">
  <defs><radialGradient id="glass"><stop stop-color="#373a3c"/><stop offset="1" stop-color="#0d0f12"/></radialGradient></defs>
  <g class="instruments">
  <path d="M17 196a163 163 0 1 1 326 0" fill="url(#glass)" stroke="#929597" stroke-width="3"/>
  <path d="M27 196a153 153 0 0 1 306 0" fill="none" stroke="#ffce18" stroke-width="5" stroke-dasharray="385 100"/>
  <g class="power" fill="none" stroke-width="6">
    ${repeat(8,i=>`<path style="--delay:${i*68}ms" stroke="${i<6?'#ffd12f':'#ff6243'}" transform="rotate(${i*22.5} 180 196)" d="M27 196a153 153 0 0 1 9-52"/>`)}
  </g>
  ${marks}
  ${repeat(9,i=>`<text x="${180-109*Math.cos(i*Math.PI/8)}" y="${203-109*Math.sin(i*Math.PI/8)}" fill="white" text-anchor="middle" font-family="Barlow" font-size="24">${i}</text>`)}
  <text x="180" y="145" text-anchor="middle" fill="#ffc812" font-family="Barlow" font-size="18">WOLFF</text>
  <text x="180" y="161" text-anchor="middle" fill="#fff" font-size="9">RPM × 1000</text>
  <path class="needle" d="M172 197L180 54 188 197Z" fill="#ffb900"/>
  <circle cx="180" cy="196" r="15" fill="#181a20" stroke="#d7d7d7" stroke-width="4"/>
  </g>
  <g class="signature" text-anchor="middle" font-family="Barlow, sans-serif" font-weight="800">
    <path d="M6 185a174 174 0 0 1 348 0Z" fill="#080b10" opacity=".92"/>
    <path d="M27 125a164 164 0 0 1 306 0" fill="none" stroke="#ffcc0a" stroke-width="4" stroke-dasharray="2 8"/>
    <g transform="translate(180 119) skewX(-12)">
      <text y="-24" x="4" fill="white" font-size="23" letter-spacing="6">MECÂNICA</text>
      <text y="45" fill="#ffcc0a" font-size="91" letter-spacing="-2">WOLFF</text>
    </g>
    <path class="beam-left" d="M5 87l67-4 12 8-79-2Z" fill="#ffde5c"/>
    <path class="beam-right" d="M355 87l-67-4-12 8 79-2Z" fill="#ffde5c"/>
    <path d="M56 180h248" stroke="#ffcc0a" stroke-width="3"/>
  </g>
</svg>`;

const car = `<g stroke="#192c31" stroke-width="2.4" stroke-linejoin="round">
  <ellipse cx="0" cy="-1" rx="82" ry="5" fill="#132733" stroke="none" opacity=".5"/>
  <path fill="#eb822d" d="M-59-48h58v-12q0-4-5-4h-48q-5 0-5 4z"/><path d="M-45-64v14m31-14v14M-63-49h70"/>
  <path fill="#ffbd23" d="M-80-13l1-19 9-14h84q6 0 11 5l19 17 25 3q9 2 10 8l-1 7h-158z"/>
  <path fill="#254453" d="M-70-26l7-15h23v15zm36 0v-15h23v15zm30 0v-15h18l22 15z"/>
  <path fill="#fff7dc" stroke="none" d="M-78-23h119l18 4h-137z"/>
  <path d="M-7-23v14m-25-8h7m23 0h7M-80-11h8m144 0h9" fill="none"/>
  <path stroke="#fff5bd" stroke-width="5" d="M71-17h6"/><path stroke="#d63f26" stroke-width="6" d="M-79-21v6"/>
  ${[-49,49].map(x=>`<g transform="translate(${x} -10)"><circle r="13" fill="#17232a"/><circle r="8" fill="#e5dcbe"/><path class="hub" d="M-6 0H6M0 -6V6"/></g>`).join('')}
</g>`;

function trees(offset,count) {
  return repeat(count,i=>`<path transform="translate(${offset+i*34} 252) scale(${.42+((i*7)%11)/16})" d="M-4 0v-24h-33l22-33h-13l19-30h-9L0-132l18 45H9l19 30H15l22 33H4V0Z"/>`);
}

const vista = `<svg viewBox="0 0 720 328" aria-hidden="true" class="vista" preserveAspectRatio="xMidYMax slice">
  <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#78bbc2"/><stop offset=".61" stop-color="#ffdf99"/></linearGradient></defs>
  <rect width="720" height="328" fill="url(#sky)"/>
  <circle class="sun" cx="460" cy="125" r="83" fill="#fff2b9"/>
  <g class="cloud" fill="#fff9e9"><path d="M54 80q9-18 31-12c9-36 63-33 67-5q27-9 40 17zM518 95q8-20 29-16 20-35 56 3 22-7 36 13z"/></g>
  <g fill="#b68260"><path d="M0 216l167-101 89 42 77-75 106 93 69-41 98 46 114-61v145H0Z"/>
  <path fill="#fff0be" d="M290 124l43-42 51 45-38-13-7 10-16-17z"/></g>
  <path d="M0 146q100-56 290 40T720 166V264H0Z" fill="#567a69"/>
  <path d="M0 186Q135 126 315 220Q487 131 720 177V256H0Z" fill="#2e5f54"/>
  <g class="forest" fill="#123e39">${trees(-26,7)}${trees(556,10)}</g>
  <path fill="#cba563" d="M0 239Q134 218 365 238T720 226v102H0Z"/>
  <path fill="#23404a" d="M0 253h720v46H0Z"/>
  <path stroke="#ffdda5" stroke-width="4" stroke-dasharray="66 42" d="M0 284h1120" class="dashes"/>
  <g transform="translate(397 269) scale(1.37)"><g class="wagon">${car}</g></g>
  <g fill="#123e39"><path d="M0 297Q60 264 161 308T430 323Q580 317 720 286V328H0Z"/></g>
</svg>`;

if(mode==='sintomas'){
  hero.insertAdjacentHTML('beforeend',dial);
  const symbols = [
    'M3 13h3l5-5v16l-5-5H3zM16 12q4 4 0 8m5-12q8 8 0 16',
    'M10 5h9m-4 0v4M5 10h16l3 5 5-2v12l-5-2-3 3H11l-4-5H5zM2 13v8',
    'M2 17h6l4-13 5 24 4-16 3 5h6',
    'M5 6l-3 5 3 5-3 5 3 5M27 6l3 5-3 5 3 5-3 5M16 7a9 9 0 1 0 .01 0'
  ];
  document.querySelectorAll('.choices b').forEach((b,i)=>b.innerHTML=`<svg viewBox="0 0 32 32" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="${symbols[i]}"/></svg>`);
}
if(mode==='revisao') hero.insertAdjacentHTML('beforeend',vista);
if(mode==='mapa'){
  const figure=$('figure');
  figure.insertAdjacentHTML('beforeend','<span class="beam"></span><span class="focus-ring"></span>');
  const pins=[...figure.querySelectorAll('button')];
  const mark = value=>{
    const pin=pins.find(p=>p.dataset.pick===value);
    figure.classList.toggle('active',Boolean(pin));
    pins.forEach(p=>p.classList.toggle('selected',p===pin));
    if(pin){
      figure.style.setProperty('--x',pin.style.left);
      figure.style.setProperty('--y',pin.style.top);
    }
  };
  hero.querySelectorAll('[data-pick]').forEach(b=>{
    b.onpointerenter=b.onfocus=()=>mark(b.dataset.pick);
    b.onpointerleave=b.onblur=()=>{if(!dialog.open) mark('')};
  });
  dialog.addEventListener('close',()=>mark(''));
}
const landscape={
  'Viagem longa':'<path d="M0 58L74 6l57 38 36-22 55 30 52-43 91 49Z"/>',
  'Litoral':'<circle cx="278" cy="26" r="22" fill="#f5bc58"/><path d="M0 36q22-12 45 0t45 0 45 0 45 0 45 0 45 0 45 0 45 0v25H0Z" fill="#4aa9b6"/>',
  'Estrada de terra':'<g transform="translate(0 -193)">'+trees(15,11)+'</g><path d="M0 54h360v6H0Z" fill="#a75a30"/>',
  'Uso diário':repeat(18,i=>'<rect x="'+(20*i)+'" y="'+(10+i*17%38)+'" width="18" height="54"/>')
};
function drawProgress(){
  if(sheet.querySelector('.journey'))return;
  if(!dialog.open || sheet.querySelector('.trip,.meter'))return;
  const isForm=!!$('form');
  const isResult=!!$('#copy');
  const stage=isResult?3:isForm?2:1;
  if(!isResult&&!isForm&&!$('.option[data-pick]'))return;
  const route=mode==='revisao' && !service && isForm;
  $('#titulo').insertAdjacentHTML('afterend',route?
    `<div class="trip"><svg aria-hidden="true" class="land" viewBox="0 0 360 60" preserveAspectRatio="none" fill="#94b2a2">${landscape[choice]||landscape['Viagem longa']}</svg><span aria-hidden="true"><svg viewBox="-90 -70 180 78">${car}</svg></span><output></output></div>`:
    `<div class="meter" role="progressbar" aria-valuenow="${stage}" aria-valuemax="3" aria-label="Etapa ${stage} de 3"><div style="width:${stage/3*100}%"></div></div>`);
  if(mode==='mapa' && isForm && !service){
    const pin=[...document.querySelectorAll('figure button')].find(p=>p.dataset.pick===choice);
    if(pin)$('#titulo').insertAdjacentHTML('beforebegin',`<div class="part" aria-hidden="true"><span style="left:${pin.style.left};top:${pin.style.top}"></span></div>`);
  }
  if(route){
    const update = ()=>{
      const n=document.querySelectorAll('input:checked').length;
      $('.trip span').style.left=(n/items.length*100)+'%';
      $('.trip output').textContent=n+' de '+items.length+' itens selecionados';
    };
    $('form').addEventListener('change',update);
    update();
  }
}

function replay(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  document.querySelector('.road')?.dispatchEvent(new Event('replay-road'));
  hero.getAnimations({subtree:true}).forEach(a=>{
    if(a instanceof CSSAnimation){a.currentTime=0;a.play()}
  });
}
document.querySelector('.replay').onclick=replay;
window.addEventListener('message',e=>{
  if(window.parent!==window && e.source===window.parent && e.data==='wolff-replay')replay();
});

