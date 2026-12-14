// Movimento das seções. Só enfeita: sem este arquivo, ou com "reduzir movimento", a página continua completa.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const $ = (s) => document.querySelector(s);
  const todos = (s) => [...document.querySelectorAll(s)];
  const palco = $('#palco'); const secao = $('#signos'); const jeitos = $('.jeitos');
  const mola = 'cubic-bezier(.3,1.35,.5,1)';
  const limitar = (v) => Math.min(Math.max(v, 0), 1);
  const CORES = [[255, 106, 31], [226, 160, 70], [200, 232, 255], [70, 165, 255]]; // fogo, terra, ar, água
  const OURO = [255, 198, 41];

  /* ---------- ligado à rolagem ---------- */
  let velRolagem = 0; let ultimoY = scrollY; let marcado = false;
  function aoRolar() {
    marcado = false;
    velRolagem += (scrollY - ultimoY) * 0.35; ultimoY = scrollY;
    palco.style.setProperty('--s', limitar(scrollY / palco.offsetHeight).toFixed(4));
    const j = jeitos.getBoundingClientRect();
    const p = limitar((innerHeight * 0.72 - j.top) / j.height);
    jeitos.style.setProperty('--p', p.toFixed(4));
    [...jeitos.children].forEach((d) => d.classList.toggle('aceso', d.offsetTop + 34 <= p * j.height));
  }
  addEventListener('scroll', () => { if (!marcado) { marcado = true; requestAnimationFrame(aoRolar); } }, { passive: true });
  aoRolar();

  /* ---------- chuva de meteoros ---------- */
  const tela = document.createElement('canvas'); tela.setAttribute('aria-hidden', 'true');
  const caixa = document.createElement('div'); caixa.className = 'meteoros'; caixa.append(tela); secao.prepend(caixa);
  const c = tela.getContext('2d');
  const elementos = todos('.elemento');
  let L = 0; let A = 0; let meteoros = []; let faiscas = []; let ligado = false; let antes = 0;
  const DX = -0.5; const DY = 0.866; // caem da direita para a esquerda
  const ale = (a, b) => a + Math.random() * (b - a);
  function nascer(m, inicio) {
    const perto = m.perto;
    m.x = ale(0, L + A * 0.6); m.y = inicio ? ale(-A, A) : ale(-A * 0.5, -40);
    m.v = perto ? ale(0.42, 0.7) : ale(0.14, 0.3); // px por ms
    m.t = perto ? ale(1.6, 3) : ale(0.6, 1.3);
    m.cauda = perto ? ale(150, 300) : ale(50, 130);
    m.luz = perto ? ale(0.65, 0.95) : ale(0.25, 0.5);
    m.bate = perto && Math.random() < 0.6; m.cor = m.cor || [...OURO];
    return m;
  }
  function medir() {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    L = tela.clientWidth; A = tela.clientHeight;
    tela.width = L * d; tela.height = A * d; c.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.round(Math.min(L / 26, 54) + 10);
    meteoros = Array.from({ length: n }, (_, i) => nascer({ perto: i % 3 === 0 }, true));
  }
  function explodir(x, y, cor, n = 14) {
    for (let i = 0; i < n && faiscas.length < 220; i++) {
      const a = ale(Math.PI * 1.05, Math.PI * 1.95); const v = ale(0.06, 0.32);
      faiscas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 1, gasta: ale(0.0012, 0.0026), r: ale(0.8, 2), cor });
    }
  }
  const rgba = (k, a) => `rgba(${k[0] | 0},${k[1] | 0},${k[2] | 0},${a})`;
  function quadro(t) {
    if (!ligado) return;
    const dt = Math.min(t - antes, 48); antes = t;
    velRolagem *= Math.pow(0.9, dt / 16);
    const pressa = 1 + Math.min(Math.abs(velRolagem) / 14, 3);
    const zonas = elementos.map((e) => { const r = e.getBoundingClientRect(); const h = e.firstElementChild.getBoundingClientRect(); return { x1: r.left - 18, x2: r.right + 18, y1: r.top - 60, y2: r.bottom + 30, linha: h.bottom, l1: h.left, l2: h.right, h3: e.firstElementChild }; });
    const base = tela.getBoundingClientRect().top;
    c.clearRect(0, 0, L, A); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (const m of meteoros) {
      const yAntes = m.y + base;
      m.x += DX * m.v * pressa * dt; m.y += DY * m.v * pressa * dt;
      const yTela = m.y + base;
      const z = zonas.findIndex((q) => m.x > q.x1 && m.x < q.x2 && yTela > q.y1 && yTela < q.y2);
      const alvo = z >= 0 ? CORES[z] : OURO; const f = Math.min(dt / 110, 1);
      for (let i = 0; i < 3; i++) m.cor[i] += (alvo[i] - m.cor[i]) * f;
      if (m.bate && z >= 0) { // os maiores batem na linha do elemento e soltam faíscas
        const q = zonas[z];
        if (yAntes < q.linha && yTela >= q.linha && m.x > q.l1 && m.x < q.l2) {
          explodir(m.x, q.linha - base, CORES[z], 16);
          q.h3.animate([{ '--brilho': 1 }, { '--brilho': 0 }], { duration: 900, easing: 'ease-out' });
          nascer(m); continue;
        }
      }
      const cauda = m.cauda * (0.75 + pressa * 0.25);
      if (m.y - cauda > A || m.x < -cauda) { nascer(m); continue; }
      const fx = m.x - DX * cauda; const fy = m.y - DY * cauda;
      const g = c.createLinearGradient(m.x, m.y, fx, fy);
      g.addColorStop(0, rgba(m.cor, m.luz)); g.addColorStop(0.25, rgba(m.cor, m.luz * 0.45)); g.addColorStop(1, rgba(m.cor, 0));
      c.strokeStyle = g; c.lineWidth = m.t; c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(fx, fy); c.stroke();
      if (m.perto) {
        const r = m.t * 6; const h = c.createRadialGradient(m.x, m.y, 0, m.x, m.y, r);
        h.addColorStop(0, `rgba(255,250,235,${m.luz})`); h.addColorStop(0.22, rgba(m.cor, m.luz * 0.8)); h.addColorStop(1, rgba(m.cor, 0));
        c.fillStyle = h; c.beginPath(); c.arc(m.x, m.y, r, 0, 6.3); c.fill();
        if (Math.random() < dt / 90 && faiscas.length < 160) faiscas.push({ x: m.x, y: m.y, vx: ale(-0.02, 0.05), vy: ale(-0.04, 0.04), vida: 0.8, gasta: ale(0.0012, 0.0024), r: ale(0.5, 1.3), cor: [...m.cor] });
      }
    }
    faiscas = faiscas.filter((f) => f.vida > 0);
    for (const f of faiscas) {
      f.vida -= f.gasta * dt; f.vy += 0.0005 * dt; f.x += f.vx * dt; f.y += f.vy * dt;
      c.fillStyle = rgba(f.cor, Math.max(f.vida, 0)); c.beginPath(); c.arc(f.x, f.y, f.r, 0, 6.3); c.fill();
    }
    requestAnimationFrame(quadro);
  }
  new IntersectionObserver(([e]) => { const era = ligado; ligado = e.isIntersecting; if (ligado && !era) { antes = performance.now(); requestAnimationFrame(quadro); } }).observe(secao);
  medir(); let larg = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== larg) { larg = innerWidth; medir(); } });

  /* ---------- os lanches caem do céu ---------- */
  const pousar = new IntersectionObserver((vistos) => {
    for (const v of vistos) {
      if (!v.isIntersecting) continue;
      pousar.unobserve(v.target);
      const carta = v.target; const img = carta.querySelector('img'); const coluna = elementos.indexOf(carta.closest('.elemento'));
      const atraso = 90 + (innerWidth >= 900 ? coluna : [...carta.closest('.elemento').children].indexOf(carta.parentElement) - 1) * 110;
      img.animate([
        { transform: 'translate(170px,-290px) rotate(38deg) scale(.35)', opacity: 0, easing: 'cubic-bezier(.5,0,.9,.6)' },
        { transform: 'translate(70px,-120px) rotate(20deg) scale(.7)', opacity: 1, offset: 0.3, easing: 'cubic-bezier(.4,0,1,.7)' },
        { transform: 'translate(0,8px) scale(1.12,.84)', offset: 0.6, easing: 'ease-out' },
        { transform: 'translate(0,-9px) scale(.96,1.05)', offset: 0.78, easing: 'ease-in-out' },
        { transform: 'none' }], { duration: 820, delay: atraso, fill: 'backwards' });
      setTimeout(() => { const r = img.getBoundingClientRect(); explodir(r.left + r.width / 2, r.bottom - tela.getBoundingClientRect().top - 6, CORES[coluna], 12); }, atraso + 490);
      carta.querySelectorAll('span').forEach((s, i) => s.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: atraso + 520 + i * 60, fill: 'backwards', easing: 'ease-out' }));
      carta.parentElement.querySelector('.mais').animate([{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: atraso + 640, fill: 'backwards', easing: mola });
    }
  }, { rootMargin: '0px 0px -4% 0px' });
  todos('.carta').forEach((x) => pousar.observe(x));

  /* ---------- os acompanhamentos chegam pela órbita ---------- */
  const lados = $('#lados');
  const fila = (x) => { const n = getComputedStyle(lados).gridTemplateColumns.split(' ').length; return [...lados.children].indexOf(x) % n; };
  const orbitar = new IntersectionObserver((vistos) => vistos.forEach((v) => {
    if (!v.isIntersecting) return; orbitar.unobserve(v.target);
    const i = fila(v.target); const img = v.target.querySelector('img'); const w = Math.min(innerWidth * 0.7, 760);
    const q = Array.from({ length: 13 }, (_, k) => { const p = 1 - k / 12; const a = p * 1.5; return { transform: `translate(${-Math.sin(a) * w}px,${(1 - Math.cos(a)) * w * 0.34}px) rotate(${-p * 200}deg) scale(${1 - p * 0.6})`, opacity: Math.min(k / 3, 1) }; });
    img.animate(q, { duration: 1150, delay: i * 130, easing: 'cubic-bezier(.2,.8,.25,1)', fill: 'backwards' });
    v.target.querySelectorAll('p,.mais').forEach((s, k) => s.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 340, delay: 620 + i * 130 + k * 60, fill: 'backwards', easing: 'ease-out' }));
    v.target.classList.add('chegou');
  }), { rootMargin: '0px 0px -8% 0px' });
  [...lados.children].forEach((x) => orbitar.observe(x));

  /* ---------- títulos sobem de trás da linha ---------- */
  const subir = new IntersectionObserver((vistos) => vistos.forEach((v) => {
    if (!v.isIntersecting) return; subir.unobserve(v.target);
    v.target.animate([{ clipPath: 'inset(0 0 100% 0)', transform: 'translateY(46px)' }, { clipPath: 'inset(-12% -2% -20% -2%)', transform: 'none' }], { duration: 760, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
  }));
  todos('.faixa h2').forEach((h) => subir.observe(h));

  /* ---------- 397 estrelas, uma por avaliação, formam o 5,0 ---------- */
  const numero = $('.nota .numero'); const nota = $('.nota');
  const ceu = document.createElement('canvas'); ceu.className = 'poeira'; ceu.setAttribute('aria-hidden', 'true'); nota.prepend(ceu);
  numero.classList.add('espera');
  function formar() {
    const d = Math.min(devicePixelRatio || 1, 2); const n = nota.getBoundingClientRect(); const r = numero.getBoundingClientRect();
    const W = n.width + 80; const H = r.height + 240; const k = ceu.getContext('2d');
    ceu.style.width = W + 'px'; ceu.style.height = H + 'px'; ceu.width = W * d; ceu.height = H * d; k.setTransform(d, 0, 0, d, 0, 0);
    const ox = r.left - n.left + 40; const oy = 120; const est = getComputedStyle(numero);
    const molde = document.createElement('canvas'); molde.width = W; molde.height = H; const mk = molde.getContext('2d', { willReadFrequently: true });
    mk.font = `${est.fontSize} ${est.fontFamily}`; mk.textBaseline = 'alphabetic';
    const med = mk.measureText('5,0'); const alto = med.fontBoundingBoxAscent + med.fontBoundingBoxDescent;
    mk.fillText('5,0', ox, oy + (r.height - alto) / 2 + med.fontBoundingBoxAscent);
    const px = mk.getImageData(0, 0, W | 0, H | 0); const dentro = [];
    for (let y = 0; y < px.height; y += 2) for (let x = 0; x < px.width; x += 2) if (px.data[(y * px.width + x) * 4 + 3] > 140) dentro.push([x, y]);
    if (!dentro.length) { numero.classList.remove('espera'); return; }
    const pts = Array.from({ length: 397 }, (_, i) => { const a = dentro[Math.floor((i + Math.random()) / 397 * dentro.length)]; return { x0: ale(0, W), y0: ale(0, H), x1: a[0], y1: a[1], at: ale(0, 520), r: ale(1, 2.3), f: ale(0, 6.3), cor: i % 44 === 43 ? [240, 201, 160] : OURO }; });
    const t0 = performance.now(); let aceso = false;
    (function passo(t) {
      k.clearRect(0, 0, W, H); const q = t - t0; const some = limitar((q - 2300) / 900);
      for (const p of pts) {
        const u = limitar((q - 250 - p.at) / 1150); const e = u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2;
        const giro = (1 - e) * 1.2 * Math.sin(p.f); // chegam em curva, como em órbita
        const dx = (p.x0 - p.x1) * (1 - e); const dy = (p.y0 - p.y1) * (1 - e);
        const x = p.x1 + dx * Math.cos(giro) - dy * Math.sin(giro); const y = p.y1 + dx * Math.sin(giro) + dy * Math.cos(giro);
        k.fillStyle = rgba(p.cor, limitar(q / 250) * (0.65 + 0.35 * Math.sin(q / 160 + p.f)) * (1 - some));
        k.beginPath(); k.arc(x, y, p.r, 0, 6.3); k.fill();
      }
      if (!aceso && q > 1750) { aceso = true; numero.classList.remove('espera'); }
      if (q < 3300) requestAnimationFrame(passo); else ceu.remove();
    })(t0);
  }
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); formar(); } }, { threshold: 0.6 }).observe(numero);
})();
