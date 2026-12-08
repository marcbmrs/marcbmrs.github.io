/* Interações da prévia. Regras puras ficam em scripts/logica.js */
(function () {
  const L = window.BlancheLogica;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const movimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(t) { return String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  const icone = (id, classe) => '<svg class="' + (classe || 'ic') + '" aria-hidden="true"><use href="#i-' + id + '"/></svg>';
  function vibrar() { if (navigator.vibrate && !movimentoReduzido) navigator.vibrate(8); }

  // ---------- Status e horários ----------
  function atualizarTempo() {
    const agora = new Date();
    const s = L.statusClinica(agora);
    $$('[data-status]').forEach((el) => {
      el.classList.toggle('is-aberto', s.aberto);
      $('[data-status-texto]', el).textContent = s.texto;
    });
    $('[data-horarios]').innerHTML = L.semana(agora).map((d) =>
      '<li' + (d.hoje ? ' class="is-hoje" aria-current="date"' : '') + '><span>' + d.dia + (d.hoje ? ' <em>hoje</em>' : '') + '</span><span>' + d.horas + '</span></li>'
    ).join('');
  }

  // ---------- Links de WhatsApp com mensagem ----------
  function iniciarWhats() {
    $$('[data-whats="geral"]').forEach((a) => { a.href = L.linkWhatsApp(L.mensagemGeral()); });
  }

  // ---------- Regiões e procedimentos ----------
  function renderRegioes() {
    $('[data-regioes]').innerHTML = L.REGIOES.map((r) =>
      '<li><button class="regiao" type="button" data-regiao="' + r.id + '">' + icone(r.icone, 'regiao__ic') + '<span>' + esc(r.nome) + '</span></button></li>'
    ).join('');
    $$('[data-regiao]').forEach((b) => b.addEventListener('click', () => { vibrar(); abrirAvaliacao(b.dataset.regiao); }));
  }

  function renderProcedimentos() {
    $('[data-procedimentos]').innerHTML = L.PROCEDIMENTOS.map((p, i) =>
      '<li><button class="proc" type="button" data-proc="' + p.id + '">' +
      '<span class="proc__num">' + String(i + 1).padStart(2, '0') + '</span>' +
      icone(p.icone, 'proc__ic') +
      '<strong class="proc__nome">' + esc(p.nome) + '</strong>' +
      '<span class="proc__curto">' + esc(p.curto) + '</span>' +
      '<span class="proc__mais">Saber mais ' + icone('seta') + '</span>' +
      '</button></li>'
    ).join('');
    $$('[data-proc]').forEach((b) => b.addEventListener('click', () => abrirProcedimento(b.dataset.proc)));
  }

  function abrirProcedimento(id) {
    const p = L.PROCEDIMENTOS.find((x) => x.id === id);
    if (!p) return;
    $('[data-procedimento]').innerHTML =
      icone(p.icone, 'folha__icone') +
      '<p class="sobretitulo">Procedimento</p>' +
      '<h2 class="folha__titulo" id="procedimento-titulo">' + esc(p.nome) + '</h2>' +
      '<p class="folha__sub">' + esc(p.texto) + '</p>' +
      '<ul class="pontos">' + p.pontos.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul>' +
      '<p class="nota-legal">A indicação é sempre feita na avaliação, conforme o seu rosto.</p>' +
      '<div class="folha__rodape">' +
      '<a class="botao botao--ouro" href="' + esc(L.linkWhatsApp(L.mensagemProcedimento(p.id))) + '" target="_blank" rel="noopener">' + icone('whats') + ' Perguntar sobre ' + esc(p.nome.toLowerCase()) + '</a>' +
      '</div>';
    abrirFolha($('[data-folha-procedimento]'));
  }

  function renderCursos() {
    $('[data-cursos]').innerHTML = L.CURSOS.map((c) =>
      '<li class="curso"><div><strong>' + esc(c.nome) + '</strong><p>' + esc(c.texto) + '</p></div>' +
      '<a class="botao botao--linha botao--pequeno" href="' + esc(L.linkWhatsApp(L.mensagemCurso(c.id))) + '" target="_blank" rel="noopener">' + icone('whats') + ' Próxima turma</a></li>'
    ).join('');
  }

  // ---------- Assistente "O que você quer realçar?" ----------
  const est = { passo: 0, regiao: null, objetivo: null, experiencia: null };
  const PASSOS = [
    { chave: 'regiao', titulo: 'O que você quer realçar?', sub: 'Escolha o que mais chama a sua atenção. Não precisa saber o nome do procedimento.', lista: () => L.REGIOES, icones: true },
    { chave: 'objetivo', titulo: 'O que você espera?', sub: 'Isso ajuda a equipe a entender o seu momento.', lista: () => L.OBJETIVOS },
    { chave: 'experiencia', titulo: 'Já fez algum procedimento?', sub: 'Sem certo ou errado: é só para a conversa começar do ponto certo.', lista: () => L.EXPERIENCIAS }
  ];

  function abrirAvaliacao(regiao) {
    Object.assign(est, { passo: regiao ? 1 : 0, regiao: regiao || null, objetivo: null, experiencia: null });
    renderAssistente();
    abrirFolha($('[data-folha-avaliacao]'));
  }

  function renderAssistente() {
    const raiz = $('[data-assistente]');
    $('[data-progresso]').style.transform = 'scaleX(' + ((est.passo + 1) / 4) + ')';
    if (est.passo >= PASSOS.length) return renderResultado(raiz);
    const p = PASSOS[est.passo];
    raiz.innerHTML =
      '<p class="sobretitulo">Passo ' + (est.passo + 1) + ' de 3</p>' +
      '<h2 class="folha__titulo" id="avaliacao-titulo" tabindex="-1">' + p.titulo + '</h2>' +
      '<p class="folha__sub">' + p.sub + '</p>' +
      '<div class="opcoes' + (p.icones ? ' opcoes--icones' : '') + '">' +
      p.lista().map((o) => '<button type="button" class="opcao' + (est[p.chave] === o.id ? ' is-escolhida' : '') + '" data-opcao="' + o.id + '">' +
        (o.icone ? icone(o.icone, 'opcao__ic') : '') + '<span>' + esc(o.nome) + '</span></button>').join('') +
      '</div>' +
      (est.passo > 0 ? '<button type="button" class="voltar" data-voltar>' + icone('voltar') + ' Voltar</button>' : '');
    $$('[data-opcao]', raiz).forEach((b) => b.addEventListener('click', () => {
      vibrar();
      est[p.chave] = b.dataset.opcao;
      est.passo++;
      renderAssistente();
    }));
    const v = $('[data-voltar]', raiz);
    if (v) v.addEventListener('click', () => { est.passo--; renderAssistente(); });
    focarTitulo(raiz);
  }

  function renderResultado(raiz) {
    const r = L.resultadoAvaliacao(est.regiao, est.objetivo, est.experiencia);
    raiz.innerHTML =
      '<p class="sobretitulo">Sua avaliação</p>' +
      '<h2 class="folha__titulo" id="avaliacao-titulo" tabindex="-1">Vamos conversar sobre<br><em>' + esc(r.titulo) + '</em></h2>' +
      '<div class="resumo">' +
      '<span>' + esc(r.regiao.nome) + '</span><span>' + esc(r.objetivo.nome) + '</span><span>' + esc(r.experiencia.nome) + '</span>' +
      '</div>' +
      (r.principal ? '<div class="resultado-principal">' + icone(r.principal.icone, 'resultado-principal__ic') + '<div><strong>' + esc(r.principal.nome) + '</strong><p>' + esc(r.principal.texto) + '</p></div></div>' : '') +
      (r.combina.length ? '<p class="rotulo">Pode entrar na mesma conversa</p><ul class="combina">' + r.combina.map((c) => '<li>' + icone(c.icone, 'combina__ic') + '<span><strong>' + esc(c.nome) + '</strong> ' + esc(c.curto) + '</span></li>').join('') + '</ul>' : '') +
      '<ul class="dicas">' + r.dicas.map((d) => '<li>' + esc(d) + '</li>').join('') + '</ul>' +
      '<details class="previa-msg"><summary>Ver a mensagem que vai pelo WhatsApp</summary><pre>' + esc(r.mensagem) + '</pre></details>' +
      '<button type="button" class="voltar" data-recomecar>' + icone('voltar') + ' Refazer</button>' +
      '<div class="folha__rodape">' +
      '<a class="botao botao--ouro" href="' + esc(L.linkWhatsApp(r.mensagem)) + '" target="_blank" rel="noopener">' + icone('whats') + ' Agendar minha avaliação</a>' +
      '<p class="folha__nota">Nada é enviado sem o seu toque. A mensagem abre pronta no WhatsApp da clínica.</p>' +
      '</div>';
    $('[data-recomecar]', raiz).addEventListener('click', () => abrirAvaliacaoDeNovo());
    focarTitulo(raiz);
  }
  function abrirAvaliacaoDeNovo() { Object.assign(est, { passo: 0, regiao: null, objetivo: null, experiencia: null }); renderAssistente(); }

  function focarTitulo(raiz) {
    const t = $('#avaliacao-titulo', raiz);
    const folha = $('[data-folha-avaliacao]');
    if (folha.open && t) { folha.scrollTop = 0; t.focus({ preventScroll: true }); }
  }

  // ---------- Folhas (dialog) ----------
  const pilhaFoco = [];
  function abrirFolha(d) {
    if (d.open) return;
    pilhaFoco.push(document.activeElement);
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    d.scrollTop = 0;
    document.documentElement.classList.add('com-folha');
  }
  function fecharFolha(d) {
    if (!d.open) return;
    const fim = () => { d.classList.remove('is-saindo'); if (typeof d.close === 'function') d.close(); else { d.removeAttribute('open'); d.dispatchEvent(new Event('close')); } };
    if (movimentoReduzido) return fim();
    d.classList.add('is-saindo');
    setTimeout(fim, 200);
  }
  function iniciarFolhas() {
    $$('dialog.folha').forEach((d) => {
      d.addEventListener('cancel', (e) => { e.preventDefault(); fecharFolha(d); });
      // Limpeza única para todos os jeitos de fechar.
      d.addEventListener('close', () => {
        if (!$$('dialog.folha').some((x) => x.open)) document.documentElement.classList.remove('com-folha');
        if (location.hash && ['#avaliacao', '#cursos'].includes(location.hash)) history.replaceState(null, '', location.pathname + location.search);
        const o = pilhaFoco.pop();
        if (o && document.contains(o)) o.focus({ preventScroll: true });
      });
      d.addEventListener('click', (e) => {
        if (e.target === d) {
          const r = d.getBoundingClientRect();
          if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right || e.clientY > r.bottom) fecharFolha(d);
        }
        if (e.target.closest('[data-fechar]')) fecharFolha(d);
      });
      // Arrastar a pega para baixo fecha, como nos apps.
      let y0 = null, dy = 0;
      d.addEventListener('touchstart', (e) => { if (d.scrollTop <= 0) { y0 = e.touches[0].clientY; dy = 0; } }, { passive: true });
      d.addEventListener('touchmove', (e) => {
        if (y0 == null) return;
        dy = e.touches[0].clientY - y0;
        if (dy > 0) d.style.transform = 'translateY(' + dy + 'px)'; else { y0 = null; d.style.transform = ''; }
      }, { passive: true });
      d.addEventListener('touchend', () => {
        if (y0 == null) return;
        d.style.transform = '';
        if (dy > 110) fecharFolha(d);
        y0 = null;
      });
    });
    $$('[data-abrir-avaliacao]').forEach((b) => b.addEventListener('click', () => { vibrar(); abrirAvaliacao(); }));
    $$('[data-abrir-cursos]').forEach((b) => b.addEventListener('click', () => abrirFolha($('[data-folha-cursos]'))));
  }

  function abrirPorHash() {
    if (location.hash === '#avaliacao') abrirAvaliacao();
    else if (location.hash === '#cursos') abrirFolha($('[data-folha-cursos]'));
  }

  // ---------- Abas ----------
  function iniciarAbas() {
    $$('[data-abas]').forEach((raiz) => {
      const abas = $$('[role="tab"]', raiz);
      function ativar(aba, foco) {
        abas.forEach((a) => {
          const sel = a === aba;
          a.setAttribute('aria-selected', sel);
          a.tabIndex = sel ? 0 : -1;
          $('#' + a.getAttribute('aria-controls')).hidden = !sel;
        });
        if (foco) aba.focus();
      }
      abas.forEach((a, i) => {
        a.addEventListener('click', () => ativar(a));
        a.addEventListener('keydown', (e) => {
          const n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
          if (n) { e.preventDefault(); ativar(abas[(i + n + abas.length) % abas.length], true); }
        });
      });
    });
  }

  // ---------- Animação de assinatura: pausa fora da tela ----------
  function iniciarAssinatura() {
    const el = $('[data-assinatura]');
    const heroi = $('.heroi');
    requestAnimationFrame(() => el.classList.add('is-montado'));
    if (!('IntersectionObserver' in window)) return;
    new IntersectionObserver(([e]) => heroi.classList.toggle('is-fora', !e.isIntersecting)).observe(heroi);
  }

  // ---------- Barra: aba ativa conforme a rolagem ----------
  function iniciarBarra() {
    const itens = $$('.barra a[href^="#"]');
    if (!('IntersectionObserver' in window)) return;
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        itens.forEach((a) => a.classList.toggle('is-ativo', a.getAttribute('href') === '#' + e.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    itens.map((a) => $(a.getAttribute('href'))).filter(Boolean).forEach((s) => obs.observe(s));
  }

  atualizarTempo();
  setInterval(atualizarTempo, 60000);
  iniciarWhats();
  renderRegioes();
  renderProcedimentos();
  renderCursos();
  iniciarFolhas();
  iniciarAbas();
  iniciarAssinatura();
  iniciarBarra();
  abrirPorHash();
  window.addEventListener('hashchange', abrirPorHash);
})();
