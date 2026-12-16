// O vidro do espelho: desenha o rosto em traço de ouro e derrama ouro líquido a cada toque (WebGL).
// A textura rosto.webp guarda três mapas em cinza: em cima o traço; embaixo, a ordem do desenho e o brilho.
const Espelho = (() => {
  const VERT = 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FRAG = `precision highp float;varying vec2 u;uniform sampler2D tx;uniform float t,tinta,zoom,onda,banho,foco;uniform vec2 centro,origem,alvo;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
  float liso(vec2 p){vec2 q=vec2(fb(p+t*.10),fb(p+4.7-t*.08));return fb(p+2.4*q+t*.05);}
  vec3 mapa(vec2 f){if(f.x<.004||f.y<.004||f.x>.996||f.y>.996)return vec3(0.,1.,0.);
    float l=texture2D(tx,vec2(f.x,f.y*.6667)).r;float o=texture2D(tx,vec2(f.x*.5,.6667+f.y*.3333)).r;float b=texture2D(tx,vec2(.5+f.x*.5,.6667+f.y*.3333)).r;return vec3(l,o,b);}
  void main(){
    vec2 d=u-origem;float r=length(d);float frente=onda*1.55;float viva=step(.0001,onda)*(1.-smoothstep(.72,1.,onda));
    float anel=exp(-pow((r-frente)*9.,2.))*viva;
    float crista=sin((r-frente)*46.)*exp(-abs(r-frente)*7.)*viva;
    vec2 emp=(r>.001?d/r:vec2(0.))*crista*.022;
    vec2 f=centro+(u-.5+emp)/zoom;
    vec3 m=mapa(f);
    // filme de ouro: enche atrás da onda e escorre para fora
    float ru=fb(u*3.+origem*5.);
    float filme=smoothstep(frente+.03,frente-.10,r+(ru-.5)*.16)*smoothstep(frente-.62,frente-.22,r+(ru-.5)*.30)*viva;
    float nivel=smoothstep(banho-.02,banho+.02,u.y+.035*sin(u.x*9.+t*1.7)+.05*(fb(vec2(u.x*5.,t*.4))-.5));
    float cheio=step(.0001,1.2-banho)*nivel;
    float q=max(filme,cheio);
    float e=.012;vec2 pp=u*1.75+emp*6.;float a=liso(pp);vec2 g=vec2(liso(pp+vec2(e,0.))-a,liso(pp+vec2(0.,e))-a)/e;
    vec3 N=normalize(vec3(-g*.9-emp*30.,1.));
    float luz=pow(max(dot(N,normalize(vec3(-.35,-.55,.75))),0.),14.);float risca=.5+.5*sin(a*19.+N.x*5.);
    vec3 ouro=mix(vec3(.30,.18,.045),vec3(.80,.55,.21),smoothstep(.1,.9,risca));ouro=mix(ouro,vec3(1.,.90,.62),pow(risca,7.)*.75);ouro+=vec3(1.,.93,.74)*luz*.8;
    ouro=mix(ouro,vec3(.10,.20,.11),.22*smoothstep(.55,.2,a));
    // traço: aparece na ordem do desenho, com a ponta acesa
    float feito=smoothstep(tinta+.015,tinta-.015,m.y);float ponta=exp(-pow((m.y-tinta)*34.,2.))*step(.001,tinta)*step(tinta,1.05);
    float passa=exp(-pow((m.y-fract(t*.085)*1.5+.2)*11.,2.));
    float perto=exp(-pow(distance(f,alvo)*7.,2.))*foco;float longe=mix(1.,.34+.66*exp(-pow(distance(f,alvo)*4.2,2.)),foco);
    float tr=smoothstep(.16,.62,m.x)*feito;float br=m.z*feito;
    vec3 cor=mix(vec3(.86,.65,.33),vec3(1.,.90,.66),clamp(passa*.7+perto+ponta,0.,1.));
    float al=tr*longe*(.88+.12*passa)+br*(.10+.30*passa+.75*perto)*longe+(ponta*(m.x+m.z*1.4));al=clamp(al,0.,1.);
    vec3 fim=cor*al;
    // ouro por cima, com o traço gravado nele
    vec3 grav=mix(ouro,vec3(.20,.12,.03),tr*.75);
    fim=mix(fim,grav,q);al=mix(al,1.,q);
    fim+=vec3(1.,.84,.5)*anel*.55;al=clamp(al+anel*.5,0.,1.);
    gl_FragColor=vec4(fim,al);}`;
  let gl, un = {}, tela, vivo = false, visto = true, calmo = false, inicio = 0, ultimo = 0;
  const s = { tinta: 0, zoom: 1, onda: 0, banho: 1.2, foco: 0, cx: 0.5, cy: 0.5, ox: 0.5, oy: 0.5, ax: 0.5, ay: 0.5 };
  const anims = new Map();
  const curvas = { sai: (k) => 1 - (1 - k) ** 3, vai: (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2), reta: (k) => k };
  function animar(nome, ate, ms, curva = 'vai', atraso = 0) {
    if (calmo) { s[nome] = ate; return; }
    anims.set(nome, { de: null, ate, ms, curva: curvas[curva], t0: performance.now() + atraso });
  }
  const ouvintes = [];
  function pintar(agora) {
    for (const [k, a] of anims) { const p = (agora - a.t0) / a.ms; if (p < 0) continue; if (a.de === null) a.de = s[k]; s[k] = a.de + (a.ate - a.de) * a.curva(Math.min(p, 1)); if (p >= 1) anims.delete(k); }
    ouvintes.forEach((f) => f(s));
    if (!gl) return;
    const d = Math.min(devicePixelRatio || 1, 2), l = Math.min(Math.round(tela.clientWidth * d), 800); if (l && tela.width !== l) { tela.width = tela.height = l; gl.viewport(0, 0, l, l); }
    gl.uniform1f(un.t, calmo ? 3 : (agora - inicio) / 1000); for (const k of ['tinta', 'zoom', 'onda', 'banho', 'foco']) gl.uniform1f(un[k], s[k]);
    gl.uniform2f(un.centro, s.cx, s.cy); gl.uniform2f(un.origem, s.ox, s.oy); gl.uniform2f(un.alvo, s.ax, s.ay);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function quadro(agora) {
    if (!visto || document.hidden || calmo) { vivo = false; return; }
    requestAnimationFrame(quadro);
    if (!anims.size && agora - ultimo < 31) return; // parado, meia velocidade basta
    ultimo = agora; pintar(agora);
  }
  function acordar() { if (calmo) { pintar(performance.now()); return; } if (!vivo && visto && !document.hidden) { vivo = true; requestAnimationFrame(quadro); } }
  function montar(img) {
    const compilar = (tipo, fonte) => { const x = gl.createShader(tipo); gl.shaderSource(x, fonte); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const pr = gl.createProgram(); gl.attachShader(pr, compilar(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, compilar(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('programa'); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const p = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    ['t', 'tinta', 'zoom', 'onda', 'banho', 'foco', 'centro', 'origem', 'alvo'].forEach((k) => { un[k] = gl.getUniformLocation(pr, k); });
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  }
  async function iniciar(canvas, src, reduzir) {
    tela = canvas; calmo = reduzir; inicio = performance.now();
    try {
      const img = new Image(); img.src = src; await img.decode();
      gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
      if (gl) montar(img);
    } catch (e) { gl = null; console.warn('Espelho sem WebGL:', e.message); }
    canvas.addEventListener('webglcontextlost', () => { gl = null; canvas.parentElement.classList.add('sem-webgl'); });
    if (!gl) canvas.parentElement.classList.add('sem-webgl');
    new IntersectionObserver(([x]) => { visto = x.isIntersecting; acordar(); }).observe(canvas);
    document.addEventListener('visibilitychange', acordar);
    addEventListener('resize', acordar); acordar();
  }
  return {
    estado: s, iniciar, aoPintar: (f) => ouvintes.push(f),
    // abertura: o espelho começa cheio de ouro, que escorre e deixa o rosto
    nascer() { if (calmo) { s.tinta = 1.1; s.banho = 1.2; acordar(); return; } s.banho = -0.15; s.tinta = 0; animar('banho', 1.2, 2600, 'vai', 900); animar('tinta', 1.1, 4200, 'vai', 1500); acordar(); },
    derramar(x, y) { if (calmo) return; s.ox = x; s.oy = y; s.onda = 0.0001; anims.delete('onda'); animar('onda', 1, 1700, 'reta'); acordar(); },
    aproximar([x, y], zoom) { s.ax = x; s.ay = y; const m = 0.5 / zoom; const c = (v) => Math.min(Math.max(v, m), 1 - m); animar('cx', c(x), 1300); animar('cy', c(y), 1300); animar('zoom', zoom, 1300); animar('foco', 1, 900); acordar(); },
    encher(k) { if (calmo || anims.has('banho')) return; s.banho = 1.2 - 1.4 * k; acordar(); },
    afastar() { animar('cx', 0.5, 1100); animar('cy', 0.5, 1100); animar('zoom', 1, 1100); animar('foco', 0, 800); acordar(); },
  };
})();
