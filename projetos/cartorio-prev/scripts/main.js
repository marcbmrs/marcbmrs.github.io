const $ = selector => document.querySelector(selector);
const dialog = $('dialog'), panel = $('#panel');
const icon = name => name === 'whatsapp'
  ? '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 17a10 10 0 1 1 3 3l-5 2z"/><path fill="currentColor" stroke="none" d="M7 7q1-1 2-.5l1.5 3-1 1.5q1 2 4 3.5l1.5-1.6 3 1.5q.2 3-3 3Q8 16 6.6 9Z"/></svg>'
  : '<svg aria-hidden="true"><use href="#i-' + name + '"/></svg>';
document.querySelectorAll('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon));
const arrow = icon('chevron-right');
const badge = i => '<span class="badge color' + i + '">' + icon(temas[i].icone) + '</span>';
$('#topics').innerHTML = temas.map((t,i) =>
  `<button data-topic="${i}">${badge(i)}<strong>${t.frase}</strong>${arrow}</button>`).join('');

let id, familiar, opcao, current, historySteps = [], opener, previousHash;
const checked = new Map();
const drafts = new Map();
const routes = {guia:'topics', documentos:'lists', contato:'contact'};
const button = (label, action, cls='row') =>
  `<button class="${cls}" data-action="${action}">${label}${cls==='row' ? arrow : ''}</button>`;
const choices = names => names.map((name,i)=>button(name,'pick-'+i)).join('');
const title = text => '<h2 tabindex="-1" id="title">' + text + '</h2>';
const step = n => `<div class="step">Etapa ${n} de 3<progress value="${n}" max="3"></progress></div>`;
const draftKey = () => [id,familiar,opcao].join('/');
const pastaBox = $('#pasta'), revelados = new Set();
function arrumarPasta(view, marcados, total) {
  const p = pasta(view,{id,opcao,marcados,total});
  pastaBox.dataset.in = p.folhas;
  pastaBox.classList.toggle('ok', p.rotulo==='ok');
  $('#pasta-n').textContent = p.rotulo==='ok' ? '' : p.rotulo;
}
const cadeado = animar => `<svg class="arte cadeado${animar?' abrir':''}" viewBox="-14 -8 88 84" role="img" aria-label="Cadeado aberto, no formato do símbolo da Cartório Prev">
<g class="raios" stroke="#f2b134" stroke-width="3" stroke-linecap="round"><path d="M30-4v-3M-3 12l-4-3M62 10l4-3M-9 42h-4M70 44h3M4 70l-3 3M58 70l3 3"/></g>
<path class="arco" d="M21 15a15 15 0 1 1 24 17" fill="none" stroke="#07365f" stroke-width="6" stroke-linecap="round"/>
<circle class="corpo" cx="25" cy="41" r="21" fill="#fff" stroke="#07365f" stroke-width="6"/>
<g class="fechadura" fill="#fff"><circle cx="25" cy="38" r="5"/><path d="M22 40h6l2 11h-10z"/></g>
<path class="letra" pathLength="1" d="M22 52V32h6a6 6 0 0 1 0 12h-6" fill="none" stroke="#07365f" stroke-width="4" stroke-linejoin="round"/>
<path class="faixa a" pathLength="1" d="M31 58l18-25" fill="none" stroke="#009dda" stroke-width="8"/><path class="faixa b" pathLength="1" d="M37 28l18 28" fill="none" stroke="#009dda" stroke-width="8"/></svg>`;
function show(view, save=true) {
  if (save && current) historySteps.push(current);
  current = view;
  $('#back').hidden = !historySteps.length;
  const t = temas[id];
  let html;
  if (view === 'topics' || view === 'lists') {
    html = (view==='topics' ? step(1)+title('Qual é a sua situação?') : title('Escolha uma lista')) +
      temas.map((tema,i)=>button(badge(i)+(view==='topics'?tema.frase:tema.nome),'pick-'+i)).join('');
  } else if (view === 'who') {
    html = step(2)+title('Para quem é a orientação?')+'<p>'+t.nome+'</p>'+choices(['Para mim','Para um familiar']);
  } else if (view === 'question') {
    html = step(3)+title(t.pergunta)+choices(t.opcoes);
  } else if (view === 'result') {
    const chave = draftKey(), novo = save && !revelados.has(chave);
    revelados.add(chave);
    html = '<div class="revela">'+cadeado(novo)+'<div><div class="tag">'+t.nome+'</div>'+title('Agora você sabe por onde começar')+'</div></div>'+
      '<p>'+t.dica+'</p><p><strong>'+orientacoes[id][opcao]+'</strong></p><p class="note">Esta orientação inicial não confirma direito ao benefício.</p>'+
      button(icon('folder-check')+'Ver minha lista','list','pill')+
      button('Preparar mensagem','contact','talk')+button('Recomeçar','restart','talk');
  } else if (view === 'list') {
    const items = lista(id,opcao);
    if (!checked.has(id)) checked.set(id,new Set());
    const marked = checked.get(id);
    html = title(t.nome)+'<p>Marque o que já separou. A lista é inicial e pode variar conforme o caso.</p>'+
      '<div class="step" role="status"></div>'+
      items.map((item,i)=>`<label class="row"><input type="checkbox" value="${i}" ${marked.has(item)?'checked':''}>${item}</label>`).join('')+
      '<p class="note">Nada é enviado. As marcações somem ao recarregar a página.</p>'+
      button('Preparar mensagem '+icon('arrow-right'),'contact','pill')+button('Escolher outra lista','lists','talk');
  } else {
    html = title('Falar com a equipe')+
      '<p>Revise a mensagem. Evite incluir CPF, senhas ou informações de saúde.</p>'+
      '<label for="message">Sua mensagem</label><textarea id="message" maxlength="800" rows="5"></textarea>'+
      '<p class="note">Prévia sem número vinculado. No WhatsApp, escolha o contato da Cartório Prev e confira antes de enviar.</p>'+
      '<a class="pill wa" id="send" target="_blank" rel="noopener noreferrer">'+icon('whatsapp')+'Abrir WhatsApp</a>'+
      button(icon('copy')+'Copiar mensagem','copy','talk')+
      '<a class="talk" href="https://www.instagram.com/cartorioprev/" target="_blank" rel="noopener noreferrer">Ver @cartorioprev no Instagram</a>';
  }
  panel.innerHTML = html;
  arrumarPasta(view);
  if (view === 'list') {
    const items = lista(id,opcao);
    const update = () => {
      const count = items.filter(item=>checked.get(id).has(item)).length;
      $('.step').innerHTML = `${count} de ${items.length} itens separados<progress value="${count}" max="${items.length}"></progress>`;
      arrumarPasta('list',count,items.length);
    };
    panel.querySelectorAll('input').forEach(input=>input.onchange=()=>{
      const marked = checked.get(id);
      if (input.checked) marked.add(items[input.value]);
      else marked.delete(items[input.value]);
      update();
    });
    update();
  }
  if (view === 'contact') {
    const field = $('#message');
    field.value = drafts.get(draftKey()) ?? mensagem(id,familiar,opcao);
    field.oninput = () => {
      drafts.set(draftKey(),field.value);
      if (field.value.trim()) $('#send').href = whatsapp(field.value);
      else $('#send').removeAttribute('href');
      $('[data-action="copy"]').disabled = !field.value.trim();
      $('[data-action="copy"]').innerHTML = icon('copy')+'Copiar mensagem';
    };
    field.oninput();
  }
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $('#title').focus({preventScroll:true});
}

function selectTopic(i) {
  if (id !== i) { familiar = undefined; opcao = undefined; }
  id = i;
}
function openView(route, trigger, topic) {
  opener = trigger;
  previousHash = routes[location.hash.slice(1)] ? '' : location.hash;
  history.replaceState(null,'','#'+route);
  current = undefined;
  historySteps = [];
  if (topic != null) {
    selectTopic(topic);
    historySteps.push('topics');
    show('who');
  } else show(route==='documentos' && id!=null ? 'list' : routes[route]);
}
document.addEventListener('click',async e=>{
  const target = e.target.closest('a,button');
  if (!target) return;
  const route = target.hash?.slice(1);
  if (Object.hasOwn(routes,route)) {
    e.preventDefault();
    openView(route,target);
  } else if (target.hasAttribute('data-topic')) {
    openView('guia',target,Number(target.dataset.topic));
  } else if (target.dataset.action) {
    const action = target.dataset.action;
    if (action.startsWith('pick-')) {
      const i = Number(action.slice(5));
      if (current==='topics' || current==='lists') {
        selectTopic(i);
        show(current==='lists'?'list':'who');
      } else if (current==='who') {
        familiar = Boolean(i);
        show('question');
      } else {
        opcao = i;
        show('result');
      }
    } else if (action==='copy') {
      try { await navigator.clipboard.writeText($('#message').value); target.textContent='Mensagem copiada'; }
      catch { $('#message').select(); target.textContent='Texto selecionado. Use Copiar.'; }
    } else if (action==='restart' || action==='lists') {
      historySteps=[];
      selectTopic(undefined);
      show(action==='restart'?'topics':'lists',false);
    } else show(action);
  }
});
$('#back').onclick=()=>show(historySteps.pop(),false);
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{
  const box=dialog.getBoundingClientRect();
  if (e.target===dialog && (e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom)) dialog.close();
};
dialog.onclose=()=>{
  if (dialog.open) return;              // reaberto antes de o fechamento terminar
  history.replaceState(null,'',location.pathname+location.search+previousHash);
  opener?.focus({preventScroll:true});
  panel.replaceChildren();
};
const handle=$('.handle');
let start;
handle.onpointerdown=e=>{start=e.clientY; handle.setPointerCapture(e.pointerId);};
handle.onpointerup=e=>{if(e.clientY-start>55) dialog.close();};
$('#zoom').onclick=e=>{
  const large=document.documentElement.classList.toggle('large');
  e.currentTarget.textContent=large?'A−':'A+';
  e.currentTarget.setAttribute('aria-pressed',large);
  e.currentTarget.setAttribute('aria-label',large?'Reduzir texto':'Aumentar texto');
};
function syncRoute(){
  const route=location.hash.slice(1);
  if (Object.hasOwn(routes,route)) openView(route,null);
}
window.addEventListener('hashchange',syncRoute);
syncRoute();
function updateNav(){
  const section = ['duvidas','servicos'].find(key=>$('#'+key).getBoundingClientRect().top<innerHeight*.45) || 'inicio';
  document.querySelectorAll('nav a').forEach(link=>link.classList.toggle('active',link.hash==='#'+section));
}
window.addEventListener('scroll',updateNav,{passive:true});
updateNav();
