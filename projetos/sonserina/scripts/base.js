// Base das casas: som sintetizado, partículas, compartilhar e janela Sobre. Sem rede e sem dados guardados.
(function (raiz) {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const calmo = raiz.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ctx = null;
  let mestre = null;
  let mudo = false;

  function ligarSom() {
    if (!ctx) {
      const Classe = raiz.AudioContext || raiz.webkitAudioContext;
      if (!Classe) return;
      ctx = new Classe();
      mestre = ctx.createGain();
      mestre.gain.value = mudo ? 0 : 0.8;
      mestre.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
  }

  function ruido(segundos) {
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * segundos), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1;
    const f = ctx.createBufferSource();
    f.buffer = buf;
    return f;
  }

  function filtro(tipo, freq, q) {
    const f = ctx.createBiquadFilter();
    f.type = tipo; f.frequency.value = freq; f.Q.value = q || 0.7;
    return f;
  }

  function envelope(t, sobe, dura, volume) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(volume, t + sobe);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
    g.connect(mestre);
    return g;
  }

  function nota(freq, t, dura, volume, tipo) {
    const o = ctx.createOscillator();
    o.type = tipo || 'sine';
    o.frequency.value = freq;
    o.connect(envelope(t, 0.015, dura, volume));
    o.start(t); o.stop(t + dura + 0.05);
    return o;
  }

  const SONS = {
    // Punho na pedra: corpo grave que cai e um ataque curto. "de dentro" é mais grave e abafado.
    batida(t, dentro) {
      const o = nota(dentro ? 96 : 150, t, dentro ? 0.5 : 0.26, 0.9);
      o.frequency.exponentialRampToValueAtTime(dentro ? 42 : 70, t + 0.16);
      const r = ruido(0.08);
      r.connect(filtro('lowpass', dentro ? 420 : 1500)).connect(envelope(t, 0.004, 0.07, 0.5));
      r.start(t);
    },
    acerto(t) { [392, 587.3, 784].forEach((f, i) => nota(f, t + i * 0.11, 1.2, 0.13)); },
    erro(t) { nota(174.6, t, 0.5, 0.2, 'triangle'); nota(164.8, t + 0.12, 0.6, 0.2, 'triangle'); },
    aldrava(t) { [523, 1187, 2093].forEach((f, i) => nota(f, t, 0.9 - i * 0.22, 0.16 - i * 0.04, 'triangle')); SONS.batida(t); },
    ceu(t) { [261.6, 392, 523.3, 659.3, 987.8, 1318.5].forEach((f, i) => nota(f, t + i * 0.17, 2.6, 0.1)); },
    rugido(t) {
      const treme = ctx.createGain();
      treme.gain.value = 0.6;
      const lfo = ctx.createOscillator();
      lfo.frequency.setValueAtTime(31, t); lfo.frequency.linearRampToValueAtTime(17, t + 2);
      const forca = ctx.createGain(); forca.gain.value = 0.42;
      lfo.connect(forca).connect(treme.gain); lfo.start(t); lfo.stop(t + 2.4);
      const boca = filtro('lowpass', 300, 2.5);
      boca.frequency.setValueAtTime(260, t);
      boca.frequency.linearRampToValueAtTime(1150, t + 0.55);
      boca.frequency.linearRampToValueAtTime(210, t + 2.2);
      treme.connect(boca).connect(envelope(t, 0.32, 2.3, 1));
      [[104, 0.5], [71, 0.6], [53, 0.5]].forEach(([f, v]) => {
        const o = ctx.createOscillator(); const g = ctx.createGain();
        o.type = 'sawtooth'; g.gain.value = v;
        o.frequency.setValueAtTime(f * 0.8, t); o.frequency.linearRampToValueAtTime(f * 1.25, t + 0.5); o.frequency.linearRampToValueAtTime(f * 0.6, t + 2.2);
        o.connect(g).connect(treme); o.start(t); o.stop(t + 2.4);
      });
      const r = ruido(2.4); const gr = ctx.createGain(); gr.gain.value = 0.55;
      r.connect(gr).connect(treme); r.start(t);
    },
// Uma sombra abre os olhos: aviso curto e agudo.
    olhos(t) { nota(740, t, 0.22, 0.12, 'triangle'); nota(1108, t + 0.06, 0.25, 0.09, 'triangle'); },
    enfrenta(t) {
      const o = nota(220, t, 0.3, 0.5, 'triangle'); o.frequency.exponentialRampToValueAtTime(90, t + 0.25);
      const r = ruido(0.35); r.connect(filtro('bandpass', 900, 0.8)).connect(envelope(t, 0.01, 0.32, 0.5)); r.start(t);
    },
    sopro(t) { const r = ruido(0.9); r.connect(filtro('lowpass', 520)).connect(envelope(t, 0.18, 0.85, 0.8)); r.start(t); },
  };

  function tocar(nome, extra) {
    if (!ctx || mudo) return;
    SONS[nome](ctx.currentTime + 0.01, extra);
  }

  function mudar(sim) {
    mudo = sim;
    if (ctx) mestre.gain.setTargetAtTime(mudo ? 0 : 0.8, ctx.currentTime, 0.05);
    const b = $('#som');
    b.setAttribute('aria-pressed', String(!mudo));
    b.setAttribute('aria-label', mudo ? 'Ligar o som' : 'Desligar o som');
    $('#som-ondas').setAttribute('d', mudo ? 'M16 9.5l4.5 5M20.5 9.5l-4.5 5' : 'M15.5 9.5a3.5 3.5 0 0 1 0 5M17.8 7a7 7 0 0 1 0 10');
    const v = $('.passagem');
    if (v) v.muted = mudo;
  }

  // Partículas leves num canvas. `sobe`: brasas e bolhas; `ceu`: estrelas que piscam.
  function particulas(canvas, op) {
    const c = canvas.getContext('2d');
    const lista = [];
    let forca = op.forca || 0;
    let quadro = 0;
    let L = 0; let A = 0;
    const medir = () => { const r = canvas.getBoundingClientRect(); const d = Math.min(raiz.devicePixelRatio || 1, 2); L = r.width; A = r.height; canvas.width = L * d; canvas.height = A * d; c.setTransform(d, 0, 0, d, 0, 0); };
    const nasce = (inicio) => ({ x: op.x[0] + Math.random() * (op.x[1] - op.x[0]), y: inicio || op.tipo === 'ceu' ? op.y[0] + Math.random() * (op.y[1] - op.y[0]) : op.y[1], v: 0.5 + Math.random(), r: 0.6 + Math.random() * op.raio, f: Math.random() * 6.3 });
    for (let i = 0; i < op.total; i += 1) lista.push(nasce(true));
    function pintar(agora) {
      c.clearRect(0, 0, L, A);
      lista.forEach((p, i) => {
        if (op.tipo === 'sobe' && !calmo) {
          p.y -= p.v * 0.0011;
          if (p.y < op.y[0]) lista[i] = nasce();
        }
        const brilho = op.tipo === 'ceu' ? 0.45 + 0.55 * Math.sin(agora / 900 * p.v + p.f) : Math.min(1, (p.y - op.y[0]) / (op.y[1] - op.y[0]) * 1.6);
        c.globalAlpha = Math.max(0, brilho) * forca;
        c.fillStyle = op.cor;
        c.beginPath();
        c.arc((p.x + (op.tipo === 'sobe' ? Math.sin(agora / 1400 + p.f) * 0.012 : 0)) * L, p.y * A, p.r, 0, 6.3);
        c.fill();
      });
      c.globalAlpha = 1;
      if (op.extra) op.extra(c, L, A, agora);
      if (!calmo && !document.hidden) quadro = requestAnimationFrame(pintar);
    }
    const andar = () => { cancelAnimationFrame(quadro); quadro = requestAnimationFrame(pintar); };
    medir(); andar();
    raiz.addEventListener('resize', () => { medir(); andar(); });
    document.addEventListener('visibilitychange', andar);
    return { forca(v) { forca = v; if (calmo) andar(); }, andar };
  }

  // Mostra um bloco do painel e leva o foco ao título dele.
  function mostrar(id, focar) {
    document.querySelectorAll('.bloco').forEach((b) => { b.hidden = b.id !== id; });
    document.body.dataset.fase = id;
    const alvo = $(`#${id} [tabindex="-1"]`);
    if (focar !== false && alvo) alvo.focus({ preventScroll: true });
  }

  // Toca o vídeo da passagem e segue mesmo se ele falhar, travar ou for bloqueado.
  function passagem(aoFim) {
    const v = $('.passagem');
    let feito = false;
    const fim = () => { if (feito) return; feito = true; aoFim(); if (v) setTimeout(() => v.classList.remove('tocando'), 60); };
    if (!v || calmo) { fim(); return; }
    let vigia = setTimeout(fim, 4000);
    v.addEventListener('playing', () => { v.classList.add('tocando'); clearTimeout(vigia); vigia = setTimeout(fim, (v.duration || 6) * 1000 + 2500); }, { once: true });
    v.addEventListener('ended', fim, { once: true });
    v.addEventListener('error', fim, { once: true });
    v.muted = mudo;
    v.currentTime = 0;
    v.play().catch(() => { v.muted = true; v.play().catch(fim); });
  }

  async function desafiar(texto) {
    const url = document.querySelector('meta[property="og:url"]').content;
    const aviso = $('#aviso');
    try {
      if (navigator.share) { await navigator.share({ title: document.title, text: texto, url }); return; }
      await navigator.clipboard.writeText(`${texto} ${url}`);
      aviso.textContent = 'Link copiado. Agora é só mandar.';
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      aviso.textContent = `Copia o link: ${url}`;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const sobre = $('#sobre');
    $('#abrir-sobre').addEventListener('click', () => sobre.showModal());
    $('#fechar-sobre').addEventListener('click', () => sobre.close());
    sobre.addEventListener('click', (e) => { if (e.target === sobre) sobre.close(); });
    $('#som').addEventListener('click', () => { ligarSom(); mudar(!mudo); });
    document.addEventListener('visibilitychange', () => { if (ctx) { if (document.hidden) ctx.suspend(); else ctx.resume(); } });
  });

  raiz.Casa = { $, calmo, ligarSom, tocar, particulas, mostrar, passagem, desafiar, esperar: (ms) => new Promise((r) => setTimeout(r, ms)) };
})(window);
