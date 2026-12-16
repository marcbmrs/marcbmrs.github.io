(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], B = document.body, IMG = 'assets/images/';
  const D = { LOJA, SEMANA, PRODUTOS, BAGUETE, BUFFET, FESTA }, CALMO = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SAI = 'cubic-bezier(.2,.8,.2,1)', CAI = 'cubic-bezier(.5,0,.8,.6)';
  const EX = '<small class="ex">preço fictício</small>', X = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const acha = (id) => PRODUTOS.find((p) => p.id === id), vibra = () => { try { navigator.vibrate?.(8); } catch {} };
  const sorte = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }; // sempre igual para o mesmo número
  const foto = (n, c = '', extra = 'loading="lazy"') => { const [w, h] = MEDIDAS[n] || [400, 400]; return `<img src="${IMG}${n}.webp" alt="" class="${c}" width="${w}" height="${h}" draggable="false" ${extra}>`; };
  const peca = (html) => { const t = document.createElement('template'); t.innerHTML = html; return t.content.firstChild; };
  // toda comida cai do mesmo jeito: acelera, amassa de leve e assenta
  const cai = (e, alto, atraso = 0) => CALMO || e.animate([{ transform: `translateY(-${alto}px)`, opacity: 0, easing: CAI }, { transform: 'scale(1.12,.86)', opacity: 1, offset: 0.7, easing: SAI }, { transform: 'none' }], { duration: 460, delay: atraso, fill: 'backwards' });
  let espera;
  const fala = (t) => { const f = $('#fala'); f.textContent = t; f.classList.add('on'); clearTimeout(espera); espera = setTimeout(() => f.classList.remove('on'), 2400); };

  /* hora da padaria; ?dia=3&hora=12 serve para conferir */
  const q = new URLSearchParams(location.search), agora = Logica.agora(new Date(), LOJA.fuso);
  if (q.has('dia')) agora.dia = Math.min(6, Math.max(0, q.get('dia') | 0));
  if (q.has('hora')) agora.hora = Number(q.get('hora')) || 0;
  const st = Logica.status(agora, LOJA);
  $('#status').textContent = st.texto; $('#status').classList.toggle('fora', !st.aberta);
  $('#mapa').href = LOJA.mapa; $('#insta').href = LOJA.instagram;

  /* comanda guardada no aparelho */
  const c = { sacola: {}, baguetes: [], festa: 0, buffet: null };
  try {
    const g = JSON.parse(localStorage.getItem('fenix-comanda')) || {};
    c.sacola = Logica.limpar(g.sacola, PRODUTOS);
    if (Array.isArray(g.baguetes)) c.baguetes = g.baguetes.filter((b) => Array.isArray(b?.recheios)).slice(0, 10);
    c.festa = g.festa ? Logica.festa(g.festa, FESTA).pessoas : 0;
    if (g.buffet) c.buffet = { adultos: g.buffet.adultos | 0, criancas: g.buffet.criancas | 0 };
  } catch {}
  const linhas = () => Logica.linhas(c, D);
  function guarda() {
    try { localStorage.setItem('fenix-comanda', JSON.stringify(c)); } catch {}
    const n = linhas().length, b = $('#conta'), itens = `${n} ${n === 1 ? 'item' : 'itens'}`;
    b.textContent = n; b.hidden = !n;
    $('#ver-comanda').setAttribute('aria-label', n ? `Comanda, ${itens}` : 'Comanda, vazia');
    $('#fim-texto').textContent = n ? `Tua comanda tem ${itens}.` : 'E confere a tua comanda.';
    if (n && !CALMO) b.animate([{ transform: 'scale(1.7)' }, { transform: 'none' }], { duration: 400, easing: SAI });
  }

  /* ---------- forno ---------- */
  const tela = $('#brasas'), g2 = tela.getContext('2d'), faiscas = [];
  let larg = 0, alt = 0, visivel = true, forca = 0, rodando = false, antes = 0;
  const mede = () => { const r = Math.min(devicePixelRatio || 1, 1.5); larg = tela.clientWidth; alt = tela.clientHeight; tela.width = larg * r; tela.height = alt * r; g2.setTransform(r, 0, 0, r, 0, 0); };
  // boca do forno na tela, a partir da posição dela na imagem
  const boca = () => {
    const b = $('.cena.fogo img').getBoundingClientRect(), a = tela.getBoundingClientRect(), p = innerHeight > innerWidth, iw = p ? 1024 : 1536, ih = p ? 1536 : 1024, e = Math.max(b.width / iw, b.height / ih);
    return { x: b.left - a.left + b.width / 2, y: b.bottom - a.top - ih * e * (p ? 0.335 : 0.22), l: iw * e * (p ? 0.2 : 0.14) };
  };
  function solta(n, estouro) {
    const f = boca();
    for (let i = 0; i < n && faiscas.length < 170; i++) faiscas.push({ x: f.x + (Math.random() - 0.5) * f.l * 1.6, y: f.y, vx: (Math.random() - 0.5) * (estouro ? 420 : 70), vy: -(estouro ? 260 + Math.random() * 620 : 70 + Math.random() * 170), v: 0, d: 1.1 + Math.random() * (estouro ? 1.5 : 2.8), t: 0.8 + Math.random() * 2.4, f: Math.random() * 9 });
  }
  const queimando = () => visivel && !document.hidden && B.classList.contains('aceso');
  function queima(t) {
    if (!queimando()) { rodando = false; return; }
    const dt = Math.min(0.05, Math.max(0, (t - antes) / 1000)); antes = t; forca += dt;
    while (forca > 0.045) { forca -= 0.045; solta(1); }
    g2.globalAlpha = 1; g2.clearRect(0, 0, larg, alt); g2.globalCompositeOperation = 'lighter';
    for (let i = faiscas.length; i--;) {
      const p = faiscas[i]; p.v += dt; if (p.v > p.d) { faiscas.splice(i, 1); continue; }
      p.vx += Math.sin(t / 380 + p.f) * 60 * dt; p.vy *= 1 - 0.35 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      const k = 1 - p.v / p.d; g2.fillStyle = k > 0.6 ? '#ffd873' : '#ff7a1e';
      g2.globalAlpha = k; g2.beginPath(); g2.arc(p.x, p.y, p.t * (0.5 + k * 0.6), 0, 7); g2.fill();
      g2.globalAlpha = k * 0.12; g2.beginPath(); g2.arc(p.x, p.y, p.t * 2.8, 0, 7); g2.fill();
    }
    requestAnimationFrame(queima);
  }
  const liga = () => { B.classList.toggle('parado', !visivel); if (!rodando && !CALMO && queimando()) { rodando = true; antes = performance.now(); requestAnimationFrame(queima); } };
  const acender = $('#acender');
  function acende(som) {
    if (B.classList.contains('aceso')) return;
    B.classList.replace('apagado', 'aceso'); acender.textContent = 'Ver o que saiu do forno'; setTimeout(() => B.classList.add('calor'), 1400); mede();
    if (!CALMO) { setTimeout(() => solta(80, true), 520); setTimeout(() => solta(60, true), 1250); }
    liga();
    if (som) { Som.fosforo(); setTimeout(Som.asas, 1100); vibra(); }
  }
  acender.onclick = () => (B.classList.contains('aceso') ? $('#hoje').scrollIntoView() : acende(true));
  addEventListener('resize', mede); document.addEventListener('visibilitychange', liga);
  new IntersectionObserver((e) => { visivel = e[0].isIntersecting; liga(); }).observe($('#forno'));

  /* ---------- rolagem: pena que cai junto e aba atual ---------- */
  const pena = $('#pena'), partes = ['hoje', 'salgados', 'balcao', 'buffet', 'festa', 'historia', 'fim'].map((i) => $('#' + i));
  let pedido = 0;
  function rola() {
    pedido = 0; const y = scrollY, s = y / 620, w = innerWidth; B.classList.toggle('rolou', y > 90); if (y > 160) acende(false);
    const x = w / 2 + Math.sin(s * 1.9) * w * (w < 960 ? 0.42 : 0.46) - pena.offsetWidth / 2;
    pena.style.transform = `translate(${x.toFixed(1)}px,${(innerHeight * (0.34 + 0.1 * Math.sin(s * 3.1))).toFixed(1)}px) rotate(${(Math.cos(s * 1.9) * 46).toFixed(1)}deg) rotateY(${(Math.sin(s * 2.6) * 50).toFixed(1)}deg)`;
    let atual = ''; for (const p of partes) if (p.getBoundingClientRect().top < innerHeight * 0.45) atual = p.id;
    $$('.abas a').forEach((a) => a.classList.toggle('agora', a.hash === '#' + atual || (a.hash === '#salgados' && atual === 'balcao')));
  }
  addEventListener('scroll', () => { pedido ||= requestAnimationFrame(rola); }, { passive: true });

  /* ---------- hoje no forno ---------- */
  const PRATOS = [['prato-salgados', 'Salgados'], ['prato-tortas', 'Tortas doces'], ['prato-fria', 'Tortas salgadas'], ['prato-bolo', 'Bolo caseiro']];
  $('#dias').innerHTML = [1, 2, 3, 4, 5, 6, 0].map((d) => `<button data-d="${d}" class="${d === agora.dia ? 'hoje' : ''}" aria-label="${SEMANA[d].dia}${d === agora.dia ? ', hoje' : ''}">${SEMANA[d].curto}</button>`).join('');
  function mostraDia(d, mexe) {
    const s = SEMANA[d], p = s.item && acha(s.item), palco = $('#palco-dia');
    $$('#dias button').forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.d) === d));
    palco.innerHTML = foto('farinha', 'farinha') + (s.foto === 'buffet' ? `<div class="varios">${PRATOS.map((x) => foto(x[0])).join('')}</div>` : foto(s.foto, 'prato')) + '<div class="vapor"><i></i><i></i><i></i></div>';
    palco.classList.add('quente');
    if (mexe && !CALMO) palco.children[1].animate([{ transform: 'translateY(-46%) scale(.72)', opacity: 0, easing: CAI }, { transform: 'scale(1.03,.97)', opacity: 1, offset: 0.62, easing: SAI }, { transform: 'none' }], { duration: 620 });
    const oque = d === 1 ? 'pão quente' : s.nome === 'Buffet de Vó' ? s.nome : s.nome.toLowerCase();
    $('#ficha-dia').innerHTML = `<h3>${d === agora.dia ? 'Hoje tem ' + oque : `${s.dia}: ${s.nome}`}</h3><p>${s.texto}</p>${p ? `<p class="valor">${Logica.reais(p.preco)}${p.nota ? ' ' + p.nota : ''} ${EX}</p>` : ''}<button class="principal" id="acao-dia">${s.botao || 'Pôr na comanda'}</button>`;
    $('#acao-dia').onclick = () => { if (s.acao === 'baguete') abreBaguete(); else if (s.acao === 'buffet') $('#buffet').scrollIntoView(); else soma(p, 1, true); };
  }
  $('#dias').onclick = (e) => { const b = e.target.closest('button'); if (b) { mostraDia(Number(b.dataset.d), true); Som.batida(0.3, 0.14); vibra(); } };
  mostraDia(agora.dia);

  /* ---------- quantidades ---------- */
  const festa = PRODUTOS.filter((p) => p.grupo === 'festa');
  const cartao = (p) => `<li data-p="${p.id}">${foto(p.id)}<h3>${p.nome}</h3><p class="v">${Logica.reais(p.preco)} <small>${p.grupo === 'festa' ? 'o cento' : p.nota || ''}</small><br>${EX}</p><div class="passo"><button data-id="${p.id}" data-s="-1" aria-label="Menos ${p.nome}">−</button><output></output><button data-id="${p.id}" data-s="1" aria-label="Mais ${p.nome}">+</button></div></li>`;
  $('#lista-festa').innerHTML = festa.map(cartao).join('');
  $('#trilho').innerHTML = PRODUTOS.filter((p) => p.grupo === 'balcao').map(cartao).join('');
  function pinta() { for (const li of $$('[data-p]')) { const n = c.sacola[li.dataset.p] || 0; $('output', li).textContent = n; $('[data-s="-1"]', li).disabled = !n; } }
  function soma(p, s, avisa) {
    c.sacola = Logica.limpar({ ...c.sacola, [p.id]: (c.sacola[p.id] || 0) + s * Logica.passo(p) }, PRODUTOS);
    guarda(); pinta(); Som.pop(0, s > 0 ? 1 : 0.75); vibra(); if (p.grupo === 'festa') enche(s > 0 && p.id); if (avisa) fala(`${p.nome} na comanda`);
  }
  for (const l of ['#lista-festa', '#trilho']) $(l).onclick = (e) => { const b = e.target.closest('[data-s]'); if (b) soma(acha(b.dataset.id), Number(b.dataset.s)); };

  /* ---------- assadeira: mostra o que está na comanda ---------- */
  const bandeja = $('#na-assadeira');
  function enche(novo) {
    const quais = [], tem = festa.some((p) => c.sacola[p.id]), cols = 7;
    if (tem) for (const p of festa) for (let i = 0; i < (c.sacola[p.id] || 0) / 25 * 3; i++) quais.push(p.id);
    else for (let i = 0; i < 21; i++) quais.push(festa[(i + Math.floor(i / cols) * 2) % 6].id);
    const n = Math.min(quais.length, 28), usa = Array.from({ length: n }, (_, i) => quais[Math.floor(i * quais.length / n)]);
    bandeja.innerHTML = usa.map((id, i) => {
      const li = Math.floor(i / cols), nesta = Math.min(cols, n - li * cols), x = (i % cols + 0.5 + (cols - nesta) / 2) / cols * 100 + (sorte(i) - 0.5) * 5 + (li % 2 ? 3 : -3), y = (li + 0.85 + (4 - Math.ceil(n / cols)) / 2) / 4 * 100 + (sorte(i + 50) - 0.5) * 6;
      return foto(id, '', `style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;rotate:${((sorte(i + 90) - 0.5) * 40).toFixed(0)}deg"`);
    }).join('');
    if (novo) [...bandeja.children].filter((_, i) => usa[i] === novo).slice(-3).forEach((e, i) => cai(e, 190, i * 70));
  }

  /* ---------- timer: dá corda, frita e toca ---------- */
  $('#mostrador').innerHTML = Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, s = Math.sin(a), k = -Math.cos(a), f = (v) => v.toFixed(1); return `<line x1="${f(s * 92)}" y1="${f(k * 92)}" x2="${f(s * 84)}" y2="${f(k * 84)}"/>` + (i % 2 ? '' : `<text x="${f(s * 66)}" y="${f(k * 66)}">${i * 5}</text>`); }).join('') + '<g id="ponteiro"><path d="M-7 12L0-56L7 12z"/><circle r="13"/></g>';
  const ponteiro = $('#ponteiro'), timer = $('#timer'), parte = $('#salgados');
  let min = 20, fritando = false; const marca = () => ponteiro.setAttribute('transform', `rotate(${(min * 6).toFixed(1)})`);
  function frita() {
    if (fritando) return; fritando = true; parte.classList.remove('quente'); bandeja.classList.add('cru'); Som.chiado();
    const t0 = performance.now(), total = CALMO ? 60 : 2800; let ultimo = 20;
    (function anda(t) {
      const k = Math.min(1, Math.max(0, (t - t0) / total)); min = 20 * (1 - k); marca();
      if (Math.ceil(min) < ultimo) { ultimo = Math.ceil(min); Som.tique(); }
      if (k > 0.2) bandeja.classList.remove('cru');
      if (k < 1) return requestAnimationFrame(anda);
      Som.pronto(); vibra(); timer.classList.add('toca'); parte.classList.add('quente'); fala('Salgado pronto, saindo quentinho!');
      setTimeout(() => { timer.classList.remove('toca'); min = 20; marca(); fritando = false; }, 1500);
    })(t0);
  }
  timer.onclick = frita; marca(); enche(); pinta();

  /* ---------- buffet ---------- */
  $('#pratos').innerHTML = PRATOS.map(([f, n]) => `<button aria-expanded="false" aria-label="Levantar a tampa: ${n}">${foto(f)}${foto('tampa', 'tampa')}<span>${n}</span></button>`).join('');
  $('#pratos').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const a = b.classList.toggle('aberto'); b.setAttribute('aria-expanded', a); a ? Som.vidro() : Som.batida(0.1, 0.12); vibra(); };
  const gente = c.buffet ? { ...c.buffet } : { adultos: 2, criancas: 0 };
  for (const [k, n] of [['adultos', 'adultos'], ['criancas', 'crianças']]) $(`[data-quem=${k}]`).innerHTML = `<button type="button" data-s="-1" aria-label="Menos ${n}">−</button><output></output><button type="button" data-s="1" aria-label="Mais ${n}">+</button>`;
  function pintaGente() {
    for (const k in gente) { const p = $(`[data-quem=${k}]`); $('output', p).textContent = gente[k]; $('[data-s="-1"]', p).disabled = !gente[k]; }
    const b = Logica.buffet(gente, BUFFET);
    $('#gente-total').innerHTML = `<b>${Logica.reais(b.total)}</b>${b.reserva ? 'Mais de 4 pessoas: combina a reserva antes' : 'Até 4 pessoas, é só chegar'}<br><small class="ex">preço do Instagram, nov/2026</small>`;
    $('#gente .principal').disabled = !(b.adultos + b.criancas);
  }
  $('#gente').onclick = (e) => { const b = e.target.closest('[data-s]'); if (!b) return; const k = b.parentElement.dataset.quem, s = Number(b.dataset.s); gente[k] = Math.max(0, Math.min(40, gente[k] + s)); pintaGente(); Som.pop(0, s > 0 ? 1 : 0.75); };
  $('#gente').onsubmit = (e) => { e.preventDefault(); c.buffet = { ...gente }; guarda(); Som.sino(); fala('Buffet de Vó na comanda'); };
  pintaGente();

  /* ---------- festa: a caixa enche conforme os convidados ---------- */
  const caixa = $('#na-caixa'), faixa = $('#faixa'), MISTO = ['coxinha', 'bolinha-de-queijo', 'croquete', 'risoles', 'mini-pizza', 'enroladinho', 'folhado'];
  let convidados = c.festa || 20;
  $('#passo-festa').innerHTML = '<button aria-label="Menos convidados" data-s="-1">−</button><output id="n-festa"></output><button aria-label="Mais convidados" data-s="1">+</button>';
  function pintaFesta(novo) {
    const f = Logica.festa(convidados, FESTA); convidados = f.pessoas;
    $('#n-festa').textContent = `${f.pessoas} convidados`; faixa.value = f.pessoas; faixa.setAttribute('aria-valuetext', `${f.pessoas} convidados`); $('#massa').style.setProperty('--k', (f.pessoas - 10) / 90);
    $('#passo-festa [data-s="-1"]').disabled = f.pessoas <= FESTA.min; $('#passo-festa [data-s="1"]').disabled = f.pessoas >= FESTA.max;
    const n = Math.round(12 + (f.pessoas - 10) / 90 * 30), tem = caixa.children.length;
    while (caixa.children.length > n) caixa.lastChild.remove();
    for (let i = tem; i < n; i++) {
      const col = i % 6, lin = Math.floor(i / 6), id = MISTO[(col + lin * 3) % 7];
      const e = peca(foto(id, '', `style="left:${((col + 0.5) / 6 * 100).toFixed(1)}%;top:${((6 - lin + 0.35) / 7 * 100).toFixed(1)}%;width:${id === 'coxinha' ? 16 : 19}%;rotate:${((sorte(i) - 0.5) * 30).toFixed(0)}deg"`));
      caixa.append(e); if (novo) cai(e, 170, (i - tem) * 45);
    }
    $('#etiqueta').innerHTML = `<b>${Logica.reais(f.preco)}</b><ul><li>Torta de ${f.fatias} fatias</li><li>${f.fritos} salgados fritos</li><li>${f.assados} assados</li></ul><small class="ex">${f.ficticio ? 'preço fictício' : 'kit do Instagram, dez/2026, no Pix'}</small>`;
  }
  const mudaFesta = (n) => { const a = convidados; convidados = n; pintaFesta(true); if (convidados !== a) { Som.pop(0, convidados > a ? 1.1 : 0.8); vibra(); } };
  $('#passo-festa').onclick = (e) => { const b = e.target.closest('button'); if (b) mudaFesta(convidados + b.dataset.s * 10); };
  faixa.oninput = () => mudaFesta(Number(faixa.value));
  $('#por-festa').onclick = () => { c.festa = convidados; guarda(); Som.sino(); fala(`Festa para ${convidados} na comanda`); };
  pintaFesta();

  /* ---------- caderno ---------- */
  let pg = 0; const folha = $('#folha'), cad = $('.caderno');
  function pintaPagina() {
    const h = HISTORIA[pg]; $('#pagina').innerHTML = `${foto('rabisco-' + h[3])}<small>${h[0]}</small><h3>${h[1]}</h3><p>${h[2]}</p>`; $('#num').textContent = `${pg + 1} de ${HISTORIA.length}`;
    $('#volta').disabled = !pg; $('#vira').disabled = pg === HISTORIA.length - 1; for (const b of ['#volta', '#vira']) $(b).style.opacity = $(b).disabled ? 0.35 : 1;
  }
  function vira(s) {
    const n = pg + s; if (n < 0 || n >= HISTORIA.length) return; pg = n; Som.papel(); if (CALMO) return pintaPagina();
    const giro = [{ transform: 'rotateY(0)', opacity: 1 }, { transform: 'rotateY(-88deg)', opacity: 1 }];
    if (s > 0) { pintaPagina(); folha.animate(giro, { duration: 520, easing: 'ease-in' }); } else folha.animate(giro.reverse(), { duration: 420, easing: 'ease-out' }).onfinish = pintaPagina;
  }
  $('#vira').onclick = () => vira(1); $('#volta').onclick = () => vira(-1);
  let x0 = null; cad.addEventListener('pointerdown', (e) => { x0 = e.clientX; }); cad.addEventListener('pointerup', (e) => { const d = x0 === null ? 0 : e.clientX - x0; x0 = null; if (Math.abs(d) > 45) vira(d < 0 ? 1 : -1); });
  pintaPagina();

  /* ---------- baguete ---------- */
  const bag = { recheios: ['alface', 'tomate', 'queijo', 'presunto'], meio: false }, MOLHO = { maionese: '#fff3cf', ketchup: '#c8101b', mostarda: '#f0b000' };
  const ALTO = { alface: 17, tomate: 13, cebola: 11, queijo: 11, presunto: 17, salamito: 13, frango: 15, maionese: 8, ketchup: 8, mostarda: 8 };
  const onda = (cor) => `<svg viewBox="0 0 720 44" style="stroke:${cor}"><path d="M28 22${Array.from({ length: 12 }, (_, i) => `q27.5 ${i % 2 ? 26 : -26} 55 0`).join('')}"/></svg>`;
  $('#recheios').innerHTML = BAGUETE.recheios.map((r) => `<button data-r="${r.id}">${r.nome}</button>`).join('');
  function empilha(novo) {
    const k = bag.meio ? 0.55 : 1, pilha = $('#pilha'); let y = 4; pilha.innerHTML = '';
    const poe = (html, id) => { const e = peca(html); e.style.bottom = y + 'px'; e.dataset.c = id; pilha.append(e); };
    poe(foto('bag-base', '', ''), 'base'); y += 34 * k;
    for (const r of bag.recheios) { poe(MOLHO[r] ? onda(MOLHO[r]) : foto('bag-' + r, '', ''), r); y += ALTO[r] * k; }
    y += 3; poe(foto('bag-topo', '', ''), 'topo'); pilha.classList.toggle('metade', bag.meio); pilha.style.height = y + 74 * k + 'px';
    if (novo) for (const id of new Set([novo, 'topo'])) { const e = $(`[data-c="${id}"]`, pilha); if (e) cai(e, 90, id === 'topo' ? 130 : 0); }
    $$('#recheios button').forEach((b) => b.setAttribute('aria-pressed', bag.recheios.includes(b.dataset.r)));
    $$('.tamanho button').forEach((b) => b.setAttribute('aria-pressed', (b.dataset.meio === '1') === bag.meio));
    const b = $('#por-baguete'); b.disabled = !bag.recheios.length; b.textContent = bag.recheios.length ? `Pôr na comanda, ${Logica.reais(bag.meio ? BAGUETE.meio : BAGUETE.preco)}` : 'Escolhe um recheio';
  }
  $('#recheios').onclick = (e) => { const r = e.target.dataset.r; if (!r) return; const tem = bag.recheios.includes(r); bag.recheios = tem ? bag.recheios.filter((x) => x !== r) : [...bag.recheios, r]; empilha(tem ? 'topo' : r); tem ? Som.pop(0, 0.7) : Som.crec(); vibra(); };
  $('.tamanho').onclick = (e) => { if (e.target.dataset.meio) { bag.meio = e.target.dataset.meio === '1'; empilha(); Som.batida(); } };
  const dBag = $('#baguete'), dCom = $('#comanda');
  function abreBaguete() { empilha(); dBag.showModal(); }
  $('#por-baguete').onclick = () => { dBag.close(); if (c.baguetes.length >= 10) return fala('Já tem 10 baguetes na comanda'); c.baguetes.push({ recheios: [...bag.recheios], meio: bag.meio }); guarda(); Som.sino(); fala('Baguete na comanda'); };

  /* ---------- comanda ---------- */
  function pintaComanda() {
    const l = linhas();
    $('#linhas').innerHTML = l.length ? l.map((i) => `<li><span>${i.qtd > 1 ? i.qtd + ' ' : ''}${i.nome}</span><span class="v">${Logica.reais(i.valor)}${i.ficticio ? EX : ''}</span><button data-k="${i.chave}" aria-label="Tirar ${i.nome}">${X}</button></li>`).join('') : '<li class="vazia">Ainda não tem nada aqui. Escolhe um salgado ou monta a tua festa.</li>';
    $('#total').textContent = Logica.reais(Logica.total(l)); $('#zap').hidden = $('#com-nota').hidden = $('#comanda .total').hidden = !l.length; if (l.length) $('#zap').href = Logica.link(l);
  }
  const abreComanda = () => { if (dCom.open) return; pintaComanda(); dCom.showModal(); };
  $('#ver-comanda').onclick = () => { Som.papel(); abreComanda(); };
  $('#linhas').onclick = (e) => {
    const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return; const [t, v] = k.split(':');
    if (t === 'p') delete c.sacola[v]; else if (t === 'b') c.baguetes.splice(Number(v), 1); else if (t === 'festa') c.festa = 0; else c.buffet = null;
    guarda(); pinta(); if (t === 'p') enche(); pintaComanda(); Som.pop(0, 0.7); ($('#linhas button') || $('#comanda .fechar')).focus();
  };
  $('#campainha').onclick = (e) => { const b = e.currentTarget; b.classList.remove('toca'); void b.offsetWidth; b.classList.add('toca'); Som.campainha(); vibra(); setTimeout(abreComanda, CALMO ? 0 : 520); };
  for (const d of [dBag, dCom]) { $('.fechar', d).onclick = () => d.close(); d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); }

  const som = $('#som'), pintaSom = () => { som.setAttribute('aria-pressed', Som.ligado); som.setAttribute('aria-label', Som.ligado ? 'Som ligado' : 'Som desligado'); };
  som.onclick = () => { if (Som.troca()) Som.pop(); pintaSom(); }; pintaSom();
  $('#ave').style.setProperty('--ave-r', MEDIDAS.fenix[0] / MEDIDAS.fenix[1]); guarda(); mede(); rola();
})();
