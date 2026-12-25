/*
 * Sabor Caseiro · interações da prévia
 * Tampa arrastável, troca de pratos, montagem do açaí e comanda.
 * As regras ficam em logica.js e os dados em cardapio.js.
 */
(function () {
  'use strict';

  var L = window.SCLogica;
  var DADOS = window.SC_CARDAPIO;
  if (!L || !DADOS) return;

  var loja = DADOS.loja;
  var cardapio = DADOS.cardapio;
  var acai = DADOS.acai;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var corpo = document.body;
  var menosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');
  var CHAVE = 'sabor-caseiro-comanda-v1';
  var IMAGENS = 'assets/images/';

  /* ---------- estado ---------- */

  var parametros = new URLSearchParams(location.search);
  var status = L.statusFuncionamento(loja, new Date());
  var estado = L.estadoCardapio(cardapio, status.hoje, parametros.get('demo'));

  var app = {
    cena: 'fechada',            // fechada | aberta | convite
    mundo: 'almoco',            // almoco | acai
    prato: Math.max(0, L.primeiroDisponivel(cardapio)),
    escolhas: {},
    quantidade: 1,
    acai: { tamanho: acai.tamanhoPadrao, complementos: [], quantidade: 1, iniciado: false },
    comanda: [],
    pedido: { modalidade: 'retirada', bairro: '', observacoes: '' },
    recusouAcai: false,
    editando: null,
    formato: 'webp'
  };

  try {
    var salvo = JSON.parse(sessionStorage.getItem(CHAVE) || 'null');
    if (salvo) {
      app.comanda = L.restaurarComanda(salvo.comanda);
      if (salvo.pedido) {
        app.pedido.modalidade = salvo.pedido.modalidade === 'entrega' ? 'entrega' : 'retirada';
        app.pedido.bairro = L.limparTexto(salvo.pedido.bairro, L.BAIRRO_MAX);
        app.pedido.observacoes = L.limparTexto(salvo.pedido.observacoes, L.OBS_MAX);
      }
    }
  } catch (erro) { /* armazenamento indisponível: segue sem salvar */ }

  function salvar() {
    try { sessionStorage.setItem(CHAVE, JSON.stringify({ comanda: app.comanda, pedido: app.pedido })); } catch (erro) { /* idem */ }
  }

  /* ---------- elementos ---------- */

  var el = {
    marmita: $('[data-marmita]'), comida: $('[data-comida]'), comidaA: $('[data-comida-a]'), comidaB: $('[data-comida-b]'),
    penumbra: $('[data-penumbra]'), brilho: $('[data-brilho]'), tampa: $('[data-tampa]'), tampaSombra: $('[data-tampa-sombra]'),
    vapor: $('[data-vapor]'), copo: $('[data-copo]'), copoLado: $('[data-copo-lado]'), copoGira: $('[data-copo-gira]'), copoBrilho: $('[data-copo-brilho]'), cobertura: $('[data-cobertura]'), nome: $('[data-nome]'), sobre: $('[data-sobre]'),
    painel: $('#painel'), descricao: $('[data-descricao]'), acomp: $('[data-acomp]'), opcoes: $('[data-opcoes]'), trilho: $('[data-trilho]'),
    qtdValor: $('[data-qtd-valor]'), adicionarPrato: $('[data-adicionar-prato]'), esgotado: $('[data-esgotado]'),
    tamanhos: $('[data-tamanhos]'), complementos: $('[data-complementos]'), compContagem: $('[data-comp-contagem]'),
    qtdAcaiValor: $('[data-qtd-acai-valor]'), adicionarAcai: $('[data-adicionar-acai]'),
    comanda: $('[data-comanda]'), itens: $('[data-itens]'), vazia: $('[data-vazia]'), total: $('[data-total]'),
    observacoes: $('[data-observacoes]'), bairro: $('[data-bairro]'), bairroCampo: $('[data-bairro-campo]'), bairroErro: $('[data-bairro-erro]'),
    bairroAjuda: $('[data-bairro-ajuda]'), secaoPedido: $('[data-secao-pedido]'), verMensagem: $('[data-ver-mensagem]'),
    mensagem: $('[data-mensagem]'), enviar: $('[data-enviar]'), envioNota: $('[data-envio-nota]'), copiar: $('[data-copiar]'),
    recado: $('[data-recado]'), botaoComanda: $('[data-abre-comanda]'), contagem: $('[data-contagem]'), contagemLeitor: $('[data-contagem-leitor]')
  };

  /* ---------- utilidades ---------- */

  function criar(tag, classe, texto) {
    var no = document.createElement(tag);
    if (classe) no.className = classe;
    if (texto != null) no.textContent = texto;
    return no;
  }

  function fonte(base, largura) { return IMAGENS + base + '-' + largura + 'w.' + app.formato; }
  function conjunto(base) { return fonte(base, 480) + ' 480w, ' + fonte(base, 960) + ' 960w'; }

  function vibrar(ms) {
    if (navigator.vibrate && !menosMovimento.matches) { try { navigator.vibrate(ms || 8); } catch (erro) { /* sem vibração */ } }
  }

  var relogioRecado;
  function recado(texto) {
    el.recado.textContent = texto;
    el.recado.classList.add('visivel');
    clearTimeout(relogioRecado);
    relogioRecado = setTimeout(function () { el.recado.classList.remove('visivel'); }, 2600);
  }

  function detectarAvif() {
    return new Promise(function (resolver) {
      var teste = new Image();
      teste.onload = function () { resolver(teste.width === 1); };
      teste.onerror = function () { resolver(false); };
      teste.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A=';
    });
  }

  /* ---------- cena e mundo ---------- */

  function definirCena(cena) {
    app.cena = cena;
    corpo.dataset.cena = cena;
    atualizarBlocos();
    vapor.avaliar();
  }

  function definirMundo(mundo, opcoes) {
    opcoes = opcoes || {};
    if (mundo === 'acai' && acai.disponivel === false) { recado('O açaí não está disponível hoje.'); return; }
    if (mundo === 'almoco' && app.cena === 'convite') app.cena = 'aberta';
    app.mundo = mundo;
    corpo.dataset.mundo = mundo;
    corpo.dataset.cena = app.cena;
    document.querySelector('meta[name="theme-color"]').setAttribute('content', mundo === 'acai' ? '#190B29' : '#15110D');
    $$('.mundos [data-mundo-botao]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.mundoBotao === mundo)); });
    if (mundo === 'acai') iniciarAcai();
    else if (app.cena === 'fechada' || estado !== 'disponivel') limparCobertura();
    atualizarChamada();
    atualizarBlocos();
    vapor.avaliar();
    if (opcoes.foco !== false) el.painel.focus({ preventScroll: true });
    if (window.scrollY > 0 && !opcoes.manterRolagem) window.scrollTo({ top: 0, behavior: menosMovimento.matches ? 'auto' : 'smooth' });
  }

  function blocoAtual() {
    if (app.mundo === 'acai') return 'acai';
    if (estado !== 'disponivel') return 'aviso';
    if (app.cena === 'convite') return 'convite';
    return app.cena === 'aberta' ? 'prato' : 'fechada';
  }

  function atualizarBlocos() {
    var atual = blocoAtual();
    // Com a tampa no lugar, a comida fica fora da leitura de tela (sem estragar a surpresa).
    if (app.cena === 'fechada') el.comida.setAttribute('aria-hidden', 'true'); else el.comida.removeAttribute('aria-hidden');
    $$('[data-bloco]').forEach(function (b) { b.hidden = b.dataset.bloco !== atual; });
  }

  function atualizarChamada() {
    var texto, sobre;
    if (app.mundo === 'acai') { sobre = 'Monta do teu jeito'; texto = 'Açaí'; }
    else if (app.cena === 'convite') { sobre = 'E pra adoçar'; texto = 'Vai um açaí junto?'; }
    else { var prato = cardapio.pratos[app.prato]; sobre = 'Hoje tem'; texto = prato ? prato.nome : ''; }
    if (el.nome.textContent === texto) return;
    el.sobre.textContent = sobre;
    el.nome.textContent = texto;
    el.nome.classList.remove('troca');
    void el.nome.offsetWidth;
    el.nome.classList.add('troca');
  }

  /* ---------- vapor (quente) e névoa (gelada) ---------- */

  var vapor = (function () {
    var tela = el.vapor;
    var ctx = tela.getContext('2d');
    var sprite = document.createElement('canvas');
    var particulas = [];
    var quadro = 0, ultimo = 0, ativo = false, largura = 0, altura = 0, visivel = true;

    sprite.width = sprite.height = 64;
    (function () {
      var c = sprite.getContext('2d');
      var g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,.5)');
      g.addColorStop(.5, 'rgba(255,255,255,.16)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 64, 64);
    })();

    function medir() {
      var caixa = tela.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      largura = Math.max(1, Math.round(caixa.width));
      altura = Math.max(1, Math.round(caixa.height));
      tela.width = Math.round(largura * dpr);
      tela.height = Math.round(altura * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function nascer() {
      var raio = largura * (.07 + Math.random() * .07);
      return {
        x: largura * (.34 + Math.random() * .32), y: altura * (.7 + Math.random() * .08), r: raio,
        vx: (Math.random() - .5) * 8, vy: -(16 + Math.random() * 18), vida: 0, dura: 2.6 + Math.random() * 1.8, fase: Math.random() * 6.28
      };
    }

    function passo(agora) {
      if (!ativo) return;
      var dt = Math.min(.05, (agora - ultimo) / 1000 || 0);
      ultimo = agora;
      ctx.clearRect(0, 0, largura, altura);
      if (particulas.length < 12 && Math.random() < dt * 5) particulas.push(nascer());
      for (var i = particulas.length - 1; i >= 0; i--) {
        var p = particulas[i];
        p.vida += dt;
        if (p.vida >= p.dura) { particulas.splice(i, 1); continue; }
        var t = p.vida / p.dura;
        p.x += (p.vx + Math.sin(p.fase + p.vida * 1.7) * 9) * dt;
        p.y += p.vy * dt;
        var tamanho = p.r * (1 + t * 2.1);
        ctx.globalAlpha = Math.sin(Math.PI * Math.min(1, t * 1.05)) * .5;
        ctx.drawImage(sprite, p.x - tamanho, p.y - tamanho, tamanho * 2, tamanho * 2);
      }
      ctx.globalAlpha = 1;
      quadro = requestAnimationFrame(passo);
    }

    function avaliar() {
      var deve = app.mundo === 'almoco' && app.cena !== 'fechada' && estado === 'disponivel' &&
        !menosMovimento.matches && !document.hidden && visivel && !el.comanda.open;
      if (deve && !ativo) { ativo = true; medir(); ultimo = performance.now(); quadro = requestAnimationFrame(passo); }
      else if (!deve && ativo) {
        ativo = false; cancelAnimationFrame(quadro); particulas.length = 0; ctx.clearRect(0, 0, largura, altura);
      }
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entradas) { visivel = entradas[0].isIntersecting; avaliar(); }).observe(el.marmita);
    }
    document.addEventListener('visibilitychange', avaliar);
    window.addEventListener('resize', function () { if (ativo) medir(); });
    if (menosMovimento.addEventListener) menosMovimento.addEventListener('change', avaliar);
    return { avaliar: avaliar };
  })();

  /* ---------- a tampa ---------- */

  var tampa = (function () {
    var botao = el.tampa, sombra = el.tampaSombra;
    var progresso = 0, desvio = 0, quadro = 0, animando = false;
    var arrasto = null;
    var HINGE = .25;

    function pintar(e, dx) {
      progresso = e; desvio = dx || 0;
      var gira, sobe;
      if (e <= HINGE) { gira = Math.acos(1 - Math.max(0, e)) * 57.2958; sobe = 0; }
      else { gira = 41.4 + (e - HINGE) * 16; sobe = (e - HINGE) * 150; }
      var z = desvio * .05 - Math.max(0, e - HINGE) * 9;
      var escala = 1.025 + Math.min(1, e) * .07;
      botao.style.transform = 'translate3d(' + (desvio * .4).toFixed(1) + 'px,' + (-sobe).toFixed(2) + '%,0) rotateX(' + gira.toFixed(2) + 'deg) rotateZ(' + z.toFixed(2) + 'deg) scale(' + escala.toFixed(3) + ')';
      botao.style.opacity = e > 1.15 ? String(Math.max(0, 1 - (e - 1.15) / .4)) : '';
      var s = Math.min(1, e);
      sombra.style.transform = 'translate3d(' + (s * 14 + desvio * .2).toFixed(1) + 'px,' + (-(sobe * .78) + s * 9).toFixed(2) + '%,0) scale(' + (1 + s * .12).toFixed(3) + ')';
      sombra.style.opacity = e <= 0 ? '0' : String(Math.max(0, Math.min(.5, e * 2.4) * (1 - Math.max(0, e - .6) * 1.4)));
      el.penumbra.style.opacity = String(Math.max(0, .9 - Math.min(1, e / .9) * .9));
      el.brilho.style.opacity = String(Math.min(1, Math.max(0, (e - .2) / .6)));
    }

    function animar(ate, duracao, curva, aoFim) {
      cancelAnimationFrame(quadro);
      var de = progresso, dx0 = desvio, inicio = performance.now();
      animando = true;
      if (menosMovimento.matches) duracao = 1;
      (function passo(agora) {
        var t = Math.min(1, (agora - inicio) / duracao);
        var k = curva(t);
        pintar(de + (ate - de) * k, dx0 * (1 - t));
        if (t < 1) quadro = requestAnimationFrame(passo);
        else { animando = false; if (aoFim) aoFim(); }
      })(inicio);
    }

    var suave = function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
    var saida = function (t) { return 1 - Math.pow(1 - t, 3); };
    var mola = function (t) { return 1 - Math.pow(1 - t, 3) * Math.cos(t * 7.5); };

    function abrir(deArrasto) {
      if (app.cena !== 'fechada') return;
      if (estado !== 'disponivel') { travar(); return; }
      botao.dataset.tocada = '1';
      vibrar(12);
      var resto = Math.max(.2, 1.6 - progresso);
      animar(1.6, deArrasto ? 260 + resto * 320 : 1150, deArrasto ? saida : suave, function () {
        definirCena('aberta');
        limparEstilos();
        atualizarChamada();
        el.painel.focus({ preventScroll: true });
      });
    }

    function voltar() { animar(0, 520, mola, limparEstilos); }

    function limparEstilos() {
      progresso = 0; desvio = 0;
      botao.style.transform = ''; botao.style.opacity = '';
      sombra.style.transform = ''; sombra.style.opacity = '';
      el.penumbra.style.opacity = ''; el.brilho.style.opacity = '';
    }

    function travar() {
      botao.classList.remove('trava');
      void botao.offsetWidth;
      botao.classList.add('trava');
      recado(estado === 'fechado' ? 'A cozinha está fechada hoje.' : 'O cardápio de hoje ainda não saiu.');
    }

    botao.addEventListener('pointerdown', function (ev) {
      if (app.cena !== 'fechada' || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
      cancelAnimationFrame(quadro); animando = false;
      botao.dataset.tocada = '1';
      arrasto = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, base: progresso, altura: botao.offsetHeight || 300, moveu: false, vy: 0, uy: ev.clientY, ut: ev.timeStamp };
      try { botao.setPointerCapture(ev.pointerId); } catch (erro) { /* sem captura */ }
    });

    botao.addEventListener('pointermove', function (ev) {
      if (!arrasto || ev.pointerId !== arrasto.id) return;
      var dy = arrasto.y - ev.clientY, dx = ev.clientX - arrasto.x;
      if (!arrasto.moveu && Math.abs(dy) < 6 && Math.abs(dx) < 6) return;
      arrasto.moveu = true;
      if (estado !== 'disponivel') return;
      var dt = ev.timeStamp - arrasto.ut;
      if (dt > 0) { arrasto.vy = (arrasto.uy - ev.clientY) / dt; arrasto.uy = ev.clientY; arrasto.ut = ev.timeStamp; }
      var e = arrasto.base + dy / (arrasto.altura * .95);
      if (e < 0) e = e * .15;
      pintar(Math.min(1.5, e), Math.max(-90, Math.min(90, dx)));
    });

    function soltar(ev) {
      if (!arrasto || ev.pointerId !== arrasto.id) return;
      var a = arrasto; arrasto = null;
      try { botao.releasePointerCapture(ev.pointerId); } catch (erro) { /* idem */ }
      if (ev.type === 'pointercancel') { voltar(); return; }
      if (!a.moveu) { abrir(false); return; }
      if (estado !== 'disponivel') { travar(); return; }
      if (progresso > .34 || a.vy > .55) abrir(true); else voltar();
    }
    botao.addEventListener('pointerup', soltar);
    botao.addEventListener('pointercancel', soltar);
    // Teclado e leitores de tela: o clique sem ponteiro abre direto.
    botao.addEventListener('click', function (ev) { if (ev.detail === 0 && !animando) abrir(false); });

    return { abrir: abrir, travar: travar };
  })();

  function verCardapioDireto() {
    if (estado !== 'disponivel') { tampa.travar(); return; }
    definirCena('aberta');
    atualizarChamada();
    el.painel.focus({ preventScroll: true });
  }

  /* ---------- pratos ---------- */

  var comidaVisivel = el.comidaA, comidaEscondida = el.comidaB, trocaAtual = 0;

  function aplicarImagem(img, base) {
    img.sizes = '(min-width: 960px) 520px, 84vw';
    img.srcset = conjunto(base);
    img.src = fonte(base, 960);
  }

  function mostrarPrato(indice, direcao, imediato) {
    var prato = cardapio.pratos[indice];
    if (!prato) return;
    var mudou = indice !== app.prato;
    app.prato = indice;
    if (mudou) { app.escolhas = {}; app.quantidade = 1; }

    var esgotado = prato.disponivel === false;
    el.marmita.dataset.esgotado = String(esgotado);
    el.esgotado.hidden = !esgotado;
    el.descricao.textContent = prato.descricao;
    el.acomp.textContent = prato.acompanhamentos.join(' · ');
    el.qtdValor.textContent = String(app.quantidade);
    el.adicionarPrato.disabled = esgotado;
    rotuloAdicionar();
    desenharOpcoes(prato);
    $$('.miniatura', el.trilho).forEach(function (m, i) {
      m.setAttribute('aria-pressed', String(i === indice));
      if (i === indice && mudou && m.scrollIntoView) m.scrollIntoView({ block: 'nearest', inline: 'center', behavior: menosMovimento.matches ? 'auto' : 'smooth' });
    });
    if (app.mundo === 'almoco' && app.cena !== 'convite') atualizarChamada();

    var entra = comidaEscondida, sai = comidaVisivel, vez = ++trocaAtual;
    if (imediato || !mudou) { aplicarImagem(sai, prato.imagem); sai.alt = prato.nome + ' na marmita (imagem ilustrativa)'; return; }
    aplicarImagem(entra, prato.imagem);
    entra.alt = prato.nome + ' na marmita (imagem ilustrativa)';
    var pronto = entra.decode ? entra.decode().catch(function () {}) : Promise.resolve();
    pronto.then(function () {
      if (vez !== trocaAtual) return;
      var d = direcao || 1;
      var dura = menosMovimento.matches ? 1 : 520;
      entra.style.opacity = '1'; sai.style.opacity = '0';
      entra.removeAttribute('aria-hidden'); sai.setAttribute('aria-hidden', 'true');
      if (entra.animate) {
        entra.animate([{ opacity: 0, transform: 'rotate(' + (d * -26) + 'deg) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: dura, easing: 'cubic-bezier(.22,.8,.24,1)' });
        sai.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'rotate(' + (d * 26) + 'deg) scale(.94)' }], { duration: dura, easing: 'cubic-bezier(.4,0,.6,1)' });
      }
      comidaVisivel = entra; comidaEscondida = sai;
    });
  }

  function desenharOpcoes(prato) {
    el.opcoes.textContent = '';
    (prato.opcoes || []).forEach(function (op) {
      var grupo = criar('fieldset', 'opcao');
      grupo.appendChild(criar('legend', 'rotulo', op.nome));
      var atual = app.escolhas[op.id] || op.escolhas[0];
      op.escolhas.forEach(function (escolha) {
        var rotulo = criar('label', 'pilula');
        var radio = criar('input');
        radio.type = 'radio'; radio.name = 'opcao-' + op.id; radio.value = escolha; radio.checked = escolha === atual;
        radio.addEventListener('change', function () { app.escolhas[op.id] = escolha; });
        rotulo.appendChild(radio);
        rotulo.appendChild(criar('span', '', escolha));
        grupo.appendChild(rotulo);
      });
      el.opcoes.appendChild(grupo);
    });
  }

  function desenharTrilho() {
    el.trilho.textContent = '';
    cardapio.pratos.forEach(function (prato, i) {
      var b = criar('button', 'miniatura');
      b.type = 'button';
      b.setAttribute('aria-pressed', String(i === app.prato));
      if (prato.disponivel === false) b.dataset.esgotado = 'true';
      var img = criar('img');
      img.src = fonte(prato.imagem, 160); img.alt = ''; img.width = 160; img.height = 160; img.loading = 'lazy'; img.decoding = 'async';
      b.appendChild(img);
      var nome = criar('span', '', prato.nome);
      if (prato.disponivel === false) nome.appendChild(criar('small', '', 'Esgotado'));
      b.appendChild(nome);
      b.addEventListener('click', function () { var d = i >= app.prato ? 1 : -1; vibrar(); mostrarPrato(i, d); });
      el.trilho.appendChild(b);
    });
  }

  function trocarPor(delta) {
    var total = cardapio.pratos.length;
    if (total < 2) return;
    mostrarPrato((app.prato + delta + total) % total, delta);
  }

  // Deslizar a marmita para os lados troca o prato.
  (function () {
    var inicio = null;
    el.comida.addEventListener('pointerdown', function (ev) { if (app.cena === 'aberta' && app.mundo === 'almoco') inicio = { x: ev.clientX, y: ev.clientY, id: ev.pointerId }; });
    el.comida.addEventListener('pointerup', function (ev) {
      if (!inicio || inicio.id !== ev.pointerId) return;
      var dx = ev.clientX - inicio.x, dy = ev.clientY - inicio.y; inicio = null;
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) { vibrar(); trocarPor(dx < 0 ? 1 : -1); }
    });
    el.comida.addEventListener('pointercancel', function () { inicio = null; });
  })();

  function rotuloAdicionar() {
    var editandoPrato = app.editando && app.editando.tipo === 'prato';
    var editandoAcai = app.editando && app.editando.tipo === 'acai';
    el.adicionarPrato.textContent = editandoPrato ? 'Atualizar a comanda' : 'Adicionar à comanda';
    el.adicionarAcai.textContent = editandoAcai ? 'Atualizar a comanda' : 'Adicionar à comanda';
  }

  function adicionarPrato() {
    var prato = cardapio.pratos[app.prato];
    var item = L.criarItemPrato(prato, app.escolhas, app.quantidade);
    if (!item) return;
    var editava = app.editando && app.editando.tipo === 'prato';
    app.comanda = editava ? L.substituir(app.comanda, app.editando.chave, item) : L.adicionar(app.comanda, item);
    app.editando = null; app.quantidade = 1;
    el.qtdValor.textContent = '1';
    rotuloAdicionar();
    aposMudarComanda();
    vibrar(14);
    if (editava) { abrirComanda(); return; }
    if (acai.disponivel !== false && !app.recusouAcai && !L.temTipo(app.comanda, 'acai')) convidarAcai();
    else recado('Foi pra comanda.');
  }

  /* ---------- açaí ---------- */

  function convidarAcai() {
    definirCena('convite');
    deFrente = false;
    limparCobertura();
    montarCobertura(acai.sugestao, true);
    atualizarChamada();
    var titulo = $('[data-convite-titulo]');
    if (titulo) titulo.focus({ preventScroll: true });
    // O botão de adicionar pode estar várias telas abaixo da mesa.
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: menosMovimento.matches ? 'instant' : 'smooth' });
  }

  function iniciarAcai() {
    if (!app.acai.iniciado) {
      app.acai.iniciado = true;
      app.acai.complementos = acai.sugestao.filter(function (id) {
        return acai.complementos.some(function (c) { return c.id === id && c.disponivel !== false; });
      });
    }
    desenharAcai();
    deFrente = el.copo.classList.contains('de-lado');
    limparCobertura();          // os do convite são vistos de cima; aqui entram os de frente
    montarCobertura(app.acai.complementos, false);
    girarCopo();
  }

  function porCamada(ids) {
    return acai.complementos.filter(function (c) { return ids.indexOf(c.id) !== -1; }).sort(function (a, b) { return a.camada - b.camada; });
  }

  function criarComplemento(c, animar, atraso) {
    var frente = deFrente && !!c.imagemFrente;
    var img = criar('img', 'complemento' + (frente ? ' frente' : '') + (animar ? ' cai' : ''));
    img.src = frente ? fonte(c.imagemFrente, 320) : fonte(c.imagem, 480); img.alt = ''; img.decoding = 'async'; img.draggable = false;
    img.dataset.comp = c.id;
    if (frente) { orbitarUm(img, c); if (atraso) img.style.animationDelay = atraso + 'ms'; return img; }
    img.style.setProperty('--x', c.x + '%');
    img.style.setProperty('--y', c.y + '%');
    img.style.setProperty('--largura', (c.escala * 100) + '%');
    img.style.setProperty('--giro', c.giro + 'deg');
    img.style.zIndex = String(c.camada);
    if (atraso) img.style.animationDelay = atraso + 'ms';
    return img;
  }

  function limparCobertura() { el.cobertura.textContent = ''; }

  /* Giro 3D do copo. O copo é redondo, então girá-lo é girar o que está em cima dele:
     cada complemento percorre a boca do copo (uma elipse) e passa para trás ou para a frente dos outros. */
  var deFrente = false, anguloCopo = 0, giroQuadro = 0;
  function orbitarUm(img, c) {
    var cos = Math.cos(anguloCopo), sen = Math.sin(anguloCopo);
    var x = c.x * cos - c.y * sen, y = c.x * sen + c.y * cos;      // y maior = mais perto de quem olha
    img.style.setProperty('--x', (x * .82).toFixed(2) + '%');
    img.style.setProperty('--y', (y * .82).toFixed(2) + '%');
    img.style.setProperty('--largura', ((c.escalaFrente || c.escala * 1.2) * 100 * (1 + y * .005)).toFixed(2) + '%');
    img.style.setProperty('--giro', '0deg');
    img.style.zIndex = String(300 + Math.round(y) * 10 + c.camada);
  }
  function orbitar() {
    $$('.complemento.frente', el.cobertura).forEach(function (img) {
      var c = acai.complementos.filter(function (x) { return x.id === img.dataset.comp; })[0];
      if (c) orbitarUm(img, c);
    });
  }
  function girarCopo() {
    cancelAnimationFrame(giroQuadro);
    el.copoGira.classList.remove('gira');
    if (!deFrente || menosMovimento.matches) { anguloCopo = 0; orbitar(); return; }
    void el.copoGira.offsetWidth;
    el.copoGira.classList.add('gira');
    var inicio = performance.now(), voltas = Math.PI * 2 * 1.5, dura = 1500;
    (function quadro(agora) {
      var t = Math.min(1, (agora - inicio) / dura);
      anguloCopo = -voltas * Math.pow(1 - t, 3);
      orbitar();
      if (t < 1) giroQuadro = requestAnimationFrame(quadro);
    })(inicio);
  }
  /** Arrastar o copo para os lados gira os complementos, com um resto de embalo ao soltar. */
  function ligarArrasteDoCopo() {
    var ultimo = 0, embalo = 0, ativo = false;
    el.copo.addEventListener('pointerdown', function (ev) {
      if (!deFrente || document.body.dataset.mundo !== 'acai') return;
      ativo = true; ultimo = ev.clientX; embalo = 0;
      cancelAnimationFrame(giroQuadro);
      el.copo.classList.add('arrasta');
      try { el.copo.setPointerCapture(ev.pointerId); } catch (erro) { /* segue sem captura */ }
    });
    el.copo.addEventListener('pointermove', function (ev) {
      if (!ativo) return;
      embalo = (ev.clientX - ultimo) * .014; ultimo = ev.clientX;
      anguloCopo -= embalo; orbitar();
    });
    function solta() {
      if (!ativo) return;
      ativo = false; el.copo.classList.remove('arrasta');
      if (menosMovimento.matches) return;
      (function quadro() {
        embalo *= .94; anguloCopo -= embalo; orbitar();
        if (Math.abs(embalo) > .002) giroQuadro = requestAnimationFrame(quadro);
      })();
    }
    el.copo.addEventListener('pointerup', solta);
    el.copo.addEventListener('pointercancel', solta);
  }

  /* O preview da montagem mostra o copo de frente, no tamanho escolhido. A boca do copo
     (onde caem os complementos) é medida na própria imagem, então trocar a foto não pede ajuste. */
  var bocas = {};
  function medirBoca(src, pronto) {
    if (bocas[src]) { pronto(bocas[src]); return; }
    var img = new Image();
    img.onload = function () {
      var l = 60, a = Math.max(1, Math.round(l * img.naturalHeight / img.naturalWidth));
      var tela = document.createElement('canvas'); tela.width = l; tela.height = a;
      var boca = null;
      try {
        var ctx = tela.getContext('2d'); ctx.drawImage(img, 0, 0, l, a);
        var d = ctx.getImageData(0, 0, l, a).data, x0 = l, x1 = -1, y0 = -1;
        for (var y = 0; y < a; y++) for (var x = 0; x < l; x++) if (d[(y * l + x) * 4 + 3] > 60) { if (y0 < 0) y0 = y; if (x < x0) x0 = x; if (x > x1) x1 = x; }
        if (x1 >= x0 && y0 >= 0) {
          var largura = ((x1 - x0 + 1) / l) * (img.naturalWidth / img.naturalHeight) * 100;   // em % do quadro quadrado
          boca = { l: largura * .86, y: (y0 / a) * 100 + largura * .215 };
        }
      } catch (erro) { /* fica com a medida padrão do CSS */ }
      bocas[src] = boca || {};
      pronto(bocas[src]);
    };
    img.src = src;
  }

  function mostrarCopo(girar) {
    var t = acai.tamanhos.filter(function (x) { return x.id === app.acai.tamanho; })[0];
    if (!el.copoLado || !t || !t.imagem) { el.copo.classList.remove('de-lado'); return; }
    var src = IMAGENS + t.imagem + '-420w.' + app.formato;
    el.copo.classList.add('de-lado');
    if (el.copoLado.getAttribute('src') !== src) {
      el.copoLado.srcset = src + ' 420w, ' + IMAGENS + t.imagem + '-640w.' + app.formato + ' 640w';
      el.copoLado.sizes = '(min-width: 960px) 420px, 60vw';
      el.copoLado.src = src;
      if (el.copoBrilho) el.copoBrilho.style.setProperty('--mascara', 'url("' + new URL(src, document.baseURI).href + '")');
    }
    medirBoca(src, function (boca) {
      if (el.copoLado.getAttribute('src') !== src) return;
      if (boca.l) { el.copo.style.setProperty('--boca-l', boca.l.toFixed(2) + '%'); el.copo.style.setProperty('--boca-y', boca.y.toFixed(2) + '%'); }
    });
    if (girar) girarCopo();
  }

  /** Deixa o copo exatamente com os complementos pedidos, reaproveitando os que já estão lá. */
  function montarCobertura(ids, emCascata) {
    var presentes = {};
    $$('.complemento', el.cobertura).forEach(function (img) {
      if (ids.indexOf(img.dataset.comp) === -1 || img.classList.contains('sai')) img.remove();
      else presentes[img.dataset.comp] = true;
    });
    porCamada(ids).forEach(function (c, i) {
      if (!presentes[c.id]) el.cobertura.appendChild(criarComplemento(c, true, emCascata ? 420 + i * 150 : i * 90));
    });
  }

  function alternarComplemento(id, ligado) {
    var lista = app.acai.complementos.filter(function (x) { return x !== id; });
    if (ligado) lista.push(id);
    app.acai.complementos = lista;
    var existente = $('.complemento[data-comp="' + id + '"]', el.cobertura);
    if (ligado) {
      if (existente) existente.remove();
      var c = acai.complementos.filter(function (x) { return x.id === id; })[0];
      if (c) el.cobertura.appendChild(criarComplemento(c, true, 0));
    } else if (existente) {
      existente.classList.remove('cai');
      existente.classList.add('sai');
      existente.addEventListener('animationend', function () { existente.remove(); }, { once: true });
      if (menosMovimento.matches) existente.remove();
    }
    contarComplementos();
    vibrar();
  }

  function contarComplementos() {
    var n = app.acai.complementos.length;
    el.compContagem.textContent = n ? '· ' + n + (n === 1 ? ' no copo' : ' no copo') + ' · opções de exemplo' : '· toque para colocar no copo · opções de exemplo';
  }

  function desenharAcai() {
    el.tamanhos.textContent = '';
    mostrarCopo(false);
    el.tamanhos.classList.toggle('com-copos', acai.tamanhos.every(function (t) { return !!t.imagem; }));
    acai.tamanhos.forEach(function (t) {
      var rotulo = criar('label', t.imagem ? 'pilula copo-tamanho' : 'pilula');
      var radio = criar('input');
      radio.type = 'radio'; radio.name = 'tamanho'; radio.value = t.id; radio.checked = t.id === app.acai.tamanho;
      radio.addEventListener('change', function () { app.acai.tamanho = t.id; mostrarCopo(true); vibrar(); });
      rotulo.appendChild(radio);
      var visual = criar('span');
      if (t.imagem) {
        var copo = criar('img');
        copo.src = IMAGENS + t.imagem + '-240w.' + app.formato;
        copo.srcset = IMAGENS + t.imagem + '-120w.' + app.formato + ' 120w, ' + IMAGENS + t.imagem + '-240w.' + app.formato + ' 240w';
        copo.sizes = '80px'; copo.alt = ''; copo.width = 240; copo.height = 347; copo.loading = 'lazy'; copo.decoding = 'async';
        visual.appendChild(copo);
      }
      visual.appendChild(criar('b', '', t.nome + (typeof t.preco === 'number' ? ' · ' + L.formatarPreco(t.preco) : '')));
      rotulo.appendChild(visual);
      el.tamanhos.appendChild(rotulo);
    });
    el.complementos.textContent = '';
    acai.complementos.filter(function (c) { return c.disponivel !== false; }).forEach(function (c) {
      var rotulo = criar('label', 'ingrediente');
      var caixa = criar('input');
      caixa.type = 'checkbox'; caixa.value = c.id; caixa.checked = app.acai.complementos.indexOf(c.id) !== -1;
      caixa.addEventListener('change', function () { alternarComplemento(c.id, caixa.checked); });
      var visual = criar('span');
      var img = criar('img');
      img.src = fonte(c.imagem, 160); img.alt = ''; img.width = 160; img.height = 160; img.loading = 'lazy';
      visual.appendChild(img);
      visual.appendChild(document.createTextNode(c.nome));
      rotulo.appendChild(caixa); rotulo.appendChild(visual);
      el.complementos.appendChild(rotulo);
    });
    el.qtdAcaiValor.textContent = String(app.acai.quantidade);
    contarComplementos();
    rotuloAdicionar();
  }

  function adicionarAcai() {
    var item = L.criarItemAcai(acai, app.acai.tamanho, app.acai.complementos, app.acai.quantidade);
    if (!item) return;
    var editava = app.editando && app.editando.tipo === 'acai';
    app.comanda = editava ? L.substituir(app.comanda, app.editando.chave, item) : L.adicionar(app.comanda, item);
    app.editando = null; app.acai.quantidade = 1;
    el.qtdAcaiValor.textContent = '1';
    rotuloAdicionar();
    aposMudarComanda();
    vibrar(14);
    abrirComanda();
  }

  /* ---------- comanda ---------- */

  function aposMudarComanda() {
    salvar();
    var n = L.totalItens(app.comanda);
    el.contagem.textContent = String(n);
    el.contagemLeitor.textContent = n === 0 ? 'vazia' : (n === 1 ? '1 item' : n + ' itens');
    el.botaoComanda.dataset.vazia = String(n === 0);
    el.botaoComanda.classList.remove('pulsa');
    void el.botaoComanda.offsetWidth;
    if (n) el.botaoComanda.classList.add('pulsa');
    if (el.comanda.open) desenharComanda();
  }

  function desenharComanda() {
    el.itens.textContent = '';
    var vazia = app.comanda.length === 0;
    el.vazia.hidden = !vazia;
    el.secaoPedido.hidden = vazia;
    el.verMensagem.disabled = vazia;
    app.comanda.forEach(function (item) {
      var chave = L.chaveItem(item);
      var li = criar('li', 'item');
      var linha = criar('div', 'item-linha');
      linha.appendChild(criar('p', 'item-titulo', item.quantidade + 'x ' + item.titulo));
      if (typeof item.preco === 'number') linha.appendChild(criar('p', 'item-preco', L.formatarPreco(item.preco * item.quantidade)));
      li.appendChild(linha);
      if (item.acompanhamentos.length) li.appendChild(criar('p', 'item-acomp', item.acompanhamentos.join(', ')));
      item.detalhes.forEach(function (d) { li.appendChild(criar('p', 'item-detalhe', d.rotulo + ': ' + d.valor)); });
      item.complementos.forEach(function (c) { li.appendChild(criar('p', 'item-detalhe', c.nome)); });
      if (item.tipo === 'acai' && !item.complementos.length) li.appendChild(criar('p', 'item-detalhe', 'Sem complementos'));

      var acoes = criar('div', 'item-acoes');
      var qtd = criar('div', 'item-qtd');
      qtd.setAttribute('role', 'group');
      qtd.setAttribute('aria-label', 'Quantidade de ' + item.titulo);
      var menos = criar('button', '', '−'); menos.type = 'button';
      menos.setAttribute('aria-label', item.quantidade === 1 ? 'Remover ' + item.titulo : 'Diminuir ' + item.titulo);
      menos.addEventListener('click', function () { mudarItem(chave, item.quantidade - 1, 'menos'); });
      var valor = criar('output', '', String(item.quantidade));
      var mais = criar('button', '', '+'); mais.type = 'button';
      mais.setAttribute('aria-label', 'Aumentar ' + item.titulo);
      mais.disabled = item.quantidade >= L.QTD_MAX;
      mais.addEventListener('click', function () { mudarItem(chave, item.quantidade + 1, 'mais'); });
      qtd.appendChild(menos); qtd.appendChild(valor); qtd.appendChild(mais);
      var editar = criar('button', 'item-link', 'Editar'); editar.type = 'button';
      editar.setAttribute('aria-label', 'Editar ' + item.titulo);
      editar.addEventListener('click', function () { editarItem(item, chave); });
      var tirar = criar('button', 'item-link', 'Remover'); tirar.type = 'button';
      tirar.setAttribute('aria-label', 'Remover ' + item.titulo);
      tirar.addEventListener('click', function () { mudarItem(chave, 0); });
      acoes.appendChild(qtd); acoes.appendChild(editar); acoes.appendChild(tirar);
      li.dataset.chave = chave;
      li.appendChild(acoes);
      el.itens.appendChild(li);
    });
    var total = L.totalEstimado(app.comanda);
    el.total.hidden = total === null;
    if (total !== null) el.total.textContent = 'Total estimado: ' + L.formatarPreco(total);
  }

  function mudarItem(chave, quantidade, foco) {
    app.comanda = L.alterarQuantidade(app.comanda, chave, quantidade);
    aposMudarComanda();
    var linha = $$('.item', el.itens).filter(function (li) { return li.dataset.chave === chave; })[0];
    var alvo = linha ? $$('.item-qtd button', linha)[foco === 'menos' ? 0 : 1] : null;
    if (alvo && alvo.disabled) alvo = $$('.item-qtd button', linha)[0];
    (alvo || $('[data-outro-prato]')).focus();
  }

  function editarItem(item, chave) {
    app.editando = { tipo: item.tipo, chave: chave };
    el.comanda.close();
    if (item.tipo === 'prato') {
      var indice = -1;
      cardapio.pratos.forEach(function (p, i) { if (p.id === item.ref) indice = i; });
      if (indice === -1 || estado !== 'disponivel') { app.editando = null; recado('Esse prato não está mais no cardápio.'); return; }
      app.cena = 'aberta';
      definirMundo('almoco', { foco: false });
      definirCena('aberta');
      mostrarPrato(indice, 1);
      app.escolhas = {};
      item.detalhes.forEach(function (d) { app.escolhas[d.opcao] = d.valor; });
      app.quantidade = item.quantidade;
      el.qtdValor.textContent = String(item.quantidade);
      desenharOpcoes(cardapio.pratos[indice]);
      rotuloAdicionar();
      el.adicionarPrato.focus({ preventScroll: true });
    } else {
      app.acai.iniciado = true;
      app.acai.tamanho = item.ref || acai.tamanhoPadrao;
      app.acai.complementos = item.complementos.map(function (c) { return c.id; });
      app.acai.quantidade = item.quantidade;
      definirMundo('acai', { foco: false });
      el.adicionarAcai.focus({ preventScroll: true });
    }
    recado('Ajusta e toca em “Atualizar a comanda”.');
  }

  function mostrarPasso(passo) {
    $$('[data-passo]', el.comanda).forEach(function (p) { p.hidden = p.dataset.passo !== passo; });
  }

  function abrirComanda() {
    if (el.comanda.open) return;
    desenharComanda();
    mostrarPasso('itens');
    $('[data-papel-data]').textContent = new Intl.DateTimeFormat('pt-BR', { timeZone: loja.fuso, day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date());
    el.observacoes.value = app.pedido.observacoes;
    el.bairro.value = app.pedido.bairro;
    $$('input[name="modalidade"]', el.comanda).forEach(function (r) { r.checked = r.value === app.pedido.modalidade; });
    aplicarModalidade();
    el.bairroErro.hidden = true;
    el.bairro.removeAttribute('aria-invalid');
    if (typeof el.comanda.showModal === 'function') el.comanda.showModal(); else el.comanda.setAttribute('open', '');
    $('[data-papel-rolo]').scrollTop = 0;
    vapor.avaliar();
  }

  function aplicarModalidade() {
    var entrega = app.pedido.modalidade === 'entrega';
    el.bairroCampo.hidden = !entrega || !(loja.entrega && loja.entrega.ativa);
    var taxa = entrega ? L.taxaDoBairro(loja, app.pedido.bairro) : null;
    el.bairroAjuda.textContent = taxa === null
      ? 'A disponibilidade e a taxa de entrega são confirmadas pelo atendimento.'
      : 'Taxa de entrega para o teu bairro: ' + (taxa === 0 ? 'grátis' : L.formatarPreco(taxa)) + '.';
  }

  function lerPedido() {
    app.pedido.observacoes = L.limparTexto(el.observacoes.value, L.OBS_MAX);
    app.pedido.bairro = L.limparTexto(el.bairro.value, L.BAIRRO_MAX);
    var marcado = $('input[name="modalidade"]:checked', el.comanda);
    app.pedido.modalidade = marcado && marcado.value === 'entrega' ? 'entrega' : 'retirada';
    salvar();
  }

  function verMensagem() {
    lerPedido();
    var erros = L.validarPedido(app.comanda, app.pedido);
    if (erros.indexOf('comanda-vazia') !== -1) return;
    if (erros.indexOf('bairro') !== -1) {
      el.bairroErro.hidden = false;
      el.bairro.setAttribute('aria-invalid', 'true');
      el.bairro.focus();
      return;
    }
    var texto = L.montarMensagem(app.comanda, app.pedido, loja);
    el.mensagem.textContent = texto;
    var link = L.linkWhatsApp(loja.whatsapp, texto);
    if (link) {
      el.enviar.href = link; el.enviar.target = '_blank'; el.enviar.rel = 'noopener';
      el.enviar.removeAttribute('aria-disabled'); el.enviar.removeAttribute('role');
      el.envioNota.textContent = 'A conversa abre no WhatsApp com a mensagem pronta. Nada é enviado sem o teu toque.';
    } else {
      el.enviar.removeAttribute('href'); el.enviar.setAttribute('aria-disabled', 'true');
    }
    mostrarPasso('mensagem');
    $('[data-papel-rolo]').scrollTop = 0;
    $('[data-mensagem-titulo]').focus();
  }

  function copiarMensagem() {
    var texto = el.mensagem.textContent;
    var ok = function () { el.copiar.textContent = 'Mensagem copiada'; recado('Mensagem copiada.'); setTimeout(function () { el.copiar.textContent = 'Copiar mensagem'; }, 2400); };
    var reserva = function () {
      var area = criar('textarea');
      area.value = texto; area.setAttribute('readonly', ''); area.style.position = 'fixed'; area.style.opacity = '0';
      el.comanda.appendChild(area); area.select();
      var deu = false;
      try { deu = document.execCommand('copy'); } catch (erro) { deu = false; }
      area.remove();
      if (deu) ok(); else recado('Não deu para copiar. Seleciona o texto e copia manualmente.');
      el.copiar.focus();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texto).then(ok, reserva);
    else reserva();
  }

  /* ---------- eventos ---------- */

  $$('[data-mundo-botao]').forEach(function (b) {
    b.addEventListener('click', function () {
      var alvo = b.dataset.mundoBotao;
      if (alvo === app.mundo) return;
      if (alvo === 'acai') app.editando = app.editando && app.editando.tipo === 'acai' ? app.editando : null;
      vibrar();
      definirMundo(alvo);
      rotuloAdicionar();
    });
  });
  $('[data-ver-cardapio]').addEventListener('click', verCardapioDireto);
  $$('[data-qtd]').forEach(function (b) {
    b.addEventListener('click', function () { app.quantidade = L.limitarQuantidade(app.quantidade + Number(b.dataset.qtd)); el.qtdValor.textContent = String(app.quantidade); vibrar(); });
  });
  $$('[data-qtd-acai]').forEach(function (b) {
    b.addEventListener('click', function () { app.acai.quantidade = L.limitarQuantidade(app.acai.quantidade + Number(b.dataset.qtdAcai)); el.qtdAcaiValor.textContent = String(app.acai.quantidade); vibrar(); });
  });
  el.adicionarPrato.addEventListener('click', adicionarPrato);
  el.adicionarAcai.addEventListener('click', adicionarAcai);
  $('[data-quero-acai]').addEventListener('click', function () { app.cena = 'aberta'; vibrar(12); definirMundo('acai'); });
  $('[data-recusa-acai]').addEventListener('click', function () {
    app.recusouAcai = true;
    definirCena('aberta');
    limparCobertura();
    atualizarChamada();
    abrirComanda();
  });

  el.botaoComanda.addEventListener('click', abrirComanda);
  $('[data-fecha-comanda]').addEventListener('click', function () { el.comanda.close(); });
  el.comanda.addEventListener('click', function (ev) { if (ev.target === el.comanda) el.comanda.close(); });
  el.comanda.addEventListener('close', function () { lerPedido(); vapor.avaliar(); });
  $('[data-outro-prato]').addEventListener('click', function () {
    el.comanda.close();
    if (estado === 'disponivel') { if (app.cena === 'fechada') app.cena = 'aberta'; definirMundo('almoco', { foco: false }); definirCena('aberta'); el.painel.focus({ preventScroll: true }); }
    else definirMundo('acai');
  });
  $$('input[name="modalidade"]', el.comanda).forEach(function (r) {
    r.addEventListener('change', function () { lerPedido(); aplicarModalidade(); el.bairroErro.hidden = true; });
  });
  el.bairro.addEventListener('input', function () { el.bairroErro.hidden = true; el.bairro.removeAttribute('aria-invalid'); app.pedido.bairro = L.limparTexto(el.bairro.value, L.BAIRRO_MAX); aplicarModalidade(); });
  el.verMensagem.addEventListener('click', verMensagem);
  $('[data-voltar-itens]').addEventListener('click', function () { mostrarPasso('itens'); el.verMensagem.focus(); });
  el.copiar.addEventListener('click', copiarMensagem);
  el.enviar.addEventListener('click', function (ev) { if (el.enviar.getAttribute('aria-disabled') === 'true') ev.preventDefault(); });

  document.addEventListener('keydown', function (ev) {
    if (el.comanda.open || app.mundo !== 'almoco' || app.cena !== 'aberta') return;
    var alvo = ev.target;
    if (alvo && /^(INPUT|TEXTAREA|SELECT)$/.test(alvo.tagName)) return;
    if (ev.key === 'ArrowRight') trocarPor(1);
    else if (ev.key === 'ArrowLeft') trocarPor(-1);
  });

  /* ---------- abertura de 3 segundos ---------- */

  // O selo da marca aparece no escuro e voa até colar na tampa. Uma vez por sessão;
  // toque, clique ou tecla pulam. Não roda com movimento reduzido, link direto ou ?demo.
  function abertura() {
    var raiz = document.documentElement;
    var cortina = $('[data-abertura]');
    var selo = $('[data-abertura-selo]');
    var adesivo = $('.adesivo', el.tampa);
    if (!raiz.classList.contains('abertura-on') || !cortina || !adesivo) { raiz.classList.remove('abertura-on'); return; }
    try { sessionStorage.setItem('sabor-caseiro-abertura', '1'); } catch (erro) { /* segue sem lembrar */ }

    var copia = adesivo.cloneNode(true);
    var defs = copia.querySelector('defs');
    if (defs) defs.remove();              // as referências continuam valendo pelo selo original
    copia.removeAttribute('class');
    selo.appendChild(copia);

    var relogios = [], voo = null, acabou = false;
    if (window.performance && performance.mark) performance.mark('abertura-inicio');
    function terminar() {
      if (acabou) return;
      acabou = true;
      relogios.forEach(clearTimeout);
      if (window.performance && performance.mark) performance.mark('abertura-fim');
      if (voo) voo.cancel();
      raiz.classList.remove('abertura-on');
      cortina.remove();
      el.tampa.classList.add('assenta');
      setTimeout(function () { el.tampa.classList.remove('assenta'); }, 500);
      document.removeEventListener('keydown', pular, true);
    }
    function pular(ev) { if (ev && ev.type === 'keydown' && ev.key === 'Tab') return; terminar(); }

    function voar() {
      var de = selo.getBoundingClientRect();
      var tampaCaixa = el.tampa.getBoundingClientRect();
      var alvo = adesivo.getBoundingClientRect();
      var escala = (tampaCaixa.width * .44) / de.width;
      var dx = (alvo.left + alvo.width / 2) - (de.left + de.width / 2);
      var dy = (alvo.top + alvo.height / 2) - (de.top + de.height / 2);
      cortina.classList.add('voa');
      var fim = 'translate(' + dx + 'px,' + dy + 'px) rotate(-7deg) scale(' + escala + ')';
      if (!selo.animate) { terminar(); return; }
      voo = selo.animate([
        { transform: 'none', offset: 0 },
        { transform: 'translate(' + dx * .5 + 'px,' + (dy * .5 - 26) + 'px) rotate(-3deg) scale(' + (1 + (escala - 1) * .35) + ')', offset: .45 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(-7deg) scale(' + escala * 1.1 + ')', offset: .82 },
        { transform: fim, offset: 1 }
      ], { duration: 820, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
      voo.onfinish = function () { voo = null; terminar(); };
    }

    cortina.addEventListener('pointerdown', pular);
    document.addEventListener('keydown', pular, true);
    relogios.push(setTimeout(voar, 1650));
    relogios.push(setTimeout(terminar, 3400));
  }

  /* ---------- início ---------- */

  function iniciar() {
    corpo.dataset.estado = estado;
    var marcador = $('[data-status]');
    marcador.dataset.noHorario = String(status.noHorario);
    $('[data-status-texto]').textContent = status.texto;
    marcador.title = status.noHorario ? 'Dentro do horário informado no Instagram' : 'Fora do horário informado no Instagram';

    if (estado !== 'disponivel') {
      $('[data-pergunta]').textContent = estado === 'fechado' ? 'Hoje a cozinha tá descansando' : 'O cardápio de hoje ainda não saiu';
      $('[data-aviso-texto]').textContent = estado === 'fechado'
        ? 'Hoje não tem marmita. A gente volta no próximo dia de atendimento.'
        : 'A marmita de hoje ainda está no fogo. O cardápio sai pela manhã.';
      $('[data-aviso-horario]').textContent = 'Atendimento: ' + status.texto + '.';
      $('[data-aviso-acai]').hidden = acai.disponivel === false || estado === 'fechado';
      el.tampa.setAttribute('aria-label', 'Marmita fechada: ' + (estado === 'fechado' ? 'cozinha fechada hoje' : 'cardápio ainda não divulgado'));
    }
    desenharTrilho();
    mostrarPrato(app.prato, 1, true);
    atualizarBlocos();
    aposMudarComanda();
    el.botaoComanda.classList.remove('pulsa');

    seguirAncora();
    window.addEventListener('hashchange', seguirAncora);
    ligarArrasteDoCopo();
    abertura();
  }

  // Links diretos: #cardapio, #acai e #comanda.
  function seguirAncora() {
    if (location.hash === '#acai' && estado !== 'fechado') { if (app.mundo !== 'acai') definirMundo('acai', { foco: false }); }
    else if (location.hash === '#cardapio' && estado === 'disponivel') { if (app.mundo !== 'almoco') definirMundo('almoco', { foco: false }); if (app.cena === 'fechada') verCardapioDireto(); }
    else if (location.hash === '#comanda') abrirComanda();
  }

  detectarAvif().then(function (sim) { if (sim) app.formato = 'avif'; }).then(iniciar, iniciar);
})();
