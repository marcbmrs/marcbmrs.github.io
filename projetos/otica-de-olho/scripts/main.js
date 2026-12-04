(function () {
  const O = window.OticaDeOlho;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const vibrar = () => { try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) { /* sem vibração */ } };

  // ---------- WhatsApp ----------
  const MSG_GERAL = 'Olá, Ótica D\'Olho! Vim pelo site e quero um orçamento de óculos.';
  $$('[data-whats="geral"]').forEach((a) => { a.href = O.linkWhatsApp(MSG_GERAL); });
  $$('[data-whats="comparar"]').forEach((a) => { a.href = O.linkWhatsApp('Olá, Ótica D\'Olho! Já tenho um orçamento de outra ótica e queria comparar. Vou mandar a receita e o orçamento.'); });
  $$('[data-whats="vitrine"]').forEach((a) => { a.href = O.linkWhatsApp('Olá, Ótica D\'Olho! Vi a vitrine no site. Podem me mandar fotos de outros modelos de armação?'); });

  // ---------- Status, horários e relógio ----------
  function atualizarTempo() {
    const agora = new Date();
    const st = O.statusLoja(agora);
    $('[data-status]').classList.toggle('is-aberto', st.aberto);
    $('[data-status-texto]').textContent = st.texto;

    const { dia, min } = O.horaLocal(agora);
    $$('[data-horarios] tr').forEach((tr) => tr.classList.toggle('is-hoje', tr.dataset.dias.split(',').map(Number).includes(dia)));

    const p = O.prontoAte(agora);
    $('[data-pronto-hora]').textContent = p.hora;
    $('[data-pronto-texto]').textContent = p.texto;
    $('#titulo-relogio').textContent = p.hoje ? 'Vindo agora, pronto às' : 'Próxima retirada a partir das';

    // Ponteiros mostram a hora em que o óculos fica pronto.
    const [hh, mm] = p.hora.replace('h', ':').split(':').map((n) => Number(n || 0));
    $('[data-ponteiro-h]').style.transform = `rotate(${((hh % 12) + mm / 60) * 30}deg)`;
    $('[data-ponteiro-m]').style.transform = `rotate(${mm * 6}deg)`;
    const falta = p.hoje ? 1 : Math.max(0, ((hh * 60 + mm) - min) / 60) / 24;
    $('[data-relogio-progresso]').style.strokeDashoffset = String(326.7 * (1 - Math.min(1, falta)));
  }
  setTimeout(atualizarTempo, 80);
  setInterval(atualizarTempo, 30000);

  // ---------- Título que fica nítido ----------
  const nit = $('[data-nitidez]');
  const botaoVisao = $('[data-alternar-visao]');
  const estado = { x: 0, y: 0, r: 0, comOculos: true, anim: 0 };
  const aplicar = () => {
    nit.style.setProperty('--x', `${estado.x}px`);
    nit.style.setProperty('--y', `${estado.y}px`);
    nit.style.setProperty('--r', `${estado.r}px`);
  };
  function animar(alvo, duracao, aoTerminar) {
    cancelAnimationFrame(estado.anim);
    if (semMovimento) { Object.assign(estado, alvo); aplicar(); if (aoTerminar) aoTerminar(); return; }
    const ini = { x: estado.x, y: estado.y, r: estado.r };
    const t0 = performance.now();
    const passo = (t) => {
      const k = Math.min(1, (t - t0) / duracao);
      const e = 1 - Math.pow(1 - k, 3);
      for (const c of Object.keys(alvo)) estado[c] = ini[c] + (alvo[c] - ini[c]) * e;
      aplicar();
      if (k < 1) estado.anim = requestAnimationFrame(passo);
      else if (aoTerminar) aoTerminar();
    };
    estado.anim = requestAnimationFrame(passo);
  }
  const raioLente = () => Math.max(46, Math.min(80, nit.offsetWidth * 0.16));
  const raioTotal = () => Math.hypot(nit.offsetWidth, nit.offsetHeight) + 20;
  function colocarOculos() {
    estado.comOculos = true;
    botaoVisao.setAttribute('aria-pressed', 'true');
    $('[data-alternar-rotulo]').textContent = 'Com óculos';
    animar({ r: raioTotal() }, 700, () => nit.classList.add('is-sem-lente'));
  }
  function tirarOculos() {
    estado.comOculos = false;
    botaoVisao.setAttribute('aria-pressed', 'false');
    $('[data-alternar-rotulo]').textContent = 'Sem óculos · passe o dedo';
    nit.classList.add('is-ativa');
    nit.classList.remove('is-sem-lente');
    estado.x = nit.offsetWidth * 0.3; estado.y = nit.offsetHeight * 0.5;
    animar({ r: raioLente() }, 400);
  }
  if (!semMovimento) {
    nit.classList.add('is-ativa');
    Object.assign(estado, { x: -40, y: nit.offsetHeight * 0.3, r: raioLente() }); aplicar();
    setTimeout(() => animar({ x: nit.offsetWidth * 0.55, y: nit.offsetHeight * 0.65 }, 1300, colocarOculos), 350);
  }
  botaoVisao.addEventListener('click', () => (estado.comOculos ? tirarOculos() : colocarOculos()));
  const mover = (ev) => {
    if (estado.comOculos) return;
    const caixa = nit.getBoundingClientRect();
    cancelAnimationFrame(estado.anim);
    estado.x = ev.clientX - caixa.left; estado.y = ev.clientY - caixa.top; estado.r = raioLente();
    aplicar();
  };
  nit.addEventListener('pointermove', mover);
  nit.addEventListener('pointerdown', mover);

  // ---------- Folhas: janela no desktop, painel de baixo no celular (fecha arrastando) ----------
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
      document.body.classList.remove('folha-aberta');
      marcarAba(null);
      if (location.hash === `#${nome}`) history.replaceState(null, '', location.pathname + location.search);
      if (origem && document.contains(origem)) origem.focus({ preventScroll: true });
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
    folhas[b.dataset.abrir].abrir(b);
  });
  $('[data-aba="inicio"]').addEventListener('click', () => marcarAba(null));

  // ---------- Teste de lente em passos ----------
  const quiz = $('[data-quiz]');
  const saidaQuiz = $('[data-quiz-resultado]');
  const btVer = $('[data-quiz-ver]');
  const btWhatsQuiz = $('[data-quiz-whats]');
  const btVoltar = $('[data-quiz-voltar]');
  const acoesQuiz = $('[data-quiz-acoes]');
  let passoQuiz = 1;
  function irPasso(n) {
    passoQuiz = n;
    $$('[data-passo]', quiz).forEach((f) => { f.hidden = Number(f.dataset.passo) !== n; });
    quiz.hidden = n === 3;
    saidaQuiz.hidden = n !== 3;
    btVoltar.hidden = n === 1;
    btVer.hidden = n !== 2;
    btWhatsQuiz.hidden = n !== 3;
    acoesQuiz.classList.toggle('is-vazia', n === 1);
    $('[data-quiz-progresso]').style.width = `${(n / 3) * 100}%`;
    const rolagem = quiz.closest('.folha__rolagem');
    if (rolagem) rolagem.scrollTop = 0;
  }
  function renderQuiz() {
    const perfil = (quiz.querySelector('input[name="perfil"]:checked') || {}).value;
    const usos = $$('input[name="usos"]:checked', quiz).map((i) => i.value);
    const rec = O.recomendarLente({ perfil, usos });
    if (!rec) return;
    saidaQuiz.innerHTML = `
      <div class="sugestao">
        <p class="sugestao__rotulo">Ponto de partida para a conversa na loja</p>
        <h3>${esc(rec.base.nome)}</h3>
        <p>${esc(rec.base.texto)}</p>
        <ul class="sugestao__lista">
          ${rec.tratamentos.map((t) => `<li><strong>+ ${esc(t.nome)}</strong><span>${esc(t.texto)}</span></li>`).join('')}
        </ul>
        ${rec.extra ? `<p class="extra"><strong>${esc(rec.extra.nome)}:</strong> ${esc(rec.extra.texto)}</p>` : ''}
        <p class="prazo ${rec.prazo.rapido ? 'prazo--rapido' : 'prazo--encomenda'}"><span class="prazo__icone" aria-hidden="true"><img src="assets/images/icones/${rec.prazo.rapido ? 'prazo-rapido' : 'prazo-encomenda'}-160w.webp" width="160" height="160" alt=""></span>${esc(rec.prazo.texto)}</p>
        <button class="refazer" type="button" data-quiz-refazer>↺ Refazer o teste</button>
      </div>`;
    btWhatsQuiz.href = O.linkWhatsApp(O.mensagemLente(rec));
  }
  quiz.addEventListener('change', (e) => {
    if (e.target.name === 'perfil') { vibrar(); setTimeout(() => irPasso(2), semMovimento ? 0 : 180); }
  });
  btVer.addEventListener('click', () => { renderQuiz(); irPasso(3); });
  btVoltar.addEventListener('click', () => irPasso(Math.max(1, passoQuiz - 1)));
  saidaQuiz.addEventListener('click', (e) => {
    if (!e.target.closest('[data-quiz-refazer]')) return;
    quiz.reset();
    irPasso(1);
  });
  irPasso(1);

  // ---------- Leitor de receita ----------
  const formRx = $('[data-receita]');
  const saidaRx = $('[data-receita-resultado]');
  const btWhatsRx = $('[data-receita-whats]');
  const VAZIO_RX = saidaRx.innerHTML;
  function renderReceita() {
    const v = (n) => formRx.elements[n].value;
    for (const n of ['od-esf', 'od-cil', 'oe-esf', 'oe-cil', 'adicao']) {
      formRx.elements[n].setAttribute('aria-invalid', String(Number.isNaN(O.lerNumero(v(n)))));
    }
    const res = O.lerReceita({ od: { esf: v('od-esf'), cil: v('od-cil') }, oe: { esf: v('oe-esf'), cil: v('oe-cil') }, adicao: v('adicao') });
    btWhatsRx.setAttribute('aria-disabled', String(!res.valido));
    btWhatsRx.href = O.linkWhatsApp(O.mensagemReceita(res));
    if (res.vazio) { saidaRx.innerHTML = VAZIO_RX; return; }
    if (!res.valido) { saidaRx.innerHTML = `<ul class="leitura__erros">${res.erros.map((e) => `<li>${esc(e)}</li>`).join('')}</ul>`; return; }
    const extras = [];
    if (res.lenteFina) extras.push('Seu grau pede atenção à espessura: lentes de índice mais alto deixam o óculos mais fino e leve.');
    if (res.multifocal) extras.push('Com adição, dá para fazer óculos só de leitura ou multifocal (longe e perto juntos).');
    saidaRx.innerHTML = `
      <div class="leitura__itens">
        ${res.itens.map((i) => `<article class="condicao"><h3>${esc(i.titulo)}${i.grau ? ` <span class="grau grau--${i.grau}">${i.grau}</span>` : ''}</h3><p>${esc(i.texto)}</p></article>`).join('')}
      </div>
      ${extras.map((e) => `<p class="leitura__extra">${esc(e)}</p>`).join('')}`;
  }
  formRx.addEventListener('input', renderReceita);
  $('[data-receita-exemplo]').addEventListener('click', () => {
    const ex = { 'od-esf': '-2,25', 'od-cil': '-0,75', 'oe-esf': '-1,75', 'oe-cil': '-0,50', adicao: '' };
    for (const [n, val] of Object.entries(ex)) formRx.elements[n].value = val;
    renderReceita();
  });

  // ---------- Provador de armação ----------
  const FORMAS = {
    oval: 'M100 20C150 20 172 70 170 120C168 175 140 222 100 222C60 222 32 175 30 120C28 70 50 20 100 20Z',
    redondo: 'M100 30C154 30 180 72 180 124C180 180 146 218 100 218C54 218 20 180 20 124C20 72 46 30 100 30Z',
    quadrado: 'M100 24C150 24 170 40 172 90L172 164C172 202 150 220 100 220C50 220 28 202 28 164L28 90C30 40 50 24 100 24Z',
    coracao: 'M100 22C158 22 180 60 178 104C176 150 140 200 100 224C60 200 24 150 22 104C20 60 42 22 100 22Z',
  };
  const LENTE = {
    retangular: '<rect x="47" y="98" width="48" height="30" rx="7"/>',
    quadrada: '<rect x="47" y="90" width="48" height="42" rx="5"/>',
    redonda: '<circle cx="72" cy="112" r="23"/>',
    gatinho: '<path d="M44 90L94 100Q97 103 95 113Q90 132 70 132Q52 132 48 114Z"/>',
    aviador: '<path d="M48 100Q72 92 95 100Q97 124 82 135Q66 142 54 130Q45 118 48 100Z"/>',
    oval: '<ellipse cx="72" cy="112" rx="25" ry="17"/>',
  };
  const desenharArmacao = (id) => {
    const ponte = id === 'aviador' ? '<path d="M95 101q5-4 10 0M90 96h20" fill="none"/>' : '<path d="M95 108q5-6 10 0" fill="none"/>';
    return `${LENTE[id]}<g transform="translate(200 0) scale(-1 1)">${LENTE[id]}</g>${ponte}<path d="M47 104L24 98M153 104L176 98" fill="none"/>`;
  };
  const boxRostos = $('[data-rostos]');
  const boxArmacoes = $('[data-armacoes]');
  const desenho = $('[data-armacao-desenho]');
  const linkArmacao = $('[data-whats="armacao"]');
  const prov = { rosto: 'oval', armacao: 'quadrada' };
  boxRostos.innerHTML = Object.entries(O.ROSTOS).map(([id, r]) => `<label class="chip"><input type="radio" name="rosto" value="${id}"><span>${esc(r.nome)}</span></label>`).join('');
  boxArmacoes.innerHTML = Object.entries(O.ARMACOES).map(([id, nome]) => `<label class="chip" data-armacao="${id}"><input type="radio" name="armacao" value="${id}"><span>${esc(nome)}</span></label>`).join('');
  function renderProvador(trocou) {
    const r = O.ROSTOS[prov.rosto];
    $('[data-rosto-forma]').setAttribute('d', FORMAS[prov.rosto]);
    $('[data-rosto-dica]').innerHTML = `<strong>${esc(r.nome)}:</strong> ${esc(r.dica)}`;
    $$('[data-armacao]', boxArmacoes).forEach((el) => el.classList.toggle('is-sugerida', r.armacoes.includes(el.dataset.armacao)));
    boxRostos.querySelector(`input[value="${prov.rosto}"]`).checked = true;
    boxArmacoes.querySelector(`input[value="${prov.armacao}"]`).checked = true;
    desenho.innerHTML = desenharArmacao(prov.armacao);
    if (trocou && !semMovimento) {
      desenho.classList.remove('is-trocando');
      void desenho.getBBox();
      desenho.classList.add('is-trocando');
    }
    linkArmacao.href = O.linkWhatsApp(O.mensagemArmacao(prov.rosto, prov.armacao));
  }
  boxRostos.addEventListener('change', (e) => { prov.rosto = e.target.value; prov.armacao = O.ROSTOS[prov.rosto].armacoes[0]; vibrar(); renderProvador(true); });
  boxArmacoes.addEventListener('change', (e) => { prov.armacao = e.target.value; vibrar(); renderProvador(true); });
  renderProvador(false);

  // Vitrine → provador com o estilo da foto.
  $('[data-vitrine]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-estilo]');
    if (!b || !O.ARMACOES[b.dataset.estilo]) return;
    prov.armacao = b.dataset.estilo;
    vibrar();
    folhas.provador.abrir(b);
    renderProvador(true);
  });

  // ---------- Catálogo de armações (modelos de exemplo) ----------
  const caGrade = $('[data-ca-grade]');
  const caRosto = $('[data-ca-rosto]');
  const ca = { filtro: 'todas', rosto: '', todas: false };
  const fotoArmacao = (a, cedo) => `<picture><source type="image/avif" srcset="assets/images/armacoes/${a.id}-480w.avif"><img src="assets/images/armacoes/${a.id}-480w.webp" width="480" height="480" alt="${esc(a.nome)}, modelo ilustrativo"${cedo ? '' : ' loading="lazy"'} decoding="async"></picture>`;
  $('[data-ca-filtros]').innerHTML = Object.entries(O.FILTROS_ARMACAO).map(([k, n], i) => `<label class="chip"><input type="radio" name="ca-filtro" value="${k}"${i ? '' : ' checked'}><span>${n}</span></label>`).join('');
  caRosto.insertAdjacentHTML('beforeend', Object.entries(O.ROSTOS).map(([k, r]) => `<option value="${k}">${r.nome}</option>`).join(''));
  const caBotaoTodas = document.createElement('button');
  caBotaoTodas.type = 'button';
  caBotaoTodas.className = 'botao botao--fantasma ca-ver-todas';
  caGrade.after(caBotaoTodas);
  function renderCatalogoArmacoes() {
    const itens = O.filtrarArmacoes({ filtro: ca.filtro, rosto: ca.rosto });
    const visiveis = ca.todas || ca.filtro !== 'todas' || ca.rosto ? itens : itens.slice(0, 4);
    caGrade.innerHTML = visiveis.map((a) => `<li class="ca-card"><button type="button" class="ca-card__abrir" data-ca-armacao="${a.id}">
        <span class="ca-card__foto">${fotoArmacao(a)}</span>
        <span class="ca-card__rotulo">${a.tipo === 'sol' ? 'Sol · ' : ''}${esc(O.rotuloPublico(a))} · ${esc(O.ARMACOES[a.formato])}</span>
        <span class="ca-card__nome">${esc(a.nome)}</span>
      </button></li>`).join('') || '<li class="ca-vazio">Nenhum modelo de exemplo nessa combinação. Peça fotos pelo WhatsApp: a loja tem muito mais armações.</li>';
    const rosto = O.ROSTOS[ca.rosto];
    $('[data-ca-contagem]').textContent = (visiveis.length < itens.length ? `Mostrando ${visiveis.length} de ${itens.length} modelos` : `${itens.length} ${itens.length === 1 ? 'modelo' : 'modelos'}`) + (rosto ? ` que ${itens.length === 1 ? 'valoriza' : 'valorizam'} o rosto ${rosto.nome.toLowerCase()}` : '');
    caBotaoTodas.hidden = visiveis.length === itens.length;
    caBotaoTodas.textContent = `Ver os ${itens.length} modelos`;
  }
  $('[data-ca-filtros]').addEventListener('change', (e) => { ca.filtro = e.target.value; vibrar(); renderCatalogoArmacoes(); });
  caRosto.addEventListener('change', () => { ca.rosto = caRosto.value; renderCatalogoArmacoes(); });
  caBotaoTodas.addEventListener('click', () => { ca.todas = true; vibrar(); renderCatalogoArmacoes(); });
  renderCatalogoArmacoes();

  const caCorpo = $('[data-ca-corpo]');
  caGrade.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ca-armacao]');
    const a = b && O.armacaoPorId(b.dataset.caArmacao);
    if (!a) return;
    const rostos = O.rostosDoFormato(a.formato).map((r) => O.ROSTOS[r].nome.toLowerCase());
    $('[data-ca-rotulo]').textContent = `${a.tipo === 'sol' ? 'Óculos de sol' : 'Armação de grau'} · ${O.rotuloPublico(a)}`;
    $('[data-ca-nome]').textContent = a.nome;
    caCorpo.innerHTML = `
      <div class="ca-ficha">
        <div class="ca-ficha__foto">${fotoArmacao(a, true)}</div>
        <dl class="ca-ficha__dados">
          <div><dt>Formato</dt><dd>${esc(O.ARMACOES[a.formato])}</dd></div>
          <div><dt>Material</dt><dd>${esc(a.material)}</dd></div>
          <div><dt>Valoriza o rosto</dt><dd>${esc(rostos.join(', ').replace(/, ([^,]*)$/, ' e $1'))}</dd></div>
        </dl>
        ${a.tipo === 'sol' ? '<p class="ca-ficha__dica">Usa óculos de grau? Pergunte à loja se esse modelo pode ser feito com a sua receita.</p>' : '<p class="ca-ficha__dica">Na loja, a armação é ajustada no seu rosto e montada com a lente do seu grau.</p>'}
        <div class="ca-ficha__acoes">
          <a class="botao botao--whats" href="${O.linkWhatsApp(O.mensagemModeloArmacao(a.id))}" target="_blank" rel="noopener">Pedir fotos e valor</a>
          <button class="botao botao--fantasma" type="button" data-ca-provar="${a.formato}">Experimentar o formato</button>
        </div>
        <p class="ca-aviso">Modelo ilustrativo desta prévia, não é um produto da loja.</p>
      </div>`;
    vibrar();
    folhas.armacao.abrir(b);
  });
  caCorpo.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ca-provar]');
    if (!b) return;
    prov.armacao = b.dataset.caProvar;
    vibrar();
    folhas.provador.abrir(b);
    renderProvador(true);
  });

  // ---------- Abas da loja ----------
  const abasLoja = $$('[data-abas-loja] [role="tab"]');
  function selecionar(aba) {
    abasLoja.forEach((a) => {
      const sel = a === aba;
      a.setAttribute('aria-selected', String(sel));
      a.tabIndex = sel ? 0 : -1;
      $(`#${a.getAttribute('aria-controls')}`).hidden = !sel;
    });
  }
  abasLoja.forEach((a, i) => {
    a.addEventListener('click', () => selecionar(a));
    a.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      const prox = abasLoja[(i + d + abasLoja.length) % abasLoja.length];
      selecionar(prox); prox.focus();
    });
  });

  // ---------- Joias: leque de fotos que gira sozinho ----------
  (function () {
    const palco = $('[data-vj-palco]');
    if (!palco) return;
    const pecas = $$('[data-vj-peca]', palco);
    const POS = ['is-frente', 'is-direita', 'is-saindo', 'is-esquerda'];
    let atual = 0;
    function mostrar(i) {
      atual = (i + pecas.length) % pecas.length;
      pecas.forEach((f, j) => {
        const d = (j - atual + pecas.length) % pecas.length;
        f.classList.remove(...POS);
        // frente, a próxima à direita, a anterior à esquerda; as demais esperam escondidas.
        if (d === 0) f.classList.add('is-frente');
        else if (d === 1) f.classList.add('is-direita');
        else if (d === pecas.length - 1) f.classList.add('is-esquerda');
        else f.classList.add('is-saindo');
        f.setAttribute('aria-hidden', String(d !== 0));
      });
    }
    // As fotos da frente e dos lados aparecem logo; as outras carregam quando a seção chega perto.
    mostrar(0);
    let timer = null;
    let naTela = !('IntersectionObserver' in window);
    const parar = () => { clearInterval(timer); timer = null; };
    const girar = () => { if (naTela && !document.hidden && !semMovimento && !timer) timer = setInterval(() => mostrar(atual + 1), 3200); };
    $('[data-vj-proxima]', palco).addEventListener('click', () => { parar(); mostrar(atual + 1); vibrar(); girar(); });
    const trilho = $('[data-vj-trilho]');
    if (trilho && !semMovimento) {
      $$('li', trilho).forEach((li) => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); trilho.append(c); });
      trilho.classList.add('is-rolando');
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => {
        naTela = e.isIntersecting;
        if (e.isIntersecting) { pecas.forEach((f) => { const img = $('img', f); img.loading = 'eager'; }); girar(); } else parar();
      }, { rootMargin: '200px 0px' }).observe(palco);
    } else girar();
    document.addEventListener('visibilitychange', () => (document.hidden ? parar() : girar()));
  })();

  // ---------- Link direto: #lente, #receita, #provador abrem a folha ----------
  const doHash = () => { const n = location.hash.slice(1); if (folhas[n]) folhas[n].abrir(); };
  window.addEventListener('hashchange', doHash);
  doHash();
})();
