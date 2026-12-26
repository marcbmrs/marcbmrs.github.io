/* FC Clean • sofá ilustrativo em três dimensões.
   Um único fragment shader (WebGL 1) desenha o sofá por campos de distância: almofadas, braços e
   encostos são volumes arredondados que se fundem, com sombra suave, oclusão e trama de tecido.
   Só redesenha quando algo muda: durante a transição usa resolução menor e, ao parar, refina.
   Sem biblioteca externa. Se o WebGL não estiver disponível, main.js usa o desenho SVG de sofa.js. */
(function(){
const M = .62, CH = .62, RET = .34
const LUG = {'2':2, '3':3, '4':4, '5 ou mais':5}
const TEC = {Suede:0, Linho:1, Veludo:2, Chenille:3}
const PADRAO = '#7da3c6'

const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'
const FRAG = `
precision highp float;
uniform vec2 uRes, uOff;
uniform vec4 uMod[5];          // x: centro, y: meia largura, z: chaise, w: avanço do retrátil
uniform vec2 uLift[5];         // x: assento, y: encosto
uniform float uW, uSolto, uLean, uArm, uBrilho, uYaw, uPitch, uDist, uPx;
uniform vec3 uCor, uAlvo, uBmin, uBmax;
uniform vec4 uTec;             // suede, linho, veludo, chenille

float sdRB(vec3 p, vec3 b, float r){ vec3 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float hash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ruido(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}

/* Distância até o sofá. y devolve o material: 0 tecido, 1 madeira dos pés. */
vec2 mapa(vec3 p){
  float kc = mix(.034, .012, uSolto), d = 1e3;
  float ca = cos(uLean), sa = sin(uLean);
  for(int i = 0; i < 5; i++){
    vec4 m = uMod[i];
    if(m.y < .012) continue;
    float hw = m.y - .003 - .007 * uSolto;
    float zb = -.25 + m.w, zf = .36 + m.w + m.z;
    /* assento e base num volume só, com a base recuada para criar a linha de sombra */
    vec3 q = p - vec3(m.x, .27 + uLift[i].x, (zb + zf) * .5);
    float ds = sdRB(q, vec3(hw, .16, (zf - zb) * .5), .07) + .016 * smoothstep(.0, -.03, q.y)
             - .012 * (1. - smoothstep(.0, .9, abs(q.x) / hw)) * smoothstep(.05, .16, q.y);
    /* encosto: almofada inclinada, mais cheia no meio */
    vec3 b = p - vec3(m.x, .43 + uLift[i].y, -.19);
    b.yz = vec2(ca * b.y + sa * b.z, -sa * b.y + ca * b.z);
    b -= vec3(0., .215, -.075);
    float db = sdRB(b, vec3(hw, .215, .082), .08) - .014 * (1. - smoothstep(0., 1., length(b.xy / vec2(hw, .215))));
    vec2 t = vec2(b.x, abs(b.y) - .078);
    db += .02 * clamp(1. - uSolto * 2.5, 0., 1.) * exp(-dot(t, t) * 900.) * step(0., b.z);
    d = smin(d, ds, kc); d = smin(d, db, kc);
  }
  vec3 qa = vec3(abs(p.x) - (uW + .108), p.y - .365 - uArm, p.z + .05);
  d = smin(d, sdRB(qa, vec3(.108, .255, .44), .098), .02);
  d = smin(d, sdRB(p - vec3(0., .42, -.4), vec3(uW + .02, .31, .09), .07), .025);
  /* estrado contínuo sob os assentos: aparece quando o retrátil avança */
  d = min(d, sdRB(p - vec3(0., .26, .0), vec3(uW + .01, .15, .325), .035));
  vec3 qp = vec3(abs(p.x) - (uW + .07), p.y - .055, abs(p.z + .05) - .36);
  float pe = max(length(qp.xz) - (.022 + .014 * p.y / .11), abs(qp.y) - .058);
  return pe < d ? vec2(pe, 1.) : vec2(d, 0.);
}

vec3 normal(vec3 p){
  vec2 e = vec2(.0018, -.0018);
  return normalize(e.xyy * mapa(p + e.xyy).x + e.yyx * mapa(p + e.yyx).x + e.yxy * mapa(p + e.yxy).x + e.xxx * mapa(p + e.xxx).x);
}
float sombra(vec3 o, vec3 l){
  float r = 1., t = .03;
  for(int i = 0; i < 14; i++){
    float h = mapa(o + l * t).x;
    r = min(r, 7. * h / t);
    t += clamp(h, .025, .14);
    if(h < .002 || t > 1.7) break;
  }
  return clamp(r, 0., 1.);
}
float oclusao(vec3 p, vec3 n){
  float o = 0., s = 1.;
  for(int i = 1; i < 5; i++){ float h = .035 * float(i); o += (h - mapa(p + n * h).x) * s; s *= .62; }
  return clamp(1. - 2.6 * o, 0., 1.);
}

/* Relevo do tecido. A trama acompanha a face dominante da superfície. */
float trama(vec3 p, vec3 n){
  vec3 an = abs(n);
  vec2 uv = an.y > an.x && an.y > an.z ? p.xz : (an.x > an.z ? p.zy : p.xy);
  float fino = clamp(uPx * 5., 0., 1.);
  float h = ruido(p * 130.) * .35 * (1. - dot(uTec, vec4(1.)) * .6);
  h += uTec.x * (ruido(p * 95.) * .5 + ruido(p * 21.) * .9);
  h += uTec.y * fino * (sin(uv.x * 480.) * sin(uv.y * 480.) * .35 + ruido(vec3(uv.x * 14., uv.y * 260., 1.)) * .45);
  h += uTec.z * ruido(p * 240.) * .25;
  h += uTec.w * (sin(uv.y * 400. + ruido(p * 22.) * 1.6) * .55 * fino + ruido(p * 70.) * .5);
  return h;
}

void main(){
  vec2 uv = (gl_FragCoord.xy * 2. - uRes) / uRes.y + uOff;
  vec3 ro = uAlvo + uDist * vec3(sin(uYaw) * cos(uPitch), sin(uPitch), cos(uYaw) * cos(uPitch));
  vec3 f = normalize(uAlvo - ro), r = normalize(cross(f, vec3(0., 1., 0.))), u = cross(r, f);
  vec3 rd = normalize(f * 4.9 + uv.x * r + uv.y * u);
  vec3 L = normalize(vec3(-.36, .88, .42));

  vec3 inv = 1. / rd, t0 = (uBmin - ro) * inv, t1 = (uBmax - ro) * inv;
  vec3 mn = min(t0, t1), mx = max(t0, t1);
  float ta = max(max(mn.x, mn.y), mn.z), tb = min(min(mx.x, mx.y), mx.z);

  float t = max(ta, 0.), mat = -1.;
  if(ta < tb){
    vec2 h = vec2(1., 0.);
    for(int i = 0; i < 90; i++){
      h = mapa(ro + rd * t);
      if(h.x < .0012 * t){ mat = h.y; break; }
      t += h.x * .94;
      if(t > tb) break;
    }
    if(mat < 0. && t < tb && h.x < .02) mat = h.y;   // raio rasante numa fresta: conta como superfície
  }

  if(mat < 0.){
    /* chão: só a sombra, o resto fica transparente */
    float a = 0.;
    if(rd.y < 0.){
      vec3 pf = ro - rd * (ro.y / rd.y);
      vec3 fora = max(max(uBmin - pf, pf - uBmax), 0.);
      float longe = length(fora.xz);
      if(longe < .7){
        float s = sombra(pf + vec3(0., .004, 0.), L);
        float c = clamp(mapa(pf + vec3(0., .03, 0.)).x / .16, 0., 1.);
        a = ((1. - s) * .22 + (1. - c) * (1. - c) * .36) * (1. - smoothstep(.15, .7, longe));
      }
    }
    gl_FragColor = vec4(vec3(.016, .09, .2) * a, a);
    return;
  }

  vec3 p = ro + rd * t, n = normal(p);
  vec3 col;
  float ndv, ao = oclusao(p, n);
  if(mat > .5){
    ndv = max(dot(n, -rd), 0.);
    vec3 alb = vec3(.16, .09, .05) * (.8 + .4 * ruido(vec3(p.x * 40., p.y * 9., p.z * 40.)));
    col = alb * (max(dot(n, L), 0.) * 1.1 + .35 * ao) + pow(max(dot(reflect(rd, n), L), 0.), 24.) * .25;
  } else {
    /* relevo: desvia a normal pelo gradiente da trama */
    float h0 = trama(p, n);
    vec3 g = vec3(trama(p + vec3(.0015, 0., 0.), n), trama(p + vec3(0., .0015, 0.), n), trama(p + vec3(0., 0., .0015), n)) - h0;
    g -= n * dot(g, n);
    vec3 nb = normalize(n - g * (.3 + uTec.w * .25));
    ndv = max(dot(nb, -rd), 0.);
    float veludo = uTec.z, suede = uTec.x;
    vec3 alb = uCor * (.94 + .12 * ruido(p * 6.) + suede * .1 * (ruido(p * 16. + n * 2.) - .5));
    alb *= 1. + uTec.y * .1 * (ruido(vec3(p.x * 210., p.y * 9., p.z * 210.)) - .5);
    float ndl = dot(nb, L), dif = clamp((ndl + .22) / 1.22, 0., 1.);
    float sh = sombra(p + n * .012, L);
    vec3 amb = mix(vec3(.26, .28, .33), vec3(.6, .65, .72), nb.y * .5 + .5);
    col = alb * (dif * sh * vec3(1.16, 1.1, 1.02) + amb * ao * .8);
    float borda = pow(1. - ndv, 3.);
    col += alb * borda * (.1 + veludo * .9 + suede * .3) * ao + borda * .03;
    col *= 1. - veludo * .2 * ndv * ndv;
    /* costuras: linha na frente do assento e debrum quando as almofadas são soltas */
    float cost = smoothstep(.004, .0, abs(p.y - .262)) * step(.3, n.z) * .2;
    col *= 1. - cost;
    col *= .55 + .45 * smoothstep(.0, .5, ao);
    float faixa = exp(-pow((p.x * .55 + p.y * .6 - uBrilho) * 4.5, 2.));
    col += faixa * .32 * (.4 + .6 * max(n.y, 0.));
  }
  col = col / (1. + col * .12);
  gl_FragColor = vec4(pow(max(col, 0.), vec3(.4545)), 1.);
}`

const hexLin = h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2))
const suave = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
const sai = t => 1 - Math.pow(1 - t, 3)
const lim = (v, a, b) => Math.min(b, Math.max(a, v))

