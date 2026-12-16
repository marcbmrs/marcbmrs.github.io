(() => {
  const $ = (s) => document.querySelector(s);
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const corpo = document.body, vidro = $('#vidro'), ficha = $('#ficha'), portas = $('#portas');
  let atual = null, marcados = [];
  try { marcados = Logica.limpar(JSON.parse(localStorage.getItem('tatiane-cuidados') || '[]'), CUIDADOS); } catch { /* sem armazenamento, vale só nesta visita */ }
  const achar = (id) => CUIDADOS.find((c) => c.id === id);
  const mais = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="v" d="M12 5v14"/><path d="M5 12h14"/><path class="ok" d="M5 12.500l4.500 4.500L19 7.500"/></svg>';

  /* ---------- conteúdo ---------- */
  $('#pontos').innerHTML = CUIDADOS.map((c) => `<button class="ponto" data-id="${c.id}" aria-label="${c.parte}: ${c.nome}"><i></i><span>${c.parte}</span></button>`).join('');
  $('#menu').innerHTML = CUIDADOS.map((c) => `<li><button class="linha" data-ver="${c.id}"><span class="mini" aria-hidden="true"><i style="transform:${Logica.lente(c.lente)}"></i></span><span class="parte">${c.parte}</span><span class="cuidado">${c.nome}</span><span class="valor">${Logica.preco(c)}</span></button><button class="marcar" data-marcar="${c.id}">${mais}</button></li>`).join('');
  $('#lista-duvidas').innerHTML = DUVIDAS.map(([p, r]) => `<details name="duvida"><summary>${p}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary><p>${r}</p></details>`).join('');
  $('#endereco').innerHTML = `${CLINICA.local}<br>${CLINICA.endereco}<br>${CLINICA.bairro}`;
  $('#mapa').href = CLINICA.mapa; $('#insta').href = CLINICA.instagram;
  $('#assinatura').textContent = `${CLINICA.nome}, ${CLINICA.profissao.toLowerCase()}. Coren-RS: ${CLINICA.coren || 'a confirmar'}`;

  /* ---------- antes, depois e alerta ---------- */
  $('#abas').innerHTML = ZELOS.map((z) => `<button class="aba" data-zelo="${z.id}">${z.nome}</button>`).join('');
  function mostrarZelo(id, anima = true) {
    const z = ZELOS.find((x) => x.id === id), caixa = $('#zelo-ficha'), itens = (l) => `<ul>${l.map((x) => `<li>${x}</li>`).join('')}</ul>`;
    document.querySelectorAll('.aba').forEach((b) => b.setAttribute('aria-pressed', b.dataset.zelo === id));
    caixa.innerHTML = `<div><h3>Antes</h3>${itens(z.antes)}</div><div><h3>Depois</h3>${itens(z.depois)}</div><div class="alerta"><h3>Peça ajuda na hora</h3><p>${z.alerta}</p><p>Fale com a Tatiane. Em emergência, ligue <a href="tel:192">192</a>.</p></div>`;
    if (anima && !calmo) caixa.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
  }
  mostrarZelo(ZELOS[0].id, false);

  /* ---------- lista de cuidados marcados ---------- */
  function atualizar() {
    const lista = marcados.map(achar), href = Logica.link(CLINICA.whatsapp, Logica.mensagem(lista));
    document.querySelectorAll('[data-zap]').forEach((a) => { a.href = href; });
    $('#zap-texto').textContent = lista.length ? `Enviar ${lista.length} ${lista.length === 1 ? 'cuidado' : 'cuidados'}` : 'Falar com a Tatiane';
    corpo.classList.toggle('marcou', lista.length > 0);
    document.querySelectorAll('[data-marcar]').forEach((b) => {
      const sim = marcados.includes(b.dataset.marcar); b.setAttribute('aria-pressed', sim);
      if (b.classList.contains('marcar')) b.setAttribute('aria-label', `Quero saber de ${achar(b.dataset.marcar).nome}`);
      else b.textContent = sim ? 'Marcado para conversar' : 'Quero saber mais';
    });
    document.querySelectorAll('.ponto').forEach((b) => b.classList.toggle('marcado', marcados.includes(b.dataset.id)));
    try { localStorage.setItem('tatiane-cuidados', JSON.stringify(marcados)); } catch { /* idem */ }
  }
  function marcar(id) {
    marcados = Logica.alternar(marcados, id); const sim = marcados.includes(id);
    if (sim) { Som.guardar(); if (navigator.vibrate) navigator.vibrate(12); if (!calmo) $('#barra .botao').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.05)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' }); } else Som.voltar();
    $('#aviso-vivo').textContent = `${achar(id).nome} ${sim ? 'entrou na' : 'saiu da'} mensagem.`; atualizar();
  }

  /* ---------- espelho ---------- */
  const botoes = new Map([...document.querySelectorAll('.ponto')].map((b) => [b.dataset.id, b]));
  let pose = '';
  Espelho.aoPintar((s) => {
    const nova = `${s.cx},${s.cy},${s.zoom}`; if (nova === pose) return; pose = nova; // só recalcula os pontos se o espelho mexeu
    for (const c of CUIDADOS) {
      const [x, y] = Logica.naTela(c.ponto, [s.cx, s.cy], s.zoom), b = botoes.get(c.id);
      b.style.left = x * 100 + '%'; b.style.top = y * 100 + '%';
      b.classList.toggle('fora', Math.hypot(x - 0.5, y - 0.5) > 0.47);
    }
  });
  const desenhar = (c) => {
    ficha.innerHTML = `<div class="ficha-topo"><p class="parte">${c.parte}</p><button class="fechar" data-fechar aria-label="Voltar ao rosto inteiro"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <h2 tabindex="-1">${c.nome}</h2><p class="texto">${c.texto}</p><ul>${c.saber.map((x) => `<li>${x}</li>`).join('')}</ul>
      <a class="ver-zelo" href="#zelo" data-de="${c.id}">Cuidados antes e depois</a><p class="valor">${Logica.preco(c)}</p><div class="ficha-acoes"><button class="botao" data-marcar="${c.id}"></button>
      <button class="redondo" data-passo="-1" aria-label="Cuidado anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button><button class="redondo" data-passo="1" aria-label="Próximo cuidado"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button></div>`;
  };
  function abrir(id, foco = true) {
    const c = achar(id), s = Espelho.estado; const [x, y] = Logica.naTela(c.ponto, [s.cx, s.cy], s.zoom); const prende = (v) => Math.min(Math.max(v, 0.12), 0.88);
    const troca = atual !== null; atual = id; Som.gota(); if (navigator.vibrate) navigator.vibrate(8);
    Espelho.derramar(prende(x), prende(y)); Espelho.aproximar(c.ponto, c.foco);
    corpo.classList.add('olhando'); botoes.forEach((b, k) => { b.classList.toggle('ativo', k === id); b.setAttribute('aria-pressed', k === id); });
    desenhar(c); ficha.hidden = false; atualizar();
    if (!calmo) ficha.animate(troca ? [{ opacity: 0.2 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(36px)' }, { opacity: 1, transform: 'none' }], { duration: troca ? 420 : 700, delay: troca ? 0 : 260, fill: 'backwards', easing: 'cubic-bezier(.16,1,.3,1)' });
    if (foco) ficha.querySelector('h2').focus({ preventScroll: true });
  }
  function fechar(devolver = true) {
    if (atual === null) return; const id = atual; atual = null; Som.voltar(); Espelho.afastar(); ficha.hidden = true; corpo.classList.remove('olhando');
    botoes.forEach((b) => { b.classList.remove('ativo'); b.setAttribute('aria-pressed', false); }); if (devolver) botoes.get(id).focus({ preventScroll: true });
  }
  vidro.addEventListener('click', (e) => {
    let b = e.target.closest('.ponto');
    if (e.detail) { // no dedo os pontos ficam próximos: vale o mais perto do toque
      let menor = 34; b = null;
      botoes.forEach((x) => { if (x.classList.contains('fora')) return; const q = x.getBoundingClientRect(), d = Math.hypot(q.left + q.width / 2 - e.clientX, q.top + q.height / 2 - e.clientY); if (d < menor) { menor = d; b = x; } });
    }
    if (b) { if (b.dataset.id === atual) fechar(); else abrir(b.dataset.id); return; }
    const r = vidro.getBoundingClientRect(); Espelho.derramar((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); Som.gota();
  });
  document.addEventListener('click', (e) => {
    const m = e.target.closest('[data-marcar]'); if (m) { marcar(m.dataset.marcar); return; }
    const p = e.target.closest('[data-passo]'); if (p) { const passo = p.dataset.passo; abrir(Logica.vizinho(CUIDADOS, atual, Number(passo)).id, false); ficha.querySelector(`[data-passo="${passo}"]`).focus({ preventScroll: true }); return; }
    const aba = e.target.closest('[data-zelo]'); if (aba) { mostrarZelo(aba.dataset.zelo); return; }
    const de = e.target.closest('[data-de]'); if (de) { mostrarZelo(ZELOS.find((z) => z.cuidados.includes(de.dataset.de)).id, false); return; }
    if (e.target.closest('[data-fechar]')) { fechar(); return; }
    const v = e.target.closest('[data-ver]'); if (v) { $('#espelho').scrollIntoView({ behavior: calmo ? 'auto' : 'smooth' }); setTimeout(() => abrir(v.dataset.ver), calmo ? 0 : 650); }
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') fechar(); });

  /* ---------- portas ---------- */
  const atras = [...corpo.children].filter((x) => x !== portas && x.tagName !== 'SCRIPT');
  const trancar = (sim) => atras.forEach((x) => { x.inert = sim; });
  function entrar(direto) {
    trancar(false); corpo.classList.remove('fechado'); corpo.classList.add('aberto'); Espelho.nascer();
    if (direto || calmo) { portas.remove(); return; }
    Som.porta(); $('#entrar').blur(); setTimeout(() => portas.remove(), 2400);
  }
  Espelho.iniciar($('#ouro'), 'assets/images/rosto.webp', calmo).then(() => { if (location.hash && location.hash !== '#espelho') entrar(true); });
  if (!location.hash || location.hash === '#espelho') trancar(true);
  $('#entrar').addEventListener('click', () => entrar(false));

  /* ---------- som, fio de ouro e barra ---------- */
  const som = $('#som'); const mostrarSom = () => { som.setAttribute('aria-pressed', Som.ligado); som.setAttribute('aria-label', Som.ligado ? 'Desligar o som' : 'Ligar o som'); }; mostrarSom();
  som.addEventListener('click', () => { Som.troca(); mostrarSom(); Som.gota(); });
  const passos = $('#passos');
  const fio = () => { const r = passos.getBoundingClientRect(); passos.style.setProperty('--fio', calmo ? 1 : Math.min(Math.max((innerHeight * 0.72 - r.top) / r.height, 0), 1).toFixed(3)); };
  addEventListener('scroll', fio, { passive: true }); fio();
  new IntersectionObserver(([x]) => corpo.classList.toggle('na-sala', x.isIntersecting), { threshold: 0.4 }).observe($('#espelho'));
  atualizar();
})();
