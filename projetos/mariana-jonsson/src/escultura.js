// Escultura facial da previa Mariana Jonsson. Fonte legivel; o navegador carrega scripts/escultura.js (empacotado).
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, BufferGeometry, BufferAttribute, Float32BufferAttribute,
  MeshPhysicalMaterial, ShaderMaterial, MeshBasicMaterial, PlaneGeometry, SphereGeometry, DirectionalLight, PMREMGenerator,
  Points, Vector2, Vector3, Vector4, Color, PCFShadowMap, ACESFilmicToneMapping, SRGBColorSpace, DoubleSide, AdditiveBlending
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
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

export async function criar({ canvas, base, reduzido = false, aoQuadro = () => {}, aoPerder = () => {}, aoInterar = () => {} }) {
  let rende;
  const fraco = matchMedia('(pointer:coarse)').matches || innerWidth < 760;
  rende = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false });
  rende.outputColorSpace = SRGBColorSpace;
  rende.toneMapping = ACESFilmicToneMapping;
  rende.toneMappingExposure = 1.02;
  rende.shadowMap.enabled = true;
  rende.shadowMap.type = PCFShadowMap;

  const cena = new Scene(), camera = new PerspectiveCamera(15, 1, 10, 320), peca = new Group();
  cena.add(peca);
  const descarte = [];
  const guarda = x => { descarte.push(x); return x; };

  /* ---------- estudio: ambiente de softboxes proprio, sem arquivo HDR ---------- */
  {
    const est = new Scene(), pm = new PMREMGenerator(rende);
    const caixa = (cor, f, x, y, z, w, h) => {
      const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(cor).multiplyScalar(f), side: DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); est.add(m);
    };
    const cup = new Mesh(new SphereGeometry(40, 24, 16), new MeshBasicMaterial({ color: new Color(.055, .026, .032), side: DoubleSide }));
    est.add(cup);
    caixa(0xffead2, 6.5, -15, 9, 13, 11, 17);
    caixa(0xffd9b0, 1.1, 17, 3, 12, 8, 18);
    caixa(0xffb870, 7, 17, 7, -13, 5, 20);
    caixa(0xffd2a0, 3.2, -18, 4, -12, 3, 18);
    caixa(0xfff2e2, 1.6, 0, 22, 2, 16, 9);
    caixa(0x7a2c40, .9, 0, -20, 6, 26, 20);
    const alvo = pm.fromScene(est, .035);
    cena.environment = alvo.texture; cena.environmentIntensity = .52;
    guarda(alvo); pm.dispose();
    est.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  }
  const chave = new DirectionalLight(0xfff1e2, 2.15), recorte = new DirectionalLight(0xffd0a0, 2.0), recorte2 = new DirectionalLight(0xffdcb8, .7);
  const CHAVE = new Vector3(-42, 27, 27), RECORTE = new Vector3(38, 14, -30);
  chave.position.copy(CHAVE); recorte.position.copy(RECORTE); recorte2.position.set(-40, 6, -26);
  chave.castShadow = true;
  chave.shadow.mapSize.setScalar(fraco ? 1024 : 2048);
  Object.assign(chave.shadow.camera, { left: -21, right: 21, top: 18, bottom: -24, near: 5, far: 110 });
  chave.shadow.bias = -.0006; chave.shadow.normalBias = .10; chave.shadow.radius = fraco ? 5 : 11; chave.shadow.intensity = .70;
  const preenche = new DirectionalLight(0xffdccb, .62); preenche.position.set(24, 2, 46);
  cena.add(chave, recorte, recorte2, preenche);

  /* ---------- uniformes compartilhados ---------- */
  const U = {
    uTela: { value: new Vector2(1, 1) }, uHalo: { value: new Vector2(.5, .56) }, uAparece: { value: 0 }, uFundoModo: { value: 0 },
    uModo: { value: 0 }, uTempo: { value: 0 }, uRa: { value: new Vector4() }, uRb: { value: new Vector4() }, uSel: { value: 0 },
    uVarre: { value: -1 }, uChave: { value: CHAVE.clone().normalize() }, uRecorte: { value: RECORTE.clone().normalize() },
    uPx: { value: 1 }, uCorpo: { value: 1 }
  };

  /* ---------- porcelana ---------- */
  function porcelana(tipo) {
    const m = guarda(new MeshPhysicalMaterial({
      color: tipo === 'cab' ? 0xe4cab3 : tipo === 'fio' ? 0xcda483 : 0xf4e0d5,
      roughness: tipo === 'cab' ? .43 : .44, metalness: 0,
      clearcoat: tipo === 'pele' ? .30 : .14, clearcoatRoughness: .34, ior: 1.46,
      side: tipo === 'fio' ? DoubleSide : 0
    }));
    m.defines = { ...m.defines, ['T_' + tipo.toUpperCase()]: 1 };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
varying vec3 vCm; varying float vAo;
#ifdef T_PELE
attribute vec4 _ra; attribute vec4 _rb; varying vec4 vRa; varying vec4 vRb;
#endif
#ifndef T_FIO
attribute float _ao;
#endif
#ifdef T_CAB
varying vec2 vFio; varying vec3 vCorre;
attribute vec3 corre;
#endif`).replace('#include <begin_vertex>', `#include <begin_vertex>
vCm=position; vAo=1.;
#ifndef T_FIO
vAo=_ao;
#endif
#ifdef T_PELE
vRa=_ra; vRb=_rb;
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
varying vec4 vRa; varying vec4 vRb;
#endif
#ifdef T_CAB
varying vec2 vFio; varying vec3 vCorre;
#endif
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
float r1(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h1(i),h1(i+1.),f); }
float fMapa; float fBorda; float fReg;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{
  float q=frente(vCm); fMapa=smoothstep(-.35,.35,q); fBorda=exp(-abs(q)*1.15)*step(.001,uModo)*step(uModo,.999);
  fReg=0.;
  #ifdef T_PELE
  fReg=clamp(dot(vRa,uRa)+dot(vRb,uRb),0.,1.);
  // calor discreto da porcelana: labios e palpebras um tom mais champagne
  diffuseColor.rgb*=mix(vec3(1.),vec3(.955,.83,.775),vRb.y*.62);
  #endif
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.120,.032,.052),fMapa);
}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor=mix(roughnessFactor,.58,fMapa);
#ifdef T_PELE
roughnessFactor-=vRb.y*.07;
#endif`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#ifdef T_CAB
{ // fios finos: perturba a normal atraves da mecha; some antes de serrilhar
  float w=vFio.x*620.+r1(vFio.y*5.)*1.2, l=fwidth(w);
  float g=(r1(w)-.5)*1.1*(1.-smoothstep(.35,1.1,l));
  float w2=vFio.x*230.+3.; g+=(r1(w2)-.5)*1.0*(1.-smoothstep(.35,1.1,fwidth(w2)));
  normal=normalize(normal+normalize(vCorre)*g*.55*smoothstep(0.,.05,vFio.y));
}
#endif`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{
  vec3 Lk=normalize((viewMatrix*vec4(uChave,0.)).xyz), Lr=normalize((viewMatrix*vec4(uRecorte,0.)).xyz);
  float nl=dot(normal,Lk);
  // aproximacao de espalhamento interno: o terminador fica quente em vez de cinza
  float sss=smoothstep(-.42,.30,nl)-smoothstep(-.02,.62,nl);
  reflectedLight.directDiffuse+=max(sss,0.)*vec3(.30,.140,.105)*diffuseColor.rgb*vAo*1.05;
  float fr=pow(1.-saturate(dot(normal,geometryViewDir)),3.2);
  reflectedLight.directDiffuse+=fr*saturate(dot(normal,Lr)*.6+.45)*vec3(.58,.36,.20)*mix(.42,.85,fMapa)*vAo;
}`)
      .replace('#include <aomap_fragment>', `
{
  vec3 oc=pow(vec3(clamp(vAo*1.12,0.,1.)),vec3(1.05,1.42,1.55));
  reflectedLight.indirectDiffuse*=oc; reflectedLight.indirectSpecular*=oc*oc;
  reflectedLight.directDiffuse*=mix(vec3(1.),oc,.72)*smoothstep(.02,.42,vAo); reflectedLight.directSpecular*=vAo*mix(1.,.45,fMapa); reflectedLight.indirectSpecular*=mix(1.,.5,fMapa);
  #ifdef USE_CLEARCOAT
  clearcoatSpecularDirect*=mix(1.,.12,fMapa)*vAo; clearcoatSpecularIndirect*=mix(1.,.25,fMapa)*vAo;
  #endif
}`)
      .replace('#include <opaque_fragment>', `
{
  // luz que percorre a escultura na abertura
  float v=vCm.x*.72+vCm.y*.42+vCm.z*.10-mix(-19.,19.,uVarre);
  outgoingLight+=diffuseColor.rgb*vec3(1.,.80,.55)*exp(-v*v*.075)*step(0.,uVarre)*(1.-fMapa)*.85*saturate(dot(normal,geometryViewDir));
  // regiao escolhida recebe champagne; o restante recua um pouco
  float vol=.35+.65*saturate(dot(normal,geometryViewDir));
  outgoingLight*=1.-uSel*.17*(1.-fReg)*(1.-fMapa*.5);
  outgoingLight=mix(outgoingLight,outgoingLight*vec3(1.10,.985,.80)+vec3(.050,.034,.012)*vol,fReg*(1.-fMapa));
  outgoingLight+=vec3(.36,.185,.065)*fReg*vol*fMapa*.40;
  outgoingLight+=vec3(1.75,1.02,.42)*fBorda*(.35+.65*vol);
}
#include <opaque_fragment>`)
      .replace('#include <dithering_fragment>', `
{
  vec3 fb=fundo(gl_FragCoord.xy);
  // o busto se dissolve na penumbra, sem corte aparente
  float base=smoothstep(-16.6,-8.2,vCm.y+.030*vCm.x*vCm.x*-.55);
  float surge=smoothstep(0.,1.,uAparece*1.7-(.5-vCm.x*.022-vCm.y*.018));
  gl_FragColor.rgb=mix(fb,gl_FragColor.rgb*mix(.55,1.,base),base*clamp(surge,0.,1.));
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

  /* ---------- recursos ---------- */
  const carrega = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  // uma segunda tentativa cobre oscilacoes curtas de rede antes da versao ilustrada
  const insiste = f => f().catch(() => new Promise(ok => setTimeout(ok, 700)).then(f));
  const pega = (u, t) => insiste(() => fetch(base + u).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r[t](); }));
  let glb, mapa, bruto;
  try {
    [glb, mapa, bruto] = await Promise.all([insiste(() => carrega.loadAsync(base + 'escultura.glb')), pega('mapa.json', 'json'), pega('mapa.bin', 'arrayBuffer')]);
  } catch (e) { descarte.forEach(d => d.dispose()); rende.dispose(); throw e; }

  glb.scene.updateMatrixWorld(true);
  glb.scene.traverse(o => {
    if (!o.isMesh) return;
    const tipo = ['pele', 'cab', 'fio'].find(t => (o.name + '|' + (o.parent?.name || '')).includes(t)), g = guarda(o.geometry);
    // devolve a posicao para centimetros: as mascaras e a onda trabalham nessa escala
    const p = g.attributes.position, v = new Vector3(), a = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).toArray(a, i * 3);
    g.setAttribute('position', new BufferAttribute(a, 3));
    if (tipo === 'cab') { // direcao transversal ao fio, para o relevo dos fios
      const uv = g.attributes.uv, ix = g.index.array, c = new Float32Array(p.count * 3), e1 = new Vector3(), e2 = new Vector3(), q = new Vector3();
      for (let i = 0; i < ix.length; i += 3) {
        const [x, y, z] = [ix[i], ix[i + 1], ix[i + 2]];
        e1.fromArray(a, y * 3).sub(q.fromArray(a, x * 3)); e2.fromArray(a, z * 3).sub(q);
        const u1 = uv.getX(y) - uv.getX(x), u2 = uv.getX(z) - uv.getX(x), v1 = uv.getY(y) - uv.getY(x), v2 = uv.getY(z) - uv.getY(x), det = u1 * v2 - u2 * v1;
        if (Math.abs(u1) > .5 || Math.abs(u2) > .5 || !det) continue;
        e1.multiplyScalar(v2).addScaledVector(e2, -v1).multiplyScalar(Math.sign(det)).normalize();
        for (const k of [x, y, z]) { c[k * 3] += e1.x; c[k * 3 + 1] += e1.y; c[k * 3 + 2] += e1.z; }
      }
      g.setAttribute('corre', new BufferAttribute(c, 3));
    }
    g.computeBoundingSphere();
    const m = new Mesh(g, porcelana(tipo));
    m.name = tipo; m.castShadow = tipo !== 'fio'; m.receiveShadow = tipo !== 'fio'; peca.add(m);
    o.material.dispose();
  });

  // globos atras das palpebras: nenhuma fresta deixa ver o fundo
  {
    const g = guarda(new SphereGeometry(1.16, 32, 24)), m = porcelana('fio');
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
uniform vec2 uTela; uniform float uPx; uniform float uRegiao[8]; uniform float uTraco;
varying float vA; varying float vL; varying float vT; varying float vR; varying vec3 vCm; varying float vF; varying float vM;
void main(){
  vec3 e=normal*.045; mat4 M=projectionMatrix*modelViewMatrix;
  vec4 c=M*vec4(position+e,1.),a=M*vec4(ant+e,1.),b=M*vec4(prox+e,1.);
  vec2 d=(b.xy/b.w-a.xy/a.w)*uTela; d=length(d)>1e-5?normalize(d):vec2(1.,0.);
  float r=0.; for(int i=0;i<8;i++) if(abs(reg.x-float(i))<.5) r=uRegiao[i];
  float q=frente(position);
  float larg=(inf.z<.5?.62:.85)+r*.55;
  c.xy+=vec2(-d.y,d.x)*inf.x*(larg*.5+.75)*uPx*2./uTela*c.w;
  gl_Position=c;
  vec3 nv=normalize(normalMatrix*normal), vv=normalize(-(modelViewMatrix*vec4(position,1.)).xyz);
  float face=smoothstep(.04,.42,dot(nv,vv));
  float ponta=smoothstep(0.,.06,inf.y)*smoothstep(1.,.94,inf.y);
  float m=smoothstep(-.6,.6,q);
  float traco=smoothstep(inf.y-.12,inf.y+.02,uTraco*1.14);
  float nobre=step(.5,inf.z)*(abs(reg.x-1.)<.5||abs(reg.x-4.)<.5||abs(reg.x-5.)<.5?1.:0.);
  float mapa=(inf.z<.5?.50:.78*nobre)*m; vM=m;
  vA=face*ponta*max(mapa*(1.+.55*r),r*.95*traco);
  vF=exp(-abs(q)*.55)*step(.001,uModo)*step(uModo,.999);
  vL=inf.x*(larg*.5+.75); vT=inf.y+reg.y; vR=r; vCm=position; larg*=1.;
}`,
      fragmentShader: `uniform float uTempo; uniform float uAparece; uniform float uModo;
varying float vA; varying float vL; varying float vT; varying float vR; varying vec3 vCm; varying float vF; varying float vM;
void main(){
  float a=vA*(1.-smoothstep(.12,1.05,abs(vL)));
  float pulso=pow(.5+.5*sin((vT-uTempo*.055)*6.2832),22.)*uModo;
  vec3 c=mix(vec3(.86,.60,.33),vec3(1.,.83,.56),clamp(vR+pulso,0.,1.));
  c=mix(vec3(.66,.36,.12),c,vM);
  a*=smoothstep(-15.5,-9.,vCm.y)*uAparece;
  gl_FragColor=vec4(c*(1.+pulso*.9+vF*1.6),a);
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
 vA=smoothstep(.05,.4,dot(normalize(normalMatrix*normal),normalize(-mv.xyz)))*smoothstep(0.,2.5,frente(position)); gl_PointSize=uPx*7.; }`,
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
  let W = 1, H = 1, dpr = 1, teto = Math.min(devicePixelRatio || 1, fraco ? 1.75 : 2), soma = 0, quadros = 0, ajuste = 1, distBase = 1;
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
    distBase = Math.max(dv, dh);
    al.ox = margem.direita / 2; al.oy = (margem.baixo - margem.topo) / 2;
    if (!rodando || reduzido) { at.ox = al.ox; at.oy = al.oy; }
  }
  const mola = (k, dt) => 1 - Math.exp(-k * dt);
  const tmp = new Vector3();

  function posiciona() {
    peca.rotation.set(at.pitch, at.yaw, 0, 'XYZ');
    const zoom = at.d / CASA.d * distBase;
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
      const s = saida[i]; s.x = (tmp.x + 1) / 2 * W; s.y = (1 - tmp.y) / 2 * H; s.v = suave(.25, .8, visivel(i)) * suave(reduzido ? 0 : 2.2, reduzido ? .01 : 3.2, abertura);
    });
    return saida;
  }
  function passo(dt, seco) {
    const m = (a, k) => seco ? 1 : mola(k, dt);
    abertura += dt; U.uTempo.value += reduzido ? 0 : dt;
    U.uAparece.value = reduzido ? 1 : suave(.1, 2.6, abertura);
    U.uVarre.value = reduzido || abertura > 3.9 ? -1 : suave(.7, 3.9, abertura) * 1.0;
    if (!preso && !seco) { // inercia com atrito
      al.yaw += velY * dt; al.pitch = prende(al.pitch + velX * dt, -.46, .46);
      const at_ = Math.exp(-2.9 * dt); velY *= at_; velX *= at_;
      ocioso += dt;
    }
    let ambienteY = 0, ambienteX = 0;
    if (!reduzido) { const f = suave(1.2, 4, ocioso); ambienteY = Math.sin(U.uTempo.value * .32) * .032 * f; ambienteX = Math.sin(U.uTempo.value * .23 + 1) * .010 * f; }
    const kr = preso ? 22 : (abertura < 3.6 ? 1.35 : 3.6);
    at.yaw += (al.yaw + ambienteY - at.yaw) * m(0, kr); at.pitch += (al.pitch + ambienteX - at.pitch) * m(0, kr);
    at.d += (al.d - at.d) * m(0, abertura < 3.6 ? 1.5 : 3.4); at.ox += (al.ox - at.ox) * m(0, 5); at.oy += (al.oy - at.oy) * m(0, 5);
    // foco acompanha o ponto ja girado, com o angulo deste quadro
    peca.rotation.set(at.pitch, at.yaw, 0, 'XYZ');
    if (regiao >= 0) { tmp.copy(pinos[regiao]).applyEuler(peca.rotation); focoAlvo.copy(CENTRO).lerp(tmp, al.foco); focoAlvo.z = CENTRO.z; } else focoAlvo.copy(CENTRO);
    foco.lerp(focoAlvo, m(0, 3.6));
    for (let i = 0; i < 8; i++) pesos[i] += ((i === regiao ? 1 : 0) - pesos[i]) * m(0, i === regiao ? 3.2 : 5);
    at.sel += ((regiao >= 0 ? 1 : 0) - at.sel) * m(0, 3); U.uSel.value = at.sel;
    U.uRa.value.fromArray(pesos, 0); U.uRb.value.fromArray(pesos, 4);
    traco = seco ? 1 : Math.min(1, traco + dt / 1.5); mLinha.regs.uRegiao.value.set(pesos); mLinha.regs.uTraco.value = suave(0, 1, traco);
    if (modoT < 1) modoT = seco ? 1 : Math.min(1, modoT + dt / 2.5);
    const e = modoT * modoT * (3 - 2 * modoT); U.uModo.value = modo ? e : 1 - e; U.uFundoModo.value = U.uModo.value;
    cena.environmentIntensity = .47 + .06 * U.uModo.value;
  }
  function quadro(agora) {
    rafId = 0;
    if (!rodando || !vivo) return;
    const bruta = (agora - antes) / 1000 || .016, dt = Math.min(.05, bruta); antes = agora;
    if (!reduzido || sujo) {
      passo(dt, reduzido); posiciona(); rende.render(cena, camera); aoQuadro(projeta(), regiao); sujo = false;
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
      if (!reduzido) { at.yaw -= 46 * G; at.d = CASA.d * 1.16; } else at.d = CASA.d;
      toca();
    },
    escolher(slug) {
      const i = ORDEM.indexOf(slug); if (i < 0) return api.visaoCompleta();
      const v = VISTAS[slug]; regiao = i; velX = velY = 0; ocioso = 0; traco = 0; abertura = Math.max(abertura, reduzido ? 9 : 3.2);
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
  if (rende.compileAsync) await rende.compileAsync(cena, camera).catch(() => {});
  return api;
}
