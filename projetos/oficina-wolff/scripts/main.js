const $ = selector => document.querySelector(selector);
const mode = document.body.className;
const options = {
  sintomas: ['Barulho diferente','Luz no painel','Carro falhando','Vibração'],
  mapa: ['Traseira','Painel','Motor','Rodas'],
  revisao: ['Viagem longa','Litoral','Estrada de terra','Uso diário']
};
const dialog = $('dialog');
const sheet = $('#sheet');
const items = ['Óleo e filtros','Freios','Pneus','Arrefecimento','Luzes'];
let choice, service, vehicle='', notes='', checked=[];
dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  sheet.replaceChildren();
  vehicle=notes='';
  checked=[];
});

function hours(){
  const parts = new Intl.DateTimeFormat('en-US',{timeZone:'America/Sao_Paulo',weekday:'short',hourCycle:'h23',hour:'2-digit',minute:'2-digit'}).formatToParts();
  const {weekday,hour,minute} = Object.fromEntries(parts.map(x=>[x.type,x.value]));
  const weekdayOpen = !['Sat','Sun'].includes(weekday);
  const now = 60*Number(hour)+Number(minute);
  const open = weekdayOpen && now>=510 && now<1080;
  $('.hours').textContent = open ? 'Aberta até 18h' : weekdayOpen ? 'Fora do horário' : 'Consultar horários';
  $('.hours').classList.toggle('open',open);
}
hours();
setInterval(hours,60000);
$('.choices').innerHTML = options[mode].map((x,i)=>`<button data-pick="${x}"><b>${mode==='mapa'?i+1:'0'+(i+1)}</b>${x}</button>`).join('');

function show(title, body){
  sheet.innerHTML = `<small>Wolff • Viamão</small><h2 id="titulo" tabindex="-1">${title}</h2>${body}`;
  if(!dialog.open) dialog.showModal();
  drawProgress();
  dialog.scrollTop=0;
  sheet.scrollTop=0;
  $('#titulo').focus({preventScroll:true});
}

function start(pick='', direct=false){
  choice=pick;
  service=direct;
  if (!dialog.open) {
    vehicle=notes='';
    checked=[];
  } else if ($('form')) {
    vehicle=$('form input').value;
    notes=$('textarea').value;
    checked=Array.from(document.querySelectorAll('input:checked'),c=>c.value);
  }
  if(choice) return details();
  const title = {mapa:'Qual região do carro?',sintomas:'Qual foi o sinal?',revisao:'Qual é o teu trajeto?'}[mode];
  show(title,[...options[mode],mode==='mapa'?'Não sei identificar':'Outra situação'].map(x=>`<button class="option" data-pick="${x}">${x}<i>→</i></button>`).join(''));
}

const prompts={
  'Traseira':'O que acontece atrás? Por exemplo, um ruído ao passar por lombadas.',
  'Motor':'Explica quando tu percebes a mudança, como ao ligar ou acelerar.',
  'Rodas':'Conta se o sinal aparece ao virar, frear ou em linha reta.',
  'Painel':'Se apareceu uma luz, descreve o símbolo e a cor.',
  'Luz no painel':'Qual símbolo apareceu e de que cor?',
  'Barulho diferente':'De onde vem o som e em que momento aparece?',
  'Carro falhando':'Quando acontece? Ao ligar, acelerar ou parar?',
  'Vibração':'Onde tu sentes a vibração? No volante, no banco ou no pedal?'
};
function details(){
  const review = mode==='revisao' && !service;
  show(choice,`<form>
    ${prompts[choice]?'<p class="dialog-tip">'+prompts[choice]+'</p>':''}
    <label>Modelo e ano do carro<input required pattern=".*\\S.*" maxlength="70" placeholder="Ex. Onix 2019" autocomplete="off"></label>
    ${review?'<fieldset><legend>O que quer conferir?</legend>'+items.map(x=>`<label><input type="checkbox" value="${x}"> ${x}</label>`).join('')+'</fieldset>':''}
    <label>${review?'Quilometragem ou data da viagem':service?'O que precisa verificar?':'Detalhes do relato'} (opcional)<textarea rows="2" maxlength="350" placeholder="${review?'Ex. 60 mil km':'Escreve com tuas palavras'}"></textarea></label>
    <button class="cta">Ver mensagem →</button>
    <button type="button" data-start>Trocar motivo</button>
    </form>`);
  $('form input').value=vehicle;
  $('textarea').value=notes;
  document.querySelectorAll('[type=checkbox]').forEach(c=>c.checked=checked.includes(c.value));
  $('form').onsubmit=e=>{
    e.preventDefault();
    vehicle=$('form input').value.trim();
    notes=$('textarea').value.trim();
    checked=Array.from(document.querySelectorAll('input:checked'),c=>c.value);
    const intro=service?'Queria conversar sobre '+choice+'.':review?'Quero agendar uma revisão. Trajeto: '+choice+'.':mode==='mapa'?'Parte do carro: '+choice+'.':'Percebi o seguinte: '+choice+'.';
    const msg=['Oi, pessoal da Wolff! Meu carro é um '+vehicle+'.',intro,checked.length?'Quero conferir: '+checked.join(', ')+'.':'',notes,'Quando posso levar o carro para avaliação?'].filter(Boolean).join('\n');
    show('Prévia do WhatsApp','<textarea aria-label="Mensagem editável" rows="8"></textarea><button class="cta" id="copy">Copiar mensagem</button><button id="edit">Editar dados</button><p role="status">Simulação. Nada foi enviado.</p>');
    $('textarea').value=msg;
    if(mode==='sintomas')attachWhatsApp($('textarea'),$('#copy').parentElement,$('#copy'));
    $('#edit').onclick=details;
    $('#copy').onclick=async()=>{
      try{
        await navigator.clipboard.writeText($('textarea').value);
        $('[role=status]').textContent='Mensagem copiada. Nada foi enviado.';
      }catch{
        $('textarea').select();
        $('[role=status]').textContent='Texto selecionado. Usa a opção Copiar do aparelho.';
      }
    };
  };
}

