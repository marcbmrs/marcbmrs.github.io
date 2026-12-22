/* Interações do conceito: o corte (palco) e o mata-mata (dialog). Regras puras em logica.js. */
(function () {
  'use strict';
  const { CASA, XIS } = window.DADOS;
  const L = window.Logica;
  const $ = (s, r = document) => r.querySelector(s);
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vibra = (ms) => { try { const ua = navigator.userActivation; if (navigator.vibrate && (!ua || ua.hasBeenActive)) navigator.vibrate(ms); } catch (e) { /* sem vibração */ } };
  const img = (pasta, id, w) => `assets/images/${pasta}/${id}-${w}w`;
  const SONS = { calda: 'SLURP!', mel: 'SLURP!', fiapos: 'HUMMM!', vapor: 'HUMMM!', milho: 'PLOFT!', queijo: 'ESTICA!', chiado: 'TSSSS!', farelos: 'CRAC!' };

  /* ---------- Topo, horário e casa ---------- */
  function horario() {
    const s = L.situacao(CASA, new Date());
    $('#status').classList.toggle('aberto', s.aberto);
    $('#status-texto').textContent = s.texto;
    $('#semana').innerHTML = L.semana(CASA, new Date()).map((d) =>
      `<li class="${d.hoje ? 'hoje' : ''} ${d.texto === 'fechado' ? 'fechado' : ''}"><span>${d.dia}${d.hoje ? ' (hoje)' : ''}</span><span>${d.texto}</span></li>`).join('');
  }
  horario(); setInterval(horario, 60000);
  $('#link-fexisval').href = CASA.fexisval;

  /* ---------- Efeitos (canvas) ---------- */
  const fxC = $('#fx'); const fx = fxC.getContext('2d');
  const palco = $('#palco');
  let W = 0; let H = 0; let dpr = 1;
  function medir() {
    const r = palco.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height;
    for (const c of [fxC]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); }
  }
  new ResizeObserver(medir).observe(palco); medir();

  let parts = []; let gotas = []; let rodando = false; let vaporAte = 0; let cfgAtual = null;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const chao = () => H - 4;

  function solta(cfg, ox, oy) {
    cfgAtual = cfg; parts = []; gotas = [];
    const y0 = H * cfg.y;
    for (const tipo of cfg.tipo) {
      if (tipo === 'calda' || tipo === 'mel' || tipo === 'queijo') {
        const n = tipo === 'mel' ? 5 : 6; const [x0, x1] = cfg.x || [0.16, 0.84];
        for (let i = 0; i < n; i++) {
          const x = W * (x0 + ((x1 - x0) * (i + rnd(0.1, 0.9))) / n);
          const grande = Math.random() < 0.4;
          gotas.push({ x, y: y0 + rnd(-H * 0.03, H * 0.03), w: (tipo === 'mel' ? rnd(6, 11) : rnd(9, 17)) * (grande ? 1.35 : 1), len: 0, alvo: (grande ? rnd(0.3, 0.55) : rnd(0.06, 0.22)) * (H - y0), vel: rnd(0.2, 0.5), atraso: rnd(0, 40), cor: cfg.cor, brilho: cfg.brilho || cfg.cor, alfa: tipo === 'mel' ? 0.86 : 1, solta: 0 });
        }
      }
      if (tipo === 'gotas') for (let i = 0; i < 16; i++) parts.push(nova('gota', ox + rnd(-W * 0.25, W * 0.25), y0, rnd(-1.5, 1.5), rnd(-3, 0), cfg.gota));
      if (tipo === 'fiapos') for (let i = 0; i < 34; i++) parts.push(nova('fiapo', ox + rnd(-W * 0.3, W * 0.3), oy + rnd(-10, 10), rnd(-5, 5), rnd(-9, -3), cfg.cor));
      if (tipo === 'farelos') for (let i = 0; i < 30; i++) parts.push(nova('farelo', ox + rnd(-W * 0.3, W * 0.3), oy, rnd(-6, 6), rnd(-11, -4), cfg.farelo));
      if (tipo === 'milho') for (let i = 0; i < 26; i++) parts.push(nova('milho', ox + rnd(-W * 0.25, W * 0.25), oy, rnd(-6, 6), rnd(-14, -6), '#ffc21a'));
      if (tipo === 'folhas') for (let i = 0; i < 12; i++) parts.push(nova('folha', rnd(W * 0.1, W * 0.9), rnd(-40, H * 0.2), rnd(-0.6, 0.6), rnd(0.6, 1.4), '#5fae3a'));
      if (tipo === 'chiado') for (let i = 0; i < 60; i++) parts.push(nova('faisca', ox + rnd(-W * 0.35, W * 0.35), oy + rnd(-4, 12), rnd(-2.5, 2.5), rnd(-9, -3), Math.random() < 0.5 ? '#ffb11b' : '#fff2a8'));
      if (tipo === 'vapor') vaporAte = performance.now() + 6000;
    }
    if (!rodando) { rodando = true; requestAnimationFrame(quadro); }
  }
  function nova(tipo, x, y, vx, vy, cor) {
    return { tipo, x, y, vx, vy, cor, r: rnd(0, Math.PI * 2), vr: rnd(-0.25, 0.25), vida: 0, max: tipo === 'faisca' ? rnd(30, 60) : 320, tam: rnd(0.75, 1.3), parado: 0 };
  }

  function desenhaGota(g) {
    const y1 = g.y + g.len;
    const grad = fx.createLinearGradient(g.x - g.w, 0, g.x + g.w, 0);
    grad.addColorStop(0, g.cor); grad.addColorStop(0.35, g.brilho); grad.addColorStop(1, g.cor);
    fx.globalAlpha = g.alfa; fx.fillStyle = grad;
    fx.beginPath();
    const n = g.w * 0.42; const b = g.w * 0.62;
    fx.moveTo(g.x - g.w, g.y - 3);
    fx.bezierCurveTo(g.x - g.w * 0.6, g.y + 4, g.x - n, g.y + g.len * 0.3, g.x - n, y1 - b);
    fx.arc(g.x, y1 - b * 0.4, b, Math.PI, 0, true);
    fx.bezierCurveTo(g.x + n, g.y + g.len * 0.3, g.x + g.w * 0.6, g.y + 4, g.x + g.w, g.y - 3);
    fx.closePath(); fx.fill();
    fx.globalAlpha = 0.45 * g.alfa; fx.fillStyle = '#fff';
    fx.beginPath(); fx.ellipse(g.x - b * 0.35, y1 - b * 0.7, b * 0.18, b * 0.34, -0.3, 0, Math.PI * 2); fx.fill();
    fx.globalAlpha = 1;
  }
  function quadro(t) {
    fx.clearRect(0, 0, W, H);
    let vivos = 0;
    for (const g of gotas) {
      if (g.atraso > 0) { g.atraso--; vivos++; continue; }
      if (g.len < g.alvo) { g.len += g.vel * (1 - g.len / g.alvo) * 3 + 0.15; vivos++; }
      else if (Math.random() < 0.004 && g.solta < 2) { g.solta++; parts.push(nova('gota', g.x, g.y + g.len, 0, 1, g.cor)); }
      desenhaGota(g);
    }
    if (performance.now() < vaporAte || (cfgAtual && cfgAtual.tipo.includes('vapor') && Math.random() < 0.03)) {
      if (Math.random() < 0.35) parts.push({ tipo: 'vapor', x: rnd(W * 0.25, W * 0.75), y: H * (cfgAtual ? cfgAtual.y : 0.5), vx: rnd(-0.3, 0.3), vy: rnd(-1.2, -0.6), r: rnd(18, 34), vida: 0, max: rnd(90, 150) });
      vivos++;
    }
    const piso = chao();
    for (const p of parts) {
      p.vida++;
      if (p.tipo === 'vapor') { p.x += p.vx; p.y += p.vy; p.r += 0.5; const a = Math.sin((p.vida / p.max) * Math.PI) * 0.28; fx.fillStyle = `rgba(255,255,255,${a})`; fx.beginPath(); fx.arc(p.x, p.y, p.r, 0, Math.PI * 2); fx.fill(); if (p.vida < p.max) vivos++; continue; }
      if (p.tipo === 'folha') { p.x += p.vx + Math.sin(p.vida * 0.05) * 0.8; p.y += p.vy; p.r += 0.03; }
      else if (!p.parado) {
        p.vy += p.tipo === 'faisca' ? 0.12 : 0.42; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        if (p.y > piso && p.tipo !== 'faisca') { p.y = piso; if (Math.abs(p.vy) > 2.2 && p.tipo !== 'gota') { p.vy *= -0.45; p.vx *= 0.7; } else { p.parado = 1; p.vy = 0; } }
      }
      const fim = p.max - p.vida; const a = Math.max(0, Math.min(1, fim / 40));
      fx.globalAlpha = a; fx.save(); fx.translate(p.x, p.y); fx.rotate(p.r);
      const s = p.tam;
      if (p.tipo === 'gota') { fx.fillStyle = p.cor; fx.beginPath(); if (p.parado) fx.ellipse(0, 0, 7 * s, 2.5 * s, -p.r, 0, Math.PI * 2); else fx.ellipse(0, 0, 3.4 * s, 4.6 * s, 0, 0, Math.PI * 2); fx.fill(); }
      else if (p.tipo === 'fiapo') { fx.strokeStyle = p.cor; fx.lineWidth = 2.6 * s; fx.lineCap = 'round'; fx.beginPath(); fx.moveTo(-9 * s, 0); fx.quadraticCurveTo(0, -5 * s, 10 * s, 2 * s); fx.stroke(); fx.strokeStyle = 'rgba(255,190,140,.5)'; fx.lineWidth = 1; fx.stroke(); }
      else if (p.tipo === 'farelo') { fx.fillStyle = p.cor; fx.beginPath(); fx.moveTo(-6 * s, -2 * s); fx.lineTo(5 * s, -3 * s); fx.lineTo(7 * s, 2 * s); fx.lineTo(-4 * s, 3 * s); fx.closePath(); fx.fill(); fx.fillStyle = 'rgba(255,214,190,.75)'; fx.fillRect(-4 * s, -0.6 * s, 8 * s, 1.3 * s); }
      else if (p.tipo === 'milho') { const gr = fx.createRadialGradient(-1.5 * s, -2 * s, 0.5, 0, 0, 6 * s); gr.addColorStop(0, '#fff3a6'); gr.addColorStop(0.5, '#ffc21a'); gr.addColorStop(1, '#d98b00'); fx.fillStyle = gr; fx.beginPath(); fx.ellipse(0, 0, 4.4 * s, 5.4 * s, 0, 0, Math.PI * 2); fx.fill(); }
      else if (p.tipo === 'folha') { fx.fillStyle = p.cor; fx.beginPath(); fx.moveTo(-8 * s, 0); fx.quadraticCurveTo(0, -7 * s, 8 * s, 0); fx.quadraticCurveTo(0, 7 * s, -8 * s, 0); fx.fill(); fx.strokeStyle = 'rgba(255,255,255,.5)'; fx.lineWidth = 1; fx.beginPath(); fx.moveTo(-7 * s, 0); fx.lineTo(7 * s, 0); fx.stroke(); }
      else if (p.tipo === 'faisca') { fx.fillStyle = p.cor; fx.beginPath(); fx.arc(0, 0, 1.8 * s, 0, Math.PI * 2); fx.fill(); }
      fx.restore(); fx.globalAlpha = 1;
      if (p.vida < p.max) vivos++;
    }
    parts = parts.filter((p) => p.vida < p.max);
    if (vivos || parts.length) requestAnimationFrame(quadro); else rodando = false;
  }
  function limpaFx() { parts = []; gotas = []; vaporAte = 0; cfgAtual = null; fx.clearRect(0, 0, W, H); }

  /* ---------- Abertura (uma vez por visita) ---------- */
  const raiz = document.documentElement;
  const abertura = $('#abertura');
  const aberturaPronta = new Promise((ok) => {
    if (!raiz.classList.contains('com-abertura')) { abertura.remove(); ok(); return; }
    try { sessionStorage.setItem('rech-abertura', '1'); } catch (e) { /* sem memória */ }
    let feito = false;
    const termina = (rapido) => {
      if (feito) return; feito = true;
      abertura.classList.add('sai');
      setTimeout(() => { raiz.classList.remove('com-abertura'); abertura.remove(); ok(); }, rapido ? 260 : 650);
    };
    setTimeout(() => termina(false), 2700);
    abertura.addEventListener('click', () => termina(true));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') termina(true); }, { once: true });
    $('#ab-pular').focus({ preventScroll: true });
  });

  /* ---------- O xis aberto ---------- */
  const foto = $('#foto'); const setas = $('#setas'); const etiq = $('#etiquetas');
  let atual = 0; let versao = 0; let ultimaLista = [];

  function sabores(x) {
    const ono = $('#onomato'); ono.textContent = SONS[x.efeito.tipo[0]] || 'HUMMM!';
    ono.classList.remove('vai'); void ono.offsetWidth;
    if (!calmo) { ono.classList.add('vai'); solta(x.efeito, W / 2, H * x.efeito.y); }
  }

  /* Etiquetas: cada ingrediente ganha um nome escrito à mão do lado oposto, com seta e círculo desenhados até o ponto da foto. */
  function etiquetas(x) {
    const lista = L.etiquetas(x.partes); ultimaLista = lista;
    etiq.innerHTML = lista.map((p, k) => `<li class="etiqueta ${p.lado}" style="top:${p.ly}%;--k:${k}"><strong>${p.nome}</strong>${p.det ? `<small>${p.det}</small>` : ''}</li>`).join('');
    requestAnimationFrame(() => desenhaSetas(lista));
  }
  function desenhaSetas(lista) {
    const r = palco.getBoundingClientRect(); const w = r.width; const h = r.height;
    setas.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const els = etiq.querySelectorAll('.etiqueta');
    setas.innerHTML = lista.map((p, k) => {
      const e = els[k].getBoundingClientRect();
      const sx = p.lado === 'esq' ? e.right - r.left - 4 : e.left - r.left + 4; const sy = e.top - r.top + e.height / 2;
      const px = (p.x / 100) * w; const py = (p.y / 100) * h;
      const ang = Math.atan2(py - sy, px - sx); const ex = px - Math.cos(ang) * 17; const ey = py - Math.sin(ang) * 17;
      const cx = (sx + ex) / 2; const cy = Math.min(sy, ey) - 18 - Math.abs(ex - sx) * 0.12;
      const a1 = ang + Math.PI - 0.5; const a2 = ang + Math.PI + 0.5;
      const ponta = `M${ex + Math.cos(a1) * 10},${ey + Math.sin(a1) * 10} L${ex},${ey} L${ex + Math.cos(a2) * 10},${ey + Math.sin(a2) * 10}`;
      const roda = `M${px + 15},${py - 2} C${px + 16},${py - 15} ${px - 14},${py - 16} ${px - 15},${py} C${px - 15},${py + 14} ${px + 13},${py + 15} ${px + 16},${py + 1} L${px + 12},${py - 9}`;
      return `<g style="--k:${k}"><path class="traco sombra" d="M${sx},${sy} Q${cx},${cy} ${ex},${ey}" pathLength="1"/><path class="traco" d="M${sx},${sy} Q${cx},${cy} ${ex},${ey}" pathLength="1"/><path class="traco ponta" d="${ponta}" pathLength="1"/><path class="traco roda" d="${roda}" pathLength="1"/></g>`;
    }).join('');
  }
  new ResizeObserver(() => { if (palco.classList.contains('pronto')) desenhaSetas(ultimaLista); }).observe(palco);

  function apresenta(x, v) {
    if (v !== versao) return;
    palco.classList.remove('pronto'); void palco.offsetWidth;
    etiquetas(x);
    palco.classList.add('pronto');
    setTimeout(() => { if (v === versao) sabores(x); }, calmo ? 0 : 250);
  }

  $('#nomes').addEventListener('click', (e) => {
    const b = e.currentTarget; const ver = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(ver)); b.textContent = ver ? 'Ver a foto limpa' : 'Mostrar o que tem dentro';
    palco.classList.toggle('limpa', !ver);
  });

  /* Sabores */
  function ingredientes(desc) {
    return desc.replace(/\.$/, '').split(/, | e (?=[^,]+$)/).map((s) => s.trim()).filter(Boolean);
  }
  const trilho = $('#trilho');
  trilho.innerHTML = XIS.map((x, i) => `<li><button class="miniatura" type="button" data-i="${i}" aria-current="false"><picture><source type="image/avif" srcset="${img('mini', x.id, 240)}.avif"><img src="${img('mini', x.id, 240)}.webp" width="240" height="240" alt="" loading="lazy"></picture>${x.nome}</button></li>`).join('');
  trilho.addEventListener('click', (e) => { const b = e.target.closest('.miniatura'); if (b) escolhe(Number(b.dataset.i), true); });
  $('#anterior').addEventListener('click', () => escolhe((atual + XIS.length - 1) % XIS.length, true));
  $('#proximo').addEventListener('click', () => escolhe((atual + 1) % XIS.length, true));

  function escolhe(i, entrar) {
    atual = i; const x = XIS[i]; const v = ++versao;
    limpaFx(); palco.classList.remove('pronto'); setas.innerHTML = ''; etiq.innerHTML = '';
    $('#foto-avif').srcset = `${img('corte', x.id, 640)}.avif 640w, ${img('corte', x.id, 1080)}.avif 1080w`;
    $('#foto-webp').srcset = `${img('corte', x.id, 640)}.webp 640w, ${img('corte', x.id, 1080)}.webp 1080w`;
    foto.src = `${img('corte', x.id, 1080)}.webp`; foto.alt = `Xis ${x.nome} cortado ao meio, com o recheio à mostra.`;
    palco.setAttribute('aria-label', `Xis ${x.nome} aberto ao meio`);
    if (entrar && !calmo) { foto.classList.remove('troca'); void foto.offsetWidth; foto.classList.add('troca'); }
    $('#nome').textContent = x.nome; $('#sub').textContent = x.sub; $('#chamada').textContent = x.chamada;
    $('#sabor-num').textContent = `${i + 1} de ${XIS.length}`;
    $('#ingredientes').innerHTML = ingredientes(x.desc).map((s) => `<li>${s}</li>`).join('');
    const nota = $('#nota'); nota.hidden = !x.nota; nota.textContent = x.nota || '';
    $('#pedir').href = x.brendi; $('#pedir').textContent = `Pedir o ${x.nome} na Brendi`;
    trilho.querySelectorAll('.miniatura').forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
    const ativo = trilho.children[i];
    if (ativo && entrar) {
      trilho.scrollTo({ left: ativo.offsetLeft - (trilho.clientWidth - ativo.offsetWidth) / 2, behavior: calmo ? 'auto' : 'smooth' });
      const r = palco.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight - 80) palco.scrollIntoView({ block: 'center', behavior: calmo ? 'auto' : 'smooth' });
    }
    const pronto = foto.complete && foto.naturalWidth ? Promise.resolve() : new Promise((ok) => { foto.addEventListener('load', ok, { once: true }); foto.addEventListener('error', ok, { once: true }); });
    Promise.all([pronto, aberturaPronta]).then(() => apresenta(x, v));
    const prox = XIS[(i + 1) % XIS.length]; const pre = new Image(); pre.src = `${img('corte', prox.id, 640)}.webp`;
  }
  escolhe(0, false);

  /* ---------- Mata-mata ---------- */
  const mata = $('#mata'); const porId = Object.fromEntries(XIS.map((x) => [x.id, x]));
  let tor = null; let travado = false; let semente = Date.now() % 100000;
  const telas = ['inicio', 'duelo', 'classificados', 'campeao'];
  const mostra = (n) => telas.forEach((t) => { $(`#tela-${t}`).hidden = t !== n; });
  function abreMata() {
    if (!mata.open) mata.showModal();
    if (!tor || tor.campeao === null && !tor.historico.length) mostra('inicio');
    history.replaceState(null, '', '#campeao');
  }
  document.querySelectorAll('[data-abre-mata]').forEach((b) => b.addEventListener('click', abreMata));
  $('#mata-fechar').addEventListener('click', () => mata.close());
  mata.addEventListener('close', () => { if (location.hash === '#campeao') history.replaceState(null, '', location.pathname + location.search); paraConfete(); });
  mata.addEventListener('click', (e) => { if (e.target === mata && window.innerWidth >= 960) mata.close(); });
  $('#comecar').addEventListener('click', comecar);
  $('#de-novo').addEventListener('click', () => { semente += 7919; comecar(); });

  function comecar() { tor = L.torneio(XIS.map((x) => x.id), semente); paraConfete(); mostra('duelo'); duelo(); }
  function cartao(x) { return `<picture><source type="image/avif" srcset="${img('corte', x.id, 640)}.avif"><img src="${img('corte', x.id, 640)}.webp" width="640" height="640" alt=""></picture><span><strong>${x.nome}</strong><small>${x.sub}</small></span>`; }
  function duelo() {
    const d = tor.duelo(); travado = false;
    $('#fase').textContent = tor.fase();
    $('#progresso-texto').textContent = tor.fase() === 'Final' ? 'Grande final' : `Duelo ${tor.numero()} de ${tor.total}`;
    $('#progresso').style.width = `${((tor.numero() - 1) / tor.total) * 100}%`;
    const bs = $('#duelo').querySelectorAll('.lutador');
    d.forEach((id, k) => {
      const b = bs[k]; const x = porId[id]; b.dataset.id = id; b.className = 'lutador'; b.innerHTML = cartao(x);
      b.setAttribute('aria-label', `Escolher o Xis ${x.nome}`);
      if (!calmo) { void b.offsetWidth; b.classList.add(k ? 'entra-b' : 'entra-a'); }
    });
  }
  $('#duelo').addEventListener('click', (e) => {
    const b = e.target.closest('.lutador'); if (!b || travado) return;
    travado = true; vibra(15);
    const outro = [...$('#duelo').querySelectorAll('.lutador')].find((o) => o !== b);
    b.classList.add('venceu'); outro.classList.add('perdeu');
    const r = tor.escolhe(b.dataset.id);
    setTimeout(() => {
      if (r.campeao) return campeao(r.campeao);
      if (r.faseTerminou) return classificados(r.faseTerminou, r.classificados);
      duelo();
    }, calmo ? 250 : 850);
  });
  function classificados(fase, lista) {
    mostra('classificados');
    $('#classif-fase').textContent = `${fase} encerrada`;
    const prox = tor.fase();
    $('#classif-titulo').textContent = prox === 'Final' ? 'Os dois da grande final' : `Classificados para a ${prox.toLowerCase()}`.replace('para a quartas de final', 'para as quartas');
    $('#classificados').innerHTML = lista.map((id, i) => `<li style="animation-delay:${i * 0.07}s"><img src="${img('mini', id, 240)}.webp" width="240" height="240" alt="">${porId[id].nome}</li>`).join('');
    $('#seguir').textContent = prox === 'Final' ? 'Bora pra final' : prox === 'Semifinal' ? 'Bora pra semi' : 'Bora pras quartas';
    $('#seguir').focus();
  }
  $('#seguir').addEventListener('click', () => { mostra('duelo'); duelo(); });

  function campeao(id) {
    const x = porId[id]; mostra('campeao');
    $('#campeao-img').src = `${img('corte', id, 640)}.webp`; $('#campeao-img').alt = `Xis ${x.nome}`;
    $('#campeao-nome').textContent = x.nome;
    const el = tor.caminho(id).map((i) => porId[i].nome);
    $('#campeao-caminho').textContent = `Pelo caminho ficaram ${el.length > 1 ? el.slice(0, -1).join(', ') + ' e ' + el[el.length - 1] : el[0]}.`;
    $('#campeao-pedir').href = x.brendi; $('#campeao-pedir').textContent = `Pedir o ${x.nome}`;
    $('#compartilhar-aviso').textContent = '';
    vibra([20, 40, 20, 40, 60]);
    if (!calmo) confete();
    $('#campeao-pedir').focus({ preventScroll: true });
  }

  /* Confete */
  let confeteId = 0;
  function confete() {
    const c = $('#confete'); const r = c.getBoundingClientRect(); const ctx = c.getContext('2d'); const d = Math.min(2, devicePixelRatio || 1);
    c.width = r.width * d; c.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    const cores = ['#e9422f', '#ffffff', '#2b140b', '#ff8a1f', '#19a34a'];
    const ps = Array.from({ length: 160 }, () => ({ x: r.width / 2 + rnd(-40, 40), y: r.height * 0.35, vx: rnd(-9, 9), vy: rnd(-16, -4), r: rnd(0, 6), vr: rnd(-0.3, 0.3), w: rnd(6, 12), h: rnd(3, 7), c: cores[Math.floor(rnd(0, cores.length))] }));
    let n = 0;
    (function f() {
      ctx.clearRect(0, 0, r.width, r.height); n++;
      for (const p of ps) { p.vy += 0.32; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2))); ctx.restore(); }
      if (n < 220) confeteId = requestAnimationFrame(f); else ctx.clearRect(0, 0, r.width, r.height);
    })();
  }
  function paraConfete() { cancelAnimationFrame(confeteId); const c = $('#confete'); c.getContext('2d').clearRect(0, 0, c.width, c.height); }

  /* Imagem para compartilhar */
  const carrega = (src) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src; });
  async function imagemCampeao(id) {
    const x = porId[id]; const el = tor.caminho(id).map((i) => porId[i].nome);
    await Promise.all([document.fonts.load('64px "Lilita One"'), document.fonts.load('800 30px Nunito')]).catch(() => {});
    const [foto, logo] = await Promise.all([carrega(`${img('corte', id, 640)}.webp`), carrega('assets/images/marca/logo-460w.webp')]);
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const g = c.getContext('2d');
    g.fillStyle = '#ffd21d'; g.fillRect(0, 0, 1080, 1350);
    g.fillStyle = 'rgba(233,66,47,.14)'; for (let y = 8; y < 1350; y += 22) for (let x = 8; x < 1080; x += 22) { g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); }
    g.drawImage(logo, 390, 40, 300, 290);
    g.textAlign = 'center'; g.fillStyle = '#2b140b'; g.font = '64px "Lilita One"'; g.fillText('MEU CAMPEÃO É O', 540, 400);
    g.save(); g.beginPath(); g.arc(540, 690, 250, 0, 7); g.fillStyle = '#2b140b'; g.fill(); g.beginPath(); g.arc(540, 690, 236, 0, 7); g.clip(); g.drawImage(foto, 290, 440, 500, 500); g.restore();
    g.font = '104px "Lilita One"'; g.lineWidth = 14; g.strokeStyle = '#2b140b'; g.fillStyle = '#e9422f'; g.lineJoin = 'round';
    const nome = `Xis ${x.nome}`; g.strokeText(nome, 540, 1060); g.fillText(nome, 540, 1060);
    g.fillStyle = '#2b140b'; g.font = '800 34px Nunito';
    const linha = `Passou por ${el.length > 1 ? el.slice(0, -1).join(', ') + ' e ' + el[el.length - 1] : el[0]}`; quebra(g, linha, 540, 1130, 900, 44);
    g.font = '800 30px Nunito'; g.fillText('E o teu? Monta o teu mata-mata.', 540, 1250);
    g.fillStyle = 'rgba(43,20,11,.7)'; g.font = '700 22px Nunito'; g.fillText('Conceito Marcos Dev · não é o site oficial do Recheadinhos', 540, 1310);
    return new Promise((ok) => c.toBlob(ok, 'image/png'));
  }
  function quebra(g, t, x, y, max, alt) {
    const ps = t.split(' '); let l = ''; let yy = y;
    for (const p of ps) { const tt = l ? `${l} ${p}` : p; if (g.measureText(tt).width > max && l) { g.fillText(l, x, yy); l = p; yy += alt; } else l = tt; }
    g.fillText(l, x, yy);
  }
  $('#compartilhar').addEventListener('click', async () => {
    const aviso = $('#compartilhar-aviso'); aviso.textContent = 'Montando a imagem...';
    try {
      const id = tor.campeao; const blob = await imagemCampeao(id);
      const arq = new File([blob], `meu-campeao-recheadinhos.png`, { type: 'image/png' });
      const texto = L.textoCampeao(porId[id].nome, tor.caminho(id).map((i) => porId[i].nome));
      if (navigator.canShare && navigator.canShare({ files: [arq] })) { await navigator.share({ files: [arq], text: texto }); aviso.textContent = ''; return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = arq.name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      aviso.textContent = 'Imagem salva. É só postar no Story ou mandar no grupo.';
    } catch (e) { aviso.textContent = e && e.name === 'AbortError' ? '' : 'Não deu para montar a imagem agora.'; }
  });

  /* Atalhos por endereço */
  function rota() { if (location.hash === '#campeao') abreMata(); }
  window.addEventListener('hashchange', rota); rota();
})();
