(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const L = Logica, raiz = document.documentElement, calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const param = new URLSearchParams(location.search).get('data'); // ?data=2026-12-20 simula outro dia
  const real = L.agora(new Date(), LOJA.fuso);
  const hoje0 = L.diaDoSite(/^\d{4}-\d\d-\d\d$/.test(param || '') ? param : real.data, PRODUTOS, DIA_DO_CONCEITO);
  // promoção do conceito já acabou: mostra a data dela, sem dizer que é de hoje
  const antigas = hoje0 !== (param || real.data);
  const prazoDe = (p) => { const z = p.ate && L.prazo(p.ate, hoje); return z && antigas ? { texto: 'Até ' + L.diaMes(p.ate), urgente: false } : z; };
  const espera = (ms) => new Promise((r) => { setTimeout(r, ms); });
  // espera a animação, mas não trava se a aba estiver em segundo plano
  const acaba = (a, ms) => Promise.race([a.finished.catch(() => {}), espera(ms + 150)]);
  let hoje = hoje0, lista = {}, setorAtual = null, voltaFoco = null, passeio = 0;
  try { lista = L.limpa(JSON.parse(localStorage.getItem('do-estoque-lista')), PRODUTOS); } catch { /* sem armazenamento */ }
  const porId = new Map(PRODUTOS.map((p) => [p.id, p])), acha = (id) => porId.get(id);
  // prateleira usa a miniatura; a ficha, a foto grande
  const figura = (p, grande) => (p.semFoto ? 'assets/images/cenario/sem-foto.svg' : `assets/images/${REAL ? 'catalogo' : 'produtos'}/${grande ? '' : 'mini/'}${p.id}.webp`);
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const milhar = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '.'), produtos = (n) => `${milhar(n)} ${n === 1 ? 'produto' : 'produtos'}`;

  // ---------- prateleiras: três produtos por andar; em tela muito estreita, dois ----------
  const estreita = matchMedia('(max-width: 350px)');
  function vaga(p, i, onde) {
    const v = L.precoHoje(p, hoje), cada = L.cada(p, hoje), prazo = prazoDe(p), nome = esc(p.nome);
    return `<article class="vaga${prazo ? ' tem-prazo' : ''}">
      <button class="peca${p.fundo ? ' com-fundo' : ''}" type="button" data-ficha="${p.id}" aria-label="Ver ${nome}"><img src="${figura(p)}" alt="" width="384" height="384" ${i < 12 ? 'decoding="sync"' : 'loading="lazy" decoding="async"'}></button>
      <div class="etiqueta">${prazo ? `<span class="prazo${prazo.urgente ? ' urgente' : ''}">${prazo.texto}</span>` : ''}
        <div class="dizeres${cada ? ' de-kit' : ''}"><h3>${nome}</h3>${cada ? `<p class="cada">${L.reais(cada)} cada</p>` : ''}</div><p class="preco${v >= 100 ? ' longo' : ''}">${v ? `<small>R$</small> ${L.reais(v).slice(3)}` : '<em><i>Preço </i>na loja</em>'}</p>${v && p.ficticio ? '<small class="ficticio">preço fictício</small>' : ''}</div>
      <button class="mais" type="button" data-mais="${p.id}" aria-label="Pôr ${nome} na caixa">+</button>${onde ? `<button class="onde" type="button" data-onde="${p.id}" aria-label="Ir até ${nome} no corredor ${esc(nomeSetor(p.setor))}"><span>${esc(nomeSetor(p.setor))}</span></button>` : ''}</article>`;
  }
  const nomeSetor = (id) => SETORES.find((s) => s.id === id).nome;
  const andares = (ps, onde, de = 0) => {
    const c = estreita.matches ? 2 : 3;
    return Array.from({ length: Math.ceil(ps.length / c) }, (_, i) => `<div class="andar${c === 3 ? ' tres' : ''}">${ps.slice(i * c, i * c + c).map((p, j) => vaga(p, de + i * c + j, onde)).join('')}</div>`).join('');
  };
  // Catálogo grande não é desenhado de uma vez: entram oito andares por vez, pouco antes de aparecerem.
  const rolos = new Map();
  function monta(alvo, rola, ps, onde, ate = 0) {
    rolos.get(alvo)?.disconnect(); alvo.innerHTML = '';
    const passo = 8 * (estreita.matches ? 2 : 3); let n = 0;
    const poeMais = () => { alvo.insertAdjacentHTML('beforeend', andares(ps.slice(n, n + passo), onde, n)); n += passo; };
    const vigia = new IntersectionObserver((es) => { if (!es.some((e) => e.isIntersecting)) return; vigia.disconnect(); poeMais(); if (n < ps.length) vigia.observe(alvo.lastElementChild); }, { root: rola, rootMargin: '1200px 0px' });
    rolos.set(alvo, vigia); do poeMais(); while (n <= ate && n < ps.length);
    if (n < ps.length) vigia.observe(alvo.lastElementChild);
  }
  const ORDENS = [['', 'Ordenar'], ['menor', 'Menor preço'], ['maior', 'Maior preço'], ['az', 'De A a Z']];
  for (const s of ['#ordem-corredor', '#ordem-busca']) $(s).innerHTML = ORDENS.map(([v, n]) => `<option value="${v}">${n}</option>`).join('');
  const pilulas = (ts, ativo) => (ts.length < 2 ? '' : [{ nome: '', n: 0 }, ...ts].map((t) => `<button type="button" data-tipo="${esc(t.nome)}" aria-pressed="${(ativo || '') === t.nome}">${t.nome ? `${esc(t.nome)} <small>${milhar(t.n)}</small>` : 'Tudo'}</button>`).join(''));

  function pintaOfertas() {
    const o = L.ofertas(PRODUTOS, hoje);
    // a primeira tela mostra seis; a ordem da planilha decide quais
    $('#andares-ofertas').innerHTML = andares(o.slice(0, 6)); $('#simular').hidden = !o.length && hoje === hoje0;
    $('#mais-ofertas').hidden = o.length <= 6; $('#mais-ofertas').textContent = `Ver as ${milhar(o.length)} ofertas`;
    $('#vazia').hidden = !!o.length; $('#vitrine').classList.toggle('apagada', !o.length);
    $('#neon-texto').textContent = !o.length ? 'Trocando ofertas' : antigas ? 'Ofertas do dia' : 'Ofertas de hoje';
    $('#exemplo').hidden = !antigas || !o.length; $('#exemplo').textContent = `Exemplo com as ofertas de ${L.diaMes(hoje)}`; $('#volta-hoje').textContent = antigas ? 'Voltar as ofertas' : 'Voltar pra hoje';
  }

  // ---------- portão ----------
  const portao = $('#portao'), folha = $('#folha');
  const inerte = (v, ...s) => s.forEach((x) => { $(x).inert = v; });
  const trava = (v) => inerte(v, '.topo', '#conteudo', '#barra');
  let abrindo = false, luzes;
  function acende() { raiz.classList.add('acendendo'); clearTimeout(luzes); luzes = setTimeout(() => raiz.classList.remove('acendendo'), 3200); }
  async function abre(de = 0) {
    if (abrindo) return; abrindo = true;
    try { sessionStorage.setItem('portao', '1'); } catch { /* tudo bem */ }
    if (!calmo.matches) {
      portao.classList.add('subindo'); acende();
      const sobe = folha.animate([{ transform: `translateY(${de}px)` }, { transform: 'translateY(-102%)' }], { duration: 1500, easing: 'cubic-bezier(.6,.05,.25,1)', fill: 'forwards' });
      await acaba(sobe, 1500); raiz.classList.remove('fechado'); sobe.cancel();
    } else raiz.classList.remove('fechado');
    portao.classList.remove('subindo'); folha.style.transform = ''; trava(false); abrindo = false;
    $('.marca').focus({ preventScroll: true });
  }
  function fecha() { scrollTo(0, 0); raiz.classList.remove('acendendo'); raiz.classList.add('fechado'); trava(true); $('#abrir').focus({ preventScroll: true }); }
  if (raiz.classList.contains('fechado')) trava(true);
  $('#abrir').addEventListener('click', () => abre());
  $('#rever').addEventListener('click', fecha);
  let y0 = null, dy = 0;
  folha.addEventListener('pointerdown', (e) => { if (abrindo || e.target.closest('button')) return; y0 = e.clientY; dy = 0; folha.setPointerCapture(e.pointerId); });
  folha.addEventListener('pointermove', (e) => { if (y0 === null) return; dy = Math.min(0, e.clientY - y0); folha.style.transform = `translateY(${dy}px)`; });
  const solta = () => {
    if (y0 === null) return; y0 = null;
    if (dy < -innerHeight * 0.14) { abre(dy); return; }
    folha.style.transform = ''; if (!calmo.matches) folha.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 350, easing: 'cubic-bezier(.3,1.5,.5,1)' });
  };
  folha.addEventListener('pointerup', solta); folha.addEventListener('pointercancel', solta);

  // ---------- andar até o corredor ----------
  // A mesma foto, uma dentro da outra no ponto de fuga, crescendo sem parar: parece que a pessoa caminha.
  const corredor = $('#corredor'), caminho = $('#caminho'), chegada = $('#chegada');
  const pronta = (src) => { const i = new Image(); i.src = src; return i.decode().catch(() => {}); };
  async function caminha(s, vez) {
    const voltas = 2, dur = 2100, passos = 12, src = `assets/images/cenario/corredor-${s.cena}.webp`;
    await Promise.race([pronta(src), espera(2500)]); if (vez !== passeio) return;
    caminho.getAnimations().forEach((a) => a.cancel());
    caminho.innerHTML = [0, 1, 2, 3].map((k) => `<img src="${src}" alt="" class="${k ? 'dentro' : ''}">`).join('') + `<b class="placa-passa">${esc(s.nome)}</b>`;
    const anda = { duration: dur, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'both' };
    $$('img', caminho).forEach((im, k) => im.animate(Array.from({ length: passos + 1 }, (_, i) => ({ transform: `scale(${2 ** (voltas * i / passos - k)})` })), anda));
    $('.placa-passa', caminho).animate([{ transform: 'translate(-50%,-50%) scale(.45)', opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.6 }, { transform: 'translate(-50%,-260%) scale(2.6)', opacity: 0, offset: 0.85 }, { transform: 'translate(-50%,-260%) scale(2.6)', opacity: 0 }], anda);
    caminho.animate([0, 1, 0, 1, 0, 1, 0].map((v, i) => ({ transform: `scale(1.04) translateY(${v * 1.3}%) rotate(${v ? (i % 4 === 1 ? 0.35 : -0.35) : 0}deg)`, easing: 'ease-in-out' })), { duration: dur });
    await new Promise((r) => { setTimeout(r, dur - 300); caminho.onclick = r; }); // tocar pula a caminhada
  }
  let tipoAtual = '';
  function pintaCorredor(alvo) {
    const todos = L.doSetor(PRODUTOS, setorAtual, hoje), ps = L.ordena(tipoAtual ? todos.filter((p) => p.tipo === tipoAtual) : todos, $('#ordem-corredor').value, hoje);
    $('#tipos-corredor').innerHTML = pilulas(L.tipos(todos), tipoAtual); $('#nota').textContent = produtos(ps.length);
    monta($('#andares-corredor'), corredor, ps, false, alvo ? ps.findIndex((p) => p.id === alvo) : 0);
  }
  $('#ordem-corredor').addEventListener('change', () => pintaCorredor());
  async function vai(setor, guardaFoco = true, alvo = null) {
    const s = SETORES.find((x) => x.id === setor); if (!s) return;
    const vez = ++passeio;
    if (!setorAtual && guardaFoco) voltaFoco = document.activeElement;
    setorAtual = setor; corredor.getAnimations().forEach((a) => a.cancel());
    corredor.hidden = false; raiz.classList.add('no-corredor'); inerte(true, '.topo', '#conteudo'); inerte(false, '#corredor');
    chegada.classList.add('fora'); corredor.scrollTop = 0;
    $('#t-corredor').textContent = s.nome; tipoAtual = ''; $('#ordem-corredor').value = ''; pintaCorredor(alvo);
    const prox = SETORES[(SETORES.indexOf(s) + 1) % SETORES.length];
    $('#proximo').textContent = `Ir pro corredor ${prox.nome}`; $('#proximo').dataset.vai = prox.id;
    history.replaceState(null, '', '#corredor-' + setor);
    if (calmo.matches) caminho.innerHTML = `<img src="assets/images/cenario/corredor-${s.cena}.webp" alt="">`;
    else await caminha(s, vez);
    if (vez !== passeio) return;
    $('.placa-passa', caminho)?.remove(); chegada.classList.remove('fora'); $('#t-corredor').focus({ preventScroll: true });
    if (alvo) {
      const a = $(`#andares-corredor [data-ficha="${alvo}"]`).closest('.vaga');
      corredor.scrollTop = a.parentElement.offsetTop - (corredor.clientHeight - a.parentElement.offsetHeight) / 2;
      a.classList.add('achado'); a.firstElementChild.focus({ preventScroll: true });
    }
    const virado = { transform: calmo.matches ? 'none' : 'translateX(-14%) scale(1.5)', filter: 'blur(7px) brightness(.35)' };
    caminho.animate([{ transform: 'none', filter: 'none' }, virado], { duration: calmo.matches ? 0 : 650, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' });
    // chegou: vira de lado e fica de frente para a prateleira
    if (!calmo.matches) chegada.animate([{ transform: 'perspective(1100px) translateX(75%) rotateY(-58deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 750, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
  async function sai() {
    if (!setorAtual) return; const vez = ++passeio; setorAtual = null;
    history.replaceState(null, '', location.pathname + location.search);
    if (!calmo.matches) await acaba(corredor.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.8)' }], { duration: 380, easing: 'ease-in', fill: 'forwards' }), 380);
    if (vez !== passeio) return;
    corredor.hidden = true; caminho.innerHTML = ''; raiz.classList.remove('no-corredor'); inerte(false, '.topo', '#conteudo');
    (voltaFoco || $('.marca')).focus({ preventScroll: true }); voltaFoco = null;
  }
  $('#placas').innerHTML = SETORES.map((s) => `<button type="button" class="placa" data-vai="${s.id}"><span>${esc(s.nome)}</span></button>`).join('');
  $('#voltar').addEventListener('click', sai);

  // ---------- lista ----------
  const guarda = () => { try { localStorage.setItem('do-estoque-lista', JSON.stringify(lista)); } catch { /* segue sem salvar */ } };
  function pintaLista() {
    const r = L.resumo(lista, PRODUTOS, hoje);
    $('#rotulo-lista').textContent = r.qtd ? `Caixa (${r.qtd})` : 'Minha caixa'; $('#total-barra').textContent = r.total ? L.reais(r.total) : '';
    $('#itens').innerHTML = r.itens.map(({ p, q, v, sub }) => `<li><img src="${figura(p)}" alt="" width="54" height="54"><div><b>${esc(p.nome)}</b><small>${v ? L.reais(v) + (p.un ? ' o kit' : ' cada') : 'Preço na loja'}</small></div><div class="qtd"><button type="button" data-menos="${p.id}" aria-label="Tirar um ${esc(p.nome)}">−</button><span>${q}</span><button type="button" data-soma="${p.id}" aria-label="Mais um ${esc(p.nome)}">+</button></div><strong>${sub && q > 1 ? L.reais(sub) : ''}</strong></li>`).join('') || '<li class="nada">Tua caixa tá vazia. Toca no + de um produto pra começar.</li>';
    const total = r.total || !r.qtd ? L.reais(r.total) : 'Ver na loja', itens = `${r.qtd} ${r.qtd === 1 ? 'item' : 'itens'}`;
    $('#total').textContent = total; $('#fecha-caixa').hidden = !r.qtd;
    $('#selo-itens').textContent = itens + (r.total && r.semPreco ? ' · alguns sem preço' : ''); $('#selo-total').textContent = total; $('#selo-economia').textContent = r.economia ? `Economizou ${L.reais(r.economia)}` : '';
     $('#economia').hidden = !r.economia; $('#economia').textContent = `Tu economiza ${L.reais(r.economia)}`; $('#obs').textContent = [r.semPreco ? 'Tem item sem preço no total. A loja confirma.' : '', r.ficticios ? 'Tem preço fictício nesta soma.' : ''].join(' ').trim();
    const z = $('#zap'); z.href = L.link(LOJA.whatsapp, L.mensagem(r));
  }
  function muda(id, n) { lista = L.muda(lista, id, n); guarda(); pintaLista(); }
  // ---------- caixa ----------
  // Os produtos ficam entre a foto da caixa e uma cópia recortada só com a frente dela: parecem estar dentro.
  const caixinha = $('#caixinha'), cena = $('#cena'), LUGARES = [33, 50, 66, 41, 59];
  let some, lacre = 0;
  const dentro = (p, i) => `<img src="${figura(p)}" alt="" style="left:${LUGARES[i % 5]}%;--gira:${[-7, 3, 8, 5, -4][i % 5]}deg">`;
  const cai = (im, espera = 0) => im.animate([{ transform: 'translate(-50%,-190%) rotate(-14deg)', opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: 'translate(-50%,6%) rotate(var(--gira))', offset: 0.72 }, { transform: 'translate(-50%,-5%) rotate(var(--gira))', offset: 0.86 }, { transform: 'translate(-50%,0) rotate(var(--gira))', opacity: 1 }], { duration: 520, delay: espera, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'backwards' });
  // ao tocar no +, a caixa sobe atrás da barra, recebe o produto e desce
  async function voa(id, img) {
    if (calmo.matches || !img) return;
    const nova = caixinha.hidden; caixinha.hidden = false; clearTimeout(some); caixinha.getAnimations().forEach((x) => x.cancel());
    if (nova) { $('.dentro', caixinha).innerHTML = ''; caixinha.firstElementChild.animate([{ transform: 'translateY(105%)' }, { transform: 'translateY(-5%)', offset: 0.75 }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.3,1)' }); }
    const a = img.getBoundingClientRect(), b = caixinha.getBoundingClientRect(), c = img.cloneNode();
    c.className = 'voando'; c.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`; document.body.append(c);
    const x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top - a.top - a.height / 2, k = b.width * 0.36 / a.width;
    await acaba(c.animate([{ transform: 'none' }, { transform: `translate(${x * 0.6}px,${Math.min(y * 0.3, 0) - 60}px) scale(${(1 + k) / 2}) rotate(-8deg)`, offset: 0.5 }, { transform: `translate(${x}px,${y}px) scale(${k}) rotate(6deg)` }], { duration: 560, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }), 560);
    c.remove(); const d = $('.dentro', caixinha); if (d.children.length > 4) d.firstElementChild.remove();
    d.insertAdjacentHTML('beforeend', dentro(acha(id), (Number(d.dataset.n) || 0))); d.dataset.n = (Number(d.dataset.n) || 0) + 1;
    d.lastElementChild.animate([{ transform: 'translate(-50%,-70%)' }, { transform: 'translate(-50%,8%) rotate(var(--gira))', offset: 0.6 }, { transform: 'translate(-50%,0) rotate(var(--gira))' }], { duration: 260, easing: 'ease-in' });
    caixinha.firstElementChild.animate([{ transform: 'none' }, { transform: 'scale(1.05,.94)' }, { transform: 'none' }], { duration: 240, delay: 150 });
    clearTimeout(some); some = setTimeout(async () => { await acaba(caixinha.animate([{ transform: 'none' }, { transform: 'translateY(115%)' }], { duration: 300, easing: 'ease-in', fill: 'forwards' }), 300); caixinha.hidden = true; }, 1000);
  }
  function encheCaixa() {
    const ps = Object.keys(lista).map(acha).slice(-5); $('.dentro', cena).innerHTML = ps.map(dentro).join('');
    if (!calmo.matches) $$('.dentro img', cena).forEach((im, i) => cai(im, 180 + i * 130));
  }
  function soltaCaixa() { lacre++; cena.className = 'cena'; $('#lista').classList.remove('lacrada'); $('#conferir').hidden = false; $('#pronta').hidden = true; $('#fecha-caixa').disabled = false; $('#diz-pronta').textContent = ''; }
  function abreCaixa() { caixinha.hidden = true; soltaCaixa(); $('#lista').showModal(); encheCaixa(); }
  // fecha as abas, passa a fita, cola a etiqueta e só então oferece o envio
  async function fechaCaixa() {
    const vez = ++lacre, anda = !calmo.matches, passo = async (nome, ms) => { if (vez !== lacre) return; cena.classList.add(nome); if (anda) await espera(ms); };
    $('#fecha-caixa').disabled = true; $('#lista').scrollTo({ top: 0 }); $('#lista').classList.add('lacrada'); $('#conferir').hidden = true; $('#t-lista').focus({ preventScroll: true });
    await passo('crescendo', 420); await passo('tampada', 420); await passo('com-fita', 520); await passo('com-selo', 480);
    if (vez !== lacre) return;
    navigator.vibrate?.(20); $('#pronta').hidden = false; $('#zap').focus({ preventScroll: true });
    $('#diz-pronta').textContent = `Caixa fechada: ${$('#selo-itens').textContent}, ${$('#selo-total').textContent}. ${$('#selo-economia').textContent}`;
  }
  function poe(id) {
    muda(id, 1); navigator.vibrate?.(12); $('#avisa').textContent = `${acha(id).nome} na caixa`;
    voa(id, $(`[data-ficha="${id}"] img`, !busca.hidden ? busca : setorAtual ? corredor : $('#ofertas')));
  }
  function ficha(id) {
    const p = acha(id), v = L.precoHoje(p, hoje), pz = prazoDe(p);
    $('#ficha').innerHTML = `<button class="fechar" type="button" data-fecha aria-label="Fechar">×</button><div class="palco${p.fundo ? ' com-fundo' : ''}"><img src="${figura(p, true)}" alt="" width="600" height="600"></div>
      ${pz ? `<span class="prazo${pz.urgente ? ' urgente' : ''}">${pz.texto}</span>` : ''}<h2 id="t-ficha">${esc(p.nome)}</h2><p>${esc(p.det)}</p>
      <p class="preco">${p.de && v ? `<s>${L.reais(p.de)}</s> ` : ''}${v ? L.reais(v) : 'Preço na loja'}</p>${v && p.ficticio ? '<small class="ficticio">preço fictício</small>' : ''}${L.cada(p, hoje) ? `<p class="cada">Sai ${L.reais(L.cada(p, hoje))} cada peça</p>` : ''}${L.economia(p, hoje) ? `<p class="economia">Tu economiza ${L.reais(L.economia(p, hoje))}</p>` : ''}
      <p class="obs">${p.exemplo ? 'Produto de exemplo do conceito. Não vimos este item nos posts da loja.' : !p.post ? 'Preço e estoque podem mudar. A loja confirma.' : `Visto no post da loja em ${p.visto}. Pode ter mudado.`}</p>
      <button class="botao" type="button" data-poe="${p.id}">Pôr na caixa</button>`;
    $('#ficha').showModal();
  }
  document.addEventListener('click', (e) => {
    if (e.target.matches('dialog')) { e.target.close(); return; }
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.vai) vai(d.vai);
    else if (d.onde) { const p = acha(d.onde); fechaBusca(false); vai(p.setor, true, p.id); }
    else if (d.filtro) vira(d.filtro);
    else if ('tipo' in d) {
      const caixa = '#' + b.parentElement.id, onde = b.parentElement.scrollLeft;
      if (busca.hidden) { tipoAtual = d.tipo; pintaCorredor(); } else { filtro.tipo = d.tipo; procura(); }
      $(caixa).scrollLeft = onde; $(`${caixa} [aria-pressed=true]`)?.focus({ preventScroll: true });
    }
    else if (d.ficha) ficha(d.ficha);
    else if (d.mais) poe(d.mais);
    else if (d.poe) { $('#ficha').close(); poe(d.poe); }
    else if (d.soma) { muda(d.soma, 1); $(`[data-soma="${d.soma}"]`).focus(); }
    else if (d.menos) { muda(d.menos, -1); ($(`[data-menos="${d.menos}"]`) || $('#lista .fechar')).focus(); }
    else if (d.abre) $('#' + d.abre).showModal();
    else if ('fecha' in d) b.closest('dialog').close();
  });
  $('#abre-lista').addEventListener('click', abreCaixa);
  $('#fecha-caixa').addEventListener('click', fechaCaixa);
  $('#abre-caixa').addEventListener('click', () => { soltaCaixa(); encheCaixa(); $('#t-lista').focus(); });
  document.addEventListener('keydown', (e) => { if (e.key !== 'Escape' || $('dialog[open]')) return; if (!busca.hidden) fechaBusca(); else if (setorAtual) sai(); });

  // ---------- busca: pede e a empilhadeira traz ----------
  const busca = $('#busca'), campo = $('#campo'), entrega = $('#entrega'), indice = L.indice(PRODUTOS, APELIDOS);
  const FILTROS = [['oferta', 'Em oferta'], ['max:10', 'Até R$ 10'], ['max:20', 'Até R$ 20'], ['max:50', 'Até R$ 50'], ...(PRODUTOS.some((p) => p.presente) ? [['presente', 'Pra presente']] : []), ...SETORES.map((s) => ['setor:' + s.id, s.nome])];
  let filtro = {}, viagem = 0;
  const parte = (f) => { const [c, v] = f.split(':'); return [c, c === 'max' ? Number(v) : v || true]; };
  const ligado = (f) => { const [c, v] = parte(f); return filtro[c] === v; };
  $('#filtros').innerHTML = FILTROS.map(([id, n]) => `<button type="button" class="tag" data-filtro="${id}" aria-pressed="false"><span>${esc(n)}</span></button>`).join('');
  const temPedido = () => !!filtro.tudo || !!campo.value.trim() || FILTROS.some(([f]) => ligado(f));
  function procura() {
    const pediu = temPedido(), r = pediu ? L.busca(indice, campo.value, filtro, hoje) : { itens: L.ofertas(PRODUTOS, hoje), sobra: [] }, sobra = r.sobra, itens = L.ordena(r.itens, $('#ordem-busca').value, hoje);
    $('#tipos-busca').innerHTML = filtro.setor ? pilulas(L.tipos(L.doSetor(PRODUTOS, filtro.setor, hoje)), filtro.tipo) : '';
    $('#limpar').hidden = !pediu; $('#ordem-busca').hidden = !itens.length;
    monta($('#andares-busca'), busca, itens, true); $('#sem-nada').hidden = !!itens.length || !pediu;
    const n = itens.length, txt = campo.value.trim();
    $('#achados').textContent = !pediu ? (n ? 'Por enquanto, as ofertas:' : 'Escreve ou vira uma etiqueta.')
      : !n ? '' : `${produtos(n)}${sobra.length ? `. Não achei “${sobra.join(' ')}”, mas tem isso` : ''}${filtro.max ? ' com preço no site' : ''}`;
    if (pediu && !n) {
      $('#sem-texto').textContent = txt ? `O palete voltou vazio: não achei “${txt}”${FILTROS.some(([f]) => ligado(f)) ? ' com essas etiquetas' : ''}.` : 'O palete voltou vazio. Tira uma etiqueta e tenta de novo.';
      $('#pergunta').hidden = !txt; $('#pergunta').href = L.link(LOJA.whatsapp, `Oi! Procurei "${txt}" no site e não achei. Vocês têm na loja?`);
    }
    return itens;
  }
  // ---------- completa enquanto digita ----------
  let sug = { lista: [], resto: '' }, ativa = -1;
  const caixaSug = $('#sugestoes');
  // destaca no nome o pedaço que a pessoa escreveu (sem acento tem o mesmo tamanho)
  function destaca(nome) {
    const t = L.limpo(campo.value).trim(), i = t ? L.limpo(nome).indexOf(t) : -1;
    return i < 0 ? esc(nome) : `${esc(nome.slice(0, i))}<b>${esc(nome.slice(i, i + t.length))}</b>${esc(nome.slice(i + t.length))}`;
  }
  function escondeSug() { sug = { lista: [], resto: '' }; pintaSug(); }
  function pintaSug() {
    ativa = -1; campo.removeAttribute('aria-activedescendant');
    caixaSug.innerHTML = sug.lista.map((s, i) => `<li id="sug-${i}" role="option" aria-selected="false" data-sug="${i}">${s.tipo === 'setor' ? '<i class="plaquinha"></i>' : `<img src="${figura(s)}" alt="" width="40" height="40">`}<span>${destaca(s.nome)}</span><small>${s.tipo === 'setor' ? `corredor, ${produtos(s.n)}` : esc(nomeSetor(s.setor))}</small></li>`).join('');
    caixaSug.hidden = !sug.lista.length; campo.setAttribute('aria-expanded', !caixaSug.hidden);
    $('#fim').innerHTML = sug.resto ? `<i>${esc(campo.value)}</i>${esc(sug.resto)}` : '';
  }
  function marca(n) {
    ativa = n; $$('li', caixaSug).forEach((li, i) => li.setAttribute('aria-selected', i === n));
    if (n < 0) campo.removeAttribute('aria-activedescendant'); else campo.setAttribute('aria-activedescendant', 'sug-' + n);
  }
  function escolhe(s) {
    escondeSug(); campo.blur(); busca.scrollTop = 0;
    if (s.tipo === 'setor') { campo.value = ''; if (filtro.setor === s.id) traz(procura()); else vira('setor:' + s.id); return; }
    campo.value = s.nome; traz(procura());
  }
  // mousedown não tira o foco do campo antes do clique valer
  caixaSug.addEventListener('mousedown', (e) => e.preventDefault());
  caixaSug.addEventListener('click', (e) => { const li = e.target.closest('[data-sug]'); if (li) escolhe(sug.lista[li.dataset.sug]); });
  campo.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== campo) escondeSug(); }, 120));
  campo.addEventListener('keydown', (e) => {
    const n = sug.lista.length, noFim = campo.selectionStart === campo.value.length;
    if (n && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); const d = e.key === 'ArrowDown' ? 1 : -1; marca(((ativa + 1 + d + n + 1) % (n + 1)) - 1); }
    else if (sug.resto && noFim && ((e.key === 'Tab' && !e.shiftKey) || e.key === 'ArrowRight')) { e.preventDefault(); campo.value += sug.resto; digitou(); }
    else if (e.key === 'Enter' && ativa >= 0) { e.preventDefault(); escolhe(sug.lista[ativa]); }
    else if (e.key === 'Escape' && n) { e.preventDefault(); e.stopPropagation(); escondeSug(); }
  });
  function digitou() { paraEntrega(); busca.scrollTop = 0; procura(); sug = L.sugestoes(indice, SETORES, campo.value, hoje, filtro); pintaSug(); }

  function paraEntrega() { viagem++; entrega.innerHTML = ''; entrega.classList.remove('rodando'); }
  // A prateleira já mudou por trás: a cena não segura ninguém, e qualquer toque ou tecla encerra.
  async function traz(itens) {
    paraEntrega(); if (calmo.matches) return; const vez = viagem;
    entrega.innerHTML = `<img class="maquina" src="assets/images/cenario/empilhadeira.webp" alt=""><div class="palete"><div class="carga">${itens.slice(0, 3).map((p) => `<img src="${figura(p)}" alt="">`).join('')}</div><img src="assets/images/cenario/palete.webp" alt=""></div>`;
    await Promise.race([Promise.all($$('img', entrega).map((i) => i.decode().catch(() => {}))), espera(700)]); if (vez !== viagem) return;
    entrega.classList.add('rodando');
    const longe = `${-innerWidth * 1.1}px`, opc = { duration: 1900, fill: 'both' }, chega = 'cubic-bezier(.15,.7,.3,1)', re = 'cubic-bezier(.6,0,.9,.6)';
    $('.maquina', entrega).animate([{ transform: `translateX(${longe})`, easing: chega }, { transform: 'none', offset: 0.42 }, { transform: 'none', offset: 0.52, easing: re }, { transform: `translateX(${longe})`, offset: 0.92 }, { transform: `translateX(${longe})` }], opc);
    const a = $('.palete', entrega).animate([{ transform: `translate(${longe},-9%)`, easing: chega }, { transform: 'translate(0,-9%)', offset: 0.42 }, { transform: 'none', offset: 0.5 }, { transform: 'none', opacity: 1, offset: 0.86 }, { transform: 'translateY(-12%) scale(1.05)', opacity: 0 }], opc);
    entrega.animate([{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.86 }, { opacity: 0 }], opc);
    await acaba(a, 1900); if (vez === viagem) paraEntrega();
  }
  function vira(f) {
    const [c, v] = parte(f); filtro[c] = filtro[c] === v ? null : v; if (c === 'setor') filtro.tipo = '';
    pintaFiltros();
    busca.scrollTop = 0; const itens = procura(); if (ligado(f)) traz(itens);
  }
  const pintaFiltros = () => $$('[data-filtro]').forEach((b) => b.setAttribute('aria-pressed', ligado(b.dataset.filtro)));
  function limpaBusca() { filtro = {}; campo.value = ''; $('#ordem-busca').value = ''; pintaFiltros(); escondeSug(); $('#filtros').scrollLeft = 0; }
  $('#limpar').addEventListener('click', () => { limpaBusca(); procura(); busca.scrollTop = 0; $('#fecha-busca').focus({ preventScroll: true }); });
  $('#ordem-busca').addEventListener('change', () => { procura(); busca.scrollTop = 0; });
  $('#ver-todos').textContent = `Ver os ${produtos(PRODUTOS.length)}`;
  $('#ver-todos').addEventListener('click', () => { limpaBusca(); filtro.tudo = true; abreBusca(false); });
  $('#mais-ofertas').addEventListener('click', () => { limpaBusca(); filtro.oferta = true; pintaFiltros(); abreBusca(false); });
  function abreBusca(digitar = true) {
    if (!busca.hidden) { campo.focus(); return; }
    busca.hidden = false; raiz.classList.add('na-busca'); inerte(true, '.topo', '#conteudo', '#corredor'); busca.scrollTop = 0; procura(); (digitar ? campo : $('#fecha-busca')).focus({ preventScroll: true });
    if (!calmo.matches) busca.animate([{ transform: 'translateY(30%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
  function fechaBusca(foco = true) {
    paraEntrega(); busca.hidden = true; raiz.classList.remove('na-busca');
    inerte(false, '#corredor'); if (!setorAtual) inerte(false, '.topo', '#conteudo');
    if (foco) $(filtro.tudo ? '#ver-todos' : '#abre-busca').focus({ preventScroll: true });
  }
  document.addEventListener('pointerdown', () => { if (entrega.firstChild) paraEntrega(); }, true);
  campo.addEventListener('input', digitou);
  $('#pedido').addEventListener('submit', (e) => { e.preventDefault(); if (!temPedido()) { campo.focus(); return; } escondeSug(); campo.blur(); busca.scrollTop = 0; traz(procura()); });
  $('#abre-busca').addEventListener('click', () => { if (busca.hidden) filtro.tudo = null; abreBusca(); }); $('#fecha-busca').addEventListener('click', () => fechaBusca());

  // ---------- a oferta vence ----------
  $('#simular').addEventListener('click', async () => {
    const segunda = L.somaDias(PRODUTOS.find((p) => p.ate).ate, 1);
    scrollTo({ top: 0, behavior: calmo.matches ? 'auto' : 'smooth' }); if (hoje === segunda) return;
    if (!calmo.matches) {
      await espera(650);
      for (const v of $$('#andares-ofertas .vaga')) { v.classList.add('apagou'); await espera(230); }
      await espera(500);
    }
    hoje = segunda; pintaOfertas(); pintaLista(); $('#volta-hoje').focus({ preventScroll: true });
  });
  $('#volta-hoje').addEventListener('click', () => { hoje = hoje0; pintaOfertas(); pintaLista(); if (!calmo.matches) acende(); $('.marca').focus({ preventScroll: true }); });

  // ---------- visita ----------
  const st = L.status(real, LOJA); $('#status').textContent = st.texto; $('#agora').textContent = st.texto; $$('#status, #agora').forEach((e) => e.classList.toggle('aberta', st.aberta));
  $$('[data-endereco]').forEach((e) => { e.textContent = LOJA.endereco; }); $$('[data-mapa]').forEach((e) => { e.href = LOJA.mapa; });
  const f = (h) => `${L.hora(h[0])} às ${L.hora(h[1])}`;
  const tabela = `<dt>Seg a sex</dt><dd>${f(LOJA.semana[1])}</dd><dt>Sáb e dom</dt><dd>${f(LOJA.semana[6])}</dd>${real.data <= '2026-12-20' ? `<dt>18 a 20/12</dt><dd>${f(LOJA.especiais['2026-12-18'])}</dd>` : ''}`; $$('.horarios').forEach((e) => { e.innerHTML = tabela; });

  estreita.addEventListener('change', () => { pintaOfertas(); if (setorAtual) pintaCorredor(); if (!busca.hidden) procura(); });
  pintaOfertas(); pintaLista();
  const direto = location.hash.match(/^#corredor-([\w-]+)$/); if (direto) vai(direto[1], false);
})();
