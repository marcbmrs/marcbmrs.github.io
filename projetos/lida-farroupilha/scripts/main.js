/* Lida Farroupilha — interações da página */
(function () {
  const D = window.LidaDados;
  const L = window.LidaLogica;
  const A = window.LidaArte;
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const celular = window.matchMedia('(max-width: 760px)');
  const fino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Fotos de produto têm versões 480 e 680; as de vídeo, 480 e 720.
  const foto = (nome, alt, sizes, lazy, w, h, g) => `<picture>
      <source type="image/avif" srcset="assets/images/${nome}-480w.avif 480w, assets/images/${nome}-${g || 720}w.avif ${g || 720}w" sizes="${sizes}">
      <source type="image/webp" srcset="assets/images/${nome}-480w.webp 480w, assets/images/${nome}-${g || 720}w.webp ${g || 720}w" sizes="${sizes}">
      <img src="assets/images/${nome}-480w.webp" width="${w || 480}" height="${h || 480}" ${lazy ? 'loading="lazy"' : ''} decoding="async" alt="${esc(alt)}">
    </picture>`;

  /* ---------- Abertura ---------- */
  const intro = $('#intro');
  if (intro && !document.documentElement.classList.contains('sem-intro') && !calmo) {
    const fim = () => intro.remove();
    intro.addEventListener('animationend', (e) => { if (e.target === intro) fim(); });
    intro.addEventListener('click', fim);
    window.addEventListener('keydown', fim, { once: true });
    setTimeout(fim, 3200);
  } else if (intro) intro.remove();

  /* ---------- WhatsApp ---------- */
  const aviso = $('[data-aviso]');
  let avisoTempo;
  // Como popover, o aviso entra no top layer e fica visível mesmo com uma folha aberta.
  const avisoPopover = typeof aviso.showPopover === 'function';
  if (avisoPopover) { aviso.setAttribute('popover', 'manual'); aviso.hidden = false; }
  function esconderAviso() {
    if (!avisoPopover) { aviso.hidden = true; return; }
    try { aviso.hidePopover(); } catch (e) { /* já fechado */ }
  }
  function avisar(texto) {
    aviso.textContent = texto;
    esconderAviso();
    if (avisoPopover) aviso.showPopover(); else aviso.hidden = false;
    clearTimeout(avisoTempo);
    avisoTempo = setTimeout(esconderAviso, 4200);
  }

  // Sem número confirmado, o link de QR da bio não aceita texto: antes de sair do site,
  // a folha mostra a mensagem e explica que ela precisa ser colada na conversa.
  const folhaWhatsEl = $('[data-whats-folha]');
  const whatsTexto = $('[data-whats-texto]', folhaWhatsEl);
  const whatsIr = $('[data-whats-ir]', folhaWhatsEl);
  let folhaWhats;

  function abrirWhats(mensagem, origem) {
    const link = L.linkWhatsApp(D.contato, mensagem);
    if (!link.copiar) { window.open(link.href, '_blank', 'noopener'); return; }
    whatsTexto.value = mensagem;
    whatsIr.href = link.href;
    folhaWhats.abrir(origem);
  }

  function copiarAntigo() {
    whatsTexto.select();
    try { return document.execCommand('copy'); } catch (e) { return false; }
  }
  function copiar(texto) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(texto).then(() => true, () => copiarAntigo());
    return Promise.resolve(copiarAntigo());
  }

  whatsIr.addEventListener('click', () => {
    // o link abre o WhatsApp em nova aba; a cópia corre junto, ainda dentro do toque
    copiar(whatsTexto.value).then((ok) => avisar(ok ? 'Mensagem copiada. No WhatsApp, cola e envia.' : 'Não deu para copiar: segura o dedo no texto, copia e cola no WhatsApp.'));
    setTimeout(() => folhaWhatsEl.close(), 300);
  });

  function prepararWhats(el) {
    const link = L.linkWhatsApp(D.contato, el.dataset.msg || '');
    el.href = link.href;
    el.target = '_blank';
    el.rel = 'noopener noreferrer';
  }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-whats]');
    if (!el) return;
    e.preventDefault();
    abrirWhats(el.dataset.msg || '', el);
  });
  $$('[data-whats]').forEach(prepararWhats);

  /* ---------- Brasas no hero ---------- */
  const tela = $('.brasas');
  if (tela && !calmo) {
    const ctx = tela.getContext('2d');
    let w = 0, h = 0, ativo = true, quadro;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const brasas = [];
    const nova = (y) => ({ x: Math.random() * w, y: y == null ? h + 10 : y, r: .6 + Math.random() * 2.2, v: .35 + Math.random() * 1.1, o: Math.random() * Math.PI * 2, vida: .5 + Math.random() * .5 });
    function medir() {
      w = tela.clientWidth; h = tela.clientHeight;
      tela.width = w * dpr; tela.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const qtd = Math.round(Math.min(70, w / 18));
      brasas.length = 0;
      for (let i = 0; i < qtd; i++) brasas.push(nova(Math.random() * h));
    }
    function passo() {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (const b of brasas) {
        b.y -= b.v; b.o += .03; b.x += Math.sin(b.o) * .5;
        const alt = Math.max(0, b.y / h);
        const a = alt * b.vida;
        ctx.fillStyle = `rgba(255, ${120 + Math.round(alt * 90)}, 50, ${a})`;
        ctx.shadowColor = 'rgba(255,120,40,.9)'; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
        if (b.y < -10) Object.assign(b, nova());
      }
      if (ativo) quadro = requestAnimationFrame(passo);
    }
    medir();
    window.addEventListener('resize', medir);
    new IntersectionObserver(([e]) => {
      ativo = e.isIntersecting && !document.hidden;
      cancelAnimationFrame(quadro);
      if (ativo) quadro = requestAnimationFrame(passo);
    }).observe(tela);
  }

  /* ---------- Vitrine ---------- */
  const vitrine = $('[data-vitrine]');
  const caixaFiltros = $('[data-filtros]');
  const contagem = $('[data-contagem]');
  const seletorOrdem = $('[data-ordem]');
  const idsValidos = D.facas.map((f) => f.id);
  const porId = (id) => D.facas.find((x) => x.id === id);
  let filtroAtual = 'todas';
  let ordemAtual = 'destaque';

  /* Separadas (fica salvo no aparelho) */
  let separadas = [];
  try { separadas = L.alternar(JSON.parse(localStorage.getItem('lida-separadas') || '[]'), '', idsValidos); } catch (e) { separadas = []; }
  const ICONE_SEPARAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.1A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.8c0 5.5-7.5 10.1-7.5 10.1Z"/></svg>';

  function salvarSeparadas() {
    try { localStorage.setItem('lida-separadas', JSON.stringify(separadas)); } catch (e) { /* sem armazenamento: vale só nesta visita */ }
    $$('[data-selo-separadas]').forEach((el) => { el.textContent = separadas.length; el.hidden = !separadas.length; });
    $$('[data-separar]').forEach((b) => {
      const on = separadas.includes(b.dataset.separar);
      b.setAttribute('aria-pressed', String(on));
      if (b.dataset.rotulo !== undefined) b.querySelector('span').textContent = on ? 'Separada' : 'Separar';
    });
  }

  function separar(id, botao) {
    const tinha = separadas.includes(id);
    separadas = L.alternar(separadas, id, idsValidos);
    salvarSeparadas();
    if (botao && !calmo) { botao.classList.remove('pulsa'); void botao.offsetWidth; botao.classList.add('pulsa'); }
    if (navigator.vibrate) navigator.vibrate(12);
    avisar(tinha ? 'Tirada da tua lista.' : 'Separada! Veja em "Separadas" e peça tudo de uma vez.');
    if (listaAberta()) desenharLista();
  }

  caixaFiltros.innerHTML = D.filtros.map((f) => `<button type="button" class="filtro" data-filtro="${f.id}" aria-pressed="${f.id === filtroAtual}">${esc(f.rotulo)}</button>`).join('');

  function cartao(f, i) {
    const b = L.beneficios(f, D.materiais, 1)[0];
    return `<li class="faca-cartao${f.vendida ? ' e-vendida' : ''}" style="--i:${i}">
      <button type="button" class="cartao-abrir" data-faca="${f.id}" aria-label="${esc(f.nome)}, ${f.vendida ? 'vendida, era ' : 'referência '}${L.preco(f.preco)}: ver detalhes">
        <div class="cartao-img">
          ${f.vendida ? '<span class="selo-vendida">Vendida</span>' : ''}
          ${foto(f.img, '', '(max-width: 760px) 150px, 300px', i > 3, 480, 480, 680)}
          <span class="etiqueta"><small>${f.vendida ? 'Era' : 'Ref.'}</small>${L.preco(f.preco)}</span>
        </div>
        <div class="cartao-corpo">
          <p class="cartao-estado">${f.vendida ? 'Vendida' : 'Publicada à venda'}</p>
          <h3>${esc(f.nome)}</h3>
          <p class="cartao-preco"><b>${L.preco(f.preco)}</b><small>${f.vendida ? 'quando vendida' : 'referência'}</small></p>
          <p class="cartao-desc">${esc(f.descricao)}</p>
          <p class="cartao-meta"><span>${esc(L.rotuloAco(f, D.materiais))}</span><span>${L.polegadas(f.polegadas)}</span></p>
          <p class="cartao-beneficio">${esc(b)}</p>
        </div>
      </button>
      <button type="button" class="separar" data-separar="${f.id}" aria-pressed="false" aria-label="Separar ${esc(f.nome)}">${ICONE_SEPARAR}</button>
    </li>`;
  }

  function mostrar() {
    const lista = L.ordenar(L.filtrar(D.facas, filtroAtual), ordemAtual);
    vitrine.classList.remove('trocando');
    vitrine.innerHTML = lista.map(cartao).join('');
    void vitrine.offsetWidth;
    vitrine.classList.add('trocando');
    contagem.textContent = lista.length + (lista.length === 1 ? ' faca' : ' facas');
    $$('[data-filtro]', caixaFiltros).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filtro === filtroAtual)));
    salvarSeparadas();
  }
  caixaFiltros.addEventListener('click', (e) => {
    const b = e.target.closest('[data-filtro]');
    if (!b || b.dataset.filtro === filtroAtual) return;
    filtroAtual = b.dataset.filtro;
    b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calmo ? 'auto' : 'smooth' });
    mostrar();
  });
  seletorOrdem.addEventListener('change', () => { ordemAtual = seletorOrdem.value; mostrar(); });
  mostrar();

  if (fino && !calmo) {
    vitrine.addEventListener('pointermove', (e) => {
      const b = e.target.closest('.cartao-abrir');
      if (!b) return;
      const r = b.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      b.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg');
      b.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg');
    });
    vitrine.addEventListener('pointerout', (e) => {
      const b = e.target.closest('.cartao-abrir');
      if (b && !b.contains(e.relatedTarget)) { b.style.removeProperty('--rx'); b.style.removeProperty('--ry'); }
    });
  }

  /* ---------- Folhas (detalhe e separadas): no celular abrem de baixo e fecham arrastando ---------- */
  function folha(dlg) {
    let origem = null;
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg || e.target.closest('[data-fechar]')) dlg.close();
    });
    dlg.addEventListener('close', () => { dlg.style.removeProperty('--arrasto'); if (origem && document.contains(origem)) origem.focus(); });
    const pega = $('.folha-pega', dlg);
    let y0 = null, dy = 0, t0 = 0;
    pega.addEventListener('pointerdown', (e) => { y0 = e.clientY; t0 = performance.now(); dy = 0; pega.setPointerCapture(e.pointerId); dlg.classList.add('arrastando'); });
    pega.addEventListener('pointermove', (e) => {
      if (y0 === null) return;
      dy = Math.max(0, e.clientY - y0);
      dlg.style.setProperty('--arrasto', dy + 'px');
    });
    const solta = () => {
      if (y0 === null) return;
      const rapido = dy / Math.max(1, performance.now() - t0) > .6;
      dlg.classList.remove('arrastando');
      if (dy > 120 || (rapido && dy > 30)) dlg.close(); else dlg.style.removeProperty('--arrasto');
      y0 = null;
    };
    pega.addEventListener('pointerup', solta);
    pega.addEventListener('pointercancel', solta);
    return { abrir(el) { origem = el || document.activeElement; dlg.showModal(); } };
  }
  folhaWhats = folha(folhaWhatsEl);

  /* ---------- Detalhe ---------- */
  const detalhe = $('[data-detalhe]');
  const folhaDetalhe = folha(detalhe);
  function abrirDetalhe(f, el) {
    const aco = D.materiais.aco[f.aco];
    $('[data-detalhe-foto]', detalhe).innerHTML = foto(f.img, f.nome + ' sobre um cepo de madeira', '(max-width: 760px) 100vw, 520px', false, 680, 680, 680) + (f.vendida ? '<span class="selo-vendida">Vendida</span>' : '');
    $('[data-detalhe-status]', detalhe).textContent = f.vendida ? 'Vendida · fica como referência' : 'Publicada à venda no Instagram';
    $('[data-detalhe-nome]', detalhe).textContent = f.nome;
    $('[data-detalhe-preco]', detalhe).innerHTML = `<span class="preco-grande">${L.preco(f.preco)}</span><small>${f.vendida ? 'Valor publicado quando estava à venda. Uma parecida depende de conversa com a LF.' : 'Valor de referência do post. Disponibilidade e valor atual se confirmam no WhatsApp.'}</small>`;
    $('[data-detalhe-desc]', detalhe).textContent = f.descricao;
    $('[data-detalhe-uso]', detalhe).textContent = L.uso(f);
    $('[data-detalhe-beneficios]', detalhe).innerHTML = L.beneficios(f, D.materiais).map((t) => `<li>${esc(t)}</li>`).join('');
    $('[data-detalhe-cuidado]', detalhe).textContent = aco ? aco.cuidado : '';
    $('[data-detalhe-fichas]', detalhe).innerHTML = [L.rotuloAco(f, D.materiais), 'Lâmina de ' + L.polegadas(f.polegadas)].concat(f.extras).map((t) => `<li>${esc(t)}</li>`).join('');
    const zap = $('[data-detalhe-whats]', detalhe);
    zap.dataset.msg = L.mensagemFaca(f, D.materiais);
    zap.textContent = f.vendida ? 'Pedir uma parecida' : 'Perguntar por essa';
    prepararWhats(zap);
    const sep = $('[data-detalhe-separar]', detalhe);
    sep.dataset.separar = f.id;
    $('[data-detalhe-post]', detalhe).href = f.post;
    salvarSeparadas();
    $('.folha-rolagem', detalhe).scrollTop = 0;
    folhaDetalhe.abrir(el);
  }
  vitrine.addEventListener('click', (e) => {
    const s = e.target.closest('[data-separar]');
    if (s) { separar(s.dataset.separar, s); return; }
    const b = e.target.closest('[data-faca]');
    if (b) abrirDetalhe(porId(b.dataset.faca), b);
  });
  $('[data-detalhe-separar]', detalhe).addEventListener('click', (e) => separar(e.currentTarget.dataset.separar, e.currentTarget));

  /* ---------- Separadas ---------- */
  const lista = $('[data-lista]');
  const folhaLista = folha(lista);
  const listaAberta = () => lista.open;
  function desenharLista() {
    const itens = separadas.map(porId);
    $('[data-lista-itens]', lista).innerHTML = itens.length ? itens.map((f) => `<li>
        ${foto(f.img, '', '64px', false, 480, 480, 680)}
        <div><strong>${esc(f.nome)}</strong><span>${esc(L.rotuloAco(f, D.materiais))} · ${L.polegadas(f.polegadas)}${f.vendida ? ' · vendida' : ''}</span></div>
        <b>${L.preco(f.preco)}</b>
        <button type="button" class="lista-tirar" data-separar="${f.id}" aria-label="Tirar ${esc(f.nome)} da lista">×</button>
      </li>`).join('') : '<li class="lista-vazia">Toque no coração de uma faca para separar. Depois é só pedir todas juntas.</li>';
    const total = itens.filter((f) => !f.vendida).reduce((s, f) => s + f.preco, 0);
    $('[data-lista-total]', lista).textContent = itens.length ? `${itens.length} ${itens.length === 1 ? 'faca' : 'facas'}${total ? ' · referência ' + L.preco(total) : ''}` : '';
    const zap = $('[data-lista-whats]', lista);
    zap.hidden = !itens.length;
    zap.dataset.msg = L.mensagemLista(itens, D.materiais);
  }
  $('[data-lista-itens]', lista).addEventListener('click', (e) => {
    const s = e.target.closest('[data-separar]');
    if (s) separar(s.dataset.separar);
  });
  $$('[data-abrir-lista]').forEach((b) => b.addEventListener('click', () => { desenharLista(); folhaLista.abrir(b); }));
  salvarSeparadas();

  /* ---------- Do fogo à bainha ---------- */
  const forjaFaca = $('[data-forja-faca]');
  const etapas = $$('[data-forja-etapas] li');
  const barra = $$('.forja-barra li');
  const faiscas = $('[data-faiscas]');
  forjaFaca.innerHTML = A.desenhar({ lamina: 'tradicional', polegadas: 9, aco: 'carbono', cabo: 'imbuia', bainha: true, ajustar: true }, 'forja');
  const passosForja = $('[data-forja-passos]');
  passosForja.innerHTML = etapas.map((li, i) => `<button type="button" data-passo="${i}" aria-pressed="false">${esc($('h3', li).textContent)}</button>`).join('');
  const botoesPasso = $$('[data-passo]', passosForja);
  let etapaAtual = -1, marteloTempo;

  function soltarFaiscas(qtd, origemX, origemY) {
    if (calmo) return;
    const r = forjaFaca.getBoundingClientRect();
    const base = faiscas.getBoundingClientRect();
    for (let i = 0; i < qtd; i++) {
      const s = document.createElement('span');
      s.className = 'faisca';
      s.style.left = (r.left - base.left + r.width * origemX) + 'px';
      s.style.top = (r.top - base.top + r.height * origemY) + 'px';
      s.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
      s.style.setProperty('--dy', (-Math.random() * 120 - 10) + 'px');
      faiscas.appendChild(s);
      s.addEventListener('animationend', () => s.remove());
    }
  }

  function irPara(n) {
    if (n === etapaAtual) return;
    etapaAtual = n;
    forjaFaca.className = 'forja-faca e' + n;
    etapas.forEach((li, i) => li.classList.toggle('ativa', i === n));
    barra.forEach((li, i) => li.classList.toggle('feita', i <= n));
    botoesPasso.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
    if (celular.matches && passosForja.scrollWidth > passosForja.clientWidth) {
      passosForja.scrollTo({ left: Math.max(0, botoesPasso[n].offsetLeft - 16), behavior: calmo ? 'auto' : 'smooth' });
    }
    clearInterval(marteloTempo);
    if (n === 1 && !calmo) {
      const bate = () => {
        forjaFaca.classList.remove('martelando'); void forjaFaca.offsetWidth; forjaFaca.classList.add('martelando');
        soltarFaiscas(10, .35 + Math.random() * .2, .5);
      };
      bate();
      marteloTempo = setInterval(bate, 700);
    }
    if (n === 3) soltarFaiscas(18, .25, .62);
  }
  irPara(0);
  // Desktop: a rolagem conduz as etapas. Celular: seção curta, com botões de etapa e
  // avanço automático enquanto ela está na tela (sem avanço quando o movimento é reduzido).
  const obsEtapas = new IntersectionObserver((itens) => {
    if (celular.matches) return;
    itens.forEach((it) => { if (it.isIntersecting) irPara(etapas.indexOf(it.target)); });
  }, { rootMargin: '-45% 0px -45% 0px' });
  etapas.forEach((li) => obsEtapas.observe(li));

  let forjaAuto = null, forjaParada = calmo;
  const pararAuto = () => { clearInterval(forjaAuto); forjaAuto = null; };
  passosForja.addEventListener('click', (e) => {
    const b = e.target.closest('[data-passo]');
    if (!b) return;
    forjaParada = true; pararAuto();
    irPara(Number(b.dataset.passo));
  });
  new IntersectionObserver(([it]) => {
    pararAuto();
    if (it.isIntersecting && celular.matches && !forjaParada) {
      forjaAuto = setInterval(() => irPara((etapaAtual + 1) % etapas.length), 2600);
    }
  }, { threshold: .5 }).observe($('.forja-cena'));

  /* ---------- Monte a tua ---------- */
  const form = $('[data-monte-form]');
  const desenho = $('[data-monte-desenho]');
  const resumo = $('[data-monte-resumo]');
  const dica = $('[data-dica]');
  const dicaCabo = $('[data-dica-cabo]');
  const material = $('[data-material]');
  const saidaPol = $('[data-polegadas]');
  const M = D.montador;
  const iniciais = { lamina: 'tradicional', aco: 'carbono', cabo: 'osso' };

  $$('[data-opcoes]', form).forEach((caixa) => {
    const grupo = caixa.dataset.opcoes;
    caixa.innerHTML = M[grupo].map((o) => `<label class="opcao"><input type="radio" name="${grupo}" value="${o.id}" ${o.id === iniciais[grupo] ? 'checked' : ''}><span>${esc(o.rotulo)}</span></label>`).join('');
  });

  function escolha() {
    const fd = new FormData(form);
    return { lamina: fd.get('lamina'), aco: fd.get('aco'), cabo: fd.get('cabo'), polegadas: Number(fd.get('polegadas')), bainha: fd.get('bainha') === 'on', obs: fd.get('obs') };
  }

  function atualizar(animar) {
    const e = escolha();
    e.polegadas = L.limitar(e.polegadas, M.polegadas.min, M.polegadas.max, M.polegadas.padrao);
    desenho.innerHTML = A.desenhar(e, 'monte');
    desenho.style.setProperty('--percurso', (A.comprimento(e.polegadas) + 140) + 'px');
    if (animar && !calmo) { desenho.classList.remove('troca'); void desenho.offsetWidth; desenho.classList.add('troca'); }
    saidaPol.textContent = L.polegadas(e.polegadas);
    const lam = M.lamina.find((o) => o.id === e.lamina);
    dica.textContent = lam ? lam.dica : '';
    const cabo = M.cabo.find((o) => o.id === e.cabo);
    dicaCabo.textContent = cabo ? cabo.dica : '';
    const aco = M.aco.find((o) => o.id === e.aco);
    if (aco && material.dataset.aco !== aco.id) {
      material.dataset.aco = aco.id;
      material.innerHTML = `<p class="material-resumo"><strong>${esc(aco.rotulo)}:</strong> ${esc(aco.resumo)}</p>
        <dl class="material-ficha">
          <div><dt>Afiar</dt><dd>${esc(aco.ficha.afiar)}</dd></div>
          <div><dt>Umidade</dt><dd>${esc(aco.ficha.umidade)}</dd></div>
          <div><dt>Visual</dt><dd>${esc(aco.ficha.visual)}</dd></div>
        </dl>
        <p class="material-escolha"><span>Escolhe se</span> ${esc(aco.escolhaSe)}</p>
        <p class="material-nota">Características gerais do material. O aço e o acabamento de cada peça se confirmam com a LF.</p>`;
      if (animar && !calmo) { material.classList.remove('troca'); void material.offsetWidth; material.classList.add('troca'); }
    }
    const rot = (g, id) => (M[g].find((o) => o.id === id) || {}).rotulo;
    resumo.textContent = `${rot('lamina', e.lamina)} · ${L.polegadas(e.polegadas)} · ${rot('aco', e.aco)} · cabo ${rot('cabo', e.cabo).toLowerCase()}${e.bainha ? ' · bainha' : ''}`;
  }
  form.addEventListener('input', (ev) => atualizar(ev.target.name !== 'polegadas' && ev.target.name !== 'obs'));
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    abrirWhats(L.mensagemMontador(escolha(), M), form.querySelector('[type=submit]'));
  });
  atualizar(false);

  // Leva uma combinação pronta (do assistente de presente) para o montador.
  function aplicarBase(base, obs) {
    ['lamina', 'aco', 'cabo'].forEach((g) => { const i = form.querySelector(`input[name="${g}"][value="${base[g]}"]`); if (i) i.checked = true; });
    form.elements.polegadas.value = base.polegadas;
    form.elements.bainha.checked = base.bainha;
    if (obs) form.elements.obs.value = obs;
    atualizar(true);
  }

  /* ---------- Presente: para quem, para quê, quanto ---------- */
  const P = D.presente;
  const porIdDe = (lista, id) => lista.find((o) => o.id === id);
  const presenteEl = $('[data-presente]');
  const presenteCorpo = $('[data-presente-corpo]', presenteEl);
  const presenteVoltar = $('[data-presente-voltar]', presenteEl);
  const folhaPresente = folha(presenteEl);
  const pres = { perfil: '', objetivo: '', faixa: '', passo: 0 };

  const opcaoPresente = (campo, o, extra) => `<button type="button" class="assistente-opcao" data-presente-escolha="${campo}" data-valor="${o.id}">
      <strong>${esc(o.rotulo)}</strong>${o.sub ? `<span>${esc(o.sub)}</span>` : ''}${extra || ''}</button>`;
  $('[data-pessoas]').innerHTML = P.perfis.map((o) => `<button type="button" class="pessoa" data-presente-para="${o.id}"><strong>${esc(o.rotulo)}</strong><span>${esc(o.sub)}</span></button>`).join('');

  function passosPresente() {
    const perfil = porIdDe(P.perfis, pres.perfil);
    return perfil && perfil.objetivo ? ['perfil', 'faixa', 'fim'] : ['perfil', 'objetivo', 'faixa', 'fim'];
  }

  function desenharPresente() {
    const passos = passosPresente();
    const etapa = passos[pres.passo];
    const perguntas = passos.length - 1;
    $('[data-presente-progresso]', presenteEl).style.width = Math.round(((pres.passo + 1) / passos.length) * 100) + '%';
    presenteVoltar.hidden = pres.passo === 0;
    let h = '';
    if (etapa === 'perfil') {
      h = `<p class="assistente-num">Pergunta 1 de ${perguntas}</p><h2>Para quem é a faca?</h2>
        <div class="assistente-opcoes grade">${P.perfis.map((o) => opcaoPresente('perfil', o)).join('')}</div>`;
    } else if (etapa === 'objetivo') {
      h = `<p class="assistente-num">Pergunta 2 de ${perguntas}</p><h2>Para que vai usar?</h2>
        <div class="assistente-opcoes">${P.objetivos.map((o) => opcaoPresente('objetivo', o)).join('')}</div>`;
    } else if (etapa === 'faixa') {
      h = `<p class="assistente-num">Última pergunta</p><h2>Quanto quer investir?</h2>
        <div class="assistente-opcoes">${P.faixas.map((o) => {
          const n = L.contarPresente(D.facas, pres.objetivo, o);
          return opcaoPresente('faixa', o, `<small>${n ? n + (n === 1 ? ' faca da casa combina' : ' facas da casa combinam') : 'Nenhuma na vitrine: mostro as mais próximas'}</small>`);
        }).join('')}</div>
        <p class="assistente-nota">Faixas pelos preços de referência dos posts. O valor atual se confirma no WhatsApp.</p>`;
    } else {
      h = resultadoPresente();
    }
    presenteCorpo.innerHTML = h;
    $('.folha-rolagem', presenteEl).scrollTop = 0;
    const foco = $('h2', presenteCorpo);
    if (foco) { foco.tabIndex = -1; foco.focus({ preventScroll: true }); }
  }

  function resultadoPresente() {
    const perfil = porIdDe(P.perfis, pres.perfil);
    const objetivo = porIdDe(P.objetivos, pres.objetivo);
    const faixa = porIdDe(P.faixas, pres.faixa);
    const { lista: sugeridas, foraDaFaixa } = L.sugerirPresente(D.facas, objetivo.id, faixa);
    const [primeira, ...outras] = sugeridas;
    const resumoEscolha = [perfil.rotulo, objetivo.rotulo, faixa.rotulo].join(' · ');
    let h = `<p class="assistente-num">${esc(resumoEscolha)}</p><h2>${primeira ? 'Essas combinam' : 'Vamos montar juntos'}</h2>`;
    if (foraDaFaixa) h += `<p class="assistente-aviso">Nenhuma faca da vitrine fica nessa faixa para ${esc(objetivo.rotulo.toLowerCase())}. Estas são as mais próximas. Para uma montada, o valor se combina com a LF.</p>`;
    if (primeira) {
      const b = L.beneficios(primeira, D.materiais, 1)[0];
      h += `<article class="sugestao${primeira.vendida ? ' e-vendida' : ''}">
          <button type="button" class="sugestao-foto" data-presente-faca="${primeira.id}" aria-label="Ver detalhes de ${esc(primeira.nome)}">
            ${foto(primeira.img, '', '(max-width: 760px) 40vw, 220px', false, 480, 480, 680)}
            <span class="sugestao-selo">${primeira.vendida ? 'Vendida · referência' : 'Sugestão da casa'}</span>
          </button>
          <div class="sugestao-corpo">
            <h3>${esc(primeira.nome)}</h3>
            <p class="cartao-preco"><b>${L.preco(primeira.preco)}</b><small>${primeira.vendida ? 'quando vendida' : 'referência'}</small></p>
            <p class="sugestao-porque">${esc(L.rotuloAco(primeira, D.materiais))} · ${L.polegadas(primeira.polegadas)} · ${esc(b)}</p>
          </div>
        </article>
        <div class="sugestao-acoes">
          <a class="botao botao-brasa" href="#contato" data-whats data-msg="${esc(L.mensagemPresente(primeira, perfil, objetivo, faixa, D.materiais))}">${primeira.vendida ? 'Pedir uma parecida' : 'Perguntar por essa'}</a>
          <button type="button" class="botao botao-linha" data-presente-faca="${primeira.id}">Ver detalhes</button>
        </div>`;
    }
    if (outras.length) {
      h += `<h3 class="assistente-sub">Também combinam</h3><ul class="sugestao-outras">${outras.slice(0, 3).map((f) => `<li><button type="button" data-presente-faca="${f.id}">
          ${foto(f.img, '', '56px', false, 480, 480, 680)}
          <span><strong>${esc(f.nome)}</strong><small>${esc(L.rotuloAco(f, D.materiais))} · ${L.polegadas(f.polegadas)}${f.vendida ? ' · vendida' : ''}</small></span>
          <b>${L.preco(f.preco)}</b></button></li>`).join('')}</ul>`;
    }
    const base = objetivo.base;
    const rot = (g, id) => (M[g].find((o) => o.id === id) || {}).rotulo;
    h += `<div class="assistente-montar">
        <h3 class="assistente-sub">Ou monta uma do zero</h3>
        <p>Ponto de partida para ${esc(objetivo.rotulo.toLowerCase())}: <strong>${esc(rot('lamina', base.lamina))} · ${L.polegadas(base.polegadas)} · ${esc(rot('aco', base.aco))} · cabo ${esc(rot('cabo', base.cabo).toLowerCase())}${base.bainha ? ' · bainha' : ''}</strong>. Dá para trocar tudo no montador.</p>
        <button type="button" class="botao botao-linha" data-presente-montar>Montar com essa base</button>
      </div>
      <p class="assistente-nota">Preços de referência dos posts. Disponibilidade e valor atual se confirmam no WhatsApp.</p>
      <button type="button" class="assistente-refazer" data-presente-refazer>Refazer as perguntas</button>`;
    return h;
  }

  function abrirPresente(perfilId, origem) {
    Object.assign(pres, { perfil: perfilId || '', objetivo: '', faixa: '', passo: 0 });
    if (perfilId) {
      const perfil = porIdDe(P.perfis, perfilId);
      pres.objetivo = perfil.objetivo || '';
      pres.passo = 1;
    }
    desenharPresente();
    if (!presenteEl.open) {
      folhaPresente.abrir(origem);
      const titulo = $('h2', presenteCorpo);
      if (titulo) titulo.focus({ preventScroll: true });
    }
  }

  // Cartão do presente: o leque de facas acompanha o ponteiro e se abre antes do painel.
  const cartaoPresente = $('[data-presente-cartao]');
  function comecarPresente(origem) {
    if (calmo) { abrirPresente('', origem); return; }
    cartaoPresente.classList.add('abrindo');
    setTimeout(() => { cartaoPresente.classList.remove('abrindo'); abrirPresente('', origem); }, 280);
  }
  cartaoPresente.addEventListener('click', (e) => {
    if (cartaoPresente.classList.contains('abrindo')) return;
    if (navigator.vibrate) navigator.vibrate(10);
    comecarPresente(e.target.closest('[data-presente-comecar]') || $('[data-presente-comecar]', cartaoPresente));
  });
  if (fino && !calmo) {
    cartaoPresente.addEventListener('pointermove', (e) => {
      const r = cartaoPresente.getBoundingClientRect();
      cartaoPresente.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5).toFixed(3));
      cartaoPresente.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5).toFixed(3));
    });
    cartaoPresente.addEventListener('pointerleave', () => { cartaoPresente.style.removeProperty('--px'); cartaoPresente.style.removeProperty('--py'); });
  }
  // No celular, o leque se abre sozinho uma vez quando o cartão entra na tela.
  if (!calmo && 'IntersectionObserver' in window) {
    const obsCartao = new IntersectionObserver(([it]) => {
      if (!it.isIntersecting) return;
      cartaoPresente.classList.add('visto');
      obsCartao.disconnect();
    }, { threshold: .6 });
    obsCartao.observe(cartaoPresente);
  } else cartaoPresente.classList.add('visto');

  $('[data-pessoas]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-presente-para]');
    if (b) abrirPresente(b.dataset.presentePara, b);
  });

  presenteVoltar.addEventListener('click', () => {
    if (pres.passo > 0) pres.passo -= 1;
    desenharPresente();
  });

  presenteCorpo.addEventListener('click', (e) => {
    const op = e.target.closest('[data-presente-escolha]');
    if (op) {
      const campo = op.dataset.presenteEscolha;
      pres[campo] = op.dataset.valor;
      if (campo === 'perfil') { const perfil = porIdDe(P.perfis, pres.perfil); pres.objetivo = perfil.objetivo || ''; }
      op.classList.add('escolhida');
      if (navigator.vibrate) navigator.vibrate(8);
      setTimeout(() => { pres.passo += 1; desenharPresente(); }, calmo ? 0 : 160);
      return;
    }
    const faca = e.target.closest('[data-presente-faca]');
    if (faca) { presenteEl.close(); abrirDetalhe(porId(faca.dataset.presenteFaca), faca); return; }
    if (e.target.closest('[data-presente-refazer]')) { abrirPresente(); return; }
    if (e.target.closest('[data-presente-montar]')) {
      const perfil = porIdDe(P.perfis, pres.perfil);
      const objetivo = porIdDe(P.objetivos, pres.objetivo);
      aplicarBase(objetivo.base, perfil.id === 'eu' ? '' : 'Para presente: ' + perfil.rotulo.toLowerCase() + ', ' + objetivo.msg + '.');
      presenteEl.close();
      document.getElementById('monte').scrollIntoView({ behavior: calmo ? 'auto' : 'smooth' });
      avisar('Base pronta no montador. Troca o que quiser e pede o orçamento.');
    }
  });

  /* ---------- Sob encomenda: vídeo no próprio site quando houver arquivo, senão o post ---------- */
  const caixaVideos = $('[data-carrossel]');
  caixaVideos.innerHTML = D.daForja.map((p, i) => {
    const miolo = `${foto(p.img, p.nome, '260px', true, 480, 600)}
      <span class="play" aria-hidden="true"></span>
      <span class="legenda"><strong>${esc(p.nome)}</strong><span>${esc(p.texto)}</span></span>`;
    return p.video
      ? `<li><button type="button" class="video-abrir" data-video="${i}">${miolo}<span class="sr-only"> (assistir ao vídeo)</span></button></li>`
      : `<li><a href="${p.url}" target="_blank" rel="noopener noreferrer">${miolo}<span class="sr-only"> (abre o vídeo no Instagram)</span></a></li>`;
  }).join('');

  const folhaVideoEl = $('[data-video-folha]');
  const folhaVideo = folha(folhaVideoEl);
  const player = $('video', folhaVideoEl);
  function abrirVideo(p, origem) {
    player.poster = `assets/images/${p.img}-720w.webp`;
    player.src = `assets/media/${p.video}.mp4`;
    player.muted = true;
    $('[data-video-nome]', folhaVideoEl).textContent = p.nome;
    $('[data-video-texto]', folhaVideoEl).textContent = p.texto;
    $('[data-video-post]', folhaVideoEl).href = p.url;
    const zap = $('[data-video-whats]', folhaVideoEl);
    zap.dataset.msg = `Bah, vi o vídeo da ${p.nome} no site. Dá para fazer uma parecida?`;
    prepararWhats(zap);
    folhaVideo.abrir(origem);
    // sem movimento reduzido, toca sozinho e sem som; o controle do vídeo liga o som
    if (!calmo) player.play().catch(() => {});
  }
  caixaVideos.addEventListener('click', (e) => {
    const b = e.target.closest('[data-video]');
    if (b) abrirVideo(D.daForja[Number(b.dataset.video)], b);
  });
  folhaVideoEl.addEventListener('close', () => {
    player.pause();
    player.removeAttribute('src');
    player.load(); // interrompe o download ao fechar
  });

  /* ---------- Abas do celular: marca a seção onde a pessoa está ---------- */
  const abas = $$('[data-aba]');
  const secoesAba = abas.map((a) => document.getElementById(a.dataset.aba)).filter(Boolean);
  const visiveis = new Map();
  const obsAbas = new IntersectionObserver((itens) => {
    itens.forEach((it) => visiveis.set(it.target.id, it.isIntersecting));
    const atual = secoesAba.filter((s) => visiveis.get(s.id)).pop();
    abas.forEach((a) => { if (atual && a.dataset.aba === atual.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }, { rootMargin: '-40% 0px -55% 0px' });
  secoesAba.forEach((s) => obsAbas.observe(s));

  /* ---------- Revelar ao rolar ---------- */
  if (!calmo && 'IntersectionObserver' in window) {
    const alvos = $$('.secao-cabeca, .historia-grade .cartao-foto, .passos-lista li, .conserto-caixa, .contato');
    alvos.forEach((el) => el.classList.add('revela'));
    const obs = new IntersectionObserver((itens) => {
      itens.forEach((it) => { if (it.isIntersecting) { it.target.classList.add('visivel'); obs.unobserve(it.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    alvos.forEach((el) => obs.observe(el));
  } else {
    $$('.contato').forEach((el) => el.classList.add('visivel'));
  }
})();
