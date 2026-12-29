// Escultura facial da previa Mariana Jonsson. Fonte legivel; o navegador carrega scripts/escultura.js (empacotado).
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, BufferGeometry, BufferAttribute, Float32BufferAttribute,
  MeshPhysicalMaterial, ShaderMaterial, PlaneGeometry, SphereGeometry, DirectionalLight, PMREMGenerator,
  Points, Data3DTexture, RepeatWrapping, LinearFilter, Vector2, Vector3, Vector4, PCFShadowMap, ACESFilmicToneMapping, SRGBColorSpace, DoubleSide, AdditiveBlending
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { montarEstudio, lerEstudio } from './estudio.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const G = Math.PI / 180;
const prende = (v, a, b) => Math.min(b, Math.max(a, v));
const suave = (a, b, x) => { const t = prende((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// Angulo, aproximacao e foco de cada regiao. d = distancia da camera em cm.
export const VISTAS = {
  testa:     { yaw: -14, pitch: 7,  d: 64, foco: .55 },
  olhar:     { yaw: -20, pitch: 2,  d: 56, foco: .82 },
  temporas:  { yaw: -52, pitch: 3,  d: 62, foco: .6 },
  macas:     { yaw: -36, pitch: 3,  d: 60, foco: .7 },
  nariz:     { yaw: -40, pitch: 0,  d: 70, foco: .5},
  labios:    { yaw: -18, pitch: 2,  d: 55, foco: .85 },
  queixo:    { yaw: -56, pitch: -2, d: 70, foco: .5 },
  mandibula: { yaw: -58, pitch: -4, d: 62, foco: .62 }
};
const ORDEM = Object.keys(VISTAS);
const CASA = { yaw: -24, pitch: 2, d: 100 };
const CENTRO = new Vector3(0, -1.1, 1.2);

const FUNDO = /* glsl */`
uniform vec2 uTela; uniform vec2 uHalo; uniform float uAparece; uniform float uFundoModo;
float grao(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
vec3 fundo(vec2 px){
  vec2 u=(px-uHalo*uTela)/min(uTela.x,uTela.y*1.15);
  float r=length(u*vec2(1.,.86));
  float halo=exp(-r*r*3.1), largo=exp(-r*r*.75);
  vec3 c=mix(vec3(.082,.024,.043),vec3(.215,.070,.115),largo);
  c+=vec3(.235,.088,.098)*halo*(.35+.65*uAparece);
  c=mix(c,vec3(.060,.018,.034)+vec3(.150,.055,.066)*halo,uFundoModo*.72);
  c*=mix(.42,1.,smoothstep(-.02,.34,px.y/uTela.y));
  return c+(grao(px)-.5)/160.;
}`;

const CAMPO = /* glsl */`
uniform float uModo; uniform float uTempo;
// Frente de onda da passagem entre os modos: nasce no centro do rosto e percorre a anatomia.
float frente(vec3 p){
  float d=length((p-vec3(0.,1.2,11.5))*vec3(.92,.78,.62));
  d+=.55*sin(p.y*.9+p.x*.45)+.35*sin(p.x*1.3-p.z*.7);
  return uModo*31.-1.6-d;
}`;

const marca = (nome, inicio) => { try { performance.measure('3d:' + nome, { start: inicio, end: performance.now() }); } catch { /* medicao opcional */ } };
export async function criar({ canvas, pedido, reduzido = false, aoQuadro = () => {}, aoPerder = () => {}, aoInterar = () => {}, aoAvancar = () => {} }) {
  const t0 = performance.now(); pedido.catch(() => {});
  let rende;
  const fraco = matchMedia('(pointer:coarse)').matches || innerWidth < 760;
  const contexto = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true, stencil: false, powerPreference: 'high-performance' });
  if (!contexto) throw new Error('sem WebGL2');
  rende = new WebGLRenderer({ canvas, context: contexto, antialias: true, alpha: false });
  marca('contexto', t0); const tp = performance.now();
  rende.outputColorSpace = SRGBColorSpace;
  rende.toneMapping = ACESFilmicToneMapping;
  rende.toneMappingExposure = .98;
  rende.shadowMap.enabled = true;
  rende.shadowMap.type = PCFShadowMap;

  const cena = new Scene(), camera = new PerspectiveCamera(15, 1, 10, 320), peca = new Group();
  cena.add(peca);
  const descarte = [];
  const guarda = x => { descarte.push(x); return x; };

  /* ---------- estudio: luz ambiente ja filtrada, com calculo local como reserva ---------- */
  const ambiente = luzPronta => { const a = guarda(luzPronta ? lerEstudio(luzPronta) : montarEstudio(rende)); cena.environment = a.isTexture ? a : a.texture; };
  cena.environmentIntensity = .52;
  const chave = new DirectionalLight(0xffeedd, 2.45), recorte = new DirectionalLight(0xffcf9e, 2.1), recorte2 = new DirectionalLight(0xffdcb8, .55);
  const CHAVE = new Vector3(-43, 31, 17), RECORTE = new Vector3(38, 14, -30);
  chave.position.copy(CHAVE); recorte.position.copy(RECORTE); recorte2.position.set(-40, 6, -26);
  chave.castShadow = true;
  chave.shadow.mapSize.setScalar(fraco ? 1024 : 2048);
  Object.assign(chave.shadow.camera, { left: -21, right: 21, top: 18, bottom: -24, near: 5, far: 110 });
  chave.shadow.bias = -.0006; chave.shadow.normalBias = .10; chave.shadow.radius = fraco ? 5 : 11; chave.shadow.intensity = .66;
  const preenche = new DirectionalLight(0xffd5bd, .56); preenche.position.set(20, 4, 46);
  cena.add(chave, recorte, recorte2, preenche);

  /* ---------- uniformes compartilhados ---------- */
  const U = {
    uTela: { value: new Vector2(1, 1) }, uHalo: { value: new Vector2(.5, .56) }, uAparece: { value: 0 }, uFundoModo: { value: 0 },
    uModo: { value: 0 }, uTempo: { value: 0 }, uRa: { value: new Vector4() }, uRb: { value: new Vector4() }, uSel: { value: 0 },
    uVarre: { value: -1 }, uChave: { value: CHAVE.clone().normalize() }, uRecorte: { value: RECORTE.clone().normalize() },
    uPx: { value: 1 }, uRuido: { value: null }, uToque: { value: new Vector4(0, 0, 0, -1) }
  };

  { // grao da porcelana: um bloco de ruido de 32 cm3 repetido, lido uma vez por escala
    const n = 32, d = new Uint8Array(n * n * n * 4); let x = 7;
    for (let i = 0; i < d.length; i++) { x = Math.imul(x, 1103515245) + 12345 | 0; d[i] = x >>> 16 & 255; }
    const r = guarda(new Data3DTexture(d, n, n, n));
    r.wrapS = r.wrapT = r.wrapR = RepeatWrapping; r.minFilter = r.magFilter = LinearFilter; r.needsUpdate = true; U.uRuido.value = r;
  }

  /* ---------- porcelana ---------- */
  function porcelana(tipo) {
    const m = guarda(new MeshPhysicalMaterial({
      color: tipo === 'cab' ? 0xe2c8b0 : tipo === 'fio' ? 0xffffff : 0xf4e1d6,
      roughness: tipo === 'cab' ? .50 : tipo === 'fio' ? .55 : .47, metalness: 0,
      ...(tipo === 'pele' ? { clearcoat: .26, clearcoatRoughness: .36 } : {}), ior: 1.46,
      side: tipo === 'fio' ? DoubleSide : 0
    }));
    m.defines = { ...m.defines, ['T_' + tipo.toUpperCase()]: 1 };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
varying vec3 vCm; varying float vAo;
#ifdef T_PELE
attribute vec4 _ra; attribute vec4 _rb; attribute vec4 _cola; varying vec4 vRa; varying vec4 vRb; varying vec4 vCola;
#endif
attribute float _ao;
#ifdef T_CAB
varying vec2 vFio; varying vec3 vCorre;
attribute vec3 corre;
#endif`).replace('#include <begin_vertex>', `#include <begin_vertex>
vCm=position; vAo=_ao;
#ifdef T_PELE
vRa=_ra; vRb=_rb; vCola=_cola;
#endif
#ifdef T_CAB
vFio=uv; vCorre=normalMatrix*corre;
#endif`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
${FUNDO}
${CAMPO}
uniform vec4 uRa; uniform vec4 uRb; uniform float uSel; uniform float uVarre; uniform vec3 uChave; uniform vec3 uRecorte;
varying vec3 vCm; varying float vAo;
#ifdef T_PELE
varying vec4 vRa; varying vec4 vRb; varying vec4 vCola;
#endif
#ifdef T_CAB
varying vec2 vFio; varying vec3 vCorre;
#endif
uniform highp sampler3D uRuido; vec4 gr; uniform vec4 uToque;
float oclui; float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
float r1(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h1(i),h1(i+1.),f); }
float fMapa; float fBorda; float fReg;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{
  float q=frente(vCm); fMapa=smoothstep(-.35,.35,q); fBorda=(exp(-q*q*5.5)*.62+.25*exp(-max(q,0.)*.42)*smoothstep(-.7,.5,q))*smoothstep(0.,.05,uModo)*smoothstep(1.,.90,uModo);
  fReg=0.;
  #ifdef T_PELE
  fReg=clamp(dot(vRa,uRa)+dot(vRb,uRb),0.,1.);
  // calor discreto da porcelana: labios e palpebras um tom mais champagne
  diffuseColor.rgb*=mix(vec3(1.),vec3(.945,.79,.725),vRb.y*.60);
  diffuseColor.rgb*=1.+(vCola.w-.5)*.20+(texture(uRuido,vCm*.0172+.2).x-.5)*.035;             // esmalte: cristas claras, vales quentes
  diffuseColor.rgb*=mix(vec3(1.),vec3(.70,.535,.425),vCola.x*.62);              // base macia da sobrancelha
  diffuseColor.rgb*=mix(vec3(1.),vec3(.62,.46,.38),vCola.z*.55);                // linha dos cilios
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.752,.569,.429),vCola.y*.55);      // raiz do cabelo
  #endif
  #ifdef T_FIO
  // vAo guarda o tipo do fio: 0 sobrancelha, .5 cilio, 1 nascimento do cabelo
  diffuseColor.rgb=vAo<.35?mix(vec3(.33,.205,.135),vec3(.45,.295,.200),vAo*3.):vAo<.7?vec3(.27,.165,.115):mix(vec3(.56,.40,.29),vec3(.72,.55,.42),(vAo-.8)*5.);
  #endif
  #ifdef T_CAB
  {
    float f=vFio.x*300.; f+=r1(vFio.y*4.+floor(vFio.x*40.))*.8;
    float tom=mix(r1(f),r1(f*.31+9.),.55);
    diffuseColor.rgb*=mix(vec3(.84,.78,.72),vec3(1.05,1.04,1.02),tom)*mix(1.,.93,smoothstep(.0,.6,vFio.y));
    diffuseColor.rgb=mix(vec3(.80,.62,.50),diffuseColor.rgb,smoothstep(.0,.10,vFio.y)*.75+.25);
  }
  #endif
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.120,.032,.052),fMapa);
}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor=mix(roughnessFactor,.58,fMapa);
#ifdef T_PELE
gr=texture(uRuido,vCm*.65); roughnessFactor+=(gr.x-.5)*.03+(texture(uRuido,vCm*.053).y-.5)*.09-vRb.y*.05-(vCola.w-.5)*.10;
#endif`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#ifdef T_PELE
{ // microtextura da porcelana: some antes de virar ruido na tela
  float l=length(fwidth(vCm));
  normal=normalize(normal+(gr.yzw-.5)*.022*(1.-smoothstep(.018,.05,l))*(1.-fMapa));
}
#endif
#ifdef T_CAB
{ // fios finos: perturba a normal atraves da mecha; some antes de serrilhar
  float w=vFio.x*620.+r1(vFio.y*5.)*1.2, l=fwidth(w);
  float g=(r1(w)-.5)*1.1*(1.-smoothstep(.35,1.1,l));
  float w2=vFio.x*230.+3.; g+=(r1(w2)-.5)*1.0*(1.-smoothstep(.35,1.1,fwidth(w2)));
  normal=normalize(normal+normalize(vCorre)*g*.55*smoothstep(0.,.05,vFio.y));
}
#endif`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
#ifdef T_FIO
oclui=1.;
#else
oclui=vAo;
#endif
{
  vec3 Lk=normalize((viewMatrix*vec4(uChave,0.)).xyz), Lr=normalize((viewMatrix*vec4(uRecorte,0.)).xyz);
  float nl=dot(normal,Lk);
  // aproximacao de espalhamento interno: o terminador fica quente em vez de cinza
  float sss=smoothstep(-.42,.30,nl)-smoothstep(-.02,.62,nl);
  reflectedLight.directDiffuse+=max(sss,0.)*vec3(.34,.150,.105)*diffuseColor.rgb*oclui*1.05;
  float fr=pow(1.-saturate(dot(normal,geometryViewDir)),3.2);
  reflectedLight.directDiffuse+=fr*saturate(dot(normal,Lr)*.6+.45)*vec3(.58,.36,.20)*mix(.42,.85,fMapa)*oclui*oclui;
}`)
      .replace('#include <aomap_fragment>', `
{
  vec3 oc=pow(vec3(clamp(oclui*1.12,0.,1.)),vec3(1.05,1.42,1.55));
  reflectedLight.indirectDiffuse*=oc; reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.055,.021,.018)*(1.-oclui)+diffuseColor.rgb*vec3(.054,.029,.023)*(1.-fMapa); reflectedLight.indirectSpecular*=oc*oc;
  reflectedLight.directDiffuse*=mix(vec3(1.),oc,.72)*mix(.10,1.,smoothstep(.02,.46,oclui)); reflectedLight.directSpecular*=oclui*mix(1.,.45,fMapa); reflectedLight.indirectSpecular*=mix(1.,.5,fMapa);
  #ifdef USE_CLEARCOAT
  clearcoatSpecularDirect*=mix(1.,.12,fMapa)*oclui; clearcoatSpecularIndirect*=mix(1.,.25,fMapa)*oclui;
  #endif
}`)
      .replace('#include <opaque_fragment>', `
{
  // luz que percorre a escultura na abertura
  float v=vCm.x*.72+vCm.y*.42+vCm.z*.10-mix(-19.,19.,uVarre);
  outgoingLight+=diffuseColor.rgb*vec3(1.,.80,.55)*exp(-v*v*.075)*step(0.,uVarre)*(1.-fMapa)*.30*saturate(dot(normal,geometryViewDir));
  // regiao escolhida recebe champagne; o restante recua um pouco
  float vol=.35+.65*saturate(dot(normal,geometryViewDir));
  outgoingLight*=1.-uSel*.17*(1.-fReg)*(1.-fMapa*.5);
  outgoingLight=mix(outgoingLight,outgoingLight*vec3(1.07,.985,.86)+vec3(.030,.019,.007)*vol,fReg*(1.-fMapa));
  outgoingLight+=vec3(.36,.185,.065)*fReg*vol*fMapa*.40;
  outgoingLight+=vec3(1.18,.70,.31)*fBorda*(.25+.75*vol)*mix(.55,1.,vAo);
  #ifdef T_FIO
  // no mapeamento quem brilha sao as linhas: o nascimento do cabelo se recolhe ao vinho
  outgoingLight*=mix(1.,.26,fMapa*step(.7,vAo));
  #endif
  // resposta ao toque: um anel de luz sai do ponto e corre pela superficie
  if(uToque.w>=0.){ float dq=distance(vCm,uToque.xyz)-uToque.w*7.5; outgoingLight+=mix(diffuseColor.rgb,vec3(1.,.62,.28),fMapa)*vec3(1.,.74,.44)*exp(-dq*dq*1.5)*(1.-uToque.w)*(1.-uToque.w)*.55*vol; }
}
#include <opaque_fragment>`)
      .replace('#include <dithering_fragment>', `
{
  vec3 fb=fundo(gl_FragCoord.xy);
  // o busto se dissolve na penumbra, sem corte aparente
  float base=smoothstep(-16.6,-8.2,vCm.y+.030*vCm.x*vCm.x*-.55);
  float surge=smoothstep(0.,1.,uAparece*1.7-(.5-vCm.x*.022-vCm.y*.018));
  gl_FragColor.rgb=mix(fb,gl_FragColor.rgb*mix(vec3(.62,.30,.30),vec3(1.),base),base*clamp(surge,0.,1.));
  gl_FragColor.rgb+=(grao(gl_FragCoord.xy)-.5)/200.;
}`);
    };
    m.customProgramCacheKey = () => 'porcelana-' + tipo;
    return m;
  }

  /* ---------- fundo ---------- */
  const mFundo = guarda(new ShaderMaterial({
    uniforms: U, depthWrite: false, depthTest: false, toneMapped: false,
    vertexShader: 'void main(){gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader: FUNDO + 'void main(){gl_FragColor=vec4(fundo(gl_FragCoord.xy),1.);}'
  }));
  const pano = new Mesh(guarda(new PlaneGeometry(2, 2)), mFundo);
  pano.frustumCulled = false; pano.renderOrder = -10; cena.add(pano);

  const tl = performance.now(), luzPronta = await pedido.luz; ambiente(luzPronta); marca('ambiente de luz', tl);
  // os materiais compilam sobre moldes minimos enquanto a geometria ainda esta chegando
  const materiais = Object.fromEntries(['pele', 'cab', 'fio'].map(k => [k, porcelana(k)]));
  const moldes = Object.entries(materiais).map(([k, m]) => {
    const g = new BufferGeometry(), a = (n, d) => g.setAttribute(n, new BufferAttribute(new Float32Array(d * 3).fill(.01), d));
    a('position', 3); a('normal', 3); a('_ao', 1); if (k === 'pele') { a('_ra', 4); a('_rb', 4); a('_cola', 4); } if (k === 'cab') { a('uv', 2); a('corre', 3); }
    const o = new Mesh(g, m); o.castShadow = k !== 'fio'; o.receiveShadow = true; o.frustumCulled = false; peca.add(o); return o;
  });
  // um desenho de 1 ponto com os moldes adianta sombra e estados da placa de video, que so nascem ao desenhar
  const compilado = rende.compileAsync(cena, camera).then(() => { const ta = performance.now(); rende.setSize(1, 1, false); rende.render(cena, camera); marca('aquecimento', ta); }).catch(() => {});

  /* ---------- recursos: o pedido saiu antes do WebGL comecar ---------- */
  let glb, mapa, bruto; const t1 = performance.now();
  try {
    const [g, m, b] = await pedido; marca('espera da rede', t1); aoAvancar(.66);
    const t2 = performance.now(); mapa = m; bruto = b;
    glb = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(g, ''); marca('descompactar', t2); aoAvancar(.7);
  } catch (e) { descarte.forEach(d => d.dispose()); rende.dispose(); rende.forceContextLoss(); throw e; }
  const t3 = performance.now();

  glb.scene.updateMatrixWorld(true);
  glb.scene.traverse(o => {
    if (!o.isMesh) return;
    const tipo = ['pele', 'cab', 'fio'].find(t => (o.name + '|' + (o.parent?.name || '')).includes(t)), g = guarda(o.geometry);
    // devolve a posicao para centimetros: as mascaras e a onda trabalham nessa escala
    const p = g.attributes.position, e = o.matrixWorld.elements, n = p.count, a = new Float32Array(n * 3);
    for (let i = 0, k = 0; i < n; i++, k += 3) { a[k] = p.getX(i) * e[0] + e[12]; a[k + 1] = p.getY(i) * e[5] + e[13]; a[k + 2] = p.getZ(i) * e[10] + e[14]; }
    g.setAttribute('position', new BufferAttribute(a, 3));
    if (tipo === 'cab') { // direcao transversal ao fio, para o relevo dos fios
      const uv = g.attributes.uv, ix = g.index.array, c = new Float32Array(n * 3), us = new Float32Array(n), vs = new Float32Array(n);
      for (let i = 0; i < n; i++) { us[i] = uv.getX(i); vs[i] = uv.getY(i); }
      for (let i = 0; i < ix.length; i += 3) {
        const x = ix[i], y = ix[i + 1], z = ix[i + 2], u1 = us[y] - us[x], u2 = us[z] - us[x], v1 = vs[y] - vs[x], v2 = vs[z] - vs[x], det = u1 * v2 - u2 * v1;
        if (Math.abs(u1) > .5 || Math.abs(u2) > .5 || !det) continue;
        const f = Math.sign(det), X = x * 3, Y = y * 3, Z = z * 3;
        const dx = ((a[Y] - a[X]) * v2 - (a[Z] - a[X]) * v1) * f, dy = ((a[Y + 1] - a[X + 1]) * v2 - (a[Z + 1] - a[X + 1]) * v1) * f, dz = ((a[Y + 2] - a[X + 2]) * v2 - (a[Z + 2] - a[X + 2]) * v1) * f, l = 1 / (Math.hypot(dx, dy, dz) || 1);
        c[X] += dx * l; c[X + 1] += dy * l; c[X + 2] += dz * l; c[Y] += dx * l; c[Y + 1] += dy * l; c[Y + 2] += dz * l; c[Z] += dx * l; c[Z + 1] += dy * l; c[Z + 2] += dz * l;
      }
      g.setAttribute('corre', new BufferAttribute(c, 3));
    }
    g.computeBoundingSphere();
    const m = new Mesh(g, materiais[tipo]);
    m.name = tipo; m.castShadow = tipo !== 'fio'; m.receiveShadow = true; peca.add(m);
    o.material.dispose();
  });

  // globos atras das palpebras: nenhuma fresta deixa ver o fundo
  {
    const g = guarda(new SphereGeometry(1.16, 32, 24)), m = materiais.fio;
    for (const x of [-3.12, 3.12]) { const o = g.clone(); guarda(o); o.translate(x, 3.2, 8.02); peca.add(new Mesh(o, m)); }
  }

  /* ---------- curvas anatomicas: fitas com espessura em pixels ---------- */
  const total = mapa.linhas.reduce((s, l) => s + l[0], 0) + mapa.marcos;
  const cru = new Int16Array(bruto), P = i => [cru[i * 3] / 1500, cru[i * 3 + 1] / 1500, cru[i * 3 + 2] / 1500], N = i => [cru[(total + i) * 3] / 32000, cru[(total + i) * 3 + 1] / 32000, cru[(total + i) * 3 + 2] / 32000];
  let mLinha;
  {
    const pos = [], ant = [], prox = [], nor = [], inf = [], reg = [], ind = [];
    let o = 0, k = 0;
    mapa.linhas.forEach(([n, tipo, r], li) => {
      for (let j = 0; j < n; j++) for (const l of [-1, 1]) {
        pos.push(...P(o + j)); ant.push(...P(o + Math.max(0, j - 1))); prox.push(...P(o + Math.min(n - 1, j + 1))); nor.push(...N(o + j));
        inf.push(l, j / (n - 1), tipo); reg.push(r, li * .37 % 1);
        if (j < n - 1 && l < 0) ind.push(k, k + 1, k + 2, k + 2, k + 1, k + 3);
        k++;
      }
      o += n;
    });
    const g = guarda(new BufferGeometry());
    g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('ant', new Float32BufferAttribute(ant, 3)); g.setAttribute('prox', new Float32BufferAttribute(prox, 3));
    g.setAttribute('normal', new Float32BufferAttribute(nor, 3)); g.setAttribute('inf', new Float32BufferAttribute(inf, 3)); g.setAttribute('reg', new Float32BufferAttribute(reg, 2)); g.setIndex(ind);
    const Ureg = { uRegiao: { value: new Float32Array(8) }, uTraco: { value: 0 } };
    mLinha = guarda(new ShaderMaterial({
      uniforms: { ...U, ...Ureg }, transparent: true, depthWrite: false, side: DoubleSide, toneMapped: false,
      vertexShader: `${CAMPO}
attribute vec3 ant; attribute vec3 prox; attribute vec3 inf; attribute vec2 reg;
uniform vec2 uTela; uniform float uPx; uniform float uRegiao[8]; uniform float uTraco; uniform float uSel;
varying float vN; varying float vA; varying float vL; varying float vT; varying float vR; varying vec3 vCm; varying float vF; varying float vM;
void main(){
  vec3 e=normal*.045; mat4 M=projectionMatrix*modelViewMatrix;
  vec4 c=M*vec4(position+e,1.),a=M*vec4(ant+e,1.),b=M*vec4(prox+e,1.);
  vec2 d=(b.xy/b.w-a.xy/a.w)*uTela; d=length(d)>1e-5?normalize(d):vec2(1.,0.);
  float r=0.; for(int i=0;i<8;i++) if(abs(reg.x-float(i))<.5) r=uRegiao[i];
  float q=frente(position);
  float larg=((inf.z<.5?.50:.95)+r*.60)*(.55+.45*smoothstep(0.,.16,inf.y)*smoothstep(1.,.84,inf.y));
  c.xy+=vec2(-d.y,d.x)*inf.x*(larg*.5+.75)*uPx*2./uTela*c.w;
  gl_Position=c;
  vec3 nv=normalize(normalMatrix*normal), vv=normalize(-(modelViewMatrix*vec4(position,1.)).xyz);
  float face=smoothstep(.03,.50,dot(nv,vv));
  float ponta=smoothstep(0.,.13,inf.y)*smoothstep(1.,.87,inf.y);
  float m=smoothstep(-.6,.6,q);
  float traco=smoothstep(inf.y-.12,inf.y+.02,uTraco*1.14);
  float nobre=step(.5,inf.z)*(abs(reg.x-1.)<.5||abs(reg.x-4.)<.5||abs(reg.x-5.)<.5?1.:0.);
  float mapa=(inf.z<.5?.44:.86*nobre)*m*(1.-uSel*.42*(1.-r)); vM=m; vN=inf.z;
  vA=face*ponta*max(mapa*(1.+.55*r),r*.95*traco);
  vF=(exp(-q*q*.9)+.55*exp(-max(q,0.)*.30)*step(0.,q))*smoothstep(0.,.05,uModo)*smoothstep(1.,.90,uModo);
  vL=inf.x*(larg*.5+.75); vT=inf.y+reg.y; vR=r; vCm=position; larg*=1.;
}`,
      fragmentShader: `varying float vN; uniform float uTempo; uniform float uAparece; uniform float uModo;
varying float vA; varying float vL; varying float vT; varying float vR; varying vec3 vCm; varying float vF; varying float vM;
void main(){
  float a=vA*(1.-smoothstep(.12,1.05,abs(vL)));
  float pulso=pow(.5+.5*sin((vT-uTempo*.055)*6.2832),22.)*uModo;
  vec3 c=mix(mix(vec3(.80,.53,.29),vec3(.97,.75,.47),vN),vec3(1.,.85,.60),clamp(vR+pulso,0.,1.));
  c=mix(vec3(.66,.36,.12),c,vM);
  a*=smoothstep(-15.5,-9.,vCm.y)*uAparece;
  gl_FragColor=vec4(c*(1.+pulso*.55+vF*.75),a*(1.+vF*.7));
}`
    }));
    mLinha.regs = Ureg;
    const linhas = new Mesh(g, mLinha); linhas.frustumCulled = false; linhas.renderOrder = 5; peca.add(linhas);

    // marcos de referencia
    const gp = guarda(new BufferGeometry()), mp = [], mn = [];
    for (let i = 0; i < mapa.marcos; i++) { mp.push(...P(o + i)); mn.push(...N(o + i)); }
    gp.setAttribute('position', new Float32BufferAttribute(mp, 3)); gp.setAttribute('normal', new Float32BufferAttribute(mn, 3));
    const mPt = guarda(new ShaderMaterial({
      uniforms: U, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false,
      vertexShader: `${CAMPO} uniform float uPx; varying float vA; void main(){ vec4 mv=modelViewMatrix*vec4(position+normal*.07,1.); gl_Position=projectionMatrix*mv;
 vA=smoothstep(.05,.4,dot(normalize(normalMatrix*normal),normalize(-mv.xyz)))*smoothstep(0.,2.5,frente(position)); gl_PointSize=uPx*6.; }`,
      fragmentShader: `varying float vA; uniform float uAparece; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=smoothstep(.42,.24,r)+.22*smoothstep(1.,.2,r); gl_FragColor=vec4(vec3(1.,.82,.55),a*vA*uAparece*.9); }`
    }));
    const pts = new Points(gp, mPt); pts.frustumCulled = false; pts.renderOrder = 6; peca.add(pts);
  }

  /* ---------- estado ---------- */
  const pinos = mapa.pinos.map(p => new Vector3(...p)), normais = mapa.normais.map(p => new Vector3(...p));
  const at = { yaw: CASA.yaw * G, pitch: CASA.pitch * G, d: CASA.d, foco: 0, sel: 0, modo: 0, ox: 0, oy: 0 };
  const al = { ...at };
  const foco = CENTRO.clone(), focoAlvo = CENTRO.clone(), pesos = new Float32Array(8);
  let regiao = -1, modo = 0, modoT = 1, velY = 0, velX = 0, preso = false, ocioso = 0, abertura = reduzido ? 9 : 0, rodando = false, rafId = 0, antes = 0, vivo = true, sujo = true, traco = 1;
  let W = 1, H = 1, dpr = 1, teto = Math.min(devicePixelRatio || 1, fraco ? 1.75 : 2), soma = 0, quadros = 0, ajuste = 1, distBase = 1, aperto = 1, apertoAlvo = 1;
  let margem = { direita: 0, baixo: 0, topo: 0 };

  function mede() {
    const r = canvas.parentElement.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    // limita o total de pixels, alem do dpr
    dpr = Math.min(teto, Math.sqrt((fraco ? 1.5e6 : 3.4e6) / (W * H)));
    rende.setPixelRatio(dpr); rende.setSize(W, H, false);
    U.uTela.value.set(canvas.width, canvas.height); U.uPx.value = dpr;
    enquadra(); sujo = true;
  }
  function enquadra() {
    const lw = Math.max(80, W - margem.direita), lh = Math.max(80, H - margem.baixo - margem.topo);
    camera.aspect = W / H;
    // a cabeca (cerca de 26 cm de altura e 20 de largura) precisa caber na area livre
    const meia = Math.tan(camera.fov * G / 2), dv = 17.6 / meia * (H / lh), dh = 11.6 / meia * (H / lw);
    distBase = Math.max(dv, dh); apertoAlvo = W < H ? prende(lh / (H * .62), .58, 1) : 1; if (!rodando || reduzido) aperto = apertoAlvo;
    al.ox = margem.direita / 2; al.oy = (margem.baixo - margem.topo) / 2;
    if (!rodando || reduzido) { at.ox = al.ox; at.oy = al.oy; }
  }
  const mola = (k, dt) => 1 - Math.exp(-k * dt);
  const vel = { yaw: 0, pitch: 0, d: 0, fx: 0, fy: 0 };
  function segue(o, k, alvo, w, dt, v = k) { // mola com amortecimento critico, solucao exata
    const x = o[k] - alvo, c = (vel[v] + w * x) * dt, e = Math.exp(-w * dt);
    vel[v] = (vel[v] - w * c) * e; o[k] = alvo + (x + c) * e;
  }
  const tmp = new Vector3();

  function posiciona() {
    peca.rotation.set(at.pitch, at.yaw, 0, 'XYZ');
    // com o painel aberto a regiao escolhida continua grande: so ela precisa caber
    const zoom = at.d / CASA.d * distBase * (1 - at.sel * (1 - aperto));
    camera.position.set(foco.x, foco.y, foco.z + zoom);
    camera.near = Math.max(1, zoom - 34); camera.far = zoom + 40;
    camera.setViewOffset(W, H, at.ox, at.oy, W, H);
    U.uHalo.value.set(.5 - at.ox / W, .5 + at.oy / H + .04);
    camera.updateMatrixWorld(); peca.updateMatrixWorld();
  }
  function visivel(i) { // tabela pre-calculada: a oclusao depende so da direcao da camera
    const y = ((-at.yaw / G % 360) + 360) % 360 / 5, p = prende((at.pitch / G + 30) / 15, 0, 4);
    const y0 = Math.floor(y) % 72, y1 = (y0 + 1) % 72, p0 = Math.min(3, Math.floor(p)), t = mapa.vis[i], q = (a, b) => +t[a * 72 + b], fy = y % 1, fp = p - p0;
    return (q(p0, y0) * (1 - fy) + q(p0, y1) * fy) * (1 - fp) + (q(p0 + 1, y0) * (1 - fy) + q(p0 + 1, y1) * fy) * fp;
  }
  const saida = pinos.map(() => ({ x: 0, y: 0, v: 0 }));
  function projeta() {
    pinos.forEach((p, i) => {
      tmp.copy(p).addScaledVector(normais[i], .1).applyMatrix4(peca.matrixWorld).project(camera);
      const s = saida[i]; s.x = (tmp.x + 1) / 2 * W; s.y = (1 - tmp.y) / 2 * H; s.v = suave(.25, .8, visivel(i)) * suave(reduzido ? 0 : .55 + i * .06, reduzido ? .01 : 1.05 + i * .06, abertura);
    });
    return saida;
  }
  function passo(dt, seco) {
    const m = (a, k) => seco ? 1 : mola(k, dt);
    abertura += dt; U.uTempo.value += reduzido ? 0 : dt;
    U.uAparece.value = reduzido ? 1 : suave(-.25, 1.15, abertura);
    U.uVarre.value = reduzido || abertura > 3.4 ? -1 : suave(.3, 3.4, abertura);
    if (!preso && !seco) { // inercia com atrito
      al.yaw += velY * dt; al.pitch = prende(al.pitch + velX * dt, -.46, .46);
      const at_ = Math.exp(-2.9 * dt); velY *= at_; velX *= at_;
      ocioso += dt;
    }
    let ambienteY = 0, ambienteX = 0;
    if (!reduzido) { const f = suave(1.2, 4, ocioso); ambienteY = Math.sin(U.uTempo.value * .32) * .032 * f; ambienteX = Math.sin(U.uTempo.value * .23 + 1) * .010 * f; }
    const w = preso ? 34 : abertura < 2.4 ? 2.6 : regiao >= 0 ? 4.6 : 5;
    // em giros longos a camera recua um pouco no meio do caminho e volta ao chegar
    const respiro = preso || reduzido ? 0 : Math.min(13, Math.max(0, Math.abs(al.yaw - at.yaw) - .30) * 15);
    if (seco) { at.yaw = al.yaw; at.pitch = al.pitch; at.d = al.d; Object.keys(vel).forEach(k => { vel[k] = 0; }); }
    else { segue(at, 'yaw', al.yaw + ambienteY, w, dt); segue(at, 'pitch', al.pitch + ambienteX, w, dt); segue(at, 'd', al.d + respiro, abertura < 2.4 ? 2.6 : 5.2, dt); }
    at.ox += (al.ox - at.ox) * m(0, 5); at.oy += (al.oy - at.oy) * m(0, 5); aperto += (apertoAlvo - aperto) * m(0, 5);
    const tq = U.uToque.value; if (tq.w >= 0) { tq.w += dt / 1.15; if (tq.w >= 1 || seco) tq.w = -1; }
    // foco acompanha o ponto ja girado, com o angulo deste quadro
    peca.rotation.set(at.pitch, at.yaw, 0, 'XYZ');
    if (regiao >= 0) { tmp.copy(pinos[regiao]).applyEuler(peca.rotation); focoAlvo.copy(CENTRO).lerp(tmp, al.foco); focoAlvo.z = CENTRO.z; } else focoAlvo.copy(CENTRO);
    if (seco) foco.copy(focoAlvo); else { segue(foco, 'x', focoAlvo.x, 4.8, dt, 'fx'); segue(foco, 'y', focoAlvo.y, 4.8, dt, 'fy'); foco.z = focoAlvo.z; }
    for (let i = 0; i < 8; i++) pesos[i] += ((i === regiao ? 1 : 0) - pesos[i]) * m(0, i === regiao ? 3.2 : 5);
    at.sel += ((regiao >= 0 ? 1 : 0) - at.sel) * m(0, 3); U.uSel.value = at.sel;
    U.uRa.value.fromArray(pesos, 0); U.uRb.value.fromArray(pesos, 4);
    traco = seco ? 1 : Math.min(1, traco + dt / 1.5); mLinha.regs.uRegiao.value.set(pesos); mLinha.regs.uTraco.value = suave(0, 1, traco);
    if (modoT < 1) modoT = seco ? 1 : Math.min(1, modoT + dt / 2.2);
    const e = modoT * modoT * (3 - 2 * modoT); U.uModo.value = modo ? e : 1 - e; U.uFundoModo.value = U.uModo.value;
    cena.environmentIntensity = .47 + .06 * U.uModo.value;
  }
  function quadro(agora) {
    rafId = 0;
    if (!rodando || !vivo) return;
    const bruta = (agora - antes) / 1000 || .016, dt = Math.min(.05, bruta); antes = agora;
    if (!reduzido || sujo) {
      passo(dt, reduzido); posiciona(); rende.render(cena, camera); aoQuadro(projeta(), regiao, at.d < 84); sujo = false;
      // resolucao adaptativa: mede blocos de 45 quadros e recua se nao houver folga
      if (bruta < .25) { soma += bruta; if (++quadros === 45) { const md = soma / 45; soma = quadros = 0; estat.ms = md * 1000;
        if (md > .025 && ajuste < 5 && teto > .75) { teto = Math.max(.75, Math.min(teto, dpr) * .84); ajuste++; mede(); if (ajuste === 3) { chave.shadow.radius = 2; } } } }
    }
    if (!reduzido || sujo) agenda(); // com movimento reduzido so desenha quando algo muda
  }
  const agenda = () => { if (!rafId && rodando && vivo) rafId = requestAnimationFrame(quadro); };
  const toca = () => { sujo = true; agenda(); };
  const estat = { ms: 0 };

  function vistaCasa() { al.yaw = perto(CASA.yaw * G); al.pitch = CASA.pitch * G; al.d = CASA.d; al.foco = 0; }
  const perto = y => y + Math.round((at.yaw - y) / (2 * Math.PI)) * 2 * Math.PI; // caminho mais curto
  const api = {
    regioes: ORDEM, estat,
    iniciar() { if (!vivo || rodando) return; rodando = true; antes = performance.now(); mede(); toca(); },
    pausar() { rodando = false; if (rafId) cancelAnimationFrame(rafId); rafId = 0; },
    abrir() { // refaz a entrada: tres quartos fechado ate a posicao inicial
      regiao = -1; modo = 0; modoT = 1; velX = velY = 0; vistaCasa(); foco.copy(CENTRO); pesos.fill(0); at.sel = 0; ocioso = 0;
      abertura = reduzido ? 9 : 0; at.yaw = al.yaw = CASA.yaw * G; at.pitch = al.pitch;
      Object.keys(vel).forEach(k => { vel[k] = 0; }); U.uToque.value.w = -1;
      if (!reduzido) { at.yaw -= 15 * G; at.d = CASA.d * 1.05; } else at.d = CASA.d;
      toca();
    },
    escolher(slug) {
      const i = ORDEM.indexOf(slug); if (i < 0) return api.visaoCompleta();
      const v = VISTAS[slug]; regiao = i; if (!reduzido) U.uToque.value.set(pinos[i].x, pinos[i].y, pinos[i].z, 0); velX = velY = 0; ocioso = 0; traco = 0; abertura = Math.max(abertura, reduzido ? 9 : 2.4);
      al.yaw = perto(v.yaw * G); al.pitch = v.pitch * G; al.d = v.d * (W < H ? 1.14 : 1); al.foco = W < H ? Math.max(v.foco, .8) : v.foco; toca();
    },
    visaoCompleta() { regiao = -1; velX = velY = 0; ocioso = 0; vistaCasa(); toca(); },
    modo(m) { const n = m === 'mapa' ? 1 : 0; if (n !== modo) { modo = n; modoT = 1 - modoT; } toca(); },
    girar(dx, dy = 0) { al.yaw += dx; al.pitch = prende(al.pitch + dy, -.46, .46); velX = velY = 0; ocioso = 0; toca(); },
    zoom(f) { al.d = prende(al.d * f, 34, 118); ocioso = 0; toca(); },
    margens(m) { margem = { ...margem, ...m }; enquadra(); toca(); },
    estado: () => ({ yaw: at.yaw / G, pitch: at.pitch / G, d: at.d, regiao: ORDEM[regiao] || null, modo: U.uModo.value, rodando, dpr, ms: estat.ms, abertura, memoria: { ...rende.info.memory }, tri: rende.info.render.triangles }),
    foto() { posiciona(); rende.render(cena, camera); return canvas.toDataURL('image/png'); },
    destruir() {
      if (!vivo) return; api.pausar(); vivo = false; ro.disconnect(); ouvintes.forEach(([a, b, c]) => canvas.removeEventListener(a, b, c));
      descarte.forEach(d => d.dispose()); chave.shadow.map?.dispose(); rende.dispose(); rende.forceContextLoss();
    }
  };

  /* ---------- gesto ---------- */
  const dedos = new Map(), ouvintes = []; let pinca = 0, ultimo = 0;
  const ouve = (a, b, c) => { canvas.addEventListener(a, b, c); ouvintes.push([a, b, c]); };
  const vaoEntre = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  ouve('pointerdown', e => { if (e.button) return; try { canvas.setPointerCapture(e.pointerId); } catch { /* ponteiro ja encerrado */ } dedos.set(e.pointerId, [e.clientX, e.clientY]); preso = true; velX = velY = 0; ocioso = 0; ultimo = e.timeStamp; if (dedos.size === 2) pinca = vaoEntre(); aoInterar(); });
  ouve('pointermove', e => {
    const a = dedos.get(e.pointerId); if (!a) return;
    const dx = e.clientX - a[0], dy = e.clientY - a[1]; dedos.set(e.pointerId, [e.clientX, e.clientY]);
    if (dedos.size === 2) { const n = vaoEntre(); if (n > 0 && pinca > 0) al.d = prende(al.d * pinca / n, 34, 118); pinca = n; return toca(); }
    const k = 3.4 / Math.min(W, H * 1.1) * prende(at.d / CASA.d, .5, 1), dt = Math.max(.004, (e.timeStamp - ultimo) / 1000); ultimo = e.timeStamp;
    al.yaw += dx * k; al.pitch = prende(al.pitch + dy * k * .7, -.46, .46);
    velY = velY * .6 + prende(dx * k / dt, -7, 7) * .4; velX = velX * .6 + prende(dy * k * .7 / dt, -4, 4) * .4; toca();
  });
  const solta = e => { if (!dedos.delete(e.pointerId)) return; if (!dedos.size) { preso = false; if (reduzido || e.timeStamp - ultimo > 90) velX = velY = 0; } else pinca = 0; };
  ouve('pointerup', solta); ouve('pointercancel', solta); ouve('lostpointercapture', solta);
  ouve('wheel', e => { e.preventDefault(); al.d = prende(al.d * Math.exp(prende(e.deltaY, -120, 120) * .0011), 34, 118); ocioso = 0; toca(); aoInterar(); }, { passive: false });
  ouve('webglcontextlost', e => { e.preventDefault(); if (vivo) { api.pausar(); aoPerder(); } });
  const ro = new ResizeObserver(() => { if (rodando) { mede(); toca(); } }); ro.observe(canvas.parentElement);
  mede(); posiciona();
  marca('geometria', t3); aoAvancar(.8);
  const t4 = performance.now(); await compilado; moldes.forEach(o => { peca.remove(o); o.geometry.dispose(); });
  await rende.compileAsync(cena, camera).catch(() => {}); marca('materiais', t4); aoAvancar(.92);
  // primeiro desenho fora da vista: envia a geometria e a sombra antes de a tela de espera sair
  const t5 = performance.now(); passo(0, true); posiciona(); rende.render(cena, camera); contexto.readPixels(0, 0, 1, 1, contexto.RGBA, contexto.UNSIGNED_BYTE, new Uint8Array(4)); marca('primeiro quadro', t5);
  marca('total', t0); aoAvancar(1);
  return api;
}
