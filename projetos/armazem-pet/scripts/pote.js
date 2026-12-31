// Pote e grãos em WebGL2, sem biblioteca. Cada grão tem um lugar fixo no monte; encher() só decide quantos já caíram.
(function (raiz) {
  const PITCH = 0.46, DIST = 6.2, GRAO = 0.105;
  // Perfil do pote (raio, altura), de dentro para fora.
  const PERFIL = [[0, .1], [.35, .1], [.58, .13], [.7, .22], [.78, .36], [.84, .52], [.87, .6], [.9, .635], [.94, .64], [.975, .62], [.985, .58], [1.0, .45], [1.05, .25], [1.11, .08], [1.12, .02], [1.09, 0]];
  const dentro = (y) => { for (let i = 1; i < 7; i++) if (y <= PERFIL[i][1] && PERFIL[i][1] > PERFIL[i - 1][1]) { const [a, b] = [PERFIL[i - 1], PERFIL[i]]; return a[0] + (b[0] - a[0]) * Math.max(0, (y - a[1]) / (b[1] - a[1])); } return .87; };

  const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n;
layout(location=2) in vec4 lugar; layout(location=3) in vec4 giro; layout(location=4) in float queda;
uniform vec2 tela, centro; uniform float esc, modo, volta;
out vec3 vn, vp, vo; out float vt, vy;
mat3 rot(vec3 e, float a){ float c=cos(a), s=sin(a), k=1.-c; return mat3(c+e.x*e.x*k, e.y*e.x*k+e.z*s, e.z*e.x*k-e.y*s, e.x*e.y*k-e.z*s, c+e.y*e.y*k, e.z*e.y*k+e.x*s, e.x*e.z*k+e.y*s, e.y*e.z*k-e.x*s, c+e.z*e.z*k); }
void main(){
  vec3 q=p, m=n; vo=p; vt=0.;
  if(modo>.5 && modo<1.5){
    float d=clamp(queda,0.,1.), c=min(d/.72,1.), b=max(0.,(d-.72)/.28);
    mat3 r=rot(normalize(giro.xyz), giro.w+(1.-d)*(4.+giro.w));
    q=r*p*lugar.w*step(.001,d); m=r*n;
    q+=lugar.xyz+vec3(0.,(3.1+1.3*fract(giro.w*3.7))*(1.-c*c)+sin(b*3.1416)*.07,0.); vt=fract(giro.w*7.31);
  }
  float cv=cos(volta), sv=sin(volta); mat3 gy=mat3(cv,0.,-sv,0.,1.,0.,sv,0.,cv); q=gy*q; m=gy*m;
  vp=q; vn=m; vy=q.y;
  float cp=cos(${PITCH}), sp=sin(${PITCH});
  vec3 v=vec3(q.x, q.y*cp-q.z*sp, q.y*sp+q.z*cp); float z=${DIST}-v.z;
  vec2 px=centro+v.xy*vec2(1.,-1.)*esc*${DIST}/z; vec2 c=vec2(px.x/tela.x*2.-1., 1.-px.y/tela.y*2.);
  gl_Position=vec4(c*z, (15.*z-72.)/9., z);
}`;
  const FS = `#version 300 es
precision highp float;
in vec3 vn, vp, vo; in float vt, vy; uniform float modo, cheio; uniform vec3 cor, marca; out vec4 s;
float h(vec3 p){ return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55); }
float r(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
float el(vec2 p, vec2 c, vec2 a){ return length((p-c)/a)-1.; }
void main(){
  if(modo>1.5){ float d=length(vo.xz); float a=smoothstep(1.,.62,d)*.42; s=vec4(0.,0.,0.,a); return; }
  vec3 V=normalize(vec3(0.,sin(${PITCH}),cos(${PITCH}))), L=normalize(vec3(-.55,.95,.6)), N=normalize(vn);
  vec3 H=normalize(L+V); vec3 c;
  if(modo>.5){
    vec3 q=vo*7.+vt*40.; float a=r(q), b=r(q*2.7);
    N=normalize(N+(vec3(r(q+3.1),r(q+7.7),r(q+11.3))-.5)*1.1);
    vec3 base=mix(vec3(.50,.23,.085),vec3(.74,.40,.16),vt); base=mix(base*.62,base*1.12,a*.65+b*.35);
    float d=max(0.,dot(N,L));
    float fundo=smoothstep(cheio-.75,cheio-.05,vy);
    c=base*(.46+1.05*d)*mix(.5,1.,fundo)+vec3(1.,.8,.55)*.16*pow(max(0.,dot(N,H)),18.);
    c+=base*.35*pow(1.-max(0.,dot(N,V)),3.);
  } else {
    float raio=length(vp.xz), int_=step(raio,.9)*step(vy,.632)*step(dot(N.xz,vp.xz),0.001);
    c=cor; float ang=atan(vo.x,vo.z), alt=vo.y;
    if(int_<.5 && vo.z>0. && alt<.56){
      vec2 u=vec2(ang*1.05,alt-.27); 
      float k=min(el(u,vec2(0.,-.075),vec2(.115,.085)),min(min(el(u,vec2(-.135,.035),vec2(.042,.058)),el(u,vec2(.135,.035),vec2(.042,.058))),min(el(u,vec2(-.05,.105),vec2(.043,.062)),el(u,vec2(.05,.105),vec2(.043,.062)))));
      c=mix(marca,c,smoothstep(-.06,.06,k));
    }
    float d=max(0.,dot(N,L));
    c*=.42+.72*d; 
    if(int_>.5) c*=mix(.42,1.,smoothstep(.1,.62,vy));
    float f=pow(1.-max(0.,dot(N,V)),4.);
    c+=.75*pow(max(0.,dot(N,H)),70.)+.10*pow(max(0.,dot(N,H)),9.)+f*.22;
    c*=mix(.72,1.,smoothstep(0.,.12,vy));
  }
  s=vec4(c,1.);
}`;

  function sorte(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // Empilha os grãos sobre um mapa de alturas: cada um escolhe o ponto mais baixo entre alguns sorteados.
  function empilhar(n) {
    const rnd = sorte(237), G = 56, h = new Float32Array(G * G), px = (v) => Math.min(G - 1, Math.max(0, Math.round((v / 2 + .5) * (G - 1))));
    for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) { const d = Math.hypot(i / (G - 1) * 2 - 1, j / (G - 1) * 2 - 1); let y = .1; for (let k = 1; k < 7; k++) if (d > PERFIL[k - 1][0]) y = PERFIL[k - 1][1] + (PERFIL[k][1] - PERFIL[k - 1][1]) * Math.min(1, (d - PERFIL[k - 1][0]) / (PERFIL[k][0] - PERFIL[k - 1][0])); h[j * G + i] = y; }
    const altura = (x, z, r) => { let m = 0, a = px(x - r), b = px(x + r), c = px(z - r), d = px(z + r); for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) m = Math.max(m, h[j * G + i]); return m; };
    const saida = [];
    for (let k = 0; k < n; k++) {
      let melhor = null; const t = GRAO * (.82 + rnd() * .36);
      for (let c = 0; c < 9; c++) {
        const a = rnd() * 6.2832, d = Math.sqrt(rnd()) * .8, x = Math.cos(a) * d, z = Math.sin(a) * d, y = altura(x, z, t * .45) + t * .42;
        const lim = y < .6 ? dentro(y) - t * .72 : .8 - (y - .6) * 1.25;
        if (d > lim) continue;
        const nota = y + Math.max(0, y - .5) * d * .5;
        if (!melhor || nota < melhor.nota) melhor = { x, y, z, nota };
      }
      if (!melhor) continue;
      const { x, y, z } = melhor;
      for (let j = px(z - t); j <= px(z + t); j++) for (let i = px(x - t); i <= px(x + t); i++) { const d = Math.hypot(i / (G - 1) * 2 - 1 - x, j / (G - 1) * 2 - 1 - z) / t; if (d < 1) h[j * G + i] = Math.max(h[j * G + i], y + t * .34 * Math.sqrt(1 - d * d)); }
      saida.push({ x, y, z, t, e: [rnd() - .5, rnd() * .35, rnd() - .5], g: rnd() * 6.28 });
    }
    return saida.sort((a, b) => a.y - b.y);
  }

  function malhaPote() {
    const S = 72, v = [], idx = [];
    PERFIL.forEach(([r, y], i) => {
      const a = PERFIL[Math.max(0, i - 1)], b = PERFIL[Math.min(PERFIL.length - 1, i + 1)], tr = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tr, ty) || 1;
      for (let j = 0; j <= S; j++) { const t = j / S * 6.28319, c = Math.sin(t), d = Math.cos(t); v.push(r * c, y, r * d, -ty / l * c, tr / l, -ty / l * d); }
    });
    for (let i = 0; i < PERFIL.length - 1; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    return { v: new Float32Array(v), idx: new Uint16Array(idx) };
  }
  function malhaGrao(lobos) {
    const A = 9, B = 18, v = [], idx = [], P = (i, j) => { const f = i / A * Math.PI, t = j / B * 6.28319, k = 1 + .13 * Math.cos(lobos * t), s = Math.pow(Math.sin(f), .62); const cy = Math.cos(f); return [s * Math.cos(t) * k, Math.sign(cy) * Math.pow(Math.abs(cy), .8) * .5 * (1 - .28 * Math.exp(-s * s * 7)), s * Math.sin(t) * k]; };
    for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) {
      const p = P(i, j), a = P(Math.min(A, i + .5), j), b = P(Math.max(0, i - .5), j), c = P(i || .4, j + .5), d = P(i || .4, j - .5);
      const u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], w = [c[0] - d[0], c[1] - d[1], c[2] - d[2]];
      let n = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]]; if (n[0] * p[0] + n[1] * p[1] + n[2] * p[2] < 0) n = n.map((q) => -q);
      const l = Math.hypot(...n); if (l < 1e-6) n = [0, Math.sign(p[1]) || 1, 0];
      v.push(...p, ...n);
    }
    for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const a = i * (B + 1) + j, b = a + B + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    return { v: new Float32Array(v), idx: new Uint16Array(idx) };
  }
  const rgb = (t) => t.match(/[\da-f]{2}/gi).map((x) => parseInt(x, 16) / 255);

  function criar(tela, { n = 620, calmo = false } = {}) {
    const gl = tela.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) return null;
    const pr = gl.createProgram();
    for (const [t, f] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(t); gl.shaderSource(s, f); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) { console.error(gl.getShaderInfoLog(s)); return null; } gl.attachShader(pr, s); }
    gl.linkProgram(pr); gl.useProgram(pr);
    const U = Object.fromEntries(['tela', 'centro', 'esc', 'modo', 'volta', 'cheio', 'cor', 'marca'].map((k) => [k, gl.getUniformLocation(pr, k)]));
    const graos = empilhar(n), N = graos.length, fixo = new Float32Array(N * 8), queda = new Float32Array(N);
    graos.forEach((g, i) => fixo.set([g.x, g.y, g.z, g.t, g.e[0] + .01, g.e[1] + .12, g.e[2], g.g], i * 8));
    const bFixo = gl.createBuffer(), bQueda = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, bFixo); gl.bufferData(gl.ARRAY_BUFFER, fixo, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, bQueda); gl.bufferData(gl.ARRAY_BUFFER, queda, gl.DYNAMIC_DRAW);
    const montar = ({ v, idx }, inst) => {
      const a = gl.createVertexArray(); gl.bindVertexArray(a);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
      if (inst) {
        gl.bindBuffer(gl.ARRAY_BUFFER, bFixo); for (const [k, o] of [[2, 0], [3, 16]]) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 32, o); gl.vertexAttribDivisor(k, 1); }
        gl.bindBuffer(gl.ARRAY_BUFFER, bQueda); gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 1, gl.FLOAT, false, 4, 0); gl.vertexAttribDivisor(4, 1);
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
      return { a, q: idx.length };
    };
    const pote = montar(malhaPote()), grao = { cao: montar(malhaGrao(3), true), gato: montar(malhaGrao(4), true) };
    const chao = montar({ v: new Float32Array([-1.6, 0, -1.6, 0, 1, 0, 1.6, 0, -1.6, 0, 1, 0, 1.6, 0, 1.6, 0, 1, 0, -1.6, 0, 1.6, 0, 1, 0]), idx: new Uint16Array([0, 1, 2, 0, 2, 3]) });
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    let alvo = 0, conta = 0, tipo = 'cao', cor = rgb('ff7a00'), marca = rgb('ffffff'), volta = 0, voltaAlvo = 0, visivel = true, rodando = false, antes = 0, W = 1, H = 1, centro = [0, 0], esc = 100;
    function medir(lugar) {
      const a = tela.getBoundingClientRect(), b = lugar.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      W = Math.max(1, Math.round(a.width * d)); H = Math.max(1, Math.round(a.height * d));
      if (tela.width !== W || tela.height !== H) { tela.width = W; tela.height = H; }
      esc = b.width * d / 2.3; centro = [(b.left - a.left + b.width / 2) * d, (b.bottom - a.top) * d - esc * .52]; pedir();
    }
    function desenhar() {
      gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(U.tela, W, H); gl.uniform2fv(U.centro, centro); gl.uniform1f(U.esc, esc); gl.uniform1f(U.volta, volta);
      gl.uniform3fv(U.cor, cor); gl.uniform3fv(U.marca, marca); gl.uniform1f(U.cheio, conta > 0 ? graos[Math.min(N, Math.ceil(conta)) - 1].y : .1);
      gl.uniform1f(U.modo, 2); gl.depthMask(false); gl.bindVertexArray(chao.a); gl.drawElements(gl.TRIANGLES, chao.q, gl.UNSIGNED_SHORT, 0); gl.depthMask(true);
      gl.uniform1f(U.modo, 0); gl.bindVertexArray(pote.a); gl.drawElements(gl.TRIANGLES, pote.q, gl.UNSIGNED_SHORT, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, bQueda); gl.bufferSubData(gl.ARRAY_BUFFER, 0, queda);
      gl.uniform1f(U.modo, 1); const g = grao[tipo]; gl.bindVertexArray(g.a); gl.drawElementsInstanced(gl.TRIANGLES, g.q, gl.UNSIGNED_SHORT, 0, N);
    }
    function quadro(t) {
      rodando = false; if (!visivel || gl.isContextLost()) return;
      const dt = Math.min(.05, antes ? (t - antes) / 1000 : .016); antes = t;
      let mexe = false;
      if (calmo) { conta = alvo; for (let i = 0; i < N; i++) queda[i] = i < alvo ? 1 : 0; volta = voltaAlvo; }
      else {
        const v = Math.max(160, Math.abs(alvo - conta) * 2.2) * dt;
        conta = alvo > conta ? Math.min(alvo, conta + v) : Math.max(alvo, conta - v * 1.6);
        if (conta !== alvo) mexe = true;
        for (let i = 0; i < N; i++) { if (i < conta) { if (queda[i] < 1) { queda[i] = Math.min(1, queda[i] + dt * 1.75); mexe = true; } } else if (queda[i] > 0) queda[i] = 0; }
        volta += (voltaAlvo - volta) * Math.min(1, dt * 7); if (Math.abs(voltaAlvo - volta) > .002) mexe = true;
      }
      desenhar(); if (mexe) pedir(); else antes = 0;
    }
    function pedir() { if (!rodando) { rodando = true; requestAnimationFrame(quadro); } }
    tela.addEventListener('webglcontextlost', () => tela.dispatchEvent(new CustomEvent('sem3d')));
    return {
      medir, encher(x) { const a = Math.round(Math.max(0, Math.min(1, x)) * N); if (a !== alvo) { alvo = a; pedir(); } },
      vestir(t, c, m) { tipo = t; cor = rgb(c); marca = rgb(m); pedir(); },
      girar(x) { voltaAlvo = x; pedir(); }, ver(v) { if (v !== visivel) { visivel = v; antes = 0; if (v) pedir(); } },
      get estado() { return { alvo, conta, total: N, caindo: queda.some((q) => q > 0 && q < 1) }; },
    };
  }
  raiz.Pote = { criar };
})(self);
