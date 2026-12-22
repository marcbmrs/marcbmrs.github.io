/* Tela do conceito Duda Calçados: parede, palco da caixa e balcão. As regras ficam em logica.js. */
(function () {
  'use strict';

  var LOJA = Dados.LOJA, PARES = Dados.PARES, OCASIOES = Dados.OCASIOES;
  var $ = function (id) { return document.getElementById(id); };
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var t = function (ms) { return calmo ? 0 : ms; };

  /* ---------- Estado salvo no aparelho ---------- */
  var estado = Logica.estadoVazio();
  try { estado = Logica.carregar(localStorage.getItem(Logica.CHAVE_ARMAZENAMENTO), PARES); } catch (e) { /* sem armazenamento */ }
  function guardarEstado(novo) {
    estado = novo;
    try { localStorage.setItem(Logica.CHAVE_ARMAZENAMENTO, Logica.salvar(estado)); } catch (e) { /* segue só na memória */ }
    atualizarConta();
    sincronizarSelos();
  }

  function vibrar(ms) {
    var ativo = !navigator.userActivation || navigator.userActivation.hasBeenActive;
    if (!calmo && ativo && navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) { /* ignora */ } }
  }

  /* ---------- Som opcional (desligado por padrão, nunca toca sozinho) ---------- */
  var som = Som.criarSom(window.AudioContext || window.webkitAudioContext);
  function tocar(nome) { som.tocar(nome); }
  ['som', 'som-palco'].forEach(function (id) {
    $(id).addEventListener('click', function () {
      var ligado = som.alternar();
      ['som', 'som-palco'].forEach(function (outro) { $(outro).setAttribute('aria-pressed', String(ligado)); });
      if (ligado) tocar('confirma');
    });
  });

  /* ---------- Fotos ---------- */
  function caminho(par, largura, formato) { return 'assets/images/pares/' + par.id + '-' + largura + 'w.' + formato; }
  function srcset(par, larguras, formato) {
    return larguras.map(function (l) { return caminho(par, l, formato) + ' ' + l + 'w'; }).join(', ');
  }
  function fotoHTML(par, larguras, sizes, alt, tardia) {
    var maior = larguras[larguras.length - 1];
    return '<source type="image/avif" srcset="' + srcset(par, larguras, 'avif') + '" sizes="' + sizes + '">' +
      '<source type="image/webp" srcset="' + srcset(par, larguras, 'webp') + '" sizes="' + sizes + '">' +
      '<img src="' + caminho(par, maior, 'webp') + '" alt="' + alt + '" width="' + maior + '" height="' + Math.round(maior * 4 / 3) + '"' +
      (tardia ? ' loading="lazy"' : '') + ' decoding="async">';
  }
  // Calçado recortado (ilustração gerada com IA). Só o modelo aberto é carregado.
  function recorteHTML(par) {
    var base = 'assets/images/revelacao/' + par.id + '-', r = par.recorte;
    function conj(f) { return base + '360w.' + f + ' 360w, ' + base + '720w.' + f + ' 720w'; }
    var sizes = '(min-width: 440px) 380px, 86vw';
    return '<source type="image/avif" srcset="' + conj('avif') + '" sizes="' + sizes + '">' +
      '<source type="image/webp" srcset="' + conj('webp') + '" sizes="' + sizes + '">' +
      '<img src="' + base + '720w.webp" alt="Ilustração de ' + par.nome.toLowerCase() + ', gerada com IA a partir da foto da loja." width="' + r.w + '" height="' + r.h + '" decoding="async">';
  }
  function etiquetaHTML(par) {
    return '<span class="etiqueta"><picture>' + fotoHTML(par, [160], '48px', '', false) + '</picture>' +
      '<span class="etiqueta__texto"><span class="etiqueta__nome">' + par.etiqueta + '</span>' +
      '<span class="etiqueta__num">' + Logica.rotuloEtiqueta(par) + '</span></span></span>';
  }

  /* ---------- Parede ---------- */
  // d = caixa de enfeite (cor, largura relativa, altura); dd = duas caixas empilhadas; p = caixa com par.
  function d(cor, peso, alt) { return { deco: [[cor, alt || 1]], peso: peso || 1 }; }
  function dd(cor1, cor2, peso) { return { deco: [[cor1, .47], [cor2, .47]], peso: peso || 1 }; }
  function p(id) { return { par: id, peso: 1.38 }; }
  var PRATELEIRAS = [
    [d('creme', 1, .84), p('sandalia-vizzano-dourada'), d('kraft', 1, .93)],
    [p('tenis-sola-clara'), d('preta', .6, .96), p('sandalia-prateada')],
    [d('grafite', 1, .9), dd('kraft', 'creme'), p('chinelo-plataforma')],
    [p('sandalia-clara'), d('preta', 1, .8), d('kraft', 1, .95)],
    [dd('preta', 'creme'), p('tenis-cinza'), d('grafite', 1, .88)]
  ];

  var botoesPar = {};
  function montarParede() {
    var alvo = $('prateleiras'), ordem = 0;
    PRATELEIRAS.forEach(function (linha) {
      var prateleira = document.createElement('div');
      prateleira.className = 'prateleira';
      linha.forEach(function (vaga) {
        var vao = document.createElement('div');
        vao.className = 'vao' + (vaga.par ? ' vao--par' : '');
        vao.style.setProperty('--peso', vaga.peso);
        if (vaga.par) {
          var par = Logica.acharPar(PARES, vaga.par);
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'caixa caixa--par caixa--' + par.caixa;
          b.style.setProperty('--ordem', ordem++);
          b.dataset.par = par.id;
          b.setAttribute('aria-haspopup', 'dialog');
          b.dataset.rotulo = 'Puxar a caixa: ' + par.nome + ', ' + par.marca + ', ' + Logica.rotuloEtiqueta(par);
          b.setAttribute('aria-label', b.dataset.rotulo);
          b.innerHTML = etiquetaHTML(par) +
            '<span class="caixa__selo" aria-hidden="true" hidden><svg viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg></span>' +
            '<span class="caixa__pista" aria-hidden="true">Toca</span>';
          b.addEventListener('click', function () { abrirPalco(par.id); });
          botoesPar[par.id] = b;
          vao.appendChild(b);
        } else {
          vao.setAttribute('aria-hidden', 'true');
          vaga.deco.forEach(function (c) {
            var caixa = document.createElement('span');
            caixa.className = 'caixa caixa--deco caixa--' + c[0] + (c[1] < .6 ? ' caixa--baixa' : '');
            caixa.style.setProperty('--alt', (c[1] * 100) + '%');
            vao.appendChild(caixa);
          });
        }
        prateleira.appendChild(vao);
      });
      alvo.appendChild(prateleira);
    });
  }

  // Selo dourado nas caixas que têm algum número guardado no balcão.
  function sincronizarSelos() {
    PARES.forEach(function (par) {
      var b = botoesPar[par.id];
      if (!b) return;
      var numeros = Logica.numerosGuardados(estado, par.id), rotulo = Logica.rotuloGuardado(numeros);
      b.classList.toggle('caixa--guardada', numeros.length > 0);
      b.querySelector('.caixa__selo').hidden = numeros.length === 0;
      b.setAttribute('aria-label', b.dataset.rotulo + (rotulo ? '. ' + rotulo : ''));
    });
  }

  // A primeira caixa disponível ganha um relevo e uma pista de toque, até a pessoa abrir alguma.
  var jaTocou = false;
  function marcarPrimeira() {
    var achou = false;
    PRATELEIRAS.forEach(function (linha) {
      linha.forEach(function (vaga) {
        if (!vaga.par) return;
        var b = botoesPar[vaga.par], primeira = !jaTocou && !achou && !b.disabled;
        b.classList.toggle('caixa--primeira', primeira);
        if (primeira) achou = true;
      });
    });
  }

  /* ---------- Filtro por ocasião ---------- */
  var ocasiaoAtual = 'todas';
  function montarOcasioes() {
    var alvo = $('ocasioes');
    OCASIOES.forEach(function (o) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ocasiao';
      b.dataset.ocasiao = o.id;
      b.textContent = o.nome;
      b.setAttribute('aria-pressed', String(o.id === ocasiaoAtual));
      b.addEventListener('click', function () { filtrar(o.id); vibrar(6); });
      alvo.appendChild(b);
    });
  }
  function filtrar(id) {
    ocasiaoAtual = id;
    var ids = Logica.filtrar(PARES, id);
    Array.prototype.forEach.call($('ocasioes').children, function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.ocasiao === id));
    });
    PARES.forEach(function (par) { botoesPar[par.id].disabled = ids.indexOf(par.id) === -1; });
    marcarPrimeira();
    var nome = OCASIOES.filter(function (o) { return o.id === id; })[0].nome;
    $('estado-filtro').textContent = id === 'todas'
      ? ids.length + ' caixas com par na parede.'
      : nome + ': ' + ids.length + (ids.length === 1 ? ' caixa' : ' caixas') + ' à frente. As outras recuaram.';
  }

  /* ---------- Palco ---------- */
  var palco = $('palco'), cena = $('cena'), coluna = $('palco-coluna'), pega = $('pega');
  var parAtual = null, origem = null, relogios = [];
  function depois(fn, ms) { relogios.push(setTimeout(fn, ms)); }
  function pararRelogios() { relogios.forEach(clearTimeout); relogios = []; }
  function fase(nome) { palco.dataset.fase = nome; }

  function tampa(pct) {
    cena.style.setProperty('--lid', pct.toFixed(3));
    cena.classList.toggle('tampa-atras', pct > .8);
  }

  // Mede a caixa da parede para a caixa 3D nascer exatamente em cima dela.
  function medirOrigem() {
    var r = origem.getBoundingClientRect(), c = cena.getBoundingClientRect(); // a cena ocupa a coluna toda no celular e a metade esquerda no desktop
    var em = parseFloat(getComputedStyle(cena).fontSize);
    cena.style.setProperty('--fx', (r.left + r.width / 2 - (c.left + c.width / 2)).toFixed(1) + 'px');
    cena.style.setProperty('--fy', (r.top + r.height / 2 - c.top).toFixed(1) + 'px');
    cena.style.setProperty('--fs', (r.width / (14 * em)).toFixed(4));
  }

  var ABRE_SOZINHA_MS = 1150; // a caixa leva 0,9 s para chegar; sobra um instante para ver a tampa com a marca

  function abrirPalco(id) {
    var par = Logica.acharPar(PARES, id);
    if (!par || palco.open) return;
    parAtual = par;
    origem = botoesPar[id];
    pararRelogios();

    cena.dataset.caixa = par.caixa;
    $('testeira').innerHTML = etiquetaHTML(par);
    $('par-foto').innerHTML = recorteHTML(par);
    $('original-mini').innerHTML = fotoHTML(par, [160], '62px', '', false);
    $('palco-marca').textContent = par.marca + ' · ' + par.tipo;
    $('palco-nome').textContent = par.nome;
    $('palco-detalhe').textContent = par.detalhe;
    $('palco-grade').textContent = Logica.textoGrade(par) + ' Quem confirma se tem no teu número é a loja.';
    $('palco-post').href = par.post;
    $('palco-status').textContent = '';
    $('par-toque').firstElementChild.textContent = 'Ver a foto original de ' + par.nome;
    guardado = null;
    jaTocou = true;
    marcarPrimeira();
    soltarPar();
    pega.firstElementChild.textContent = 'Abrir a caixa: ' + par.nome;
    montarNumeros(par);
    atualizarGuardar();

    cena.classList.remove('arrastando');
    tampa(0);
    fase('saindo');
    palco.showModal();
    document.documentElement.classList.add('travado');
    palco.scrollTop = 0;
    medirOrigem();
    origem.classList.add('caixa--fora');
    vibrar(10);
    tocar('deslizar');
    history.replaceState(null, '', '#caixa-' + par.id);
    // Dois quadros: o primeiro fixa a caixa sobre a parede, o segundo solta a animação.
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        fase('fechada');
        pega.focus({ preventScroll: true });
        // A caixa pousa no balcão e abre sozinha. Quem tocar ou arrastar antes abre na hora.
        depois(abrirTampa, t(ABRE_SOZINHA_MS));
      });
    });
  }

  function abrirTampa() {
    if (palco.dataset.fase !== 'fechada') return;
    cena.classList.remove('arrastando');
    var de = parseFloat(cena.style.getPropertyValue('--lid')) || 0;
    cena.style.setProperty('--lid', '1');
    vibrar(14);
    tocar('tampa');
    // A tampa passa para trás da caixa quando fica de pé; só então o par aparece.
    depois(function () { cena.classList.add('tampa-atras'); }, t(de > .8 ? 0 : 300));
    depois(function () {
      fase('aberta');
      depois(function () { tocar('seda'); }, t(180));
      depois(function () { $('palco-nome').focus({ preventScroll: true }); }, t(1100));
    }, t(430));
  }

  function fecharPalco() {
    if (!palco.open || palco.dataset.fase === 'voltando') return;
    pararRelogios();
    cena.classList.remove('arrastando');
    palco.scrollTop = 0;
    medirOrigem();
    cena.classList.remove('tampa-atras');
    cena.style.setProperty('--lid', '0');
    fase('voltando');
    tocar('deslizar');
    depois(function () { palco.close(); }, t(560));
  }

  palco.addEventListener('cancel', function (e) { e.preventDefault(); fecharPalco(); });
  palco.addEventListener('close', function () {
    pararRelogios();
    document.documentElement.classList.remove('travado');
    if (origem) origem.classList.remove('caixa--fora');
    palco.dataset.fase = '';
    if (location.hash.indexOf('#caixa-') === 0) history.replaceState(null, '', location.pathname + location.search);
  });
  $('palco-voltar').addEventListener('click', fecharPalco);

  // Tampa: arrastar para cima acompanha o dedo; toque, Enter ou Espaço abrem de uma vez.
  var arrasto = null, ignorarClique = false;
  pega.addEventListener('pointerdown', function (e) {
    if (palco.dataset.fase !== 'fechada') return;
    pararRelogios();
    arrasto = { y: e.clientY, pct: 0, mexeu: false };
    try { pega.setPointerCapture(e.pointerId); } catch (err) { /* ignora */ }
  });
  pega.addEventListener('pointermove', function (e) {
    if (!arrasto) return;
    var dy = arrasto.y - e.clientY;
    if (!arrasto.mexeu && Math.abs(dy) < 6) return;
    arrasto.mexeu = true;
    cena.classList.add('arrastando');
    arrasto.pct = Math.max(0, Math.min(1, dy / 150));
    tampa(arrasto.pct);
  });
  function soltar() {
    if (!arrasto) return;
    var a = arrasto;
    arrasto = null;
    if (!a.mexeu) { abrirTampa(); ignorarClique = true; setTimeout(function () { ignorarClique = false; }, 60); return; }
    ignorarClique = true;
    setTimeout(function () { ignorarClique = false; }, 60);
    cena.classList.remove('arrastando');
    if (a.pct > .38) abrirTampa(); else { tampa(0); depois(abrirTampa, t(700)); }
  }
  pega.addEventListener('pointerup', soltar);
  pega.addEventListener('pointercancel', soltar);
  pega.addEventListener('click', function () { if (!ignorarClique) abrirTampa(); });

  /* ---------- Foto original ---------- */
  var original = $('original');
  function abrirOriginal() {
    if (!parAtual || original.open) return;
    $('original-foto').innerHTML = fotoHTML(parAtual, [480, 900], '(min-width: 700px) 600px, 100vw', parAtual.alt, false);
    $('original-post').href = parAtual.post;
    $('original-titulo').textContent = 'Foto original · ' + parAtual.nome;
    original.classList.remove('ampliada');
    $('original-zoom').setAttribute('aria-label', 'Ampliar a foto');
    original.showModal();
  }
  $('ver-original').addEventListener('click', abrirOriginal);
  $('original-fechar').addEventListener('click', function () { original.close(); });
  $('original-zoom').addEventListener('click', function () {
    var ampliada = original.classList.toggle('ampliada');
    $('original-zoom').setAttribute('aria-label', ampliada ? 'Reduzir a foto' : 'Ampliar a foto');
    if (ampliada) {
      var area = $('original-area');
      requestAnimationFrame(function () {
        area.scrollLeft = (area.scrollWidth - area.clientWidth) / 2;
        area.scrollTop = (area.scrollHeight - area.clientHeight) / 2;
      });
    }
  });

  /* ---------- O calçado acompanha o dedo ou o ponteiro ---------- */
  // Inclina poucos graus e volta sozinho. Tocar sem arrastar abre a foto real. Não há giro nem ângulo novo.
  var parEl = $('par'), toque = $('par-toque'), seguindo = null, ignorarToque = false;
  function inclinar(e) {
    var r = toque.getBoundingClientRect();
    var nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - .5) * 2));
    var ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - .5) * 2));
    parEl.classList.add('seguindo');
    parEl.style.setProperty('--ry', (nx * 11).toFixed(2) + 'deg');
    parEl.style.setProperty('--rx', (-ny * 8).toFixed(2) + 'deg');
    parEl.style.setProperty('--sx', (-nx * 12).toFixed(1) + 'px');
  }
  function soltarPar() {
    parEl.classList.remove('seguindo');
    parEl.style.setProperty('--ry', '0deg');
    parEl.style.setProperty('--rx', '0deg');
    parEl.style.setProperty('--sx', '0px');
  }
  toque.addEventListener('pointerdown', function (e) {
    seguindo = { x: e.clientX, y: e.clientY, mexeu: false };
    if (!calmo) inclinar(e);
  });
  toque.addEventListener('pointermove', function (e) {
    if (seguindo) {
      if (Math.abs(e.clientX - seguindo.x) + Math.abs(e.clientY - seguindo.y) > 8) seguindo.mexeu = true;
    } else if (e.pointerType !== 'mouse') return;
    if (!calmo) inclinar(e);
  });
  function fimDoToque() {
    if (seguindo && seguindo.mexeu) {
      ignorarToque = true;
      setTimeout(function () { ignorarToque = false; }, 80);
    }
    seguindo = null;
    soltarPar();
  }
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { toque.addEventListener(ev, fimDoToque); });
  toque.addEventListener('click', function () { if (!ignorarToque) abrirOriginal(); });

  /* ---------- Número e guardar ---------- */
  var guardado = null; // número recém-guardado, enquanto a confirmação ocupa o lugar do botão
  function montarNumeros(par) {
    $('numeros').innerHTML = Logica.numerosDaGrade(par).map(function (n) {
      return '<label class="numero"><input type="radio" name="numero" value="' + n + '"><span>' + n + '</span></label>';
    }).join('');
  }
  function numeroEscolhido() {
    var m = $('numeros').querySelector('input:checked');
    return m ? Number(m.value) : null;
  }
  function atualizarGuardar() {
    var n = numeroEscolhido(), total = estado.itens.length, cheio = total >= Logica.LIMITE_PARES;
    var confirmando = guardado !== null && n === null;
    var b = $('guardar');
    b.hidden = confirmando;
    b.disabled = n === null || cheio;
    b.textContent = cheio ? 'Balcão cheio' : n === null ? 'Escolhe um número' : 'Guardar nº ' + n + ' no balcão';
    // A confirmação aparece no lugar do botão que a pessoa acabou de tocar.
    $('confirma').hidden = !confirmando;
    $('depois').hidden = !confirmando;
    if (confirmando) $('confirma-texto').textContent = Logica.textoConfirmacao(guardado);
    $('ir-balcao').textContent = 'Ver meu balcão (' + total + ')';
    var atalho = $('ir-balcao-topo');
    atalho.hidden = total === 0 || confirmando;
    atalho.textContent = 'Balcão · ' + total;
    atalho.setAttribute('aria-label', 'Ver meu balcão, ' + Logica.rotuloContagem(total));
    if (parAtual) {
      $('palco-grade').textContent = confirmando
        ? 'Quer outro número deste modelo? Toca nele aqui em cima.'
        : Logica.textoGrade(parAtual) + ' Quem confirma se tem no teu número é a loja.';
    }
  }
  $('numeros').addEventListener('change', function () { vibrar(6); guardado = null; atualizarGuardar(); });
  $('guardar').addEventListener('click', function () {
    var n = numeroEscolhido();
    if (n === null || !parAtual) return;
    guardarEstado(Logica.adicionar(estado, PARES, parAtual.id, n));
    vibrar(12);
    tocar('confirma');
    var marcado = $('numeros').querySelector('input:checked');
    if (marcado) marcado.checked = false;
    guardado = n;
    atualizarGuardar();
    $('palco-status').textContent = Logica.textoConfirmacao(n) + '.';
    $('confirma').focus({ preventScroll: true });
    $('depois').scrollIntoView({ block: 'nearest' });
  });
  function irAoBalcao() {
    pararRelogios();
    if (original.open) original.close();
    palco.close();
    abrirBalcao();
  }
  $('ir-balcao').addEventListener('click', irAoBalcao);
  $('ir-balcao-topo').addEventListener('click', irAoBalcao);
  $('continuar').addEventListener('click', fecharPalco);

  /* ---------- Balcão ---------- */
  var balcao = $('balcao');
  function atualizarConta() {
    var c = $('conta-balcao'), n = estado.itens.length;
    c.hidden = n === 0;
    c.textContent = n;
    c.classList.remove('pulsa');
    void c.offsetWidth;
    if (n) c.classList.add('pulsa');
    $('abrir-balcao').setAttribute('aria-label', 'Balcão, ' + (n ? Logica.rotuloContagem(n) : 'vazio'));
  }

  function desenharBalcao() {
    var lista = $('balcao-lista'), tem = estado.itens.length > 0;
    $('balcao-vazio').hidden = tem;
    $('balcao-mensagem').hidden = !tem;
    $('balcao-titulo').textContent = tem ? 'No balcão · ' + Logica.rotuloContagem(estado.itens.length) : 'No balcão';
    $('balcao-sub').hidden = !tem;
    lista.innerHTML = estado.itens.map(function (item, indice) {
      var par = Logica.acharPar(PARES, item.par);
      var opcoes = Logica.numerosDaGrade(par).map(function (n) {
        return '<option value="' + n + '"' + (n === item.numero ? ' selected' : '') + '>' + n + '</option>';
      }).join('');
      return '<li class="item" data-item="' + item.id + '" style="--n:' + indice + '">' +
        '<picture>' + fotoHTML(par, [160], '58px', '', true) + '</picture>' +
        '<div><p class="item__nome">' + par.nome + '</p><p class="item__marca">' + par.marca + '</p>' +
        '<label class="item__numero">Número <select aria-label="Número de ' + par.nome + '">' + opcoes + '</select></label></div>' +
        '<button class="item__tirar" type="button" aria-label="Tirar ' + par.nome + ' número ' + item.numero + ' do balcão">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/></svg></button></li>';
    }).join('');
    $('mensagem-texto').textContent = Logica.montarMensagem(estado, PARES, LOJA);
    var zap = $('whatsapp'), link = Logica.linkWhatsApp(LOJA, $('mensagem-texto').textContent);
    zap.setAttribute('aria-disabled', String(!link));
    $('limpar').textContent = 'Esvaziar o balcão';
    $('limpar').dataset.confirma = '';
  }

  function abrirBalcao() {
    if (balcao.open) return;
    $('balcao-status').textContent = '';
    desenharBalcao();
    balcao.showModal();
    document.documentElement.classList.add('travado');
    history.replaceState(null, '', '#balcao');
  }
  balcao.addEventListener('close', function () {
    document.documentElement.classList.remove('travado');
    balcao.style.transform = '';
    if (location.hash === '#balcao') history.replaceState(null, '', location.pathname + location.search);
  });
  $('abrir-balcao').addEventListener('click', abrirBalcao);
  $('balcao-fechar').addEventListener('click', function () { balcao.close(); });
  balcao.addEventListener('click', function (e) { if (e.target === balcao) balcao.close(); });

  $('balcao-lista').addEventListener('change', function (e) {
    var li = e.target.closest('.item');
    if (!li || e.target.tagName !== 'SELECT') return;
    guardarEstado(Logica.alterarNumero(estado, PARES, Number(li.dataset.item), Number(e.target.value)));
    desenharBalcao();
    $('balcao-status').textContent = 'Número atualizado na mensagem.';
  });
  $('balcao-lista').addEventListener('click', function (e) {
    var botao = e.target.closest('.item__tirar');
    if (!botao) return;
    guardarEstado(Logica.remover(estado, Number(botao.closest('.item').dataset.item)));
    desenharBalcao();
    $('balcao-status').textContent = 'Par tirado do balcão.';
    $('balcao-fechar').focus();
  });

  $('copiar').addEventListener('click', function () {
    var texto = $('mensagem-texto').textContent, status = $('balcao-status');
    function ok() { status.textContent = 'Mensagem copiada. É só colar na conversa com a loja.'; vibrar(10); }
    function manual() {
      var faixa = document.createRange();
      faixa.selectNodeContents($('mensagem-texto'));
      var sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(faixa);
      var copiou = false;
      try { copiou = document.execCommand('copy'); } catch (e) { /* ignora */ }
      if (copiou) ok(); else status.textContent = 'Não deu pra copiar sozinho. O texto ficou selecionado: copia por aí.';
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texto).then(ok, manual);
    else manual();
  });
  $('whatsapp').addEventListener('click', function () {
    var link = Logica.linkWhatsApp(LOJA, $('mensagem-texto').textContent);
    if (link) { window.open(link, '_blank', 'noopener'); return; }
    $('balcao-status').textContent = 'Ainda não dá pra enviar por aqui. Usa "Copiar mensagem".';
  });
  $('limpar').addEventListener('click', function () {
    var b = $('limpar');
    if (b.dataset.confirma !== 'sim') { b.dataset.confirma = 'sim'; b.textContent = 'Toca de novo pra esvaziar'; return; }
    guardarEstado(Logica.limpar(estado));
    desenharBalcao();
    $('balcao-fechar').focus();
  });

  // Fechar a folha arrastando a pega para baixo.
  (function () {
    var pegaFolha = $('balcao-pega'), y0 = null, dy = 0;
    pegaFolha.addEventListener('pointerdown', function (e) { y0 = e.clientY; dy = 0; try { pegaFolha.setPointerCapture(e.pointerId); } catch (err) { /* ignora */ } });
    pegaFolha.addEventListener('pointermove', function (e) {
      if (y0 === null) return;
      dy = Math.max(0, e.clientY - y0);
      balcao.style.transform = 'translateY(' + dy + 'px)';
    });
    function fim() {
      if (y0 === null) return;
      y0 = null;
      if (dy > 90) balcao.close(); else balcao.style.transform = '';
    }
    pegaFolha.addEventListener('pointerup', fim);
    pegaFolha.addEventListener('pointercancel', fim);
  })();

  /* ---------- Início ---------- */
  montarOcasioes();
  montarParede();
  filtrar('todas');
  atualizarConta();
  sincronizarSelos();
  $('palco-nome').tabIndex = -1;

  // Endereços diretos: #caixa-<id> e #balcao.
  function rota() {
    var h = location.hash;
    if (h === '#balcao') abrirBalcao();
    else if (h.indexOf('#caixa-') === 0 && botoesPar[h.slice(7)]) {
      botoesPar[h.slice(7)].scrollIntoView({ block: 'center' });
      abrirPalco(h.slice(7));
    }
  }
  /* ---------- Abertura: uma vez por visita; um toque pula ---------- */
  var entrada = $('entrada');
  if (entrada) {
    try { sessionStorage.setItem('duda-entrada', '1'); } catch (e) { /* ignora */ }
    var tirarEntrada = function () { if (entrada.parentNode) entrada.parentNode.removeChild(entrada); };
    entrada.addEventListener('click', function () { entrada.classList.add('pulando'); setTimeout(tirarEntrada, 260); });
    entrada.addEventListener('animationend', function (e) { if (e.animationName === 'entrada-some') tirarEntrada(); });
    if (calmo || getComputedStyle(entrada).display === 'none') tirarEntrada();
  }

  window.addEventListener('hashchange', rota);
  if (location.hash) setTimeout(rota, 80);
})();
