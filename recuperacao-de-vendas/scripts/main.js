// Recuperação de Vendas: liga o link da cópia e o vídeo quando estiverem configurados no <body>.
(function () {
  'use strict';

  // Só aceita o link de cópia de uma planilha do Google (termina em /copy).
  function linkCopiaValido(url) {
    return /^https:\/\/docs\.google\.com\/spreadsheets\/d\/[\w-]+\/copy$/.test(String(url || '').trim());
  }
  // ID de vídeo do YouTube: 11 caracteres.
  function videoIdValido(id) {
    return /^[\w-]{11}$/.test(String(id || '').trim());
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { linkCopiaValido: linkCopiaValido, videoIdValido: videoIdValido };
  }
  if (typeof document === 'undefined') return;

  var corpo = document.body;
  var linkCopia = (corpo.dataset.linkCopia || '').trim();
  var videoId = (corpo.dataset.videoYoutube || '').trim();

  var botao = document.querySelector('[data-copia]');
  var aviso = document.querySelector('[data-copia-aviso]');
  if (botao && linkCopiaValido(linkCopia)) {
    botao.href = linkCopia;
    botao.target = '_blank';
    botao.rel = 'noopener';
    botao.removeAttribute('aria-disabled');
    if (aviso) aviso.textContent = 'Abre o Google numa nova aba. A cópia fica na sua conta.';
  } else if (botao) {
    botao.addEventListener('click', function (e) { e.preventDefault(); });
  }

  var semMovimento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Revela blocos ao rolar (um observador só, desliga depois de mostrar).
  var revelar = document.querySelectorAll('[data-revelar]');
  if ('IntersectionObserver' in window && !semMovimento) {
    var obs = new IntersectionObserver(function (itens) {
      itens.forEach(function (i) { if (i.isIntersecting) { i.target.classList.add('visivel'); obs.unobserve(i.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revelar.forEach(function (el) { obs.observe(el); });
  } else {
    revelar.forEach(function (el) { el.classList.add('visivel'); });
  }

  // Simulador: dados fictícios, a mesma mensagem do protótipo.
  var sim = document.querySelector('[data-sim]');
  if (sim) {
    var MSG = 'Olá, Júlio! Aqui é da Marcenaria Nó de Pinho. Conseguiu avaliar o orçamento das prateleiras de lavanderia que te encaminhei?';
    var caixaMsg = sim.querySelector('[data-sim-msg]');
    var texto = sim.querySelector('[data-sim-texto]');
    var passo0 = sim.querySelector('[data-sim-passo="0"]');
    var passo1 = sim.querySelector('[data-sim-passo="1"]');
    var fim = sim.querySelector('[data-sim-fim]');
    var resultado = sim.querySelector('[data-sim-resultado]');
    var status = sim.querySelector('[data-sim-status]');
    var cartao = sim.querySelector('.rv-sim-cartao');
    var timer = null;
    var mostra = function (el, sim_) { el.hidden = !sim_; };
    var digitar = function () {
      clearInterval(timer);
      if (semMovimento) { texto.textContent = MSG; return; }
      var n = 0;
      texto.textContent = '';
      texto.classList.add('digitando');
      timer = setInterval(function () {
        n += 2;
        texto.textContent = MSG.slice(0, n);
        if (n >= MSG.length) { clearInterval(timer); texto.classList.remove('digitando'); }
      }, 22);
    };
    var acoes = {
      retomar: function () {
        mostra(passo0, false); mostra(caixaMsg, true); mostra(passo1, true);
        digitar();
        status.textContent = 'Mensagem pronta. Na ferramenta, um toque abre o WhatsApp do cliente com ela.';
      },
      enviei: function () {
        clearInterval(timer); texto.textContent = MSG; texto.classList.remove('digitando');
        mostra(passo1, false); mostra(fim, true);
        fim.classList.add('aguardando');
        resultado.textContent = 'Próximo lembrete em 3 dias.';
        status.textContent = 'O contato ficou registrado. Se ele não responder, ela te avisa de novo.';
      },
      fechou: function () {
        clearInterval(timer); texto.textContent = MSG; texto.classList.remove('digitando');
        mostra(passo1, false); mostra(fim, true);
        fim.classList.remove('aguardando');
        resultado.textContent = 'Venda fechada: R$ 980';
        cartao.classList.remove('fechou'); void cartao.offsetWidth; cartao.classList.add('fechou');
        status.textContent = 'Os lembretes desse cliente acabam e o valor entra em "Vendas fechadas".';
      },
      recomecar: function () {
        clearInterval(timer); texto.textContent = ''; cartao.classList.remove('fechou');
        mostra(caixaMsg, false); mostra(passo1, false); mostra(fim, false); mostra(passo0, true);
        status.textContent = '';
        passo0.querySelector('button').focus();
      }
    };
    sim.addEventListener('click', function (e) {
      var b = e.target.closest('[data-sim-acao]');
      if (b && acoes[b.dataset.simAcao]) acoes[b.dataset.simAcao]();
    });
  }

  // Barra fixa no celular: aparece depois do topo, some perto da seção de pegar e enquanto o aviso de cookies estiver aberto.
  var barra = document.querySelector('[data-barra]');
  var topo = document.querySelector('[data-cta-topo]');
  var pegar = document.getElementById('pegar');
  if (barra && topo && pegar && 'IntersectionObserver' in window) {
    var passouTopo = false, pertoPegar = false;
    var atualiza = function () {
      var aviso = document.querySelector('[aria-label="Aviso de medição de visitas"]');
      barra.classList.toggle('mostrar', passouTopo && !pertoPegar && !aviso);
    };
    new IntersectionObserver(function (i) { passouTopo = !i[0].isIntersecting && i[0].boundingClientRect.top < 0; atualiza(); }).observe(topo);
    new IntersectionObserver(function (i) { pertoPegar = i[0].isIntersecting; atualiza(); }, { rootMargin: '0px 0px 0px 0px' }).observe(pegar);
    document.addEventListener('click', function () { setTimeout(atualiza, 0); });
  }

  // Vídeo: o YouTube só carrega depois do toque (privacidade e velocidade).
  var caixa = document.querySelector('[data-video]');
  if (caixa && videoIdValido(videoId)) {
    var abrir = document.createElement('button');
    abrir.type = 'button';
    abrir.className = 'rv-video-abrir';
    abrir.innerHTML = '<span class="rv-play" aria-hidden="true"></span><span>Assistir ao passo a passo<small>O vídeo abre pelo YouTube.</small></span>';
    abrir.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + videoId + '?autoplay=1&rel=0';
      f.title = 'Passo a passo da instalação do Recupera Vendas';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      caixa.replaceChildren(f);
    });
    caixa.replaceChildren(abrir);
  }
})();
