// Sacola de pedidos: junta lanches e acompanhamentos e manda tudo pronto para o WhatsApp.
(() => {
  const $ = (s) => document.querySelector(s);
  const todos = (s) => [...document.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PRODUTOS = {};
  SIGNOS.forEach((s) => { PRODUTOS[s.id] = { id: s.id, nome: s.burger, preco: s.preco, foto: CAMADAS[s.id].foto }; });
  ACOMPANHAMENTOS.forEach((a) => { PRODUTOS[a.id] = { ...a, foto: `assets/images/acompanhamentos/${a.id}.webp` }; });

  // linhas: [{ id, op, qtd }]. op são as escolhas do lanche; acompanhamento não tem
  let linhas = [];
  const signoDe = (id) => SIGNOS.find((s) => s.id === id);
  const completo = (l) => {
    const s = signoDe(l.id); if (!s) return { ...PRODUTOS[l.id], qtd: l.qtd };
    return { ...PRODUTOS[l.id], qtd: l.qtd, preco: Logica.unitario(s, l.op, MONTAGEM), escolhas: Logica.escolhas(s, l.op, MONTAGEM) };
  };
  try { // guarda a sacola se a pessoa fechar a página
    JSON.parse(localStorage.getItem('astro-sacola-2') || '[]').forEach((l) => {
      if (!PRODUTOS[l.id] || !Number.isInteger(l.qtd) || l.qtd < 1 || l.qtd > 99) return;
      try { completo(l); linhas.push(l); } catch { /* opção que saiu do cardápio */ }
    });
  } catch { /* sem armazenamento, a sacola vale só nesta visita */ }

  const itens = () => linhas.map(completo);
  const botao = $('#ver-sacola'); const gaveta = $('#sacola'); const lista = $('#sacola-itens');

  function desenhar() {
    const l = itens(); const n = l.reduce((s, i) => s + i.qtd, 0); const total = Logica.total(l);
    $('#sacola-n').textContent = n; botao.classList.toggle('cheia', n > 0);
    $('#sacola-valor').textContent = n ? Logica.preco(total) : 'Sacola';
    botao.setAttribute('aria-label', n ? `Ver sacola: ${n} ${n === 1 ? 'item' : 'itens'}, ${Logica.preco(total)}` : 'Ver sacola, vazia');
    gaveta.classList.toggle('vazia', !n);
    const curto = (t) => t.split(',')[0].toLowerCase(); const frase = (t) => t[0].toUpperCase() + t.slice(1);
    const resumo = (i) => frase(i.escolhas.filter((x) => x.nome).map((x) => (x.rotulo === 'Troca' ? `troca por ${curto(x.nome)}` : `${x.qtd > 1 ? `${x.qtd}x ` : ''}${curto(x.nome)}`)).join(', '));
    lista.innerHTML = l.map((i, k) => `<li data-k="${k}"><img src="${i.foto}" alt="" width="72" height="72"><div><p class="item-nome">${i.nome}</p>${i.escolhas ? `<p class="feito-de">${resumo(i)}</p>` : ''}<p class="item-preco">${Logica.preco(Logica.total([i]))}</p>${i.escolhas ? `<button class="mexer" type="button" data-mexer aria-label="Mudar ${i.nome}">Mudar</button>` : ''}</div><div class="passos"><button type="button" data-menos aria-label="Tirar 1 ${i.nome}">${sinal('M5 12h14')}</button><span>${i.qtd}</span><button type="button" data-somar aria-label="Mais 1 ${i.nome}">${sinal('M5 12h14M12 5v14')}</button></div></li>`).join('');
    $('#sacola-total').textContent = Logica.preco(total);
    Etapas.mudou(l, total);
    try { localStorage.setItem('astro-sacola-2', JSON.stringify(linhas)); } catch { /* idem */ }
  }
  const sinal = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  function juntar(id, op, qtd = 1) {
    const igual = linhas.find((l) => l.id === id && Logica.mesmaEscolha(l.op, op));
    if (igual) igual.qtd = Math.min(igual.qtd + qtd, 99); else linhas.push({ id, op, qtd });
    desenhar();
  }
  function mudar(k, d) {
    const l = linhas[k]; l.qtd = Math.min(l.qtd + d, 99); if (l.qtd < 1) linhas.splice(k, 1);
    desenhar();
  }
  async function mexer(k) {
    const l = linhas[k]; const op = await Montar.abrir(l.id, l.op); if (!op) return;
    linhas.splice(k, 1); const igual = linhas.find((x) => x.id === l.id && Logica.mesmaEscolha(x.op, op));
    if (igual) igual.qtd = Math.min(igual.qtd + l.qtd, 99); else linhas.splice(k, 0, { ...l, op });
    desenhar();
  }

  /* ---------- o pedido vira cometa ---------- */
  const tela = document.createElement('canvas'); tela.className = 'cometa'; tela.setAttribute('aria-hidden', 'true'); document.body.append(tela);
  const c = tela.getContext('2d'); let voos = []; let brasas = []; let rodando = false; let antes = 0;
  const ale = (a, b) => a + Math.random() * (b - a);
  const suave = (k) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);
  const ponto = (v, k) => { const u = 1 - k; return [u * u * v.a[0] + 2 * u * k * v.m[0] + k * k * v.b[0], u * u * v.a[1] + 2 * u * k * v.m[1] + k * k * v.b[1]]; };
  function chegar(v) {
    v.img.remove(); juntar(v.id, v.op);
    botao.animate([{ transform: 'none' }, { transform: 'translate(5px,-7px) scale(1.24,.84)' }, { transform: 'scale(.92,1.1)' }, { transform: 'none' }], { duration: 460, easing: 'ease-out' });
    $('#sacola-n').animate([{ transform: 'scale(2)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.34,1.5,.5,1)' });
    for (let i = 0; i < 34; i++) { const g = ale(0, 6.28); const f = ale(0.08, 0.46); brasas.push({ x: v.b[0], y: v.b[1], vx: Math.cos(g) * f, vy: Math.sin(g) * f, vida: 1, gasta: ale(0.0014, 0.003), r: ale(1, 2.8) }); }
    if (navigator.vibrate) navigator.vibrate(18);
  }
  function quadro(t) {
    const dt = Math.min(t - antes, 48); antes = t;
    c.clearRect(0, 0, innerWidth, innerHeight); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (const v of voos) {
      const p = Math.min(Math.max((t - v.t0) / v.ms, 0), 1); const k = suave(p); const [x, y] = ponto(v, k);
      const e = 1 - 0.86 * Math.min(k * 1.25, 1); const raio = v.larg * e / 2;
      v.img.style.transform = `translate(${x - v.larg / 2}px,${y - v.alt / 2}px) rotate(${v.lado * k * 300}deg) scale(${e})`;
      v.img.style.filter = `brightness(${1 + k * 0.7}) drop-shadow(0 0 ${8 + k * 22}px #ffb520)`;
      // cauda: segue a mesma curva e afina para trás
      const passos = 22; const cauda = Math.min(k, 0.4); const cima = []; const baixo = [];
      for (let i = 0; i <= passos; i++) {
        const q = i / passos; const [x1, y1] = ponto(v, k - cauda * q); const [x2, y2] = ponto(v, k - cauda * q - 0.01);
        const n = Math.hypot(x1 - x2, y1 - y2) || 1; const l = raio * 0.8 * (1 - q) ** 0.8; const nx = (y1 - y2) / n * l; const ny = -(x1 - x2) / n * l;
        cima.push([x1 + nx, y1 + ny]); baixo.unshift([x1 - nx, y1 - ny]);
      }
      const [fx, fy] = ponto(v, k - cauda); const luz = Math.min(p * 4, 1);
      const g = c.createLinearGradient(x, y, fx, fy); g.addColorStop(0, `rgba(255,214,120,${0.85 * luz})`); g.addColorStop(0.35, `rgba(255,140,40,${0.5 * luz})`); g.addColorStop(1, 'rgba(200,40,10,0)');
      c.fillStyle = g; c.beginPath(); [...cima, ...baixo].forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))); c.fill();
      const h = c.createRadialGradient(x, y, 0, x, y, raio * 2 + 12); h.addColorStop(0, `rgba(255,214,110,${0.6 * k})`); h.addColorStop(1, 'rgba(255,120,20,0)'); c.fillStyle = h; c.beginPath(); c.arc(x, y, raio * 2 + 12, 0, 6.3); c.fill();
      for (let i = 0; i < 2; i++) brasas.push({ x: x + ale(-raio, raio) * 0.6, y: y + ale(-raio, raio) * 0.6, vx: ale(-0.05, 0.05), vy: ale(-0.02, 0.09), vida: 1, gasta: ale(0.0014, 0.0028), r: ale(0.8, 2.4) });
      if (p === 1) { v.fim = true; chegar(v); }
    }
    voos = voos.filter((v) => !v.fim); brasas = brasas.filter((b) => b.vida > 0);
    for (const b of brasas) { b.vida -= b.gasta * dt; b.vy += 0.0004 * dt; b.x += b.vx * dt; b.y += b.vy * dt; c.fillStyle = `rgba(255,${150 + 80 * b.vida | 0},60,${Math.max(b.vida, 0)})`; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 6.3); c.fill(); }
    if (voos.length || brasas.length) requestAnimationFrame(quadro); else { rodando = false; tela.width = tela.height = 0; }
  }
  function adicionar(id, origem, op = null) {
    $('#sacola-aviso').textContent = `${PRODUTOS[id].nome} na sacola.`;
    if (calmo || gaveta.open || !origem) { juntar(id, op); return; }
    const r = origem.getBoundingClientRect(); const s = botao.querySelector('.sacola-icone').getBoundingClientRect();
    const img = new Image(); img.src = PRODUTOS[id].foto; img.alt = ''; img.className = 'voando'; img.style.width = r.width + 'px'; img.style.height = r.height + 'px'; document.body.append(img);
    const a = [r.left + r.width / 2, r.top + r.height / 2]; const b = [s.left + s.width / 2, s.top + s.height / 2];
    const lado = a[0] < b[0] - 40 ? 1 : -1; const longe = Math.hypot(a[0] - b[0], a[1] - b[1]);
    // sai para o lado oposto e para baixo, e só então sobe: a curva de um cometa
    const m = [a[0] - lado * Math.min(longe * 0.35, innerWidth * 0.3), Math.min(a[1], innerHeight) - longe * 0.25];
    if (!rodando) { const d = Math.min(devicePixelRatio || 1, 1.5); tela.width = innerWidth * d; tela.height = innerHeight * d; c.setTransform(d, 0, 0, d, 0, 0); }
    voos.push({ id, op, img, a, b, m, lado, larg: r.width, alt: r.height, t0: performance.now(), ms: 720 + Math.min(longe * 0.35, 420) });
    if (!rodando) { rodando = true; antes = performance.now(); requestAnimationFrame(quadro); }
  }

  document.addEventListener('click', async (e) => {
    const mais = e.target.closest('[data-mais]'); if (!mais) return;
    const id = mais.dataset.mais; const op = signoDe(id) ? await Montar.abrir(id) : null;
    if (signoDe(id) && !op) return; // desistiu de montar
    adicionar(id, mais.closest('.item')?.querySelector('img'), op);
  });
  lista.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const k = Number(b.closest('li').dataset.k);
    if ('mexer' in b.dataset) { mexer(k); return; }
    const menos = 'menos' in b.dataset; const antes_ = linhas.length; mudar(k, menos ? -1 : 1);
    const volta = linhas.length === antes_ && lista.querySelector(`[data-k="${k}"] [data-${menos ? 'menos' : 'somar'}]`); (volta || gaveta.querySelector('.x')).focus();
  });
  const abrir = () => { Etapas.ir(1); gaveta.showModal(); };
  botao.addEventListener('click', abrir);
  // com a sacola cheia, o WhatsApp só abre depois de escolher pagamento e entrega
  todos('[data-zap]').forEach((a) => a.addEventListener('click', (e) => { if (itens().length) { e.preventDefault(); abrir(); } }));
  gaveta.addEventListener('click', (e) => { if (e.target === gaveta || e.target.closest('.x') || e.target.closest('[data-fechar]')) gaveta.close(); });
  // o botão do WhatsApp só aparece depois da primeira tela, para não cobrir a roda
  new IntersectionObserver(([e]) => $('#zap-fixo').classList.toggle('visivel', !e.isIntersecting), { threshold: 0.35 }).observe($('#palco'));
  desenhar();
  window.Sacola = { adicionar };
})();
