(function () {
  'use strict';
  const D = window.AliancaDados;
  const L = window.AliancaLogica;
  const A = window.AliancaArte;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const SAI = 'cubic-bezier(0.23, 1, 0.32, 1)';
  const porId = new Map(D.itens.map((i) => [i.id, i]));

  function treme(ms) { if (!calmo.matches && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(ms); }

  /* ---------- Abertura ---------- */
  const intro = $('#intro');
  intro.addEventListener('pointerdown', () => intro.classList.add('pulou'));
  intro.addEventListener('animationend', (e) => { if (e.target === intro) intro.remove(); });

  /* ---------- Status da loja ---------- */
  function atualizaStatus() {
    const s = L.statusLoja(new Date(), D.horarios);
    const el = $('[data-status]');
    el.classList.toggle('aberto', s.aberto);
    $('span', el).textContent = s.texto;
    $$('#horas li').forEach((li) => {
      const hoje = Number(li.dataset.dia) === s.dia;
      li.classList.toggle('hoje', hoje);
      if (hoje) li.setAttribute('aria-current', 'date'); else li.removeAttribute('aria-current');
    });
  }
  atualizaStatus();
  setInterval(atualizaStatus, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) atualizaStatus(); });

  /* ---------- Gergelim voando ---------- */
  function estoura(x, y, n) {
    if (calmo.matches) return;
    for (let i = 0; i < (n || 12); i++) {
      const g = document.createElement('i');
      g.className = 'gergelim';
      g.style.left = x + 'px';
      g.style.top = y + 'px';
      document.body.appendChild(g);
      const ang = Math.random() * Math.PI * 2;
      const r = 50 + Math.random() * 80;
      const dx = Math.cos(ang) * r;
      const dy = Math.sin(ang) * r - 40;
      g.animate([
        { transform: 'translate(-50%,-50%) rotate(0)', opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) rotate(${ang * 120}deg)`, opacity: 1, offset: 0.6, easing: 'ease' },
        { transform: `translate(${dx * 1.15}px, ${dy + 70}px) rotate(${ang * 200}deg)`, opacity: 0 }
      ], { duration: 620 + Math.random() * 260, easing: SAI }).onfinish = () => g.remove();
    }
  }
  function estouraEm(el) { const r = el.getBoundingClientRect(); estoura(r.left + r.width / 2, r.top + r.height / 2); }

  $('#hero-foto').addEventListener('click', (e) => {
    estoura(e.clientX, e.clientY, 16);
    treme(10);
    if (!calmo.matches) $('#hero-foto picture').animate([{ scale: 1 }, { scale: 1.05 }, { scale: 1 }], { duration: 420, easing: SAI });
  });

  /* ---------- Aviso rápido ---------- */
  let avisoT;
  function avisa(texto) {
    const a = $('#aviso');
    // Com a folha aberta, o aviso precisa estar dentro dela para aparecer por cima.
    (folha.open && !folha.classList.contains('saindo') ? folha : document.body).append(a);
    a.textContent = texto;
    a.classList.add('visivel');
    clearTimeout(avisoT);
    avisoT = setTimeout(() => a.classList.remove('visivel'), 2200);
  }

  /* ---------- Minha lista ---------- */
  const CHAVE = 'alianca-lista';
  let lista = {};
  try { lista = L.sanear(JSON.parse(localStorage.getItem(CHAVE)), D.itens); } catch (e) { /* segue vazia */ }

  function pintaLista() {
    const n = L.total(lista);
    $$('[data-selo]').forEach((s) => { s.hidden = !n; s.textContent = n; });
    $$('[data-mais]').forEach((b) => pintaMais(b));
  }
  function pintaMais(b) {
    const q = lista[b.dataset.mais] || 0;
    b.classList.toggle('tem', q > 0);
    b.firstChild.textContent = q || '+';
    b.setAttribute('aria-label', 'Adicionar ' + porId.get(b.dataset.mais).nome + ' à lista' + (q ? ', já tem ' + q : ''));
  }
  function muda(id, delta) {
    lista = L.mudarQtd(lista, id, delta);
    try { localStorage.setItem(CHAVE, JSON.stringify(lista)); } catch (e) { /* vale só nesta visita */ }
    pintaLista();
    if (delta > 0) {
      treme(14);
      if (!calmo.matches) $$('[data-selo]').forEach((s) => s.animate([{ scale: 1 }, { scale: 1.5 }, { scale: 1 }], { duration: 320, easing: SAI }));
    }
  }
  function quero(id, origem) {
    muda(id, 1);
    avisa(porId.get(id).nome + ' entrou na lista');
    if (origem) estouraEm(origem);
  }

  /* ---------- Folha (painel de baixo) ---------- */
  const folha = $('#folha');
  const corpo = $('#folha-corpo');
  const pe = $('#folha-pe');
  let fechando = 0;
  const linkPedir = `<a class="botao botao-ouro" href="${D.urlPedido}" target="_blank" rel="noopener noreferrer">Fazer pedido</a>`;

  function abreFolha(titulo) {
    clearTimeout(fechando);
    folha.classList.remove('saindo', 'puxando');
    folha.style.transform = '';
    $('#folha-titulo').textContent = titulo;
    corpo.scrollTop = 0;
    if (!folha.open) folha.showModal();
    document.documentElement.classList.add('travado');
  }
  function fechaFolha() {
    if (!folha.open || folha.classList.contains('saindo')) return;
    folha.classList.remove('puxando');
    folha.style.transform = '';
    folha.classList.add('saindo');
    fechando = setTimeout(() => folha.close(), calmo.matches ? 0 : 240);
  }
  folha.addEventListener('close', () => {
    folha.classList.remove('saindo');
    document.documentElement.classList.remove('travado');
  });
  folha.addEventListener('cancel', (e) => { e.preventDefault(); folha.close(); });
  folha.addEventListener('click', (e) => {
    if (e.target !== folha) return;
    const r = folha.getBoundingClientRect();
    if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) fechaFolha();
  });
  $('#folha-fecha').addEventListener('click', fechaFolha);

  (function arrastaFolha() {
    const pega = $('#folha-pega');
    let id = null, y0 = 0, t0 = 0, dy = 0;
    pega.addEventListener('pointerdown', (e) => {
      if (id !== null || e.target.closest('button') || matchMedia('(min-width: 900px)').matches) return;
      id = e.pointerId; y0 = e.clientY; t0 = e.timeStamp; dy = 0;
      pega.setPointerCapture(id);
      folha.classList.add('puxando');
    });
    pega.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      dy = e.clientY - y0;
      // Para cima oferece resistência em vez de parar seco.
      folha.style.transform = `translateY(${dy > 0 ? dy : -Math.sqrt(-dy) * 1.6}px)`;
    });
    function solta(e) {
      if (e.pointerId !== id) return;
      id = null;
      folha.classList.remove('puxando');
      if (e.type === 'pointerup' && L.decidirGesto(dy, e.timeStamp - t0, 140) > 0) fechaFolha();
      else folha.style.transform = '';
    }
    pega.addEventListener('pointerup', solta);
    pega.addEventListener('pointercancel', solta);
  })();

  function abreBurger(id) {
    const b = porId.get(id);
    corpo.innerHTML = `<p class="folha-desc">${b.desc}</p><ol class="raio-x">` +
      b.camadas.map((c, i) => `<li style="--i:${i};--m:${i - (b.camadas.length - 1) / 2}"><span>${A.camada(c)}</span><b>${A.nomeCamada(c)}</b></li>`).join('') + '</ol>';
    pe.innerHTML = `<button class="botao botao-ouro" type="button">Quero esse</button>`;
    $('button', pe).onclick = () => { fechaFolha(); quero(id); };
    abreFolha(b.nome);
  }

  function abreLista() {
    const itens = D.itens.filter((i) => lista[i.id]);
    if (!itens.length) {
      corpo.innerHTML = `<div class="lista-vazia"><svg viewBox="98 428 330 400" aria-hidden="true"><use href="#simbolo"/></svg><p>Ainda não tem nada aqui. Dá match num burger ou toca no + do cardápio.</p></div>`;
      pe.innerHTML = linkPedir;
    } else {
      corpo.innerHTML = '<p class="folha-desc">Escolhe aqui, manda pra turma e fecha o pedido no cardápio online. A lista não vai sozinha pro pedido.</p><ul class="pedida">' +
        itens.map((i) => `<li data-id="${i.id}"><span>${i.nome}</span><div class="passo"><button type="button" data-d="-1" aria-label="Tirar um ${i.nome}">−</button><output>${lista[i.id]}</output><button type="button" data-d="1" aria-label="Mais um ${i.nome}">+</button></div></li>`).join('') + '</ul>';
      pe.innerHTML = `<button class="botao botao-linha" type="button" id="compartilha">Mandar pra turma</button>${linkPedir}`;
      $('#compartilha').onclick = compartilha;
    }
    abreFolha('Minha lista');
  }
  corpo.addEventListener('click', (e) => {
    const bt = e.target.closest('[data-d]');
    if (!bt) return;
    const li = bt.closest('li');
    muda(li.dataset.id, Number(bt.dataset.d));
    const q = lista[li.dataset.id];
    if (q) { $('output', li).textContent = q; return; }
    const some = () => { li.remove(); $('#folha-titulo').focus(); if (!L.total(lista)) abreLista(); };
    if (calmo.matches) some();
    else {
      $$('button', li).forEach((x) => { x.disabled = true; });
      li.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-24px)' }], { duration: 180, easing: SAI }).onfinish = some;
    }
  });
  async function compartilha() {
    const texto = L.textoLista(lista, D.itens);
    if (navigator.share) {
      try { await navigator.share({ text: texto }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(texto); avisa('Lista copiada'); } catch (e) { avisa('Não deu pra copiar neste navegador'); }
  }
  $$('[data-abrir-lista]').forEach((b) => b.addEventListener('click', abreLista));

  /* ---------- Baralho ---------- */
  const baralho = $('#baralho');
  const baralhoBurgers = D.burgers.filter((b) => !b.tags.includes('combos') && !b.tags.includes('kids'));
  let idx = 0;
  const historico = [];
  const naPos = (n) => baralhoBurgers[((n % baralhoBurgers.length) + baralhoBurgers.length) % baralhoBurgers.length];

  function carta(b) {
    const c = document.createElement('article');
    c.className = 'carta cor-' + b.cor;
    c.dataset.id = b.id;
    c.innerHTML = `<h3>${b.nome}</h3><div class="carta-arte">${A.burger(b.camadas)}</div><p>${b.desc}</p><button class="carta-ver" type="button">Ver por dentro</button><i class="carimbo carimbo-sim" aria-hidden="true">Quero</i><i class="carimbo carimbo-nao" aria-hidden="true">Passa</i>`;
    return c;
  }
  function arruma() {
    const cartas = $$('.carta:not(.foi)', baralho);
    while (cartas.length < 3) { const c = carta(naPos(idx + cartas.length)); baralho.prepend(c); cartas.unshift(c); }
    cartas.reverse().forEach((c, i) => {
      c.style.setProperty('--pos', i);
      c.classList.toggle('frente', i === 0);
      c.inert = i !== 0;
    });
  }
  const daFrente = () => $('.carta.frente:not(.foi)', baralho);

  function resolve(dir, vx) {
    const c = daFrente();
    if (!c) return;
    const id = c.dataset.id;
    historico.push({ id, querido: dir > 0 });
    $('#btn-volta').disabled = false;
    const de = c.style.transform || 'none';
    c.classList.add('foi');
    c.inert = true;
    c.querySelector(dir > 0 ? '.carimbo-sim' : '.carimbo-nao').style.opacity = 1;
    const fim = `translate(${dir * (innerWidth * 0.6 + 260)}px, 40px) rotate(${dir * 24}deg)`;
    const anim = calmo.matches
      ? c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150 })
      : c.animate([{ transform: de }, { transform: fim }], { duration: vx > 0.8 ? 280 : 400, easing: SAI });
    anim.onfinish = () => c.remove();
    idx++;
    arruma();
    if (dir > 0) quero(id, baralho); else treme(8);
  }
  function volta() {
    const u = historico.pop();
    if (!u) return;
    if (u.querido) { muda(u.id, -1); avisa(porId.get(u.id).nome + ' saiu da lista'); }
    idx--;
    const cartas = $$('.carta:not(.foi)', baralho);
    if (cartas.length) cartas[0].remove();
    const c = carta(porId.get(u.id));
    baralho.append(c);
    arruma();
    if (!calmo.matches) c.animate([{ transform: `translateX(${u.querido ? 320 : -320}px) rotate(${u.querido ? 14 : -14}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: SAI });
    $('#btn-volta').disabled = !historico.length;
  }
  arruma();
  $('#btn-quero').addEventListener('click', () => resolve(1));
  $('#btn-passa').addEventListener('click', () => resolve(-1));
  $('#btn-volta').addEventListener('click', volta);

  (function arrastaCarta() {
    let id = null, c = null, x0 = 0, y0 = 0, t0 = 0, dx = 0, moveu = false, largura = 320;
    baralho.addEventListener('pointerdown', (e) => {
      const alvo = e.target.closest('.carta');
      if (id !== null || e.button || !alvo || alvo !== daFrente() || e.target.closest('button')) return;
      id = e.pointerId; c = alvo; x0 = e.clientX; y0 = e.clientY; t0 = e.timeStamp; dx = 0; moveu = false; largura = c.offsetWidth;
      c.setPointerCapture(id);
      c.classList.add('na-mao');
    });
    baralho.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      dx = e.clientX - x0;
      const dy = e.clientY - y0;
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) moveu = true;
      // O giro acompanha o ponto onde o dedo segurou.
      c.style.transform = `translate(${dx}px, ${dy * 0.25}px) rotate(${dx * 0.06}deg)`;
      const f = Math.min(1, Math.abs(dx) / (largura * 0.3));
      c.querySelector('.carimbo-sim').style.opacity = dx > 0 ? f : 0;
      c.querySelector('.carimbo-nao').style.opacity = dx < 0 ? f : 0;
    });
    function solta(e) {
      if (e.pointerId !== id) return;
      const alvo = c;
      const ms = e.timeStamp - t0;
      id = null; c = null;
      alvo.classList.remove('na-mao');
      const dir = e.type === 'pointerup' ? L.decidirGesto(dx, ms, largura * 0.3) : 0;
      if (dir) { resolve(dir, Math.abs(dx) / Math.max(ms, 1)); return; }
      alvo.style.transform = '';
      $$('.carimbo', alvo).forEach((s) => { s.style.opacity = ''; });
      if (e.type === 'pointerup' && !moveu) abreBurger(alvo.dataset.id);
    }
    baralho.addEventListener('pointerup', solta);
    baralho.addEventListener('pointercancel', solta);
    baralho.addEventListener('click', (e) => { const b = e.target.closest('.carta-ver'); if (b) abreBurger(b.closest('.carta').dataset.id); });
  })();

  /* ---------- Sorteio ---------- */
  (function sorteio() {
    const moeda = $('#moeda'), rolo = $('#rolo'), acoes = $('#sorteio-acoes');
    let girando = false, atual = null;
    moeda.addEventListener('click', async () => {
      if (girando) return;
      girando = true;
      let novo;
      do { novo = D.burgers[Math.floor(Math.random() * D.burgers.length)]; } while (novo === atual);
      const antes = atual ? atual.nome : 'Toca na moeda';
      const passam = [antes];
      for (let i = 0; i < 16; i++) passam.push(D.burgers[(i * 5 + 3) % D.burgers.length].nome);
      passam.push(novo.nome);
      rolo.innerHTML = passam.map((n) => `<b>${n}</b>`).join('');
      acoes.classList.add('apagado');
      treme([10, 40, 10]);
      if (!calmo.matches) {
        moeda.firstElementChild.animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(1800deg)' }], { duration: 1900, easing: 'cubic-bezier(0.16, 0.8, 0.24, 1)' });
        const alt = rolo.firstElementChild.offsetHeight;
        await rolo.animate([{ transform: 'none' }, { transform: `translateY(${-alt * (passam.length - 1)}px)` }], { duration: 1900, easing: 'cubic-bezier(0.16, 0.8, 0.24, 1)' }).finished;
      }
      rolo.innerHTML = `<b>${novo.nome}</b>`;
      atual = novo;
      $('#sorteio-voz').textContent = 'Saiu ' + novo.nome;
      acoes.hidden = false;
      acoes.classList.remove('apagado');
      estouraEm(rolo);
      treme(24);
      girando = false;
    });
    $('#sorteio-quero').addEventListener('click', (e) => { if (atual && !girando) quero(atual.id, e.currentTarget); });
    $('#sorteio-ver').addEventListener('click', () => { if (atual && !girando) abreBurger(atual.id); });
  })();

  /* ---------- Cardápio ---------- */
  let categoria = 'burgers';
  const ul = $('#lista');
  const chips = $('#chips');
  chips.innerHTML = D.categorias.map((c) => `<button type="button" data-cat="${c.id}">${c.nome}</button>`).join('');

  function pintaCardapio(anima) {
    const busca = $('#busca').value;
    const itens = L.filtrar(D.itens, categoria, busca);
    const buscando = Boolean(busca.trim());
    ul.innerHTML = itens.map((i) => {
      const dentro = `<span class="item-arte">${i.camadas ? A.burger(i.camadas) : ''}</span><span class="item-texto"><b>${i.nome}</b><small>${i.desc}</small></span>`;
      return `<li class="${i.camadas ? '' : 'sem-arte'}">${i.camadas ? `<button class="item-abre" type="button" data-ver="${i.id}">${dentro}</button>` : `<div class="item-abre">${dentro}</div>`}<button class="mais" type="button" data-mais="${i.id}"><span>+</span></button></li>`;
    }).join('');
    $('#vazio').hidden = itens.length > 0;
    $('#vazio').textContent = itens.length ? '' : 'Nada com esse nome. Tenta "bacon" ou "tilápia".';
    $$('button', chips).forEach((b) => b.setAttribute('aria-pressed', String(!buscando && b.dataset.cat === categoria)));
    $$('[data-mais]', ul).forEach(pintaMais);
    if (anima && !calmo.matches) {
      Array.from(ul.children).slice(0, 8).forEach((li, n) => li.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: n * 35, easing: SAI, fill: 'backwards' }));
    }
  }
  chips.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    categoria = b.dataset.cat;
    $('#busca').value = '';
    pintaCardapio(true);
    treme(6);
    chips.scrollTo({ left: b.offsetLeft - (chips.clientWidth - b.offsetWidth) / 2, behavior: calmo.matches ? 'auto' : 'smooth' });
    // Trocar de aba no meio da lista leva de volta ao começo dela.
    const topoLista = ul.getBoundingClientRect().top;
    if (topoLista < 60) scrollTo({ top: scrollY + topoLista - 140 });
  });
  $('#busca').addEventListener('input', () => pintaCardapio(false));
  ul.addEventListener('click', (e) => {
    const m = e.target.closest('[data-mais]');
    if (m) { quero(m.dataset.mais, m); return; }
    const v = e.target.closest('[data-ver]');
    if (v) abreBurger(v.dataset.ver);
  });
  pintaCardapio(false);
  pintaLista();

  /* ---------- Cena do logo: toca ao chegar na seção, um toque repete ---------- */
  (function cena() {
    const sec = $('#cena');
    $$('[data-letra]', sec).forEach((g, i) => g.style.setProperty('--l', i));
    const ioCena = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      ioCena.disconnect();
      sec.classList.add('tocou');
    }, { threshold: 0.45 });
    ioCena.observe(sec);
    sec.addEventListener('click', () => {
      if (calmo.matches || !sec.classList.contains('tocou')) return;
      sec.classList.remove('tocou');
      void sec.offsetWidth; // reinicia as animações
      sec.classList.add('tocou');
      treme(10);
    });
  })();

  /* ---------- Profundidade da foto do topo ---------- */
  (function profundidade() {
    const foto = $('#hero-foto picture');
    let pedido = false;
    function quadro() {
      pedido = false;
      foto.style.transform = calmo.matches || scrollY > innerHeight ? '' : `translateY(${scrollY * 0.18}px)`;
    }
    addEventListener('scroll', () => { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }, { passive: true });
  })();

  /* ---------- Entradas, aba ativa e dica do baralho ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('chegou'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('.match-texto, .baralho, .sorteio-caixa, .cardapio-cabeca, .visite-foto, .visite-texto').forEach((el) => io.observe(el));

  const abas = $$('[data-aba]');
  const ioAba = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    abas.forEach((a) => { if (a.dataset.aba === e.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['inicio', 'match', 'sorteio', 'cardapio', 'cena', 'visite'].forEach((i) => ioAba.observe(document.getElementById(i)));

  const ioDica = new IntersectionObserver((es) => {
    if (!es[0].isIntersecting) return;
    ioDica.disconnect();
    const c = daFrente();
    if (c && !calmo.matches && !historico.length) c.animate([{ transform: 'none' }, { transform: 'translateX(34px) rotate(4deg)' }, { transform: 'translateX(-34px) rotate(-4deg)' }, { transform: 'none' }], { duration: 1300, delay: 500, easing: 'cubic-bezier(0.77, 0, 0.175, 1)' });
  }, { threshold: 0.7 });
  ioDica.observe(baralho);

  $('.marca').addEventListener('click', () => {
    if (!calmo.matches) $('.marca-simbolo').animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(360deg)' }], { duration: 700, easing: SAI });
  });
})();
