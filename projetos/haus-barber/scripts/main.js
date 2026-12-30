(() => {
  const { FAIXAS, faixaEm, indice, maisPerto, mensagem, situacao, proximosDias, ANGULO, RAIO, faixaNoPonto, criarNitidez } = globalThis.Poste;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rua = $('[data-rua]'), canvas = $('[data-vidro]'), cromo = $('[data-cromo]'), cima = $('[data-cima]'), baixo = $('[data-baixo]'), globo = $('[data-globo]');
  const abrirBt = $('[data-abrir]'), luzBt = $('[data-luz]'), gira = $('[data-gira]');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const SEN = Math.sin(ANGULO), COS = Math.cos(ANGULO);
  const e = { pos: 0, luz: 0, zoom: 1, texto: 1, tempo: 0, nitidez: 1 };
  const nitidez = criarNitidez(); let soma = 0, vistos = 0;
  let m = null, pintar = null, vel = 0, alvo = null, solto = true, passeio = !calmo.matches, aceso = true, painel = null, quadro = 0, antes = 0, ocupado = false;

  /* ---------- medidas ---------- */
  function medir() {
    const W = rua.clientWidth, H = rua.clientHeight, comando = $('.comando').offsetHeight, topo = $('.topo').offsetHeight;
    const r = Math.min(W * .408, H * .27, 290), w = r / RAIO, larg = r * 2 * 1.2;
    const pc = cima.naturalWidth ? cima.naturalHeight / cima.naturalWidth : .25, pb = baixo.naturalWidth ? baixo.naturalHeight / baixo.naturalWidth : .25;
    const hc = larg * pc, hb = larg * pb, baixa = H < 520 && W > H;
    const g = Math.min(W * .27, H * .125, 150), yg = Math.max(6, topo * .12); // globo aceso em cima, como nos postes da fachada
    const yt = baixa ? 0 : yg + g * .9 + hc, yb = baixa ? H : H - comando - hb * .98;
    m = { W, H, w, cx: W / 2, cy: (yt + yb) / 2, topo: yt, base: yb };
    cima.style.cssText = `width:${larg}px;left:${W / 2 - larg / 2}px;top:${yt - hc + 3}px`;
    baixo.style.cssText = `width:${larg}px;left:${W / 2 - larg / 2}px;top:${yb - 3}px`;
    globo.style.cssText = `width:${g}px;height:${g}px;left:${W / 2 - g / 2}px;top:${yg}px`;
    m.globo = baixa ? null : { x: W / 2, y: yg + g / 2, r: g / 2 };
    cromo.hidden = baixa;
    cromo.style.transformOrigin = `${m.cx}px ${m.cy}px`;
    acordar();
  }

  /* ---------- quadro a quadro ---------- */
  function desenhar() {
    pintar?.(m, e);
    cromo.style.transform = e.zoom > 1 ? `scale(${e.zoom})` : '';
    cima.style.filter = baixo.style.filter = `brightness(${(.35 + .65 * e.luz).toFixed(3)})`;
    rua.style.setProperty('--luz', e.luz.toFixed(3));
    const f = faixaEm(e.pos);
    if (abrirBt.dataset.faixa !== f.id) { abrirBt.dataset.faixa = f.id; abrirBt.dataset.cor = f.cor; $('[data-nome]').textContent = f.nome; }
  }
  function passo(t) {
    quadro = 0;
    // Aparelho lento: baixa a resolução do vidro em degraus, se isso ajudar.
    const cru = t - antes; if (cru > 4 && cru < 250) { soma += cru; if (++vistos === 45) { e.nitidez = nitidez(soma / 45); soma = vistos = 0; } }
    const dt = Math.min(.05, (t - antes) / 1000 || .016); antes = t;
    if (!calmo.matches) e.tempo += dt;
    if (alvo !== null) {
      const d = alvo - e.pos;
      if (calmo.matches || Math.abs(d) < .0015) { e.pos = alvo; alvo = null; } else e.pos += d * (1 - Math.exp(-dt * 7.5));
    } else if (solto && Math.abs(vel) > .02) {
      e.pos += vel * dt; vel *= Math.exp(-dt * 2.6);
      if (Math.abs(vel) < .55) { alvo = Math.round(e.pos + vel * .22); vel = 0; }
    } else if (passeio && aceso && solto && !painel) e.pos += dt * .42 * e.luz;
    desenhar();
    // Com um painel aberto ou a aba escondida o poste descansa.
    if (!document.hidden && !painel && (!calmo.matches || alvo !== null || !solto)) acordar();
  }
  const acordar = () => { if (!quadro && m) quadro = requestAnimationFrame(passo); };
  document.addEventListener('visibilitychange', acordar);
  function animar(ms, f) {
    if (calmo.matches) { f(1); acordar(); return Promise.resolve(); }
    return new Promise((fim) => { const t0 = performance.now(); const g = (t) => { const k = Math.min(1, Math.max(0, (t - t0) / ms)); f(k); acordar(); k < 1 ? requestAnimationFrame(g) : fim(); }; requestAnimationFrame(g); });
  }
  const parar = () => { passeio = false; gira.classList.add('some'); };
  function girarPara(k) { parar(); vel = 0; alvo = k; acordar(); }

  /* ---------- luz ---------- */
  let faisca = 0;
  function luz(ligar, ms = 700) {
    aceso = ligar; const eu = ++faisca, de = e.luz;
    luzBt.setAttribute('aria-pressed', ligar); $('[data-luz-nome]').textContent = ligar ? 'Aceso' : 'Apagado';
    return animar(ms, (k) => {
      if (eu !== faisca) return;
      if (!ligar) { e.luz = de * (1 - k); return; }
      // Lâmpada velha: duas piscadas curtas e firma.
      e.luz = k >= 1 ? 1 : k < .12 ? .5 : k < .24 ? .04 : k < .36 ? .75 : k < .5 ? .18 : Math.max(de, .4 + .6 * (k - .5) / .5);
    });
  }
  luzBt.addEventListener('click', () => luz(!aceso, aceso ? 260 : 700));

  /* ---------- dedo ---------- */
  let dedo = null;
  rua.addEventListener('pointerdown', (ev) => {
    if (ev.button || !ev.isPrimary || ocupado || ev.target.closest('button')) return;
    dedo = { x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, t: ev.timeStamp, girava: Math.abs(vel) > .5 };
    solto = false; vel = 0; alvo = null; rua.setPointerCapture(ev.pointerId); rua.classList.add('pegando'); acordar();
  });
  rua.addEventListener('pointermove', (ev) => {
    if (!dedo) return;
    // A superfície acompanha o dedo para cima e para baixo. Para os lados anda um pouco mais rápido.
    const d = ((dedo.y - ev.clientY) * COS - (ev.clientX - dedo.x) * SEN * 1.7) / m.w, dt = Math.max(1, ev.timeStamp - dedo.t) / 1000;
    if (Math.hypot(ev.clientX - dedo.x0, ev.clientY - dedo.y0) > 6) parar();
    e.pos += d; vel = vel * .55 + (d / dt) * .45;
    dedo.x = ev.clientX; dedo.y = ev.clientY; dedo.t = ev.timeStamp;
  });
  function largar(ev) {
    if (!dedo) return;
    const toque = ev.type === 'pointerup' && Math.hypot(ev.clientX - dedo.x0, ev.clientY - dedo.y0) < 7;
    if (ev.timeStamp - dedo.t > 90) vel = 0;
    vel = Math.max(-9, Math.min(9, vel)); solto = true; rua.classList.remove('pegando');
    const r = rua.getBoundingClientRect(), y = ev.clientY - r.top, girava = dedo.girava; dedo = null;
    if (toque) {
      vel = 0;
      if (m.globo && Math.hypot(ev.clientX - r.left - m.globo.x, y - m.globo.y) < m.globo.r) { parar(); luzBt.click(); return acordar(); }
      const k = y > m.topo && y < m.base ? faixaNoPonto((ev.clientX - r.left - m.cx) / m.w, (m.cy - y) / m.w, e.pos) : null;
      if (k !== null && !girava) { alvo = k; return abrir(FAIXAS[indice(k)].id, { k }); }
    }
    if (!passeio && Math.abs(vel) < .55) { alvo = Math.round(e.pos); vel = 0; }
    acordar();
  }
  rua.addEventListener('pointerup', largar); rua.addEventListener('pointercancel', largar);
  let roda = 0;
  rua.addEventListener('wheel', (ev) => {
    if (ev.ctrlKey) return; // zoom do navegador
    parar(); vel = 0; e.pos += Math.max(-60, Math.min(60, ev.deltaY)) / m.w * .9; alvo = null;
    clearTimeout(roda); roda = setTimeout(() => girarPara(Math.round(e.pos)), 140); acordar();
  }, { passive: true });
  for (const b of $$('[data-passo]')) b.addEventListener('click', () => girarPara(Math.round(alvo ?? e.pos) + Number(b.dataset.passo)));
  addEventListener('keydown', (ev) => {
    if (painel || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[ev.key];
    if (d) { ev.preventDefault(); girarPara(Math.round(alvo ?? e.pos) + d); }
  });

  /* ---------- mergulho na faixa ---------- */
  const FUNDO = 16;
  async function abrir(id, { k, historico = true } = {}) {
    if (ocupado || painel?.id === id) return;
    const p = document.getElementById(id); if (!p) return;
    parar(); ocupado = true; rua.classList.add('dentro'); vel = 0; alvo = k ?? maisPerto(e.pos, id);
    if (!aceso) luz(true, 300);
    const de = e.pos, ate = alvo; alvo = null;
    await animar(620, (t) => {
      const g = 1 - (1 - Math.min(1, t / .55)) ** 3, z = Math.max(0, (t - .22) / .78);
      e.pos = de + (ate - de) * g; e.zoom = FUNDO ** (z * z * (3 - 2 * z)); e.texto = 1 - Math.min(1, Math.max(0, (z - .3) / .4));
    });
    painel = p; mostrar(p); ocupado = false;
    if (historico) history.pushState({ faixa: id }, '', `#${id}`);
  }
  function mostrar(p) {
    resumo(); p.showModal(); p.scrollTop = 0;
    if (p.id === 'ceva') vapor();
  }
  function trocar(id, historico = true) {
    const velho = painel, novo = document.getElementById(id);
    if (!velho || !novo || velho === novo) return;
    painel = novo; e.pos = maisPerto(e.pos, id);
    novo.classList.add('enrola'); mostrar(novo);
    const fim = () => { novo.classList.remove('enrola'); if (velho !== painel) velho.close(); };
    if (calmo.matches) fim(); else setTimeout(fim, 520);
    if (historico) history.replaceState(history.state, '', `#${id}`);
  }
  async function fechar() {
    if (!painel || ocupado) return;
    const id = painel.id; ocupado = true;
    for (const d of $$('dialog[open]')) d.close();
    painel = null; e.pos = maisPerto(e.pos, id); rua.classList.remove('dentro');
    await animar(460, (t) => { const s = (1 - t) ** 3; e.zoom = FUNDO ** s; e.texto = 1 - Math.min(1, s * 3); });
    ocupado = false; desenhar(); abrirBt.focus({ preventScroll: true }); acordar();
  }
  // Voltar do celular, Esc e o botão passam todos por aqui.
  const pedirVolta = () => { if (history.state?.faixa) history.back(); else { history.replaceState(null, '', location.pathname + location.search); fechar(); } };
  addEventListener('popstate', () => {
    const id = location.hash.slice(1);
    if (!FAIXAS.some((f) => f.id === id)) fechar(); else if (painel) trocar(id, false); else abrir(id, { historico: false });
  });
  for (const d of $$('dialog')) d.addEventListener('cancel', (ev) => { ev.preventDefault(); pedirVolta(); });
  for (const b of $$('[data-fechar]')) b.addEventListener('click', pedirVolta);
  for (const b of $$('[data-ir]')) b.addEventListener('click', () => trocar(b.dataset.ir));
  abrirBt.addEventListener('click', () => abrir(faixaEm(alvo ?? e.pos).id));

  /* ---------- pedido ---------- */
  const marcado = (n) => $$(`[name=${n}]:checked`), valor = (n) => marcado(n)[0]?.value;
  const dias = proximosDias(new Date());
  $('[data-dias]').append(...dias.map((d) => {
    const l = document.createElement('label'), i = document.createElement('input'), t = document.createElement('span');
    l.className = 'opcao'; i.type = 'radio'; i.name = 'dia'; i.value = d.valor; t.textContent = d.rotulo; l.append(i, t); return l;
  }));
  const casa = situacao(new Date()), estado = $('[data-situacao]'); estado.textContent = casa.texto; estado.classList.toggle('aberto', casa.aberto);
  const ESCOLHAS = ['corte', 'barba', 'tattoo', 'ceva'];
  const pedido = () => ({ itens: ['corte', 'barba'].map(valor).filter(Boolean), com: valor('com'), tattoo: valor('tattoo'), ceva: Boolean(valor('ceva')), dia: valor('dia'), turno: valor('turno') });
  function resumo() {
    // Turno que já passou não pode ser pedido para hoje.
    const d = dias.find((x) => x.valor === valor('dia'));
    for (const [v, passou] of [['de manhã', d?.semManha], ['à tarde', d?.semTarde]]) { const i = $(`[name=turno][value="${v}"]`); i.disabled = Boolean(passou); if (passou) i.checked = false; }
    const escolhas = ESCOLHAS.flatMap(marcado);
    $('[data-itens]').replaceChildren(...escolhas.map((i) => {
      const li = document.createElement('li'), b = document.createElement('button');
      li.append(`${FAIXAS.find((f) => f.id === i.name).nome}: ${i.nextElementSibling.textContent.toLowerCase()}`, b);
      b.type = 'button'; b.textContent = 'Tirar'; b.setAttribute('aria-label', `Tirar ${i.value}`);
      b.addEventListener('click', () => { i.checked = false; i.dataset.era = ''; resumo(); $('#t-marcar').focus(); });
      return li;
    }));
    $('[data-vazio]').hidden = escolhas.length > 0;
    $('[data-mensagem]').textContent = mensagem(pedido());
    $('[data-retorno]').textContent = '';
  }
  document.addEventListener('change', resumo);
  // Tocar de novo numa escolha única desmarca.
  for (const r of $$('input[type=radio]')) r.addEventListener('click', () => {
    const era = r.dataset.era === '1';
    for (const o of $$(`[name=${r.name}]`)) o.dataset.era = '';
    if (era) { r.checked = false; resumo(); } else r.dataset.era = '1';
  });
  $('[data-copiar]').addEventListener('click', async () => {
    const retorno = $('[data-retorno]');
    try { await navigator.clipboard.writeText(mensagem(pedido())); retorno.textContent = 'Mensagem copiada.'; }
    catch { getSelection().selectAllChildren($('[data-mensagem]')); retorno.textContent = 'Não deu para copiar sozinho. A mensagem está selecionada, copia por ela.'; }
  });

  /* ---------- vidro suado da ceva ---------- */
  async function vapor() {
    const c = $('[data-vapor]'), img = c.previousElementSibling, x = c.getContext('2d');
    await img.decode().catch(() => {}); if (!img.naturalWidth) return;
    const L = c.width = c.clientWidth, A = c.height = c.clientHeight; c.nextElementSibling.classList.remove('some');
    // O gelo só existe em cima da caneca: mesma posição do object-fit (contain, 60% 50%).
    const k = Math.min(L / img.naturalWidth, A / img.naturalHeight), l = img.naturalWidth * k, a = img.naturalHeight * k, ox = (L - l) * .6, oy = (A - a) / 2;
    x.fillStyle = 'rgba(222,234,242,.62)'; x.fillRect(0, 0, L, A);
    for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(255,255,255,${.12 + Math.random() * .3})`; x.beginPath(); x.arc(ox + Math.random() * l, oy + Math.random() * a, .6 + Math.random() * 2.2, 0, 7); x.fill(); }
    x.globalCompositeOperation = 'destination-in'; x.drawImage(img, ox, oy, l, a);
    x.globalCompositeOperation = 'destination-out';
  }
  // Limpar de lado não é rolagem. Sem isto o Chrome engole o toque dado logo depois. Para cima e para baixo a página rola normal.
  let gelo = null;
  $('[data-vapor]').addEventListener('touchstart', (ev) => { gelo = { x: ev.touches[0].clientX, y: ev.touches[0].clientY }; }, { passive: true });
  $('[data-vapor]').addEventListener('touchmove', (ev) => {
    const t = ev.touches[0]; if (gelo && ev.cancelable && Math.abs(t.clientX - gelo.x) > Math.abs(t.clientY - gelo.y)) ev.preventDefault();
  }, { passive: false });
  $('[data-vapor]').addEventListener('pointermove', (ev) => {
    const c = ev.currentTarget, r = c.getBoundingClientRect(), x = c.getContext('2d'), px = ev.clientX - r.left, py = ev.clientY - r.top, g = x.createRadialGradient(px, py, 0, px, py, 34);
    g.addColorStop(0, 'rgba(0,0,0,.8)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(px, py, 34, 0, 7); x.fill();
    c.nextElementSibling.classList.add('some');
  });

  /* ---------- começo ---------- */
  async function comecar() {
    await Promise.all([document.fonts.load('900 100px Poste', 'MARCAR'), document.fonts.load('700 18px Archivo'), ...[cima, baixo].map((i) => i.decode().catch(() => {}))]);
    try { pintar = globalThis.criarVidro(canvas); } catch (erro) { console.warn(erro); }
    if (!pintar) document.documentElement.classList.add('sem-vidro');
    addEventListener('resize', medir); medir(); resumo();
    document.documentElement.classList.add('pronto');
    const id = location.hash.slice(1);
    if (FAIXAS.some((f) => f.id === id)) { e.luz = 1; await abrir(id, { historico: false }); return; }
    if (calmo.matches) { e.luz = 1; desenhar(); return; }
    e.pos = -.9; await new Promise((r) => setTimeout(r, 450));
    if (aceso) await luz(true, 1100);
  }
  comecar();
})();
