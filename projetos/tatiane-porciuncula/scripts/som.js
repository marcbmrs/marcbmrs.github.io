// Sons feitos pelo navegador, baixinhos. Só depois do primeiro toque, e dá para desligar.
const Som = (() => {
  let ctx, ligado = true; try { ligado = localStorage.getItem('tatiane-som') !== '0'; } catch {}
  const pronto = () => { if (!ligado) return null; ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; };
  function nota(f, t, d, g, tipo = 'sine', f2 = f) { const c = pronto(); if (!c) return; const a = c.currentTime + t, o = c.createOscillator(), v = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, a); o.frequency.exponentialRampToValueAtTime(f2, a + d); v.gain.setValueAtTime(0, a); v.gain.linearRampToValueAtTime(g, a + Math.min(0.04, d / 4)); v.gain.exponentialRampToValueAtTime(0.0001, a + d); o.connect(v).connect(c.destination); o.start(a); o.stop(a + d + 0.05); }
  function sopro(t, d, g, de, ate) { const c = pronto(); if (!c) return; const n = Math.ceil(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n); const s = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain(), a = c.currentTime + t; s.buffer = b; f.type = 'bandpass'; f.Q.value = 0.7; f.frequency.setValueAtTime(de, a); f.frequency.exponentialRampToValueAtTime(ate, a + d); v.gain.value = g; s.connect(f).connect(v).connect(c.destination); s.start(a); }
  return {
    porta: () => { nota(110, 0, 0.18, 0.12, 'sine', 70); sopro(0.1, 1.6, 0.1, 260, 520); [523, 659, 784, 1047].forEach((f, i) => nota(f, 0.9 + i * 0.16, 1.6, 0.03)); },
    gota: () => { nota(620, 0, 0.16, 0.08, 'sine', 1150); nota(1568, 0.12, 1.1, 0.025); sopro(0, 0.9, 0.04, 500, 1400); },
    guardar: () => [1047, 1319, 1568].forEach((f, i) => nota(f, i * 0.07, 0.7, 0.035)),
    voltar: () => nota(880, 0, 0.3, 0.04, 'sine', 587),
    get ligado() { return ligado; }, troca() { ligado = !ligado; try { localStorage.setItem('tatiane-som', ligado ? 1 : 0); } catch {} return ligado; },
  };
})();
