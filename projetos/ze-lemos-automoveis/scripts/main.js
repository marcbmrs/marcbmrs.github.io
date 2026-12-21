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
  var atual = { intencao: null, cod: null, mensagem: null };

  var CHAVE_TODAS = { id: 'todas', nome: 'Ver todas', etiqueta: ['Ver', 'todas'], tipoChave: 'carro' };
  var NOMES_DUVIDA = { km: 'quilometragem', combustivel: 'combustível', marca: 'marca', motor: 'motor', portas: 'portas' };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function veiculo(cod) { return L.existe(E, cod); }
  function guardado(cod) { return estado.chaves.indexOf(cod) >= 0; }
  function anunciar(t) { var a = $('[data-anuncio]'); a.textContent = ''; setTimeout(function () { a.textContent = t; }, 30); }
  function persistir() { L.salvar(arm, estado); contadores(); }

  /* ---------- Desenho da chave (SVG) ---------- */
  function svgChave(it, numero, classe) {
    var linhas = it.etiqueta;
    var tam = linhas.length > 1 ? 17 : 19;
    var y0 = linhas.length > 1 ? 106 : 118;
    var texto = linhas.map(function (l, i) {
      var y = y0 + i * (tam + 2), ajuste = l.length > 6 ? ' textLength="58" lengthAdjust="spacingAndGlyphs"' : '';
      return '<text x="64" y="' + (y + 0.9) + '" text-anchor="middle" font-size="' + tam + '"' + ajuste + ' class="etq-texto etq-relevo">' + esc(l) + '</text>' +
        '<text x="64" y="' + y + '" text-anchor="middle" font-size="' + tam + '"' + ajuste + ' class="etq-texto">' + esc(l) + '</text>';
    }).join('');
    // Controle (ou chave de moto) atrás, pendurado para a direita; etiqueta de couro na frente.
    var chave = it.tipoChave === 'moto'
      ? '<g transform="rotate(-16 80 30)">' +
          '<circle cx="90" cy="38" r="5.5" fill="none" stroke="url(#g-metal)" stroke-width="2.4"/>' +
          '<path d="M90 96h11v9l3 3v8l-3 3v9l3 3v8l-3 3v11l-5.5 8-5.5-8z" fill="url(#g-lamina)" stroke="#6d737a" stroke-width=".7"/>' +
          '<path d="M95 102v54" stroke="#80868d" stroke-width="1.2"/>' +
          '<path d="M78 50a8 8 0 0 1 8-8h20a8 8 0 0 1 8 8v26a16 16 0 0 1-16 16h-4a16 16 0 0 1-16-16z" fill="url(#g-fob)" stroke="#0a0b0c"/>' +
          '<circle cx="96" cy="53" r="4.2" fill="#2b2f34" stroke="#0a0b0c"/>' +
          '<path d="M83 60q13-5 26 0" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="2"/>' +
          '<circle cx="96" cy="73" r="5" fill="none" stroke="#c3172a" stroke-width="1.6"/>' +
        '</g>'
      : '<g transform="rotate(-16 80 30)">' +
          '<circle cx="92" cy="38" r="5.5" fill="none" stroke="url(#g-metal)" stroke-width="2.4"/>' +
          '<path d="M95 104h12v70l-6 11-6-7z" fill="url(#g-lamina)" stroke="#6d737a" stroke-width=".7"/>' +
          '<path d="M98.5 112q4 7 0 14t0 14q4 7 0 14t0 12" fill="none" stroke="#5e646b" stroke-width="1.4"/>' +
          '<rect x="82" y="43" width="38" height="64" rx="13" fill="url(#g-fob)" stroke="#0a0b0c"/>' +
          '<path d="M87 50q14-5 28 0" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="2"/>' +
          '<circle cx="101" cy="61" r="6.2" fill="#30343a" stroke="#0b0c0e"/><path d="M98.6 61.4h4.8v3.4h-4.8zM99.4 61.4v-1.6a1.6 1.6 0 0 1 3.2 0v1.6" fill="none" stroke="#dfe3e7" stroke-width=".9"/>' +
          '<circle cx="101" cy="77" r="6.2" fill="#30343a" stroke="#0b0c0e"/><path d="M98.6 77.4h4.8v3.4h-4.8zM99.4 77.4v-1.6a1.6 1.6 0 0 1 3.2-.4" fill="none" stroke="#dfe3e7" stroke-width=".9"/>' +
          '<circle cx="101" cy="93" r="6.2" fill="#30343a" stroke="#0b0c0e"/><path d="M98 94.5h6l-1-2.6h-4z" fill="none" stroke="#dfe3e7" stroke-width=".9"/>' +
        '</g>';
    var etiqueta =
      '<g transform="rotate(5 72 34)">' +
        '<rect x="67" y="31" width="10" height="13" rx="2.5" fill="url(#g-metal)" stroke="#6b7178" stroke-width=".6"/>' +
        '<rect x="26" y="42" width="76" height="128" rx="16" fill="url(#g-couro)" stroke="#5e0811"/>' +
        '<rect x="30" y="46" width="24" height="120" rx="12" fill="rgba(255,255,255,.07)"/>' +
        '<rect x="32" y="48" width="64" height="116" rx="12" fill="none" stroke="#f6d9cc" stroke-width="1.3" stroke-dasharray="3.4 2.6" opacity=".8"/>' +
        '<circle cx="72" cy="59" r="5" fill="#2a0710" stroke="url(#g-metal)" stroke-width="2.4"/>' +
        '<text x="64" y="84" text-anchor="middle" class="etq-numero">Nº ' + numero + '</text>' + texto +
        '<text x="64" y="156" text-anchor="middle" class="etq-rodape">ZÉ LEMOS</text>' +
      '</g>';
    var argola =
      '<circle cx="80" cy="22" r="13" fill="none" stroke="#3b3f45" stroke-width="5.6"/>' +
      '<circle cx="80" cy="22" r="13" fill="none" stroke="url(#g-metal)" stroke-width="4"/>' +
      '<path d="M70 15a13 13 0 0 1 14-6" fill="none" stroke="#fff" stroke-width="1.2" opacity=".85" stroke-linecap="round"/>';
    return '<svg class="' + (classe || '') + '" viewBox="18 2 136 228" aria-hidden="true" focusable="false"><g filter="url(#f-sombra)">' + chave + etiqueta + '</g>' + argola + '</svg>';
  }

  /* ---------- Fotos ---------- */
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
      var rotulo = it.id === 'todas' ? 'Ver todas as chaves do estoque' : 'Chave ' + it.nome + ': ver sugestões';
      return '<li><button type="button" class="gancho" data-chave="' + it.id + '"' + (it.id === 'todas' ? '' : ' aria-haspopup="dialog" aria-expanded="false"') + ' aria-label="' + esc(rotulo) + '">' +
        '<span class="gancho__chave">' + svgChave(it, '0' + (i + 1)) + '</span></button></li>';
    }).join('');
    if (!semMovimento()) balancarTodas(true);
  }

  function balancarTodas(inicial) {
    $$('.gancho__chave').forEach(function (k, i) {
      k.classList.remove('balanca', 'tilinta');
      void k.offsetWidth;
      k.style.setProperty('--atraso', (inicial ? .25 : 0) + i * .07 + 's');
      k.classList.add('balanca');
    });
  }

  $('[data-ganchos]').addEventListener('animationend', function (e) {
    if (e.target.classList && e.target.classList.contains('gancho__chave') && !e.target.classList.contains('solta')) {
      e.target.classList.remove('balanca', 'tilinta');
    }
  });

  function soltarChave(botao) {
    var id = botao.getAttribute('data-chave');
    if (id === 'todas') { irPara('#estoque'); return; }
    if (semMovimento()) { abrirSugestoes(id, botao); return; }
    var todos = $$('.gancho');
    var idx = todos.indexOf(botao);
    todos.forEach(function (b, i) {
      if (b === botao) return;
      var k = $('.gancho__chave', b);
      var perto = Math.abs(i - idx) <= 1 || Math.abs(i - idx) === 3;
      if (!perto) return;
      k.classList.remove('balanca', 'tilinta'); void k.offsetWidth;
      k.style.setProperty('--lado', (i < idx ? -7 : 7) + 'deg');
      k.classList.add('tilinta');
    });
    var k = $('.gancho__chave', botao);
    k.classList.remove('balanca', 'tilinta'); void k.offsetWidth;
    k.classList.add('solta');
    setTimeout(function () { abrirSugestoes(id, botao); }, 430);
  }

  function devolverChaves() {
    $$('.gancho').forEach(function (b) {
      if (b.hasAttribute('aria-expanded')) b.setAttribute('aria-expanded', 'false');
      var k = $('.gancho__chave', b);
      if (k.classList.contains('solta')) {
        k.classList.remove('solta');
        if (!semMovimento()) { void k.offsetWidth; k.style.setProperty('--atraso', '0s'); k.classList.add('balanca'); }
      }
    });
  }

  /* ---------- Folhas ---------- */
  var folhas = {
    sugestoes: $('#folha-sugestoes'), ficha: $('#folha-ficha'), chaveiro: $('#folha-chaveiro'), duelo: $('#folha-duelo'), mensagem: $('#folha-mensagem')
  };

  // Para devolver o foco mesmo quando a lista foi redesenhada enquanto a folha estava aberta.
  function seletorDe(el) {
    if (!el) return null;
    var attrs = ['data-ficha', 'data-abrir', 'data-chave', 'data-quero', 'data-escolher', 'data-guardar'];
    for (var i = 0; i < attrs.length; i++) {
      if (el.hasAttribute(attrs[i])) return (el.className ? '.' + el.className.trim().split(/\s+/).join('.') : '') + '[' + attrs[i] + '="' + el.getAttribute(attrs[i]) + '"]';
    }
    return null;
  }

  function abrirFolha(nome, hash) {
    var d = folhas[nome];
    if (!d.open) {
      var ativo = document.activeElement;
      d._gatilho = ativo && ativo !== document.body ? ativo : null;
      d._gatilhoSel = seletorDe(d._gatilho);
      try { d.showModal(); } catch (e) { d.setAttribute('open', ''); }
    }
    var corpo = $('.folha__corpo', d); corpo.scrollTop = 0;
    if (hash) history.replaceState(null, '', '#' + hash);
  }

  Object.keys(folhas).forEach(function (nome) {
    var d = folhas[nome];
    d.addEventListener('close', function () {
      if (nome === 'sugestoes') devolverChaves();
      var aberta = Object.keys(folhas).filter(function (n) { return folhas[n].open; });
      if (!aberta.length) history.replaceState(null, '', location.pathname + location.search);
      atualizarTudo();
      var volta = d._gatilho; d._gatilho = null;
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
    arrastavel(d);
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
  function abrirSugestoes(id, botao) {
    atual.intencao = id;
    if (botao) botao.setAttribute('aria-expanded', 'true');
    renderSugestoes(true);
    abrirFolha('sugestoes', 'chave-' + id);
  }

  function renderSugestoes(chegando) {
    var it = L.intencao(atual.intencao), idx = L.INTENCOES.indexOf(it);
    var r = L.sugerir(E, it.id, estado.tetos[it.id]);
    $('[data-sugestoes]').innerHTML =
      '<div class="cab-chave">' + svgChave(it, '0' + (idx + 1), 'cab-chave__desenho' + (chegando && !semMovimento() ? ' chega' : '')) +
        '<div><p class="sobretitulo">Tua chave</p><h2 id="sug-titulo">' + esc(it.nome) + '</h2></div></div>' +
      '<p class="folha__intro">' + esc(it.intro) + '</p>' +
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

  function renderListaSugestoes(r) {
    var it = r.intencao, html = '';
    if (r.dentro.length) {
      html += '<ul class="lista">' + r.dentro.map(function (item) {
        var v = item.v;
        return '<li class="sugestao">' +
          '<button type="button" class="sugestao__foto" data-ficha="' + v.cod + '" aria-label="Ver fotos do ' + esc(L.nome(v)) + '">' + foto(v, 0, { sizes: '96px', alt: '' }) + '</button>' +
          '<div><p class="sugestao__nome">' + esc(L.nome(v)) + '</p>' +
          '<p class="sugestao__meta">' + esc((v.versao ? v.versao + ' · ' : '') + metaCurta(v)) + '</p>' +
          '<p class="sugestao__preco">' + L.precoBR(v.preco) + '</p>' +
          '<p class="motivo"><b>Aparece porque:</b> ' + esc(item.motivos.join(' · ')) + ' · cabe no teu limite</p>' +
          '<div class="sugestao__acoes">' +
            '<button type="button" class="botao botao--claro" data-ficha="' + v.cod + '">Ver fotos</button>' +
            botaoGuardar(v, 'botao botao--claro botao-guardar') +
          '</div></div></li>';
      }).join('') + '</ul>';
    } else {
      html += '<div class="vazio">Nada nessa chave até ' + L.precoCurto(r.teto) + '.</div>';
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
        '<div class="galeria__trilho" data-trilho tabindex="0" aria-label="Fotos do ' + esc(L.nome(v)) + '">' + v.fotos.map(function (f, i) {
          return '<div class="galeria__item">' + foto(v, i, { sizes: '(min-width: 700px) 640px, 100vw', eager: i === 0 }) + '</div>';
        }).join('') + '</div>' +
        '<button type="button" class="galeria__seta galeria__seta--ant" data-seta="-1" aria-label="Foto anterior" disabled>‹</button>' +
        '<button type="button" class="galeria__seta galeria__seta--prox" data-seta="1" aria-label="Próxima foto">›</button>' +
        '<span class="galeria__contagem" data-contagem>1/' + v.fotos.length + '</span>' +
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

  function ligarGaleria() {
    var trilho = $('[data-trilho]'), pend = false;
    function indice() { return Math.round(trilho.scrollLeft / trilho.clientWidth); }
    function marcar() {
      pend = false; var i = indice(), n = trilho.children.length;
      $$('[data-vista]').forEach(function (b, j) { b.setAttribute('aria-pressed', String(j === i)); });
      $('[data-contagem]').textContent = (i + 1) + '/' + n;
      $('[data-seta="-1"]').disabled = i === 0; $('[data-seta="1"]').disabled = i === n - 1;
    }
    trilho.addEventListener('scroll', function () { if (!pend) { pend = true; requestAnimationFrame(marcar); } }, { passive: true });
    trilho.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); irFoto(indice() + (e.key === 'ArrowRight' ? 1 : -1)); }
    });
  }

  function irFoto(i) {
    var trilho = $('[data-trilho]'); if (!trilho) return;
    i = Math.max(0, Math.min(trilho.children.length - 1, i));
    trilho.scrollTo({ left: i * trilho.clientWidth, behavior: semMovimento() ? 'auto' : 'smooth' });
  }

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
    if (!antes) voar(origem);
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
    var x0 = de.left + de.width / 2 - 17, y0 = de.top + de.height / 2 - 25;
    var x1 = para.left + para.width / 2 - 17, y1 = para.top + para.height / 2 - 25;
    el.style.left = x0 + 'px'; el.style.top = y0 + 'px';
    // Fica por cima das folhas abertas: entra no topo da camada da folha, se houver.
    var aberta = Object.keys(folhas).map(function (k) { return folhas[k]; }).filter(function (d) { return d.open; }).pop();
    (aberta || document.body).appendChild(el);
    var a = el.animate([
      { transform: 'translate(0,0) rotate(0) scale(1)', opacity: 1 },
      { transform: 'translate(' + (x1 - x0) * .5 + 'px,' + ((y1 - y0) * .5 - 80) + 'px) rotate(-200deg) scale(.9)', opacity: 1 },
      { transform: 'translate(' + (x1 - x0) + 'px,' + (y1 - y0) + 'px) rotate(-360deg) scale(.45)', opacity: .2 }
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
      html += '<p class="folha__intro">' + vs.length + (vs.length > 1 ? ' chaves guardadas' : ' chave guardada') + ' neste aparelho.</p>' +
        '<div class="argola-grande" aria-hidden="true"><div class="argola-grande__anel"></div><div class="argola-grande__tags">' +
        vs.map(function (v, i) { var r = (i - (vs.length - 1) / 2) * 7; return '<span class="mini-tag" style="--r:' + r + 'deg">' + esc(v.modelo) + '<br>' + v.cod + '</span>'; }).join('') +
        '</div></div>' +
        '<ul class="lista">' + vs.map(function (v) {
          var noDuelo = par.indexOf(v.cod) >= 0;
          return '<li class="guardado">' + foto(v, 0, { sizes: '72px', alt: '' }) +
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

  function alternarDuelista(cod) {
    var par = L.parDoDuelo(estado.chaves, estado.duelo);
    if (par.indexOf(cod) >= 0) par = par.filter(function (c) { return c !== cod; });
    else { par.push(cod); if (par.length > 2) par.shift(); }
    estado.duelo = par; persistir(); renderChaveiro();
    var b = $('[data-duelista="' + cod + '"]'); if (b) b.focus();
  }

  /* ---------- Duelo ---------- */
  function renderDuelo() {
    var par = L.parDoDuelo(estado.chaves, estado.duelo).map(veiculo);
    var html = '<h2 id="duelo-titulo">Duelo de chaves</h2>';
    if (par.length < 2) {
      html += '<div class="vazio"><p>Guarda duas chaves pra colocar no duelo.</p><p>Tu tem ' + estado.chaves.length + ' no chaveiro.</p></div>' +
        '<div class="rodape-folha"><button type="button" class="botao botao--vermelho" data-ir-painel-folha>Escolher no painel</button></div>';
    } else {
      var a = par[0], b = par[1], c = L.comparar(a, b);
      var col = function (v) {
        return '<div class="duelista">' + foto(v, 0, { sizes: '45vw', alt: '' }) +
          '<p class="duelista__nome">' + esc(L.nome(v)) + '<br><small>' + esc(v.versao) + '</small></p>' +
          '<dl><div><dt>Ano</dt><dd>' + L.ano(v) + '</dd></div><div><dt>Câmbio</dt><dd>' + esc(v.cambio) + '</dd></div>' +
          '<div><dt>Tipo</dt><dd>' + esc(v.categoria) + '</dd></div><div><dt>Preço</dt><dd>' + L.precoBR(v.preco) + '</dd></div></dl>' +
          '<button type="button" class="botao botao--vermelho" data-escolher="' + v.cod + '">Fico com essa</button></div>';
      };
      html += '<p class="folha__intro">Lado a lado, com os dados de cada anúncio.</p>' +
        '<div class="duelo">' + col(a) + '<span class="duelo__vs" aria-hidden="true">VS</span>' + col(b) + '</div>' +
        '<div class="diferenca" role="status"><strong>Diferença: ' + L.precoBR(c.diferenca) + '</strong>' + esc(c.texto) + '</div>' +
        '<div class="rodape-folha"><button type="button" class="botao botao--claro" data-escolher-duas>Quero ver as duas</button>' +
        (estado.chaves.length > 2 ? '<button type="button" class="botao botao--fantasma" data-abrir="chaveiro">Trocar quem duela</button>' : '') + '</div>' +
        '<p class="nota-fina">Escolher uma não tira a outra do teu chaveiro.</p>';
    }
    $('[data-duelo]').innerHTML = html;
  }

  /* ---------- Mensagem ---------- */
  function codsMensagem() {
    var base = atual.mensagem || estado.chaves;
    return base.filter(function (c) { return !!veiculo(c); });
  }

  function renderMensagem() {
    var cods = codsMensagem();
    $('[data-mensagem]').innerHTML =
      '<h2 id="msg-titulo">Prévia da mensagem</h2>' +
      '<p class="folha__intro">Dá pra editar o texto. Nada é enviado neste conceito.</p>' +
      '<div class="conversa"><div class="conversa__destino"><span class="conversa__avatar" aria-hidden="true">ZL</span>' +
        '<span><b>Zé Lemos Automóveis</b><br>WhatsApp da loja: a confirmar</span></div>' +
        '<label class="sr" for="msg-texto">Texto da mensagem</label>' +
        '<textarea class="balao" id="msg-texto" rows="7">' + esc(L.montarMensagem(E, cods)) + '</textarea></div>' +
      (cods.length ? '<div class="incluidas" role="group" aria-label="Chaves na mensagem">' + cods.map(function (c) {
        var v = veiculo(c);
        return '<button type="button" data-tirar="' + c + '">' + esc(L.nome(v) + ' ' + L.ano(v)) + '<span aria-hidden="true">×</span><span class="sr"> tirar da mensagem</span></button>';
      }).join('') + '</div>' : '') +
      '<div class="rodape-folha"><button type="button" class="botao botao--vermelho" data-copiar>Copiar mensagem</button>' +
        '<button type="button" class="botao botao--claro" aria-disabled="true" data-whats-conceito>Abrir no WhatsApp</button></div>' +
      '<p class="estado-copia" aria-live="polite" data-estado-copia></p>' +
      '<p class="nota-fina">Neste conceito o botão do WhatsApp não abre nada: o número oficial da loja ainda vai ser confirmado. Na versão oficial, ele abre a conversa já com o texto.</p>';
  }

  function abrirMensagem(cods) {
    atual.mensagem = cods || null;
    renderMensagem(); abrirFolha('mensagem', 'mensagem');
  }

  function copiar() {
    var t = $('#msg-texto'), st = $('[data-estado-copia]');
    var ok = function () { st.textContent = 'Copiado! Agora é só colar na conversa.'; };
    var reserva = function () {
      t.focus(); t.select();
      try { document.execCommand('copy'); ok(); } catch (e) { st.textContent = 'Não deu pra copiar sozinho: seleciona o texto e copia.'; }
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t.value).then(ok, reserva);
    else reserva();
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
    if (folhas.sugestoes.open) renderListaSugestoes(L.sugerir(E, atual.intencao, estado.tetos[atual.intencao]));
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('button, a'); if (!t) return;
    var d = t.dataset;
    if (d.chave) { soltarChave(t); return; }
    if ('irPainel' in d) { e.preventDefault(); cafe(false); fecharTodas(); irPara('#painel'); return; }
    if ('irPainelFolha' in d) { fecharTodas(); irPara('#painel'); return; }
    if (d.ficha) { abrirFicha(d.ficha); return; }
    if (d.guardar) { e.stopPropagation(); alternarGuardar(d.guardar, t); return; }
    if (d.trocar) { atual.intencao = d.trocar; renderSugestoes(false); history.replaceState(null, '', '#chave-' + d.trocar); $('[data-trocar="' + d.trocar + '"]').focus(); return; }
    if (d.ampliar) {
      var v = L.limitarTeto(Math.ceil(Number(d.ampliar) / L.TETO_PASSO) * L.TETO_PASSO);
      estado.tetos[atual.intencao] = v; persistir();
      $('#teto').value = v; $('#teto-valor').textContent = L.precoCurto(v);
      renderListaSugestoes(L.sugerir(E, atual.intencao, v)); anunciar('Limite ampliado para ' + L.precoCurto(v) + '.');
      $('#teto').focus(); return;
    }
    if ('verEstoque' in d) { fecharTodas(); irPara('#estoque'); return; }
    if (d.seta) { var tr = $('[data-trilho]'); irFoto(Math.round(tr.scrollLeft / tr.clientWidth) + Number(d.seta)); return; }
    if (d.vista) { irFoto(Number(d.vista)); return; }
    if (d.quero) { abrirMensagem([d.quero]); return; }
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
    if (d.escolher) { abrirMensagem([d.escolher]); return; }
    if ('escolherDuas' in d) { abrirMensagem(L.parDoDuelo(estado.chaves, estado.duelo)); return; }
    if (d.tirar) {
      atual.mensagem = codsMensagem().filter(function (c) { return c !== d.tirar; });
      renderMensagem(); var nx = $('[data-tirar]') || $('#msg-texto'); nx.focus(); return;
    }
    if ('copiar' in d) { copiar(); return; }
    if ('whatsConceito' in d) { $('[data-estado-copia]').textContent = 'No conceito não há envio. Usa “Copiar mensagem”.'; return; }
    if ('fecharCafe' in d) { cafe(false); cafeBotao.focus(); return; }
    if ('fechar' in d) { var dl = t.closest('dialog'); if (dl) dl.close(); }
  });

  /* Links diretos: #chave-moto, #carro-00936, #chaveiro, #duelo, #mensagem */
  function abrirPeloEndereco() {
    var h = decodeURIComponent(location.hash.slice(1));
    var m;
    if ((m = /^chave-(\w+)$/.exec(h)) && L.intencao(m[1])) abrirSugestoes(m[1], $('[data-chave="' + m[1] + '"]'));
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
  abrirPeloEndereco();
})();
