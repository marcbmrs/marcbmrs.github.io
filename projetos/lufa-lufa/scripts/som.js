// Som ambiente autoral, sintetizado no aparelho com Web Audio. Nenhum arquivo de áudio.
// Começa desligado e só cria o contexto depois de um gesto da pessoa.
(function (raiz) {
  'use strict';
  let ctx = null;
  let mestre = null;
  let estalos = null;
  let ativo = false;

  function ruido(segundos, marrom) {
    const n = Math.floor(ctx.sampleRate * segundos);
    const buf = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let ultimo = 0;
    for (let i = 0; i < n; i += 1) {
      const branco = Math.random() * 2 - 1;
      if (marrom) { ultimo = (ultimo + 0.02 * branco) / 1.02; d[i] = ultimo * 3.5; } else d[i] = branco;
    }
    return buf;
  }

  function montar() {
    const Classe = raiz.AudioContext || raiz.webkitAudioContext;
    if (!Classe) return false;
    ctx = new Classe();
    mestre = ctx.createGain();
    mestre.gain.value = 0;
    mestre.connect(ctx.destination);
    // Sopro grave e contínuo da lareira.
    const fonte = ctx.createBufferSource();
    fonte.buffer = ruido(4, true);
    fonte.loop = true;
    const grave = ctx.createBiquadFilter();
    grave.type = 'lowpass';
    grave.frequency.value = 380;
    const ganho = ctx.createGain();
    ganho.gain.value = 0.5;
    fonte.connect(grave).connect(ganho).connect(mestre);
    fonte.start();
    return true;
  }

  function estalo() {
    if (!ativo || !ctx) return;
    const t = ctx.currentTime;
    const fonte = ctx.createBufferSource();
    fonte.buffer = ruido(0.05, false);
    const faixa = ctx.createBiquadFilter();
    faixa.type = 'bandpass';
    faixa.frequency.value = 1200 + Math.random() * 3200;
    faixa.Q.value = 1.2;
    const g = ctx.createGain();
    const forca = 0.05 + Math.random() * 0.16;
    g.gain.setValueAtTime(forca, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.03 + Math.random() * 0.05);
    fonte.connect(faixa).connect(g).connect(mestre);
    fonte.start(t);
    estalos = setTimeout(estalo, 90 + Math.random() * 900);
  }

  function ligar() {
    if (!ctx && !montar()) return false;
    if (ctx.state === 'suspended') ctx.resume();
    ativo = true;
    mestre.gain.cancelScheduledValues(ctx.currentTime);
    mestre.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 1.2);
    clearTimeout(estalos);
    estalo();
    return true;
  }

  function desligar() {
    ativo = false;
    clearTimeout(estalos);
    if (!ctx) return;
    mestre.gain.cancelScheduledValues(ctx.currentTime);
    mestre.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4);
  }

  function nota(freq, inicio, duracao, volume) {
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, inicio);
    g.gain.exponentialRampToValueAtTime(volume, inicio + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);
    o.connect(g).connect(mestre);
    o.start(inicio);
    o.stop(inicio + duracao + 0.05);
  }

  // Efeitos curtos. Só tocam com o som ligado.
  function toque(tipo) {
    if (!ativo || !ctx) return;
    const t = ctx.currentTime + 0.02;
    if (tipo === 'sino') { nota(659.3, t, 1.4, 0.16); nota(987.8, t + 0.16, 1.6, 0.12); nota(1318.5, t + 0.34, 1.9, 0.08); }
    else if (tipo === 'servir') { nota(523.3, t, 0.5, 0.12); nota(784, t + 0.09, 0.7, 0.09); }
    else if (tipo === 'fogo') {
      // A lareira responde: um sopro que cresce e alguns estalos próximos.
      const fonte = ctx.createBufferSource();
      fonte.buffer = ruido(1.1, true);
      const grave = ctx.createBiquadFilter();
      grave.type = 'lowpass';
      grave.frequency.value = 620;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.9, t + 0.25);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.05);
      fonte.connect(grave).connect(g).connect(mestre);
      fonte.start(t);
      [0.08, 0.21, 0.4, 0.62].forEach((d) => {
        const e = ctx.createBufferSource();
        e.buffer = ruido(0.04, false);
        const faixa = ctx.createBiquadFilter();
        faixa.type = 'bandpass';
        faixa.frequency.value = 1500 + Math.random() * 2600;
        const ge = ctx.createGain();
        ge.gain.setValueAtTime(0.16, t + d);
        ge.gain.exponentialRampToValueAtTime(0.0008, t + d + 0.06);
        e.connect(faixa).connect(ge).connect(mestre);
        e.start(t + d);
      });
    } else if (tipo === 'vapor') {
      const fonte = ctx.createBufferSource();
      fonte.buffer = ruido(0.9, false);
      const faixa = ctx.createBiquadFilter();
      faixa.type = 'bandpass';
      faixa.frequency.value = 5200;
      faixa.Q.value = 0.7;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.035, t + 0.18);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
      fonte.connect(faixa).connect(g).connect(mestre);
      fonte.start(t);
    } else if (tipo === 'papel') {
      const fonte = ctx.createBufferSource();
      fonte.buffer = ruido(0.22, false);
      const faixa = ctx.createBiquadFilter();
      faixa.type = 'highpass';
      faixa.frequency.value = 2600;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.07, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      fonte.connect(faixa).connect(g).connect(mestre);
      fonte.start(t);
    }
  }

  function pausar(sim) {
    if (!ctx || !ativo) return;
    if (sim) ctx.suspend(); else ctx.resume();
  }

  raiz.LufaLufaSom = {
    ligar, desligar, toque, pausar,
    get ativo() { return ativo; },
    get disponivel() { return Boolean(raiz.AudioContext || raiz.webkitAudioContext); },
  };
})(window);
