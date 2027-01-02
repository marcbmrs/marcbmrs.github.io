// Som do jogo. Os efeitos gravados vem de assets/sfx.js; enquanto nao carregam (ou sem servidor), toca a versao sintetizada.
// As musicas vem de assets/music.js.
// Le os eventos do motor e nunca altera a partida.
(function () {
  const KEY = 'random-legion-audio' /* nome antigo: guarda o volume escolhido */, AC = window.AudioContext || window.webkitAudioContext;
  const cfg = Object.assign({ fx: 0.7, music: 0.5, fxOff: false, musicOff: false }, read());
  const vol = k => cfg[k + 'Off'] ? 0 : cfg[k]; // o mudo guarda o volume escolhido
  let ac = null, out = null, hiss = null;
  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function keepCfg() { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) { /* so vale agora */ } if (out) out.gain.value = vol('fx'); level(); }
  function set(k, v) { cfg[k] = Math.max(0, Math.min(1, v)); cfg[k + 'Off'] = cfg[k] === 0; keepCfg(); }
  function mute(k) { cfg[k + 'Off'] = !cfg[k + 'Off']; if (!cfg[k + 'Off'] && !cfg[k]) cfg[k] = 0.5; keepCfg(); }

  // O navegador so libera som depois do primeiro toque.
  function unlock() {
    if (AC && !ac) { ac = new AC(); wire(ac); fetchAll(); }
    if (ac && ac.state === 'suspended') ac.resume();
    prime(); start();
  }
  // Efeitos gravados: baixa e decodifica uma vez, depois do primeiro toque.
  const clips = {}, lastV = {};
  function fetchAll() {
    const T = window.RLSfx || {};
    for (const n in T) T[n].v.forEach(([at, gain], i) => fetch(`assets/sfx/${n}-${i + 1}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => ac.decodeAudioData(b)).then(buf => { (clips[n] = clips[n] || []).push({ buf, at, gain, d: T[n].d }); }).catch(() => { /* fica a versao sintetizada */ }));
  }
  function playClip(n, t, p, pan) {
    const l = clips[n]; let i = Math.floor(Math.random() * l.length); if (l.length > 1 && i === lastV[n]) i = (i + 1) % l.length; lastV[n] = i; // nunca a mesma versao duas vezes seguidas
    const c = l[i], s = ac.createBufferSource(), g = ac.createGain(); s.buffer = c.buf; s.playbackRate.value = p; s.connect(g);
    g.gain.setValueAtTime(c.gain, t); g.gain.setValueAtTime(c.gain, t + c.d * 0.7); g.gain.linearRampToValueAtTime(0, t + c.d);
    let end = g; if (ac.createStereoPanner && pan) { end = ac.createStereoPanner(); end.pan.value = pan; g.connect(end); } end.connect(out);
    s.start(t, c.at); s.stop(t + c.d + 0.02);
  }
  function wire(ctx) {
    const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -16; lim.ratio.value = 10; lim.attack.value = 0.002; lim.release.value = 0.14;
    out = ctx.createGain(); out.gain.value = vol('fx'); out.connect(lim); lim.connect(ctx.destination);
    hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  // Duas pecas basicas: chiado filtrado (ar, impacto) e tom que desliza (corpo, metal, magia).
  function shape(node, t, dur, vol, pan) {
    const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol * boost), t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    node.connect(g); let end = g; if (ac.createStereoPanner && pan) { end = ac.createStereoPanner(); end.pan.value = pan; g.connect(end); } end.connect(out);
  }
  function noise(t, dur, type, f0, f1, q, vol, pan) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = hiss; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    s.connect(f); shape(f, t, dur, vol, pan); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }
  function tone(t, dur, wave, f0, f1, vol, pan) {
    const o = ac.createOscillator(); o.type = wave; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    shape(o, t, dur, vol, pan); o.start(t); o.stop(t + dur + 0.02);
  }

  // Cada som recebe instante, afinacao (pequena variacao) e lado da tela.
  const S = {
    // golpes, por material
    aco: (t, p, x) => { noise(t, 0.05, 'highpass', 3800 * p, 2600 * p, 0.7, 0.3, x); tone(t, 0.16, 'triangle', 1960 * p, 1800 * p, 0.12, x); tone(t, 0.11, 'triangle', 2910 * p, 2700 * p, 0.07, x); tone(t, 0.09, 'sine', 190 * p, 80, 0.4, x); },
    garra: (t, p, x) => { for (let i = 0; i < 3; i++) noise(t + i * 0.022, 0.06, 'bandpass', 2600 * p, 900 * p, 1.4, 0.3, x); tone(t, 0.1, 'sine', 160 * p, 65, 0.45, x); },
    laser: (t, p, x) => { tone(t, 0.12, 'sawtooth', 1500 * p, 240 * p, 0.11, x); noise(t, 0.07, 'bandpass', 5200 * p, 2400 * p, 2, 0.18, x); tone(t, 0.08, 'sine', 210 * p, 90, 0.3, x); },
    osso: (t, p, x) => { noise(t, 0.028, 'bandpass', 1900 * p, 1500 * p, 5, 0.75, x); noise(t + 0.03, 0.03, 'bandpass', 1350 * p, 1000 * p, 6, 0.5, x); tone(t, 0.07, 'sine', 240 * p, 110, 0.32, x); },
    magia: (t, p, x) => { tone(t, 0.2, 'sine', 880 * p, 1320 * p, 0.13, x); tone(t + 0.03, 0.2, 'sine', 1320 * p, 1980 * p, 0.09, x); noise(t, 0.14, 'bandpass', 3000 * p, 1200 * p, 1, 0.16, x); },
    gosma: (t, p, x) => { tone(t, 0.13, 'sine', 420 * p, 120 * p, 0.4, x); noise(t, 0.09, 'lowpass', 1100 * p, 300, 3, 0.4, x); },
    escudo: (t, p, x) => { tone(t, 0.13, 'sine', 140 * p, 55, 0.6, x); noise(t, 0.05, 'lowpass', 1500 * p, 500, 0.8, 0.45, x); tone(t, 0.12, 'triangle', 620 * p, 560 * p, 0.1, x); },
    // disparos
    arco: (t, p, x) => { tone(t, 0.07, 'triangle', 420 * p, 190 * p, 0.22, x); noise(t + 0.02, 0.12, 'bandpass', 1600 * p, 3600 * p, 1.2, 0.13, x); },
    tiro: (t, p, x) => { noise(t, 0.09, 'lowpass', 3600 * p, 350, 0.8, 0.5, x); tone(t, 0.09, 'sine', 170 * p, 50, 0.45, x); },
    raio: (t, p, x) => { tone(t, 0.13, 'square', 1900 * p, 340 * p, 0.07, x); tone(t, 0.1, 'sine', 950 * p, 260 * p, 0.12, x); },
    feitico: (t, p, x) => { tone(t, 0.22, 'sine', 520 * p, 1250 * p, 0.13, x); noise(t, 0.2, 'bandpass', 900 * p, 3400 * p, 2, 0.1, x); },
    // momentos
    critico: (t, p, x) => { noise(t, 0.12, 'highpass', 5200 * p, 2100 * p, 0.7, 0.34, x); tone(t, 0.2, 'sine', 130 * p, 42, 0.75, x); tone(t, 0.24, 'triangle', 2350 * p, 2200 * p, 0.12, x); },
    explosao: (t, p, x) => { noise(t, 0.38, 'lowpass', 1700 * p, 110, 0.8, 0.75, x); tone(t, 0.34, 'sine', 95 * p, 34, 0.7, x); },
    queda: (t, p, x) => { tone(t, 0.22, 'sine', 230 * p, 60, 0.4, x); noise(t + 0.09, 0.09, 'lowpass', 700 * p, 200, 0.8, 0.5, x); },
    quedaChefe: (t, p) => { for (let i = 0; i < 4; i++) { noise(t + i * 0.13, 0.4, 'lowpass', 1500 - i * 250, 90, 0.8, 0.75); tone(t + i * 0.13, 0.4, 'sine', 100 - i * 12, 32, 0.7); } },
    esquiva: (t, p, x) => noise(t, 0.12, 'bandpass', 900 * p, 2800 * p, 1.6, 0.12, x),
    reviver: (t, p, x) => [523, 659, 784].forEach((f, i) => tone(t + i * 0.06, 0.22, 'sine', f, f * 1.01, 0.16, x)),
    // escolhas e resultado
    toque: t => { tone(t, 0.05, 'triangle', 520, 380, 0.16); noise(t, 0.02, 'highpass', 3000, 2500, 0.7, 0.06); },
    moeda: t => { tone(t, 0.07, 'square', 988, 988, 0.06); tone(t + 0.07, 0.2, 'square', 1319, 1319, 0.06); },
    treino: t => { S.aco(t, 0.9, 0); S.aco(t + 0.13, 1.05, 0); },
    fundir: t => [392, 523, 659, 1047].forEach((f, i) => tone(t + i * 0.055, 0.26, 'triangle', f, f, 0.2)),
    dado: t => [0, 0.06, 0.13, 0.22].forEach((d, i) => noise(t + d, 0.03, 'bandpass', 2300 - i * 260, 1500, 5, 0.6 - i * 0.1)),
    premio: t => [523, 784].forEach((f, i) => tone(t + i * 0.08, 0.25, 'triangle', f, f, 0.18)),
    premioRaro: t => [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(t + i * 0.07, 0.4, 'triangle', f, f, 0.17); tone(t + i * 0.07, 0.4, 'sine', f * 2, f * 2, 0.05); }),
    marcha: t => { for (const d of [0, 0.18, 0.36]) { tone(t + d, 0.16, 'sine', 120, 52, 0.65); noise(t + d, 0.04, 'lowpass', 900, 300, 0.8, 0.3); } },
    chefe: t => { for (const f of [98, 147, 196]) tone(t, 0.9, 'sawtooth', f, f * 0.98, 0.1); tone(t, 0.6, 'sine', 70, 38, 0.7); },
    vitoria: t => [[0, 392], [0.12, 523], [0.24, 659], [0.36, 784]].forEach(([d, f], i) => { tone(t + d, i === 3 ? 0.7 : 0.18, 'sawtooth', f, f, 0.08); tone(t + d, i === 3 ? 0.7 : 0.18, 'triangle', f, f, 0.18); }),
    derrota: t => [[0, 392], [0.22, 330], [0.44, 262], [0.66, 196]].forEach(([d, f], i) => tone(t + d, i === 3 ? 0.9 : 0.3, 'triangle', f, f * 0.98, 0.22)),
  };
  // Acerto de volume medido com render(): todos os golpes ficam em faixa parecida e os grandes momentos sobressaem.
  const LOUD = { aco: 1.7, garra: 2.4, laser: 2.6, osso: 2.8, magia: 3, gosma: 2.4, escudo: 1.9, arco: 3, tiro: 1.6, raio: 3.2, feitico: 3.2, critico: 1.7, explosao: 1.6, queda: 2.2, esquiva: 9, reviver: 1.8, toque: 3, moeda: 3.2, fundir: 1.9, dado: 3, premio: 2, premioRaro: 1.9, chefe: 1.6, vitoria: 2.4, derrota: 2, treino: 1.2 };
  let boost = 1;
  // Sons que so existem gravados usam o parente mais proximo como reserva.
  const NEAR = { garraLeve: 'garra', flecha: 'aco', dardo: 'arco', estrela: 'arco', fogo: 'feitico', bloqueio: 'escudo', ricochete: 'aco' };
  const make = (n, t, p, x) => { n = S[n] ? n : NEAR[n]; boost = LOUD[n] || 1; S[n](t, p, x); boost = 1; };
  // Intervalo minimo entre repeticoes: com vinte soldados batendo, o ouvido precisa de espaco.
  const GAP = { critico: 0.1, explosao: 0.16, queda: 0.09, esquiva: 0.14, reviver: 0.2, arco: 0.07, tiro: 0.08, raio: 0.07, feitico: 0.09, fogo: 0.12, dardo: 0.07, estrela: 0.07, bloqueio: 0.08, ricochete: 0.08 }, lastAt = {};
  let recent = [];
  function play(name, opt) {
    const o = opt || {};
    if (!ac || ac.state !== 'running' || !vol('fx') || document.hidden) return false;
    const t = ac.currentTime + (o.delay || 0), group = o.hit ? 'golpe' : name, gap = o.hit ? 0.055 : GAP[name] || 0.03;
    if (t - (lastAt[group] || -9) < gap && t >= (lastAt[group] || 0) - 0.5) return false;
    recent = recent.filter(x => x > ac.currentTime - 0.25); if (o.battle && recent.length >= 9) return false;
    recent.push(ac.currentTime); lastAt[group] = t;
    const p = /^(vitoria|derrota|premio)/.test(name) ? 1 : 0.93 + Math.random() * 0.14; if (clips[name]) playClip(name, t, p, o.pan || 0); else make(name, t, p, o.pan || 0); return true;
  }

  const MATERIAL = { futurista: 'laser', arcano: 'magia', cultista: 'magia', morto: 'osso', fera: 'garra', monstro: 'garra', demonio: 'garra', slime: 'gosma' };
  const SHOT = { futurista: 'raio', arcano: 'feitico', cultista: 'feitico', celestial: 'feitico', slime: 'gosma', pirata: 'tiro', mercenario: 'tiro', demonio: 'fogo', fera_ranged: 'dardo', bandido: 'dardo', medieval_special: 'dardo', medieval_cleriga: 'feitico', arcano_alquimista: 'gosma', ninja_ranged: 'estrela', ninja_special: 'dardo', renegado_ranged: 'tiro' };
  // Como o golpe chega: pancada de perto, projetil ou magia. Bloqueado soa no escudo de quem defende.
  function landed(a, blk) {
    if (blk) return a.role === 'special' ? 'escudo' : a.role === 'ranged' ? 'ricochete' : 'bloqueio';
    if (a.role === 'special') return { futurista: 'laser', slime: 'gosma' }[a.look] || 'magia';
    if (a.role === 'ranged') return { futurista: 'laser', slime: 'gosma', arcano: 'magia', cultista: 'magia', celestial: 'magia' }[a.look] || 'flecha';
    if (a.look === 'fera') return a.role === 'tank' ? 'garra' : 'garraLeve';
    return a.role === 'tank' && a.look !== 'monstro' && a.look !== 'demonio' ? 'escudo' : MATERIAL[a.look] || 'aco';
  }
  let who = {}, battle = null, ended = false;
  function events(list, run) {
    const b = run.battle;
    if (b && b !== battle) { battle = b; ended = !!b.end; who = {}; for (const u of b.units) who[u.uid] = { id: u.id, look: u.kind || RLData.UNITS[u.id].faction, role: u.role, boss: u.boss }; }
    if (!b) battle = null;
    for (const e of list) {
      const pan = Math.max(-0.7, Math.min(0.7, ((e.x || 200) / 200 - 1) * 0.7)), a = who[e.t === 'hit' ? e.from : e.uid] || {}, far = a.role === 'ranged' || a.role === 'special';
      if (e.t === 'atk' && far) play(SHOT[a.id] || SHOT[a.look + '_' + a.role] || SHOT[a.look] || (a.role === 'special' ? 'feitico' : 'arco'), { battle: 1, pan });
      if (e.t === 'hit') { const delay = far ? 0.2 : 0.06; if (e.crit) play('critico', { battle: 1, pan, delay }); else play(landed(a, e.blk), { battle: 1, hit: 1, pan, delay }); }
      if (e.t === 'boom') play('explosao', { battle: 1, pan, delay: 0.2 });
      if (e.t === 'miss') play('esquiva', { battle: 1, pan });
      if (e.t === 'revive' || e.t === 'turn') play('reviver', { pan });
      if (e.t === 'die') play(a.boss ? 'quedaChefe' : 'queda', a.boss ? {} : { battle: 1, pan });
    }
    if (b && b.end && !ended) { ended = true; play(b.won ? 'vitoria' : 'derrota', { delay: 0.15 }); }
  }

  // ---------- musica ----------
  // Dois tocadores fixos se revezam. O iPhone so deixa tocar sozinho o que ja tocou com um toque do dedo,
  // por isso eles nascem uma vez e so trocam de faixa. O fim de cada faixa se mistura com o comeco dela.
  const MIX = 1.2, SILENT = 'data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==';
  const decks = [0, 1].map(() => ({ el: new Audio(), k: 0, want: 0, track: null }));
  let cur = 0, name = '', quiet = false, primed = false;
  const now = () => decks[cur];
  const start = () => { const d = now(); if (d.track && !quiet && !document.hidden && vol('music') && d.el.paused) d.el.play().catch(() => {}); };
  const level = () => { for (const d of decks) { d.el.volume = Math.min(1, vol('music') * d.k * (d.track ? d.track.vol : 1)); if (!vol('music')) d.el.pause(); } start(); };
  // No primeiro toque, acorda tambem o tocador que esta parado.
  function prime() { if (primed) return; for (const d of decks) if (!d.track && d.el.paused) { if (!d.el.src) d.el.src = SILENT; d.el.play().then(() => { primed = true; }, () => {}); } }
  function swap(track, resume) {
    now().want = 0; cur ^= 1; const d = now(); d.want = 1;
    if (!(resume && d.track === track && d.k > 0)) { d.k = 0; if (d.track !== track) { d.track = track; if (track) d.el.src = track.src; else d.el.pause(); } else if (track) d.el.currentTime = 0; }
    level();
  }
  function scene(next, hush) {
    if (!!hush !== quiet) { quiet = !!hush; if (quiet) for (const d of decks) d.el.pause(); else start(); }
    if (next === name) return; name = next;
    const track = (window.RLMusic && RLMusic[next]) || null; if (track !== now().track) swap(track, true);
  }
  setInterval(() => {
    if (quiet || document.hidden || !vol('music')) return;
    const d = now(); if (d.track && !d.el.paused && d.k === 1 && (d.el.ended || d.el.currentTime > d.track.end - MIX)) swap(d.track);
    for (const x of decks) if (x.k !== x.want) { x.k = Math.max(0, Math.min(1, x.k + (x.want ? 1 : -1) * 0.05 / MIX)); if (!x.k) x.el.pause(); x.el.volume = Math.min(1, vol('music') * x.k * (x.track ? x.track.vol : 1)); }
  }, 50);
  document.addEventListener('visibilitychange', () => { if (document.hidden) for (const d of decks) d.el.pause(); else start(); });
  for (const g of ['pointerdown', 'click', 'keydown']) addEventListener(g, unlock, { capture: true });

  // Gera um efeito fora do ar, para conferir volume e duracao nos testes de tela.
  async function render(n) {
    const keep = [ac, out, hiss], ctx = new OfflineAudioContext(1, 44100 * 1.6, 44100); ac = ctx; wire(ctx); out.gain.value = 0.7; make(n, 0.01, 1, 0); const p = ctx.startRendering(); [ac, out, hiss] = keep;
    const d = (await p).getChannelData(0); let peak = 0, end = 0, sum = 0; for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); peak = Math.max(peak, v); sum += v * v; if (v > 0.003) end = i; }
    return { peak: +peak.toFixed(3), ms: Math.round(end / 44.1), energia: +Math.sqrt(sum / Math.max(1, end)).toFixed(3) };
  }
  window.RLSound = { play, events, scene, set, mute, on: k => vol(k) > 0, cfg, render, names: Object.keys(S), clips, hasMusic: () => Object.keys(window.RLMusic || {}).length > 0 };
})();