function alvoDe(d = {}){
  const emL = d.formato === 'Em L', dir = d.lado === 'Direito'
  const tec = [0, 0, 0, 0]; if(d.tecido in TEC) tec[TEC[d.tecido]] = 1
  return {
    n: LUG[d.lugares] || 3,
    chL: emL && !dir ? 1 : 0, chR: emL && dir ? 1 : 0,
    e: d.assento === 'Retrátil' ? 1 : 0,
    solto: d.almofadas === 'Removíveis' ? 1 : d.almofadas === 'Fixas' ? 0 : .55,
    cor: hexLin((typeof cores === 'object' ? cores : {})[d.cor] || PADRAO),
    tec,
    yaw: emL ? (dir ? -.5 : .5) : .36,
    pitch: emL || d.assento === 'Retrátil' ? .36 : .29
  }
}

function cria(canvas, {calmo = false, aoFalhar = () => {}, aoPronto = () => {}} = {}){
  let gl
  try { gl = canvas.getContext('webgl', {alpha:true, premultipliedAlpha:true, antialias:false, powerPreference:'low-power'}) } catch {}
  if(!gl) return null
  /* A compilação do shader pode levar de décimos de segundo a alguns segundos. Com
     KHR_parallel_shader_compile ela corre fora da thread principal e só conferimos quando termina. */
  const paralelo = gl.getExtension('KHR_parallel_shader_compile')
  const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); return s }
  const prog = gl.createProgram()
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  const U = {}
  let pronto = false, espera = 0
  function confere(){
    espera = 0
    if(!vivo) return
    if(paralelo && !gl.getProgramParameter(prog, paralelo.COMPLETION_STATUS_KHR)){ espera = setTimeout(confere, 80); return }
    if(!gl.getProgramParameter(prog, gl.LINK_STATUS)){ destroi(); return aoFalhar() }
    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const la = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0)
    for(const k of ['uRes','uOff','uMod','uLift','uW','uSolto','uLean','uArm','uBrilho','uYaw','uPitch','uDist','uPx','uCor','uAlvo','uBmin','uBmax','uTec']) U[k] = gl.getUniformLocation(prog, k)
    pronto = true
    pede()
    aoPronto()
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  let fina = dpr < 1.5 ? 1.5 : dpr, grossa = fina * .55, anima = !calmo
  let P = alvoDe(), de = null, para = null, t0 = 0, dur = 0
  let giro = 0, incl = 0                         // ajuste do visitante ao arrastar
  let fx = {}, quadro = 0, vivo = true, medido = false, largura = 0, altura = 0

  const mistura = (a, b, k) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k

  function arranjo(){
    const cnt = Math.max(1, Math.ceil(P.n - 1e-3)), frac = P.n - (cnt - 1)
    const iFrac = P.chR > P.chL ? 0 : cnt - 1
    const larg = Array.from({length:cnt}, (_, i) => M * (i === iFrac ? frac : 1))
    const W = larg.reduce((a, b) => a + b, 0)
    let x = -W / 2
    const mods = larg.map((w, i) => {
      const ch = Math.min(1, (i === 0 ? P.chL : 0) + (i === cnt - 1 ? P.chR : 0))
      const m = [x + w / 2, w / 2, ch * CH, P.e * RET * (1 - ch)]
      x += w
      return m
    })
    return {mods, W}
  }

  /* Enquadra o sofá: projeta a caixa envolvente e acha distância e deslocamento */
  function enquadra(bmin, bmax, yaw, pitch, asp){
    const alvo = [0, .4, (bmin[2] + bmax[2]) / 2]
    const f = [-Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)]
    const r = [Math.cos(yaw), 0, -Math.sin(yaw)]
    const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]
    const cantos = []
    for(const x of [bmin[0], bmax[0]]) for(const y of [0, .86]) for(const z of [bmin[2], bmax[2]]) cantos.push([x - alvo[0], y - alvo[1], z - alvo[2]])
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
    const caixa = dist => {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9
      for(const c of cantos){
        const z = dist + dot(c, f), px = 4.9 * dot(c, r) / z, py = 4.9 * dot(c, u) / z
        x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py)
      }
      return [x0, x1, y0, y1]
    }
    let a = 2.5, b = 30
    for(let i = 0; i < 22; i++){
      const m = (a + b) / 2, [x0, x1, y0, y1] = caixa(m)
      if(x1 - x0 > 2 * asp * .96 || y1 - y0 > 2 * .86) a = m; else b = m
    }
    const [x0, x1, y0, y1] = caixa(b)
    return {alvo, dist:b, off:[(x0 + x1) / 2, (y0 + y1) / 2]}
  }

  function pinta(escala){
    if(!vivo || !pronto || largura < 2) return
    const w = Math.max(2, Math.round(largura * escala)), h = Math.max(2, Math.round(altura * escala))
    if(canvas.width !== w || canvas.height !== h){ canvas.width = w; canvas.height = h }
    gl.viewport(0, 0, w, h)
    const agora = performance.now(), {mods, W} = arranjo()
    const mod = new Float32Array(20), lift = new Float32Array(10)
    let maxExt = 0, maxLift = 0, armLift = 0
    mods.forEach((m, i) => {
      mod.set(m, i * 4); maxExt = Math.max(maxExt, m[2] + m[3])
      let ls = 0, lb = 0
      if(fx.monta){ const k = (agora - fx.monta) / 1; ls = .34 * (1 - sai(lim((k - i * 70) / 460, 0, 1))); lb = .42 * (1 - sai(lim((k - 140 - i * 70) / 460, 0, 1))) }
      if(fx.salta){ const k = lim((agora - fx.salta - i * 70) / 420, 0, 1); lb += .075 * Math.sin(Math.PI * k) }
      lift[i * 2] = ls; lift[i * 2 + 1] = lb; maxLift = Math.max(maxLift, ls, lb)
    })
    if(fx.monta) armLift = .3 * (1 - sai(lim((agora - fx.monta - 60) / 480, 0, 1)))
    const brilho = fx.brilha ? -1.2 + 3.6 * lim((agora - fx.brilha) / 520, 0, 1) : -9
    const bmin = [-(W / 2 + .235), 0, -.5], bmax = [W / 2 + .235, .9 + Math.max(maxLift, armLift), .41 + maxExt]
    const yaw = lim(P.yaw + giro, -.95, .95), pitch = lim(P.pitch + incl, .12, .62)
    const cam = enquadra(bmin, bmax, yaw, pitch, w / h)
    gl.uniform2f(U.uRes, w, h); gl.uniform2f(U.uOff, cam.off[0], cam.off[1])
    gl.uniform4fv(U.uMod, mod); gl.uniform2fv(U.uLift, lift)
    gl.uniform1f(U.uW, W / 2); gl.uniform1f(U.uSolto, P.solto); gl.uniform1f(U.uLean, .15 + P.e * .13)
    gl.uniform1f(U.uArm, armLift); gl.uniform1f(U.uBrilho, brilho)
    gl.uniform1f(U.uYaw, yaw); gl.uniform1f(U.uPitch, pitch); gl.uniform1f(U.uDist, cam.dist)
    gl.uniform1f(U.uPx, h / (2 * cam.dist / 4.9) / 1000)
    gl.uniform3fv(U.uCor, P.cor); gl.uniform4fv(U.uTec, P.tec)
    gl.uniform3fv(U.uAlvo, cam.alvo); gl.uniform3fv(U.uBmin, bmin); gl.uniform3fv(U.uBmax, bmax)
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  const ativo = agora => (de && agora < t0 + dur) || (fx.monta && agora < fx.monta + 1100) || (fx.salta && agora < fx.salta + 760) || (fx.brilha && agora < fx.brilha + 540) || arrastando

  function passo(){
    quadro = 0
    if(!vivo) return
    const agora = performance.now()
    if(de){
      const k = lim((agora - t0) / dur, 0, 1), s = suave(k)
      for(const c in para) P[c] = mistura(de[c], para[c], s)
      if(k >= 1){ P = {...para}; de = null }
    }
    if(ativo(agora)){ pinta(grossa); quadro = requestAnimationFrame(passo) }
    else {
      fx = {}
      const t = performance.now()
      pinta(fina)
      if(!medido){
        /* mede o primeiro quadro refinado e reduz a qualidade em aparelhos lentos */
        medido = true
        try { gl.finish() } catch {}
        const ms = performance.now() - t
        canvas.dataset.ms = Math.round(ms)
        if(ms > 2500){ destroi(); return aoFalhar() }
        if(ms > 300){ anima = false; fina = Math.max(1, fina * .7) }
        else if(ms > 90){ fina = Math.max(1, fina * .8); grossa = fina * .45 }
      }
      canvas.dataset.pronto = '1'
    }
  }
  const pede = () => { if(vivo && pronto && !quadro) quadro = requestAnimationFrame(passo) }

  function aplica(d, {imediato = false} = {}){
    const novo = alvoDe(d)
    canvas.dataset.lugares = novo.n
    canvas.dataset.formato = novo.chL || novo.chR ? 'l' : 'reto'
    canvas.dataset.lado = novo.chR ? 'direito' : novo.chL ? 'esquerdo' : ''
    canvas.dataset.retratil = novo.e
    canvas.dataset.almofadas = novo.solto === 1 ? 'soltas' : novo.solto === 0 ? 'fixas' : ''
    canvas.dataset.cor = (typeof cores === 'object' ? cores : {})[d.cor] || ''
    canvas.dataset.tecido = d.tecido in TEC ? d.tecido.toLowerCase() : ''
    if(!pronto){ P = novo; de = null; para = null; return }
    if(para ? para.yaw !== novo.yaw : P.yaw !== novo.yaw){ giro = 0; incl = 0 }
    if(imediato || !anima){ P = novo; de = null; para = null }
    else { de = {...P}; para = novo; t0 = performance.now(); dur = 620 }
    pede()
  }

  function toca(efeito){
    if(!anima || !pronto) return
    fx[efeito] = performance.now()
    pede()
  }

  /* Arrastar gira o sofá */
  let arrastando = false, ult = null
  const baixo = e => {
    if(e.button > 0) return
    arrastando = true; ult = {x:e.clientX, y:e.clientY}
    try { canvas.setPointerCapture(e.pointerId) } catch {}
    canvas.classList.add('girando')
  }
  const move = e => {
    if(!arrastando) return
    giro = lim(giro - (e.clientX - ult.x) * .009, -.95 - P.yaw, .95 - P.yaw)
    incl = lim(incl + (e.clientY - ult.y) * .004, -.14, .24)
    ult = {x:e.clientX, y:e.clientY}
    canvas.dataset.girou = '1'
    pede()
  }
  const cima = () => { if(arrastando){ arrastando = false; canvas.classList.remove('girando'); pede() } }
  canvas.addEventListener('pointerdown', baixo); canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', cima); canvas.addEventListener('pointercancel', cima)

  const mede = () => {
    const r = canvas.getBoundingClientRect()
    if(r.width < 2 || (Math.abs(r.width - largura) < 1 && Math.abs(r.height - altura) < 1)) return
    largura = r.width; altura = r.height
    pede()
  }
  const ro = 'ResizeObserver' in window ? new ResizeObserver(mede) : null
  ro?.observe(canvas)
  const perdeu = e => { e.preventDefault(); destroi(); aoFalhar() }
  canvas.addEventListener('webglcontextlost', perdeu)

  function destroi(){
    if(!vivo) return
    vivo = false
    cancelAnimationFrame(quadro); clearTimeout(espera); ro?.disconnect()
    canvas.removeEventListener('webglcontextlost', perdeu)
    try { gl.getExtension('WEBGL_lose_context')?.loseContext() } catch {}
  }

  /* Para os testes: fração de pixels opacos no quadro atual */
  function cobertura(){
    pinta(.5)
    const w = canvas.width, h = canvas.height, px = new Uint8Array(w * h * 4)
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px)
    let n = 0
    for(let i = 3; i < px.length; i += 4) if(px[i] > 250) n++
    pede()
    return n / (w * h)
  }

  /* O mesmo contexto serve a todas as aberturas do configurador */
  function pausa(){ cancelAnimationFrame(quadro); quadro = 0; fx = {}; if(para){ P = {...para}; de = null }; arrastando = false }
  function reinicia(){ pausa(); giro = 0; incl = 0; largura = 0; delete canvas.dataset.girou; delete canvas.dataset.pronto; mede() }

  mede()
  espera = setTimeout(confere, 0)
  return {aplica, toca, destroi, pausa, reinicia, cobertura, get vivo(){ return vivo }, get pronto(){ return pronto }}
}

window.FCSofa3D = {cria, alvoDe}
})()
