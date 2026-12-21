// Interações do conceito "A arena". As regras ficam em logica.js.
(function () {
  const A = window.Arena;
  const raiz = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vibrar = () => { if (navigator.vibrate && !semMovimento) navigator.vibrate(8); };

  // ---------- Portão ----------
  const portao = $('#portao');
  let jaEntrou = false;
  try { jaEntrou = sessionStorage.getItem('arena-portao') === '1'; } catch (e) { /* sem armazenamento */ }
  function entrar() { raiz.classList.add('dentro'); }
  if (semMovimento || jaEntrou) {
    portao.classList.add('fim');
    entrar();
  } else {
    setTimeout(() => portao.classList.add('aberto'), 650);
    setTimeout(entrar, 1150);
    setTimeout(() => portao.classList.add('fim'), 1900);
    try { sessionStorage.setItem('arena-portao', '1'); } catch (e) { /* sem armazenamento */ }
  }

  // ---------- Status, horários e WhatsApp ----------
  const status = $('#status');
  function atualizarStatus() {
    const s = A.statusAcademia(new Date());
    status.textContent = s.texto;
    status.classList.toggle('aberto', s.aberto);
  }
  atualizarStatus();
  setInterval(atualizarStatus, 60000);

  const hoje = A.horaLocal(new Date()).dia;
  $$('#horarios li[data-dias]').forEach((li) => {
    if (li.dataset.dias.split(',').map(Number).includes(hoje)) li.classList.add('hoje');
  });

  $$('[data-whats-msg]').forEach((a) => { a.href = A.linkWhatsApp(a.dataset.whatsMsg); });

  // ---------- Planos ----------
  const escudos = $('#escudos');
  const ordem = ['bronze', 'silver', 'gold'];
  function desenharPlanos(periodo) {
    escudos.innerHTML = '';
    // Planos que existem no período escolhido vêm primeiro
    [...ordem].sort((x, y) => !A.oferta(x, periodo) - !A.oferta(y, periodo)).forEach((id) => {
      const plano = A.PLANOS[id];
      const o = A.oferta(id, periodo);
      const el = document.createElement('article');
      el.className = `escudo escudo--${id}` + (o ? '' : ' escudo--fora');
      const disponiveis = Object.keys(plano.precos).map((p) => A.PERIODOS[p].toLowerCase()).join(' e ');
      el.innerHTML = `
        ${id === 'silver' ? '<span class="escudo__selo">Mais escolhido</span>' : ''}
        <h3>${plano.nome}</h3>
        ${o
          ? `<p class="escudo__preco">${o.texto.replace(' por mês', '')} <small>${o.texto.includes('x') ? A.PERIODOS[periodo].toLowerCase() : 'por mês'}</small></p>`
          : `<p class="escudo__fora">Só no ${disponiveis}.</p>`}
        <ul>${plano.inclui.map((i) => `<li>${i}</li>`).join('')}</ul>
        ${o ? `<a class="botao botao--ouro" target="_blank" rel="noopener" href="${A.linkWhatsApp(A.mensagemPlano(id, periodo))}">Quero o ${plano.nome}</a>` : ''}`;
      escudos.appendChild(el);
    });
  }
  const botoesPeriodo = $$('[data-periodo]');
  botoesPeriodo.forEach((b) => b.addEventListener('click', () => {
    botoesPeriodo.forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    desenharPlanos(b.dataset.periodo);
    vibrar();
  }));
  desenharPlanos('anual');

  // ---------- Folhas (dialog) ----------
  function abrir(dialogo) {
    if (dialogo.open) return;
    dialogo.showModal();
    document.body.classList.add('travado');
  }
  $$('dialog.folha').forEach((d) => {
    d.addEventListener('close', () => {
      document.body.classList.remove('travado');
      if (location.hash === '#' + d.id) history.replaceState(null, '', location.pathname + location.search);
    });
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    $$('[data-fecha]', d).forEach((b) => b.addEventListener('click', () => d.close()));
    // Arrastar a pega para baixo fecha a folha
    const pega = $('.folha__pega', d);
    let inicio = null;
    pega.addEventListener('pointerdown', (e) => { inicio = e.clientY; pega.setPointerCapture(e.pointerId); });
    pega.addEventListener('pointermove', (e) => {
      if (inicio === null) return;
      const dy = Math.max(0, e.clientY - inicio);
      d.style.transform = `translateY(${dy}px)`;
    });
    const soltar = (e) => {
      if (inicio === null) return;
      const dy = e.clientY - inicio;
      inicio = null;
      d.style.transform = '';
      if (dy > 90) d.close();
    };
    pega.addEventListener('pointerup', soltar);
    pega.addEventListener('pointercancel', soltar);
  });

  // ---------- Desafio ----------
  const desafio = $('#desafio');
  const form = $('#form-desafio');
  const etapas = $$('.etapa', form);
  const voltar = $('#voltar');
  const barra = $('#progresso');
  const aviso = $('#aviso-turno');
  let atual = 1;

  function irPara(n) {
    atual = n;
    etapas.forEach((e) => { e.hidden = Number(e.dataset.etapa) !== n; });
    voltar.hidden = n === 1;
    barra.style.width = `${Math.min(n, 4) * 25}%`;
    const alvo = $(`.etapa[data-etapa="${n}"]`);
    const foco = alvo.querySelector('input:checked') || alvo.querySelector('input, button, h3');
    if (foco) foco.focus({ preventScroll: true });
    desafio.scrollTop = 0;
  }
  function valor(nome) {
    const el = form.elements[nome];
    return el ? el.value : '';
  }
  function abrirDesafio() {
    irPara(atual === 5 ? 4 : atual);
    abrir(desafio);
  }
  $$('[data-abre="desafio"]').forEach((b) => b.addEventListener('click', abrirDesafio));
  voltar.addEventListener('click', () => irPara(Math.max(1, atual - 1)));

  ['objetivo', 'coletivas', 'compromisso'].forEach((nome, i) => {
    $$(`input[name="${nome}"]`, form).forEach((inp) => inp.addEventListener('change', () => {
      vibrar();
      setTimeout(() => irPara(i + 2), semMovimento ? 0 : 220);
    }));
  });

  function conferirTurno() {
    const dia = valor('dia');
    const turno = valor('turno');
    if (!dia || !turno) { aviso.textContent = ''; aviso.classList.remove('erro'); return null; }
    const r = A.turnoNoDia(Number(dia), turno);
    aviso.textContent = r.texto;
    aviso.classList.toggle('erro', !r.ok);
    return r;
  }
  $$('input[name="dia"], input[name="turno"]', form).forEach((inp) => inp.addEventListener('change', () => { vibrar(); conferirTurno(); }));

  const resultado = $('#resultado');
  function nivel(tag, o, extra, principal) {
    return `<div class="nivel${principal ? ' nivel--principal' : ''}">
      <span class="nivel__tag">${tag}</span>
      <h4>${o.rotulo}</h4>
      <p>${o.texto}${extra ? ' · ' + extra : ''}</p>
    </div>`;
  }
  $('#ver-resultado').addEventListener('click', () => {
    const r = conferirTurno();
    if (!r) { aviso.textContent = 'Escolha o dia e o turno.'; aviso.classList.add('erro'); return; }
    if (!r.ok) return;
    const escolha = {
      nome: valor('nome'),
      objetivo: valor('objetivo'),
      coletivas: valor('coletivas') === 'sim',
      compromisso: valor('compromisso'),
      dia: Number(valor('dia')),
      turno: valor('turno'),
    };
    const rec = A.recomendar(escolha);
    const objetivo = A.OBJETIVOS[escolha.objetivo];
    const nome = escolha.nome.trim();
    let corpo;
    if (rec && rec.wellhub) {
      corpo = `<div class="nivel nivel--principal"><span class="nivel__tag">Teu acesso</span><h4>Wellhub</h4><p>A CT Império aceita Wellhub. Leva o app na aula experimental.</p></div>`;
    } else if (rec) {
      corpo = nivel('Teu escudo', rec.principal, rec.principal.inclui.includes('Aulas coletivas') ? 'com aulas coletivas' : '', true);
      if (rec.emConta) corpo += nivel('Mais em conta', rec.emConta, `R$ ${rec.emConta.economia.toFixed(2).replace('.', ',')} a menos por mês`);
      if (rec.alem) corpo += nivel('Para ir além', rec.alem, `+ R$ ${rec.alem.acrescimo.toFixed(2).replace('.', ',')} por mês, com aulas coletivas`);
    }
    resultado.innerHTML = `
      <h3>${nome ? nome + ', teu' : 'Teu'} lugar na arena</h3>
      <p>Para ${objetivo ? objetivo.frase : 'treinar'}, a equipe monta teu treino no app depois da avaliação física. ${r.texto}</p>
      ${corpo}
      <a class="botao botao--whats botao--largo" target="_blank" rel="noopener" href="${A.linkWhatsApp(A.mensagemAula(escolha))}">Agendar aula experimental</a>
      <button type="button" class="refazer" id="refazer">Refazer o desafio</button>`;
    $('#refazer').addEventListener('click', () => { form.reset(); conferirTurno(); irPara(1); });
    vibrar();
    irPara(5);
  });

  // ---------- Fotos ----------
  const fotoDlg = $('#foto');
  $$('[data-foto]').forEach((b) => b.addEventListener('click', () => {
    const base = `assets/images/${b.dataset.foto}-640w`;
    $('#foto-img').innerHTML = `<source type="image/avif" srcset="${base}.avif"><img src="${base}.webp" alt="${b.querySelector('img').alt}" width="640" height="360">`;
    $('#foto-titulo').textContent = b.dataset.titulo;
    $('#foto-texto').textContent = b.dataset.texto;
    abrir(fotoDlg);
  }));

  // ---------- Pilares sobem ao entrar na tela ----------
  const pilares = $$('.pilar');
  if ('IntersectionObserver' in window && !semMovimento) {
    const obs = new IntersectionObserver((itens) => itens.forEach((i) => {
      if (i.isIntersecting) { i.target.classList.add('visto'); obs.unobserve(i.target); }
    }), { threshold: 0.2 });
    pilares.forEach((p) => obs.observe(p));
  } else {
    pilares.forEach((p) => p.classList.add('visto'));
  }

  // ---------- Troca de seção: barra montada, título que sobe, carga no topo ----------
  const PESOS = ['20 KG', '40 KG', '60 KG', '80 KG', '100 KG', '120 KG'];
  const lado = (classe) => `<span class="barra__lado ${classe}"><i class="barra__anilha" style="--i:0"></i><i class="barra__anilha" style="--i:1"></i><i class="barra__anilha" style="--i:2"></i><i class="barra__trava" style="--i:3"></i></span>`;
  const blocos = $$('main > .bloco');
  blocos.forEach((bloco, n) => {
    const barra = document.createElement('div');
    barra.className = 'barra';
    barra.setAttribute('aria-hidden', 'true');
    barra.innerHTML = `<span class="barra__eixo"></span>${lado('barra__lado--esq')}${lado('barra__lado--dir')}<span class="barra__peso">${PESOS[n % PESOS.length]}</span>`;
    bloco.before(barra);
    const h2 = $('h2', bloco);
    if (h2) h2.innerHTML = `<span class="h2__linha"><span class="h2__texto">${h2.innerHTML}</span></span>`;
    let i = 0;
    [...bloco.children].forEach((filho) => {
      if (filho.matches('h2, .sobretitulo')) return;
      filho.classList.add('sobe');
      filho.style.setProperty('--i', i++);
    });
  });
  const marcar = (el) => el.classList.add(el.classList.contains('barra') ? 'montada' : 'entrou');
  const animados = [...$$('.barra'), ...blocos];
  if ('IntersectionObserver' in window && !semMovimento) {
    const obsSecao = new IntersectionObserver((itens) => itens.forEach((it) => {
      if (it.isIntersecting) { marcar(it.target); obsSecao.unobserve(it.target); }
    }), { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    animados.forEach((el) => obsSecao.observe(el));
  } else {
    animados.forEach(marcar);
  }

  const carga = document.createElement('span');
  carga.className = 'carga';
  $('.topo').append(carga);
  let pedido = 0;
  const atualizaCarga = () => {
    pedido = 0;
    const total = document.documentElement.scrollHeight - innerHeight;
    carga.style.setProperty('--carga', total > 0 ? Math.min(1, scrollY / total).toFixed(4) : 0);
  };
  addEventListener('scroll', () => { if (!pedido) pedido = requestAnimationFrame(atualizaCarga); }, { passive: true });
  atualizaCarga();

  // ---------- Links diretos ----------
  function porHash() {
    if (location.hash === '#desafio') abrirDesafio();
  }
  window.addEventListener('hashchange', porHash);
  porHash();
})();
