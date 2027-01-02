// Desenho da batalha. Le o estado e os eventos do motor; nunca altera a partida.
(function () {
  const D = RLData, TAU = Math.PI * 2, TALL = 36; // altura das imagens, em unidades do campo
  const LOOK = {
    medieval: ['#4f78b8', '#c9d1d6', 'helm'], futurista: ['#2fb5b0', '#e9f7f5', 'visor'], arcano: ['#7a5bc4', '#f2c14e', 'wizard'],
    morto: ['#6d7f6a', '#e8e6d0', 'skull'], fera: ['#a9683a', '#e8c08f', 'ears'], pirata: ['#b23a3a', '#2b2b33', 'tricorn'],
    ninja: ['#34384a', '#e0555a', 'band'], demonio: ['#c1392f', '#ffb14a', 'horns'], celestial: ['#f1e2b0', '#ffffff', 'halo'],
    slime: ['#5fc96f', '#c9f5b9', 'slime'], renegado: ['#a08a4f', '#5c4d2c', 'hood'],
    reino: ['#8c2f45', '#e3c15c', 'crown'], monstro: ['#7c4a7e', '#d9a5c9', 'monster'], bandido: ['#5b4a3a', '#c94f3d', 'mask'],
    mercenario: ['#59663f', '#d0a64a', 'beret'], cultista: ['#3d2a55', '#9fe04f', 'hood'],
  };
  const SKIN = { morto: '#e8e6d0', demonio: '#e2604f', fera: '#c98a55', slime: '#5fc96f', monstro: '#9a6299', futurista: '#d5e4e4' };
  const PLACES = { reino: ['#f0c98b', '#cf8d62', '#8fa65a', '#7d934c'], monstro: ['#8fb0a4', '#57796f', '#5e7a4a', '#50693f'], bandido: ['#f3d9a0', '#c79558', '#c9a561', '#b8934f'],
    mercenario: ['#c4d3d9', '#7f97a3', '#9a9a6a', '#87875b'], cultista: ['#5b4a7a', '#3a2f55', '#5a5570', '#4c4861'], camp: ['#f4c78e', '#b9775a', '#7f9a55', '#6f884a'] };

  function limb(c, x1, y1, x2, y2, w, col) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  function dot(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  function poly(c, col, ...p) { c.fillStyle = col; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); }

  // Figura com pes na origem, virada para a direita, cerca de 24 unidades de altura.
  function figure(c, look, role, anim, t, boss) {
    const [body, trim, hat] = LOOK[look], skin = SKIN[look] || '#eebf94', dark = '#23262e';
    const step = anim === 'walk' ? Math.sin(t * 12) : 0, bob = anim === 'walk' ? Math.abs(Math.cos(t * 12)) : Math.sin(t * 3) * 0.4;
    const hit = anim === 'attack' || anim === 'special' ? Math.sin(Math.min(1, t / 0.3) * Math.PI) : 0;
    c.save(); c.translate(anim === 'hurt' ? -1.5 : hit * 2, -bob);
    const blob = hat === 'slime' || hat === 'monster';
    if (blob) {
      const sq = 1 + Math.sin(t * (anim === 'walk' ? 12 : 4)) * 0.07;
      c.save(); c.scale(1 / sq, sq); c.fillStyle = body; c.beginPath(); c.moveTo(-9, 0); c.bezierCurveTo(-11, -20, 11, -20, 9, 0); c.closePath(); c.fill();
      c.globalAlpha *= 0.5; dot(c, -3.5, -10.5, 1.8, trim); c.restore();
      if (hat === 'monster') { poly(c, trim, -6, -12, -8, -20, -2, -14); poly(c, trim, 3, -14, 8, -20, 7, -11); poly(c, '#fff', 1, -3, 3, -6, 5, -3); poly(c, '#fff', 5, -3, 6.5, -6, 8, -3); }
      dot(c, 2, -8.5, 2.1, '#fff'); dot(c, 6.4, -8.5, 1.9, '#fff'); dot(c, 2.7, -8.4, 1, dark); dot(c, 7, -8.4, 1, dark);
    } else {
      limb(c, -2, -7, -2 + step * 3.5, 0, 3, dark); limb(c, 2, -7, 2 - step * 3.5, 0, 3, dark);
      c.fillStyle = body; c.beginPath(); c.roundRect(-4.8, -15, 9.6, 9.5, 3); c.fill();
      c.fillStyle = trim; c.fillRect(-4.8, -8.4, 9.6, 1.6);
      dot(c, 0.6, -19, 4.6, skin);
      if (hat !== 'visor') { dot(c, 2.2, -19, 0.75, dark); dot(c, 4.4, -19, 0.7, dark); }
      if (hat === 'helm') { c.fillStyle = trim; c.beginPath(); c.arc(0.4, -19.6, 5.1, Math.PI, 0); c.fill(); c.fillRect(-4.7, -20, 3, 4); poly(c, '#d9533b', -1, -24, -6, -28, 1.5, -26.5); }
      if (hat === 'visor') { c.fillStyle = body; c.beginPath(); c.arc(0.4, -19.8, 5, Math.PI, 0); c.fill(); c.fillStyle = '#123'; c.fillRect(-0.5, -20.6, 6, 2.8); c.fillStyle = '#6ff'; c.fillRect(1, -19.9, 4, 1.2); }
      if (hat === 'wizard') { poly(c, body, -6.5, -21.5, 7, -21.5, -1.5, -33); c.fillStyle = trim; c.fillRect(-4.4, -23.2, 9, 1.5); }
      if (hat === 'skull') { dot(c, 2.2, -19, 1.5, dark); dot(c, 4.7, -19, 1.2, dark); limb(c, 1, -15.7, 4, -15.7, 0.8, dark); }
      if (hat === 'ears') { poly(c, body, -4, -21, -4.6, -27, 0, -23); poly(c, body, 1.5, -23, 4.6, -27, 5, -21); dot(c, 5, -17.8, 1.7, trim); limb(c, -5, -8, -9, -11 + step, 2.2, body); }
      if (hat === 'tricorn') { poly(c, trim, -7.5, -22, 8.5, -22, 5, -26.5, 0, -25, -5, -27); dot(c, 1, -23.8, 1, '#fff'); }
      if (hat === 'band') { dot(c, 0.4, -19.2, 4.9, body); c.fillStyle = skin; c.fillRect(0, -20.4, 5, 2.6); dot(c, 2.2, -19, 0.7, dark); dot(c, 4.3, -19, 0.7, dark); limb(c, -4, -21, -9, -20 + step, 1.4, trim); }
      if (hat === 'horns') { poly(c, trim, -4, -21, -7, -28, -1, -23); poly(c, trim, 2, -23, 6.5, -28, 5, -21); }
      if (hat === 'halo') { c.strokeStyle = '#ffd34d'; c.lineWidth = 1.3; c.beginPath(); c.ellipse(0.4, -26, 4.6, 1.6, 0, 0, TAU); c.stroke(); c.fillStyle = trim; c.beginPath(); c.ellipse(-7, -13, 5, 2.4, 0.7, 0, TAU); c.fill(); }
      if (hat === 'crown') { poly(c, trim, -4.4, -21.5, -4.8, -27, -1.6, -24, 0.6, -28, 2.8, -24, 6, -27, 5.6, -21.5); }
      if (hat === 'mask') { c.fillStyle = trim; c.fillRect(-3.6, -18, 8.8, 3.6); c.fillStyle = body; c.beginPath(); c.arc(0.4, -20, 4.9, Math.PI, 0); c.fill(); }
      if (hat === 'beret') { c.fillStyle = body; c.beginPath(); c.ellipse(-0.8, -23, 6, 2.6, -0.15, 0, TAU); c.fill(); dot(c, 3, -23.2, 1, trim); }
      if (hat === 'hood') { c.fillStyle = body; c.beginPath(); c.moveTo(-5.5, -14); c.quadraticCurveTo(-6, -27, 1, -26); c.quadraticCurveTo(6, -25, 4, -21.5); c.lineTo(0, -21); c.lineTo(-1, -14.5); c.fill(); if (look === 'cultista') { dot(c, 2.4, -19, 1, trim); dot(c, 4.6, -19, 0.9, trim); } }
    }
    const steel = look === 'futurista' ? '#6ff' : look === 'demonio' ? '#ffb14a' : '#dfe5e8', wood = '#7b5434';
    c.save(); c.translate(5, -10.5);
    if (role === 'tank') { limb(c, 0, 0, 5 + hit * 5, -1, 2.4, body); c.fillStyle = look === 'futurista' ? '#6ff9' : trim; c.beginPath(); c.roundRect(3 + hit * 5, -6.5, 5, 13, 2.2); c.fill(); c.fillStyle = body; c.fillRect(4.6 + hit * 5, -4, 1.7, 8); }
    if (role === 'melee') { c.rotate(-0.9 + hit * 1.7); limb(c, 0, 0, 4, 0, 2.4, body); limb(c, 4, 0, 14, 0, 2.1, steel); limb(c, 4.8, -2.4, 4.8, 2.4, 1.6, wood); }
    if (role === 'ranged') {
      limb(c, 0, 0, 4, 0, 2.4, body);
      if (['futurista', 'pirata', 'mercenario'].includes(look)) { limb(c, 2 - hit * 2, -0.5, 12 - hit * 2, -0.5, 2.4, dark); if (hit > 0.7) dot(c, 14, -0.5, 2.2, look === 'futurista' ? '#6ff' : '#ffd34d'); }
      else { c.strokeStyle = wood; c.lineWidth = 1.6; c.beginPath(); c.arc(2, 0, 7, -1.2, 1.2); c.stroke(); limb(c, 4.5, -6.5, 4.5 - hit * 4, 0, 0.6, '#fff'); limb(c, 4.5 - hit * 4, 0, 4.5, 6.5, 0.6, '#fff'); }
    }
    if (role === 'special') { limb(c, 0, 0, 4, -1, 2.4, body); limb(c, 4, 8, 4, -10 - hit * 3, 1.6, wood); dot(c, 4, -12 - hit * 3, 2.8 + hit * 1.8, look === 'cultista' ? '#9fe04f' : '#ffd34d'); }
    c.restore();
    if (boss) { c.fillStyle = '#d9533b'; poly(c, '#d9533b', -5, -14, -13, -2 + step, -5, -4); }
    c.restore();
  }

  const icons = {};
  function portrait(key, look, role) {
    if (RLSprites[key]) return RLSprites[key].icon; // direto do arquivo: ler um canvas com imagem falha ao abrir do disco
    if (!icons[key]) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
      c.scale(3.6, 3.6); c.translate(LOOK[look][2] === 'slime' || LOOK[look][2] === 'monster' ? 15 : 14, 34.5); figure(c, look, role, 'idle', 0);
      icons[key] = cv.toDataURL();
    }
    return icons[key];
  }
  const icon = id => portrait(id, D.UNITS[id].faction, D.UNITS[id].role);
  const foeIcon = (kind, role) => portrait(kind + '_' + role, kind, role);
  const sheets = {};
  function sheet(sp) {
    if (!sheets[sp.src]) { const im = new Image(); im.src = sp.src; sheets[sp.src] = im; }
    const im = sheets[sp.src]; return im.complete && im.naturalWidth ? im : null;
  }

  const spriteOf = u => u.kind ? u.kind + '_' + (u.boss ? 'boss' : u.role) : u.id;
  // box: onde a luta fica dentro do quadro (fracoes); a tela inicial muda para caber entre a logo e o menu.
  function Renderer(canvas, box) {
    box = Object.assign({ left: 0, right: 1, top: 0.5, bottom: 0.96, hz: 0.42 }, box);
    const c = canvas.getContext('2d'), vis = new Map(), fx = [];
    const api = { frame, events, box, intro: 0, late: false, area: null }; // intro: 1 a 0 enquanto os exercitos entram; late: a faixa espera a camera lenta
    let W = 0, H = 0, dpr = 1, clock = 0, shake = 0, field = false;
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const sharp = () => Math.min(2, devicePixelRatio || 1, Math.max(1, Math.sqrt(4e6 / (canvas.clientWidth * canvas.clientHeight || 1)))); // cena de janela inteira nao passa de 4 milhoes de pontos
    function resize() { dpr = sharp(); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
    for (const k in window.RLScenes) sheet(RLScenes[k]); // carrega antes, para o fundo nao piscar
    resize(); // depois, cada quadro confere o tamanho antes de desenhar; um observador limparia o campo ja desenhado
    const X = x => W * (box.left + x / RL.FIELD_W * (box.right - box.left)), Y = y => H * (box.top + y / RL.FIELD_H * (box.bottom - box.top));
    // Quanto mais cheio o lado maior, menores ficam todos (ate 68%), para golpes e desvios continuarem visiveis. Vale para a luta inteira.
    const fit = units => Math.max(0.68, Math.min(1, Math.sqrt(14 / Math.max(1, ...[0, 1].map(k => units.reduce((n, u) => n + (u.side === k && !u.boss ? u.size * u.size : 0), 0))))));
    const tall = () => W < 600 && H > W * 0.95; // celular em pe: campo alto, tropas maiores
    // area: pedaco livre da cena (em pixels) quando ela ocupa a janela inteira, atras das telas do computador; war: e a luta, sem painel ao lado.
    const room = a => { if (a.war) { const feet = Math.max(a.floor - 14, a.top + 120), band = Math.min((feet - a.top) * 0.56, 430); return { s: Math.min(W / 400, (feet - a.top) / 165, 4.2), hz: (feet - band - 30) / H, top: (feet - band) / H, bottom: feet / H, right: 1 }; } const free = Math.max(90, a.floor - a.top), band = Math.min(free * 0.46, 270), feet = a.floor - 14; return { s: Math.min(free * 0.34, 118) / TALL, hz: (feet - band - 26) / H, top: (feet - band) / H, bottom: feet / H, right: a.right / W }; };
    const size = () => api.area ? room(api.area).s : Math.min(W * (1 - box.left) / 400, H / 210) * (W < 600 ? tall() ? 2 : 1.5 : 1.25);

    // Ceu e chao se encaixam no horizonte. Em telas largas o ceu achata um pouco, para nao cortar castelos e tendas.
    function photo(im, line) {
      const hz = Math.round(H * box.hz), iw = im.naturalWidth, ih = im.naturalHeight, sky = ih * line, land = ih - sky, s = Math.max(W / iw, (H - hz) / land), sw = W / s, sx = (iw - sw) / 2;
      const v = Math.max(s * 0.65, Math.min(s, hz / sky)), cut = Math.min(sky, hz / v);
      c.drawImage(im, sx, sky - cut, sw, cut, 0, 0, W, hz + 0.5); c.drawImage(im, sx, sky, sw, (H - hz) / s, 0, hz, W, H - hz);
    }
    function scenery(kind) {
      const sc = window.RLScenes && (RLScenes[kind] || RLScenes.camp), im = sc && sheet(sc);
      if (im) return photo(im, sc.hz);
      const p = PLACES[kind] || PLACES.camp, hz = H * box.hz;
      c.fillStyle = p[0]; c.fillRect(0, 0, W, H);
      dot(c, W * 0.78, H * 0.16, H * 0.07, '#fff6');
      c.fillStyle = p[1];
      if (kind === 'reino') { c.fillRect(W * 0.62, hz - H * 0.2, W * 0.26, H * 0.22); for (const k of [0.6, 0.72, 0.85]) { c.fillRect(W * k, hz - H * 0.3, W * 0.055, H * 0.32); poly(c, p[1], W * (k - 0.01), hz - H * 0.3, W * (k + 0.0275), hz - H * 0.4, W * (k + 0.065), hz - H * 0.3); } }
      else if (kind === 'monstro') for (let i = 0; i < 9; i++) { const x = W * (i / 8), h = H * (0.18 + (i * 7 % 5) * 0.035); poly(c, p[1], x - W * 0.07, hz + 2, x, hz - h, x + W * 0.07, hz + 2); }
      else if (kind === 'cultista') for (let i = 0; i < 6; i++) { const x = W * (0.08 + i * 0.17); c.fillStyle = p[1]; c.fillRect(x, hz - H * (0.16 + i % 3 * 0.05), W * 0.045, H * 0.3); dot(c, x + W * 0.022, hz - H * (0.19 + i % 3 * 0.05), 3, '#c6f27a'); }
      else if (kind === 'camp') for (const k of [0.16, 0.36, 0.84]) { poly(c, p[1], W * (k - 0.09), hz + 3, W * k, hz - H * 0.17, W * (k + 0.09), hz + 3); poly(c, '#0003', W * (k - 0.02), hz + 3, W * k, hz - H * 0.11, W * (k + 0.02), hz + 3); }
      else { c.beginPath(); c.moveTo(0, hz); for (let i = 0; i <= 8; i++) c.lineTo(W * i / 8, hz - H * (0.06 + (i * 5 % 4) * 0.045)); c.lineTo(W, hz + 2); c.lineTo(0, hz + 2); c.fill(); }
      c.fillStyle = p[2]; c.fillRect(0, hz, W, H - hz);
      c.fillStyle = p[3]; for (let i = 0; i < 26; i++) { const x = (i * 97 % 100) / 100 * W, y = hz + 8 + (i * 53 % 100) / 100 * (H - hz - 10); c.fillRect(x, y, 9 + i % 4 * 5, 2); }
    }

    // Espalha so o desenho: quem esta colado se afasta na tela, e as contas da luta continuam iguais.
    function spread(vs, s, gain) {
      const ex = W * (box.right - box.left) / RL.FIELD_W, ey = Y(1) - Y(0), edge = 12 * s / ex;
      for (let i = 0; i < vs.length; i++) for (let j = i + 1; j < vs.length; j++) {
        const a = vs[i], b = vs[j], ka = a.u.size, kb = b.u.size, r = (ka + kb) / 2 * s, duel = a.u.side !== b.u.side, rx = (duel ? 38 : 25) * r, ry = (duel ? 11 : 16) * r; // entre inimigos, espaco para a arma
        let dx = (b.u.x + b.ox - a.u.x - a.ox) * ex / rx, dy = (b.u.y + b.oy - a.u.y - a.oy) * ey / ry, d = Math.hypot(dx, dy);
        if (d >= 1) continue;
        if (d < 0.01) { dx = i % 2 ? 0.6 : -0.6; dy = 0.8; d = 1e-3; } else { dx /= d; dy /= d; }
        const f = (1 - d) * gain, fa = f * kb / (ka + kb), fb = f - fa;
        a.ox -= dx * fa * rx / ex; a.oy -= dy * fa * ry / ey; b.ox += dx * fb * rx / ex; b.oy += dy * fb * ry / ey;
      }
      for (const v of vs) {
        v.ox = Math.max(edge, Math.min(RL.FIELD_W - edge, v.u.x + v.ox * (1 - gain * 0.04))) - v.u.x;
        v.oy = Math.max(0, Math.min(RL.FIELD_H, v.u.y + v.oy * (1 - gain * 0.04))) - v.u.y;
      }
    }
    // Para que lado o desenho olha: 1 = direita. Comeca virado para o inimigo e acompanha o alvo, que tambem e para onde a tropa anda.
    const ahead = u => u.side ? -1 : 1;
    function faceTo(v, x, now) {
      const d = x - v.x;
      if (Math.abs(d) > 5 && Math.sign(d) !== v.dir && (now || !v.turn)) { v.dir = Math.sign(d); v.turn = 0.25; } // a folga evita ficar virando sem parar
    }
    let aim = null, shot = null;
    // O que acontece quando o golpe chega: leva o dano, bloqueia ou desvia, conforme o tipo (corte, flecha ou explosao).
    function react(v, out, by) {
      const type = by && by.u.role === 'special' ? 'explosao' : by && by.u.role === 'ranged' ? 'flecha' : 'corte', all = drawn(v.u), cur = all[v.anim];
      const name = [out + '_' + type, out, out === 'desvio' ? '' : type].find(n => all[n]), free = v.anim === 'idle' || v.anim === 'walk';
      if (v.u.hp <= 0) return;
      if (out === 'desvio' && trickOf(v.u)) return vanish(v);
      if (name) { if (free || (cur && v.anim !== 'attack' && v.at > span(cur) * 0.6)) { v.anim = name; v.at = 0; v.rate = 1; } }
      else if (free && out === 'dano') { v.anim = 'hurt'; v.at = 0; }
    }
    // Ninja: some na fumaca, deixa um tronco levar o golpe e reaparece um pouco atras.
    const trickOf = u => { const q = RLSprites[spriteOf(u)] && RLSprites[spriteOf(u)].trick; return q && sheet(q) ? q : null; };
    const puff = (v, x, y, f, d, size, o) => fx.push(Object.assign({ k: 'burst', kind: trickOf(v.u), f, x, y, up: 13 * v.u.size, dir: v.dir, size: size * v.u.size, t: 0, d }, o));
    function vanish(v) {
      if (v.trick || v.anim === 'attack' && v.at < 0.25) return;
      const back = -17 * v.dir, x = v.x + v.lx, y = v.y + v.ly;
      puff(v, x, y, [0, 1, 2, 3, 8, 9, 10, 11], 0.5, 40); // a primeira da lista fica por cima do tronco
      puff(v, x, y, [4, 4, 4, 5, 5, 6, 7, 7], 0.62, 25, { up: 10 * v.u.size });
      v.trick = { t: 0, back, x: x + back, y }; v.anim = 'idle'; v.at = 0;
    }
    // Corrida ninja: o desenho fica para tras e, de tempos em tempos, some e aparece ja na frente.
    function dash(v, mx, my, dt) {
      if (v.trick) { const q = v.trick; q.t += dt; if (q.t >= 0.32 && !q.seen) { q.seen = true; v.lx = q.back; v.ly = 0; puff(v, v.x + v.lx, v.y, [1, 2, 8, 9, 11], 0.32, 32); } if (q.t >= 0.7) v.trick = null; }
      if (v.anim === 'walk' && trickOf(v.u) && !v.trick) {
        v.lx -= mx * 0.6; v.ly -= my * 0.6;
        v.hop = v.hop || 8 + Math.random() * 9; // cada um some na sua hora
        if (Math.hypot(v.lx, v.ly) > v.hop) { v.hop = 0; puff(v, v.x + v.lx, v.y + v.ly, [1, 2, 8, 9, 11], 0.34, 32); v.lx = v.ly = 0; v.gone = 0.1; puff(v, v.x, v.y, [0, 1, 8, 10], 0.3, 26); }
      } else { const k = Math.max(0, 1 - dt * 9); v.lx *= k; v.ly *= k; }
      v.gone = Math.max(0, (v.gone || 0) - dt);
    }
    const hidden = v => v.u.hp > 0 && (v.gone > 0 || v.trick && !v.trick.seen);
    // Fim do voo: estoura no alvo, ricocheteia no escudo ou passa reto e fica no chao.
    function arrive(f) {
      const x = f.to ? f.to.x : f.tx, y = f.to ? f.to.y : f.ty, dir = f.dir, q = f.kind;
      for (const g of f.then) g();
      if (!q) return;
      const put = o => fx.push(Object.assign({ k: 'burst', kind: q, x, y, dir, t: 0 }, o));
      if (f.out === 'erro') put({ f: [10, 11, 11, 11], x: x + dir * 26, y: y + 4, up: q.size * 0.45, size: q.size * 1.35, d: 0.9 });
      else if (f.out === 'bloqueio') put({ f: [8, 9], up: 12 * f.kb, ahead: -7 * f.kb, size: Math.max(26, q.size * 1.3), d: 0.24 });
      else put({ f: [4, 5, 6, 7], up: (f.out === 'area' ? 10 : 12) * f.kb, ahead: f.block ? -9 * f.kb : 0, size: q.area, d: f.out === 'area' ? 0.4 : 0.26 });
    }
    function land(e, v, by, drawnShot, early) {
      const say = (s, o) => fx.push(Object.assign({ k: 'num', x: v ? v.x : e.x, y: v ? v.y : e.y, s, t: 0, d: 0.6, up: v ? v.u.size : 1 }, o));
      if (e.t === 'boom') { if (!drawnShot) fx.push({ k: 'boom', x: e.x, y: e.y, r: e.r, t: 0, d: 0.3 }); }
      else if (e.t === 'miss') { if (v && !early) react(v, 'desvio', by); if (fx.length < 12) say('desviou', { miss: true }); }
      else {
        if (v) { if (!e.blk) v.flash = 0.12; if (!early) react(v, e.blk ? 'bloqueio' : 'dano', by); }
        if (e.blk) { if (fx.length < 12) say('bloqueou', { miss: true }); }
        else if (fx.reduce((n, f) => n + (f.k === 'num'), 0) < (e.crit ? 9 : 6) && (e.crit || Math.random() < 0.45)) say(fmt(e.v), { x: (v ? v.x : e.x) + Math.random() * 26 - 13, d: 0.7, crit: e.crit, side: e.side });
      }
    }
    const WIN = { src: 'assets/ui/vitoria.webp' };
    function cell(q, i, x, y, w, dir, turn, alpha) {
      const im = sheet(q); if (!im) return;
      c.save(); c.globalAlpha = Math.max(0, alpha); c.translate(x, y); c.scale(dir, 1); c.rotate(turn); c.imageSmoothingQuality = 'high'; c.drawImage(im, i % 4 * 128, Math.floor(i / 4) * 128, 128, 128, -w / 2, -w / 2, w, w); c.restore();
    }
    const drawn = u => RLSprites[spriteOf(u)] ? RLSprites[spriteOf(u)].anims : {};
    const span = (A, n) => A.d.slice(0, n).reduce((x, y) => x + y, 0); // duracao, inteira ou ate o quadro n
    function events(list) {
      shot = null;
      for (let e of list) {
        const v = vis.get(e.uid);
        if (e.t === 'atk') aim = vis.get(e.to);
        if (v) e = Object.assign({}, e, { x: v.x, y: v.y }, e.t === 'atk' && aim ? { tx: aim.x, ty: aim.y } : 0);
        else if (e.t === 'boom' && aim) e = Object.assign({}, e, { x: aim.x, y: aim.y });
        if (e.t === 'atk') {
          if (v && aim) faceTo(v, aim.x, true);
          if (v) { // quem tem golpe desenhado ja comecou antes; aqui so acerta o relogio no quadro do impacto
            const A = drawn(v.u).attack; v.gap = Math.min(2, clock - (v.last || -9)); v.last = clock;
            if (A) { v.anim = 'attack'; v.at = span(A, A.hit); v.rate = Math.max(1, span(A) / (v.gap * 0.95)); }
            else { v.anim = e.role === 'special' ? 'special' : 'attack'; v.at = 0; }
          }
          shot = null; // golpe a distancia: tudo que ele causa espera o projetil chegar
          if (e.role === 'ranged' || e.role === 'special') {
            const kind = v && window.RLShots && RLShots[spriteOf(v.u)], far = Math.hypot(e.tx - e.x, e.ty - e.y);
            shot = { k: 'shot', x: e.x, y: e.y, tx: e.tx, ty: e.ty, to: aim, from: e.uid, t: 0, d: 0.16 + Math.min(0.26, far / 1000 + (kind ? kind.arc / 250 : 0)), big: e.role === 'special', dir: v ? v.dir : e.side ? -1 : 1, side: e.side, kind, out: 'erro', then: [], ka: v ? v.u.size : 1, kb: aim ? aim.u.size : 1 }; fx.push(shot);
            if (kind && !kind.quiet) fx.push({ k: 'burst', kind, f: [0], x: e.x, y: e.y, up: kind.on * shot.ka, ahead: 9 * shot.ka, dir: shot.dir, size: kind.size, t: 0, d: 0.1 });
          }
        }
        if (e.t === 'hit' || e.t === 'miss' || e.t === 'boom') {
          const now = e, by = vis.get(e.from), mine = shot && (e.t === 'boom' || shot.from === e.from) ? shot : null;
          if (mine) {
            const early = v && v === mine.to && (e.t === 'miss' || e.blk); if (early) { mine.block = !!e.blk; mine.early = () => react(v, e.blk ? 'bloqueio' : 'desvio', by); } // desvia ou ergue o escudo antes de o tiro chegar
            mine.then.push(() => land(now, v, by, !!mine.kind, early)); if (e.t === 'boom') mine.out = 'area'; else if (mine.out === 'erro') mine.out = e.t === 'miss' ? 'erro' : e.blk && v === mine.to ? 'bloqueio' : 'acerto';
          }
          else land(now, v, by);
        }
        if (e.t === 'heal') { const h = vis.get(e.from); if (h) { const A = drawn(h.u).attack; h.anim = A ? 'attack' : 'special'; h.at = A ? span(A, A.hit) : 0; h.rate = 1; h.last = clock; } if (v) v.glow = 0.5; if (fx.length < 14) fx.push({ k: 'num', x: e.x, y: e.y, s: '+' + fmt(e.v), t: 0, d: 0.7, heal: true, up: v ? v.u.size : 1 }); }
        if (e.t === 'leap' && v) { if (trickOf(v.u)) { puff(v, v.x + v.lx, v.y + v.ly, [0, 1, 2, 3, 8, 9, 10, 11], 0.45, 38); v.gone = 0.16; puff(v, e.tx, e.ty, [1, 2, 8, 9, 11], 0.4, 34); v.jump = null; v.x = e.tx; v.y = e.ty; v.lx = v.ly = 0; } else v.jump = { t: 0, x: v.x, y: v.y }; }
        if (e.t === 'turn') { if (v) { v.anim = 'idle'; v.at = 0; v.glow = 0.5; v.jump = { t: 0, x: v.x, y: v.y }; } fx.push({ k: 'num', x: e.x, y: e.y, s: 'mudou de lado!', t: 0, d: 1.2, heal: true, up: v ? v.u.size : 1 }); }
        if (e.t === 'revive') fx.push({ k: 'num', x: e.x, y: e.y, s: 'reviveu!', t: 0, d: 1, heal: true });
        if (e.t === 'die' && v && v.u.boss && !calm.matches) shake = 0.4;
      }
    }
    // Movimento por codigo das imagens paradas: respira, anda, avanca no golpe, recua no dano e tomba.
    function pose(v, k, fall) {
      const t = v.at, hit = v.anim === 'attack' || v.anim === 'special' ? Math.sin(Math.min(1, t / 0.3) * Math.PI) : 0;
      if (v.anim === 'die') { c.rotate(-fall * 1.5); return; }
      if (v.anim === 'walk') { c.translate(0, -Math.abs(Math.sin(t * 11)) * 1.6 * k); c.rotate(Math.sin(t * 11) * 0.06); return; }
      if (v.anim === 'hurt') { c.translate(-1.5 * k, 0); c.rotate(-0.08); return; }
      if (hit) { c.translate(hit * 4 * k, 0); c.rotate(hit * 0.2); return; }
      if (!calm.matches) { const b = Math.sin((clock + (parseInt(String(v.u.uid).replace(/\D/g, ''), 10) || 0) * 0.7) * 3) * 0.015; c.scale(1 - b, 1 + b); }
    }
    function drawUnit(v, s) {
      if (hidden(v)) return;
      const vx = v.x + v.lx, vy = v.y + v.ly;
      const u = v.u, look = u.kind || D.UNITS[u.id].faction, k = s * u.size, key = spriteOf(u);
      const dead = v.anim === 'die', p = dead ? Math.min(1, v.at / 0.5) : 0;
      c.save(); c.translate(X(vx), Y(vy)); c.globalAlpha = dead ? 1 - Math.max(0, v.at - 0.5) / 0.5 : 1;
      c.fillStyle = '#0003'; c.beginPath(); c.ellipse(0, 0, 8 * k, 2.6 * k, 0, 0, TAU); c.fill();
      if (field && !dead) { // marca de cada lado no chao: verde e seu, vermelho e do inimigo
        c.beginPath(); c.ellipse(0, 0, 9 * k, 3.1 * k, 0, 0, TAU); c.fillStyle = u.side ? '#e2402a66' : '#3fe06a55'; c.fill(); c.strokeStyle = u.side ? '#ff5a40' : '#a6ff8f'; c.lineWidth = Math.max(1, 1.1 * s); c.stroke();
      }
      if (u.clone) { // clone: corpo solido, com um circulo magico no chao
        for (const [w, col] of [[3.4, '#022025'], [1.7, '#5ff0ff']]) { c.strokeStyle = col; c.lineWidth = w * s; c.beginPath(); c.ellipse(0, 0, 10.5 * k, 3.6 * k, 0, 0, TAU); c.stroke(); }
      }
      if (v.glow > 0 && !dead) { c.strokeStyle = '#a8f08f'; c.globalAlpha = Math.min(1, v.glow * 3); c.lineWidth = 2 * s; c.beginPath(); c.ellipse(0, 0, (16 - v.glow * 10) * k, (5.5 - v.glow * 3.4) * k, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; }
      if (v.air) c.translate(0, -v.air * s);
      if (v.dir < 0) c.scale(-1, 1);
      const sp = RLSprites[key], act = sp && v.anim !== 'idle' && sp.anims[v.anim], im = sp && (act && act.src && sheet(act) || sheet(sp));
      if (im) {
        const own = act && (!act.src || sheet(act)) ? act : null, A = own || sp.anims.idle, px = TALL * k * 250 / 256 / sp.tall, w = sp.fw * px, h = sp.fh * px, cols = im.naturalWidth / sp.fw;
        let i = 0; for (let t = (v.anim === 'walk' ? v.at % span(A) : v.at) - A.d[0]; own && t > 0 && i < A.f.length - 1; t -= A.d[i]) i++;
        if (!own) pose(v, k, p); else if (A.push) c.translate(-A.push * k * Math.sin(Math.min(1, v.at / span(A)) * Math.PI), 0);
        if (v.flash > 0 && !dead) c.filter = 'brightness(1.25)';
        c.imageSmoothingQuality = 'high';
        c.drawImage(im, A.f[i] % cols * sp.fw, Math.floor(A.f[i] / cols) * sp.fh, sp.fw, sp.fh, -w / 2, -h, w, h);
      } else {
        c.scale(k, k); if (dead) c.rotate(-p * 1.5);
        if (v.flash > 0 && !dead) c.filter = 'brightness(1.9)';
        figure(c, look, u.role, v.anim, v.at + (v.anim === 'idle' ? u.uid : 0), u.boss);
      }
      c.restore();
      if (dead) return;
      const g = api.area ? Math.max(1, s * 0.6) : 1, top = Y(vy) - (im ? TALL + 1 : LOOK[look][2] === 'slime' || LOOK[look][2] === 'monster' ? 23 : 30) * k, bw = (u.boss ? 34 : 15) * s, x = X(vx) - bw / 2;
      if (u.hp < u.max || u.boss || u.shield) {
        c.fillStyle = '#16211fcc'; c.fillRect(x - 1, top - 1, bw + 2, 3 * g + 2); c.fillStyle = u.side ? '#e2604a' : '#7fd069'; c.fillRect(x, top, bw * u.hp / u.max, 3 * g);
        if (u.shield) { c.fillStyle = '#bfe6ff'; c.fillRect(x, top, bw * Math.min(1, u.shield / u.max), 1.5 * g); }
      }
      if (u.star) for (let i = 0; i < u.star; i++) { // nivel da tropa: quantidade exata de estrelas, na cor do nivel
        const x = X(vx) + (i - (u.star - 1) / 2) * 6.4 * g, y = top - 5 * g; c.beginPath();
        for (let q = 0; q < 10; q++) { const a = q * Math.PI / 5 - Math.PI / 2, r = (q % 2 ? 1.7 : 3.7) * g; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
        c.closePath(); c.lineJoin = 'round'; c.lineWidth = 2; c.strokeStyle = '#0a1516'; c.stroke(); c.fillStyle = D.STAR_COLORS[u.star - 1]; c.fill();
      }
    }
    // No acampamento, ja carrega os desenhos do proximo inimigo, para ele nao entrar na luta como bonequinho. Nada aparece na tela.
    let ready = '';
    function prepare(opts) {
      const key = (opts || []).map(o => o.kind + (o.boss ? '!' : '')).join(); if (key === ready) return; ready = key;
      for (const o of opts || []) for (const r of ['tank', 'melee', 'ranged', 'special'].concat(o.boss ? 'boss' : [])) { const sp = RLSprites[o.kind + '_' + r]; if (sp) { sheet(sp); for (const A of Object.values(sp.anims)) if (A.src) sheet(A); } }
    }
    function frame(run, dt, frozen) {
      if (canvas.clientWidth !== W || canvas.clientHeight !== H || dpr !== sharp()) resize();
      if (!W || !H) { fx.length = 0; return; } // campo escondido em tela baixa: sem tamanho, as posicoes virariam lixo
      if (frozen) dt = 0;
      Object.assign(box, { right: 1 }, api.area ? room(api.area) : tall() ? { hz: 0.36, top: 0.46, bottom: 0.93 } : { hz: 0.42, top: 0.5, bottom: 0.96 });
      clock += dt; shake = Math.max(0, shake - dt);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const b = run.battle;
      if (b) sheet(WIN); else prepare(run.options);
      field = !!b; scenery(b ? b.opt.kind : 'camp');
      if (shake) c.translate(Math.sin(clock * 70) * shake * 9, 0);
      const list = b ? b.units : run.army.map((u, i) => ({ uid: 'c' + i + u.id, id: u.id, star: u.star, role: D.UNITS[u.id].role, side: 0, hp: 1, max: 1, size: 1 + (u.star - 1) * 0.13 }));
      const s = size() * (b ? b.fit || (b.fit = fit(b.units)) : api.area ? fit(list) : 1);
      if (!b) { if (RL.placed(run.army)) { const at = RL.layout(run.army); list.forEach((u, i) => { const col = Math.min(RL.COLS, Math.floor(at[i] / RL.LANES)); u.x = 300 - col * 50; u.y = (at[i] % RL.LANES + 0.5) / RL.LANES * 92 + (col % 2 ? 8 : 0); }); } else RL.lineup(list, 300, 58, 250); } // no acampamento, a mesma formacao da luta
      const live = new Set(), vs = []; let fresh = false;
      for (const u of list) {
        let v = vis.get(u.uid);
        if (!v) { if (u.hp <= 0) continue; v = { x: u.x, y: u.y, dir: ahead(u), ox: 0, oy: 0, lx: 0, ly: 0, anim: 'idle', at: 0, flash: 0, fresh: true }; vis.set(u.uid, v); fresh = true; for (const A of Object.values(drawn(u))) if (A.src) sheet(A); const q = window.RLShots && RLShots[spriteOf(u)]; if (q) sheet(q); trickOf(u); }
        live.add(u.uid); v.u = u; if (u.hp > 0) vs.push(v);
      }
      if (fresh) for (let i = 0; i < 60; i++) spread(vs, s, 0.5); else if (dt) spread(vs, s, Math.min(0.5, dt * 5));
      for (const u of list) {
        const v = vis.get(u.uid); if (!v) continue;
        if (v.fresh) { v.fresh = false; v.x = u.x + v.ox; v.y = u.y + v.oy; }
        const A = drawn(u)[v.anim];
        v.at += dt * (A && v.anim !== 'idle' ? v.rate || 1 : 1); v.flash -= dt;
        if (b && !b.end && u.hp > 0 && v.anim !== 'attack' && drawn(u).attack && clock - (v.last || -9) < 2.5) { // prepara o golpe para acertar junto com o dano
          const G = drawn(u).attack, r = Math.max(1, span(G) / ((v.gap || 2) * 0.95)), left = u.cool / Math.max(0.3, 1 + ((u.side ? b.em : b.m).aspd || 0));
          if (left > 0 && left <= span(G, G.hit) / r) { v.anim = 'attack'; v.at = span(G, G.hit) - left * r; v.rate = r; }
        }
        const k = Math.min(1, dt * 12), dx = u.x + v.ox - v.x, dy = u.y + v.oy - v.y; if (v.jump) { const q = v.jump; q.t += dt; const p = Math.min(1, q.t / 0.38); v.x = q.x + (u.x + v.ox - q.x) * p; v.y = q.y + (u.y + v.oy - q.y) * p; v.air = Math.sin(p * Math.PI) * 34; if (p >= 1) { v.jump = null; v.air = 0; } } else { v.x += dx * k; v.y += dy * k; dash(v, dx * k, dy * k, dt); } v.glow = Math.max(0, (v.glow || 0) - dt);
        if (u.hp <= 0) { if (v.anim !== 'die') { v.anim = 'die'; v.at = 0; } continue; }
        if (v.anim === 'die') { v.anim = 'idle'; v.at = 0; }
        v.turn = Math.max(0, (v.turn || 0) - dt);
        const foe = b && !(api.intro > 0.05) && u.tgt && vis.get(u.tgt);
        if (!b) v.dir = ahead(u); else if (foe && foe.u.hp > 0 && v.anim !== 'attack') faceTo(v, foe.x);
        const M = v.anim !== 'idle' && v.anim !== 'walk' && drawn(u)[v.anim], busy = M ? v.at < span(M) : (v.anim === 'attack' || v.anim === 'special') && v.at < 0.32 || v.anim === 'hurt' && v.at < 0.14;
        if (!busy) { const a = Math.hypot(dx, dy) > 0.8 || api.intro > 0.05 ? 'walk' : 'idle'; if (a !== v.anim) { v.anim = a; v.at = 0; } }
      }
      for (const id of vis.keys()) if (!live.has(id)) vis.delete(id);
      const off = b ? api.intro * 190 : 0; // entrada: cada lado vem de fora da tela
      [...vis.values()].filter(v => v.anim !== 'die' || v.at < 1).sort((a, z) => a.y - z.y).forEach(v => { const x = v.x; v.x += v.u.side ? off : -off; drawUnit(v, s); v.x = x; });
      for (let i = fx.length - 1; i >= 0; i--) {
        const f = fx[i]; f.t += dt; const p = f.t / f.d;
        if (f.early && b && f.d - f.t < 0.13) { f.early(); f.early = null; }
        if (p >= 1 || !b) { fx.splice(i, 1); if (f.k === 'shot' && b) arrive(f); continue; }
        if (f.k === 'burst') { cell(f.kind, f.f[Math.min(f.f.length - 1, Math.floor(p * f.f.length))], X(f.x) + (f.ahead || 0) * f.dir * s, Y(f.y) - f.up * s, f.size * s, f.dir, 0, p > 0.75 ? (1 - p) * 4 : 1); continue; }
        if (f.k === 'shot' && f.kind && sheet(f.kind)) {
          const q = f.kind, miss = f.out === 'erro', dir = f.dir, tx = (f.to ? f.to.x : f.tx) + (miss ? dir * 26 : 0), ty = f.to ? f.to.y : f.ty, x0 = X(f.x) + 9 * f.ka * dir * s, x1 = X(tx), y0 = Y(f.y) - q.on * f.ka * s, y1 = Y(ty) - (miss ? 4 : 12 * f.kb) * s;
          const slope = Math.atan2(y1 - y0 - Math.cos(p * Math.PI) * Math.PI * q.arc * s, Math.abs(x1 - x0) || 1);
          cell(q, q.fly ? q.fly[Math.floor(f.t * 18) % q.fly.length] : 1 + Math.floor(f.t * 18) % 3, x0 + (x1 - x0) * p, y0 + (y1 - y0) * p - Math.sin(p * Math.PI) * q.arc * s, q.size * s, dir, q.spin ? p * q.spin * TAU : slope, 1);
        } else if (f.k === 'shot') { const x = f.x + (f.tx - f.x) * p, y = f.y + (f.ty - f.y) * p; dot(c, X(x), Y(y) - 11 * s - Math.sin(p * Math.PI) * (f.big ? 22 : 6), (f.big ? 4 : 2) * s, f.big ? '#ffb14a' : f.side ? '#ffd9d0' : '#fff'); }
        if (f.k === 'boom') { c.globalAlpha = 1 - p; c.strokeStyle = '#ffcf5a'; c.lineWidth = 3; c.beginPath(); c.ellipse(X(f.x), Y(f.y) - 5 * s, (X(f.r) - X(0)) * p, (X(f.r) - X(0)) * p * 0.5, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; }
        if (f.k === 'num') {
          c.globalAlpha = Math.min(1, (1 - p) * 2); c.font = `700 ${Math.round((f.crit ? 17 : 12) * Math.max(0.85, s * 0.8))}px "Bahnschrift","Roboto Condensed","Avenir Next Condensed","Arial Narrow",sans-serif`; c.textAlign = 'center';
          c.lineWidth = 3; c.strokeStyle = '#16211f'; c.fillStyle = f.heal ? '#a8f08f' : f.miss ? '#d5ddd8' : f.crit ? '#ffd34d' : f.side ? '#fff' : '#ff9d8a';
          const x = X(f.x), y = Y(f.y) - 27 * s * (f.up || 1) - p * 20; c.strokeText(f.s, x, y); c.fillText(f.s, x, y); c.globalAlpha = 1;
        }
      }
      if (b && b.end && !(api.late && b.end > 1.05)) {
        const flag = b.won && sheet(WIN);
        if (flag) { // o banner cai, passa um pouco do tamanho e assenta
          const t = calm.matches ? 1 : Math.min(1, ((api.late ? 1.05 : 1.4) - b.end) / 0.38), q = t - 1, k = 1 + 2.7 * q * q * q + 1.7 * q * q, w = Math.min(W * 0.86, 520, H * 0.62 * flag.naturalWidth / flag.naturalHeight), h = w * flag.naturalHeight / flag.naturalWidth;
          c.save(); c.globalAlpha = Math.min(1, t * 3); c.translate(W / 2, (api.area && api.area.war ? Math.max(H * 0.36, api.area.top - 26 + h / 2) : H * 0.36) - (1 - t) * H * 0.3); c.scale(k, k); c.imageSmoothingQuality = 'high'; c.drawImage(flag, -w / 2, -h / 2, w, h); c.restore(); return;
        }
        c.font = `700 ${Math.round(Math.min(44, W * 0.09))}px "Bahnschrift","Roboto Condensed","Avenir Next Condensed","Arial Narrow",sans-serif`; c.textAlign = 'center'; c.lineWidth = 7; c.strokeStyle = '#16211f'; c.fillStyle = b.won ? '#ffd34d' : '#ff8a73';
        const m = b.won ? 'Vitória!' : 'A legião caiu'; c.strokeText(m, W / 2, H * 0.32); c.fillText(m, W / 2, H * 0.32);
      }
    }
    return api;
  }
  function fmt(n) { n = Math.round(n); return n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' mi' : n >= 1e4 ? (n / 1e3).toFixed(1).replace('.', ',') + ' mil' : String(n); }
  window.RLRender = { Renderer, icon, foeIcon, fmt };
})();
