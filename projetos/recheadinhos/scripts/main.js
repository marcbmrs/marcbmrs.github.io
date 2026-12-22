/* Interações do conceito: o corte (palco) e o mata-mata (dialog). Regras puras em logica.js. */
(function () {
  'use strict';
  const { CASA, XIS } = window.DADOS;
  const L = window.Logica;
  const $ = (s, r = document) => r.querySelector(s);
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vibra = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* sem vibração */ } };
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
  const rastroC = $('#rastro'); const rx = rastroC.getContext('2d');
  const palco = $('#palco');
  let W = 0; let H = 0; let dpr = 1;
  function medir() {
    const r = palco.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height;
    for (const c of [fxC, rastroC]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); }
  }
  new ResizeObserver(medir).observe(palco); medir();

  let parts = []; let gotas = []; let fios = null; let rodando = false; let vaporAte = 0; let cfgAtual = null;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const chao = () => H - 4;

  function solta(cfg, ox, oy) {
    cfgAtual = cfg; parts = []; gotas = [];
    const y0 = H * cfg.y;
    for (const tipo of cfg.tipo) {
      if (tipo === 'calda' || tipo === 'mel') {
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
    if (fios) { desenhaFios(); vivos++; }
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
  function limpaFx() { parts = []; gotas = []; fios = null; vaporAte = 0; cfgAtual = null; fx.clearRect(0, 0, W, H); }

  /* ---------- O corte ---------- */
  const tampa = $('#tampa'); const faca = $('#faca');
  let atual = 0; let estado = 'fechado'; let traco = []; let jaCortou = false;

  function caixaTampa() { const p = palco.getBoundingClientRect(); const t = tampa.getBoundingClientRect(); return { x: t.left - p.left, y: t.top - p.top, w: t.width, h: t.height }; }

  palco.addEventListener('pointerdown', (e) => {
    if (estado !== 'fechado' || e.target.closest('.pino')) return;
    try { palco.setPointerCapture(e.pointerId); } catch (erro) { /* ponteiro sintético */ }
    traco = []; estado = 'cortando'; palco.classList.add('cortando'); ponto(e);
  });
  palco.addEventListener('pointermove', (e) => { if (estado === 'cortando') ponto(e); });
  const solta1 = () => {
    if (estado !== 'cortando') return;
    palco.classList.remove('cortando');
    const c = L.corteValido(traco, caixaTampa());
    if (c) corta(c); else { estado = 'fechado'; apagaRastro(); }
  };
  palco.addEventListener('pointerup', solta1); palco.addEventListener('pointercancel', solta1);

  function ponto(e) {
    const r = palco.getBoundingClientRect(); const p = { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() };
    traco.push(p); faca.style.left = p.x + 'px'; faca.style.top = p.y + 'px';
    if (traco.length > 1) { const a = traco[traco.length - 2]; faca.style.transform = `translate(-14%, -50%) rotate(${Math.atan2(p.y - a.y, p.x - a.x)}rad)`; }
    desenhaRastro();
    const c = L.corteValido(traco, caixaTampa());
    if (c && Math.hypot(c.b.x - c.a.x, c.b.y - c.a.y) > caixaTampa().w * 0.82) solta1();
  }
  function desenhaRastro() {
    rx.clearRect(0, 0, W, H); if (traco.length < 2) return;
    rx.lineCap = 'round'; rx.lineJoin = 'round';
    for (const [lw, cor] of [[14, 'rgba(255,255,255,.25)'], [5, 'rgba(255,255,255,.95)']]) {
      rx.lineWidth = lw; rx.strokeStyle = cor; rx.beginPath(); rx.moveTo(traco[0].x, traco[0].y); for (const p of traco) rx.lineTo(p.x, p.y); rx.stroke();
    }
  }
  function apagaRastro() {
    if (calmo) { rx.clearRect(0, 0, W, H); return; }
    let a = 1; (function f() { a -= 0.1; rx.globalCompositeOperation = 'destination-out'; rx.fillStyle = 'rgba(0,0,0,.25)'; rx.fillRect(0, 0, W, H); rx.globalCompositeOperation = 'source-over'; if (a > 0) requestAnimationFrame(f); else rx.clearRect(0, 0, W, H); })();
  }

  function corta(c) {
    estado = 'aberto'; jaCortou = true; palco.classList.add('ja-cortou');
    const x = XIS[atual]; const cx_ = caixaTampa();
    const local = (p) => ({ x: p.x - cx_.x, y: p.y - cx_.y });
    const m = L.metades(local(c.a), local(c.b), cx_.w, cx_.h);
    const meio = { x: (c.a.x + c.b.x) / 2, y: (c.a.y + c.b.y) / 2 };
    palco.style.setProperty('--cx', `${(meio.x / W) * 100}%`); palco.style.setProperty('--cy', `${(meio.y / H) * 100}%`);
    vibra([12, 30, 18]); apagaRastro();
    if (calmo) { tampa.classList.add('cortada'); abre(x); return; }
    const pao = tampa.querySelector('img');
    const meias = [m.a, m.b].map((poly) => { const d = document.createElement('div'); d.className = 'meia'; d.style.clipPath = poly; d.innerHTML = `<img src="${pao.currentSrc || pao.src}" alt="">`; tampa.appendChild(d); return d; });
    tampa.classList.add('cortada');
    const n = m.normal; const dist = Math.max(W, H) * 0.75; const t0 = performance.now(); const dur = 950;
    const cheese = x.efeito.tipo.includes('queijo');
    if (cheese) fios = { a: c.a, b: c.b, n, p: 0, cor: x.efeito.cor };
    setTimeout(() => abre(x), 120);
    (function anima(t) {
      const p = Math.min(1, (t - t0) / dur); const e = 1 - Math.pow(1 - p, 3);
      const d = dist * (cheese ? Math.max(0, e * 1.1 - 0.1) : e);
      meias[0].style.transform = `translate(${n.x * d}px, ${n.y * d}px) rotate(${-10 * e}deg)`;
      meias[1].style.transform = `translate(${-n.x * d}px, ${-n.y * d}px) rotate(${10 * e}deg)`;
      meias.forEach((mm) => { mm.style.opacity = String(1 - Math.max(0, (p - 0.55) / 0.45)); });
      if (fios) fios.p = e;
      if (p < 1) requestAnimationFrame(anima); else { meias.forEach((mm) => mm.remove()); fios = null; }
    })(t0);
  }
  function desenhaFios() {
    const f = fios; if (f.p > 0.62) return;
    const k = f.p / 0.62; const d = Math.max(W, H) * 0.75 * Math.max(0, f.p * 1.1 - 0.1);
    fx.strokeStyle = f.cor; fx.lineCap = 'round';
    for (let i = 1; i <= 7; i++) {
      const s = i / 8; const bx = f.a.x + (f.b.x - f.a.x) * s; const by = f.a.y + (f.b.y - f.a.y) * s;
      const ax = bx + f.n.x * d * 0.3; const ay = by + f.n.y * d * 0.3; const cx2 = bx - f.n.x * d * 0.3; const cy2 = by - f.n.y * d * 0.3;
      fx.lineWidth = Math.max(1, (7 - k * 6) * (0.6 + 0.4 * Math.sin(i * 1.7)));
      fx.beginPath(); fx.moveTo(ax, ay); fx.quadraticCurveTo(bx, by + 26 * k, cx2, cy2); fx.stroke();
    }
    if (!rodando) { rodando = true; requestAnimationFrame(quadro); }
  }

  function abre(x) {
    palco.classList.add('aberto');
    palco.setAttribute('aria-label', `Xis ${x.nome} cortado. Toque nos pontos para ver cada ingrediente.`);
    $('#cortar').hidden = true; $('#fechar').hidden = false;
    const ono = $('#onomato'); ono.textContent = SONS[x.efeito.tipo[0]] || 'HUMMM!'; ono.classList.remove('vai'); void ono.offsetWidth; if (!calmo) ono.classList.add('vai');
    if (!calmo) solta(x.efeito, W / 2, H * x.efeito.y);
  }

  function fecha(entrar = true) {
    estado = 'fechado'; palco.classList.remove('aberto', 'cortando'); tampa.classList.remove('cortada');
    tampa.querySelectorAll('.meia').forEach((m) => m.remove());
    limpaFx(); rx.clearRect(0, 0, W, H); escondeParte();
    $('#cortar').hidden = false; $('#fechar').hidden = true;
    palco.setAttribute('aria-label', 'Xis fechado. Passe o dedo de um lado ao outro do pão, ou use o botão Cortar.');
    if (entrar && !calmo) { tampa.classList.remove('entra'); void tampa.offsetWidth; tampa.classList.add('entra'); }
  }

  $('#cortar').addEventListener('click', () => {
    if (estado !== 'fechado') return;
    const b = caixaTampa(); const y = b.y + b.h * 0.5;
    corta({ a: { x: b.x + b.w * 0.04, y: y - 6 }, b: { x: b.x + b.w * 0.96, y: y + 6 } });
    $('#fechar').focus({ preventScroll: true });
  });
  $('#fechar').addEventListener('click', () => { fecha(); $('#cortar').focus({ preventScroll: true }); });

  /* Ingredientes */
  const parte = $('#parte');
  function escondeParte() { parte.classList.remove('mostra'); parte.innerHTML = ''; $('#pinos').querySelectorAll('.pino').forEach((p) => p.setAttribute('aria-pressed', 'false')); }
  function pinos(x) {
    $('#pinos').innerHTML = x.partes.map((p, i) => `<button class="pino" type="button" style="left:${p.x}%;top:${p.y}%;transition-delay:${0.5 + i * 0.12}s" aria-pressed="false" aria-label="${p.nome}" data-i="${i}"></button>`).join('');
  }
  $('#pinos').addEventListener('click', (e) => {
    const b = e.target.closest('.pino'); if (!b) return;
    const p = XIS[atual].partes[b.dataset.i]; const ja = b.getAttribute('aria-pressed') === 'true';
    escondeParte(); if (ja) return;
    b.setAttribute('aria-pressed', 'true'); vibra(8);
    parte.innerHTML = `<strong>${p.nome}</strong>${p.det || 'no recheio'}`; parte.classList.add('mostra');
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
    atual = i; const x = XIS[i];
    fecha(entrar);
    $('#foto-avif').srcset = `${img('corte', x.id, 640)}.avif 640w, ${img('corte', x.id, 1080)}.avif 1080w`;
    $('#foto-webp').srcset = `${img('corte', x.id, 640)}.webp 640w, ${img('corte', x.id, 1080)}.webp 1080w`;
    const f = $('#foto'); f.src = `${img('corte', x.id, 1080)}.webp`; f.alt = `Xis ${x.nome} cortado ao meio, com o recheio à mostra.`;
    $('#nome').textContent = x.nome; $('#sub').textContent = x.sub; $('#chamada').textContent = x.chamada;
    $('#sabor-num').textContent = `${i + 1} de ${XIS.length}`;
    $('#ingredientes').innerHTML = ingredientes(x.desc).map((s) => `<li>${s}</li>`).join('');
    const nota = $('#nota'); nota.hidden = !x.nota; nota.textContent = x.nota || '';
    $('#pedir').href = x.brendi; $('#pedir').textContent = `Pedir o ${x.nome} na Brendi`;
    pinos(x);
    trilho.querySelectorAll('.miniatura').forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
    const ativo = trilho.children[i];
    if (ativo && entrar) {
      trilho.scrollTo({ left: ativo.offsetLeft - (trilho.clientWidth - ativo.offsetWidth) / 2, behavior: calmo ? 'auto' : 'smooth' });
      const r = palco.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight - 80) palco.scrollIntoView({ block: 'center', behavior: calmo ? 'auto' : 'smooth' });
    }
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
