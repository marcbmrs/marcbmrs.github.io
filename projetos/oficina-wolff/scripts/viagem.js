// A lista orienta a conversa. A avaliação é sempre da oficina.
(() => {
  const groups = {
    tires:['Pneus e rodas','Pede para conferir desgaste, cortes e a pressão indicada para a carga do carro. Se houver estepe, ele também entra na revisão.'],
    brakes:['Freios','Pede para verificar o desgaste das pastilhas e dos discos, o fluido e o funcionamento dos freios. Conta se o pedal mudou ou se aparece algum ruído.'],
    heat:['Arrefecimento','É o sistema que evita que o motor esquente demais. A oficina pode conferir o líquido, as mangueiras e se há vazamentos.'],
    oil:['Óleo e filtros','O óleo protege as peças do motor. A oficina confere o nível e consulta os prazos do manual e o histórico do carro antes de indicar uma troca.'],
    lights:['Luzes e visibilidade','Vale testar faróis, setas e luzes de freio. Na chuva, pede também para conferir se as palhetas limpam o vidro sem deixar faixas.'],
    steering:['Suspensão e direção','Essas peças ajudam a manter o carro estável. Pede para conferir folgas e conta se há batidas em buracos ou se o carro puxa para um lado.']
  };
  const routes = [
    ['Viagem longa','Rodovia e muitas horas ao volante','Em um trajeto longo, vale começar pelo estado dos pneus e pelo sistema que controla a temperatura do motor.','tires heat oil brakes lights steering'],
    ['Serra','Subidas, curvas e descidas','As descidas exigem atenção especial aos freios. Nas curvas, os pneus também fazem diferença.','brakes tires steering heat lights oil'],
    ['Litoral','Praia e trechos de rodovia','Se houver chuva, enxergar bem e ter boa aderência faz diferença. Começa pelas palhetas, luzes e pneus.','lights tires brakes heat oil steering'],
    ['Estrada de terra','Buracos e piso irregular','O piso irregular exige mais da suspensão, das rodas e dos pneus. Conta à oficina se já percebeste batidas ou vibrações.','steering tires brakes lights heat oil'],
    ['Ainda não sei','Quero uma orientação geral','Mesmo sem roteiro definido, dá para pedir uma avaliação dos itens básicos e conferir o histórico de manutenção.','tires brakes lights heat oil steering']
  ];
  // Não disputar a carga inicial com a foto de serviços abaixo da dobra.
  const engine=$('.engine');
  const loadEngine=()=>engine.replaceChildren(engine.querySelector('template').content);
  if('IntersectionObserver' in window){
    const photos=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      photos.disconnect();
      loadEngine();
    },{rootMargin:'180px 0px'});
    photos.observe(engine);
  }else loadEngine();
  const road=$('.road');
  road.innerHTML=vista;
  // Descontar as barras fixas antes de iniciar a viagem.
  let observer, visible=false;
  const watchRoad=()=>{
    observer?.disconnect();
    const top=$('header').offsetHeight, bottom=$('nav').offsetHeight;
    const maxVisible=Math.max(1,innerHeight-top-bottom);
    const threshold=Math.min(.94,.85*maxVisible/road.offsetHeight);
    observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting && entry.intersectionRatio>=threshold;
      if(visible)road.classList.add('running');
    },{threshold,rootMargin:'-'+top+'px 0px -'+bottom+'px 0px'});
    observer.observe(road);
  };
  // A primeira notificação do observador já entrega o tamanho após o layout.
  new ResizeObserver(watchRoad).observe(road);
  window.addEventListener('resize',watchRoad);
  road.addEventListener('replay-road',()=>{
    if(!visible){road.classList.remove('running');return}
    road.getAnimations({subtree:true}).forEach(animation=>{
      animation.currentTime=0;
      animation.play();
    });
  });
  const visited=new Set();
  let route, model='', date='', message='';
  const display=(title,html)=>show(title,'<div class="journey">'+html+'</div>');
  const strip=(step)=>{
    const scene=landscape[route?.[0]] || landscape['Viagem longa'];
    return `<div class="track" aria-hidden="true"><svg class="land" viewBox="0 0 360 60" preserveAspectRatio="none" fill="#94b2a2">${scene}</svg>
      <svg class="traveller leg${step}" viewBox="-90 -70 180 78">${car}</svg></div>`;
  };
  function choose(){
    display('Qual é o teu trajeto?', strip(1)+
      '<p>Escolhe o trecho que mais combina com a viagem.</p>'+
      routes.map(([name,hint],i)=>`<button class="option" data-route="${i}"><span>${name}<span class="hint">${hint}</span></span>→</button>`).join(''));
    sheet.querySelectorAll('[data-route]').forEach(btn=>btn.onclick=()=>{
      const next=routes[Number(btn.dataset.route)];
      if(next!==route)visited.clear();
      route=next;
      guide();
    });
  }
  function guide(){
    const topics=route[3].split(' ').map(id=>groups[id]);
    display(route[0],strip(2)+`<p>${route[2]}</p>
      <h3>O que pedir na revisão</h3>
      ${topics.map(([name,explanation],i)=>`<details ${i===0?'open':''}><summary>${name}</summary><p>${explanation}</p></details>`).join('')}
      <p class="hint">Todos os itens já vão no pedido. A oficina avalia o carro e consulta o manual antes de recomendar serviços. O guia não atesta que o carro está pronto para viajar.</p>
      <label>Modelo e ano <span>(se souber)</span><input id="model" maxlength="70" placeholder="Ex. Onix 2019"></label>
      <label>Quando pretende viajar? <span>(opcional)</span><input id="departure" maxlength="65" placeholder="Ex. sexta que vem"></label>
      <button id="switch">← Trocar trajeto</button>
      <div class="dock"><span class="hint">Modelo e data são opcionais</span><button class="cta" id="prepare">Preparar WhatsApp →</button></div>`);
    const track=$('.track');
    const progress=document.createElement('span');
    progress.className='visited';
    track.append(progress);
    track.removeAttribute('aria-hidden');
    track.querySelectorAll('svg').forEach(svg=>svg.setAttribute('aria-hidden','true'));
    const advance=i=>{
      visited.add(i);
      track.dataset.seen=visited.size;
      track.style.setProperty('--distance',((visited.size-1)/(topics.length-1)*100)+'%');
      progress.textContent=visited.size+' / '+topics.length+' tópicos';
    };
    advance(0);
    sheet.querySelectorAll('details').forEach((item,i)=>{
      item.addEventListener('toggle',()=>{if(item.open)advance(i)});
    });
    $('#model').value=model;
    $('#departure').value=date;
    function remember(){
      model=$('#model').value.trim();
      date=$('#departure').value.trim();
    }
    $('#switch').onclick=()=>{remember();choose()};
    $('#prepare').onclick=()=>{
      remember();
      message=['Oi, pessoal da Wolff! Quero fazer uma revisão antes de viajar.',
        route[0]===routes[4][0]?'Ainda estou definindo o trajeto.':'Trajeto: '+route[0]+'.',
        model?'Carro: '+model+'.':'',date?'Saída prevista: '+date+'.':'',
        'Podem avaliar '+topics.map(x=>x[0].toLowerCase()).join(', ')+'?',
        'Quais horários vocês têm? Gostaria de receber o orçamento antes de autorizar qualquer serviço.'].filter(Boolean).join('\n');
      review();
    };
  }
  function review(){
    display('Mensagem pra Wolff',strip(3)+`
      <label>Confere antes de enviar<textarea rows="8" maxlength="1400" id="draft"></textarea></label>
      <div id="contact"></div><button id="copy">Copiar mensagem</button>
      <button id="back">← Voltar ao guia</button><p class="hint" role="status">Nada foi enviado. Voltar ao guia gera um novo texto.</p>`);
    $('#draft').value=message;
    attachWhatsApp($('#draft'),$('#contact'));
    $('#back').onclick=guide;
    $('#copy').onclick=async()=>{
      const draft=$('#draft');
      try{
        await navigator.clipboard.writeText(draft.value);
        if(draft.isConnected)$('[role=status]').textContent='Mensagem copiada. Nada foi enviado.';
      }catch{
        draft.select();
        if(draft.isConnected)$('[role=status]').textContent='Usa a opção Copiar do aparelho.';
      }
    };
  }
  function begin(){
    visited.clear();
    route=null; model=date=message='';
    choose();
  }
  document.querySelectorAll('[data-trip]').forEach(btn=>btn.onclick=begin);
  dialog.addEventListener('close',()=>{model=date=message=''});
  // A entrada pelo WhatsApp também oferece o guia.
  document.addEventListener('click',e=>{
    if(!e.target.closest('[data-start]')||!sheet.querySelector('.option[data-pick]'))return;
    const btn=document.createElement('button');
    btn.className='option';
    btn.textContent='Vou viajar →';
    btn.onclick=begin;
    sheet.append(btn);
  });
})();

