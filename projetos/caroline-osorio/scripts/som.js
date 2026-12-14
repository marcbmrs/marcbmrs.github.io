// Sons feitos na hora pelo navegador. Só tocam depois do primeiro toque e dá para desligar.
const Som = (() => {
  let ctx, ligado = true; try { ligado = localStorage.getItem('caroline-som') !== '0'; } catch {}
  const pronto = () => { if (!ligado) return null; ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; };
  function nota(f, t = 0, d = 0.2, g = 0.12, tipo = 'sine', f2 = f) { const c = pronto(); if (!c) return; const a = c.currentTime + t, o = c.createOscillator(), v = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, a); o.frequency.exponentialRampToValueAtTime(f2, a + d); v.gain.setValueAtTime(0, a); v.gain.linearRampToValueAtTime(g, a + 0.006); v.gain.exponentialRampToValueAtTime(0.0001, a + d); o.connect(v).connect(c.destination); o.start(a); o.stop(a + d + 0.02); }
  function ruido(t = 0, d = 0.1, g = 0.1, freq = 3000, tipo = 'bandpass', q = 0.8) { const c = pronto(); if (!c) return; const n = Math.ceil(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain(); s.buffer = b; f.type = tipo; f.frequency.value = freq; f.Q.value = q; v.gain.value = g; s.connect(f).connect(v).connect(c.destination); s.start(c.currentTime + t); }
  return {
    pop: (t = 0, k = 1) => nota(420 * k, t, 0.11, 0.1, 'sine', 760 * k),
    batida: (t = 0, g = 0.2) => { nota(130, t, 0.16, g, 'sine', 60); ruido(t, 0.05, g * 0.3, 700); },
    fita: () => ruido(0, 0.4, 0.12, 5200, 'bandpass', 0.6),
    papel: (t = 0) => ruido(t, 0.28, 0.14, 1500, 'bandpass', 0.5),
    vidro: () => { ruido(0, 0.45, 0.05, 2600, 'bandpass', 3); nota(1900, 0.36, 0.12, 0.025); },
    farelo: () => { for (let i = 0; i < 9; i++) ruido(i * 0.035 + Math.random() * 0.03, 0.03, 0.13, 2200 + Math.random() * 3000); },
    crec: () => { for (let i = 0; i < 5; i++) ruido(i * 0.018, 0.03, 0.35 - i * 0.05, 3600 - i * 350, 'bandpass', 1.5); nota(190, 0, 0.06, 0.12, 'triangle', 90); },
    sino: (t = 0) => [784, 988, 1319, 1568].forEach((f, i) => nota(f, t + i * 0.075, 0.55, 0.06, 'triangle')),
    escala: (i) => nota([523, 587, 659, 784, 880, 1047, 1175][i % 7], 0, 0.3, 0.07, 'triangle'),
    get ligado() { return ligado; }, troca() { ligado = !ligado; try { localStorage.setItem('caroline-som', ligado ? 1 : 0); } catch {} return ligado; },
  };
})();
