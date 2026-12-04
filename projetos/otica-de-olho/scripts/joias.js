(function () {
  const O = window.OticaDeOlho;
  const J = window.JoiasDOlho;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const vibrar = () => { try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) { /* sem vibração */ } };
  const preco = J.formatarPreco;

  // ---------- Fotos das joias e ícones (nesta prévia, peças de exemplo geradas por IA) ----------
  const IMG = '../assets/images/';
  function desenho(peca, metal, letra, cedo) {
    const m = J.METAIS[metal] ? metal : 'dourado';
    const arq = `${IMG}joias/${peca.id}-${m}-480w`;
    const selo = peca.letra && letra ? `<span class="j-foto__letra">Letra ${esc(letra)}</span>` : '';
    return `<span class="j-foto"><picture><source type="image/avif" srcset="${arq}.avif"><img src="${arq}.webp" width="480" height="480" alt=""${cedo ? '' : ' loading="lazy"'} decoding="async"></picture>${selo}</span>`;
  }
  // Galeria da peça: a foto principal e, quando houver, as extras (detalhe, caixinha) que passam com o dedo.
  const LEGENDA_EXTRA = { detalhe: 'Detalhe', caixa: 'Na caixinha de presente' };
  function galeria(peca, metal, letra, cedo, comSetas) {
    const fotos = J.fotosDaPeca(peca.id, metal);
    if (fotos.length < 2) return desenho(peca, metal, letra, cedo);
    const selo = peca.letra && letra ? `<span class="j-foto__letra">Letra ${esc(letra)}</span>` : '';
    const slides = fotos.map((f, i) => {
      const extra = f.split('-').pop();
      const alt = i ? `${peca.nome}: ${(LEGENDA_EXTRA[extra] || 'outra foto').toLowerCase()}` : peca.nome;
      return `<span class="j-galeria__slide j-foto"><picture><source type="image/avif" srcset="${IMG}joias/${f}-480w.avif"><img src="${IMG}joias/${f}-480w.webp" width="480" height="480" alt="${esc(alt)}"${cedo && !i ? '' : ' loading="lazy"'} decoding="async"></picture>${i ? '' : selo}</span>`;
    }).join('');
    const setas = comSetas ? '<button class="j-galeria__seta j-galeria__seta--ant" type="button" data-galeria-passo="-1" aria-label="Foto anterior">‹</button><button class="j-galeria__seta j-galeria__seta--prox" type="button" data-galeria-passo="1" aria-label="Próxima foto">›</button>' : '';
    return `<span class="j-galeria" data-galeria><span class="j-galeria__trilho" data-galeria-trilho>${slides}</span>${setas}<span class="j-galeria__contador" aria-hidden="true"><span data-galeria-atual>1</span>/${fotos.length}</span><span class="j-galeria__pontos" aria-hidden="true">${fotos.map((_, i) => `<i${i ? '' : ' class="is-atual"'}></i>`).join('')}</span></span>`;
  }
  // Atualiza pontos e contador conforme a foto visível.
  document.addEventListener('scroll', (e) => {
    const t = e.target;
    if (!(t instanceof Element) || !t.matches('[data-galeria-trilho]')) return;
    const n = Math.round(t.scrollLeft / Math.max(1, t.clientWidth));
    const g = t.closest('[data-galeria]');
    g.querySelectorAll('.j-galeria__pontos i').forEach((p, i) => p.classList.toggle('is-atual', i === n));
    const atual = g.querySelector('[data-galeria-atual]');
    if (atual) atual.textContent = n + 1;
  }, true);
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-galeria-passo]');
    if (!b) return;
    const t = b.closest('[data-galeria]').querySelector('[data-galeria-trilho]');
    t.scrollBy({ left: Number(b.dataset.galeriaPasso) * t.clientWidth, behavior: 'smooth' });
  });

  function icone(nome) {
    const arq = `${IMG}icones/${nome}-160w`;
    return `<picture><source type="image/avif" srcset="${arq}.avif"><img src="${arq}.webp" width="160" height="160" alt="" loading="lazy" decoding="async"></picture>`;
  }

  // ---------- Status e WhatsApp ----------
  function atualizarStatus() {
    const st = O.statusLoja(new Date());
    $('[data-status]').classList.toggle('is-aberto', st.aberto);
    $('[data-status-texto]').textContent = st.texto;
  }
  setTimeout(atualizarStatus, 60);
  setInterval(atualizarStatus, 30000);
  $$('[data-whats="joias"]').forEach((a) => { a.href = J.linkWhatsApp("Olá, Ótica D'Olho! Vi as joias no site e quero comprar uma peça. Podem me ajudar?"); });

  // ---------- Aviso rápido ----------
  const aviso = document.createElement('p');
  aviso.className = 'j-aviso';
  aviso.setAttribute('role', 'status');
  document.body.append(aviso);
  let avisoT = 0;
  function avisar(t) { aviso.textContent = t; aviso.classList.add('is-visivel'); clearTimeout(avisoT); avisoT = setTimeout(() => aviso.classList.remove('is-visivel'), 2200); }

  // ---------- Folhas ----------
  const folhas = {};
  const abasNav = $$('.abas [data-abrir], .abas [data-aba]');
  function marcarAba(nome) {
    abasNav.forEach((el) => el.setAttribute('aria-current', String((el.dataset.abrir || el.dataset.aba) === (nome || 'inicio'))));
  }
  $$('dialog[data-folha]').forEach((dlg) => {
    const nome = dlg.dataset.folha;
    let origem = null;
    dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-fechar]')) dlg.close(); });
    dlg.addEventListener('close', () => {
      dlg.style.removeProperty('--arrasto');
      if (!$$('dialog[open]').length) { document.body.classList.remove('folha-aberta'); marcarAba(null); }
      if (location.hash === `#${nome}`) history.replaceState(null, '', location.pathname + location.search);
      if (origem && document.contains(origem) && !$$('dialog[open]').length) origem.focus({ preventScroll: true });
    });
    const pega = $('.folha__pega', dlg);
    let y0 = null; let dy = 0; let t0 = 0;
    pega.addEventListener('pointerdown', (e) => { y0 = e.clientY; t0 = performance.now(); dy = 0; pega.setPointerCapture(e.pointerId); dlg.classList.add('arrastando'); });
    pega.addEventListener('pointermove', (e) => { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); dlg.style.setProperty('--arrasto', `${dy}px`); });
    const solta = () => {
      if (y0 === null) return;
      const rapido = dy / Math.max(1, performance.now() - t0) > 0.6;
      dlg.classList.remove('arrastando');
      if (dy > 120 || (rapido && dy > 30)) dlg.close(); else dlg.style.removeProperty('--arrasto');
      y0 = null;
    };
    pega.addEventListener('pointerup', solta);
    pega.addEventListener('pointercancel', solta);
    folhas[nome] = {
      abrir(el) {
        Object.values(folhas).forEach((f) => f !== folhas[nome] && f.dlg.open && f.dlg.close());
        origem = el || document.activeElement;
        if (!dlg.open) dlg.showModal();
        document.body.classList.add('folha-aberta');
        marcarAba(nome);
        $('.folha__rolagem', dlg).scrollTop = 0;
      },
      dlg,
    };
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-abrir]');
    if (!b || !folhas[b.dataset.abrir]) return;
    vibrar();
    if (b.dataset.abrir === 'aro') voltarParaPeca = b.closest('#folha-peca') ? peca.id : null;
    folhas[b.dataset.abrir].abrir(b);
  });

  // ---------- Início: joia em destaque com luz que segue o dedo ----------
  const destaque = $('[data-joia-destaque]');
  const vitrine = $('[data-luz]');
  const pecaDestaque = J.porId('conjunto-gota-festa');
  const pintarDestaque = (metal) => { destaque.innerHTML = desenho(pecaDestaque, metal, '', true); };
  pintarDestaque('dourado');
  $$('input[name="metal-destaque"]').forEach((i) => i.addEventListener('change', () => { vibrar(); pintarDestaque(i.value); }));
  const mover = (e) => {
    const r = vitrine.getBoundingClientRect();
    vitrine.style.setProperty('--lx', `${((e.clientX - r.left) / r.width) * 100}%`);
    vitrine.style.setProperty('--ly', `${((e.clientY - r.top) / r.height) * 100}%`);
    vitrine.style.setProperty('--gx', `${((e.clientX - r.left) / r.width - 0.5) * 10}deg`);
    vitrine.style.setProperty('--gy', `${((e.clientY - r.top) / r.height - 0.5) * -10}deg`);
    vitrine.classList.add('is-tocando');
  };
  vitrine.addEventListener('pointermove', mover);
  vitrine.addEventListener('pointerleave', () => vitrine.classList.remove('is-tocando'));

  // ---------- Seleção (fica salva no aparelho) ----------
  let selecao = [];
  try { selecao = JSON.parse(localStorage.getItem('dolho-joias') || '[]').filter((i) => J.porId(i.id)); } catch (e) { selecao = []; }
  let paraQuem = null;
  const contador = $('[data-contador]');
  function salvar() { try { localStorage.setItem('dolho-joias', JSON.stringify(selecao)); } catch (e) { /* modo privado */ } }
  function guardar(item) {
    const antes = selecao.length;
    selecao = J.adicionar(selecao, item);
    if (selecao.length === antes) { avisar('Essa peça já está na sua seleção'); return; }
    salvar(); vibrar(); renderSelecao();
    avisar(`${J.porId(item.id).nome} guardado na seleção`);
    if (!semMovimento) { contador.classList.remove('is-pulo'); void contador.offsetWidth; contador.classList.add('is-pulo'); }
  }
  const listaSel = $('[data-selecao-lista]');
  const btSel = $('[data-selecao-whats]');
  function atualizarLinkSelecao() {
    btSel.href = J.linkWhatsApp(J.mensagemSelecao(selecao, { para: paraQuem, embrulho: $('[data-embrulho]').checked, cartao: $('[data-cartao]').value }));
    btSel.setAttribute('aria-disabled', String(!selecao.length));
  }
  function renderSelecao() {
    contador.hidden = !selecao.length;
    contador.textContent = String(selecao.length);
    $('[data-selecao-extras]').hidden = !selecao.length;
    listaSel.innerHTML = selecao.length ? selecao.map((i, n) => {
      const p = J.porId(i.id);
      return `<li class="j-sel"><span class="j-sel__joia">${desenho(p, i.metal, i.letra)}</span><span class="j-sel__texto"><strong>${esc(p.nome)}</strong><small>${esc(J.descreverItem(i).replace(p.nome, '').replace(/^ \(|\)$/g, ''))}</small><small>${preco(p.preco)}</small></span><button type="button" class="j-sel__tirar" data-tirar="${n}" aria-label="Tirar ${esc(p.nome)} da seleção">×</button></li>`;
    }).join('') : '<li class="resultado__vazio">Sua seleção está vazia. Toque no coração de uma peça ou use o “Presente certo”.</li>';
    $('[data-selecao-total]').textContent = preco(J.totalEstimado(selecao));
    atualizarLinkSelecao();
  }
  listaSel.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tirar]');
    if (!b) return;
    selecao = J.remover(selecao, Number(b.dataset.tirar)); salvar(); vibrar(); renderSelecao();
  });
  $('[data-embrulho]').addEventListener('change', atualizarLinkSelecao);
  $('[data-cartao]').addEventListener('input', atualizarLinkSelecao);
  renderSelecao();

  // ---------- Catálogo ----------
  const grade = $('[data-grade]');
  const contagem = $('[data-contagem]');
  const catBox = $('[data-categorias]');
  const CONTAS = J.contarCategorias();
  const CATEGORIAS = [
    ['todos', 'Todas', 'conjunto-ponto-luz', J.CATALOGO.length],
    ...Object.entries(J.TIPOS).map(([k, v]) => [k, v.nome, { brinco: 'brinco-gota-azul', colar: 'colar-ponto-luz', pulseira: 'pulseira-riviera', anel: 'anel-solitario', conjunto: 'conjunto-gota-festa' }[k], CONTAS[k]]),
    ['ele', 'Para ele', 'ele-corrente', CONTAS.ele],
  ];
  $('[data-total-catalogo]').textContent = J.CATALOGO.length;
  let filtro = 'todos';
  let faixa = 'todas';
  let ordem = 'destaques';
  let metalGrade = 'dourado';
  let todas = false;
  const metalDe = (p) => (p.masculino && metalGrade === 'rose' ? 'prateado' : metalGrade);
  function renderCategorias() {
    catBox.innerHTML = CATEGORIAS.map(([k, nome, foto, n]) => `<label class="j-cat"><input type="radio" name="categoria" value="${k}"${k === filtro ? ' checked' : ''}><span>${desenho(J.porId(foto), metalDe(J.porId(foto)))}<strong>${esc(nome)}</strong><small>${n} peças</small></span></label>`).join('');
  }
  $('[data-faixas]').innerHTML = [['todas', 'Todos os valores'], ...Object.entries(J.FAIXAS_PRECO).map(([k, v]) => [k, v.nome])]
    .map(([k, n], i) => `<label class="chip"><input type="radio" name="faixa" value="${k}"${i ? '' : ' checked'}><span>${n}</span></label>`).join('');
  $('[data-ordem]').innerHTML = Object.entries(J.ORDENS).map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
  const cartao = (p, metal) => `<li class="j-card">
      <button class="j-card__abrir" type="button" data-peca="${p.id}" data-metal="${metal}">
        <span class="j-card__joia">${galeria(p, metal)}</span>
        <span class="j-card__tipo">${esc(p.masculino ? 'Para ele' : J.TIPOS[p.tipo].um)}</span>
        <span class="j-card__nome">${esc(p.nome)}</span>
        <span class="j-card__rodape"><span class="j-card__preco">${preco(p.preco)}</span><span class="j-card__metais" aria-label="Em ${p.masculino ? 'dourado e prateado' : 'dourado, prateado e rosé'}">${Object.entries(J.METAIS).filter(([k]) => !(p.masculino && k === 'rose')).map(([k, m]) => `<i style="--m:${m.cor}"${k === metal ? ' class="is-atual"' : ''}></i>`).join('')}</span></span>
      </button>
      <button class="j-card__guardar" type="button" data-guardar="${p.id}" data-metal="${metal}" aria-label="Guardar ${esc(p.nome)} na seleção">♡</button>
    </li>`;
  function renderGrade() {
    const itens = J.ordenar(J.filtrar({ tipo: filtro, faixa }), ordem);
    const resumido = !todas && filtro === 'todos' && faixa === 'todas';
    const visiveis = resumido ? itens.slice(0, 6) : itens;
    grade.innerHTML = visiveis.map((p) => cartao(p, metalDe(p))).join('')
      || '<li class="j-vazio">Nenhuma peça nessa faixa. Tente outro valor ou peça pelo WhatsApp: a loja tem mais modelos.</li>';
    contagem.textContent = resumido ? `Mostrando ${visiveis.length} de ${itens.length} peças` : `${itens.length} ${itens.length === 1 ? 'peça' : 'peças'}`;
    btTodas.hidden = visiveis.length === itens.length;
    btTodas.textContent = `Ver todas as ${itens.length} peças`;
  }
  const btTodas = document.createElement('button');
  btTodas.type = 'button';
  btTodas.className = 'botao botao--fantasma j-ver-todas';
  grade.after(btTodas);
  btTodas.addEventListener('click', () => { todas = true; vibrar(); renderGrade(); });
  catBox.addEventListener('change', (e) => { filtro = e.target.value; vibrar(); renderGrade(); });
  $('[data-faixas]').addEventListener('change', (e) => { faixa = e.target.value; vibrar(); renderGrade(); });
  $('[data-ordem]').addEventListener('change', (e) => { ordem = e.target.value; todas = true; renderGrade(); });
  $('[data-metal-grade]').addEventListener('change', (e) => { metalGrade = e.target.value; vibrar(); renderCategorias(); renderGrade(); });
  renderCategorias();
  renderGrade();

  document.addEventListener('click', (e) => {
    const g = e.target.closest('[data-guardar]');
    if (g) { guardar({ id: g.dataset.guardar, metal: g.dataset.metal || 'dourado' }); g.classList.add('is-guardado'); return; }
    const b = e.target.closest('[data-peca]');
    if (b) abrirPeca(b.dataset.peca, b.dataset.metal, b);
  });

  // ---------- Folha da peça ----------
  const peca = { id: null, metal: 'dourado', letra: '', aro: '' };
  let ultimoAro = '';
  let voltarParaPeca = null;
  const boxPeca = $('[data-peca-corpo]');
  function renderPeca() {
    const p = J.porId(peca.id);
    $('[data-peca-tipo]').textContent = `${J.TIPOS[p.tipo].um} · ${J.ESTILOS[p.estilo].nome.toLowerCase()}`;
    $('[data-peca-nome]').textContent = p.nome;
    const par = J.combinarCom(p);
    const aros = Array.from({ length: 23 }, (_, i) => i + 8);
    boxPeca.innerHTML = `
      <div class="j-peca__joia" data-peca-joia>${galeria(p, peca.metal, peca.letra, true, true)}</div>
      <p class="j-peca__preco">${preco(p.preco)}</p>
      <p class="j-peca__texto">${esc(p.texto)}</p>
      <fieldset class="j-campo"><legend>Cor do metal</legend>
        <div class="j-metais j-metais--claro">${Object.entries(J.METAIS).map(([k, m]) => `<label class="j-metal"><input type="radio" name="metal-peca" value="${k}"${k === peca.metal ? ' checked' : ''}><span style="--m:${m.cor}">${m.nome}</span></label>`).join('')}</div>
      </fieldset>
      ${p.letra ? `<label class="j-campo j-campo--linha"><span>Letra do pingente</span><input class="j-letra" type="text" maxlength="1" autocomplete="off" value="${esc(peca.letra)}" placeholder="A" data-peca-letra></label>` : ''}
      ${p.tamanho ? `<div class="j-campo j-campo--linha"><label for="peca-aro">Aro</label><select id="peca-aro" data-peca-aro><option value="">Não sei ainda</option>${aros.map((a) => `<option${String(a) === String(peca.aro) ? ' selected' : ''}>${a}</option>`).join('')}</select><button class="j-link" type="button" data-abrir="aro">Descobrir o aro</button></div>` : ''}
      ${par ? `<button class="j-par" type="button" data-peca="${par.id}" data-metal="${peca.metal}"><span class="j-par__joia">${desenho(par, peca.metal)}</span><span><small>Complete o conjunto</small><strong>${esc(par.nome)}</strong><small>+ ${preco(par.preco)}</small></span><span aria-hidden="true">→</span></button>` : ''}`;
    $('[data-peca-whats]').href = J.linkWhatsApp(J.mensagemPeca(peca));
  }
  function abrirPeca(id, metal, el) {
    const p = J.porId(id);
    if (!p) return;
    Object.assign(peca, { id, metal: J.METAIS[metal] ? metal : 'dourado', letra: '', aro: p.tamanho ? ultimoAro : '' });
    renderPeca(); vibrar();
    folhas.peca.abrir(el);
  }
  boxPeca.addEventListener('change', (e) => {
    if (e.target.name === 'metal-peca') { peca.metal = e.target.value; vibrar(); renderPeca(); }
    if (e.target.matches('[data-peca-aro]')) { peca.aro = e.target.value; renderPeca(); }
  });
  boxPeca.addEventListener('input', (e) => {
    if (!e.target.matches('[data-peca-letra]')) return;
    peca.letra = e.target.value.toUpperCase().replace(/[^A-ZÀ-Ú]/g, '').slice(0, 1);
    e.target.value = peca.letra;
    const selo = $('[data-peca-joia] .j-foto__letra');
    if (selo) { if (peca.letra) selo.textContent = `Letra ${peca.letra}`; else selo.remove(); }
    else if (peca.letra) $('[data-peca-joia] .j-foto').insertAdjacentHTML('beforeend', `<span class="j-foto__letra">Letra ${esc(peca.letra)}</span>`);
    $('[data-peca-whats]').href = J.linkWhatsApp(J.mensagemPeca(peca));
  });
  $('[data-peca-adicionar]').addEventListener('click', () => guardar({ ...peca }));

  // ---------- Medidor de aro ----------
  const MODOS = {
    diametro: { min: 14, max: 24, passo: 0.1, inicial: 17.8, rotulo: 'Medida por dentro (mm)', como: 'Meça com uma régua a parte de dentro do anel, de um lado ao outro.', calc: J.aroPorDiametro },
    circunferencia: { min: 44, max: 76, passo: 0.5, inicial: 56, rotulo: 'Volta do barbante (mm)', como: 'Passe um barbante em volta do dedo, marque onde se encontra e meça na régua.', calc: J.aroPorCircunferencia },
  };
  let modo = 'diametro';
  const campoAro = $('[data-aro-medida]');
  function renderAro() {
    const m = MODOS[modo];
    const v = Number(campoAro.value);
    $('[data-aro-valor]').textContent = `${String(v).replace('.', ',')} mm`;
    const aro = m.calc(v);
    $('[data-aro-resultado]').textContent = aro ? String(aro) : '–';
    const d = modo === 'diametro' ? v : v / Math.PI;
    $('[data-aro-anel]').style.setProperty('--d', String((d - 13) / 12));
  }
  $('[data-modos-aro]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-modo]');
    if (!b) return;
    modo = b.dataset.modo;
    $$('[data-modo]').forEach((x) => { x.setAttribute('aria-selected', String(x === b)); x.tabIndex = x === b ? 0 : -1; });
    $('#painel-aro').setAttribute('aria-labelledby', b.id);
    const m = MODOS[modo];
    Object.assign(campoAro, { min: m.min, max: m.max, step: m.passo });
    campoAro.value = m.inicial;
    $('[data-aro-rotulo]').textContent = m.rotulo;
    $('[data-aro-como]').textContent = m.como;
    vibrar(); renderAro();
  });
  campoAro.addEventListener('input', renderAro);
  $('[data-aro-usar]').addEventListener('click', () => {
    const aro = MODOS[modo].calc(Number(campoAro.value));
    if (!aro) return;
    ultimoAro = String(aro);
    if (voltarParaPeca) { const id = voltarParaPeca; voltarParaPeca = null; abrirPeca(id, peca.metal); peca.aro = ultimoAro; renderPeca(); }
    else { folhas.aro.dlg.close(); }
    avisar(`Aro ${aro} guardado para os anéis`);
  });
  renderAro();

  // ---------- Presente certo (assistente) ----------
  const assist = $('[data-assist]');
  const saida = $('[data-assist-resultado]');
  const btVoltar = $('[data-assist-voltar]');
  const btAdd = $('[data-assist-adicionar]');
  const opcao = (nome, valor, ic, titulo, desc) => `<label class="opcao"><input type="radio" name="${nome}" value="${valor}"><span><b aria-hidden="true">${icone(ic)}</b><span class="opcao__texto">${esc(titulo)}${desc ? `<small>${esc(desc)}</small>` : ''}</span></span></label>`;
  $('[data-opcoes="para"]').innerHTML = Object.entries(J.PERFIS).map(([k, p]) => opcao('para', k, p.icone, p.nome)).join('');
  $('[data-opcoes="estilo"]').innerHTML = Object.entries(J.ESTILOS).map(([k, e]) => opcao('estilo', k, e.icone, e.nome, e.desc)).join('') +
    opcao('estilo', 'nao-sei', 'estilo-nao-sei', 'Não sei', 'A gente vai no clássico, que é o mais fácil de acertar');
  $('[data-opcoes="impressao"]').innerHTML = Object.entries(J.IMPRESSOES).map(([k, i], n) => opcao('impressao', k, `impressao-${k}`, i.nome, i.desc)).join('');
  let passo = 1;
  let sugestao = null;
  function irPasso(n) {
    passo = n;
    $$('[data-passo]', assist).forEach((f) => { f.hidden = Number(f.dataset.passo) !== n; });
    assist.hidden = n === 4;
    saida.hidden = n !== 4;
    btVoltar.hidden = n === 1;
    btAdd.hidden = n !== 4;
    $('[data-assist-acoes]').classList.toggle('is-vazia', n !== 4);
    $('[data-assist-progresso]').style.width = `${(n / 4) * 100}%`;
    const rol = assist.closest('.folha__rolagem');
    if (rol) rol.scrollTop = 0;
  }
  const valor = (n) => (assist.querySelector(`input[name="${n}"]:checked`) || {}).value;
  const metalPara = () => (valor('para') === 'ele' ? 'prateado' : 'dourado');
  function mini(p, rotulo, extra) {
    if (!p) return '';
    return `<button class="j-opcao-sug" type="button" data-peca="${p.id}" data-metal="${metalPara()}"><span class="j-opcao-sug__joia">${desenho(p, metalPara())}</span><span><small>${rotulo}</small><strong>${esc(p.nome)}</strong><small>${preco(p.preco)}${extra || ''}</small></span></button>`;
  }
  function renderSugestao() {
    sugestao = J.sugerir({ para: valor('para'), estilo: valor('estilo'), impressao: valor('impressao') });
    if (!sugestao) return;
    paraQuem = sugestao.para;
    const r = sugestao.recomendado;
    saida.innerHTML = `
      <div class="j-sug">
        <p class="sugestao__rotulo">Nossa sugestão para ${esc(J.PERFIS[sugestao.para].nome.toLowerCase())}</p>
        <button class="j-sug__principal" type="button" data-peca="${r.id}" data-metal="${metalPara()}">
          <span class="j-sug__joia">${desenho(r, metalPara())}</span>
          <strong>${esc(r.nome)}</strong>
          <span class="j-sug__preco">${preco(r.preco)}</span>
          <span class="j-sug__texto">${esc(r.texto)}</span>
        </button>
        <div class="j-sug__outras">
          ${mini(sugestao.emConta, 'Mais em conta')}
          ${mini(sugestao.inesquecivel, 'Para impressionar', sugestao.diferenca ? ` · +${preco(sugestao.diferenca)}` : '')}
        </div>
        ${sugestao.combina ? mini(sugestao.combina, 'Complete o conjunto', ' a mais') : ''}
        <p class="j-sug__dica"><strong>Dica:</strong> ${esc(sugestao.dica)}</p>
        <button class="refazer" type="button" data-assist-refazer>↺ Refazer</button>
      </div>`;
  }
  assist.addEventListener('change', (e) => {
    vibrar();
    const prox = { para: 2, estilo: 3, impressao: 4 }[e.target.name];
    if (e.target.name === 'para') $('[data-pronome]').textContent = e.target.value === 'ele' ? 'dele' : 'dela';
    if (prox === 4) renderSugestao();
    setTimeout(() => irPasso(prox), semMovimento ? 0 : 200);
  });
  btVoltar.addEventListener('click', () => irPasso(Math.max(1, passo - 1)));
  saida.addEventListener('click', (e) => { if (e.target.closest('[data-assist-refazer]')) { assist.reset(); irPasso(1); } });
  btAdd.addEventListener('click', () => { if (sugestao) guardar({ id: sugestao.recomendado.id, metal: metalPara() }); });
  irPasso(1);

  // Bolhas "Para quem é?" abrem o assistente já no passo 2.
  $('[data-bolhas]').innerHTML = Object.entries(J.PERFIS).map(([k, p]) => `<button class="j-bolha" type="button" data-para="${k}"><b aria-hidden="true">${icone(p.icone)}</b>${esc(p.nome)}</button>`).join('');
  $('[data-bolhas]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-para]');
    if (!b) return;
    assist.reset();
    const r = assist.querySelector(`input[name="para"][value="${b.dataset.para}"]`);
    r.checked = true;
    $('[data-pronome]').textContent = b.dataset.para === 'ele' ? 'dele' : 'dela';
    vibrar();
    folhas.presente.abrir(b);
    irPasso(2);
  });

  // ---------- Combina com os óculos ----------
  const boxArm = $('[data-armacoes]');
  boxArm.innerHTML = Object.entries(J.ARMACOES_COR).map(([k, a]) => `<label class="j-armacao"><input type="radio" name="armacao" value="${k}"><span><picture><source type="image/avif" srcset="${IMG}icones/armacao-${k}-240w.avif"><img src="${IMG}icones/armacao-${k}-240w.webp" width="240" height="102" alt="" loading="lazy" decoding="async"></picture>${esc(a.nome)}</span></label>`).join('');
  const resComb = $('[data-combina-resultado]');
  boxArm.addEventListener('change', (e) => {
    const c = J.combinarArmacao(e.target.value);
    vibrar();
    resComb.innerHTML = `
      <p class="j-comb__metal"><span class="j-comb__amostra" style="--m:${J.METAIS[c.metal].cor}"></span>Metal sugerido: <strong>${esc(c.metalNome)}</strong></p>
      <p class="j-comb__texto">${esc(c.texto)}</p>
      <ul class="trilho j-comb__pecas">${c.pecas.map((p) => `<li><button type="button" class="j-comb__peca" data-peca="${p.id}" data-metal="${c.metal}">${desenho(p, c.metal)}<span>${esc(p.nome)}</span></button></li>`).join('')}</ul>`;
  });

  // ---------- Cartas de dica ----------
  $$('[data-carta]').forEach((li) => {
    const b = $('.j-carta__virar', li);
    const acao = $('.j-carta__acao', li);
    b.addEventListener('click', () => {
      const virada = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(virada));
      li.classList.toggle('is-virada', virada);
      if (acao) acao.hidden = !virada;
      vibrar();
    });
  });

  // ---------- Links diretos ----------
  const doHash = () => { const n = location.hash.slice(1); if (folhas[n]) folhas[n].abrir(); };
  window.addEventListener('hashchange', doHash);
  doHash();
})();
