// Tela: provador, arara, presente, lojas e sacola. Regras ficam em logica.js
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vibra = (ms = 10) => { if (navigator.vibrate && !calmo) try { navigator.vibrate(ms); } catch { /* bloqueado */ } };
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const peca = (id) => PECAS.find((p) => p.id === id);
  const img = (p, mini) => `assets/images/pecas/${mini ? 'mini/' : ''}${p.id}.webp`;
  const med = (p) => (typeof MEDIDAS !== 'undefined' && MEDIDAS[p.id]) || [800, 800];
  const R = Logica.reais;

  // hoje na loja (aceita ?data=2026-12-20&hora=10 para conferir outros dias)
  const q = new URLSearchParams(location.search);
  const t = Logica.agora(new Date(), FUSO);
  if (/^\d{4}-\d\d-\d\d$/.test(q.get('data') || '')) { t.data = q.get('data'); t.dia = new Date(t.data + 'T12:00:00Z').getUTCDay(); }
  if (q.has('hora')) t.hora = Number(q.get('hora'));
  const promo = Logica.promoAtiva(PROMO, t.data) ? PROMO : null;

  /* ---------- estado guardado no aparelho ---------- */
  const guardar = (k, v) => { try { localStorage.setItem('ponto10-' + k, JSON.stringify(v)); } catch { /* sem armazenamento */ } };
  const ler = (k, padrao) => { try { const v = JSON.parse(localStorage.getItem('ponto10-' + k)); return v ?? padrao; } catch { return padrao; } };
  const est = {
    sacola: Logica.limpar(ler('sacola', []), PECAS),
    loja: LOJAS.some((l) => l.id === ler('loja', '')) ? ler('loja', '') : LOJAS[0].id,
    para: 'mulher', slot: 'cima', foco: null, tam: {},
  };
  est.look = { ...LOOK_INICIAL[est.para] };

  /* ---------- recado rápido ---------- */
  const recado = document.createElement('p'); recado.className = 'recado'; recado.setAttribute('role', 'status'); document.body.append(recado);
  let tRecado; const avisar = (txt) => { recado.textContent = txt; recado.classList.add('ver'); clearTimeout(tRecado); tRecado = setTimeout(() => recado.classList.remove('ver'), 2200); };

  /* ---------- efeitos ---------- */
  // número que conta até o valor novo
  function contar(el, valor) {
    const de = el._v ?? valor; el._v = valor; cancelAnimationFrame(el._q);
    if (calmo || de === valor) { el.textContent = R(valor); return; }
    const t0 = performance.now(); el.classList.remove('mudou'); void el.offsetWidth; el.classList.add('mudou');
    const passo = (agora) => { const k = Math.min(1, (agora - t0) / 420); el.textContent = R(de + (valor - de) * (1 - (1 - k) ** 3)); if (k < 1) el._q = requestAnimationFrame(passo); };
    el._q = requestAnimationFrame(passo);
  }
  const alvoSacola = () => $$('[data-abre-sacola]').find((b) => b.offsetParent !== null);
  // a peça voa até a sacola
  function voar(origem) {
    const alvo = alvoSacola(); if (calmo || !origem || !alvo || !origem.animate) return;
    const a = origem.getBoundingClientRect(), b = alvo.getBoundingClientRect(); if (!a.width) return;
    const c = origem.cloneNode(); c.removeAttribute('id'); c.className = 'voando'; c.alt = '';
    Object.assign(c.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' }); document.body.append(c);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * 0.4}px, ${Math.min(dy * 0.2, -40)}px) scale(.7) rotate(-8deg)`, opacity: 1, offset: 0.45 }, { transform: `translate(${dx}px, ${dy}px) scale(.12) rotate(12deg)`, opacity: 0.4 }], { duration: 650, easing: 'cubic-bezier(.5, 0, .7, .4)' }).onfinish = () => { c.remove(); alvo.classList.remove('recebe'); void alvo.offsetWidth; alvo.classList.add('recebe'); };
  }
  // papel picado quando ganha cupom
  function festa() {
    if (calmo) return; const cx = document.createElement('div'); cx.className = 'festa'; cx.setAttribute('aria-hidden', 'true');
    const cores = ['#ffd200', '#14215a', '#ffffff', '#ffb800', '#22348a'];
    for (let i = 0; i < 34; i++) { const p = document.createElement('i'); p.style.cssText = `left:${(i * 37) % 100}%;background:${cores[i % cores.length]};animation-delay:${(i % 9) * 55}ms;animation-duration:${1300 + (i % 5) * 180}ms;--x:${((i * 53) % 120) - 60}px;--r:${(i % 2 ? 1 : -1) * (300 + (i * 41) % 400)}deg`; cx.append(p); }
    document.body.append(cx); setTimeout(() => cx.remove(), 2600);
  }
  // entra em cena quando aparece na tela
  const olho = calmo || !('IntersectionObserver' in window) ? null : new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('visto'); olho.unobserve(e.target); } }, { rootMargin: '0px 0px -8% 0px' });
  function revelar(raiz = document) { if (!olho) return; $$('.cabide, .loja, .cabeca, .assistente, .ideia', raiz).forEach((el, i) => { if (el.classList.contains('rev') || el.getBoundingClientRect().top < innerHeight) return; el.classList.add('rev'); el.style.setProperty('--i', i % 4); olho.observe(el); }); }

  /* ---------- topo: status ---------- */
  const st = LOJAS.map((l) => Logica.status(t, l));
  const algumaAberta = st.some((s) => s.aberta);
  $('#status').classList.toggle('aberta', algumaAberta);
  $('#status').innerHTML = `<span>${st[0].texto === st[1].texto ? `As duas lojas: ${st[0].texto.toLowerCase()}` : LOJAS.map((l, i) => `${l.nome}: ${st[i].texto.toLowerCase()}`).join(' · ')}</span>`;

  /* ---------- barra do cupom ---------- */
  function barra(el, total) {
    if (!promo) { el.innerHTML = ''; return; }
    const c = Logica.cupom(total, promo.passo); const pct = c.cupons && c.falta === promo.passo ? 100 : ((promo.passo - c.falta) / promo.passo) * 100;
    const txt = c.cupons ? `${c.cupons} ${c.cupons > 1 ? 'cupons' : 'cupom'} do ${promo.nome}! ${c.falta < promo.passo ? `Mais ${R(c.falta)} e ganha outro.` : ''}` : `Faltam ${R(c.falta)} para o cupom do sorteio de ${promo.sorteio}`;
    const ganhou = c.cupons > Number(el.dataset.cupons || 0); el.dataset.cupons = c.cupons;
    if (!el.firstChild) el.innerHTML = '<div class="trilha"><div class="cheio"></div></div><p><img src="assets/images/cenario/cupom.webp" alt="" width="200" height="100"><span></span></p>';
    $('.cheio', el).style.width = Math.max(4, pct) + '%'; $('span', el).textContent = txt;
    el.classList.toggle('ganhou', ganhou);
  }

  /* ---------- provador ---------- */
  const lookEl = $('#look'); let sentido = 0;
  function desenharLook() {
    lookEl.classList.toggle('crianca', est.para === 'crianca');
    const quer = Logica.pecasDoLook(est.look, PECAS); const tem = new Map($$('img', lookEl).filter((i) => !i.classList.contains('sai')).map((i) => [i.dataset.id, i]));
    for (const [id, el] of tem) if (!quer.some((p) => p.id === id)) { el.classList.remove('entra', 'da-dir', 'da-esq'); el.classList.add('sai'); if (sentido) el.classList.add(sentido > 0 ? 'p-esq' : 'p-dir'); setTimeout(() => el.remove(), calmo ? 0 : 300); }
    for (const p of quer) if (!tem.has(p.id)) {
      const [w, h] = med(p); const i = new Image(); i.src = img(p); i.alt = p.nome; i.width = w; i.height = h; i.dataset.id = p.id; i.className = p.slot + (calmo ? '' : ' entra' + (sentido > 0 ? ' da-dir' : sentido < 0 ? ' da-esq' : '')); i.draggable = false; i.tabIndex = 0; i.setAttribute('role', 'button'); i.setAttribute('aria-label', `${p.nome}, ${R(p.preco)}. Ver tamanhos e pôr só esta peça na sacola`); i.addEventListener('animationend', () => i.classList.remove('entra', 'da-dir', 'da-esq'), { once: true }); lookEl.append(i);
    }
    encaixar(); sentido = 0;
    const esp = $('#espelho'); esp.classList.remove('lampejo'); void esp.offsetWidth; if (quer.length) esp.classList.add('lampejo');
    const pf = peca(est.foco); const placa = $('#placa'); placa.classList.toggle('ver', !!pf && Object.values(est.look).includes(pf?.id)); if (pf) placa.innerHTML = `<span>${esc(pf.nome)}</span><b>${R(pf.preco)}</b>`;
    placa.hidden = !placa.classList.contains('ver');
    atualizarResumo();
  }
  $('#placa').onclick = () => { if (est.foco) abrirRapida(est.foco,$('#placa'),null); };
  function aproximar(slot) {
    if (calmo || !est.look[slot] || !$('#espelho').animate) return;
    const esp = $('#espelho');
    const [zoom,y] = {cima:[1.35,27],baixo:[1.25,65],inteira:[1.08,50],pes:[2.1,88]}[slot];
    esp.getAnimations().forEach(a=>a.cancel());
    esp.style.transformOrigin = '50% '+y+'%';
    esp.animate([{scale:1},{scale:zoom,offset:.28},{scale:zoom,offset:.60},{scale:1}],
      {duration:1050,easing:'ease-in-out'});
  }
  // posiciona as peças como num corpo: a de baixo começa um pouco antes de a de cima acabar
  function encaixar() {
    const W = lookEl.clientWidth, H = lookEl.clientHeight; if (!W) return;
    const el = (slot) => $$('img', lookEl).find((i) => i.classList.contains(slot) && !i.classList.contains('sai'));
    const tam = (i, larg, alt) => { const p = peca(i.dataset.id), [w, h] = med(p); const k = Math.min(larg / w, alt / h); return [w * k, h * k]; };
    const pos = (i, top, [w, h]) => Object.assign(i.style, { top: top + 'px', width: w + 'px', height: h + 'px' });
    const c = el('cima'), b = el('baixo'), t = el('inteira'), s = el('pes');
    let fim = 0;
    if (t) { const d = tam(t, W * 0.95, H * (s ? 0.77 : 0.82)); pos(t, 0, d); fim = d[1]; }
    if (c) { const d = tam(c, W * 0.95, H * 0.42); pos(c, 0, d); fim = d[1]; }
    if (b) { const top = c ? fim * 0.82 : H * 0.3; const d = tam(b, W * 0.72, H * (s ? 0.84 : 0.97) - top); pos(b, top, d); }
    if (s) { const d = tam(s, W * 0.72, H * (b ? 0.16 : 0.19)); pos(s, H - d[1], d); }
  }
  addEventListener('resize', encaixar);
  if ('ResizeObserver' in window) new ResizeObserver(encaixar).observe(lookEl);
  function desenharPara() {
    $('#para').innerHTML = PARA.map((p) => `<button class="pilula" type="button" role="radio" aria-checked="${p.id === est.para}" data-para="${p.id}">${p.nome}</button>`).join('');
  }
  function slotsDoPara() { return SLOTS.filter((s) => PECAS.some((p) => p.slot === s.id && Logica.doPublico(p, est.para))); }
  const icones = {
    cima:'M8 3 2 6l2 5 3-1v11h10V10l3 1 2-5-6-3a4 4 0 0 1-8 0Z',
    baixo:'M6 3h12l2 18h-6L12 9l-2 12H4ZM6 6h12',
    inteira:'M8 3h2a2 2 0 0 0 4 0h2l-1 7 5 10q-8 3-16 0l5-10ZM9 10h6',
    pes:'M3 9l5 2 3-4 4 5 6 2v4H3ZM3 15h18M11 11l2-2'
  };
  function desenharSlots() {
    const ss = slotsDoPara(); if (!ss.some((s) => s.id === est.slot)) est.slot = ss[0].id;
    $('#slots').innerHTML = ss.map((s) => `<button class="pilula" type="button" role="tab" aria-selected="${s.id === est.slot}" data-slot="${s.id}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icones[s.id]}"/></svg>${({cima:est.para==='mulher'?'Blusas':'Camisetas',baixo:est.para==='mulher'?'Calças':'Bermudas',inteira:est.para==='mulher'?'Vestidos':'Inteiras',pes:'Calçados'})[s.id]}</button>`).join('');
  }
  function desenharTrilho() {
    const lista = PECAS.filter((p) => p.slot === est.slot && Logica.doPublico(p, est.para));
    $('#trilho').innerHTML = lista.map((p) => `<li><button class="peca-mini" type="button" data-provar="${p.id}" aria-pressed="${Object.values(est.look).includes(p.id)}"><img src="${img(p, true)}" alt="" width="240" height="240" loading="lazy"><span>${esc(p.nome)}</span><b>${R(p.preco)}</b></button></li>`).join('');
  }
  function desenharFoco() {
    const p = peca(est.foco); const el = $('#foco');
    if (!p || !Object.values(est.look).includes(p.id)) { el.innerHTML = '<p class="dica">Toca numa peça da lista para provar. No espelho, toca na peça para ver tamanho e preço e levar só ela.</p>'; return; }
    const tams = Logica.tamanhos(p.tamanhos);
    if (tams.length === 1 && !est.tam[p.id]) est.tam[p.id] = tams[0];
    el.innerHTML = `<div class="meta"><h3>${esc(p.nome)}</h3><span class="preco">${R(p.preco)}</span></div>
      <div class="tams" role="group" aria-label="Tamanho de ${esc(p.nome)}">${tams.map((x) => `<button class="tam" type="button" data-tam="${esc(x)}" aria-pressed="${est.tam[p.id] === x}">${esc(x)}</button>`).join('')}</div>
      <a href="https://www.instagram.com/p/${p.post}/" target="_blank" rel="noopener">Ver o post da loja</a>`;
  }
  function tudo() { desenharPara(); desenharSlots(); desenharTrilho(); desenharFoco(); desenharLook(); }

  $('#para').addEventListener('click', (e) => {
    const b = e.target.closest('[data-para]'); if (!b || b.dataset.para === est.para) return;
    est.para = b.dataset.para; est.look = { ...LOOK_INICIAL[est.para] }; est.foco = null; vibra(); tudo(); $('#para [aria-checked="true"]').focus({preventScroll:true});
  });
  $('#slots').addEventListener('click', (e) => { const b = e.target.closest('[data-slot]'); if (!b) return; est.slot = b.dataset.slot; vibra(); desenharSlots(); desenharTrilho(); $('#trilho').scrollLeft=0;
    $('#slots [aria-selected="true"]').focus({preventScroll:true}); aproximar(est.slot); });
  function provar(id) {
    const p = peca(id); const antes = Object.values(est.look).includes(id);
    est.look = Logica.vestir(est.look, p); est.foco = antes ? null : id; vibra();
    desenharTrilho(); desenharFoco(); desenharLook(); aproximar(p.slot);
    const b = $(`[data-provar="${id}"]`), tr = $('#trilho'); if (b && tr.scrollWidth > tr.clientWidth) tr.scrollTo({ left: b.offsetLeft - tr.clientWidth / 2 + b.offsetWidth / 2, behavior: calmo ? 'auto' : 'smooth' });
  }
  // setas e deslizar no espelho trocam a peça do tipo escolhido
  function trocar(passo) {
    if (!document.body.classList.contains('aberto')) return;
    const lista = PECAS.filter((p) => p.slot === est.slot && Logica.doPublico(p, est.para)); const atual = lista.find((p) => Object.values(est.look).includes(p.id));
    const id = Logica.vizinha(lista, atual?.id, passo); if (!id || id === atual?.id) return;
    sentido = passo; document.body.classList.add('deslizou'); provar(id);
  }
  $('#ant').addEventListener('click', () => trocar(-1)); $('#prox').addEventListener('click', () => trocar(1));
  // tocar na peça do espelho abre tamanho e preço e põe só ela na sacola
  let arrastou = 0;
  const abrirDoEspelho = (i) => { if (!i || i.classList.contains('sai') || performance.now() - arrastou < 350) return; est.foco = i.dataset.id; abrirRapida(i.dataset.id, i, null); };
  lookEl.addEventListener('click', (e) => abrirDoEspelho(e.target.closest('img')));
  lookEl.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirDoEspelho(e.target.closest('img')); } });
  { let p0 = null; const palco = $('#palco');
    palco.addEventListener('pointerdown', (e) => { p0 = e.target.closest('button') ? null : [e.clientX, e.clientY]; });
    palco.addEventListener('pointermove', (e) => {
      if (!p0 || calmo || !document.body.classList.contains('fechado')) return;
      const dx = Math.abs(e.clientX-p0[0]);
      if (dx < 4) return;
      palco.setPointerCapture(e.pointerId);
      palco.style.setProperty('--puxar',Math.min(dx,palco.clientWidth/2)+'px');
      palco.classList.add('arrastando');
    });
    palco.addEventListener('pointerup', (e) => { palco.classList.remove('arrastando'); if (!p0) return; const dx = e.clientX - p0[0], dy = e.clientY - p0[1]; p0 = null; if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.4) { arrastou = performance.now(); if (document.body.classList.contains('fechado')) return $('#abrir').click(); trocar(dx < 0 ? 1 : -1); } });
    palco.addEventListener('pointercancel', () => { palco.classList.remove('arrastando'); p0 = null; });
    palco.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') trocar(-1); if (e.key === 'ArrowRight') trocar(1); }); }
  $('#trilho').addEventListener('click', (e) => { const b = e.target.closest('[data-provar]'); if (b) { provar(b.dataset.provar); $('[data-provar="'+b.dataset.provar+'"]').focus({preventScroll:true}); } });
  $('#foco').addEventListener('click', (e) => { const b = e.target.closest('[data-tam]'); if (!b) return; est.tam[est.foco] = b.dataset.tam; vibra(); desenharFoco(); });
  function levarLook() {
    const ps = resumo().novas; if (!ps.length) return;
    $$('img', lookEl).filter((i) => ps.some((p) => p.id === i.dataset.id)).forEach((i, n) => setTimeout(() => voar(i), n * 110));
    for (const p of ps) est.sacola = Logica.por(est.sacola, p.id, est.tam[p.id] || '');
    vibra(16); mudouSacola(); avisar(ps.length > 1 ? `Look com ${ps.length} peças na sacola` : 'Peça na sacola');
  }
  // O total sempre descreve o espelho. A ação mostra apenas o adicional.
  const painel = $('#painel'), opcoes = $('#opcoes');
  let limite = 0, salvos = Logica.validarSalvos(ler('looks', []), PECAS);
  const resumo = () => Logica.resumoLook(est.look, PECAS, est.sacola);
  const curto = n => R(n).replace(',00','');
  const salvo = () => salvos.findIndex(i => i.para === est.para &&
    SLOTS.every(s => i.look[s.id] === est.look[s.id]));
  function atualizarResumo() {
    const {total, adicional, previsto, novas} = resumo();
    contar($('#total-look'), total);
    barra($('#barra-look'), previsto);
    const saldo = limite - total;
    $('#saldo').textContent = !limite ? 'Total do look' : saldo < 0 ? 'Passou ' + curto(-saldo) : saldo ? 'Sobram ' + curto(saldo) : 'Na medida';
    $('#limite').textContent = !limite ? 'Meu orçamento' : (saldo < 0 ? 'Ajustar a ' : 'Até ') + curto(limite);
    $('#limite').classList.toggle('excedeu', limite > 0 && saldo < 0);
    $('#salvos').textContent = 'Meus looks' + (salvos.length ? ' · ' + salvos.length : '');
    $('#salvar').disabled = !total;
    $('#salvar').setAttribute('aria-pressed', salvo() >= 0);
    const botao = $('#levar-look');
    botao.disabled = !total;
    botao.textContent = !total ? 'Escolhe peças' : !novas.length ? 'Ver sacola' :
      adicional < total ? 'Adicionar ' + curto(adicional) : 'Pôr na sacola';
  }

  function mostrarPainel(titulo, html) {
    $('#painel-titulo').textContent = titulo;
    opcoes.innerHTML = html;
    if (!painel.open) painel.showModal();
    painel.scrollTop = 0;
  }
  function cartao(look, indice, comparar) {
    const ps = Logica.pecasDoLook(look, PECAS);
    const fotos = ps.map(p=>'<img src="'+img(p,true)+'" alt="">').join('');
    return `<article class="combinacao"><div>${fotos}</div>
      <strong>${R(Logica.resumoLook(look,PECAS,[]).total)}</strong>
      <small>${ps.map(p=>esc(p.nome)).join(' + ')}</small>
      <button class="pilula" data-usar="${indice}">Provar</button>
      ${comparar ? `<button data-enviar="${indice}">Compartilhar</button><button data-remover="${indice}">Remover</button>` : ''}</article>`;
  }
  let ideias = [];
  function orcamento() {
    const atual = resumo().total;
    const lista = Logica.combinar(PECAS,est.para,limite);
    ideias = [];
    // Alternar silhuetas e evitar três variações quase iguais.
    for (const look of lista) {
      if (!ideias.some(i=>i.inteira === look.inteira && i.baixo === look.baixo && i.pes === look.pes)) ideias.push(look);
      if (ideias.length === 3) break;
    }
    for (const look of lista) if (ideias.length < 3 && !ideias.includes(look)) ideias.push(look);
    mostrarPainel('Quanto tu quer gastar?', `
      <div class="limites">${[30,50,75,100].map(n=>`<button class="pilula" data-limite="${n}" aria-pressed="${limite===n}">${curto(n)}</button>`).join('')}</div>
      <p>Look atual · <b>${R(atual)}</b></p>
      ${limite ? `<progress aria-label="Orçamento usado" max="${limite}" value="${Math.min(atual,limite)}"></progress>
      <p>${atual>limite?'Acima do orçamento em '+R(atual-limite):'Disponível · '+R(limite-atual)}</p>
      <div class="comparar">${ideias.map((look,k)=>cartao(look,k,false)).join('')}</div>
      <button class="voltar" data-limite="0">Retirar limite</button>` : '<p>Escolhe um valor para ver combinações. Tu pode trocar as peças depois.</p>'}`);
  }
  function comparar() {
    mostrarPainel('Meus looks', salvos.length ?
      '<div class="comparar">'+salvos.map((i,k)=>cartao(i.look,k,true)).join('')+'</div><p>Os looks ficam neste navegador.</p>' :
      '<p>Usa o coração para guardar até três looks e comparar aqui.</p>');
  }
  $('#limite').onclick = orcamento;
  $('#salvos').onclick = comparar;
  $('#salvar').onclick = () => {
    if (salvo() >= 0) return comparar();
    if (salvos.length >= 3) {
      comparar();
      opcoes.querySelector('p').textContent = 'Já tens três looks. Remove um para guardar outro.';
      return;
    }
    salvos.push({para:est.para,look:{...est.look}});
    guardar('looks',salvos);
    atualizarResumo();
    avisar('Look salvo · '+salvos.length+' de 3');
  };
  opcoes.onclick = async e => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if ('limite' in d) {
      limite = Number(d.limite);
      atualizarResumo();
      if (!limite) return painel.close();
      orcamento();
      $('[aria-pressed="true"]',opcoes).focus();
    } else if ('remover' in d) {
      salvos.splice(Number(d.remover),1);
      guardar('looks',salvos);
      atualizarResumo();
      comparar();
      $('[data-fecha]',painel).focus();
    } else if ('usar' in d) {
      const item = $('.limites',opcoes) ? {para:est.para,look:ideias[d.usar]} : salvos[d.usar];
      est.para = item.para;
      est.look = {...item.look};
      est.slot = Object.keys(est.look)[0];
      est.foco = null;
      painel.close();
      entrar();
      tudo();
      $('#trilho').scrollLeft = 0;
    } else if ('enviar' in d) {
      const ps = Logica.pecasDoLook(salvos[d.enviar].look,PECAS);
      const texto = ['O que tu acha deste look da Ponto 10? (Site conceito)', ...ps.map(p=>p.nome+' · '+R(p.preco)+' https://www.instagram.com/p/'+p.post+'/'), 'Total estimado · '+R(ps.reduce((v,p)=>v+p.preco,0))].join('\n');
      if (navigator.share) {
        try { await navigator.share({text:texto}); return; }
        catch (err) { if (err.name === 'AbortError') return; }
      }
      window.open('https://wa.me/?text='+encodeURIComponent(texto),'_blank','noopener');
    } else if ('confirmar' in d) {
      for (const select of $$('select',opcoes)) est.tam[select.dataset.id] = select.value;
      painel.close();
      levarLook();
      abrirSacola();
    }
  };
  $('#levar-look').onclick = () => {
    const {novas,adicional} = resumo();
    if (!novas.length) return abrirSacola();
    mostrarPainel('Tamanhos do look',novas.map(p=>`<label class="escolher"><img src="${img(p,true)}" alt=""><span>${esc(p.nome)} · ${curto(p.preco)}
      <select data-id="${p.id}"><option value="">Combinar com a loja</option>${Logica.tamanhos(p.tamanhos).map(t=>`<option${est.tam[p.id]===t?' selected':''}>${esc(t)}</option>`).join('')}</select></span></label>`).join('')+
      '<button class="principal" data-confirmar>Adicionar · '+R(adicional)+'</button>');
  };

  $('#controles').addEventListener('click', (e) => {
    if (e.target.closest('button') && document.body.classList.contains('fechado')) {
      entrar();
      desenharLook();
    }
  }, true);
  function entrar() {
    document.body.classList.replace('fechado','aberto');
    $('.abertura').inert = true;
    $('#provador').scrollIntoView({behavior:'instant'});
    atualizarModo();
  }
  function atualizarModo() {
    const pv = $('#provador').getBoundingClientRect();
    document.body.classList.toggle('no-provador', document.body.classList.contains('aberto') && pv.bottom > innerHeight * .55);
  }
  $('#abrir').onclick = () => {
    entrar();
    vibra(20);
    desenharLook();
    $('#para [aria-checked="true"]').focus({preventScroll:true});
  };
  let frame = 0;
  addEventListener('scroll', () => {
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0;
      atualizarModo();
      for (const el of $$('.rev:not(.visto)')) if (el.getBoundingClientRect().top < innerHeight * .95) el.classList.add('visto');
    });
  });
  addEventListener('resize', atualizarModo);
  if (location.hash && location.hash !== '#provador') {
    document.body.classList.replace('fechado','aberto');
    $('.abertura').inert = true;
  }

  /* ---------- arara ---------- */
  const FILTROS = [
    { id: 'tudo', nome: 'Tudo', f: () => true },
    { id: 'feminino', nome: 'Feminino', f: (p) => p.publico.includes('mulher') && !p.plus && p.slot !== 'pes' },
    { id: 'plus', nome: 'Plus size', f: (p) => p.plus },
    { id: 'masculino', nome: 'Masculino', f: (p) => p.publico.includes('homem') && p.slot !== 'pes' },
    { id: 'infantil', nome: 'Infantil', f: (p) => Logica.doPublico(p, 'crianca') && p.slot !== 'pes' },
    { id: 'calcados', nome: 'Calçados', f: (p) => p.slot === 'pes' },
  ];
  const TETOS = [0, 15, 20, 25];
  let filtro = 'tudo', teto = 0;
  const filtroInicial = (location.hash.match(/^#arara-(\w+)/) || [])[1]; if (FILTROS.some((f) => f.id === filtroInicial)) filtro = filtroInicial;
  function desenharArara() {
    $('#filtros').innerHTML = FILTROS.map((f) => `<button class="pilula" type="button" data-filtro="${f.id}" aria-pressed="${f.id === filtro}">${f.nome} <small>${PECAS.filter(f.f).length}</small></button>`).join('');
    $('#precos').innerHTML = TETOS.map((x) => `<button class="pilula" type="button" data-teto="${x}" aria-pressed="${x === teto}">${x ? `Até ${R(x).replace(',00', '')}` : 'Qualquer preço'}</button>`).join('');
    const ff = FILTROS.find((f) => f.id === filtro).f; const lista = PECAS.filter((p) => ff(p) && (!teto || p.preco <= teto)).sort((a, b) => a.preco - b.preco);
    $('#contagem').textContent = `${lista.length} ${lista.length === 1 ? 'peça' : 'peças'}`;
    $('#grade').innerHTML = lista.map((p) => `<li><article class="cabide">
      <div class="foto"><img src="${img(p, true)}" alt="${esc(p.nome)}" width="240" height="240" loading="lazy"></div>
      <div class="etiqueta" aria-hidden="true"><img src="assets/images/cenario/etiqueta.webp" alt="" width="200" height="300" loading="lazy"><b><small>R$</small>${p.preco.toFixed(0)}</b></div>
      <h3>${esc(p.nome)}</h3><p class="tam-txt">Tam. ${esc(p.tamanhos)} · <strong>${R(p.preco)}</strong></p>
      <div class="acoes"><button type="button" data-provar-arara="${p.id}">Provar</button><button type="button" class="sacolar" data-sacolar="${p.id}">Sacola</button></div>
    </article></li>`).join('');
    revelar($('#grade'));
  }
  $('#filtros').addEventListener('click', (e) => { const b = e.target.closest('[data-filtro]'); if (!b) return; filtro = b.dataset.filtro; vibra(); desenharArara(); });
  $('#precos').addEventListener('click', (e) => { const b = e.target.closest('[data-teto]'); if (!b) return; teto = +b.dataset.teto; vibra(); desenharArara(); });
  $('#grade').addEventListener('click', (e) => {
    const s = e.target.closest('[data-sacolar]');
    if (s) { abrirRapida(s.dataset.sacolar, $('img', s.closest('.cabide')), s); return; }
    const pv = e.target.closest('[data-provar-arara]'); if (!pv) return;
    provarNoProvador(pv.dataset.provarArara);
  });
  function provarNoProvador(id) {
    const p = peca(id);
    est.para = p.publico.includes('mulher') ? 'mulher' : p.publico.includes('homem') ? 'homem' : 'crianca';
    if (!Logica.pecasDoLook(est.look, PECAS).every((x) => Logica.doPublico(x, est.para))) est.look = {};
    est.slot = p.slot; entrar();
    if (!Object.values(est.look).includes(p.id)) est.look = Logica.vestir(est.look, p); est.foco = p.id;
    tudo();
  }

  /* ---------- presente: lista de Natal ---------- */
  const QUEM = [['mulher', 'Mulher'], ['homem', 'Homem'], ['menina', 'Menina'], ['menino', 'Menino'], ['bebe', 'Bebê']];
  const QUANTO = [[20, 'Até R$ 20', 'lembrancinha ou amigo secreto'], [35, 'Até R$ 35', 'uma peça caprichada'], [60, 'Até R$ 60', 'dá para um conjunto']];
  const pres = { quem: null, nome: '', tam: null, quanto: null, feito: null };
  let lista = ler('presentes', []).filter((p) => p && typeof p.nome === 'string' && Array.isArray(p.itens));
  const rotulo = () => pres.nome || QUEM.find((x) => x[0] === pres.quem)[1].toLowerCase();
  function desenharLista() {
    const el = $('#lista-natal'); el.hidden = !lista.length;
    const total = lista.reduce((s, p) => s + p.total, 0);
    el.innerHTML = lista.length ? `<li class="lista-titulo"><b>Tua lista de Natal</b><span>${lista.length} ${lista.length > 1 ? 'presentes' : 'presente'} · ${R(total)}</span></li>` + lista.map((p, k) => `<li><img src="${img(peca(p.itens[0].id), true)}" alt="" width="240" height="240"><p><b>${esc(p.nome)}</b><span>${esc(p.pecas)}</span></p><strong>${R(p.total)}</strong><button type="button" data-tira="${k}" aria-label="Tirar o presente de ${esc(p.nome)}">×</button></li>`).join('') : '';
  }
  function podarLista() { const n = lista.length; lista = lista.filter((p) => p.itens.every((i) => peca(i.id) && est.sacola.some((s) => s.id === i.id))); if (lista.length !== n) guardar('presentes', lista); desenharLista(); }
  function desenharPresente() {
    const n = pres.feito ? 4 : !pres.quem ? 1 : pres.tam === null ? 2 : !pres.quanto ? 3 : 4; $$('.passos i').forEach((p, i) => p.classList.toggle('feito', i < n));
    const el = $('#passo'); const volta = '<button class="voltar" type="button" data-volta>← Voltar</button>';
    if (pres.feito) { el.innerHTML = `<div class="resolvido"><div class="caixa fechada" aria-hidden="true"><i></i><b></b></div><h3>Presente para ${esc(pres.feito.nome)}: resolvido</h3><p>${esc(pres.feito.pecas)} · <strong>${R(pres.feito.total)}</strong>. Já está na sacola e a loja fica sabendo que é presente.</p><div class="resolvido-botoes"><button class="principal" type="button" data-recomeca>Presentear mais alguém</button><button class="secundario" type="button" data-ver-sacola>Ver sacola</button></div></div>`; return; }
    if (!pres.quem) { el.innerHTML = `<h3>${lista.length ? 'Quem é o próximo?' : 'É para quem?'}</h3><label class="campo-nome">Como tu chamas essa pessoa? <small>(opcional)</small><input id="pres-nome" type="text" maxlength="24" autocomplete="off" placeholder="Mãe, tio João, amigo secreto" value="${esc(pres.nome)}"></label><div class="opcoes">${QUEM.map(([id, nome]) => `<button class="opcao" type="button" data-quem="${id}">${nome}</button>`).join('')}</div>`; return; }
    if (pres.tam === null) { const ts = Logica.tamanhosDoPublico(PECAS, pres.quem); el.innerHTML = `<h3>Qual tamanho ${pres.nome ? esc(pres.nome) + ' usa' : 'usa'}?</h3><div class="tams">${ts.map((x) => `<button class="tam" type="button" data-ptam="${esc(x)}">${esc(x)}</button>`).join('')}</div><button class="opcao nao-sei" type="button" data-ptam=""><span>Não sei o tamanho<small>mostra tudo; a loja ajuda a acertar</small></span></button>${volta}`; return; }
    if (!pres.quanto) { el.innerHTML = `<h3>Quanto queres gastar?</h3><div class="opcoes">${QUANTO.map(([v, nome, d]) => `<button class="opcao" type="button" data-quanto="${v}"><span>${nome}<small>${d}</small></span></button>`).join('')}</div>${volta}`; return; }
    const r = Logica.presente(PECAS.filter((p) => Logica.serve(p, pres.tam)), pres.quem, pres.quanto);
    if (!r) { el.innerHTML = `<h3>Não achamos peça ${pres.tam ? 'no tamanho ' + esc(pres.tam) + ' ' : ''}nessa faixa</h3><p>A arara muda todo dia. Tenta outro valor ou chama a loja no WhatsApp que eles ajudam.</p>${volta}`; return; }
    const card = (rot, ps, total, i) => `<article class="ideia" style="--n:${i}"><div class="fotos${ps.length > 1 ? ' duas' : ''}">${ps.map((p) => `<img src="${img(p, true)}" alt="" width="240" height="240" loading="lazy">`).join('')}</div><div><span class="rotulo">${rot}</span><h4>${ps.map((p) => esc(p.nome)).join(' + ')}</h4><p class="cabe">${pres.tam ? `Tem no ${esc(pres.tam)}` : ps.map((p) => 'Tam. ' + esc(p.tamanhos)).join(' · ')}</p><div class="linha"><b>${R(total)}</b><span class="dupla"><button type="button" class="ver" data-prova="${ps[0].id}">Provar</button><button type="button" data-leva="${ps.map((p) => p.id).join(',')}">É esse!</button></span></div></div></article>`;
    el.innerHTML = `<div class="abre-caixa" aria-hidden="true"><div class="caixa"><i></i><b></b></div></div><h3>Três ideias para ${esc(rotulo())}</h3><div class="ideias revela">
      ${card('Peça principal', [r.principal], r.principal.preco, 0)}
      ${r.conta ? card('Mais em conta', [r.conta], r.conta.preco, 1) : ''}
      ${r.combo ? card('Para impressionar', r.combo.pecas, r.combo.total, 2) : ''}</div>
      <button class="voltar" type="button" data-volta>← Mudar o valor</button>`;
  }
  $('#passo').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; vibra();
    if (b.dataset.quem) { pres.nome = ($('#pres-nome')?.value || '').trim().slice(0, 24); pres.quem = b.dataset.quem; if (!Logica.tamanhosDoPublico(PECAS, pres.quem).length) pres.tam = ''; }
    else if ('ptam' in b.dataset) pres.tam = b.dataset.ptam;
    else if (b.dataset.quanto) pres.quanto = +b.dataset.quanto;
    else if ('volta' in b.dataset) { if (pres.quanto) pres.quanto = null; else if (pres.tam !== null && Logica.tamanhosDoPublico(PECAS, pres.quem).length) pres.tam = null; else { pres.tam = null; pres.quem = null; } }
    else if ('recomeca' in b.dataset) Object.assign(pres, { quem: null, nome: '', tam: null, quanto: null, feito: null });
    else if ('verSacola' in b.dataset) { abrirSacola(); return; }
    else if (b.dataset.prova) { provarNoProvador(b.dataset.prova); return; }
    else if (b.dataset.leva) {
      const ps = b.dataset.leva.split(',').map(peca); const itens = ps.map((p) => ({ id: p.id, tam: pres.tam && Logica.tamanhos(p.tamanhos).includes(pres.tam) ? pres.tam : (Logica.tamanhos(p.tamanhos).length === 1 ? Logica.tamanhos(p.tamanhos)[0] : '') }));
      for (const i of itens) est.sacola = Logica.por(est.sacola, i.id, i.tam);
      $$('img', b.closest('.ideia')).forEach((i, n) => setTimeout(() => voar(i), n * 110));
      pres.feito = { nome: pres.nome || QUEM.find((x) => x[0] === pres.quem)[1], pecas: ps.map((p) => p.nome).join(' + '), total: ps.reduce((s, p) => s + p.preco, 0), itens };
      lista.push(pres.feito); guardar('presentes', lista); vibra([10, 30, 16]); mudouSacola();
    }
    desenharPresente(); revelar($('#passo')); $('#passo button, #passo input')?.focus({ preventScroll: true });
  });
  $('#lista-natal').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tira]'); if (!b) return; const p = lista[+b.dataset.tira]; if (!p) return;
    lista.splice(+b.dataset.tira, 1); guardar('presentes', lista); for (const i of p.itens) est.sacola = Logica.por(est.sacola, i.id, i.tam, -1);
    if (pres.feito === p) Object.assign(pres, { quem: null, nome: '', tam: null, quanto: null, feito: null });
    mudouSacola(); desenharPresente(); avisar(`Presente de ${p.nome} saiu da lista`);
  });

  /* ---------- lojas ---------- */
  const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  function desenharLojas() {
    $('#cartoes-loja').innerHTML = LOJAS.map((l, i) => {
      const dias = Array.from({ length: 7 }, (_, n) => { const d = Logica.proximoDia(t.data, n); const w = (t.dia + n) % 7; const h = Logica.horarioDo(l, d, w); return `<li${n ? '' : ' class="hoje"'}><span>${n ? DIAS[w] : 'Hoje'} ${d.slice(8, 10)}/${d.slice(5, 7)}</span><span>${h ? `${Logica.hora(h[0])} às ${Logica.hora(h[1])}` : 'Fechada'}</span></li>`; }).join('');
      return `<article class="loja"><div class="loja-topo"><h3>${l.nome}</h3><span class="estado${st[i].aberta ? ' aberta' : ''}">${st[i].texto}</span></div><div class="loja-corpo">
        <p>${esc(l.endereco)}</p>
        ${l.google ? `<a class="nota-google" href="${l.mapa}" target="_blank" rel="noopener">${String(l.google.nota).replace('.', ',')} <span aria-hidden="true">★★★★★</span> ${l.google.avaliacoes} avaliações no Google</a>` : ''}
        <ul class="horas" aria-label="Horários dos próximos dias">${dias}</ul>
        <div class="loja-botoes"><a class="mapa" href="${l.mapa}" target="_blank" rel="noopener">Como chegar</a><a class="zap" href="${Logica.link(l.whatsapp, 'Oi! Vi o site e queria tirar uma dúvida.')}" target="_blank" rel="noopener">WhatsApp</a></div>
        <p class="nota">Horários de dezembro do post da loja; domingo comum a confirmar.</p>
      </div></article>`;
    }).join('');
  }

  /* ---------- sacola ---------- */
  const folha = $('#sacola'); let cuponsAntes = null;
  function mudouSacola() {
    if (promo) { const c = Logica.cupom(Logica.total(Logica.linhas(est.sacola, PECAS)), promo.passo).cupons; if (cuponsAntes !== null && c > cuponsAntes) { festa(); vibra([12, 40, 12]); setTimeout(() => avisar(`Ganhou ${c > 1 ? c + ' cupons' : '1 cupom'} do ${promo.nome}!`), 700); } cuponsAntes = c; }
    guardar('sacola', est.sacola); const n = est.sacola.reduce((s, i) => s + i.qtd, 0);
    $$('.conta').forEach((c) => { c.hidden = !n; if (Number(c.textContent) !== n) { c.textContent = n; c.classList.remove('pula'); void c.offsetWidth; c.classList.add('pula'); } });
    podarLista(); desenharLook(); if (folha.open) desenharSacola();
  }
  function desenharSacola() {
    const l = Logica.linhas(est.sacola, PECAS); const loja = LOJAS.find((x) => x.id === est.loja);
    folha.classList.toggle('vazia', !l.length);
    $('#itens').innerHTML = l.map((i, k) => { const p = peca(i.id); const tams = Logica.tamanhos(p.tamanhos); return `<li class="item"><img src="${img(p, true)}" alt="" width="240" height="240"><div><h3>${esc(p.nome)}</h3>
      <select data-k="${k}"${i.tam ? '' : ' class="falta"'} aria-label="Tamanho de ${esc(p.nome)}"><option value="">Escolhe o tamanho</option>${tams.map((x) => `<option${x === i.tam ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></div>
      <div class="qtd"><b>${R(i.valor)}</b><div class="passos-qtd"><button type="button" data-k="${k}" data-d="-1" aria-label="Tirar uma">−</button><span>${i.qtd}</span><button type="button" data-k="${k}" data-d="1" aria-label="Mais uma">+</button></div></div></li>`; }).join('');
    $('#escolha-loja').innerHTML = LOJAS.map((x) => `<button class="pilula" type="button" role="radio" aria-checked="${x.id === est.loja}" data-loja="${x.id}">${x.nome}<small>${esc(x.endereco.split(',').slice(0, 2).join(','))}</small></button>`).join('');
    contar($('#total-sacola'), Logica.total(l));
    const sem = Logica.semTamanho(est.sacola); const ft = $('#falta-tam'); ft.hidden = !sem; ft.textContent = sem ? `${sem > 1 ? 'Faltam ' + sem + ' tamanhos' : 'Falta 1 tamanho'}. Pode mandar assim: a loja combina contigo.` : '';
    $('#pedir').lastChild.textContent = `Reservar na ${loja.nome}`;
    barra($('#barra-sacola'), Logica.total(l));
    $('#pedir').href = Logica.link(loja.whatsapp, Logica.texto(l, loja, promo, lista));
  }
  $('#itens').addEventListener('change', (e) => { const s = e.target.closest('select'); if (!s) return; const i = est.sacola[+s.dataset.k]; const resto = est.sacola.filter((_, k) => k !== +s.dataset.k); est.sacola = Logica.limpar([...resto.slice(0, +s.dataset.k), { ...i, tam: s.value }, ...resto.slice(+s.dataset.k)], PECAS); mudouSacola(); });
  $('#itens').addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (!b) return; const i = est.sacola[+b.dataset.k]; est.sacola = Logica.por(est.sacola, i.id, i.tam, +b.dataset.d); vibra(); mudouSacola(); $(`#itens [data-k="${b.dataset.k}"][data-d="${b.dataset.d}"]`)?.focus(); });
  $('#escolha-loja').addEventListener('click', (e) => { const b = e.target.closest('[data-loja]'); if (!b) return; est.loja = b.dataset.loja; guardar('loja', est.loja); vibra(); desenharSacola(); });
  function abrirSacola() { if ($('#rapida').open) $('#rapida').close(); desenharSacola(); if (!folha.open) folha.showModal(); }
  $$('[data-abre-sacola]').forEach((b) => b.addEventListener('click', abrirSacola));
  function fechar(d) { if (!d.open) return; if (calmo || innerWidth >= 960) { d.close(); return; } d.classList.add('fechando'); setTimeout(() => { d.classList.remove('fechando'); d.close(); }, 240); }
  for (const d of $$('dialog.folha')) {
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-fecha]')) fechar(d); });
    d.addEventListener('cancel', (e) => { e.preventDefault(); fechar(d); });
    // arrastar a pega para baixo fecha
    let y0 = null; const pega = $('.pega', d);
    pega.addEventListener('pointerdown', (e) => { y0 = e.clientY; pega.setPointerCapture(e.pointerId); });
    pega.addEventListener('pointermove', (e) => { if (y0 !== null) d.style.transform = `translateY(${Math.max(0, e.clientY - y0)}px)`; });
    pega.addEventListener('pointerup', (e) => { const dy = e.clientY - y0; y0 = null; d.style.transform = ''; if (dy > 80) fechar(d); });
  }

  /* ---------- compra rápida: escolhe o tamanho num toque ---------- */
  const rapida = $('#rapida'); const rp = { id: null, tam: '', origem: null, botao: null };
  function abrirRapida(id, origem, botao) {
    const p = peca(id); const tams = Logica.tamanhos(p.tamanhos); Object.assign(rp, { id, tam: tams.length === 1 ? tams[0] : (est.tam[id] || ''), origem, botao });
    $('#rapida-img').src = img(p); $('#rapida-nome').textContent = p.nome; $('#rapida-preco').textContent = R(p.preco);
    $('#rapida-tams').innerHTML = tams.map((x) => `<button class="tam" type="button" data-tam="${esc(x)}" aria-pressed="${rp.tam === x}">${esc(x)}</button>`).join('');
    $('#rapida-por').setAttribute('aria-disabled', rp.tam ? 'false' : 'true'); $('#rapida-por').textContent = rp.tam ? `Pôr na sacola · ${R(p.preco)}` : 'Escolhe o tamanho';
    rapida.showModal();
  }
  $('#rapida-tams').addEventListener('click', (e) => { const b = e.target.closest('[data-tam]'); if (!b) return; rp.tam = b.dataset.tam; vibra(); $$('#rapida-tams .tam').forEach((x) => x.setAttribute('aria-pressed', x === b)); $('#rapida-por').setAttribute('aria-disabled', 'false'); $('#rapida-por').textContent = `Pôr na sacola · ${R(peca(rp.id).preco)}`; });
  function porRapida(tam) {
    est.tam[rp.id] = tam || est.tam[rp.id]; est.sacola = Logica.por(est.sacola, rp.id, tam); vibra(16); voar($('#rapida-img'));
    const b = rp.botao; if (b) { b.classList.add('foi'); b.textContent = 'Na sacola'; setTimeout(() => { b.classList.remove('foi'); b.textContent = 'Sacola'; }, 1600); }
    fechar(rapida); mudouSacola(); avisar(tam ? `Na sacola, tamanho ${tam}` : 'Na sacola. A loja combina o tamanho.');
  }
  $('#rapida-por').addEventListener('click', () => { if (rp.tam) porRapida(rp.tam); });
  $('#rapida-sem').addEventListener('click', () => porRapida(''));

  /* aba acesa conforme a parte da página */
  if ('IntersectionObserver' in window) {
    const abas = $$('.abas a'); const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) abas.forEach((a) => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + e.target.id)); }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section').forEach((sec) => io.observe(sec));
  }

  /* ---------- começar ---------- */
  atualizarModo(); tudo(); desenharArara(); desenharPresente(); desenharLojas(); mudouSacola(); revelar();
  lookEl.innerHTML = ''; // o look só aparece quando a cortina abre
  if (document.body.classList.contains('aberto')) desenharLook();
})();
