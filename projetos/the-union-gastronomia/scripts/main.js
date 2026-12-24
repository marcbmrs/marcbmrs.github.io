/* The Union Gastronomia · interações da página e da mesa. */
(function () {
  'use strict';
  const L = window.UnionLogica, Arte = window.UnionArte;
  const $ = function (s, base) { return (base || document).querySelector(s); };
  const $$ = function (s, base) { return Array.from((base || document).querySelectorAll(s)); };
  const SVG = 'http://www.w3.org/2000/svg';
  const CHAVE = 'the-union-mesa-v1';
  const calmo = window.matchMedia('(prefers-reduced-motion: reduce)');

  const palco = $('#palco'), atelie = $('#mesa'), form = $('#evento');
  const campoPecas = $('#tampo-pecas'), campoBandejas = $('#tampo-bandejas'), campoCentro = $('#tampo-centro');
  const legenda = $('#legenda'), legendaPadrao = legenda.textContent;
  $('#tampo-defs').innerHTML = Arte.defs;

  /* ---------- Estado ---------- */
  const estado = { servicos: [], ocasiao: '', nome: '', convidados: null, data: '', hora: '', cidade: '', obs: '' };
  let etapa = 0;
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) || 'null');
    if (salvo && typeof salvo === 'object') {
      estado.servicos = L.ORDEM_SERVICOS.filter(function (s) { return Array.isArray(salvo.servicos) && salvo.servicos.indexOf(s) >= 0; });
      estado.ocasiao = L.OCASIOES[salvo.ocasiao] ? salvo.ocasiao : '';
      const c = L.lerConvidados(salvo.convidados);
      estado.convidados = Number.isNaN(c) ? null : c;
      ['nome', 'data', 'hora', 'cidade', 'obs'].forEach(function (k) { if (typeof salvo[k] === 'string') estado[k] = salvo[k].slice(0, 240); });
      if (estado.data && estado.data < L.hojeISO()) estado.data = '';
    }
  } catch (erro) { /* armazenamento indisponível: segue só na memória */ }
  function guardar() {
    try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (erro) { /* sem armazenamento */ }
  }
  function vibrar() { if (navigator.vibrate && !calmo.matches && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(8); }

  /* ---------- Mesa ---------- */
  function novo(classe) {
    const g = document.createElementNS(SVG, 'g');
    g.setAttribute('class', classe);
    return g;
  }
  function posicionar(g, x, y, r) {
    g.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + (r || 0) + 'deg) scale(' + (g.dataset.id.indexOf('bandeja') === 0 ? 1 : 1.15) + ')';
  }
  // Mantém o desenho visível até o navegador conseguir abrir o recorte.
  const larguras = { cafe: 146, tabua: 150, paes: 126, azeitonas: 70, pratos: 88, xicaras: 86 };
  const redondos = ['sanduiches', 'quiche', 'frutas', 'pasteis'];
  function fotografar(grupo, tipo) {
    const foto = document.createElementNS(SVG, 'image');
    const largura = larguras[tipo] || 124;
    const altura = tipo.startsWith('bandeja') ? 82 : largura;
    foto.setAttribute('x', -largura / 2);
    foto.setAttribute('y', -altura / 2);
    foto.setAttribute('width', largura);
    foto.setAttribute('height', altura);
    if (redondos.includes(tipo)) foto.style.clipPath = 'circle(49.7%) fill-box';
    foto.style.visibility = 'hidden';
    foto.onload = function () {
      while (foto.previousSibling) foto.previousSibling.remove();
      foto.style.visibility = 'visible';
      grupo.style.filter = 'drop-shadow(2px 4px 3px rgba(54,26,8,.24))';
    };
    const base = 'assets/images/mesa-' + tipo + '-300w.';
    foto.onerror = function () {
      foto.onerror = function () { foto.remove(); };
      foto.setAttribute('href', base + 'webp');
    };
    grupo.appendChild(foto);
    foto.setAttribute('href', base + 'avif');
  }
  function sincronizar(campo, itens, montar) {
    const vivos = new Map();
    $$('.item:not(.saindo)', campo).forEach(function (g) { vivos.set(g.dataset.id, g); });
    let ordem = 0;
    itens.forEach(function (item) {
      let g = vivos.get(item.id);
      if (g) { vivos.delete(item.id); }
      else {
        g = novo('item');
        g.dataset.id = item.id;
        g.dataset.nome = item.nome;
        const dentro = novo('item-in');
        dentro.style.setProperty('--i', ordem++);
        dentro.innerHTML = montar(item);
        const passeio = $('.passeio', dentro);
        fotografar(passeio || dentro, passeio ? 'bandeja-' + (item.i % 3 + 1) : item.arte);
        g.appendChild(dentro);
        campo.appendChild(g);
      }
      posicionar(g, item.x, item.y, item.r);
    });
    vivos.forEach(function (g) {
      g.classList.add('saindo');
      setTimeout(function () { g.remove(); }, calmo.matches ? 0 : 280);
    });
  }
  let ocasiaoDesenhada = null;
  function desenharCentro() {
    if (ocasiaoDesenhada === estado.ocasiao) return;
    const primeira = ocasiaoDesenhada === null;
    ocasiaoDesenhada = estado.ocasiao;
    palco.dataset.ocasiao = estado.ocasiao;
    const trocar = function () {
      campoCentro.innerHTML = '<g transform="translate(360 300)">' + Arte.centro(estado.ocasiao) + '</g>';
      campoCentro.classList.remove('trocando');
    };
    if (primeira || calmo.matches) return trocar();
    campoCentro.classList.add('trocando');
    setTimeout(trocar, 340);
  }
  function desenharCartao() {
    const nome = estado.nome.replace(/\s+/g, ' ').trim();
    const texto = $('#tampo-nome');
    $('#tampo-cartao').toggleAttribute('hidden', !nome);
    texto.textContent = nome.length > 26 ? nome.slice(0, 25) + '…' : nome;
    if (nome.length > 17) { texto.setAttribute('textLength', '172'); texto.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
    else { texto.removeAttribute('textLength'); texto.removeAttribute('lengthAdjust'); }
  }
  function desenharMesa() {
    const c = L.composicao(estado);
    sincronizar(campoPecas, c.pecas, function (p) { return Arte.pecas[p.arte](); });
    sincronizar(campoBandejas, c.bandejas.map(function (b, i) {
      return { id: 'bandeja' + i, nome: L.NOMES_PECAS.bandeja, x: b.x, y: b.y, r: 0, dx: b.dx, i: i };
    }), function (b) {
      return '<g class="passeio" data-dx="' + b.dx + '" data-t="' + (8 + b.i * 1.7) + '">' + Arte.bandeja(b.i) + '</g>';
    });
    $$('.passeio[data-dx]', campoBandejas).forEach(function (g) {
      g.style.setProperty('--dx', g.dataset.dx + 'px');
      g.style.setProperty('--t', g.dataset.t + 's');
      g.removeAttribute('data-dx');
    });
    desenharCentro();
    desenharCartao();
    palco.classList.toggle('servida', c.servicos.length > 0);
    const descricao = L.descricaoMesa(estado);
    $('#tampo-desc').textContent = descricao;
    $('#mesa-viva').textContent = descricao;
  }

  let relogioLegenda;
  $('#tampo').addEventListener('click', function (evento) {
    const g = evento.target.closest('.item');
    if (!g) return;
    g.classList.remove('toque');
    void g.getBoundingClientRect();
    g.classList.add('toque');
    legenda.textContent = g.dataset.nome + ' · ilustração';
    clearTimeout(relogioLegenda);
    relogioLegenda = setTimeout(function () { legenda.textContent = legendaPadrao; }, 2600);
  });

  /* Pausa os movimentos contínuos quando a mesa sai da tela. */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entradas) {
      palco.classList.toggle('parado', !entradas[0].isIntersecting);
    }).observe(palco);
  }

  /* Miniaturas ilustradas fora da mesa. */
  $$('[data-desenho]').forEach(function (alvo) {
    const tipo = alvo.dataset.desenho;
    const arte = tipo === 'bandeja' ? Arte.bandeja(0) : Arte.pecas[tipo]();
    alvo.innerHTML = '<svg viewBox="-74 -74 148 148" focusable="false" aria-hidden="true">' + arte + '</svg>';
    fotografar(alvo.firstElementChild, tipo === 'bandeja' ? 'bandeja-1' : tipo);
  });

  /* ---------- Etapas ---------- */
  const etapas = $$('.etapa'), marcas = $$('#progresso button');
  const botaoVoltar = $('#voltar'), botaoContinuar = $('#continuar');
  const campoConvidados = $('#convidados'), regua = $('#regua'), naoSei = $('#nao-sei'), erroConvidados = $('#convidados-erro');

  function convidadosValidos() {
    const lido = L.lerConvidados(campoConvidados.value);
    const invalido = Number.isNaN(lido);
    erroConvidados.hidden = !invalido;
    campoConvidados.setAttribute('aria-invalid', invalido ? 'true' : 'false');
    return !invalido;
  }
  function mostrarEtapa(nova, focar) {
    if (nova > 2 && !convidadosValidos()) { nova = 2; }
    etapa = Math.max(0, Math.min(etapas.length - 1, nova));
    etapas.forEach(function (s, i) { s.hidden = i !== etapa; });
    marcas.forEach(function (b, i) {
      b.classList.toggle('feita', i < etapa);
      if (i === etapa) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    botaoVoltar.hidden = etapa === 0;
    botaoContinuar.hidden = etapa === etapas.length - 1;
    botaoContinuar.firstChild.textContent = etapa === etapas.length - 2 ? 'Ver meu pedido ' : 'Continuar ';
    if (etapa === etapas.length - 1) preencherResumo();
    if (focar) {
      const topo = atelie.getBoundingClientRect().top;
      if (topo > 8 || topo < -8) window.scrollTo({ top: window.scrollY + topo, behavior: calmo.matches ? 'auto' : 'smooth' });
      const titulo = $('h3', etapas[etapa]);
      if (!erroConvidados.hidden && etapa === 2) campoConvidados.focus({ preventScroll: true });
      else titulo.focus({ preventScroll: true });
    }
  }
  botaoContinuar.addEventListener('click', function () { mostrarEtapa(etapa + 1, true); });
  botaoVoltar.addEventListener('click', function () { mostrarEtapa(etapa - 1, true); });
  marcas.forEach(function (b) { b.addEventListener('click', function () { mostrarEtapa(Number(b.dataset.ir), true); }); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  form.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.matches('input:not([type=checkbox]):not([type=radio])')) {
      e.preventDefault();
      e.target.blur();
    }
  });

  /* Serviços */
  $$('input[name=servico]').forEach(function (caixa) {
    caixa.checked = estado.servicos.indexOf(caixa.value) >= 0;
    caixa.closest('.servico').classList.toggle('ativo', caixa.checked);
    caixa.addEventListener('change', function () {
      estado.servicos = $$('input[name=servico]:checked').map(function (c) { return c.value; });
      caixa.closest('.servico').classList.toggle('ativo', caixa.checked);
      vibrar(); guardar(); desenharMesa();
    });
  });
  /* Ocasião e nome */
  $$('input[name=ocasiao]').forEach(function (radio) {
    radio.checked = radio.value === estado.ocasiao;
    radio.addEventListener('change', function () { estado.ocasiao = radio.value; vibrar(); guardar(); desenharMesa(); });
  });
  ['nome', 'data', 'hora', 'cidade', 'obs'].forEach(function (id) {
    const campo = $('#' + id);
    campo.value = estado[id];
    campo.addEventListener('input', function () {
      estado[id] = campo.value;
      guardar();
      if (id === 'nome') desenharCartao();
    });
  });
  $('#data').min = L.hojeISO();

  /* Convidados */
  function aplicarConvidados(valor, origem) {
    estado.convidados = valor;
    if (origem !== 'campo') campoConvidados.value = valor === null ? '' : String(valor);
    if (valor !== null && origem !== 'regua') regua.value = Math.max(10, Math.min(300, valor));
    naoSei.checked = valor === null;
    $('#faixa').textContent = valor === null ? 'A definir' : L.NOMES_FAIXA[L.faixa(valor)];
    erroConvidados.hidden = true;
    campoConvidados.setAttribute('aria-invalid', 'false');
    guardar(); desenharMesa();
  }
  campoConvidados.addEventListener('input', function () {
    const lido = L.lerConvidados(campoConvidados.value);
    if (Number.isNaN(lido)) { convidadosValidos(); return; }
    aplicarConvidados(lido, 'campo');
  });
  regua.addEventListener('input', function () { aplicarConvidados(Number(regua.value), 'regua'); });
  function passo(delta) {
    const base = estado.convidados === null ? (delta > 0 ? 40 : 60) : estado.convidados;
    const proximo = Math.max(10, Math.min(L.LIMITE_CONVIDADOS, Math.round((base + delta) / 10) * 10));
    vibrar();
    aplicarConvidados(proximo, 'botao');
  }
  $('#menos').addEventListener('click', function () { passo(-10); });
  $('#mais').addEventListener('click', function () { passo(10); });
  naoSei.addEventListener('change', function () { aplicarConvidados(naoSei.checked ? null : Number(regua.value), 'caixa'); });

  /* Resumo e pedido */
  function preencherResumo() {
    const dl = $('#resumo');
    dl.textContent = '';
    L.resumo(estado).forEach(function (linha) {
      if (linha[0] === 'Evento' && linha[1] === 'A definir') return;
      const div = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = linha[0]; dd.textContent = linha[1];
      div.append(dt, dd); dl.appendChild(div);
    });
    $('#mensagem').textContent = L.mensagem(estado);
    $('#demonstracao').hidden = true;
    $('#copiado').textContent = '';
    $('#copiar').textContent = 'Copiar mensagem';
  }
  $('#pedir').addEventListener('click', function () {
    const texto = L.mensagem(estado);
    const link = L.linkWhatsApp(L.WHATSAPP, texto);
    if (link) { window.open(link, '_blank', 'noopener'); return; }
    $('#mensagem').textContent = texto;
    $('#demonstracao').hidden = false;
    $('#demonstracao-aviso').focus({ preventScroll: true });
    $('#demonstracao').scrollIntoView({ block: 'nearest', behavior: calmo.matches ? 'auto' : 'smooth' });
  });
  $('#copiar').addEventListener('click', function () {
    const texto = L.mensagem(estado);
    const avisar = function (ok) {
      $('#copiar').textContent = ok ? 'Mensagem copiada' : 'Selecione o texto acima para copiar';
      $('#copiado').textContent = ok ? 'Mensagem copiada.' : 'Não foi possível copiar automaticamente.';
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texto).then(function () { avisar(true); }, function () { avisar(false); });
    else avisar(false);
  });

  /* Com o teclado aberto, a mesa deixa de ficar presa para não cobrir o campo. */
  /* A volta é adiada para que a mesa não cubra o botão no meio de um toque. */
  let relogioTeclado;
  form.addEventListener('focusin', function (e) {
    clearTimeout(relogioTeclado);
    atelie.classList.toggle('digitando', e.target.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]),textarea'));
  });
  form.addEventListener('focusout', function () {
    clearTimeout(relogioTeclado);
    relogioTeclado = setTimeout(function () { atelie.classList.remove('digitando'); }, 400);
  });

  /* ---------- Galeria ---------- */
  const trilho = $('#trilho');
  function rolarFotos(sentido) {
    const largura = $('figure', trilho).getBoundingClientRect().width + 12;
    trilho.scrollBy({ left: sentido * largura, behavior: calmo.matches ? 'auto' : 'smooth' });
  }
  $('#foto-antes').addEventListener('click', function () { rolarFotos(-1); });
  $('#foto-depois').addEventListener('click', function () { rolarFotos(1); });

  /* ---------- Revelação suave das seções ---------- */
  const revelar = $$('.reais-cabeca, .trilho, .chef-texto, .detalhes li, .fecho');
  if ('IntersectionObserver' in window && !calmo.matches) {
    const olho = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visto-na-tela'); olho.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    revelar.forEach(function (el) { el.classList.add('revela'); olho.observe(el); });
  }

  /* ---------- Início ---------- */
  aplicarConvidados(estado.convidados, 'inicio');
  mostrarEtapa(0, false);
})();
