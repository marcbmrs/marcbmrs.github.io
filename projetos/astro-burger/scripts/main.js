(() => {
  const $ = (s) => document.querySelector(s);
  const corpo = document.body;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const grande = matchMedia('(min-width:900px) and (min-height:560px)'); // computador: roda inteira ao lado do texto
  const palcoEl = $('#palco');
  const roda = $('#roda');
  const disco = $('#disco');
  const burger = $('#burger');
  const orbita = $('#orbita');
  const { PASSO } = Logica;
  const SAI = 'cubic-bezier(.16,1,.3,1)';
  const MOLA = 'cubic-bezier(.34,1.35,.5,1)';

  let atual = Logica.indicePorData(SIGNOS, new Date());
  let angulo = Logica.anguloPara(atual, 0);
  let lanche = null;

  /* ---------- céu: estrelas girando em volta do polo, como foto de longa exposição ---------- */
  const ceu = $('#ceu');
  const tinta = ceu.getContext('2d');
  const ceuEstado = { giro: 0, vel: calmo ? 0 : 0.00003, alvo: 0.00003 };
  let estrelas = [];
  function medirCeu() {
    const d = Math.min(devicePixelRatio || 1, 2);
    ceu.width = innerWidth * d; ceu.height = innerHeight * d;
    tinta.setTransform(d, 0, 0, d, 0, 0);
    const b = roda.getBoundingClientRect();
    ceuEstado.cx = innerWidth / 2; ceuEstado.cy = innerHeight * 0.42;
    if (grande.matches) { ceuEstado.cx = b.left + b.width / 2; ceuEstado.cy = innerHeight * 0.53; } // as estrelas giram em volta da roda
    const raio = Math.hypot(Math.max(ceuEstado.cx, innerWidth - ceuEstado.cx), innerHeight * 0.6);
    let semente = 11;
    const ale = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
    estrelas = Array.from({ length: Math.round(raio / 3.4) }, () => ({ r: Math.sqrt(ale()) * raio, a: ale() * 6.283, t: 0.5 + ale() * 1.1, b: 0.25 + ale() * 0.75 }));
    pintarCeu();
  }
  function pintarCeu() {
    const cx = ceuEstado.cx; const cy = ceuEstado.cy;
    tinta.clearRect(0, 0, innerWidth, innerHeight);
    const rastro = ceuEstado.vel > 0.0002 ? Math.min(ceuEstado.vel * 260, 1.1) : 0;
    for (const e of estrelas) {
      const a = e.a + ceuEstado.giro;
      tinta.strokeStyle = `rgba(255,236,200,${e.b * (rastro > 0.05 ? 0.55 : 1)})`;
      tinta.lineWidth = e.t * 1.5; tinta.lineCap = 'round';
      tinta.beginPath(); tinta.arc(cx, cy, e.r, a - Math.max(rastro, 0.4 / (e.r + 1)), a); tinta.stroke();
    }
  }
  let antes = 0; const secaoSignos = $('#signos');
  function quadro(t) {
    const dt = Math.min(t - antes, 50); antes = t;
    if (!document.hidden) {
      ceuEstado.vel += (ceuEstado.alvo - ceuEstado.vel) * Math.min(dt / 420, 1);
      ceuEstado.giro += ceuEstado.vel * dt;
      const s = secaoSignos.getBoundingClientRect();
      if (s.top > 0 || s.bottom < innerHeight) pintarCeu(); // a seção dos signos tem o próprio céu
    }
    requestAnimationFrame(quadro);
  }

  /* ---------- roda ---------- */
  SIGNOS.forEach((s, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'signo'; b.dataset.i = i;
    b.style.transform = `rotate(${i * PASSO}deg) translateY(calc(var(--u) * -247))`;
    b.setAttribute('aria-label', `${s.signo}: ${s.burger}`);
    b.innerHTML = `<i>${glifoSvg(s.id)}</i>`;
    disco.append(b);
  });
  const botoes = [...disco.children];
  const girar = (a) => { angulo = a; disco.style.transform = `rotate(${a}deg)`; };

  function marcar(i) {
    botoes.forEach((b, k) => {
      b.classList.toggle('ativo', k === i);
      b.setAttribute('aria-pressed', k === i);
      b.tabIndex = k === i ? 0 : -1;
    });
  }

  let anim = 0;
  function irPara(alvo, ms = 520, depois) {
    cancelAnimationFrame(anim);
    const de = angulo; const t0 = performance.now();
    if (calmo) ms = 1;
    (function passo(t) {
      const p = Math.min(Math.max((t - t0) / ms, 0), 1);
      girar(de + (alvo - de) * (1 - (1 - p) ** 4));
      perceber();
      if (p < 1) anim = requestAnimationFrame(passo); else if (depois) depois();
    })(t0);
  }
  let passando = atual;
  function perceber() {
    const i = Logica.indicePorAngulo(angulo);
    if (i === passando) return;
    passando = i; marcar(i);
    if (navigator.vibrate) navigator.vibrate(6);
    if (corpo.dataset.modo !== 'abertura') escolher(i);
  }

  let arrasto = null;
  const anguloDoDedo = (e) => {
    const r = roda.getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
  };
  roda.addEventListener('pointerdown', (e) => {
    if (corpo.dataset.modo !== 'roda') return;
    cancelAnimationFrame(anim);
    arrasto = { a: anguloDoDedo(e), t: e.timeStamp, vel: 0, andou: 0, alvo: e.target.closest('.signo') };
    roda.setPointerCapture(e.pointerId);
  });
  roda.addEventListener('pointermove', (e) => {
    if (!arrasto) return;
    const a = anguloDoDedo(e);
    let d = a - arrasto.a; if (d > 180) d -= 360; if (d < -180) d += 360;
    const dt = Math.max(e.timeStamp - arrasto.t, 1);
    arrasto.vel = arrasto.vel * 0.6 + (d / dt) * 0.4;
    arrasto.andou += Math.abs(d); arrasto.a = a; arrasto.t = e.timeStamp;
    girar(angulo + d); perceber();
  });
  function soltar(e) {
    if (!arrasto) return;
    const f = arrasto; arrasto = null;
    if (f.andou < 2.5) { if (f.alvo) irPara(Logica.anguloPara(+f.alvo.dataset.i, angulo)); else irPara(Logica.encaixar(angulo), 260); return; }
    const embalo = e.timeStamp - f.t > 90 ? 0 : f.vel * 260;
    irPara(Logica.encaixar(angulo + embalo), 420 + Math.min(Math.abs(embalo) * 5, 1100));
  }
  roda.addEventListener('pointerup', soltar);
  roda.addEventListener('pointercancel', soltar);
  roda.addEventListener('click', (e) => { // teclado (Enter/Espaço) e leitores de tela
    const b = e.target.closest('.signo');
    if (b && e.detail === 0) irPara(Logica.anguloPara(+b.dataset.i, angulo));
  });
  roda.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const i = (passando + d + 12) % 12;
    irPara(Logica.encaixar(angulo) - d * PASSO, 320, () => botoes[i].focus({ preventScroll: true }));
  });

  /* ---------- lanche ---------- */
  const larguraBase = () => (grande.matches ? orbita.clientWidth * 0.74 : Math.min(orbita.clientWidth * 0.6, orbita.clientHeight * 0.92));

  function montar(i) {
    const s = SIGNOS[i]; const c = CAMADAS[s.id] || { foto: '' };
    const el = document.createElement('div'); el.className = 'lanche';
    const foto = new Image(); foto.className = 'foto'; foto.alt = ''; foto.draggable = false;
    foto.src = c.foto; el.append(foto);
    const camadas = (c.camadas || []).map((d) => {
      const img = new Image(); img.className = 'camada'; img.alt = ''; img.draggable = false;
      img.style.zIndex = d.z + 1; el.append(img);
      let rot = null;
      if (d.nome) { rot = document.createElement('span'); rot.className = 'rotulo'; rot.textContent = d.nome; el.append(rot); }
      return { d, img, rot };
    });
    return { el, foto, camadas, c };
  }
  const centro = (x, y, e = 1, g = 0) => `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) rotate(${g}deg) scale(${e})`;
  // as camadas só são baixadas para o lanche em que a roda parou
  function carregar(l) {
    l.pronto = l.pronto || Promise.all(l.camadas.map((k) => { k.img.src = k.d.arq; return k.img.decode().catch(() => {}); }));
    return l.pronto;
  }
  function medir(l, W) {
    l.W = W;
    l.foto.style.width = W + 'px'; l.foto.style.transform = centro(0, 0);
    for (const k of l.camadas) { k.img.style.width = W * k.d.w + 'px'; k.img.style.transform = centro((k.d.x || 0) * W, k.d.y * W, 1, k.d.r || 0); }
  }

  let constel = '';
  function desenharCeu(s) {
    if (constel === s.id) return; constel = s.id;
    $('#constelacao').innerHTML = s.linhas.map(([a, b], k) => {
      const [x1, y1] = s.estrelas[a]; const [x2, y2] = s.estrelas[b];
      return `<line pathLength="1" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="--i:${0.12 + k * 0.06}s"/>`;
    }).join('') + s.estrelas.map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="${k % 3 ? 0.9 : 1.4}" style="--i:${k * 0.05}s"/>`).join('');
  }

  let vez = 0;
  function escolher(i, semAnimar) {
    if (i === atual && lanche) return;
    const lado = lanche ? (((i - atual + 18) % 12) - 6 >= 0 ? 1 : -1) : 1;
    atual = i; const s = SIGNOS[i];
    $('#nome').textContent = s.burger;
    $('#periodo').textContent = `${s.signo}, ${Logica.periodo(SIGNOS, i)}`;
    $('#preco').textContent = `A partir de ${Logica.preco(s.preco)}`;
    $('#ingredientes').textContent = s.ingredientes + '.';
    $('#pedir').textContent = `Montar o meu por ${Logica.preco(s.preco)}`;
    desenharCeu(s);
    // a roda pode passar por vários signos em um giro: só o último entra
    const minha = ++vez;
    const velho = lanche; const novo = montar(i); lanche = novo;
    medir(novo, larguraBase());
    if (velho) {
      const a = velho.el.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${-lado * 260}px,50px) rotate(${-lado * 24}deg) scale(.45)`, opacity: 0 }], { duration: calmo ? 1 : 260, easing: 'cubic-bezier(.5,0,.9,.4)', fill: 'forwards' });
      a.onfinish = () => velho.el.remove();
    }
    (novo.foto.decode ? novo.foto.decode().catch(() => {}) : Promise.resolve()).then(() => {
      if (minha !== vez) return;
      burger.append(novo.el);
      setTimeout(() => { if (minha === vez) carregar(novo); }, 250);
      if (!semAnimar && !calmo) novo.el.animate([{ transform: `translate(${lado * 280}px,-40px) rotate(${lado * 22}deg) scale(.45)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: MOLA });
    });
  }

  /* ---------- abrir e fechar ---------- */
  let ocupado = false;
  const esperar = (ms) => new Promise((r) => setTimeout(r, calmo ? 0 : ms));

  function posicoesAbertas(l, altura, W) {
    const hs = l.camadas.map((k) => k.d.w * k.d.p * W);
    const livre = altura - hs.reduce((a, b) => a + b, 0);
    const folga = livre / (hs.length - 1);
    let y = -altura / 2;
    return hs.map((h) => { const c = y + h / 2; y += h + folga; return c; });
  }

  async function abrir() {
    if (ocupado || !lanche) return;
    ocupado = true;
    // a roda para no signo da vez: abrir no meio do giro não pode trocar o lanche
    cancelAnimationFrame(anim); arrasto = null; girar(Logica.anguloPara(atual, angulo)); passando = atual; marcar(atual);
    await Promise.race([carregar(lanche), new Promise((r) => setTimeout(r, 4000))]); // internet lenta não trava o botão
    const l = lanche; const W0 = l.W; const temCamadas = l.camadas.length > 0;
    corpo.dataset.modo = 'aberto';
    $('#ingredientes').classList.toggle('so-leitor', temCamadas); // os rótulos já mostram
    $('#ficha').hidden = false;
    $('#ficha').animate([{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }], { duration: calmo ? 1 : 500, delay: calmo ? 0 : 520, easing: SAI, fill: 'backwards' });
    await esperar(60);
    const palco = palcoEl.getBoundingClientRect();
    if (!temCamadas) { await esperar(700); $('#pedir').focus({ preventScroll: true }); ocupado = false; return; }
    const g = grande.matches; const coluna = Math.min(palco.width, 560);
    const altura = g ? palco.height - 150 : palco.height - 290;
    const larg = g ? Math.min(palco.width * 0.25, altura / 1.9) : Math.min(coluna * 0.53, 260, altura / 2.55);
    const e = larg / W0;
    // 1) encolhe como quem toma impulso; 2) a foto real dá lugar às camadas; 3) elas se separam
    const ys = posicoesAbertas(l, altura, larg);
    const dx = g ? -larg * (palco.width < 1200 ? 0.36 : 0.22) : -coluna * 0.16;
    l.el.animate([{ transform: 'none' }, { transform: 'scale(1.04,.9)' }, { transform: 'none' }], { duration: calmo ? 1 : 420, easing: 'ease-in-out' });
    await esperar(200);
    l.foto.animate([{ opacity: 1 }, { opacity: 0 }], { duration: calmo ? 1 : 130, fill: 'forwards' });
    l.camadas.forEach((k, i) => {
      k.img.style.opacity = 1;
      const de = k.img.style.transform;
      const ate = centro(dx + (k.d.x || 0) * larg, ys[i], e, k.d.g || 0);
      k.anim = k.img.animate([{ transform: de }, { transform: ate }], { duration: calmo ? 1 : 900, delay: calmo ? 0 : 40 + Math.abs(i - (l.camadas.length - 1) / 2) * 14, easing: MOLA, fill: 'both' });
      if (k.rot) {
        const alt = (ys[i]);
        k.rot.style.transform = g ? `translate(${dx + larg * 0.6}px, ${alt}px) translate(0,-50%)` : `translate(${coluna / 2 - 14}px, ${alt}px) translate(-100%,-50%)`;
        k.ranim = k.rot.animate([{ opacity: 0, translate: g ? '-18px 0' : '18px 0' }, { opacity: 1, translate: '0 0' }], { duration: calmo ? 1 : 320, delay: calmo ? 0 : 560 + i * 60, easing: SAI, fill: 'both' });
      }
    });
    await esperar(1000);
    l.camadas.forEach((k, i) => { // flutuação leve enquanto está aberto
      if (!calmo) k.flutua = k.img.animate([{ translate: '0 0' }, { translate: `0 ${i % 2 ? 4 : -4}px` }], { duration: 1500 + i * 110, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' });
    });
    $('#pedir').focus({ preventScroll: true });
    ocupado = false;
  }

  async function fechar() {
    if (ocupado) return;
    ocupado = true;
    const l = lanche;
    l.camadas.forEach((k, i) => {
      if (k.flutua) k.flutua.cancel();
      if (k.ranim) k.ranim.reverse();
      const de = getComputedStyle(k.img).transform;
      const ate = k.img.style.transform;
      if (k.anim) k.anim.cancel();
      k.anim = k.img.animate([{ transform: de }, { transform: ate }], { duration: calmo ? 1 : 420, delay: calmo ? 0 : (l.camadas.length - i) * 34, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'both' });
    });
    $('#ficha').hidden = true;
    corpo.dataset.modo = 'roda';
    if (!l.camadas.length) { await esperar(500); $('#abrir').focus({ preventScroll: true }); ocupado = false; return; }
    await esperar(420 + l.camadas.length * 34);
    l.foto.getAnimations().forEach((a) => a.cancel());
    l.el.animate([{ transform: 'scale(1.07,.88)' }, { transform: 'scale(.98,1.03)' }, { transform: 'none' }], { duration: calmo ? 1 : 340, easing: 'ease-out' });
    l.camadas.forEach((k) => { k.anim.cancel(); k.img.style.opacity = 0; });
    if (navigator.vibrate) navigator.vibrate(14);
    $('#abrir').focus({ preventScroll: true });
    ocupado = false;
  }
  $('#abrir').addEventListener('click', abrir);
  $('#fechar').addEventListener('click', fechar);
  // o lanche se fecha inteiro, sai voando para a sacola e outro aparece no lugar
  $('#pedir').addEventListener('click', async () => {
    if (ocupado) return;
    const l = lanche; const id = SIGNOS[atual].id;
    const op = await Montar.abrir(id); if (!op) return;
    await fechar();
    Sacola.adicionar(id, l.foto, op);
    if (!calmo) l.el.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 0, transform: 'scale(.3)', offset: 0.55, easing: MOLA }, { opacity: 1, transform: 'none' }], { duration: 1150 });
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && corpo.dataset.modo === 'aberto' && !document.querySelector('dialog[open]')) fechar(); });

  /* ---------- abertura ---------- */
  const daAbertura = [];
  const mover = (el, q, o) => { const a = el.animate(q, { fill: 'backwards', easing: SAI, ...o }); daAbertura.push(a); return a; };
  function terminarAbertura() {
    if (corpo.dataset.modo !== 'abertura') return;
    daAbertura.forEach((a) => a.finish());
    cancelAnimationFrame(anim);
    girar(Logica.anguloPara(atual, 0)); passando = atual; marcar(atual);
    ceuEstado.alvo = 0.00003;
    corpo.dataset.modo = 'roda';
  }
  async function abertura() {
    const p = palcoEl.getBoundingClientRect();
    const r = roda.getBoundingClientRect();
    const o = orbita.getBoundingClientRect();
    const meio = { x: p.width / 2, y: p.height * 0.44 };
    const dy = meio.y - (r.top - p.top + r.height / 2);
    const dx = meio.x - (r.left - p.left + r.width / 2);
    const esc = Math.min(p.width * 0.94, p.height * (grande.matches ? 0.66 : 0.56)) / r.width;
    const db = meio.y - (o.top - p.top + o.height / 2);
    const eb = grande.matches ? 0.8 : 1;
    ceuEstado.vel = 0.0042;
    // a roda nasce inteira no meio da tela, girando com todos os signos, e depois desce para o lugar
    mover(roda, [
      { transform: `translate(${dx}px,${dy}px) scale(${esc * 0.2}) rotate(-150deg)`, opacity: 0, easing: SAI },
      { transform: `translate(${dx}px,${dy}px) scale(${esc}) rotate(0deg)`, opacity: 1, offset: 0.36, easing: 'linear' },
      { transform: `translate(${dx}px,${dy}px) scale(${esc}) rotate(14deg)`, opacity: 1, offset: 0.64, easing: 'cubic-bezier(.7,0,.2,1)' },
      { transform: 'none', opacity: 1 }], { duration: 3300, easing: 'linear' });
    botoes.forEach((b, i) => mover(b.firstChild, [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 420, delay: 260 + i * 62, easing: MOLA }));
    girar(Logica.anguloPara(atual, 0) - 360);
    setTimeout(() => { if (corpo.dataset.modo === 'abertura') irPara(Logica.anguloPara(atual, 0), 2300); }, 900);
    // eclipse: primeiro a silhueta do lanche com a borda acesa, depois a luz revela a foto
    mover(orbita, [{ transform: `translate(${dx}px,${db}px) scale(${eb})` }, { transform: `translate(${dx}px,${db}px) scale(${eb})`, offset: 0.64, easing: 'cubic-bezier(.7,0,.2,1)' }, { transform: 'none' }], { duration: 3300, easing: 'linear' });
    mover(burger, [
      { transform: 'scale(0)', filter: 'brightness(0) drop-shadow(0 0 0 #ffc629)', easing: SAI },
      { transform: 'scale(.72)', filter: 'brightness(0) drop-shadow(0 0 16px #ffb520)', offset: 0.4, easing: 'ease-in-out' },
      { transform: 'scale(.78)', filter: 'brightness(1.5) drop-shadow(0 0 30px #ffc629)', offset: 0.62, easing: 'ease-out' },
      { transform: 'none', filter: 'brightness(1) drop-shadow(0 0 0 rgba(255,198,41,0))' }], { duration: 3300, delay: 200, easing: 'linear' });
    document.querySelectorAll('.anel path').forEach((c, i) => {
      const t = c.getTotalLength(); c.style.strokeDasharray = t;
      mover(c, [{ strokeDashoffset: t, opacity: 0 }, { strokeDashoffset: t, opacity: 1, offset: 0.02 }, { strokeDashoffset: 0, opacity: 1 }], { duration: 620, delay: 2500 + i * 420, easing: i ? 'ease-out' : 'ease-in' });
    });
    const marca = $('#marca'); const m = marca.getBoundingClientRect();
    const dm = p.height * 0.855 - (m.top - p.top + m.height / 2); const dl = meio.x - (m.left - p.left + m.width / 2);
    const em = Math.min(p.height * 0.2, 190) / m.height;
    mover(marca, [
      { transform: `translate(${dl}px,${dm}px) scale(${em * 0.8})`, opacity: 0, easing: SAI },
      { transform: `translate(${dl}px,${dm}px) scale(${em})`, opacity: 1, offset: 0.5, easing: 'linear' },
      { transform: `translate(${dl}px,${dm}px) scale(${em})`, opacity: 1, offset: 0.66, easing: 'cubic-bezier(.7,0,.2,1)' },
      { transform: 'none', opacity: 1 }], { duration: 3200, delay: 250, easing: 'linear' });
    for (const [el, d] of [['.titulo', 3150], ['.escolhido', 3300], ['.acoes', 3420], ['.constelacao', 3200], ['.ponteiro', 3300], ['.menu', 3300], ['.topo .situacao', 3300]]) {
      mover($(el), [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: d });
    }
    setTimeout(terminarAbertura, 3950);
  }
  $('#pular').addEventListener('click', terminarAbertura);

  /* ---------- seções ---------- */
  $('#quadro').innerHTML = ELEMENTOS.map((e) => `<div class="elemento ${e.id}"><h3><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${e.traco}"/></svg>${e.nome}</h3>${e.signos.map((id) => {
    const i = SIGNOS.findIndex((s) => s.id === id); const s = SIGNOS[i];
    return `<div class="item"><button type="button" class="carta" data-i="${i}"><img src="${CAMADAS[id].foto}" width="820" height="${Math.round(820 * CAMADAS[id].p)}" alt="" loading="lazy"><span class="carta-nome">${s.burger}</span><span class="carta-data">${Logica.periodo(SIGNOS, i)}</span><span class="carta-preco">${Logica.preco(s.preco)}</span></button><button class="mais" type="button" data-mais="${id}" aria-label="Montar o ${s.burger}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg></button></div>`;
  }).join('')}</div>`).join('');
  $('#lados').innerHTML = ACOMPANHAMENTOS.map((a) => `<div class="item lado"><img src="assets/images/acompanhamentos/${a.id}.webp" width="600" height="600" alt="" loading="lazy"><p class="carta-nome">${a.nome}</p><p class="carta-data">${a.detalhe}</p><p class="carta-preco">${Logica.preco(a.preco)}</p><button class="mais" type="button" data-mais="${a.id}" aria-label="Colocar ${a.nome} na sacola"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg></button></div>`).join('');
  $('#quadro').addEventListener('click', async (e) => {
    const c = e.target.closest('.carta'); if (!c) return;
    if (corpo.dataset.modo === 'aberto') await fechar();
    palcoEl.scrollIntoView({ behavior: calmo ? 'auto' : 'smooth' });
    setTimeout(() => irPara(Logica.anguloPara(+c.dataset.i, angulo), 1100, () => $('#abrir').focus({ preventScroll: true })), calmo ? 0 : 450);
  });
  const janela = $('#avaliacoes');
  document.querySelectorAll('[data-avaliacoes]').forEach((b) => b.addEventListener('click', () => janela.showModal()));
  janela.addEventListener('click', (e) => { if (e.target === janela || e.target.closest('.x')) janela.close(); });
  const dizerSituacao = () => { const s = Logica.situacao(FUNCIONAMENTO, new Date()); document.querySelectorAll('[data-situacao]').forEach((el) => { el.textContent = s.texto; el.classList.toggle('aberto', s.aberto); }); };
  dizerSituacao(); setInterval(dizerSituacao, 60000);

  /* ---------- início ---------- */
  medirCeu();
  marcar(atual); girar(angulo);
  escolher(atual, true);
  addEventListener('resize', () => { medirCeu(); if (!lanche) return; medir(lanche, larguraBase()); if (corpo.dataset.modo === 'aberto' && innerWidth !== larguraTela) fechar(); larguraTela = innerWidth; });
  let larguraTela = innerWidth;
  if (!calmo) requestAnimationFrame((t) => { antes = t; quadro(t); });
  const pronto = Promise.race([Promise.all([document.fonts.ready, lanche.foto.decode().catch(() => {})]), new Promise((r) => setTimeout(r, 2500))]);
  pronto.then(() => { if (calmo || location.hash === '#direto') terminarAbertura(); else abertura(); corpo.classList.add('pronto'); });
})();
