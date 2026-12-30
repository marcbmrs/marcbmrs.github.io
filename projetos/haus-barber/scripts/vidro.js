// O poste em WebGL2: cilindro de vidro aceso por dentro, faixas em hélice, pingos de chuva e reflexo no chão.
(function (raiz) {
  const { FAIXAS, ANGULO, RAIO, PASSO, LOBO } = raiz.Poste;
  const VS = `#version 300 es
in vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }`;
  const FS = `#version 300 es
precision highp float;
uniform vec2 tela, centro; uniform float w, topo, base, pos, luz, zoom, texto, tempo;
uniform sampler2D letras; out vec4 saida;
const float F=${ANGULO.toFixed(6)}, R=${RAIO.toFixed(4)}, L=${PASSO.toFixed(6)}, N=${FAIXAS.length}.;
const vec3 VERM=vec3(.80,.05,.07), CREME=vec3(.97,.95,.91), AZUL=vec3(.05,.23,.68), PRETO=vec3(.05,.04,.04);
float h1(vec2 q){ return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453); }
vec3 tinta(float k){ float m=mod(k,3.); return m<.5?VERM:(m<1.5?AZUL:CREME); }
vec3 faixa(vec2 s, float comLetra){            // s: ponto na superfície desenrolada
  float a=s.x+pos/sin(F);
  float n=a*sin(F)-s.y*cos(F), t=a*cos(F)+s.y*sin(F);
  float k=floor(n+.5), v=n-k+.5;
  vec3 c=tinta(k), viz=tinta(k+(v>.5?1.:-1.));
  float e=fwidth(n)*.9+.002, d=min(v,1.-v);
  c=mix(mix(c,viz,.5),c,smoothstep(0.,e,d));
  c*=mix(.72,1.,smoothstep(0.,.035,d));
  float u=(t-k/tan(F))/L+.5;
  vec2 g=vec2(fract(u),(mod(k,N)+clamp(v,.03,.97))/N);
  float l=textureGrad(letras,g,vec2(dFdx(t)/L,dFdx(n)/N),vec2(dFdy(t)/L,dFdy(n)/N)).r;
  vec3 ink=mod(k,3.)>1.5?PRETO:CREME;
  return mix(c,ink,l*comLetra);
}
vec4 pingo(vec2 q, float cel, float corre){    // xy: desvio, z: brilho, w: sombra
  q.y+=corre*tempo; vec2 i=floor(q/cel), f=fract(q/cel)-.5; float r=h1(i+cel*77.);
  if(r>.27) return vec4(0.);
  f-=(vec2(h1(i+3.1),h1(i+7.7))-.5)*.5; f.y*=.82; float raio=.10+.20*r;
  float d=length(f)/raio; if(d>1.) return vec4(0.);
  float z=sqrt(1.-d*d); return vec4(-f/raio*(1.-z)*.35, pow(max(0.,dot(normalize(vec3(f/raio,z)),normalize(vec3(-.5,.6,.7)))),26.), smoothstep(.55,1.,d));
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,tela.y-gl_FragCoord.y);
  vec2 q=(px-centro)/zoom; 
  float x=q.x/w, y=-q.y/w, yt=(centro.y-topo)/w, yb=(centro.y-base)/w;
  float aa=1.5/(w*zoom);
  vec3 cor=vec3(0.); float alfa=0.;
  if(abs(x)<R && y<yt && y>yb){
    float xn=x/R, nz=sqrt(max(0.,1.-xn*xn));
    vec2 s=vec2(R*asin(xn),y);
    vec4 g=(pingo(s,.19,0.)*.7+pingo(s+9.1,.34,.05))*(1.-smoothstep(1.2,3.,zoom));
    vec3 b=faixa(s+g.xy,texto);
    float dentro=.10+.88*pow(nz,.95);
    float miolo=exp(-pow((y-(yt+yb)*.5)/((yt-yb)*.62),2.));
    vec3 aceso=b*mix(dentro*(.80+.22*miolo),.98,smoothstep(1.2,5.,zoom));
    vec3 apagado=b*(.05+.10*nz);
    cor=mix(apagado,aceso,luz);
    cor*=1.-g.w*.38; cor+=g.z*mix(.25,.9,luz);
    float some=1.-smoothstep(1.2,4.,zoom);
    cor+=some*vec3(.75,.85,1.)*.20*exp(-pow((xn+.70)/.045,2.));
    cor+=some*vec3(1.,.78,.5)*.16*exp(-pow((xn-.80)/.03,2.));
    cor+=some*vec3(.3,.4,.6)*.35*pow(1.-nz,3.);
    float sombra=smoothstep(0.,.34,yt-y)*smoothstep(0.,.34,y-yb);
    cor*=mix(1.,mix(.35,1.,sombra),some);
    alfa=smoothstep(R,R-aa,abs(x));
    cor*=alfa;
  } else {
    float brilho=luz*(1.-smoothstep(1.,2.,zoom));
    float dx=max(0.,abs(x)-R), dy=max(0.,max(y-yt,yb-y));
    vec3 halo=mix(vec3(1.,.42,.25),vec3(.35,.45,1.),smoothstep(-1.5,1.5,x));
    cor=halo*exp(-length(vec2(dx,dy))*1.7)*.30*brilho;
    float chao=yb-y-.95;                       // abaixo da base cromada: asfalto molhado
    if(chao>0.){
      float o=sin(y*46.+sin(x*7.+y*19.)*1.6+tempo*.5)*.05+sin(y*17.+x*3.)*.05;
      vec3 r=faixa(vec2((x+o)*.9,yb+chao*1.5+.3),0.);
      float larg=1.-smoothstep(R*.55,R*1.35+chao*.3,abs(x+o));
      cor+=r*larg*exp(-chao*.75)*(.35+.3*sin(y*70.+x*4.))*brilho;
    }
    alfa=0.;
  }
  cor+=(h1(px+tempo)-.5)*.012*alfa;
  saida=vec4(cor,alfa);
}`;
  function letreiro() {
    const LARG = 1024, ALT = 286, c = document.createElement('canvas');
    c.width = LARG; c.height = ALT * FAIXAS.length;
    const x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    FAIXAS.forEach((f, i) => {
      const nome = f.nome.toUpperCase(), acento = /[ÀÁÂÃÉÊÍÓÔÕÚ]/.test(nome);
      let t = 262; const max = nome.length > 7 ? 740 : 640;
      x.font = `900 ${t}px Poste, Impact, sans-serif`;
      const l = x.measureText(nome).width, aperto = Math.min(1, max / l), estica = Math.max(.8, aperto);
      if (aperto < .8) t *= aperto / .8;
      if (acento) t = Math.min(t, 232);
      x.font = `900 ${t}px Poste, Impact, sans-serif`;
      const cap = x.measureText('E').actualBoundingBoxAscent;
      x.save(); x.translate(LARG / 2, i * ALT + ALT / 2 + cap / 2 + (acento ? t * .045 : 0)); x.scale(estica, 1); x.fillText(nome, 0, 0); x.restore();
      // Entre uma palavra e outra vai o lobo. Metade em cada ponta, porque a faixa emenda ali.
      const meio = new Path2D(LOBO);
      for (const bx of [0, LARG]) for (const lado of [1, -1]) { x.save(); x.translate(bx, i * ALT + ALT / 2 - 83); x.scale(lado, 1); x.fill(meio); x.restore(); }
    });
    return c;
  }
  raiz.criarVidro = function (canvas) {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) return null;
    const sh = (tipo, fonte) => { const s = gl.createShader(tipo); gl.shaderSource(s, fonte); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    let u, prog;
    function montar() {
      prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const p = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, letreiro()); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      u = Object.fromEntries(['tela', 'centro', 'w', 'topo', 'base', 'pos', 'luz', 'zoom', 'texto', 'tempo'].map((n) => [n, gl.getUniformLocation(prog, n)]));
    }
    montar();
    let perdido = false;
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); perdido = true; });
    canvas.addEventListener('webglcontextrestored', () => { montar(); perdido = false; });
    return function pintar(m, e) {
      if (perdido) return;
      const d = Math.min(devicePixelRatio || 1, 2, 1700 / Math.max(m.W, m.H) + .4) * (e.nitidez || 1), W = Math.round(m.W * d), H = Math.round(m.H * d);
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      gl.viewport(0, 0, W, H);
      gl.uniform2f(u.tela, W, H); gl.uniform2f(u.centro, m.cx * d, m.cy * d);
      gl.uniform1f(u.w, m.w * d); gl.uniform1f(u.topo, m.topo * d); gl.uniform1f(u.base, m.base * d);
      // Mantém a conta pequena (precisão da GPU). 3 faixas repetem o desenho inteiro.
      gl.uniform1f(u.pos, ((e.pos % 6) + 6) % 6); gl.uniform1f(u.luz, e.luz); gl.uniform1f(u.zoom, e.zoom); gl.uniform1f(u.texto, e.texto); gl.uniform1f(u.tempo, e.tempo % 600);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  };
})(globalThis);