// O destino é fornecido apenas na montagem privada da prévia.
function contactUrl(){
  const number=document.body.dataset.contact;
  return /^55\d{10,11}$/.test(number||'') ? 'https://wa.me/'+number : null;
}

// Somente o contato previamente aprovado pode ativar a conversa na prévia.
async function setupPreviewContact(){
  const contact = new URLSearchParams(location.hash.slice(1)).get('w');
  if(!/^55[0-9]{10,11}$/.test(contact || '') || !globalThis.crypto?.subtle)return;
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(contact));
  const id=Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
  if(id!=='bccc9c24a97904637e32f03526db1dbccd78f7f3d0700c2de5f67fa2ac0aa17b')return;
  document.body.dataset.contact=contact;
  document.querySelectorAll('a[href="#inicio"]').forEach(a=>a.addEventListener('click',event=>{
    event.preventDefault();
    window.scrollTo(0,0);
  }));
  const shortcut=$('[data-direct-contact]');
  if(shortcut && contactUrl()){
    const direct=document.createElement('a');
    direct.href=contactUrl();
    direct.className='cta';
    direct.textContent='WhatsApp ↗';
    direct.setAttribute('aria-label','WhatsApp da Wolff');
    direct.referrerPolicy='no-referrer';
    shortcut.replaceWith(direct);
  }
  
}
setupPreviewContact();

function attachWhatsApp(field,container,before=null){
  const url=contactUrl();
  if(!url)return;
  const link=document.createElement('a');
  link.id='whatsapp';
  link.className='cta';
  link.textContent='Abrir WhatsApp da Wolff ↗';
  link.target='_blank';
  link.rel='noopener noreferrer';
  function sync(){
    const text=field.value.trim();
    if(text)link.href=url+'?text='+encodeURIComponent(text);
    else link.removeAttribute('href');
    link.setAttribute('aria-disabled',String(!text));
  }
  field.addEventListener('input',sync);
  sync();
  container.insertBefore(link,before);
}

document.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn)return;
  const d=btn.dataset;
  if('info' in d)show('Mecânica Wolff','<p>Rua 14 de Setembro, 68<br>Viamão, RS</p><p>Segunda a sexta, das 8h30 às 18h. Confirma o horário antes da visita.</p><a class="option" href="https://www.google.com/maps/search/?api=1&query=Rua+14+de+Setembro+68+Viam%C3%A3o+RS" target="_blank" rel="noopener noreferrer">Ver no mapa ↗</a><a class="info-link" target="_blank" rel="noopener noreferrer" href="https://www.instagram.com/oficinawolff/">Instagram da Wolff ↗</a><button data-start class="cta">Preparar WhatsApp</button>');
  if('start' in d)start();
  if(d.pick)start(d.pick);
  if(d.service)start(d.service,true);
  if(btn.matches('.close'))dialog.close();
});
dialog.onclick=e=>{
  const r=dialog.getBoundingClientRect();
  if(e.target===dialog && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
};

const grip=document.createElement('div');
grip.className='grip';
grip.setAttribute('aria-hidden','true');
dialog.prepend(grip);
let origin;
grip.onpointerdown=e=>{
  origin=e.clientY;
  grip.setPointerCapture(e.pointerId);
};
grip.onpointerup=e=>{
  if(e.clientY-origin>52)dialog.close();
  origin=undefined;
};
grip.onpointercancel=()=>{origin=undefined};

