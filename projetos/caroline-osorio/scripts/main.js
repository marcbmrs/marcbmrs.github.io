(() => {
  const $ = (s, r = document) => r.querySelector(s), B = document.body, IMG = 'assets/images/', W = 1400, H = 800, D = 620;
  const el = (tag, attrs = {}, html = '') => { const e = document.createElement(tag); for (const k in attrs) e.setAttribute(k, attrs[k]); e.innerHTML = html; return e; };
  const dorme = (ms) => new Promise((r) => setTimeout(r, CALMO ? 0 : ms)); const limita = (v, a, b) => Math.min(b, Math.max(a, v));
  const img = (n, c = '') => `<img src="${IMG}${n}.webp" alt="" class="${c}" draggable="false">`;
  const mini = (id, cedo) => `<img src="${IMG}mini/${id}.webp" alt="" ${cedo ? '' : 'loading="lazy" '}decoding="async" draggable="false">`; const TOQUE = !matchMedia('(hover: hover) and (pointer: fine)').matches;
  const teste = new URLSearchParams(location.search).get('hora'); const hora = teste ? Number(teste) : Logica.horaLocal(new Date(), LOJA.fuso); const aberta = Logica.aberta(hora, LOJA);
  $('#status').textContent = Logica.status(hora, LOJA); $('#status').classList.toggle('fora', !aberta);

  /* ---------- a caixa que vira loja ---------- */
  const palco = $('#palco'), mundo = $('#mundo');
  const face = (id, w, h, css, dentro) => { const f = el('div', { class: 'face', id, style: `width:${w}px;height:${h}px;${css}` }, dentro); mundo.append(f); return f; };
  const tex = (n, c = '') => `<div class="dentro ${c}" style="background-image:url(${IMG}${n}.webp)"><div class="sombra-canto"></div></div>`;
  const fora = (c = '') => `<div class="fora-cx ${c}"><div class="faixa"></div></div>`;
  const T = { esq: (a) => `translateZ(${-D / 2}px) rotateY(${a}deg)`, dir: (a) => `translateZ(${-D / 2}px) rotateY(${a}deg)`, frente: (a) => `translateZ(${D / 2}px) rotateX(${a}deg)` };
  face('piso', W, D, `left:${-W / 2}px;top:${-D / 2}px;transform:rotateX(90deg)`, '<div class="dentro piso"></div>');
  face('fundo', W, H, `left:${-W / 2}px;top:${-H}px;transform:translateZ(${-D / 2}px)`, tex('parede-fundo') + fora('verso'));
  const esq = face('esq', D, H, `left:${-W / 2}px;top:${-H}px;transform-origin:0 100%;transform:${T.esq(-90)}`, fora('lado') + tex('parede-esquerda', 'verso'));
  const dir = face('dir', D, H, `left:${W / 2}px;top:${-H}px;transform-origin:0 100%;transform:${T.dir(-90)}`, tex('parede-direita') + fora('lado verso'));
  const frente = face('frente', W, H, `left:${-W / 2}px;top:${-H}px;transform-origin:50% 100%;transform:${T.frente(0)}`, `<div class="fora-cx"><div class="faixa"></div>${img('logo', 'selo')}</div><div class="baixo dentro piso"></div>`);
  const tampa = el('div', { class: 'grupo', id: 'tampa' }); mundo.append(tampa); const aba = 96, f = 16;
  const lado = (w, h, css) => `<div class="face" style="width:${w}px;height:${h}px;${css}">${fora()}</div>`;
  tampa.innerHTML = lado(W + 2 * f, D + 2 * f, `left:${-W / 2 - f}px;top:${-H - D / 2 - f - 2}px;transform:rotateX(90deg)`) + lado(W + 2 * f, aba, `left:${-W / 2 - f}px;top:${-H}px;transform:translateZ(${D / 2 + f}px)`) + lado(D + 2 * f, aba, `left:${W / 2 - D / 2}px;top:${-H}px;transform:rotateY(90deg)`) + lado(D + 2 * f, aba, `left:${-W / 2 - D / 2 - 2 * f}px;top:${-H}px;transform:rotateY(-90deg)`);
  const laco = el('button', { id: 'laco', 'aria-label': 'Puxar o laço e abrir a loja', style: `transform:translate3d(0,${-H + 40}px,${D / 2 + 40}px)` }, img('laco')); mundo.append(laco);

  /* ---------- peças: centro x, profundidade z, largura, altura do chão ---------- */
  const urso = () => `<div class="urso" data-pose="calmo">${img('urso', 'calmo tronco')}${img('urso', 'calmo cabeca')}${img('urso-aceno', 'aceno')}${img('urso-feliz', 'feliz')}${img('urso-dorme', 'dorme')}</div>`;
  const PECAS = [
    { id: 'letreiro', x: 10, z: -292, w: 560, y: 452, vem: 'cresce' }, { id: 'vitrine', x: 125, z: -150, w: 570, vem: 'cai' }, { id: 'cozinha', x: -497, z: -185, w: 336, vem: 'lado' },
    { id: 'freezer', x: -246, z: -175, w: 160, vem: 'cai' }, { id: 'cerejeira', x: 556, z: -205, w: 320, vem: 'cresce' }, { id: 'mesa', x: 470, z: 150, w: 380, vem: 'cai' }, { id: 'urso', x: -600, z: 250, w: 225, vem: 'cai' },
  ]; const peca = {};
  for (const p of PECAS) { const e = el('div', { class: 'peca', id: 'p-' + p.id, style: `width:${p.w}px;transform:translate3d(${p.x - p.w / 2}px,${-(p.y || 0)}px,${p.z}px)` }, `${p.y ? '' : '<div class="chao"></div>'}<div class="corpo">${p.id === 'urso' ? urso() : img(p.id)}${p.id === 'letreiro' ? img('marca', 'marca') : ''}</div>`); mundo.append(e); peca[p.id] = { ...p, e, corpo: $('.corpo', e) }; peca[p.id].corpo.style.opacity = 0; }

  /* ---------- vitrine: prateleiras medidas na imagem, em % da peça (assets/images/medidas.js) ---------- */
  const VIT = MEDIDAS.vitrine, FORMA = MEDIDAS.forma; const corpoVit = peca.vitrine.corpo; const docesEl = {};
  [0, 1, 2].forEach((n) => { const l = PRODUTOS.filter((p) => p.andar === n); l.forEach((p, i) => { const um = Math.min(p.larg, VIT.alto * (FORMA[p.id] || 1)), q = limita(Math.floor(25 / um), 1, 3), passo = 0.7; const b = el('button', { class: 'doce', 'data-id': p.id, 'aria-label': `${p.nome}, ${Logica.reais(p.preco)}`, tabindex: -1, style: `left:${VIT.esq + (VIT.dir - VIT.esq) * (i + 0.5) / l.length}%;bottom:${100 - VIT.andares[n]}%;width:${um * (1 + (q - 1) * passo)}%;--um:${100 / (1 + (q - 1) * passo)}%` }, mini(p.id, true).repeat(q)); corpoVit.append(b); docesEl[p.id] = b; b.onclick = () => abrirFicha(p.id, 0, PRODUTOS.filter((x) => x.andar !== undefined).map((x) => x.id)); }); });
  corpoVit.append(el('div', { class: 'vidro', style: `left:${VIT.esq}%;right:${100 - VIT.dir}%;top:${VIT.topo}%;bottom:${100 - VIT.base}%` }, '<i></i><i></i>')); corpoVit.firstChild.after(el('div', { class: 'luz' }));
  document.documentElement.style.setProperty('--pescoco', MEDIDAS.pescoco + '%');

  /* ---------- câmera: persegue o alvo com suavidade ---------- */
  const cam = { x: 0, y: -H * 0.5, z: 0, e: 0.4, rx: -15, ry: -26 }, alvo = { ...cam }; let vista = 'caixa', pan = 0, ponteiro = { x: 0, y: 0 }, ritmo = 3.2;
  function enquadra(ja) {
    const w = palco.clientWidth, h = palco.clientHeight, alto = w < 900; let v;
    if (vista === 'caixa') v = { x: 0, y: -H * (alto ? 0.66 : 0.7), z: 0, e: Math.min(w / (alto ? 1800 : 2700), h / 1800), rx: -15, ry: -26 };
    else if (vista === 'loja') { const e = alto ? Math.min(h * 0.62 / H, w * 2.3 / W) : Math.min(w / 1660, h / 1010); const folga = Math.max(0, (W * e * 1.04 - w) / 2 / e); pan = limita(pan, -folga, folga); v = { x: pan, y: -H * (alto ? 0.47 : 0.45), z: 0, e, rx: alto ? -3 : -5, ry: 0 }; }
    else { const p = peca[vista], alt = p.corpo.offsetHeight || 400, tem = vista !== 'vitrine', e = Math.min(2.3, alto ? Math.min(w / (p.w * 1.02), h * (tem ? 0.36 : 0.5) / alt) : Math.min(w / (p.w * (tem ? 2.5 : 1.7)), h * 0.66 / alt)); v = { x: p.x + (tem && !alto ? w * 0.19 / e : 0), y: -alt * 0.52 + (tem && alto ? h * 0.2 / e : 0), z: p.z, e, rx: -2, ry: 0 }; }
    Object.assign(alvo, v); if (ja) Object.assign(cam, v);
  }
  let antes = performance.now();
  function quadro(t) {
    const dt = Math.min(0.05, (t - antes) / 1000); antes = t; const k = 1 - Math.exp(-ritmo * dt); for (const c in cam) cam[c] += (alvo[c] - cam[c]) * k;
    if (document.hidden || !car.hidden) return requestAnimationFrame(quadro);
    const mx = CALMO || TOQUE ? 0 : ponteiro.x, my = CALMO || TOQUE ? 0 : ponteiro.y, forca = vista === 'caixa' ? 7 : vista === 'loja' ? 5 : 2.4;
    const tr = `scale(${cam.e.toFixed(4)}) rotateX(${(cam.rx + my * -forca * 0.4).toFixed(2)}deg) rotateY(${(cam.ry + mx * forca).toFixed(2)}deg) translate3d(${(-cam.x).toFixed(1)}px,${(-cam.y).toFixed(1)}px,${(-cam.z).toFixed(1)}px)`; const mexeu = tr !== quadro.tr || quadro.larg !== innerWidth; if (mexeu) { mundo.style.transform = quadro.tr = tr; quadro.larg = innerWidth; quadro.quieto = 0; } else quadro.quieto = (quadro.quieto || 0) + 1;
    if (!CALMO && !TOQUE && ponteiro.px !== undefined) for (const u of document.querySelectorAll('.urso[data-pose=calmo]')) { const r = u.getBoundingClientRect(); if (!r.width) continue; const dx = limita((ponteiro.px - r.left - r.width / 2) / 420, -1, 1), dy = limita((ponteiro.py - r.top - r.height * 0.3) / 420, -1, 1); u.mx = (u.mx || 0) + (dx - (u.mx || 0)) * k; u.my = (u.my || 0) + (dy - (u.my || 0)) * k; $('.cabeca', u).style.transform = `translate(${u.mx * 2.2}%,${u.my * 0.9}%) rotate(${u.mx * 6}deg)`; }
    if (vista === 'loja' && (quadro.quieto < 3 || B.classList.contains('abrindo'))) for (const id in pontos) { const q = peca[id].corpo.getBoundingClientRect(), b = palco.getBoundingClientRect(); pontos[id].style.transform = `translate(${q.left + q.width / 2 - b.left - 22}px,${q.top + q.height * ALTURA[id] - b.top - 22}px)`; }
    seguraFala(); requestAnimationFrame(quadro);
  }
  addEventListener('resize', () => enquadra());
  /* pontos que mostram o que dá para visitar */
  const ABRE_NOME = { vitrine: 1, mesa: 1, freezer: 1 }; const pontos = {}, ALTURA = { vitrine: 0.3, mesa: 0.2, freezer: 0.3, cozinha: 0.3, cerejeira: 0.3 }, ROTULOS = { vitrine: 'Doces', mesa: 'Salgados e cafés', freezer: 'Gelados', cozinha: 'História', cerejeira: 'Festas' }, NOMES = { vitrine: 'Cardápio de doces', mesa: 'Cardápio de salgados', freezer: 'Cardápio de picolés', cozinha: 'História', cerejeira: 'Festas' };
  for (const id in ALTURA) { const b = el('button', { class: 'ponto', 'aria-label': 'Visitar: ' + NOMES[id] }, `<i></i><span>${ROTULOS[id]}</span>`); palco.append(b); pontos[id] = b; b.onclick = () => irCanto(id); b.setAttribute('aria-label', (ABRE_NOME[id] ? 'Abrir: ' : 'Visitar: ') + NOMES[id]); }

  /* ---------- urso fala e reage ---------- */
  const fala = $('#fala'), ficha = $('#ficha'), cena = $('#cena-doce'); let falaT, poseT, parado; const ursoVisto = () => ficha.hidden ? $('.urso', peca.urso.e) : $('.urso', ficha);
  const pose = (p, ms) => { clearTimeout(poseT); document.querySelectorAll('.urso').forEach((u) => (u.dataset.pose = p)); if (ms) poseT = setTimeout(() => pose('calmo'), ms); };
  function diz(t, p, ms = 3600) { clearTimeout(falaT); fala.textContent = t; (ficha.hidden ? palco : ficha).append(fala); fala.classList.add('sim'); if (!CALMO) fala.animate([{ scale: 0.6 }, { scale: 1 }], { duration: 320, easing: MOLA }); falaT = setTimeout(() => fala.classList.remove('sim'), ms); if (p) pose(p, ms - 600); }
  function seguraFala() { if (!fala.classList.contains('sim')) return; const u = ursoVisto(); if (!u) return; const r = u.getBoundingClientRect(), b = fala.parentElement.getBoundingClientRect(), w = fala.offsetWidth, cx = r.left + r.width / 2 - b.left; const x = limita(cx - 46, 12, b.width - w - 12), estreito = !ficha.hidden && b.width < 900, y = estreito ? 96 : limita(r.top - b.top - fala.offsetHeight - 12, 92, b.height - 60); fala.classList.toggle('alto', estreito); fala.style.setProperty('--bico', limita(cx - x - 11, 18, w - 40) + 'px'); fala.style.left = x + 'px'; fala.style.top = y + 'px'; }
  const acorda = () => { clearTimeout(parado); if (vista !== 'caixa' && $('.urso').dataset.pose === 'dorme' && aberta) pose('calmo'); parado = setTimeout(() => vista !== 'caixa' && pose('dorme'), 26000); };
  addEventListener('pointermove', (e) => { ponteiro = { x: e.clientX / innerWidth * 2 - 1, y: e.clientY / innerHeight * 2 - 1, px: e.clientX, py: e.clientY }; }); addEventListener('pointerdown', acorda); addEventListener('keydown', acorda);

  /* ---------- abertura ---------- */
  let abriu = false;
  const CHEGA = {
    cai: [{ opacity: 1, transform: 'translateY(-620px) rotate(-4deg)', easing: CAI }, { opacity: 1, transform: 'translateY(0) scale(1.1,.86)', offset: 0.5, easing: SAI }, { opacity: 1, transform: 'translateY(-34px) scale(.97,1.05)', offset: 0.7, easing: CAI }, { opacity: 1, transform: 'translateY(0) scale(1.03,.97)', offset: 0.87 }, { opacity: 1, transform: 'none' }],
    cresce: [{ opacity: 1, transform: 'scale(0) rotate(-14deg)', easing: SAI }, { opacity: 1, transform: 'scale(1.1) rotate(3deg)', offset: 0.6, easing: 'ease-in-out' }, { opacity: 1, transform: 'scale(.97) rotate(-1deg)', offset: 0.82 }, { opacity: 1, transform: 'none' }],
    lado: [{ opacity: 1, transform: 'translateX(-720px) skewX(14deg)', easing: SAI }, { opacity: 1, transform: 'translateX(22px) skewX(-7deg)', offset: 0.62, easing: 'ease-in-out' }, { opacity: 1, transform: 'translateX(0) skewX(3deg)', offset: 0.82 }, { opacity: 1, transform: 'none' }],
  };
  const chega = (id, ms = 760) => { const p = peca[id]; p.corpo.style.opacity = 1; if (pontos[id]) setTimeout(() => { pontos[id].classList.add('vis'); if (!CALMO) pontos[id].animate([{ scale: 0 }, { scale: 1 }], { duration: 380, easing: MOLA }); }, ms * 0.7); p.corpo.style.transformOrigin = id === 'letreiro' ? '50% 50%' : '50% 100%'; if (CALMO) return; p.corpo.animate(CHEGA[p.vem], { duration: ms }); if (p.vem === 'cai') Som.batida(ms * 0.00048, 0.16); else Som.pop(0.05, 0.7); };
  const muda = (e, para, ms, easing) => e.animate([{ transform: e.style.transform }, ...para], { duration: ms, easing, fill: 'forwards' });
  function petalas(n, x, y) { if (CALMO) return; const c = $('#confete'); for (let i = 0; i < n; i++) { const p = el('i', { class: 'petala', style: `left:${x + (Math.random() - 0.5) * 12}%;top:${y}%;background:${['#f3a3c0', '#fbd0de', '#e778a6', '#fff0f4'][i % 4]}` }); c.append(p); const dx = (Math.random() - 0.5) * innerWidth * 0.9, up = 80 + Math.random() * innerHeight * 0.34, r = Math.random() * 900 - 450; p.animate([{ transform: 'translate(0,0) scale(.4)', easing: SAI }, { transform: `translate(${dx * 0.7}px,${-up}px) rotate(${r * 0.5}deg)`, offset: 0.3, easing: 'cubic-bezier(.4,0,.7,.6)' }, { transform: `translate(${dx}px,${innerHeight * 0.8}px) rotate(${r}deg)` }], { duration: 2400 + Math.random() * 1800 }).onfinish = () => p.remove(); } }
  async function abrir(direto) {
    if (abriu) return; abriu = true; $('#dica').classList.add('some'); laco.tabIndex = -1;
    if (direto === true || CALMO) { B.classList.remove('fechada'); tampa.remove(); laco.remove(); esq.style.transform = T.esq(-112); dir.style.transform = T.dir(-68); frente.style.transform = T.frente(-90); for (const id in peca) peca[id].corpo.style.opacity = 1; vista = 'loja'; if (palco.clientWidth < 900) pan = -300; enquadra(true); return naLoja(); }
    Som.fita(); laco.animate([{ transform: laco.style.transform }, { transform: laco.style.transform + ' translateY(60px) scale(1.12,.8)', offset: 0.3 }, { transform: laco.style.transform + ' translateY(760px) rotate(38deg) scale(.7)', opacity: 0 }], { duration: 620, easing: CAI, fill: 'forwards' }).onfinish = () => laco.remove();
    document.querySelectorAll('.faixa').forEach((x) => x.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], { duration: 420, delay: 120, easing: 'ease-in', fill: 'forwards' }));
    petalas(34, 50, 46); await dorme(430);
    Som.papel(); B.classList.remove('fechada'); tampa.animate([{ transform: 'none', easing: SAI }, { transform: 'translateY(-160px) rotateZ(-5deg)', offset: 0.3, easing: CAI }, { transform: 'translate3d(500px,-2100px,-500px) rotateZ(48deg) rotateX(50deg)' }], { duration: 1000, fill: 'forwards' }).onfinish = () => tampa.remove(); await dorme(380);
    vista = 'loja'; B.classList.add('abrindo'); ritmo = 1.7; if (palco.clientWidth < 900) pan = -300; enquadra();
    muda(frente, [{ transform: T.frente(-90), offset: 0.62, easing: SAI }, { transform: T.frente(-84), offset: 0.78, easing: CAI }, { transform: T.frente(-90) }], 1050, CAI); Som.batida(0.64, 0.26); await dorme(170);
    muda(esq, [{ transform: T.esq(-122), offset: 0.6 }, { transform: T.esq(-107), offset: 0.82 }, { transform: T.esq(-112) }], 1150, 'ease-in-out'); muda(dir, [{ transform: T.dir(-58), offset: 0.6 }, { transform: T.dir(-73), offset: 0.82 }, { transform: T.dir(-68) }], 1150, 'ease-in-out'); await dorme(520);
    for (const [id, ms] of [['vitrine', 300], ['cozinha', 170], ['freezer', 190], ['mesa', 200], ['cerejeira', 240], ['letreiro', 420]]) { chega(id); await dorme(ms); }
    PRODUTOS.forEach((p, i) => { docesEl[p.id].animate([{ transform: 'translateY(-60px) scale(0)' }, { transform: 'scale(1.16,.88)', offset: 0.6 }, { transform: 'none' }], { duration: 480, delay: i * 55, easing: SAI, fill: 'backwards' }); Som.pop(i * 0.055 + 0.1, 0.9 + i * 0.07); }); await dorme(520);
    chega('urso'); Som.sino(0.5); petalas(26, 50, 30); await dorme(800); naLoja(); ritmo = 3.2;
  }
  function naLoja() {
    vista = 'loja'; enquadra(); B.classList.add('na-loja'); B.classList.remove('na-vitrine', 'abrindo'); for (const id in pontos) pontos[id].classList.add('vis'); $('#painel').hidden = true; $('#tudo').hidden = true; $('#dica').classList.add('some'); $('#voltar').hidden = true; $('#status').hidden = false; Object.values(docesEl).forEach((b) => (b.tabIndex = -1));
    if (naLoja.ja) return; naLoja.ja = true; if (aberta) { diz('Mas bah, que bom que tu veio! Toca nas bolinhas para visitar cada canto.', 'aceno', 5600); parado = setTimeout(() => pose('dorme'), 30000); } else { diz(`Zzz... ${Logica.status(hora, LOJA).replace('Abre', 'A loja abre')}. Mas pode espiar.`, null, 5600); pose('dorme'); }
  }
  const painel = $('#painel'); const reaisCartao = (p) => `<button class="cartao" data-id="${p.id}"><span><b>${p.nome}</b><small>${Logica.reais(p.preco)}${p.nota ? ' · ' + p.nota : ''}</small></span>${mini(p.id)}</button>`;
  const prod = (id) => PRODUTOS.find((p) => p.id === id); const cartoes = (c) => CANTOS[c].map((id) => reaisCartao(prod(id))).join('');
  const PAINEIS = {
    mesa: () => `<h2>Para comer aqui</h2><p>A loja tem 50 lugares e fica aberta todos os dias, das 10h às 20h.</p><div class="cartoes">${cartoes('mesa')}</div><button class="secundario" data-grupo="Salgados">Ver salgados e cafés</button>`,
    freezer: () => `<h2>Picolés recheados</h2><p>Gelato artesanal com recheio e casquinha de chocolate.</p><div class="cartoes">${cartoes('freezer')}</div><button class="secundario" data-grupo="Picolés e gelatos">Ver todos os picolés</button>`,
    cozinha: () => `<p class="sobre">Desde 2007</p><h2>Como tudo começou</h2><div class="anos" role="tablist" aria-label="Anos">${HISTORIA.map(([a], k) => `<button role="tab" data-ano="${k}" aria-selected="${!k}">${a}</button>`).join('')}</div><div class="trilho hist" id="hist">${HISTORIA.map(([a, t, f, alt, tit, des]) => `<article class="cap"><div class="foto${des ? ' desenho' : ''}"><img src="${IMG}${f}.webp" alt="${alt}" loading="lazy" decoding="async" draggable="false"><b>${a}</b></div><h3>${tit}</h3><p>${t}</p></article>`).join('')}</div><ul class="numeros">${NUMEROS.map(([n, t]) => `<li><b>${n}</b>${t}</li>`).join('')}</ul><p class="miudo">Fotos: Instagram da loja. História: Jornal do Comércio.</p>`,
    cerejeira: () => `<p class="sobre">Ateliê de encomendas</p><h2>Festas e encomendas</h2><div class="trilho">${ATELIE.map(([t, d, v, f, aba]) => `<button class="vit" data-aba-cat="${aba}">${mini(f)}<b>${t}</b><small>${d}</small><em>a partir de <strong>${v}</strong></em></button>`).join('')}</div><button class="convite" id="abre-sugestao"><img src="${IMG}urso-aceno.webp" alt=""><span><b>Não sabe quanto pedir?</b><small>Responde 3 perguntas e eu monto a sugestão</small></span><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button><div class="dupla"><button class="secundario" id="abre-catalogo">Ver o catálogo</button><a class="secundario" href="${Logica.linkAtelie(LOJA)}" target="_blank" rel="noopener">WhatsApp</a></div><ul class="selos"><li>Eventos no salão a partir de 30 pessoas</li><li>Brunch aos sábados e domingos</li><li>Entrega de carro na Grande Porto Alegre</li></ul>`,
  };
  const ABRE = { vitrine: 'Fatias e sobremesas', mesa: 'Salgados', freezer: 'Picolés e gelatos' }; // estas peças abrem direto o cardápio completo
  // história: os anos em cima acompanham o cartão que está no centro, e tocar num ano leva até ele
  function ligaHistoria() { const h = $('#hist'), anos = [...painel.querySelectorAll('[data-ano]')], caps = [...h.children]; let marcado = 0, espera = 0; const marca = (k) => { if (k === marcado) return; marcado = k; anos.forEach((b, n) => b.setAttribute('aria-selected', n === k)); Som.pop(0, 0.9 + k * 0.06); }; h.addEventListener('scroll', () => { if (espera) return; espera = requestAnimationFrame(() => { espera = 0; const meio = h.scrollLeft + h.clientWidth / 2; let k = 0, menor = 1e9; caps.forEach((c, n) => { const dist = Math.abs(c.offsetLeft + c.offsetWidth / 2 - meio); if (dist < menor) { menor = dist; k = n; } }); marca(k); }); }, { passive: true }); anos.forEach((b, k) => (b.onclick = () => h.scrollTo({ left: caps[k].offsetLeft - (h.clientWidth - caps[k].offsetWidth) / 2, behavior: CALMO ? 'auto' : 'smooth' }))); }
  function irCanto(id) {
    if (ABRE[id]) return abreCardapio(ABRE[id]);
    vista = id; B.classList.remove('na-loja'); B.classList.toggle('na-vitrine', id === 'vitrine'); $('#voltar').hidden = false; $('#status').hidden = innerWidth < 900; fala.classList.remove('sim'); Object.values(docesEl).forEach((b) => (b.tabIndex = id === 'vitrine' ? 0 : -1));
    painel.hidden = id === 'vitrine'; painel.classList.toggle('festas', id === 'cerejeira' || id === 'cozinha'); const dica = $('#dica'); dica.firstElementChild.textContent = 'Toca num doce'; $('#tudo').hidden = id !== 'vitrine'; dica.classList.toggle('some', id !== 'vitrine' || !!irCanto.escolheu); if (id === 'vitrine') Som.vidro(); else { Som.pop(0, 0.8); painel.innerHTML = PAINEIS[id](); painel.querySelectorAll('.cartao').forEach((b) => { b.onclick = () => abrirFicha(b.dataset.id, 0, CANTOS[id]); }); painel.querySelectorAll('[data-grupo]').forEach((b) => (b.onclick = () => abreCardapio(b.dataset.grupo))); if (!CALMO) { painel.animate([{ opacity: 0, translate: '0 24px' }, { opacity: 1, translate: '0 0' }], { duration: 420, delay: 250, easing: SAI, fill: 'backwards' }); [...painel.querySelectorAll('li,.cartao')].forEach((x, i) => x.animate([{ opacity: 0, translate: '0 14px' }, { opacity: 1, translate: '0 0' }], { duration: 360, delay: 420 + i * 90, easing: SAI, fill: 'backwards' })); } if (id === 'cozinha') ligaHistoria(); if (id === 'cerejeira') { petalas(14, 60, 20); $('#abre-catalogo').onclick = () => abreCatalogo(); $('#abre-sugestao').onclick = abreSugestao; painel.querySelectorAll('[data-aba-cat]').forEach((b) => (b.onclick = () => abreCatalogo(Number(b.dataset.abaCat)))); } }
    enquadra();
  }
  const irVitrine = () => irCanto('vitrine');
  function paraLoja() { if (!ficha.hidden) { atual && docesEl[atual]?.classList.remove('saiu'); atual = null; ocupado = false; ficha.hidden = true; palco.append(fala); } car.hidden = true; fala.classList.remove('sim'); naLoja(); Som.pop(0, 0.7); }
  $('#voltar').onclick = paraLoja;
  /* tocar no espaço vazio volta para a loja */
  palco.addEventListener('click', (e) => { if (vista === 'loja' || vista === 'caixa' || ultimo > 8) return; if (e.target.closest('button,a,#painel,#fala') || e.target.closest('#p-' + vista)) return; paraLoja(); });
  { const bt = el('button', { id: 'ver-cardapio' }, 'Cardápio'); $('#cantos').append(bt); bt.onclick = () => abreCardapio(); }
  for (const [id, t] of [['cozinha', 'História'], ['cerejeira', 'Festas']]) { const bt = el('button', { 'data-canto': id }, t); $('#cantos').append(bt); bt.onclick = () => irCanto(id); }

  /* ---------- toque: puxar o laço, andar pela loja, mexer nas peças ---------- */
  let dedo = null, ultimo = 0; const base = laco.style.transform;
  laco.addEventListener('pointerdown', (e) => { e.stopPropagation(); dedo = { laco: 1, y: e.clientY }; laco.setPointerCapture(e.pointerId); Som.pop(0, 0.8); });
  laco.addEventListener('pointermove', (e) => { if (!dedo?.laco || abriu) return; const d = Math.max(0, e.clientY - dedo.y); dedo.d = d; laco.style.transform = `${base} translateY(${d * 1.1}px) scale(${1 - d / 900},${1 + d / 420})`; if (d > 90) { laco.style.transform = base; abrir(); } });
  laco.addEventListener('pointerup', () => { if (!abriu) laco.style.transform = base; dedo = null; }); laco.onclick = () => abrir();
  if (!CALMO) laco.firstChild.animate([{ transform: 'none' }, { transform: 'none', offset: 0.7 }, { transform: 'translateY(26px) scale(.97,1.06)', offset: 0.82 }, { transform: 'translateY(-8px)', offset: 0.92 }, { transform: 'none' }], { duration: 2200, iterations: Infinity, easing: 'ease-in-out' });
  palco.addEventListener('pointerdown', (e) => { if (!dedo) dedo = { x: e.clientX, pan, andou: 0 }; });
  addEventListener('pointermove', (e) => { if (!dedo || dedo.laco) return; dedo.andou = Math.max(dedo.andou, Math.abs(e.clientX - dedo.x)); if (vista === 'loja' && dedo.andou > 4) { const agora = performance.now(); dedo.v = (e.clientX - (dedo.ux ?? e.clientX)) / Math.max(1, agora - (dedo.ut ?? agora)); dedo.ux = e.clientX; dedo.ut = agora; pan = dedo.pan - (e.clientX - dedo.x) / cam.e; ritmo = 14; enquadra(); } });
  addEventListener('pointerup', () => { if (dedo && !dedo.laco) { ultimo = dedo.andou; if (vista === 'loja' && dedo.v && performance.now() - dedo.ut < 80) { pan -= limita(dedo.v, -3, 3) * 190 / cam.e; enquadra(); } } dedo = null; if (vista !== 'caixa') ritmo = 3.2; }); addEventListener('pointercancel', () => (dedo = null));
  const FALAS = { urso: 'Opa, cosquinha!' };
  for (const id in peca) { if (id === 'letreiro') continue; const { corpo } = peca[id]; corpo.style.cursor = 'pointer'; corpo.addEventListener('click', () => { if (vista !== 'loja' || ultimo > 8) return; if (id !== 'urso') return irCanto(id); diz(FALAS.urso, 'feliz'); Som.pop(0, 0.8); if (!CALMO) corpo.animate([0, 2, -1.5, 0].map((g) => ({ transform: `rotate(${g}deg)` })), { duration: 600, easing: 'ease-in-out' }); }); }

  /* ---------- ficha: o doce sai da vitrine e mostra o seu jeito ---------- */
  let atual = null, ocupado = false;
  const elDe = (id) => (!car.hidden && $(`#car-grade .item[data-id="${id}"]`)) || (!painel.hidden && $(`.cartao[data-id="${id}"]`, painel)) || (vista === 'vitrine' && docesEl[id]) || null;
  let fila = [];
  async function abrirFicha(id, sentido = 0, lista) {
    if (lista) fila = lista;
    irCanto.escolheu = true; $('#dica').classList.add('some');
    const p = PRODUTOS.find((x) => x.id === id), orig = elDe(id), deOnde = (orig?.lastElementChild || ficha).getBoundingClientRect(), nova = ficha.hidden; if (atual) docesEl[atual]?.classList.remove('saiu'); atual = id; ocupado = false; fala.classList.remove('sim');
    $('#f-nome').textContent = p.nome; $('#f-texto').textContent = p.texto; $('#f-preco').textContent = Logica.reais(p.preco); $('#f-nota').textContent = p.nota || '';
    $('#de-novo').hidden = p.jeito !== 'camadas'; $('#de-novo').textContent = 'Abrir as camadas'; $('#por').hidden = !!p.soLoja; if (p.soLoja) $('#f-nota').textContent = p.nota + ' · servido na loja'; ficha.hidden = false;
    if (nova) { cena.innerHTML = `<div class="mesinha"></div><div class="guia">${urso()}</div><div class="alvo"></div>`; if (!CALMO) ficha.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 }); } else cena.querySelectorAll('.camadas,.entrega,.migalha,.fatia,.mordido').forEach((x) => x.remove());
    const alvo = $('.alvo', cena); alvo.style.visibility = ''; alvo.innerHTML = img(id); const g = alvo.firstChild; g.onclick = mexe; pose('calmo'); await g.decode?.().catch(() => {}); if (atual !== id) return; const la = g.getBoundingClientRect(); if (orig === docesEl[id]) orig?.classList.add('saiu'); Som.pop();
    if (!CALMO) { const de = nova && orig ? `translate(${deOnde.left + deOnde.width / 2 - la.left - la.width / 2}px,${deOnde.bottom - la.bottom}px) scale(${deOnde.width / la.width})` : `translateX(${sentido * innerWidth * 0.7}px) rotate(${sentido * 12}deg)`; await g.animate([{ transform: de, easing: 'cubic-bezier(.3,.1,.3,1)' }, { transform: nova ? 'translateY(-46px) scale(1.06)' : 'scale(1.02)', offset: 0.72, easing: CAI }, { transform: 'scale(1.05,.94)', offset: 0.88 }, { transform: 'none' }], { duration: nova ? 760 : 560 }).finished; Som.batida(0, 0.14); }
    if (atual !== id) return; if (p.fala) diz(p.fala, null, 4200); if (p.jeito && p.jeito !== 'camadas' && !CALMO) Jeitos[p.jeito](g, alvo, p); if (nova) $('#por').focus({ preventScroll: true });
  }
  async function mexe() {
    if (ocupado || !atual) return; const p = PRODUTOS.find((x) => x.id === atual), alvo = $('.alvo', cena), g = alvo.firstChild; if (p.jeito === 'camadas') return camadas(p, alvo, g); if (p.jeito === 'fatia' || p.jeito === 'morde') Jeitos[p.jeito](g, alvo, p);
  }
  /* a Marta Rocha abre em sete camadas e fecha de novo */
  const JUNTO = 0.085; // quanto cada camada sobe quando a fatia está fechada, em fração da largura
  async function camadas(p, alvo, g) {
    const tem = $('.camadas', cena); if (tem) return fechaCamadas(tem, alvo, g); ocupado = true; const c = el('div', { class: 'camadas' }, CAMADAS.map(([n, t]) => img(n) + `<b>${t}</b>`).join('')); c.style.visibility = 'hidden'; cena.append(c); await Promise.all([...c.querySelectorAll('img')].map((i) => i.decode().catch(() => {}))); if (atual !== p.id) return c.remove(); c.style.visibility = '';
    const im = [...c.querySelectorAll('img')], rot = [...c.querySelectorAll('b')], larg = c.clientWidth, hs = im.map((i) => i.offsetHeight), passo = Math.min((c.clientHeight - hs.at(-1)) / 6, larg * 0.34);
    im.forEach((i, n) => { const y = n * passo; i.style.bottom = y + 'px'; i.style.zIndex = n; rot[n].style.bottom = y + hs[n] / 2 - 8 + 'px'; if (!CALMO) i.animate([{ transform: `translateY(${y - n * larg * JUNTO}px)`, easing: 'cubic-bezier(.3,1.35,.5,1)' }, { transform: 'none' }], { duration: 720, delay: n * 95, fill: 'backwards' }); rot[n].animate([{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: 1, transform: 'none' }], { duration: CALMO ? 1 : 300, delay: CALMO ? 0 : 380 + n * 95, easing: SAI, fill: 'forwards' }); if (!CALMO) setTimeout(() => atual === p.id && Som.escala(n), 220 + n * 95); });
    alvo.style.visibility = 'hidden'; $('#de-novo').textContent = 'Fechar a torta'; await dorme(1500); ocupado = false;
  }
  async function fechaCamadas(c, alvo, g) { ocupado = true; const im = [...c.querySelectorAll('img')], larg = c.clientWidth; c.querySelectorAll('b').forEach((b) => b.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' })); if (!CALMO) await Promise.all(im.map((i, n) => i.animate([{ transform: 'none' }, { transform: `translateY(${parseFloat(i.style.bottom) - n * larg * JUNTO}px)` }], { duration: 380, delay: (6 - n) * 25, easing: CAI, fill: 'forwards' }).finished)); c.remove(); alvo.style.visibility = ''; Som.batida(0, 0.18); if (!CALMO) g.animate([{ transform: 'scale(1.1,.84)' }, { transform: 'scale(.96,1.05)', offset: 0.5 }, { transform: 'none' }], { duration: 420, easing: SAI }); $('#de-novo').textContent = 'Abrir as camadas'; ocupado = false; }
  function fecharFicha() { if (ficha.hidden) return; const id = atual; atual = null; ocupado = false; const fim = () => { ficha.hidden = true; palco.append(fala); docesEl[id]?.classList.remove('saiu'); const o = elDe(id); if (!o) return; o.focus({ preventScroll: true }); if (!CALMO) o.lastElementChild.animate([{ transform: 'translateY(-26px) scale(1.2)' }, { transform: 'scale(1.1,.88)', offset: 0.6 }, { transform: 'none' }], { duration: 420, easing: SAI }); Som.pop(0, 0.7); }; fala.classList.remove('sim'); if (CALMO) return fim(); ficha.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200 }).onfinish = fim; }
  const vizinho = (n) => { const l = fila.includes(atual) ? fila : [atual], i = l.indexOf(atual); if (l.length > 1) abrirFicha(l[(i + n + l.length) % l.length], n); };
  $('#ant').onclick = () => vizinho(-1); $('#prox').onclick = () => vizinho(1); $('#fechar-ficha').onclick = fecharFicha; $('#de-novo').onclick = mexe;
  addEventListener('keydown', (e) => { if ($('#pedido').open || $('#catalogo').open || $('#sugestao').open) return; if (!ficha.hidden) { if (e.key === 'Escape') fecharFicha(); if (e.key === 'ArrowLeft') vizinho(-1); if (e.key === 'ArrowRight') vizinho(1); } else if (e.key === 'Escape' && (!$('#cardapio').hidden || (vista !== 'loja' && vista !== 'caixa'))) paraLoja(); else if (vista === 'loja' && /Arrow(Left|Right)/.test(e.key)) { pan += e.key === 'ArrowLeft' ? -160 : 160; enquadra(); } });
  let arrasta = null; cena.addEventListener('pointerdown', (e) => (arrasta = e.clientX)); cena.addEventListener('pointerup', (e) => { const d = e.clientX - arrasta; if (arrasta !== null && Math.abs(d) > 60) vizinho(d > 0 ? -1 : 1); else if (arrasta !== null && Math.abs(d) < 8 && !e.target.closest('img,button,.camadas,.guia')) fecharFicha(); arrasta = null; });

  /* ---------- caixinha ---------- */
  let caixa = {}; try { caixa = Logica.limpar(JSON.parse(localStorage.getItem('caroline-caixa')), PRODUTOS); } catch {}
  function pinta() { try { localStorage.setItem('caroline-caixa', JSON.stringify(caixa)); } catch {} const n = Logica.quantos(caixa); $('#conta').hidden = !n; $('#conta').textContent = n; $('#ver-caixa').setAttribute('aria-label', n ? `Minha caixinha, ${n} ${n > 1 ? 'doces' : 'doce'}` : 'Minha caixinha, vazia'); const tem = PRODUTOS.filter((p) => caixa[p.id]); $('#lista').innerHTML = tem.map((p) => `<li>${p.foto ? mini(p.id) : '<i></i>'}<span><b>${p.nome}</b><small>${Logica.reais(p.preco * caixa[p.id])}</small></span><span class="qtd"><button data-q="-1" data-id="${p.id}" aria-label="Tirar um: ${p.nome}">−</button><span>${caixa[p.id]}</span><button data-q="1" data-id="${p.id}" aria-label="Mais um: ${p.nome}">+</button></span></li>`).join('') || '<li style="display:block;text-align:center">Ainda está vazia. Escolhe um doce na vitrine.</li>'; $('#c-doces').innerHTML = tem.filter((p) => p.foto).slice(0, 4).map((p) => mini(p.id)).join(''); $('.c-laco').hidden = !n; $('#total').textContent = Logica.reais(Logica.total(caixa, PRODUTOS)); $('#zap').classList.toggle('vazio', !n); if (n) $('#zap').href = Logica.link(caixa, PRODUTOS, LOJA); else $('#zap').removeAttribute('href'); atualizaCardapio(); }
  $('#lista').onclick = (e) => { const b = e.target.closest('[data-q]'); if (!b) return; const id = b.dataset.id; caixa[id] = (caixa[id] || 0) + Number(b.dataset.q); caixa = Logica.limpar(caixa, PRODUTOS); Som.pop(0, b.dataset.q > 0 ? 1.1 : 0.7); pinta(); ($(`[data-id="${id}"][data-q="${b.dataset.q}"]`, $('#lista')) || $('#fechar-pedido')).focus(); };
  $('#por').onclick = async () => {
    if (!atual || $('.entrega', cena)) return; const id = atual, p = PRODUTOS.find((x) => x.id === id); caixa[id] = Math.min(99, (caixa[id] || 0) + 1); if (CALMO) { pinta(); return diz('Prontinho, está na caixinha!', 'feliz'); }
    cena.querySelectorAll('.camadas,.fatia,.mordido').forEach((x) => x.remove()); const alvo = $('.alvo', cena); alvo.firstChild.style.clipPath = ''; alvo.firstChild.style.opacity = ''; alvo.style.visibility = 'hidden'; ocupado = true; const c = el('div', { class: 'entrega' }, img('caixinha') + img(id, 'no-ar') + img('caixinha', 'frente') + img('laco', 'laco')); cena.append(c); const ar = c.children[1], lc = c.children[3]; lc.style.opacity = 0; Som.papel();
    ar.animate([{ transform: 'translateY(-30%) scale(1.25)' }, { transform: 'translateY(-70%) scale(1.15)', offset: 0.45, easing: CAI }, { transform: 'translateY(34%) scale(.82)' }], { duration: 760, fill: 'forwards' }); c.animate([{ transform: 'translate(-50%,110%)' }, { transform: 'translate(-50%,0)' }], { duration: 380, easing: SAI }); await dorme(760);
    Som.batida(0, 0.2); c.animate([{ transform: 'translate(-50%,0) scale(1.08,.88)' }, { transform: 'translate(-50%,-10px) scale(.97,1.05)', offset: 0.5 }, { transform: 'translate(-50%,0)' }], { duration: 360, easing: SAI }); diz('Prontinho, vai na caixinha!', 'feliz', 2600); await dorme(300);
    lc.style.opacity = 1; lc.animate([{ transform: 'translateY(-160%) scale(1.3)', opacity: 0 }, { transform: 'scale(1.15,.82)', opacity: 1, offset: 0.6 }, { transform: 'none', opacity: 1 }], { duration: 460, easing: SAI }); Som.sino(0.22); await dorme(760); pinta();
    const a = c.getBoundingClientRect(), b = $('#ver-caixa').getBoundingClientRect(); await c.animate([{ transform: 'translate(-50%,0)' }, { transform: `translate(calc(-50% + ${b.left + 24 - a.left - a.width / 2}px),${b.top + 24 - a.top - a.height / 2}px) scale(.08) rotate(14deg)` }], { duration: 520, easing: 'cubic-bezier(.5,-.2,.7,.5)', fill: 'forwards' }).finished; c.remove(); Som.pop(0, 1.4); $('#ver-caixa').animate([{ transform: 'scale(1.35)' }, { transform: 'none' }], { duration: 420, easing: MOLA });
    if (atual === id) { alvo.style.visibility = ''; alvo.firstChild.animate([{ transform: 'scale(0)' }, { transform: 'none' }], { duration: 360, easing: MOLA }); ocupado = false; $('#de-novo').textContent = 'Abrir as camadas'; }
  };
  const pedido = $('#pedido'); $('#ver-caixa').onclick = () => { pinta(); pedido.showModal(); Som.papel(); if (!CALMO) $('.folha').animate([{ translate: '0 60px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 320, easing: SAI }); }; $('#fechar-pedido').onclick = () => pedido.close(); pedido.onclick = (e) => { if (e.target === pedido) pedido.close(); };
  /* ---------- catálogo de encomendas ---------- */
  const cat = $('#catalogo'), marcados = new Set(); let abaCat = 0;
  function pintaCatalogo() {
    $('#cat-abas').innerHTML = CATALOGO.map((s, i) => `<button role="tab" aria-selected="${i === abaCat}" data-aba="${i}">${s.titulo}</button>`).join(''); const s = CATALOGO[abaCat];
    $('#cat-lista').innerHTML = (s.nota ? `<p class="miudo">${s.nota}</p>` : '') + s.itens.map(([n, d, v], i) => { const k = `${s.titulo}: ${n}${d && s.itens.filter((x) => x[0] === n).length > 1 ? ' (' + d + ')' : ''}`; return `<label class="linha-cat"><input type="checkbox" data-k="${k}"${marcados.has(k) ? ' checked' : ''}><span><b>${n}</b>${d ? `<small>${d}</small>` : ''}</span><em>${v.startsWith('a partir de ') ? 'a partir de R$ ' + v.slice(12) : 'R$ ' + v}</em></label>`; }).join('');
    $('#cat-entrega').textContent = ENTREGA; const z = $('#cat-zap'); z.href = Logica.linkAtelie(LOJA, [...marcados]); z.textContent = marcados.size ? `Pedir orçamento (${marcados.size})` : 'Falar com o ateliê';
  }
  function abreCatalogo(n) { if (Number.isInteger(n)) abaCat = n; pintaCatalogo(); cat.showModal(); Som.papel(); if (!CALMO) $('.folha', cat).animate([{ translate: '0 60px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 320, easing: SAI }); }
  $('#cat-abas').onclick = (e) => { const b = e.target.closest('[data-aba]'); if (!b) return; abaCat = Number(b.dataset.aba); pintaCatalogo(); $(`[data-aba="${abaCat}"]`).focus(); Som.pop(0, 0.9); };
  $('#cat-lista').onchange = (e) => { const k = e.target.dataset.k; if (e.target.checked) marcados.add(k); else marcados.delete(k); Som.pop(0, e.target.checked ? 1.1 : 0.7); const z = $('#cat-zap'); z.href = Logica.linkAtelie(LOJA, [...marcados]); z.textContent = marcados.size ? `Pedir orçamento (${marcados.size})` : 'Falar com o ateliê'; };
  $('#fechar-catalogo').onclick = () => cat.close(); cat.onclick = (e) => { if (e.target === cat) cat.close(); };
  /* ---------- cardápio completo ---------- */
  const car = $('#cardapio'); let grupoAtual = GRUPOS[0]; const tudo = el('button', { id: 'tudo', class: 'principal', hidden: '' }, 'Ver o cardápio completo'); palco.append(tudo); tudo.onclick = () => abreCardapio('Fatias e sobremesas');
  $('#car-abas').innerHTML = GRUPOS.map((g) => `<button role="tab" data-g="${g}">${g}</button>`).join('');
  const acao = (p) => p.soLoja ? '' : caixa[p.id] ? `<span class="passo-c"><button data-menos="${p.id}" aria-label="Tirar um: ${p.nome}">−</button><b>${caixa[p.id]}</b><button data-mais="${p.id}" aria-label="Mais um: ${p.nome}">+</button></span>` : `<button class="mais" data-mais="${p.id}" aria-label="Pôr na caixinha: ${p.nome}">+</button>`;
  function pintaCardapio(sentido = 0) {
    $('#car-abas').querySelectorAll('[data-g]').forEach((b) => { const sim = b.dataset.g === grupoAtual; b.setAttribute('aria-selected', sim); if (sim) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: CALMO || car.hidden ? 'auto' : 'smooth' }); });
    const grade = $('#car-grade'); grade.innerHTML = PRODUTOS.filter((p) => p.grupo === grupoAtual).map((p) => `<div class="celula" data-cel="${p.id}"><button class="item" data-id="${p.id}"${p.foto ? '' : ' disabled'}><span><b>${p.nome}</b><small>${Logica.reais(p.preco)}${p.soLoja ? ' · na loja' : ''}</small></span>${p.foto ? mini(p.id) : '<i></i>'}</button><span class="acao">${acao(p)}</span></div>`).join('');
    grade.scrollTop = 0; if (!CALMO && sentido) grade.animate([{ opacity: 0, transform: `translateX(${sentido * 46}px)` }, { opacity: 1, transform: 'none' }], { duration: 240, easing: SAI });
  }
  // depois de qualquer mudança na caixinha: acerta os botões dos cartões e a barra de baixo
  function atualizaCardapio() {
    if (car.hidden) return; for (const c of $('#car-grade').children) { const p = prod(c.dataset.cel), a = $('.acao', c), h = acao(p); if (a.dataset.q !== String(caixa[p.id] || 0)) { a.dataset.q = caixa[p.id] || 0; a.innerHTML = h; } }
    const n = Logica.quantos(caixa), b = $('#car-barra'); b.hidden = !n; b.innerHTML = `<span>Ver a caixinha</span><b>${n} ${n > 1 ? 'itens' : 'item'} · ${Logica.reais(Logica.total(caixa, PRODUTOS))}</b>`; car.classList.toggle('com-barra', !!n);
  }
  const trocaGrupo = (g, sentido) => { if (g === grupoAtual) return; grupoAtual = g; pintaCardapio(sentido); atualizaCardapio(); Som.pop(0, 0.9); };
  function abreCardapio(g) { if (g) grupoAtual = g; car.hidden = false; pintaCardapio(); atualizaCardapio(); $('#voltar').hidden = false; $('#status').hidden = innerWidth < 900; fala.classList.remove('sim'); Som.papel(); if (!CALMO) car.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: SAI }); }
  $('#car-barra').onclick = () => $('#ver-caixa').click();
  /* deslizar para o lado troca de categoria */
  { const g = $('#car-grade'); let ini = null, deslizou = 0; g.addEventListener('pointerdown', (e) => (ini = { x: e.clientX, y: e.clientY })); g.addEventListener('pointerup', (e) => { if (!ini) return; const dx = e.clientX - ini.x, dy = e.clientY - ini.y; ini = null; if (Math.abs(dx) < 64 || Math.abs(dx) < Math.abs(dy) * 1.6) return; const k = GRUPOS.indexOf(grupoAtual) + (dx < 0 ? 1 : -1); if (k < 0 || k >= GRUPOS.length) return; deslizou = performance.now(); trocaGrupo(GRUPOS[k], dx < 0 ? 1 : -1); }); g.addEventListener('pointercancel', () => (ini = null)); g.addEventListener('click', (e) => { if (performance.now() - deslizou < 350) e.stopPropagation(); }, true); }
  car.addEventListener('click', (e) => { if (!e.target.closest('button,a')) paraLoja(); });
  $('#car-abas').onclick = (e) => { const b = e.target.closest('[data-g]'); if (b) trocaGrupo(b.dataset.g, Math.sign(GRUPOS.indexOf(b.dataset.g) - GRUPOS.indexOf(grupoAtual))); };
  $('#car-grade').onclick = (e) => { const m = e.target.closest('[data-mais],[data-menos]'), i = e.target.closest('.item'); if (m) { const mais = 'mais' in m.dataset, id = m.dataset.mais || m.dataset.menos; caixa[id] = Math.min(99, (caixa[id] || 0) + (mais ? 1 : -1)); caixa = Logica.limpar(caixa, PRODUTOS); pinta(); Som.pop(0, mais ? 1.2 : 0.7); navigator.vibrate?.(8); const cel = $(`[data-cel="${id}"] .acao`); (cel.querySelector(mais ? '[data-mais]' : '[data-menos]') || cel.querySelector('[data-mais]'))?.focus({ preventScroll: true }); if (!CALMO) { cel.firstElementChild.animate([{ transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 260, easing: MOLA }); if (mais) $('#ver-caixa').animate([{ transform: 'scale(1.3)' }, { transform: 'none' }], { duration: 380, easing: MOLA }); } } else if (i && !i.disabled) abrirFicha(i.dataset.id, 0, PRODUTOS.filter((p) => p.grupo === grupoAtual && p.foto).map((p) => p.id)); };
  /* ---------- sugestão de encomenda ---------- */
  const sug = $('#sugestao'), resp = { pessoas: 30, tipo: 'aniversario', docinhos: true };
  const ICONE = { aniversario: '<path d="M4 20h16v-7H4zM4 16.500c2 1.500 4-1.500 6 0s4 1.500 6 0 2-1 4 0M12 13V9.500"/><path d="M12 7c-1-1 0-2 0-3 1 1 1 2 0 3z"/>', casamento: '<circle cx="9" cy="14" r="4.500"/><circle cx="15" cy="14" r="4.500"/><path d="M12 4l1.500 2L12 8l-1.500-2z"/>', escola: '<path d="M7 20V10a5 5 0 0 1 10 0v10zM10 5h4M9 14h6v3H9z"/>', empresa: '<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10.500h1.500a2 2 0 0 1 0 4H16M8 4v2M12 4v2"/>' };
  $('#sug-tipos').innerHTML = SUGESTAO.tipos.map(([id, t]) => `<button type="button" data-tipo="${id}"><svg viewBox="0 0 24 24">${ICONE[id].replace(/\.500/g, '.5')}</svg><span>${t}</span></button>`).join('');
  function pintaSugestao(anima) {
    $('#sug-n').textContent = resp.pessoas; const f = $('#sug-faixa'); f.value = resp.pessoas; f.style.setProperty('--cheio', limita((resp.pessoas - 5) / 145 * 100, 0, 100) + '%'); sug.querySelectorAll('[data-tipo]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tipo === resp.tipo)); const ch = $('#sug-doc'); ch.setAttribute('aria-checked', resp.docinhos); ch.firstElementChild.textContent = resp.docinhos ? 'Sim, com docinhos' : 'Não, só o bolo'; ch.disabled = resp.tipo === 'escola' && resp.pessoas <= 15;
    const s = Logica.sugestao(resp, SUGESTAO), nome = SUGESTAO.tipos.find((t) => t[0] === resp.tipo)[1];
    $('#sug-resultado').innerHTML = `<h3>Para ${s.pessoas} ${s.pessoas > 1 ? 'pessoas' : 'pessoa'}, eu sugiro</h3>` + s.itens.map((i) => `<div class="linha-sug">${mini(i.foto, true)}<span><b>${i.nome}</b><small>${i.detalhe}</small></span><em>${Logica.reais(i.preco)}</em></div>`).join('') + `<div class="conta"><span>A partir de<small>cerca de ${Logica.reais(s.porPessoa)} por pessoa</small></span><b>${Logica.reais(s.total)}</b></div>`;
    $('#sug-zap').href = `https://wa.me/${LOJA.atelie}?text=${encodeURIComponent(Logica.textoSugestao(s, nome))}`;
    if (anima && !CALMO) { $('#sug-resultado .conta b').animate([{ transform: 'scale(1.14)' }, { transform: 'none' }], { duration: 260, easing: MOLA }); [...$('#sug-resultado').querySelectorAll('.linha-sug')].forEach((l, k) => l.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 220, delay: k * 50, easing: SAI, fill: 'backwards' })); }
  }
  function abreSugestao() { pintaSugestao(); sug.showModal(); Som.papel(); if (!CALMO) $('.folha', sug).animate([{ translate: '0 60px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 320, easing: SAI }); }
  const mudaPessoas = (v) => { resp.pessoas = limita(v, 1, 500); pintaSugestao(); Som.pop(0, 1); navigator.vibrate?.(6); };
  $('#sug-menos').onclick = () => mudaPessoas(resp.pessoas - (resp.pessoas > 20 ? 5 : 1)); $('#sug-mais').onclick = () => mudaPessoas(resp.pessoas + (resp.pessoas >= 20 ? 5 : 1));
  $('#sug-faixa').oninput = (e) => { resp.pessoas = Number(e.target.value); pintaSugestao(); }; $('#sug-faixa').onchange = () => { pintaSugestao(true); Som.pop(0, 1); };
  $('#sug-doc').onclick = () => { resp.docinhos = !resp.docinhos; pintaSugestao(true); Som.pop(0, resp.docinhos ? 1.1 : 0.8); };
  sug.addEventListener('click', (e) => { const b = e.target.closest('[data-tipo]'); if (b) { resp.tipo = b.dataset.tipo; pintaSugestao(true); Som.pop(0, 1); } else if (e.target === sug) sug.close(); });
  $('#fechar-sugestao').onclick = () => sug.close();
  const som = $('#som'); const pintaSom = () => { som.setAttribute('aria-pressed', Som.ligado); som.setAttribute('aria-label', Som.ligado ? 'Som ligado' : 'Som desligado'); }; som.onclick = () => { Som.troca(); pintaSom(); Som.pop(); }; pintaSom();

  pinta(); enquadra(true); requestAnimationFrame(quadro); if (location.hash === '#direto' || CALMO) abrir(true);
  window.Loja = { abrir, irVitrine, irCanto, abrirFicha, naLoja, abreCatalogo, abreCardapio, abreSugestao };
})();
