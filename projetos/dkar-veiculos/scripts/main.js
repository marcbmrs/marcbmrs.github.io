(() => {
  const $ = (id) => document.getElementById(id);
  const L = Logica; const raiz = document.documentElement;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const IMG = 'assets/images/';
  const esc = (s) => String(s).replace(/[&<>"]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]));
  const linhaVersao = (c) => esc([c.versao, L.anos(c)].filter(Boolean).join(' · '));

  let brinde = null;   // escolhido uma vez, vale para todas as mensagens

  /* ---------- mirante ---------- */
  let faixa = null; let lista = []; let i = 0; let atual = null; let vez = 0;
  const vaga = $('vaga');

  function carroEl(c) {
    const el = document.createElement('div'); el.className = 'carro ' + c.tipo;
    const [w, h, chao] = c.mirante;
    el.style.setProperty('--prop', w / h); el.style.setProperty('--chao', chao);
    el.innerHTML = `<i class="farol"></i><img src="${IMG}carros/${c.id}.webp" width="${w}" height="${h}" alt="" draggable="false" data-abre="${c.id}" title="Ver fotos e ficha">`;
    return el;
  }
  const adianta = (n) => { const c = lista[L.anda(i, n, lista.length)]; if (c) new Image().src = `${IMG}carros/${c.id}.webp`; };

  // decode() evita engasgo, mas pode demorar com a aba em segundo plano: carregou, espera só mais um pouco
  const pronta = (im) => Promise.race([im.decode().catch(() => {}), new Promise((r) => { const fim = () => setTimeout(r, 150); if (im.complete) fim(); else im.onload = im.onerror = fim; })]);

  function ficha(c) {
    $('ficha').innerHTML = `<div class="dados"><p class="nome">${esc(L.titulo(c))}<span>${linhaVersao(c)}</span></p>
      <p class="preco">${L.reais(c.preco)}</p><p class="res">${esc(L.resumo(c))}</p></div>
      <div class="acoes"><a class="ouro" target="_blank" rel="noopener" data-zap="${c.id}" href="${esc(L.link(LOJA.whatsapp, L.mensagem(c, '', brinde?.nome)))}">Tenho interesse</a><button class="linha-bt" type="button" data-abre="${c.id}">Fotos e ficha</button></div>
      <p class="conta" aria-hidden="true">${i + 1} de ${lista.length}</p>`;
  }

  // dir: 1 = próximo (o atual sai de frente, pela esquerda), -1 = anterior (volta de ré)
  async function mostra(c, dir = 0) {
    const n = ++vez; const novo = carroEl(c);
    ficha(c); $('cena').style.setProperty('--passo', lista.length > 1 ? (i / (lista.length - 1)) * 2 - 1 : 0);
    await pronta(novo.querySelector('img'));
    if (n !== vez) return;
    const velhos = [...vaga.children]; vaga.append(novo); atual = novo;
    adianta(dir || 1); adianta(-(dir || 1));
    if (!dir || calmo.matches) { velhos.forEach((v) => v.remove()); if (!calmo.matches) novo.classList.add('liga'); return; }
    const fora = innerWidth * (innerWidth > 900 ? 0.9 : 1.15);
    velhos.forEach((v) => {
      v.style.pointerEvents = 'none';
      const de = getComputedStyle(v).transform; v.getAnimations().forEach((a) => a.cancel());
      const some = () => v.remove();
      v.animate([{ transform: de === 'none' ? 'translateX(0)' : de }, { transform: `translateX(${-dir * fora}px) scale(${dir > 0 ? 1.1 : 0.94})` }], { duration: 520, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards' }).finished.then(some, some);
    });
    novo.animate([{ transform: `translateX(${dir * fora}px) scale(${dir > 0 ? 0.94 : 1.1})` }, { transform: 'none' }], { duration: 820, delay: 130, easing: 'cubic-bezier(.16,.8,.24,1)', fill: 'backwards' })
      .finished.then(() => novo.classList.add('liga'), () => {});
  }
  function anda(p) { if (lista.length < 2) return; i = L.anda(i, p, lista.length); mostra(lista[i], p); }

  function faixas() {
    $('faixas').innerHTML = FAIXAS.map((f) => `<button type="button" data-faixa="${f.id}" aria-pressed="${faixa === f}"><i></i>${f.nome}</button>`).join('');
  }
  function escolhe(f, primeira) {
    faixa = f; lista = L.mirante(ESTOQUE, f, ABERTURA); i = 0; faixas();
    if (!lista.length) return;
    if (!primeira && f) sobeLuzes(f);
    mostra(lista[0], primeira ? 0 : 1);
  }
  // as luzes daquela parte da cidade sobem até o mirante
  function sobeLuzes(f) {
    if (calmo.matches) return;
    const cena = $('cena'); const r = cena.getBoundingClientRect(); const x0 = [0.16, 0.46, 0.8][FAIXAS.indexOf(f)];
    for (let k = 0; k < 16; k++) {
      const p = document.createElement('i'); p.className = 'luzinha'; cena.append(p); const some = () => p.remove();
      const x = (x0 + (Math.random() - 0.5) * 0.22) * r.width; const y = r.height * (0.34 + Math.random() * 0.1);
      p.animate([{ transform: `translate(${x}px,${y}px) scale(.3)`, opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: `translate(${r.width * (0.35 + Math.random() * 0.3)}px,${r.height * 0.58}px) scale(1.5)`, opacity: 0 }], { duration: 700 + Math.random() * 500, delay: k * 22, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'both' }).finished.then(some, some);
    }
  }

  $('ant').onclick = () => anda(-1); $('prox').onclick = () => anda(1);
  $('faixas').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const f = FAIXAS.find((x) => x.id === b.dataset.faixa); escolhe(faixa === f ? null : f);
    $('faixas').querySelector(`[data-faixa="${f.id}"]`).focus({ preventScroll: true });
  };

  // arrastar o carro com o dedo
  let toque = null; const area = $('mirante');
  area.addEventListener('pointerdown', (e) => { if (e.button || e.target.closest('a,button,.painel')) return; toque = { x: e.clientX, y: e.clientY, dx: 0, id: e.pointerId, vale: false }; });
  area.addEventListener('pointermove', (e) => {
    if (!toque || e.pointerId !== toque.id) return; toque.dx = e.clientX - toque.x;
    if (!toque.vale) {
      if (Math.abs(e.clientY - toque.y) > 12 && Math.abs(toque.dx) < 12) { toque = null; return; }
      if (Math.abs(toque.dx) < 8) return;
      toque.vale = true; area.setPointerCapture(e.pointerId);
    }
    if (atual) atual.style.transform = `translateX(${toque.dx * 0.8}px)`;
  });
  const solta = () => {
    if (!toque) return; const { dx, vale } = toque; toque = null; if (!vale) return;
    if (Math.abs(dx) > 56 && lista.length > 1) { anda(dx < 0 ? 1 : -1); return; }
    if (!atual) return;
    const de = atual.style.transform; atual.style.transform = ''; if (!calmo.matches) atual.animate([{ transform: de }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
  };
  area.addEventListener('pointerup', solta); area.addEventListener('pointercancel', solta);
  addEventListener('keydown', (e) => {
    if ($('folha').open || e.target.tagName === 'INPUT' || scrollY > innerHeight * 0.6) return;
    if (e.key === 'ArrowRight') anda(1); if (e.key === 'ArrowLeft') anda(-1);
  });

  /* ---------- luzes piscando na cidade ---------- */
  const tela = $('luzes'); const cx = tela.getContext('2d'); let pontos = []; let vendo = true; let quadro = 0; let ult = 0; let larg = 0;
  function medeLuzes() {
    const w = tela.width = tela.clientWidth; const h = tela.height = tela.clientHeight;
    pontos = Array.from({ length: Math.min(70, Math.round(w / 11)) }, () => ({ x: Math.random() * w, y: h * (0.525 + Math.random() ** 1.6 * 0.2), r: 0.6 + Math.random() * 1.1, f: Math.random() * 6.28, v: 0.5 + Math.random() * 1.6 }));
  }
  function pisca(t) {
    quadro = 0; if (!vendo || document.hidden || calmo.matches) return;
    if (t - ult > 66) {
      ult = t; cx.clearRect(0, 0, tela.width, tela.height);
      for (const p of pontos) { cx.fillStyle = `rgba(255,214,140,${0.25 + 0.75 * Math.max(0, Math.sin(t / 1000 * p.v + p.f))})`; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.3); cx.fill(); }
    }
    quadro = requestAnimationFrame(pisca);
  }
  const liga = () => { if (!quadro) quadro = requestAnimationFrame(pisca); };
  new IntersectionObserver(([e]) => { vendo = e.isIntersecting; if (vendo) liga(); }).observe(area);
  document.addEventListener('visibilitychange', liga);
  new ResizeObserver(() => { if (Math.abs(tela.clientWidth - larg) > 2) { larg = tela.clientWidth; medeLuzes(); } liga(); }).observe(tela);

  /* ---------- estoque ---------- */
  const filtro = { texto: '', tipo: '', faixa: null }; const PASSO = 12; let cabem = PASSO;
  const conta = (n) => `${n} ${n === 1 ? 'veículo' : 'veículos'}`;
  function opcoes() {
    const b = (attr, v, nome, on) => `<button type="button" data-${attr}="${v}" aria-pressed="${on}">${nome}</button>`;
    $('tipos').innerHTML = [['', 'Todos'], ['carro', 'Carros'], ['moto', 'Motos']].map(([v, n]) => b('tipo', v, n, filtro.tipo === v)).join('');
    $('precos').innerHTML = FAIXAS.map((f) => b('preco', f.id, f.nome, filtro.faixa === f)).join('');
  }
  function grade() {
    const r = L.filtra(ESTOQUE, filtro);
    $('resumo').textContent = r.length === ESTOQUE.length ? `${conta(r.length)}, do mais em conta ao mais caro.` : `${conta(r.length)} com esse filtro.`;
    $('grade').innerHTML = r.slice(0, cabem).map((c) => `<li><button type="button" data-abre="${c.id}"><img src="${IMG}fotos/${c.id}-capa.webp" width="420" height="420" loading="lazy" decoding="async" alt="">
      <span class="t">${esc(L.titulo(c))}</span><span class="v">${linhaVersao(c)}</span><span class="p">${L.reais(c.preco)}</span><span class="k">${esc([L.km(c), c.cambio].filter(Boolean).join(' · '))}</span></button></li>`).join('');
    $('vazio').hidden = r.length > 0; $('mais').hidden = r.length <= cabem; $('mais').textContent = `Mostrar mais ${Math.min(PASSO, r.length - cabem)}`;
  }
  const muda = (id, attr, v) => { cabem = PASSO; opcoes(); grade(); $(id).querySelector(`[data-${attr}="${v}"]`).focus(); };
  $('busca').oninput = (e) => { filtro.texto = e.target.value; cabem = PASSO; grade(); };
  $('tipos').onclick = (e) => { const b = e.target.closest('button'); if (b) { filtro.tipo = b.dataset.tipo; muda('tipos', 'tipo', filtro.tipo); } };
  $('precos').onclick = (e) => { const b = e.target.closest('button'); if (b) { const f = FAIXAS.find((x) => x.id === b.dataset.preco); filtro.faixa = filtro.faixa === f ? null : f; muda('precos', 'preco', f.id); } };
  $('mais').onclick = () => { const n = cabem; cabem += PASSO; grade(); $('grade').children[n]?.querySelector('button').focus({ preventScroll: true }); };

  /* ---------- brindes ---------- */
  let zapDaFicha = () => {};
  const botoesBrinde = () => BRINDES.map((b) => `<button type="button" data-brinde="${b.id}" aria-pressed="${brinde === b}">${b.nome}</button>`).join('');
  function pintaBrinde() {
    document.querySelectorAll('[data-brinde]').forEach((b) => b.setAttribute('aria-pressed', brinde?.id === b.dataset.brinde));
    const nome = brinde?.nome; $('zapBrinde').textContent = nome ? `Negociar: ${nome}` : 'Perguntar sobre os brindes';
    $('zapBrinde').href = L.link(LOJA.whatsapp, nome ? L.mensagem(null, '', nome) : L.mensagem(null, '', 'os brindes da campanha'));
    if (lista[i]) document.querySelector('[data-zap]').href = L.link(LOJA.whatsapp, L.mensagem(lista[i], '', nome));
    zapDaFicha();
  }
  function confete(onde, n) {
    if (calmo.matches) return; const r = onde.getBoundingClientRect();
    for (let k = 0; k < n; k++) {
      const p = document.createElement('i'); p.className = 'papel'; p.style.background = ['#f3bd55', '#ffe2a6', '#c9d0de', '#d99a2b'][k % 4]; onde.append(p); const some = () => p.remove();
      const x = Math.random() * r.width; const y = r.height * (0.6 + Math.random() * 0.38); const g = Math.random() * 360;
      p.animate([{ transform: `translate(${x}px,-20px) rotate(${g}deg) rotateX(0)`, opacity: 1 }, { opacity: 1, offset: 0.8 }, { transform: `translate(${x + (Math.random() - 0.5) * 120}px,${y}px) rotate(${g + 260}deg) rotateX(${900 + Math.random() * 500}deg)`, opacity: 0 }], { duration: 1900 + Math.random() * 1500, delay: Math.random() * 500, easing: 'cubic-bezier(.3,.2,.6,1)', fill: 'both' }).finished.then(some, some);
    }
  }
  $('opcoes').innerHTML = botoesBrinde();
  $('pontos').innerHTML = BRINDES.filter((b) => b.largo).map((b) => `<button type="button" tabindex="-1" aria-hidden="true" class="${b.alto[0] < 25 ? 'pe' : b.alto[0] > 75 ? 'pd' : ''}" data-brinde="${b.id}" style="--lx:${b.largo[0]}%;--ly:${b.largo[1]}%;--ax:${b.alto[0]}%;--ay:${b.alto[1]}%"><span>${b.nome}</span></button>`).join('');
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-brinde]'); if (!b) return;
    const novo = BRINDES.find((x) => x.id === b.dataset.brinde); brinde = brinde === novo ? null : novo; pintaBrinde();
    if (brinde && !b.closest('dialog')) confete($('palco'), 26);
  });
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); confete($('palco'), 46); } }, { threshold: 0.45 }).observe($('palco'));

  /* ---------- ficha com as fotos ---------- */
  const folha = $('folha');
  function abre(id) {
    const c = ESTOQUE.find((x) => x.id === id); if (!c) return;
    const d = (nome, v) => `<div><dt>${nome}</dt><dd>${esc(v)}</dd></div>`;
    $('dentro').innerHTML = `<button class="fecha" type="button" aria-label="Fechar"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <div class="galeria"><div class="trilho" tabindex="0" role="group" aria-label="Fotos">${Array.from({ length: c.fotos }, (_, n) => `<img src="${IMG}fotos/${c.id}-${n + 1}.webp" ${n ? 'loading="lazy"' : ''} alt="${esc(L.titulo(c))}, foto ${n + 1} de ${c.fotos}">`).join('')}</div><span class="qual">1/${c.fotos}</span></div>
      <div class="corpo"><h2 id="fTitulo">${esc(L.titulo(c))}</h2><p class="v">${linhaVersao(c)}</p><p class="preco">${L.reais(c.preco)}</p>
      <dl>${L.especificacoes(c).map(([k, v]) => d(k, v)).join('')}</dl>
      ${c.docs.length ? `<ul class="docs">${c.docs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${c.itens.length ? `<details open><summary>O que tem (${c.itens.length})</summary><ul>${c.itens.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></details>` : ''}
      <label class="troca"><span>Tens algo para a troca?</span><input id="troca" type="text" maxlength="80" placeholder="Gol 2012, 120 mil km" autocomplete="off"></label>
      <p class="junto" id="juntoT">O que tu queres levar junto?</p><div class="linha" id="junto" role="group" aria-labelledby="juntoT">${botoesBrinde()}</div><p class="nota">Cada brinde varia conforme a negociação.</p>
      <a class="ouro" id="zapFicha" target="_blank" rel="noopener">Tenho interesse</a><p class="nota">Abre o WhatsApp com a mensagem pronta. Tu revisas antes de enviar.</p></div>`;
    const zap = () => { $('zapFicha').href = L.link(LOJA.whatsapp, L.mensagem(c, $('troca').value, brinde?.nome)); }; zap(); zapDaFicha = zap; $('troca').oninput = zap;
    const tr = folha.querySelector('.trilho');
    tr.onscroll = () => { folha.querySelector('.qual').textContent = `${Math.min(c.fotos, Math.round(tr.scrollLeft / tr.clientWidth) + 1)}/${c.fotos}`; };
    tr.onclick = () => { const fim = tr.scrollLeft + tr.clientWidth > tr.scrollWidth - 8; tr.scrollTo({ left: fim ? 0 : tr.scrollLeft + tr.clientWidth, behavior: calmo.matches ? 'auto' : 'smooth' }); };
    if (!folha.open) folha.showModal();
    folha.scrollTop = 0; raiz.classList.add('preso'); history.replaceState(null, '', `#v-${c.id}`);
  }
  folha.addEventListener('close', () => { raiz.classList.remove('preso'); history.replaceState(null, '', location.pathname + location.search); });
  folha.addEventListener('click', (e) => { if (e.target === folha || e.target.closest('.fecha')) folha.close(); });
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-abre]'); if (b) abre(b.dataset.abre); });

  // o Instagram avisa a altura do vídeo incorporado
  addEventListener('message', (e) => {
    if (e.origin !== 'https://www.instagram.com') return;
    try { const m = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; const h = m.type === 'MEASURE' && m.details.height; if (h > 200 && h < 1600) $('reel').style.height = `${h}px`; } catch (x) { /* outra mensagem */ }
  });

  /* ---------- começo ---------- */
  const hoje = L.agora(new Date(), LOJA.fuso); const st = L.status(hoje, LOJA.semana, LOJA.ultimoDia); $('prazo').textContent = L.campanha(hoje.data, CAMPANHA.ate);
  $('status').textContent = $('status2').textContent = st.texto; $('status').classList.toggle('on', st.aberta);
  $('total').textContent = conta(ESTOQUE.length); $('zapFim').href = L.link(LOJA.whatsapp, L.mensagem());
  opcoes(); grade(); escolhe(null, true); pintaBrinde();
  const passaTopo = () => $('topo').classList.toggle('cheio', scrollY > 40); addEventListener('scroll', passaTopo, { passive: true }); passaTopo();
  if (location.hash.startsWith('#v-')) abre(location.hash.slice(3));
  if (raiz.classList.contains('apagado')) {
    try { sessionStorage.setItem('dkar-luz', '1'); } catch (e) { /* sem memória, repete a abertura */ }
    const prontas = Promise.all([...document.querySelectorAll('.cena img')].map(pronta));
    Promise.race([prontas, new Promise((r) => setTimeout(r, 1200))]).then(() => {
      raiz.classList.add('acendendo'); document.body.offsetWidth; raiz.classList.remove('apagado');
      setTimeout(() => raiz.classList.remove('acendendo'), 2600);
    });
  }
})();
