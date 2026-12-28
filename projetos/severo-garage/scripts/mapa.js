/* Severo Garage V6 · Estrada da Fome · câmera, carro, toque e teclado.
   Carregado sob demanda por main.js, depois de rota.js e mundo.js. Nada sai da página: chegar numa garagem só abre a folha com o link da loja. */
(function () {
  const R = window.Rota, M = window.Mundo, E = window.Estrada;
  const $ = s => document.querySelector(s);
  const palco = $('#palco'), tela = $('#tela'), ctx = tela.getContext('2d'), volante = $('#volante'), painel = $('.painel-estrada'), entrar = $('#entrar');
  const placas = [...palco.querySelectorAll('#placas [data-garagem]')];
  const W = M.W, H = M.H, B = M.BORDA;
  const limita = (v, a, b) => Math.min(b, Math.max(a, v));
  const suave = t => t * t * (3 - 2 * t);
  const reduz = () => E.reduz();
  const nomes = Object.fromEntries(placas.map(b => [b.dataset.garagem, b.dataset.nome]));

  let base = null, luzes = null, pronto = false, visivel = false, quadro = 0, antes = 0, tempo = 0;
  let larg = 0, alt = 0, dpr = 1, encaixe = 0.3, ox = 0, oy = 0;
  const cam = { x: W / 2, y: H / 2, z: 1 }, alvoCam = { x: W / 2, y: H / 2, z: 1 };
  let noite = 1, alvoNoite = 1, modoCam = 'tudo';
  const inicio = R.ponto(R.PARTIDA.id, R.PARTIDA.s);
  const car = { tipo: 'cupe', id: R.PARTIDA.id, s: R.PARTIDA.s, x: inicio.x, y: inicio.y, ang: inicio.ang, vel: 0, mergulho: 0, volante: 0, giro: 0, freio: 0, sentido: 1, pulso: 0 };
  const gar = Object.fromEntries(M.GARAGENS.map(g => [g.id, { porta: 0.1, alvoPorta: 0.1, brilho: 0, alvoBrilho: 0, alerta: 0 }]));
  let viagem = null, manual = null, perto = null, estacionado = null, freada = 0, espera = 0;

  /* ---------- camadas fixas ---------- */
  function pintarCamadas() {
    const res = limita(encaixe * dpr * 1.7, 0.9, 1.7);
    const criar = fator => { const c = document.createElement('canvas'); c.width = Math.round((W + B * 2) * res * fator); c.height = Math.round((H + B * 2) * res * fator); const x = c.getContext('2d'); x.scale(res * fator, res * fator); x.translate(B, B); return [c, x]; };
    const [cb, xb] = criar(1), [cl, xl] = criar(0.5);
    xl.globalCompositeOperation = 'lighter';
    M.pintar(xb, xl);
    base = cb; luzes = cl;
  }

  /* ---------- medidas e câmera ---------- */
  function medir() {
    const r = palco.getBoundingClientRect();
    larg = r.width; alt = r.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
    tela.width = Math.round(larg * dpr); tela.height = Math.round(alt * dpr);
    const p = painel.getBoundingClientRect(), largo = larg >= 900;
    const area = largo ? { x: p.right - r.left + 12, y: 12, w: larg - (p.right - r.left) - 24, h: alt - 24 } : { x: 6, y: p.bottom - r.top + 4, w: larg - 12, h: alt - (p.bottom - r.top) - 12 };
    encaixe = Math.min(area.w / (W + B * 2), area.h / (H + B * 2));
    ox = area.x + area.w / 2; oy = area.y + area.h / 2;
  }
  const naTela = (x, y) => [ox + (x - cam.x) * encaixe * cam.z, oy + (y - cam.y) * encaixe * cam.z];
  const noMundo = (sx, sy) => [cam.x + (sx - ox) / (encaixe * cam.z), cam.y + (sy - oy) / (encaixe * cam.z)];
  function mirar(modo, x, y, z) {
    modoCam = modo;
    if (modo === 'tudo') { alvoCam.x = W / 2; alvoCam.y = H / 2; alvoCam.z = 1; return; }
    if (modo === 'garagem') { alvoCam.x = x; alvoCam.y = y; alvoCam.z = z; return; }
    const folgaX = (W + B * 2) / 2 * (1 - 1 / z), folgaY = (H + B * 2) / 2 * (1 - 1 / z);
    alvoCam.z = z; alvoCam.x = limita(x, W / 2 - folgaX, W / 2 + folgaX); alvoCam.y = limita(y, H / 2 - folgaY, H / 2 + folgaY + (modo === 'garagem' ? 400 : 0));
  }

  /* ---------- carro ---------- */
  function posicionar() { const p = R.ponto(car.id, car.s); car.x = p.x; car.y = p.y; return p; }
  function definirCarro(modelo, animar) {
    const tipo = R.CARROS[modelo] || 'cupe';
    if (tipo !== car.tipo && animar && !reduz()) car.pulso = 1;
    car.tipo = tipo;
    volante.setAttribute('aria-label', `Carro do ${E.nomeModelo()}. Arrasta pelas estradas ou usa as setas pra dirigir`);
  }
  function fecharOutras(menos) { for (const [id, g] of Object.entries(gar)) if (id !== menos) { g.alvoPorta = 0.1; g.alvoBrilho = 0; } }

  function ir(id) {
    if (!gar[id]) return;
    const no = Object.keys(R.NOS).find(k => R.NOS[k].garagem === id), porta = 'porta-' + no;
    manual = null; clearTimeout(espera);
    fecharOutras(id);
    gar[id].alvoBrilho = 1; gar[id].alerta = 1;
    const jaNaPorta = car.id === porta && car.s > R.TRECHOS[porta].comp - 4;
    if (reduz() || jaNaPorta || (viagem && viagem.destino === id)) {
      /* sem espera: quem toca de novo, quem já está na porta ou quem prefere menos movimento entra direto */
      viagem = null; car.id = porta; car.s = R.TRECHOS[porta].comp; car.ang = posicionar().ang; car.vel = 0;
      gar[id].alvoPorta = 1; if (reduz()) { gar[id].porta = 1; gar[id].brilho = 1; gar[id].alerta = 0; }
      return chegar(id, reduz() || jaNaPorta ? 0 : 120);
    }
    const rota = R.caminho({ id: car.id, s: car.s }, id);
    if (!rota) return;
    const pts = [];
    for (let d = 0; d <= rota.comp; d += 9) { const p = R.noCaminho(rota, d); pts.push([p.x, p.y]); }
    viagem = { rota, pts, destino: id, t: 0, T: limita(0.95 + rota.comp / 800, 1.2, 2.5), d: 0 };
    estacionado = null;
    atualizarEntrar();
  }
  function chegar(id, atraso) {
    viagem = null; estacionado = id; freada = 0.7; car.vel = 0;
    const g = M.GARAGENS.find(x => x.id === id);
    if (!reduz()) {
      /* a garagem fica onde a folha não cobre: no alto no celular, à direita no computador */
      const largo = larg >= 900, z = largo ? 1.7 : 2, tx = largo ? larg * 0.84 : larg / 2, ty = largo ? alt * 0.46 : painel.getBoundingClientRect().bottom - palco.getBoundingClientRect().top + 64;
      mirar('garagem', g.px - (tx - ox) / (encaixe * z), g.py - 62 - (ty - oy) / (encaixe * z), z);
    }
    atualizarEntrar();
    if (atraso === 0) E.aoChegar(id); else espera = setTimeout(() => E.aoChegar(id), atraso == null ? 160 : atraso);
  }
  /* a folha fechou: o portão desce e a câmera volta a mostrar tudo */
  function sair() { fecharOutras(null); mirar('tudo'); }
  function cancelar() { viagem = null; clearTimeout(espera); }

  function atualizarEntrar() {
    const mostra = !!perto && !viagem && estacionado !== perto;
    if (entrar.hidden === mostra || (mostra && entrar.dataset.garagem !== perto)) {
      entrar.hidden = !mostra;
      if (mostra) { entrar.dataset.garagem = perto; entrar.querySelector('span').textContent = 'Entrar em ' + nomes[perto]; }
    }
  }

  /* ---------- um passo do mundo ---------- */
  function passo(dt) {
    tempo += dt;
    noite += (alvoNoite - noite) * Math.min(1, dt * 2.6);
    const velAntes = car.vel;
    let alvoAng = car.ang;
    if (viagem) {
      viagem.t += dt;
      const f = suave(limita(viagem.t / viagem.T, 0, 1)), d = viagem.rota.comp * f, p = R.noCaminho(viagem.rota, d);
      car.vel = (d - viagem.d) / dt; viagem.d = d;
      car.id = p.id; car.s = p.s; car.x = p.x; car.y = p.y; alvoAng = p.ang;
      const g = M.GARAGENS.find(x => x.id === viagem.destino);
      if (viagem.rota.comp - d < 190) gar[viagem.destino].alvoPorta = 1;
      mirar('segue', p.x + (g.px - p.x) * 0.3, p.y + (g.py - p.y) * 0.3, larg >= 900 ? 1.25 : 1.45);
      if (viagem.t >= viagem.T) { car.ang = p.ang; chegar(viagem.destino); }
    } else if (manual) {
      let fx, fy;
      if (manual.tecla) { fx = car.x + manual.tecla[0] * 95; fy = car.y + manual.tecla[1] * 95; } else [fx, fy] = noMundo(manual.sx, manual.sy);
      const t = R.TRECHOS[car.id];
      let alvoS = car.s;
      if (Math.hypot(fx - car.x, fy - car.y) > 12) alvoS = R.projetar(car.id, fx, fy, car.s, 240).s;
      /* na ponta do trecho, o gesto escolhe a próxima estrada */
      const ponta = alvoS <= 1.5 ? 0 : alvoS >= t.comp - 1.5 ? 1 : -1, no = ponta < 0 ? null : R.noDaPonta(car.id, ponta);
      if (no && Math.abs(car.s - (ponta ? t.comp : 0)) < 7) {
        const saida = R.escolherSaida(no, fx, fy, 64);
        if (saida.id !== car.id && saida.d < Math.hypot(fx - R.NOS[no].x, fy - R.NOS[no].y) - 6) { car.id = saida.id; car.s = saida.ponta ? R.TRECHOS[saida.id].comp : 0; alvoS = car.s; }
      }
      const ds = limita((alvoS - car.s) * 9 * dt, -640 * dt, 640 * dt);
      car.s = limita(car.s + ds, 0, R.TRECHOS[car.id].comp);
      const p = posicionar();
      car.vel = Math.abs(ds) / dt;
      if (Math.abs(ds) > 0.05) car.sentido = ds > 0 ? 1 : -1;
      alvoAng = car.sentido > 0 ? p.ang : p.ang + Math.PI;
      estacionado = null;
      const tr = R.TRECHOS[car.id];
      if (tr.tipo === 'entrada' && car.s > tr.comp - 5 && ds > 0.01) { manual = null; volante.classList.remove('pegando'); ir(tr.garagem); }
    } else car.vel += (0 - car.vel) * Math.min(1, dt * 8);

    /* direção, suspensão, rodas e freio */
    let dif = ((alvoAng - car.ang + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    car.ang += dif * Math.min(1, dt * 13);
    car.volante += (limita(dif * 1.7, -0.55, 0.55) - car.volante) * Math.min(1, dt * 12);
    const acel = (car.vel - velAntes) / Math.max(dt, 0.001);
    car.mergulho += (limita(-acel / 700, -1.6, 1.6) - car.mergulho) * Math.min(1, dt * 7);
    car.giro += car.vel * dt;
    freada = Math.max(0, freada - dt);
    car.freio += ((freada > 0 || acel < -260 ? 1 : 0) - car.freio) * Math.min(1, dt * 12);
    car.pulso = Math.max(0, car.pulso - dt * 1.8);

    /* garagem por perto reage antes de o carro chegar */
    const achado = viagem ? null : R.garagemPerto(car.x, car.y, 118);
    const novo = achado ? achado.id : R.TRECHOS[car.id].tipo === 'entrada' ? R.TRECHOS[car.id].garagem : null;
    if (novo !== perto) { perto = novo; atualizarEntrar(); }
    for (const [id, g] of Object.entries(gar)) {
      const destino = (viagem && viagem.destino === id) || estacionado === id;
      if (!destino) { g.alvoPorta = perto === id ? 0.4 : 0.1; g.alvoBrilho = perto === id ? 0.7 : 0; }
      g.porta += (g.alvoPorta - g.porta) * Math.min(1, dt * 5.5);
      g.brilho += (g.alvoBrilho - g.brilho) * Math.min(1, dt * 7);
      g.alerta = Math.max(0, g.alerta - dt * 2.4);
    }
    const kc = Math.min(1, dt * (modoCam === 'segue' ? 3.2 : 4.6));
    cam.x += (alvoCam.x - cam.x) * kc; cam.y += (alvoCam.y - cam.y) * kc; cam.z += (alvoCam.z - cam.z) * kc;
  }

  /* ---------- desenho ---------- */
  function desenhar() {
    const s = encaixe * cam.z;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, tela.width, tela.height);
    ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * (ox - cam.x * s), dpr * (oy - cam.y * s));
    ctx.fillStyle = 'rgba(0,0,0,.34)'; ctx.fillRect(-B + 10, -B + 18, W + B * 2, H + B * 2); ctx.fillRect(-B + 4, -B + 8, W + B * 2, H + B * 2);
    ctx.drawImage(base, -B, -B, W + B * 2, H + B * 2);
    const k = Object.assign({}, car);
    if (car.pulso > 0) { const e = Math.sin(car.pulso * Math.PI) * 0.16; k.mergulho += e * 4; }
    /* tudo que tem cor de dia */
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    for (const g of M.GARAGENS) if (g.py < car.y + 30) M.garagem(ctx, g, gar[g.id]);
    M.carro(ctx, car.tipo, k);
    for (const g of M.GARAGENS) if (g.py >= car.y + 30) M.garagem(ctx, g, gar[g.id]);
    ctx.restore();
    /* o entardecer: tom azul-violeta multiplicado, nunca preto */
    const tom = v => Math.round(255 - (255 - v) * noite);
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgb(${tom(116)},${tom(114)},${tom(172)})`; ctx.fillRect(-B, -B, W + B * 2, H + B * 2);
    /* luzes somadas por cima */
    ctx.globalCompositeOperation = 'lighter';
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    ctx.globalAlpha = noite; ctx.drawImage(luzes, -B, -B, W + B * 2, H + B * 2); ctx.globalAlpha = 1;
    if (noite > 0.02) { const g = ctx.createLinearGradient(0, 0, W, H * 0.5); g.addColorStop(0, `rgba(255,120,40,${0.16 * noite})`); g.addColorStop(0.5, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    if (viagem) {
      /* o trajeto se acende do carro até a garagem */
      const ate = Math.min(viagem.pts.length, Math.ceil(viagem.pts.length * Math.min(1, viagem.t / 0.38))), de = Math.floor(viagem.d / 9);
      if (ate - de > 1) { ctx.lineJoin = ctx.lineCap = 'round'; ctx.beginPath(); for (let i = de; i < ate; i++) i === de ? ctx.moveTo(viagem.pts[i][0], viagem.pts[i][1]) : ctx.lineTo(viagem.pts[i][0], viagem.pts[i][1]);
        ctx.strokeStyle = 'rgba(255,190,40,.22)'; ctx.lineWidth = 20; ctx.stroke(); ctx.strokeStyle = 'rgba(255,205,70,.85)'; ctx.lineWidth = 4.5; ctx.setLineDash([2, 12]); ctx.stroke(); ctx.setLineDash([]); }
    }
    for (const g of M.GARAGENS) M.garagemLuz(ctx, g, gar[g.id], noite, tempo);
    M.carroLuz(ctx, car.tipo, k, noite);
    if (car.pulso > 0) M.brilho(ctx, car.x, car.y, 90, '255,226,150', 0.5 * Math.sin(car.pulso * Math.PI));
    ctx.restore();
    ctx.globalCompositeOperation = 'source-over';
    /* botões e volante acompanham a câmera */
    for (const b of placas) {
      const g = M.GARAGENS.find(x => x.id === b.dataset.garagem), m = M.medidas(g);
      const [x0, y0] = naTela(g.px - M.MEIA - 6, m.topo - 48), [x1, y1] = naTela(g.px + M.MEIA + 6, m.yb + 8);
      const w = Math.max(48, x1 - x0), h = Math.max(44, y1 - y0);
      b.style.transform = `translate3d(${((x0 + x1) / 2 - w / 2).toFixed(1)}px,${((y0 + y1) / 2 - h / 2).toFixed(1)}px,0)`;
      b.style.width = w.toFixed(1) + 'px'; b.style.height = h.toFixed(1) + 'px';
    }
    const [vx, vy] = naTela(car.x, car.y);
    volante.style.transform = `translate3d(${(vx - 34).toFixed(1)}px,${(vy - 34).toFixed(1)}px,0)`;
  }

  function laco(agora) {
    quadro = 0;
    if (!visivel || document.hidden) return;
    const dt = limita((agora - antes) / 1000 || 0.016, 0.001, 0.05);
    antes = agora;
    passo(dt); desenhar();
    quadro = requestAnimationFrame(laco);
  }
  function acordar() { if (pronto && !quadro && visivel && !document.hidden) { antes = performance.now(); quadro = requestAnimationFrame(laco); } }

  /* ---------- dirigir com o dedo ou com as setas ---------- */
  volante.addEventListener('pointerdown', ev => {
    if (ev.button) return;
    cancelar(); E.aoDirigir();
    const r = palco.getBoundingClientRect();
    manual = { id: ev.pointerId, sx: ev.clientX - r.left, sy: ev.clientY - r.top };
    volante.classList.add('pegando'); palco.classList.add('dirigiu');
    try { volante.setPointerCapture(ev.pointerId); } catch (_) {}
    ev.preventDefault();
  });
  volante.addEventListener('pointermove', ev => {
    if (!manual || manual.id !== ev.pointerId) return;
    const r = palco.getBoundingClientRect();
    manual.sx = ev.clientX - r.left; manual.sy = ev.clientY - r.top;
  });
  const soltar = ev => {
    if (!manual || manual.id !== ev.pointerId) return;
    manual = null; volante.classList.remove('pegando');
    if (perto && ev.type === 'pointerup') ir(perto);
  };
  volante.addEventListener('pointerup', soltar);
  volante.addEventListener('pointercancel', soltar);
  const SETAS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
  volante.addEventListener('keydown', ev => {
    if (SETAS[ev.key]) { cancelar(); manual = { tecla: SETAS[ev.key] }; palco.classList.add('dirigiu'); ev.preventDefault(); }
    else if ((ev.key === 'Enter' || ev.key === ' ') && perto) { ev.preventDefault(); ir(perto); }
  });
  volante.addEventListener('keyup', ev => { if (SETAS[ev.key] && manual && manual.tecla) manual = null; });
  volante.addEventListener('blur', () => { if (manual && manual.tecla) manual = null; });
  volante.addEventListener('click', ev => ev.preventDefault());

  /* ---------- partida ---------- */
  new ResizeObserver(() => { if (!pronto) return; medir(); desenhar(); }).observe(palco);
  new IntersectionObserver(v => { visivel = v[0].isIntersecting; acordar(); }, { threshold: 0.02 }).observe(palco);
  document.addEventListener('visibilitychange', acordar);

  window.Mapa = {
    ir, sair, cancelar, definirCarro, acordar,
    enquadrar() { cancelar(); mirar('tudo'); },
    luz() { alvoNoite = alvoNoite > 0.5 ? 0 : 1; if (reduz()) noite = alvoNoite; return alvoNoite === 1; },
    estado: () => ({ pronto, tipo: car.tipo, id: car.id, s: car.s, x: car.x, y: car.y, ang: car.ang, viajando: !!viagem, destino: viagem ? viagem.destino : null, estacionado, perto, noite, alvoNoite, cam: Object.assign({}, cam), modoCam, portas: Object.fromEntries(Object.entries(gar).map(([k, g]) => [k, g.porta])), visivel, rodando: !!quadro }),
    passos(n, dt) { for (let i = 0; i < n; i++) passo(dt || 1 / 60); desenhar(); },
    paraTela: naTela
  };

  (document.fonts && document.fonts.load ? document.fonts.load('800 13px Oficina') : Promise.resolve()).catch(() => {}).then(() => {
    medir(); pintarCamadas();
    definirCarro(E.modelo());
    pronto = true; palco.classList.add('viva');
    medir(); desenhar();
    visivel = palco.getBoundingClientRect().top < innerHeight && palco.getBoundingClientRect().bottom > 0;
    acordar();
    E.aoFicarPronto();
  });
})();
