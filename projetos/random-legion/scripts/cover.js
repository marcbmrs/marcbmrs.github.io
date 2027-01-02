// Herois vivos da tela inicial. Cada camada e uma malha que se deforma por "ossos" com peso suave:
// respira, vira a cabeca, mexe cauda, barba e capa, pisca, e de vez em quando alguem faz um gesto.
// Sem WebGL, aberto direto do disco ou com movimento reduzido, fica o desenho parado (t_capa_*.webp), que e identico.
(() => {
  const title = document.querySelector('#title'), host = title && title.querySelector('.backdrop i'); if (!host) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), wide = matchMedia('(min-aspect-ratio: 1/1)'), touch = matchMedia('(pointer: coarse)');
  const TAU = Math.PI * 2, NX = 24, NY = 32, clamp = (x, a, b) => x < a ? a : x > b ? b : x, soft = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  // Onde cada camada fica na cena, em fracao do desenho de fundo: x do centro, y dos pes, altura.
  const SCENE = {
    v: { w: 948, h: 2060, px: .5, py: .42, plate: 'assets/ui/t_fundo_v.webp', f1: [0.245, 0.6, 0.345], f2: [0.755, 0.6, 0.345], kn: [0.222, 0.632, 0.236], ma: [0.768, 0.634, 0.262], wo: [0.49, 0.665, 0.295] },
    h: { w: 1672, h: 941, px: 0, py: .5, plate: 'assets/ui/t_fundo_h.webp', f1: [0.165, 0.735, 0.68], f2: [0.405, 0.735, 0.68], kn: [0.152, 0.768, 0.455], ma: [0.43, 0.775, 0.5], wo: [0.295, 0.815, 0.55] },
    pole: { f1: [.61, .955], f2: [.395, .05] } // x da haste no alto e no pe
  };
  // Ossos. p: eixo; c e r: centro e raio da area (fracao da camada); cap: area em volta de uma linha; k: miolo rigido.
  // rot em graus, x e y em % da altura, T em segundos, f: fase, lag: a ponta atrasa (cauda, barba, pano).
  const RIG = {
    kn: { ratio: 646 / 900, lid: [.3514, .2267, .2353, .0933], bones: [
      { n: 'chest', p: [.56, .62], c: [.58, .5], r: [.4, .24], y: -1.28, T: 4.1, f: 0 },
      { n: 'head', p: [.5, .37], c: [.52, .19], r: [.46, .27], k: .7, rot: 2.16, x: 0.8, T: 6.7, f: .2, up: 'chest' },
      { n: 'arm', p: [.55, .5], c: [.27, .53], r: [.38, .33], k: .7, rot: 1.19, y: -0.85, T: 4.1, f: .15 }] },
    wo: { ratio: 839 / 900, lid: [.5221, .2, .0965, .0811], bones: [
      { n: 'chest', p: [.53, .6], c: [.53, .44], r: [.36, .24], y: -1.6, T: 3.4, f: .35 },
      { n: 'head', p: [.5, .36], c: [.52, .2], r: [.36, .27], k: .68, rot: 2.52, x: 0.8, T: 5.9, f: .6, up: 'chest' },
      { n: 'earL', p: [.43, .17], c: [.395, .07], r: [.09, .13], rot: 3.52, T: 7.3, f: .1, up: 'head' },
      { n: 'earR', p: [.6, .15], c: [.545, .07], r: [.07, .1], rot: 3.2, T: 8.3, f: .5, up: 'head' },
      { n: 'arm', p: [.5, .62], cap: [.22, .74, .92, .5], r: [.2, .2], k: .55, rot: 1.53, y: -0.85, T: 3.4, f: .5 },
      { n: 'tail', p: [.28, .69], c: [.09, .74], r: [.2, .2], rot: 10.2, T: 2.9, f: .8, lag: .16, len: .3, free: 1 }] },
    ma: { ratio: 738 / 900, lid: [.4932, .2089, .0772, .0511], gem: [.845, .205], bones: [
      { n: 'chest', p: [.5, .6], c: [.45, .43], r: [.44, .22], y: -1.12, T: 4.9, f: .7 },
      { n: 'head', p: [.47, .34], c: [.47, .17], r: [.34, .24], k: .68, rot: 2.16, T: 7.9, f: .4, up: 'chest' },
      { n: 'hat', p: [.33, .09], c: [.22, .13], r: [.13, .14], rot: 8.5, T: 3.7, f: .25, lag: .12, len: .16, up: 'head' },
      { n: 'beard', p: [.58, .27], c: [.59, .39], r: [.13, .15], rot: 6.8, T: 3.1, f: .55, lag: .2, len: .24, up: 'head' },
      { n: 'arm', p: [.335, .94], cap: [.335, .94, .87, .17], r: [.15, .15], k: .5, rot: 1.36, T: 4.9, f: .9, free: 1 },
      { n: 'hem', hem: .68, x: 1.62, T: 3.9, f: .1, free: 1 }] },
    f1: { ratio: 1, flag: 1, T: 2.6 }, f2: { ratio: 1, flag: 1, T: 3.1 }
  };
  const FILE = { f1: 't_f1', f2: 't_f2', kn: 't_kn', ma: 't_ma', wo: 't_wo' }, LID = { kn: 't_kn_o', ma: 't_ma_o', wo: 't_wo_o' }; // desenho e olhos fechados
  const ORDER = ['f1', 'f2', 'kn', 'ma', 'wo'], HERO = ['kn', 'wo', 'ma'];

  const VS = 'attribute vec2 p,uv;varying vec2 v;void main(){v=uv;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}';
  const FS = `precision mediump float;varying vec2 v;uniform sampler2D t;uniform sampler2D o;uniform vec4 e,g;uniform float b;
void main(){vec4 c=texture2D(t,v);vec2 q=(v-e.xy)/e.zw;if(b>0.&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<b)c=texture2D(o,q);float d=length((v-g.xy)/vec2(g.z,g.z*.82));c.rgb+=vec3(1.,.75,1.)*g.w*(1.-smoothstep(.1,1.,d))*c.a;gl_FragColor=c;}`;

  let gl, prog, loc, cv, layers = {}, on = false, raf = 0, last = 0, clock = 0, odd = false, dead = false;
  const act = {}; for (const h of HERO) act[h] = { t: 9, d: 1, kind: 0, blink: 2 + Math.random() * 4, wait: 0 };
  let next = 2.2, prev = '', gust = 9, windT = 9;

  // Malha em repouso, com o peso de cada osso ja calculado.
  function mesh(rig) {
    const n = (NX + 1) * (NY + 1), a = rig.ratio, pts = [], W = [];
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) pts.push(i / NX, j / NY);
    for (const b of rig.bones || []) { pts.push(b.p ? b.p[0] : 0, b.p ? b.p[1] : 0); } // os eixos andam junto com quem os carrega
    const m = pts.length / 2;
    for (const b of rig.bones || []) {
      const w = new Float32Array(m), s = new Float32Array(m);
      for (let i = 0; i < m; i++) {
        const x = pts[i * 2], y = pts[i * 2 + 1]; let d;
        if (b.hem) { w[i] = soft(b.hem, .9, y) * (1 - .85 * soft(.9, .97, y)); continue; }
        if (b.cap) { const [x0, y0, x1, y1] = b.cap, dx = (x1 - x0) * a, dy = y1 - y0, t = clamp(((x - x0) * a * dx + (y - y0) * dy) / (dx * dx + dy * dy), 0, 1); d = Math.hypot((x - x0) * a - dx * t, y - y0 - dy * t) / b.r[1]; }
        else d = Math.hypot((x - b.c[0]) / b.r[0], (y - b.c[1]) / b.r[1]);
        w[i] = (1 - soft(b.k || .25, 1, d)) * (b.free ? 1 : 1 - soft(.76, .88, y));
        s[i] = b.len ? clamp(Math.hypot((x - b.p[0]) * a, y - b.p[1]) / b.len, 0, 1) : 1;
      }
      W.push({ b, w, s });
    }
    return { n, m, rest: new Float32Array(pts), cur: new Float32Array(m * 2), out: new Float32Array(n * 2), W };
  }
  const wave = (b, lag) => Math.sin(TAU * (clock / b.T + b.f - lag));
  const breath = b => { const t = ((clock / b.T + b.f) % 1 + 1) % 1; return t < .4 ? soft(0, .4, t) : 1 - soft(.4, 1, t); };
  const wind = () => windT < 2.4 ? 1 + .8 * Math.sin(windT / 2.4 * Math.PI) : 1;
  const hold = (t, a, b, c) => t < a ? soft(0, a, t) : t < b ? 1 : 1 - soft(b, c, t);

  // Gesto do momento: quanto somar em cada osso.
  function gesture(h, n) {
    const q = act[h]; if (q.t >= q.d) return [0, 0];
    const t = q.t;
    if (h === 'kn') { const k = hold(t, .3, .75, 1.35); return n === 'arm' ? [-3.2 * k, -3 * k] : n === 'head' ? [2.4 * hold(t - .08, .3, .75, 1.3), .8 * k] : [0, 0]; }
    if (h === 'wo') {
      if (q.kind === 0) { const k = hold(t, .25, .6, 1.15) - .1 * Math.max(0, Math.sin((t - 1) / .2 * Math.PI)) * (t > 1 && t < 1.2); return n === 'arm' ? [-4.5 * k, -1.4 * k] : n === 'head' ? [-3 * k, 0] : n === 'chest' ? [0, -1.2 * k] : [0, 0]; }
      const k = Math.sin(t / q.d * TAU * (n === 'tail' ? 1 : 2)) * Math.sin(t / q.d * Math.PI); return n === 'tail' ? [16 * k, 0] : n === 'earL' ? [14 * k, 0] : [0, 0];
    }
    const k = hold(t, .45, .8, 1.6); return n === 'arm' ? [2.4 * k, 0] : n === 'head' ? [2.4 * k, 0] : [0, 0];
  }
  function pose(h, L) {
    const rig = RIG[h], M = L.mesh, C = M.cur, a = rig.ratio; C.set(M.rest);
    if (rig.flag) { // pano preso na haste
      const s = L.side, A = .042 * wind();
      for (let i = 0; i < M.n; i++) { const x = C[i * 2], y = C[i * 2 + 1], pole = L.pole[0] + (L.pole[1] - L.pole[0]) * y, d = clamp((x - pole) * s / .6, 0, 1); if (d <= .03 || y > .62) continue; const k = Math.pow(d, 1.3) * (1 - soft(.52, .62, y)), ph = TAU * (clock / rig.T - d * .85 - y * .25); C[i * 2 + 1] += A * k * Math.sin(ph); C[i * 2] += A * .5 * k * Math.cos(ph) * s; }
    } else M.W.forEach(({ b, w, s }, bi) => {
      if (b.hem) { for (let i = 0; i < M.m; i++) if (w[i]) C[i * 2] += w[i] * b.x / 100 / a * wind() * Math.sin(TAU * (clock / b.T - C[i * 2] * .7 + b.f)); return; }
      const g = gesture(h, b.n), pi = (M.n + bi) * 2, px = C[pi], py = C[pi + 1], amp = b.len ? wind() : 1;
      const still = (b.y && !b.rot ? breath(b) : wave(b, 0)), tx = (b.x || 0) / 100 * wave(b, .12) / a, ty = ((b.y || 0) * (b.rot ? .5 + .5 * still : still) + g[1]) / 100;
      const r0 = ((b.rot || 0) * still + g[0]) * Math.PI / 180, cs = Math.cos(r0), sn = Math.sin(r0);
      for (let i = 0; i < M.m; i++) {
        const wi = w[i]; if (!wi || i === M.n + bi) continue;
        let c = cs, n = sn; if (b.len) { const r = (b.rot * amp * wave(b, b.lag * s[i]) + g[0]) * Math.pow(s[i], .8) * Math.PI / 180; c = Math.cos(r); n = Math.sin(r); }
        const dx = (C[i * 2] - px) * a, dy = C[i * 2 + 1] - py;
        C[i * 2] += wi * ((dx * c - dy * n) / a - dx / a + tx); C[i * 2 + 1] += wi * (dx * n + dy * c - dy + ty);
      }
    });
    return C;
  }

  function view() { // igual ao "cover" do fundo, para as camadas cairem no lugar certo
    const S = SCENE[wide.matches ? 'h' : 'v'], W = host.clientWidth, H = host.clientHeight, k = Math.max(W / S.w, H / S.h);
    return { S, W, H, k, ox: (W - S.w * k) * S.px, oy: (H - S.h * k) * S.py };
  }
  const boxOf = (h, V) => { const q = V.S[h], hh = q[2] * V.S.h * V.k, ww = hh * RIG[h].ratio; return [V.ox + q[0] * V.S.w * V.k - ww / 2, V.oy + q[1] * V.S.h * V.k - hh, ww, hh]; };

  function draw() {
    const V = view(), R = Math.min(devicePixelRatio || 1, 2), w = Math.round(V.W * R), hh = Math.round(V.H * R); if (!w || !hh) return;
    if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; }
    gl.viewport(0, 0, w, hh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    for (const h of ORDER) {
      const L = layers[h], rig = RIG[h], B = boxOf(h, V), C = pose(h, L), o = L.mesh.out;
      for (let i = 0; i < L.mesh.n; i++) { o[i * 2] = (B[0] + C[i * 2] * B[2]) / V.W; o[i * 2 + 1] = (B[1] + C[i * 2 + 1] * B[3]) / V.H; }
      gl.bindTexture(gl.TEXTURE_2D, L.tex);
      gl.bindBuffer(gl.ARRAY_BUFFER, L.pos); gl.bufferData(gl.ARRAY_BUFFER, o, gl.DYNAMIC_DRAW); gl.vertexAttribPointer(loc.p, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, L.uv); gl.vertexAttribPointer(loc.uv, 2, gl.FLOAT, false, 0, 0);
      const q = act[h], none = [9, 9, 1, 1]; let b = 0;
      if (q) { const t = -q.blink; b = t < 0 ? 0 : t < .07 ? t / .07 : t < .11 ? 1 : clamp(1 - (t - .11) / .12, 0, 1); }
      gl.uniform4fv(loc.e, rig.lid || none); if (L.lid) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, L.lid); gl.activeTexture(gl.TEXTURE0); } gl.uniform1f(loc.b, b);
      gl.uniform4fv(loc.g, rig.gem ? [rig.gem[0], rig.gem[1], .17, .1 + .06 * Math.sin(clock * 1.7) + (q.t < q.d ? .6 * hold(q.t, .45, .8, 1.6) : 0)] : [9, 9, 1, 0]);
      gl.drawElements(gl.TRIANGLES, NX * NY * 6, gl.UNSIGNED_SHORT, 0);
    }
  }
  function start(h, kind) { const q = act[h]; q.kind = kind == null ? (h === 'wo' && Math.random() < .5 ? 1 : 0) : kind; q.t = 0; q.d = h === 'kn' ? 1.4 : h === 'wo' ? (q.kind ? .9 : 1.25) : 1.6; }
  function step(dt) {
    clock += dt; gust -= dt; windT += dt; if (gust < 0) { gust = 16 + Math.random() * 8; windT = 0; }
    next -= dt; if (next < 0) { const c = HERO.filter(h => h !== prev); prev = c[Math.floor(Math.random() * c.length)]; start(prev); next = 3 + Math.random() * 2.2; }
    for (const h of HERO) { const q = act[h]; q.t += dt; q.wait -= dt; q.blink -= dt; if (q.blink < -.24) q.blink = Math.random() < .15 ? .1 : 3.5 + Math.random() * 3.5; }
  }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (title.hidden || document.hidden || document.querySelector('dialog[open]')) { last = 0; return; }
    if (touch.matches && (odd = !odd)) return; // no celular, metade dos quadros: poupa bateria e o movimento e lento
    const dt = last ? Math.min(.05, (now - last) / 1000) : .016; last = now; step(dt); draw();
  }
  function play() { if (dead || on || calm.matches || !layers.wo) return; on = true; draw(); host.classList.add('live'); raf = requestAnimationFrame(loop); }
  function stop() { on = false; cancelAnimationFrame(raf); host.classList.remove('live'); }

  const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  async function init() {
    if (calm.matches || cv || location.protocol === 'file:') return; // do disco, o navegador nao deixa usar as imagens
    cv = document.createElement('canvas'); gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return;
    const plate = new Image(); plate.src = SCENE[wide.matches ? 'h' : 'v'].plate;
    const im = await Promise.all(ORDER.map(h => load(`assets/ui/${FILE[h]}.webp`)).concat(plate.decode())), lids = await Promise.all(HERO.map(h => load(`assets/ui/${LID[h]}.webp`)));
    prog = gl.createProgram(); gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
    loc = { p: gl.getAttribLocation(prog, 'p'), uv: gl.getAttribLocation(prog, 'uv') }; for (const u of ['o', 'e', 'g', 'b']) loc[u] = gl.getUniformLocation(prog, u);
    gl.enableVertexAttribArray(loc.p); gl.enableVertexAttribArray(loc.uv); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.uniform1i(loc.o, 1);
    const skin = img => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return x; };
    const ix = new Uint16Array(NX * NY * 6); let k = 0; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; ix.set([a, a + 1, b, b, a + 1, b + 1], k); k += 6; }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    const made = {};
    ORDER.forEach((h, i) => {
      RIG[h].ratio = im[i].naturalWidth / im[i].naturalHeight;
      const L = made[h] = { mesh: mesh(RIG[h]), tex: skin(im[i]), lid: RIG[h].lid && skin(lids[HERO.indexOf(h)]), pos: gl.createBuffer(), uv: gl.createBuffer(), side: h === 'f1' ? -1 : 1, pole: SCENE.pole[h] };
      gl.bindBuffer(gl.ARRAY_BUFFER, L.uv); gl.bufferData(gl.ARRAY_BUFFER, L.mesh.rest.slice(0, L.mesh.n * 2), gl.STATIC_DRAW);
    });
    layers = made; cv.addEventListener('webglcontextlost', () => { dead = true; stop(); cv.remove(); }); host.append(cv); play();
  }
  // Toque num heroi: ele responde com o gesto dele.
  title.addEventListener('pointerdown', e => {
    if (!on || e.target.closest('button')) return; const r = host.getBoundingClientRect(), V = view(), x = (e.clientX - r.left) * V.W / r.width, y = (e.clientY - r.top) * V.H / r.height;
    const h = ['wo', 'ma', 'kn'].find(h => { const B = boxOf(h, V); return x > B[0] + B[2] * .12 && x < B[0] + B[2] * .88 && y > B[1] && y < B[1] + B[3]; });
    if (h && act[h].wait <= 0) { start(h, 0); act[h].blink = .3; act[h].wait = 1.4; next = Math.max(next, 2.5); }
  });
  calm.addEventListener('change', () => calm.matches ? stop() : layers.wo ? play() : init().catch(() => {}));
  const go = () => init().catch(() => { dead = true; }); // qualquer falha: continua o desenho parado
  if (document.readyState === 'complete') setTimeout(go, 50); else addEventListener('load', () => setTimeout(go, 50));
})();
