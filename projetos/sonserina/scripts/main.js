(function () {
  'use strict';
  const { $, ligarSom, tocar, particulas, mostrar, passagem, desafiar, esperar } = Casa;
  const { PADROES, PULSO, avaliar } = Jogo;
  const gema = $('#gema');
  const palco = $('.palco');
  let rodada = 0;
  let erros = 0;
  let tempos = [];
  let vigia = 0;
  let vez = 0; // cada vez que a parede bate ganha um número; uma sequência antiga para sozinha

  const bolhas = particulas($('.particulas'), { tipo: 'sobe', total: 26, x: [0.2, 0.8], y: [0.3, 0.66], raio: 1.7, cor: '#b9ffe0', forca: 0 });
  const vezDaPessoa = (sim) => gema.setAttribute('aria-disabled', String(!sim));

  function pulsar(dentro) {
    tocar('batida', dentro);
    gema.classList.remove('pulsa'); void gema.offsetWidth; gema.classList.add('pulsa');
    if (dentro && !Casa.calmo) { palco.classList.remove('treme'); void palco.offsetWidth; palco.classList.add('treme'); }
  }

  function desenharRitmo() {
    const caixa = $('#ritmo');
    caixa.classList.toggle('dica', erros >= 2);
    caixa.replaceChildren(...[0, ...PADROES[rodada]].map((v) => { const i = document.createElement('i'); if (v === 2) i.className = 'longo'; return i; }));
  }
  const encher = (n) => document.querySelectorAll('#ritmo i').forEach((i, k) => i.classList.toggle('cheia', k < n));

  async function parede() {
    const minha = ++vez;
    clearTimeout(vigia);
    tempos = [];
    vezDaPessoa(false);
    desenharRitmo();
    document.querySelectorAll('#marcas li').forEach((m, i) => m.classList.toggle('cheia', i < rodada));
    $('#pular').hidden = erros < 3;
    $('#fala').textContent = 'Escuta…';
    await esperar(700);
    let n = 0;
    for (const vao of [0, ...PADROES[rodada]]) {
      await esperar(vao * PULSO);
      if (minha !== vez) return;
      pulsar(true); n += 1; encher(n);
    }
    await esperar(450);
    if (minha !== vez) return;
    encher(0);
    $('#fala').textContent = 'Agora tu. Bate na gema.';
    vezDaPessoa(true);
  }

  async function fechar() {
    clearTimeout(vigia);
    vezDaPessoa(false);
    const minha = ++vez;
    const r = avaliar(tempos, PADROES[rodada]);
    await esperar(380);
    if (minha !== vez) return;
    if (r === 'certo') {
      rodada += 1; erros = 0;
      tocar('acerto');
      document.querySelectorAll('#marcas li').forEach((m, i) => m.classList.toggle('cheia', i < rodada));
      $('#fala').textContent = ['', 'Alguém gostou da resposta.', 'Mais uma. Presta atenção.', 'Silêncio…'][rodada];
      await esperar(1300);
      if (minha !== vez) return;
      if (rodada === PADROES.length) entrar(); else parede();
      return;
    }
    erros += 1;
    tocar('erro');
    $('#fala').textContent = r === 'faltou' ? 'Faltou batida. Escuta de novo.' : 'Quase. O segredo tá nas pausas.';
    await esperar(1500);
    if (minha === vez) parede();
  }

  function bater(quando) {
    if (gema.getAttribute('aria-disabled') === 'true') return;
    tempos.push(quando);
    pulsar(false); encher(tempos.length);
    clearTimeout(vigia);
    if (tempos.length === PADROES[rodada].length + 1) fechar(); else vigia = setTimeout(fechar, 2600);
  }

  async function entrar() {
    vez += 1; clearTimeout(vigia); vezDaPessoa(false);
    pulsar(true); // a última batida vem de dentro
    await esperar(800);
    mostrar('passagem');
    passagem(() => { mostrar('fim'); bolhas.forca(0.7); });
  }

  function comecar() { rodada = 0; erros = 0; bolhas.forca(0); mostrar('jogo'); parede(); }

  // pointerdown marca o tempo exato do toque; o teclado chega pelo click sem ponteiro.
  gema.addEventListener('pointerdown', (e) => { if (e.isPrimary) bater(e.timeStamp); });
  gema.addEventListener('click', (e) => { if (e.detail === 0) bater(e.timeStamp); });
  $('#comecar').addEventListener('click', () => { ligarSom(); comecar(); });
  $('#repetir').addEventListener('click', parede);
  $('#pular').addEventListener('click', entrar);
  $('#de-novo').addEventListener('click', comecar);
  $('#desafiar').addEventListener('click', () => desafiar('Bati numa parede e ela respondeu. Duvido tu acertar as três.'));
})();
