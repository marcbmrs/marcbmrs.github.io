/* Tela do conceito Zé Lemos. Regras em logica.js; dados em estoque.js e dados.js. */
(function () {
  'use strict';
  var E = window.ESTOQUE, L = window.Logica;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var movimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)');
  var semMovimento = function () { return movimentoReduzido.matches; };

  var arm = (function () {
    try { var t = '__zl'; localStorage.setItem(t, '1'); localStorage.removeItem(t); return localStorage; }
    catch (e) { var m = {}; return { getItem: function (k) { return m[k] || null; }, setItem: function (k, v) { m[k] = String(v); } }; }
  })();

  var estado = L.carregar(arm, E);
  var filtro = { tipo: 'todos', ordem: 'menor' };
  var atual = { intencao: null, cod: null, mensagem: null, recado: '', lado: 'fora', zoom: 0 };

  /* Abertura da marca: o CSS a tira sozinho em 2,8 s; aqui um toque ou tecla pula, e ela sai do caminho. */
  var entrada = $('[data-entrada]');
  var comEntrada = !!entrada && !document.documentElement.classList.contains('sem-entrada') && !semMovimento();
  if (entrada) {
    if (!comEntrada) entrada.remove();
    else {
      var tirarEntrada = function () {
        if (!entrada.isConnected) return;
        entrada.classList.add('saindo');
        setTimeout(function () { entrada.remove(); }, 320);
      };
      entrada.addEventListener('pointerdown', tirarEntrada);
      document.addEventListener('keydown', tirarEntrada, { once: true });
      entrada.addEventListener('animationend', function (e) { if (e.target === entrada && e.animationName === 'entrada-sai') entrada.remove(); });
      setTimeout(function () { if (entrada.isConnected) entrada.remove(); }, 3600); // aba em segundo plano não prende a tela
    }
  }

  var CHAVE_TODAS = { id: 'todas', nome: 'Ver todas', tipoChave: 'carro' };
  var NOMES_DUVIDA = { km: 'quilometragem', combustivel: 'combustível', marca: 'marca', motor: 'motor', portas: 'portas' };
  var CHAVE_IMG = { w: 848, h: 1420 }; // recorte das ilustrações chave-couro e chave-moto

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function veiculo(cod) { return L.existe(E, cod); }
  function guardado(cod) { return estado.chaves.indexOf(cod) >= 0; }
  function anunciar(t) { var a = $('[data-anuncio]'); a.textContent = ''; setTimeout(function () { a.textContent = t; }, 30); }
  function persistir() { L.salvar(arm, estado); contadores(); }

  /* ---------- Chave ilustrada (couro + controle, ou couro + chave de moto) ---------- */
  function imgChave(tipo, sizes) {
    var nome = tipo === 'moto' ? 'chave-moto' : 'chave-couro', b = 'assets/images/ambiente/' + nome;
    sizes = sizes || '(min-width: 960px) 124px, 30vw';
    return '<picture>' +
      '<source type="image/avif" srcset="' + b + '-240w.avif 240w, ' + b + '-480w.avif 480w" sizes="' + sizes + '">' +
      '<source type="image/webp" srcset="' + b + '-240w.webp 240w, ' + b + '-480w.webp 480w" sizes="' + sizes + '">' +
      '<img src="' + b + '-240w.webp" width="' + CHAVE_IMG.w + '" height="' + CHAVE_IMG.h + '" alt="" decoding="async">' +
      '</picture>';
  }

  /* ---------- Som das chaves: só toca se o visitante ligar ---------- */
  var audio = null;
  function tocarSom(forte) {
    if (!estado.som) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      var t0 = audio.currentTime, n = forte ? 6 : 3;
      for (var i = 0; i < n; i++) {
        var t = t0 + i * (0.035 + Math.random() * 0.04), f = 2600 + Math.random() * 2600;
        [1, 2.76].forEach(function (mult, k) {
          var o = audio.createOscillator(), g = audio.createGain();
          o.type = 'triangle'; o.frequency.value = f * mult;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(k ? 0.025 : 0.06, t + 0.004);
          g.gain.exponentialRampToValueAtTime(0.0001, t + (k ? 0.08 : 0.16));
          o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + 0.2);
        });
      }
    } catch (e) { /* sem áudio: segue em silêncio */ }
  }
  function marcarSom() {
    $$('[data-som]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(!!estado.som));
      b.title = estado.som ? 'Som das chaves: ligado' : 'Som das chaves: desligado';
    });
  }

  /* ---------- Fotos do estoque ---------- */
  function foto(v, i, op) {
    op = op || {};
    var f = v.fotos[i], base = 'assets/images/estoque/' + v.cod + '-' + (f.n < 10 ? '0' : '') + f.n;
    var sizes = op.sizes || '(min-width: 960px) 280px, 50vw';
    var alt = op.alt != null ? op.alt : L.nome(v) + ' ' + L.ano(v) + ', ' + f.rotulo.toLowerCase();
    return '<picture>' +
      '<source type="image/avif" srcset="' + base + '-360w.avif 360w, ' + base + '-600w.avif 600w" sizes="' + sizes + '">' +
      '<source type="image/webp" srcset="' + base + '-360w.webp 360w, ' + base + '-600w.webp 600w" sizes="' + sizes + '">' +
      '<img src="' + base + '-360w.webp" width="' + f.w + '" height="' + f.h + '" alt="' + esc(alt) + '"' +
      (op.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">' +
      '</picture>';
  }

  function metaCurta(v) { return L.ano(v) + ' · ' + v.cambio; }

  /* ---------- Painel de chaves ---------- */
  function montarPainel() {
    var lista = $('[data-ganchos]');
    var chaves = L.INTENCOES.concat([CHAVE_TODAS]);
    lista.innerHTML = chaves.map(function (it, i) {
      var todas = it.id === 'todas';
      var rotulo = todas ? 'Ver todas as ' + E.length + ' chaves do estoque' : 'Chave ' + it.nome + ': ver sugestões';
      return '<li><button type="button" class="gancho' + (todas ? ' gancho--todas' : '') + '" data-chave="' + it.id + '"' +
        (todas ? '' : ' aria-haspopup="dialog" aria-expanded="false"') + ' aria-label="' + esc(rotulo) + '">' +
        '<span class="gancho__chave">' + imgChave(it.tipoChave) +
          '<span class="gancho__num" aria-hidden="true">' + (todas ? E.length : '0' + (i + 1)) + '</span></span>' +
        '<span class="gancho__pino" aria-hidden="true"></span>' +
        '<span class="gancho__nome" aria-hidden="true">' + esc(it.nome) + '</span></button></li>';
    }).join('');
    if (!semMovimento()) balancarTodas(true);
  }

  function balancarTodas(inicial) {
    $$('.gancho__chave').forEach(function (k, i) {
      k.classList.remove('balanca', 'tilinta');
      void k.offsetWidth;
      k.style.setProperty('--atraso', (inicial ? (comEntrada ? 2.3 : .25) : 0) + i * .07 + 's'); // com a abertura, balançam quando a cortina sobe
      k.classList.add('balanca');
    });
  }

  $('[data-ganchos]').addEventListener('animationend', function (e) {
    if (e.target.classList && e.target.classList.contains('gancho__chave')) e.target.classList.remove('balanca', 'tilinta');
  });

  function soltarChave(botao) {
    var id = botao.getAttribute('data-chave');
    tocarSom(false);
    if (id === 'todas') { irPara('#estoque'); return; }
    if (semMovimento()) { abrirSugestoes(id, botao, null); return; }
    var todos = $$('.gancho'), idx = todos.indexOf(botao);
    todos.forEach(function (b, i) {
      if (b === botao) return;
      var perto = Math.abs(i - idx) <= 1 || Math.abs(i - idx) === 3;
      if (!perto) return;
      var k = $('.gancho__chave', b);
      k.classList.remove('balanca', 'tilinta'); void k.offsetWidth;
      k.style.setProperty('--lado', (i < idx ? -6 : 6) + 'deg');
      k.classList.add('tilinta');
    });
    // Sem espera: a folha abre na hora, e a chave voa por cima dela até o cabeçalho.
    abrirSugestoes(id, botao, $('.gancho__chave', botao).getBoundingClientRect());
  }

  function devolverChaves() {
    $$('.gancho').forEach(function (b) {
      if (b.getAttribute('aria-expanded') !== 'true') return;
      b.setAttribute('aria-expanded', 'false');
      var k = $('.gancho__chave', b);
      if (!semMovimento()) { k.classList.remove('balanca'); void k.offsetWidth; k.style.setProperty('--atraso', '0s'); k.classList.add('balanca'); }
    });
  }

  function voarChave(origem, tipo) {
    var slot = $('[data-slot-chave]', folhas.sugestoes);
    if (!slot || !origem || !origem.width) return;
    if (!slot.offsetWidth) return;
    slot.classList.add('esperando');
    var el = document.createElement('div');
    el.className = 'chave-voando';
    el.innerHTML = imgChave(tipo, '240px');
    el.style.left = origem.left + 'px'; el.style.top = origem.top + 'px'; el.style.width = origem.width + 'px';
    folhas.sugestoes.appendChild(el);
    var larg = slot.offsetWidth, x = 0, y = 0, n = slot;
    for (; n && n !== folhas.sugestoes; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
    var caixa = folhas.sugestoes.getBoundingClientRect(), corpo = $('.folha__corpo', folhas.sugestoes);
    var alvoX = caixa.left + x - (corpo ? corpo.scrollLeft : 0), alvoY = caixa.top + y - (corpo ? corpo.scrollTop : 0);
    var dx = alvoX - origem.left, dy = alvoY - origem.top, s = larg / origem.width;
    var meio = 'translate(' + (dx * .35) + 'px,' + (dy * .35 - 40) + 'px) rotate(-16deg) scale(' + Math.max(1.35, s * 1.2) + ')';
    var a = el.animate([
      { transform: 'translate(0,0) rotate(0deg) scale(1)', filter: 'drop-shadow(4px 8px 6px rgba(0,0,0,.5))' },
      { transform: 'translate(0,-14px) rotate(4deg) scale(1.04)', offset: .15 },
      { transform: meio, filter: 'drop-shadow(14px 24px 18px rgba(0,0,0,.45))', offset: .55 },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(-6deg) scale(' + s + ')', filter: 'drop-shadow(3px 6px 5px rgba(0,0,0,.35))' }
    ], { duration: 620, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' });
    var fim = function () { slot.classList.remove('esperando'); el.remove(); };
    a.onfinish = fim; a.oncancel = fim;
  }

  /* ---------- Folhas ---------- */
  var folhas = {
    sugestoes: $('#folha-sugestoes'), ficha: $('#folha-ficha'), chaveiro: $('#folha-chaveiro'), duelo: $('#folha-duelo'),
    mensagem: $('#folha-mensagem'), zoom: $('#folha-zoom')
  };

  // Para devolver o foco mesmo quando a lista foi redesenhada enquanto a folha estava aberta.
  function seletorDe(el) {
    if (!el) return null;
    var attrs = ['data-ficha', 'data-abrir', 'data-chave', 'data-quero', 'data-escolher', 'data-guardar', 'data-zoom', 'data-comparar-agora'];
    for (var i = 0; i < attrs.length; i++) {
      if (el.hasAttribute(attrs[i])) return (el.className ? '.' + el.className.trim().split(/\s+/).join('.') : '') + '[' + attrs[i] + '="' + el.getAttribute(attrs[i]) + '"]';
    }
    return null;
  }

  function abrirFolha(nome, hash, chegando) {
    var d = folhas[nome];
    if (!d.open) {
      var ativo = document.activeElement;
      d._gatilho = ativo && ativo !== document.body ? ativo : null;
      d._gatilhoSel = seletorDe(d._gatilho);
      d.classList.toggle('chegando', !!chegando);
      try { d.showModal(); } catch (e) { d.setAttribute('open', ''); }
    }
    var corpo = $('.folha__corpo', d); if (corpo) corpo.scrollTop = 0;
    d._hash = hash || null;
    if (hash) history.replaceState(null, '', '#' + hash);
  }

  Object.keys(folhas).forEach(function (nome) {
    var d = folhas[nome];
    d.addEventListener('close', function () {
      if (nome === 'sugestoes') devolverChaves();
      if (nome === 'zoom') irFoto(atual.zoom, true);
      var aberta = Object.keys(folhas).filter(function (n) { return folhas[n].open; });
      // O endereço volta para a folha que ficou por cima (ou para a página, se não sobrar nenhuma).
      var topoNome = aberta[aberta.length - 1], hashTopo = topoNome && folhas[topoNome]._hash;
      history.replaceState(null, '', hashTopo ? '#' + hashTopo : location.pathname + location.search);
      atualizarTudo();
      var volta = d._gatilho; d._gatilho = null;
      if (nome === 'zoom') volta = $('[data-zoom="' + atual.zoom + '"]') || volta;
      if (volta && !volta.isConnected && d._gatilhoSel) volta = $(d._gatilhoSel);
      if (aberta.length) {
        var topo = folhas[aberta[aberta.length - 1]];
        if (!volta || !volta.isConnected || !topo.contains(volta)) volta = $('.folha__fechar', topo);
      } else if (!volta || !volta.isConnected || volta.closest('dialog')) {
        volta = $('[data-chave="' + atual.intencao + '"]') || $('#painel');
      }
      if (volta) volta.focus({ preventScroll: !aberta.length && volta.id === 'painel' ? false : true });
    });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    if ($('.folha__pega', d)) arrastavel(d);
  });

  // Esc fecha só a folha de cima (o Chrome pode fechar as empilhadas de uma vez).
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var abertas = Object.keys(folhas).map(function (k) { return folhas[k]; }).filter(function (d) { return d.open; });
    if (!abertas.length) return;
    var topo = abertas.filter(function (d) { return d.contains(document.activeElement); }).pop() || abertas[abertas.length - 1];
    e.preventDefault(); topo.close();
  });

  function arrastavel(d) {
    var pega = $('.folha__pega', d), y0 = null, dy = 0;
    pega.addEventListener('pointerdown', function (e) { y0 = e.clientY; dy = 0; pega.setPointerCapture(e.pointerId); d.classList.add('arrastando'); });
    pega.addEventListener('pointermove', function (e) {
      if (y0 == null) return;
      dy = Math.max(0, e.clientY - y0); d.style.transform = 'translateY(' + dy + 'px)';
    });
    function fim() {
      if (y0 == null) return;
      y0 = null; d.classList.remove('arrastando'); d.style.transform = '';
      if (dy > 110) d.close();
    }
    pega.addEventListener('pointerup', fim); pega.addEventListener('pointercancel', fim);
  }

  /* ---------- Sugestões de uma chave ---------- */
  function abrirSugestoes(id, botao, origem) {
    atual.intencao = id;
    if (botao) botao.setAttribute('aria-expanded', 'true');
    renderSugestoes();
    abrirFolha('sugestoes', 'chave-' + id, !!origem);
    if (origem) voarChave(origem, L.intencao(id).tipoChave);
  }

  function renderSugestoes() {
    var it = L.intencao(atual.intencao);
    var r = L.sugerir(E, it.id, estado.tetos[it.id]);
    $('[data-sugestoes]').innerHTML =
      '<div class="sug-cab">' +
        '<span class="sug-cab__chave" data-slot-chave aria-hidden="true">' + imgChave(it.tipoChave, '96px') + '</span>' +
        '<div><p class="sobretitulo">Tua chave</p><h2 id="sug-titulo">' + esc(it.nome) + '</h2>' +
        '<p class="folha__intro">' + esc(it.intro) + '</p></div></div>' +
      '<div class="orcamento">' +
        '<label for="teto">Até quanto tu quer investir? <output id="teto-valor" for="teto">' + L.precoCurto(r.teto) + '</output></label>' +
        '<input class="faixa" id="teto" type="range" min="' + L.TETO_MIN + '" max="' + L.TETO_MAX + '" step="' + L.TETO_PASSO + '" value="' + r.teto + '" aria-describedby="teto-escala">' +
        '<div class="orcamento__escala" id="teto-escala"><span>' + L.precoCurto(L.TETO_MIN) + '</span><span>' + L.precoCurto(L.TETO_MAX) + '</span></div>' +
      '</div>' +
      '<div class="trilho-chips" role="group" aria-label="Trocar de chave">' + L.INTENCOES.map(function (o) {
        return '<button type="button" class="chip" data-trocar="' + o.id + '" aria-pressed="' + (o.id === it.id) + '">' + esc(o.nome) + '</button>';
      }).join('') + '</div>' +
      '<div data-lista-sug></div>' +
      '<div class="rodape-folha">' +
        '<button type="button" class="botao botao--claro botao--pequeno" data-fechar>Voltar ao painel</button>' +
        '<button type="button" class="botao botao--fantasma botao--pequeno" data-ver-estoque>Ver todo o estoque</button>' +
      '</div>' +
      '<p class="nota-fina">Sugestões a partir dos dados de cada anúncio. Sem promessa de crédito, troca ou avaliação: isso se conversa na loja.</p>';
    renderListaSugestoes(r);
    var faixa = $('#teto');
    faixa.addEventListener('input', function () {
      var v = L.limitarTeto(faixa.value);
      estado.tetos[it.id] = v; $('#teto-valor').textContent = L.precoCurto(v);
      renderListaSugestoes(L.sugerir(E, it.id, v));
    });
    faixa.addEventListener('change', persistir);
  }

  function cartaoSugestao(item, destaque) {
    var v = item.v;
    return '<li class="sugestao' + (destaque ? ' sugestao--destaque' : '') + '" data-item="' + v.cod + '">' +
      '<button type="button" class="sugestao__foto" data-ficha="' + v.cod + '" aria-label="Ver fotos do ' + esc(L.nome(v)) + '">' +
        foto(v, 0, { sizes: destaque ? '(min-width: 700px) 600px, 100vw' : '(min-width: 700px) 260px, 44vw', alt: '', eager: destaque }) +
        (destaque ? '<span class="sugestao__selo">Sugestão principal</span>' : '') +
      '</button>' +
      '<div class="sugestao__info"><p class="sugestao__nome">' + esc(L.nome(v)) + '</p>' +
      '<p class="sugestao__meta">' + esc((v.versao ? v.versao + ' · ' : '') + metaCurta(v)) + '</p>' +
      '<p class="sugestao__preco">' + L.precoBR(v.preco) + '</p>' +
      '<p class="motivo"><b>Aparece porque:</b> ' + esc(item.motivos.join(' · ')) + ' · cabe no teu limite</p>' +
      '<div class="sugestao__acoes">' +
        '<button type="button" class="botao botao--claro" data-ficha="' + v.cod + '">Ver fotos</button>' +
        botaoGuardar(v, 'botao botao--claro botao-guardar') +
      '</div></div></li>';
  }

  function renderListaSugestoes(r) {
    var html = '';
    if (r.dentro.length) {
      html += '<ul class="lista lista--sugestoes">' + r.dentro.map(function (item, i) { return cartaoSugestao(item, i === 0); }).join('') + '</ul>';
    } else {
      html += '<div class="vazio">Nada nessa chave até ' + L.precoBR(r.teto) + '.</div>';
    }
    if (r.acima.length) {
      var n = r.acima.length;
      html += '<div class="aviso-caixa"><p>' + (n > 1 ? 'Mais ' + n + ' opções' : 'Mais 1 opção') + ' nessa chave acima do teu limite. A mais em conta sai por <b>' + L.precoBR(r.proximoTeto) + '</b>.</p>' +
        '<button type="button" class="botao botao--fantasma botao--pequeno" data-ampliar="' + r.proximoTeto + '">Ampliar até ' + L.precoBR(r.proximoTeto) + '</button></div>';
    }
    $('[data-lista-sug]').innerHTML = html;
  }

  function botaoGuardar(v, classe) {
    var g = guardado(v.cod);
    return '<button type="button" class="' + classe + '" data-guardar="' + v.cod + '" aria-pressed="' + g + '">' +
      (g ? 'Guardada' : 'Guardar chave') + '<span class="sr"> do ' + esc(L.nome(v)) + '</span></button>';
  }

  /* Ao guardar a segunda chave (ou mais) pela lista, o convite para comparar aparece ali mesmo. */
  function convidarDuelo(cod) {
    $$('.convite-duelo').forEach(function (x) { x.remove(); });
    var li = $('[data-lista-sug] [data-item="' + cod + '"]');
    if (!li || estado.chaves.length < 2) return;
    var outro = estado.chaves[estado.chaves.length - 2] === cod ? estado.chaves[estado.chaves.length - 1] : estado.chaves[estado.chaves.length - 2];
    var v = veiculo(cod), o = veiculo(outro);
    var c = document.createElement('li');
    c.className = 'convite-duelo';
    c.innerHTML = '<p><b>' + estado.chaves.length + ' chaves no chaveiro.</b> ' +
      (estado.chaves.length === 2 ? 'Bota o ' + esc(L.nome(v)) + ' e o ' + esc(L.nome(o)) + ' lado a lado.' : 'Compara o ' + esc(L.nome(v)) + ' com a última que tu guardou, ou escolhe o par no duelo.') + '</p>' +
      '<button type="button" class="botao botao--vermelho botao--pequeno" data-comparar-agora="' + cod + '" data-com="' + outro + '">Comparar agora</button>';
    li.after(c);
  }

  /* ---------- Ficha ---------- */
  function abrirFicha(cod) {
    var v = veiculo(cod); if (!v) return;
    atual.cod = cod; renderFicha(v); abrirFolha('ficha', 'carro-' + cod);
  }

  function renderFicha(v) {
    var fatos = [
      ['Ano', L.ano(v)], ['Câmbio', v.cambio], ['Motor', v.motor ? v.motor + (v.tipo === 'moto' ? ' cc' : '') : null],
      ['Combustível', v.combustivel], ['Km', v.km != null ? L.precoBR(v.km).replace('R$ ', '') + ' km' : null], ['Cor', v.cor], ['Tipo', v.categoria]
    ].filter(function (f) { return f[1]; });
    var duvida = v.conferir.map(function (c) { return NOMES_DUVIDA[c]; }).filter(Boolean);
    $('[data-corpo-ficha]').innerHTML =
      '<div class="galeria" style="--prop:' + (v.fotos[0].w / v.fotos[0].h).toFixed(4) + '">' +
        '<div class="galeria__trilho" data-trilho tabindex="0" aria-label="Fotos do ' + esc(L.nome(v)) + '. Toque numa foto para ampliar.">' + v.fotos.map(function (f, i) {
          return '<button type="button" class="galeria__item" data-zoom="' + i + '" aria-label="Ampliar foto ' + (i + 1) + ': ' + esc(f.rotulo) + '">' +
            foto(v, i, { sizes: '(min-width: 700px) 640px, 100vw', eager: i === 0 }) + '</button>';
        }).join('') + '</div>' +
        '<button type="button" class="galeria__seta galeria__seta--ant" data-seta="-1" aria-label="Foto anterior" disabled>‹</button>' +
        '<button type="button" class="galeria__seta galeria__seta--prox" data-seta="1" aria-label="Próxima foto">›</button>' +
        '<span class="galeria__contagem" data-contagem>1/' + v.fotos.length + '</span>' +
        '<span class="galeria__dica" aria-hidden="true">Toque pra ampliar</span>' +
      '</div>' +
      '<div class="vistas" role="group" aria-label="Ir para a foto">' + v.fotos.map(function (f, i) {
        return '<button type="button" class="chip" data-vista="' + i + '" aria-pressed="' + (i === 0) + '">' + esc(f.rotulo) + '</button>';
      }).join('') + '</div>' +
      '<div class="ficha__cab"><span class="etiqueta">' + v.cod + '</span>' +
        '<h2 id="ficha-titulo">' + esc(L.nome(v)) + '</h2>' +
        '<p class="sugestao__meta">' + esc((v.versao ? v.versao + ' · ' : '') + L.ano(v)) + '</p>' +
        '<p class="ficha__preco">' + L.precoBR(v.preco) + '</p></div>' +
      '<dl class="fatos">' + fatos.map(function (f) { return '<div><dt>' + f[0] + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('') + '</dl>' +
      (duvida.length ? '<p class="nota-fina">Ficaram de fora até a loja confirmar: ' + esc(duvida.join(', ')) + '. O anúncio traz um valor que não fecha com o modelo.</p>' : '') +
      (v.acessorios.length ? '<details class="acessorios"><summary>Itens do anúncio (' + v.acessorios.length + ')</summary><ul>' +
        v.acessorios.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul></details>' : '') +
      '<p class="nota-fina">Amostra lida em 21/12/2026 no site da loja. Preço e disponibilidade podem ter mudado. <a href="' + esc(v.fonte) + '" target="_blank" rel="noopener">Ver o anúncio original</a>.</p>' +
      '<div class="ficha__acoes">' + botaoGuardar(v, 'botao botao--claro botao-guardar') +
        '<button type="button" class="botao botao--vermelho" data-quero="' + v.cod + '">Quero essa</button></div>';
    ligarGaleria();
  }

  function indiceDe(trilho) { return Math.round(trilho.scrollLeft / Math.max(1, trilho.clientWidth)); }

  function ligarGaleria() {
    var trilho = $('[data-trilho]'), pend = false;
    function marcar() {
      pend = false; var i = indiceDe(trilho), n = trilho.children.length;
      $$('[data-vista]').forEach(function (b, j) { b.setAttribute('aria-pressed', String(j === i)); });
      $('[data-contagem]').textContent = (i + 1) + '/' + n;
      $('[data-seta="-1"]').disabled = i === 0; $('[data-seta="1"]').disabled = i === n - 1;
    }
    trilho.addEventListener('scroll', function () { if (!pend) { pend = true; requestAnimationFrame(marcar); } }, { passive: true });
    trilho.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); irFoto(indiceDe(trilho) + (e.key === 'ArrowRight' ? 1 : -1)); }
    });
  }

  function irFoto(i, instantaneo) {
    var trilho = $('[data-trilho]'); if (!trilho) return;
    i = Math.max(0, Math.min(trilho.children.length - 1, i));
    trilho.scrollTo({ left: i * trilho.clientWidth, behavior: semMovimento() || instantaneo ? 'auto' : 'smooth' });
  }

  /* ---------- Galeria em tela cheia, com aproximação ---------- */
  function abrirZoom(i) {
    var v = veiculo(atual.cod); if (!v) return;
    atual.zoom = i;
    $('[data-zoom-corpo]').innerHTML =
      '<h2 class="sr" id="zoom-titulo">Fotos do ' + esc(L.nome(v)) + '</h2>' +
      '<div class="zoom__trilho" data-zoom-trilho>' + v.fotos.map(function (f, j) {
        var base = 'assets/images/estoque/' + v.cod + '-' + (f.n < 10 ? '0' : '') + f.n;
        return '<div class="zoom__slide" data-slide="' + j + '"><div class="zoom__pan">' +
          '<picture><source type="image/avif" srcset="' + base + '-600w.avif"><img src="' + base + '-600w.webp" width="' + f.w + '" height="' + f.h + '" alt="' + esc(L.nome(v) + ', ' + f.rotulo.toLowerCase()) + '" decoding="async"' + (j === i ? '' : ' loading="lazy"') + '></picture>' +
          '</div></div>';
      }).join('') + '</div>' +
      '<div class="zoom__barra">' +
        '<button type="button" class="zoom__botao" data-zoom-seta="-1" aria-label="Foto anterior">‹</button>' +
        '<span class="zoom__contagem" data-zoom-contagem aria-live="polite"></span>' +
        '<button type="button" class="zoom__botao zoom__botao--lupa" data-aproximar aria-pressed="false">Aproximar</button>' +
        '<button type="button" class="zoom__botao" data-zoom-seta="1" aria-label="Próxima foto">›</button>' +
      '</div>';
    abrirFolha('zoom');
    var tr = $('[data-zoom-trilho]');
    tr.scrollLeft = i * tr.clientWidth;
    marcarZoom();
    var pend = false;
    tr.addEventListener('scroll', function () { if (!pend) { pend = true; requestAnimationFrame(function () { pend = false; marcarZoom(); }); } }, { passive: true });
    tr.addEventListener('dblclick', function (e) { if (e.target.closest('.zoom__pan')) aproximar(); });
    $('[data-aproximar]').focus();
  }

  function marcarZoom() {
    var tr = $('[data-zoom-trilho]'); if (!tr) return;
    var i = indiceDe(tr), n = tr.children.length;
    if (i !== atual.zoom) { $$('.zoom__slide.aproximado', tr).forEach(function (s) { s.classList.remove('aproximado'); }); $('[data-aproximar]').setAttribute('aria-pressed', 'false'); $('[data-aproximar]').textContent = 'Aproximar'; }
    atual.zoom = i;
    $('[data-zoom-contagem]').textContent = (i + 1) + ' de ' + n + ' · ' + veiculo(atual.cod).fotos[i].rotulo;
    $('[data-zoom-seta="-1"]').disabled = i === 0; $('[data-zoom-seta="1"]').disabled = i === n - 1;
  }

  function irZoom(i) {
    var tr = $('[data-zoom-trilho]'); if (!tr) return;
    i = Math.max(0, Math.min(tr.children.length - 1, i));
    tr.scrollTo({ left: i * tr.clientWidth, behavior: semMovimento() ? 'auto' : 'smooth' });
  }

  function aproximar(forcar) {
    var s = $('[data-zoom-trilho] [data-slide="' + atual.zoom + '"]'); if (!s) return;
    var liga = typeof forcar === 'boolean' ? forcar : !s.classList.contains('aproximado');
    s.classList.toggle('aproximado', liga);
    var pan = $('.zoom__pan', s);
    if (liga) { pan.scrollLeft = (pan.scrollWidth - pan.clientWidth) / 2; pan.scrollTop = (pan.scrollHeight - pan.clientHeight) / 2; }
    var b = $('[data-aproximar]'); b.setAttribute('aria-pressed', String(liga)); b.textContent = liga ? 'Afastar' : 'Aproximar';
    $('[data-zoom-trilho]').classList.toggle('travado', liga);
  }

  folhas.zoom.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      if ($('[data-zoom-trilho].travado')) return; // aproximado: as setas deixam a foto andar
      e.preventDefault(); irZoom(atual.zoom + (e.key === 'ArrowRight' ? 1 : -1));
    } else if (e.key === '+' || e.key === '=') { aproximar(true); }
    else if (e.key === '-') { aproximar(false); }
  });

  /* ---------- Guardar no chaveiro ---------- */
  function alternarGuardar(cod, origem) {
    var v = veiculo(cod); if (!v) return;
    var antes = guardado(cod);
    estado.chaves = L.alternarChave(estado.chaves, cod);
    if (antes) estado.duelo = estado.duelo.filter(function (c) { return c !== cod; });
    persistir();
    $$('[data-guardar="' + cod + '"]').forEach(function (b) {
      var g = !antes; b.setAttribute('aria-pressed', String(g));
      if (b.classList.contains('guardar')) b.setAttribute('aria-label', (g ? 'Tirar ' : 'Guardar ') + L.nome(v) + (g ? ' do chaveiro' : ' no chaveiro'));
      else b.innerHTML = (g ? 'Guardada' : 'Guardar chave') + '<span class="sr"> do ' + esc(L.nome(v)) + '</span>';
    });
    anunciar(antes ? L.nome(v) + ' saiu do chaveiro.' : L.nome(v) + ' foi pro chaveiro. ' + estado.chaves.length + (estado.chaves.length > 1 ? ' chaves guardadas.' : ' chave guardada.'));
    if (!antes) { tocarSom(true); voar(origem); if (origem && origem.closest && origem.closest('[data-lista-sug]')) convidarDuelo(cod); }
    else $$('.convite-duelo').forEach(function (x) { x.remove(); });
  }

  function alvoChaveiro() {
    var alvos = [$('.aba__argola'), $('.topo__chaveiro')];
    for (var i = 0; i < alvos.length; i++) { var r = alvos[i] && alvos[i].getBoundingClientRect(); if (r && r.width) return r; }
    return null;
  }

  function voar(origem) {
    var c = $$('[data-contador]');
    var pulo = function () { c.forEach(function (x) { x.classList.remove('pulo'); void x.offsetWidth; x.classList.add('pulo'); }); };
    if (semMovimento() || !origem || !origem.getBoundingClientRect) { pulo(); return; }
    var de = origem.getBoundingClientRect(), para = alvoChaveiro();
    if (!para) { pulo(); return; }
    var el = document.createElement('div'); el.className = 'voo';
    el.innerHTML = imgChave('carro', '40px');
    var x0 = de.left + de.width / 2 - 20, y0 = de.top + de.height / 2 - 34;
    var x1 = para.left + para.width / 2 - 20, y1 = para.top + para.height / 2 - 34;
    el.style.left = x0 + 'px'; el.style.top = y0 + 'px';
    var aberta = Object.keys(folhas).map(function (k) { return folhas[k]; }).filter(function (d) { return d.open; }).pop();
    (aberta || document.body).appendChild(el);
    var a = el.animate([
      { transform: 'translate(0,0) rotate(0) scale(1)', opacity: 1 },
      { transform: 'translate(' + (x1 - x0) * .5 + 'px,' + ((y1 - y0) * .5 - 90) + 'px) rotate(-25deg) scale(1.1)', opacity: 1 },
      { transform: 'translate(' + (x1 - x0) + 'px,' + (y1 - y0) + 'px) rotate(10deg) scale(.5)', opacity: .3 }
    ], { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)' });
    a.onfinish = function () { el.remove(); pulo(); };
  }

  function contadores() {
    var n = estado.chaves.length;
    $$('[data-contador]').forEach(function (c) { c.textContent = n; c.setAttribute('data-zero', String(n === 0)); });
  }

  /* ---------- Chaveiro ---------- */
  function renderChaveiro() {
    var vs = estado.chaves.map(veiculo).filter(Boolean), par = L.parDoDuelo(estado.chaves, estado.duelo);
    var html = '<h2 id="chaveiro-titulo">Teu chaveiro</h2>';
    if (!vs.length) {
      html += '<div class="vazio"><p>Teu chaveiro tá vazio.</p><p>Toca numa chave do painel e guarda as que te interessarem. Elas ficam salvas neste aparelho.</p></div>' +
        '<div class="rodape-folha"><button type="button" class="botao botao--vermelho" data-ir-painel-folha>Escolher uma chave</button></div>';
    } else {
      html += '<p class="folha__intro">' + vs.length + (vs.length > 1 ? ' chaves guardadas' : ' chave guardada') + ' neste aparelho.' + (vs.length > 2 ? ' Marca duas em “No duelo” pra comparar.' : '') + '</p>' +
        '<div class="argola-grande" aria-hidden="true"><div class="argola-grande__anel"></div><div class="argola-grande__tags">' +
        vs.map(function (v, i) { var r = (i - (vs.length - 1) / 2) * 7; return '<span class="mini-tag" style="--r:' + r + 'deg">' + esc(v.modelo) + '<br>' + v.cod + '</span>'; }).join('') +
        '</div></div>' +
        '<ul class="lista">' + vs.map(function (v) {
          var noDuelo = par.indexOf(v.cod) >= 0;
          return '<li class="guardado">' + foto(v, 0, { sizes: '88px', alt: '' }) +
            '<div><p class="sugestao__nome">' + esc(L.nome(v)) + '</p><p class="sugestao__meta">' + esc(L.ano(v)) + ' · cód. ' + v.cod + ' · <b>' + L.precoBR(v.preco) + '</b></p>' +
            '<div class="guardado__acoes">' +
              '<button type="button" data-ficha="' + v.cod + '">Ver ficha</button>' +
              (vs.length > 1 ? '<button type="button" data-duelista="' + v.cod + '" aria-pressed="' + noDuelo + '">No duelo</button>' : '') +
              '<button type="button" data-remover="' + v.cod + '">Remover<span class="sr"> ' + esc(L.nome(v)) + '</span></button>' +
            '</div></div></li>';
        }).join('') + '</ul>' +
        '<div class="rodape-folha">' +
          '<button type="button" class="botao botao--claro" data-abrir="duelo"' + (vs.length < 2 ? ' disabled' : '') + '>Comparar no duelo</button>' +
          '<button type="button" class="botao botao--vermelho" data-abrir="mensagem">Preparar mensagem</button>' +
        '</div>' + (vs.length < 2 ? '<p class="nota-fina">Guarda mais uma chave pra comparar as duas no duelo.</p>' : '');
    }
    $('[data-chaveiro]').innerHTML = html;
  }

  function alternarDuelista(cod, onde) {
    var par = L.parDoDuelo(estado.chaves, estado.duelo);
    if (par.indexOf(cod) >= 0) par = par.filter(function (c) { return c !== cod; });
    else { par.push(cod); if (par.length > 2) par.shift(); }
    estado.duelo = par; persistir();
    if (onde === 'duelo') { renderDuelo(); var x = $('[data-par="' + cod + '"]'); if (x) x.focus(); return; }
    renderChaveiro();
    var b = $('[data-duelista="' + cod + '"]'); if (b) b.focus();
  }

  /* ---------- Duelo ---------- */
  function renderDuelo() {
    var par = L.parDoDuelo(estado.chaves, estado.duelo).map(veiculo);
    var html = '<h2 id="duelo-titulo">Duelo de chaves</h2>';
    if (par.length < 2) {
      html += '<div class="vazio"><p>Guarda duas chaves pra colocar no duelo.</p><p>Tu tem ' + estado.chaves.length + ' no chaveiro.</p></div>' +
        '<div class="rodape-folha"><button type="button" class="botao botao--vermelho" data-ir-painel-folha>Escolher no painel</button></div>';
      $('[data-duelo]').innerHTML = html;
      return;
    }
    var a = par[0], b = par[1], c = L.comparar(a, b), d = L.detalharDuelo(a, b);
    var temDentro = d.fotos.dentro.some(function (i) { return i >= 0; });
    if (!temDentro) atual.lado = 'fora';
    var lado = atual.lado;
    var col = function (v, k) {
      var i = d.fotos[lado][k];
      return '<div class="duelista">' +
        (i >= 0 ? '<button type="button" class="duelista__foto" data-ficha="' + v.cod + '" aria-label="Ver ficha do ' + esc(L.nome(v)) + '">' + foto(v, i, { sizes: '45vw', alt: L.nome(v) + ', ' + v.fotos[i].rotulo.toLowerCase() }) + '<span>' + esc(v.fotos[i].rotulo) + '</span></button>'
          : '<div class="duelista__semfoto">Sem foto ' + (lado === 'dentro' ? 'de dentro' : 'de fora') + ' no anúncio</div>') +
        '<p class="duelista__nome">' + esc(L.nome(v)) + '<br><small>' + esc(v.versao) + '</small></p>' +
        '<p class="duelista__preco">' + L.precoBR(v.preco) + '</p>' +
        '<button type="button" class="botao botao--vermelho" data-escolher="' + v.cod + '">Fico com essa</button></div>';
    };
    var lista = function (titulo, itens) {
      return '<details class="itens"' + (itens.length && itens.length < 8 ? ' open' : '') + '><summary>' + esc(titulo) + ' <span>(' + itens.length + ')</span></summary>' +
        (itens.length ? '<ul>' + itens.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '<p>Nenhum.</p>') + '</details>';
    };
    if (estado.chaves.length > 2) {
      var parCods = par.map(function (v) { return v.cod; });
      html += '<div class="par" role="group" aria-label="Escolher quem duela (marca duas)">' + estado.chaves.map(function (cod) {
        var v = veiculo(cod);
        return '<button type="button" class="chip" data-par="' + cod + '" aria-pressed="' + (parCods.indexOf(cod) >= 0) + '">' + esc(v.modelo + ' ' + v.anoMod) + '</button>';
      }).join('') + '</div>';
    }
    html +=
      (d.mesmoPreco
        ? '<div class="empate" role="status"><strong>Mesmo preço</strong><span>' + L.precoBR(a.preco) + ' cada. Aí a escolha é pelo ano, pela carroceria e pelo teu uso.</span></div>'
        : '<div class="diferenca" role="status"><strong>Diferença: ' + L.precoBR(c.diferenca) + '</strong>' + esc(c.texto) + '</div>') +
      '<div class="lados" role="group" aria-label="Comparar fotos">' +
        '<button type="button" class="chip" data-lado="fora" aria-pressed="' + (lado === 'fora') + '">Por fora</button>' +
        '<button type="button" class="chip" data-lado="dentro" aria-pressed="' + (lado === 'dentro') + '"' + (temDentro ? '' : ' disabled') + '>Por dentro</button>' +
      '</div>' +
      '<div class="duelo">' + col(a, 0) + '<span class="duelo__vs" aria-hidden="true">VS</span>' + col(b, 1) + '</div>' +
      '<table class="comparacao"><caption class="sr">Diferenças entre ' + esc(L.nome(a)) + ' e ' + esc(L.nome(b)) + '</caption>' +
        '<thead><tr><th scope="col"><span class="sr">Item</span></th><th scope="col">' + esc(a.modelo) + '</th><th scope="col">' + esc(b.modelo) + '</th></tr></thead><tbody>' +
        d.linhas.map(function (x) {
          return '<tr class="' + (x.igual ? 'igual' : 'difere') + '"><th scope="row">' + x.campo + '</th><td>' + esc(x.a) + '</td><td>' + esc(x.b) + '</td></tr>';
        }).join('') + '</tbody></table>' +
      (d.maisNovo ? '<p class="nota-fina">Modelo mais novo: <b>' + esc(L.nome(veiculo(d.maisNovo))) + '</b>.</p>' : '') +
      '<h3 class="itens__titulo">Itens dos anúncios</h3>' +
      lista('Nos dois anúncios', d.emComum) +
      lista('Só no anúncio do ' + L.nome(b), d.soNoB) +
      lista('Só no anúncio do ' + L.nome(a), d.soNoA) +
      '<p class="nota-fina">Se um item não aparece num anúncio, não quer dizer que o veículo não tenha. Vale confirmar na loja.</p>' +
      '<div class="rodape-folha">' +
        '<button type="button" class="botao botao--claro" data-escolher-duas>Quero ver as duas</button>' +
        '<button type="button" class="botao botao--fantasma" data-copiar-resumo>Copiar resumo</button>' +
        (navigator.share ? '<button type="button" class="botao botao--fantasma" data-compartilhar-resumo>Compartilhar</button>' : '') +
      '</div>' +
      '<p class="estado-copia" aria-live="polite" data-estado-resumo></p>' +
      '<p class="nota-fina">Escolher uma não tira a outra do teu chaveiro.</p>';
    $('[data-duelo]').innerHTML = html;
  }

  function copiarTexto(texto, status, campo) {
    var ok = function () { status.textContent = 'Copiado!'; };
    var reserva = function () {
      var t = campo || document.createElement('textarea');
      if (!campo) { t.value = texto; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0'; status.parentNode.appendChild(t); }
      t.select();
      try { document.execCommand('copy'); ok(); } catch (e) { status.textContent = 'Não deu pra copiar sozinho: seleciona o texto e copia.'; }
      if (!campo) t.remove();
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(texto).then(ok, reserva);
    else reserva();
  }

  /* ---------- Mensagem: lista gerada + recado livre, separados ---------- */
  function codsMensagem() {
    var base = atual.mensagem || estado.chaves;
    return base.filter(function (c) { return !!veiculo(c); });
  }

  function textoMensagem() { return L.montarMensagem(E, codsMensagem(), atual.recado); }

  function renderMensagem() {
    var cods = codsMensagem();
    $('[data-mensagem]').innerHTML =
      '<h2 id="msg-titulo">Prévia da mensagem</h2>' +
      '<p class="folha__intro">Nada é enviado neste conceito. Tu escolhe os veículos e escreve o teu recado.</p>' +
      '<div class="conversa"><div class="conversa__destino"><span class="conversa__avatar" aria-hidden="true">ZL</span>' +
        '<span><b>Zé Lemos Automóveis</b><br>WhatsApp da loja: a confirmar</span></div>' +
        '<p class="balao" id="msg-previa" data-previa aria-live="polite">' + esc(textoMensagem()) + '</p></div>' +
      (cods.length ? '<div class="incluidas" role="group" aria-label="Veículos na mensagem">' + cods.map(function (c) {
        var v = veiculo(c);
        return '<button type="button" data-tirar="' + c + '">' + esc(L.nome(v) + ' ' + L.ano(v)) + '<span aria-hidden="true">×</span><span class="sr"> tirar da mensagem</span></button>';
      }).join('') + '</div>' : '') +
      '<label class="recado" for="msg-recado"><span>Teu recado <small>(opcional)</small></span>' +
        '<textarea id="msg-recado" rows="2" placeholder="Ex.: Posso ir sábado?">' + esc(atual.recado) + '</textarea></label>' +
      '<div class="rodape-folha"><button type="button" class="botao botao--vermelho" data-copiar>Copiar mensagem</button>' +
        '<button type="button" class="botao botao--claro" aria-disabled="true" data-whats-conceito>Abrir no WhatsApp</button></div>' +
      '<p class="estado-copia" aria-live="polite" data-estado-copia></p>' +
      '<p class="nota-fina">Neste conceito o botão do WhatsApp não abre nada: o número oficial da loja ainda vai ser confirmado. Na versão oficial, ele abre a conversa já com o texto.</p>';
    $('#msg-recado').addEventListener('input', function (e) {
      atual.recado = e.target.value;
      $('[data-previa]').textContent = textoMensagem();
    });
  }

  function abrirMensagem(cods) {
    atual.mensagem = cods || null;
    renderMensagem(); abrirFolha('mensagem', 'mensagem');
  }

  /* ---------- Estoque ---------- */
  function renderGrade() {
    var lista = L.filtrarEstoque(E, filtro);
    $('[data-total]').textContent = E.length;
    $('[data-grade]').innerHTML = lista.map(function (v) {
      var g = guardado(v.cod);
      return '<li><div class="cartao"><span class="etiqueta">' + v.cod + '</span>' +
        '<button type="button" class="guardar" data-guardar="' + v.cod + '" aria-pressed="' + g + '" aria-label="' + (g ? 'Tirar ' : 'Guardar ') + esc(L.nome(v)) + (g ? ' do chaveiro' : ' no chaveiro') + '">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-argola"/></svg></button>' +
        '<button type="button" class="cartao__abrir" data-ficha="' + v.cod + '">' +
          '<span class="cartao__foto">' + foto(v, 0, { sizes: '(min-width: 960px) 280px, (min-width: 700px) 33vw, 50vw' }) + '</span>' +
          '<span class="cartao__info"><span class="cartao__nome">' + esc(L.nome(v)) + '</span>' +
          '<span class="cartao__meta">' + esc((v.versao ? v.versao + ' · ' : '') + metaCurta(v)) + '</span>' +
          '<span class="cartao__preco">' + L.precoBR(v.preco) + '</span></span></button></div></li>';
    }).join('');
  }

  $$('[data-tipo]').forEach(function (b) {
    b.addEventListener('click', function () {
      filtro.tipo = b.getAttribute('data-tipo');
      $$('[data-tipo]').forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); });
      renderGrade();
    });
  });
  $('.segmentado').addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    var bs = $$('[data-tipo]'), i = bs.indexOf(document.activeElement);
    if (i < 0) return;
    var n = bs[(i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length]; n.focus(); n.click();
  });
  $('[data-ordem]').addEventListener('change', function (e) { filtro.ordem = e.target.value; renderGrade(); });

  /* ---------- Café ---------- */
  var cafeBotao = $('#cafe'), cafeConvite = $('#cafe-convite');
  function cafe(abrir) {
    cafeConvite.hidden = !abrir; cafeBotao.setAttribute('aria-expanded', String(abrir));
    if (abrir) $('a, button', cafeConvite).focus();
  }
  cafeBotao.addEventListener('click', function () { cafe(cafeConvite.hidden); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !cafeConvite.hidden) { cafe(false); cafeBotao.focus(); } });
  document.addEventListener('click', function (e) { if (!cafeConvite.hidden && !e.target.closest('.cafe')) cafe(false); });

  /* ---------- Navegação ---------- */
  function irPara(sel) {
    var alvo = $(sel); if (!alvo) return;
    alvo.scrollIntoView({ behavior: semMovimento() ? 'auto' : 'smooth', block: 'start' });
    if (sel === '#painel') {
      setTimeout(function () { alvo.focus({ preventScroll: true }); if (!semMovimento()) balancarTodas(false); }, semMovimento() ? 0 : 420);
    }
  }

  function fecharTodas() { Object.keys(folhas).forEach(function (k) { if (folhas[k].open) folhas[k].close(); }); }

  function atualizarTudo() {
    contadores(); renderGrade();
    if (folhas.chaveiro.open) renderChaveiro();
    if (folhas.duelo.open) renderDuelo();
    if (folhas.sugestoes.open) {
      // Volta para a mesma chave, no mesmo limite e na mesma altura da lista.
      var corpo = $('.folha__corpo', folhas.sugestoes), y = corpo.scrollTop, convite = $('[data-comparar-agora]');
      var codConvite = convite && convite.getAttribute('data-comparar-agora');
      renderListaSugestoes(L.sugerir(E, atual.intencao, estado.tetos[atual.intencao]));
      if (codConvite && guardado(codConvite)) convidarDuelo(codConvite); // o convite (e o foco de volta) continuam ali
      corpo.scrollTop = y;
    }
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('button, a'); if (!t) return;
    var d = t.dataset;
    if (d.chave) { soltarChave(t); return; }
    if ('irPainel' in d) { e.preventDefault(); cafe(false); fecharTodas(); irPara('#painel'); return; }
    if ('irPainelFolha' in d) { fecharTodas(); irPara('#painel'); return; }
    if (d.zoom) { abrirZoom(Number(d.zoom)); return; }
    if (d.ficha) { abrirFicha(d.ficha); return; }
    if (d.guardar) { e.stopPropagation(); alternarGuardar(d.guardar, t); return; }
    if (d.trocar) { atual.intencao = d.trocar; renderSugestoes(); history.replaceState(null, '', '#chave-' + d.trocar); $('[data-trocar="' + d.trocar + '"]').focus(); return; }
    if (d.ampliar) {
      // O limite aplicado é exatamente o prometido no botão.
      var v = L.limitarTeto(Number(d.ampliar));
      estado.tetos[atual.intencao] = v; persistir();
      $('#teto').value = v; $('#teto-valor').textContent = L.precoCurto(v);
      renderListaSugestoes(L.sugerir(E, atual.intencao, v)); anunciar('Limite ampliado para ' + L.precoBR(v) + '.');
      $('#teto').focus(); return;
    }
    if ('verEstoque' in d) { fecharTodas(); irPara('#estoque'); return; }
    if (d.seta) { var tr = $('[data-trilho]'); irFoto(indiceDe(tr) + Number(d.seta)); return; }
    if (d.vista) { irFoto(Number(d.vista)); return; }
    if (d.zoomSeta) { irZoom(atual.zoom + Number(d.zoomSeta)); return; }
    if ('aproximar' in d) { aproximar(); return; }
    if (d.quero) { abrirMensagem([d.quero]); return; }
    if (d.compararAgora) {
      estado.duelo = [d.com, d.compararAgora]; persistir();
      renderDuelo(); abrirFolha('duelo', 'duelo'); return;
    }
    if (d.abrir) {
      if (t.disabled) return;
      if (d.abrir === 'chaveiro') { renderChaveiro(); abrirFolha('chaveiro', 'chaveiro'); }
      if (d.abrir === 'duelo') { renderDuelo(); abrirFolha('duelo', 'duelo'); }
      if (d.abrir === 'mensagem') abrirMensagem(null);
      return;
    }
    if (d.remover) {
      var rv = veiculo(d.remover);
      estado.chaves = L.removerChave(estado.chaves, d.remover);
      estado.duelo = estado.duelo.filter(function (c) { return c !== d.remover; });
      persistir(); renderChaveiro(); renderGrade(); anunciar(L.nome(rv) + ' saiu do chaveiro.');
      var prox = $('[data-remover]') || $('#chaveiro-titulo'); if (prox) { prox.setAttribute('tabindex', '-1'); prox.focus(); }
      return;
    }
    if (d.duelista) { alternarDuelista(d.duelista); return; }
    if (d.par) { alternarDuelista(d.par, 'duelo'); return; }
    if (d.lado) { if (t.disabled) return; atual.lado = d.lado; renderDuelo(); $('[data-lado="' + d.lado + '"]').focus(); return; }
    if (d.escolher) { abrirMensagem([d.escolher]); return; }
    if ('escolherDuas' in d) { abrirMensagem(L.parDoDuelo(estado.chaves, estado.duelo)); return; }
    if ('copiarResumo' in d || 'compartilharResumo' in d) {
      var p = L.parDoDuelo(estado.chaves, estado.duelo).map(veiculo), texto = L.resumoDuelo(p[0], p[1]), st = $('[data-estado-resumo]');
      if ('compartilharResumo' in d && navigator.share) navigator.share({ title: 'Duelo de chaves', text: texto }).catch(function () {});
      else copiarTexto(texto, st);
      return;
    }
    if (d.tirar) {
      // Só a lista muda: o recado escrito continua.
      atual.mensagem = codsMensagem().filter(function (c) { return c !== d.tirar; });
      renderMensagem(); var nx = $('[data-tirar]') || $('#msg-recado'); nx.focus(); return;
    }
    if ('copiar' in d) { copiarTexto(textoMensagem(), $('[data-estado-copia]')); return; }
    if ('whatsConceito' in d) { $('[data-estado-copia]').textContent = 'No conceito não há envio. Usa “Copiar mensagem”.'; return; }
    if ('som' in d) {
      estado.som = !estado.som; persistir(); marcarSom();
      anunciar(estado.som ? 'Som das chaves ligado.' : 'Som das chaves desligado.');
      tocarSom(false); return;
    }
    if ('fecharCafe' in d) { cafe(false); cafeBotao.focus(); return; }
    if ('fechar' in d) { var dl = t.closest('dialog'); if (dl) dl.close(); }
  });

  /* Links diretos: #chave-moto, #carro-00936, #chaveiro, #duelo, #mensagem */
  function abrirPeloEndereco() {
    var h = decodeURIComponent(location.hash.slice(1));
    var m;
    if ((m = /^chave-(\w+)$/.exec(h)) && L.intencao(m[1])) abrirSugestoes(m[1], $('[data-chave="' + m[1] + '"]'), null);
    else if ((m = /^carro-(\d{5})$/.exec(h)) && veiculo(m[1])) abrirFicha(m[1]);
    else if (h === 'chaveiro') { renderChaveiro(); abrirFolha('chaveiro'); }
    else if (h === 'duelo') { renderDuelo(); abrirFolha('duelo'); }
    else if (h === 'mensagem') abrirMensagem(null);
  }

  window.addEventListener('hashchange', function () {
    if (/^#(chave-\w+|carro-\d{5}|chaveiro|duelo|mensagem)$/.test(location.hash)) { var h = location.hash; fecharTodas(); history.replaceState(null, '', h); abrirPeloEndereco(); }
  });

  montarPainel();
  renderGrade();
  contadores();
  marcarSom();
  abrirPeloEndereco();
})();
