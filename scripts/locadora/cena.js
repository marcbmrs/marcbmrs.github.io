/* A locadora em 3D: fachada à noite, porta, corredor e a prateleira de lançamentos.
   Tudo é modelado aqui, sem arquivos de modelo. 1 unidade = 1 metro
   (as fitas são um pouco maiores que as reais para aparecerem bem). */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { FRENTE, TELA } from "./capas.js";

const FITA = { w: .175, h: .30, d: .045 };
const FOV = 38, TAN = Math.tan((FOV / 2) * Math.PI / 180);
const FUNDO = -6.2, FRENTE_EST = -5.93, EST_X = 0, EST_W = 3.0;
const LINHAS = [.1, .5, .9, 1.3];
const TOPO_EST = 1.7, PLACA = .17;

const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const trecho = (t, a, b) => lim((t - a) / (b - a));
const suave = (x) => x * x * (3 - 2 * x);
const entraSai = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const sai = (x) => 1 - Math.pow(1 - x, 4);
const mistura = (a, b, t) => a + (b - a) * t;

function sorteio(semente) {
  let s = semente;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}

function textura(w, h, desenha, rep) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  desenha(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}

export function criarCena(canvas, fitasDados, { calmo, cores: K }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  let dpr = Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.75 : 2);

  const cena = new THREE.Scene();
  cena.background = new THREE.Color("#050d19");
  const pm = new THREE.PMREMGenerator(renderer);
  cena.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  cena.environmentIntensity = .42;
  const camera = new THREE.PerspectiveCamera(FOV, 1, .05, 60);

  const mat = (o) => new THREE.MeshStandardMaterial({ roughness: .7, ...o });
  const caixa = (w, h, d, m, x, y, z, pai = cena) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z); pai.add(o); return o;
  };
  const plano = (w, h, m, x, y, z, pai = cena) => {
    const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    o.position.set(x, y, z); pai.add(o); return o;
  };

  /* ---------- Luzes ---------- */
  const ceu = new THREE.HemisphereLight("#dfe9f7", "#4a4640", .9);
  cena.add(ceu);
  const geral = new THREE.DirectionalLight("#fff6ea", 1.5);
  geral.position.set(-2.2, 3.2, 3); geral.target.position.set(1, 1, -6);
  cena.add(geral, geral.target);
  const foco = new THREE.SpotLight("#fff0da", 22, 6, .78, .7, 1.6);
  foco.position.set(.7, 2.92, -4.3); foco.target.position.set(1.35, .9, FUNDO);
  foco.castShadow = true; foco.shadow.mapSize.set(1024, 1024); foco.shadow.bias = -.0006; foco.shadow.radius = 5;
  cena.add(foco, foco.target);
  const vitrine = new THREE.PointLight("#ffd9a6", 0, 7, 1.5);
  vitrine.position.set(0, 2.1, -.9); cena.add(vitrine);
  const neonLuz = new THREE.PointLight(K.luzNeon, 0, 9, 1.4);
  neonLuz.position.set(0, 3.0, 1.15); cena.add(neonLuz);
  const poste = new THREE.PointLight("#ffbe7a", 5, 12, 1.5);
  poste.position.set(-5.2, 4.6, 3.6); cena.add(poste);

  /* ---------- Rua e fachada ---------- */
  const rua = new THREE.Group(); cena.add(rua);

  const pastilha = textura(512, 512, (g, w, h) => {
    const r = sorteio(7), n = 16, s = w / n;
    g.fillStyle = "#0a1726"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const k = r();
      g.fillStyle = K.pastilha[k < .62 ? 0 : k < .86 ? 1 : k < .95 ? 2 : 3];
      g.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
      g.fillStyle = "rgba(255,255,255,.07)"; g.fillRect(i * s + 2, j * s + 2, s - 4, 5);
    }
  }, [1, 1]);
  const reboco = textura(512, 512, (g, w, h) => {
    const r = sorteio(3);
    g.fillStyle = K.reboco; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { g.fillStyle = r() < .5 ? "rgba(255,255,255,.025)" : "rgba(0,0,0,.05)"; g.fillRect(r() * w, r() * h, 2 + r() * 9, 1 + r() * 3); }
  }, [.5, .5]);

  const parede = new THREE.Shape();
  parede.moveTo(-11, 0); parede.lineTo(11, 0); parede.lineTo(11, 5.2); parede.lineTo(-11, 5.2); parede.closePath();
  const vao = (x0, y0, x1, y1) => { const p = new THREE.Path(); p.moveTo(x0, y0); p.lineTo(x1, y0); p.lineTo(x1, y1); p.lineTo(x0, y1); p.closePath(); parede.holes.push(p); };
  vao(-3.3, .78, -.92, 2.35); vao(.92, .78, 3.3, 2.35); vao(-.62, .001, .62, 2.35);
  const fachada = new THREE.Mesh(new THREE.ExtrudeGeometry(parede, { depth: .2, bevelEnabled: false }), mat({ map: reboco, roughness: .92 }));
  fachada.position.z = -.2; rua.add(fachada);
  caixa(22, .14, .4, mat({ color: K.cornija }), 0, 5.2, 0, rua);

  const azul = mat({ map: pastilha, roughness: .28 });
  for (const [x0, x1] of [[-11, -.7], [.7, 11]]) {
    const g = new THREE.BoxGeometry(x1 - x0, .74, .05), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0), uv.getY(i) * .74);
    const m = new THREE.Mesh(g, azul); m.position.set((x0 + x1) / 2, .37, .02); rua.add(m);
  }

  const aluminio = mat({ color: "#c9d3dd", metalness: .85, roughness: .34 });
  const moldura = (x0, y0, x1, y1, e = .05, pai = rua) => {
    caixa(x1 - x0 + e, e, .1, aluminio, (x0 + x1) / 2, y1, 0, pai); caixa(x1 - x0 + e, e, .1, aluminio, (x0 + x1) / 2, y0, 0, pai);
    caixa(e, y1 - y0, .1, aluminio, x0, (y0 + y1) / 2, 0, pai); caixa(e, y1 - y0, .1, aluminio, x1, (y0 + y1) / 2, 0, pai);
  };
  moldura(-3.3, .78, -.92, 2.35); moldura(.92, .78, 3.3, 2.35); moldura(-.62, 0, .62, 2.35, .07);
  const vidro = new THREE.MeshStandardMaterial({ color: "#9fd0e6", transparent: true, opacity: .1, roughness: .05, metalness: .2, depthWrite: false });
  plano(2.38, 1.57, vidro, -2.11, 1.565, .01, rua); plano(2.38, 1.57, vidro, 2.11, 1.565, .01, rua);

  /* Porta de vidro com a plaquinha que vira */
  const porta = new THREE.Group(); porta.position.set(-.58, 0, -.03); rua.add(porta);
  const pw = 1.16, ph = 2.28;
  [[pw / 2, .06, pw, .12], [pw / 2, ph, pw, .09], [.035, ph / 2, .07, ph], [pw - .035, ph / 2, .07, ph]].forEach(([x, y, w, h]) => caixa(w, h, .05, aluminio, x, y, 0, porta));
  plano(pw, ph, vidro, pw / 2, ph / 2, 0, porta);
  caixa(.03, .5, .05, mat({ color: K.puxador, metalness: .4, roughness: .3 }), pw - .12, 1.08, .06, porta);
  const placa = new THREE.Group(); placa.position.set(pw / 2, 1.52, .05); porta.add(placa);
  const dizer = (txt, fundo, cor) => new THREE.MeshStandardMaterial({ roughness: .5, map: textura(512, 224, (g, w, h) => {
    g.fillStyle = fundo; g.fillRect(0, 0, w, h); g.strokeStyle = cor; g.lineWidth = 8; g.strokeRect(16, 16, w - 32, h - 32);
    g.fillStyle = cor; g.font = '800 98px "Manrope"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, h / 2 + 6);
  }) });
  plano(.5, .22, dizer("Fechado", "#f4efe4", "#a12a1b"), 0, 0, .006, placa);
  plano(.5, .22, dizer("Aberto", ...K.aberto), 0, 0, -.006, placa).rotation.y = Math.PI;

  /* Letreiro de neon */
  const letreiro = new THREE.Group(); letreiro.position.set(0, 3.2, 0); rua.add(letreiro);
  caixa(4.5, 1.18, .16, mat({ color: K.painel, roughness: .5 }), 0, 0, .08, letreiro);
  moldura(-2.25, -.59, 2.25, .59, .05, letreiro);
  letreiro.children.slice(-4).forEach((o) => { o.position.z = .15; });
  const marca = new Path2D("M43 112V56c0-5.5 6.7-8.2 10.5-4.3L82 80l28.5-28.3C114.3 47.8 121 50.5 121 56v38c0 2.7-1.1 5.2-3 7.1l-25.5 24.9");
  const neon = (aceso) => textura(2048, 512, (g, w, h) => {
    const tubo = (fn, cor, brilho) => {
      if (aceso) { for (const b of [70, 34, 14]) { g.shadowColor = brilho; g.shadowBlur = b; fn(brilho, 1.25); } g.shadowBlur = 6; fn(cor, 1); g.shadowBlur = 0; fn("#ffffff", .42); } else fn("#51657c", 1);
    };
    const simbolo = (cor, e) => { g.save(); g.translate(170, 96); g.scale(2.75, 2.75); g.translate(-22, -36); g.strokeStyle = cor; g.lineWidth = 7 * e; g.lineCap = g.lineJoin = "round"; g.stroke(marca); g.restore(); };
    const ponto = (cor, e) => { g.strokeStyle = cor; g.lineWidth = 15 * e; g.beginPath(); g.arc(228, 342, 15, 0, 7); g.stroke(); };
    const nome = (cor, e) => { g.font = '400 238px "Tilt Neon"'; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.lineJoin = "round"; g.fillStyle = g.strokeStyle = cor; g.lineWidth = 5 * e; g.fillText("Marcos Dev", 590, 268); if (e > 1) g.strokeText("Marcos Dev", 590, 268); };
    const sub = (cor, e) => { g.font = '400 112px "Tilt Neon"'; g.fillStyle = g.strokeStyle = cor; g.lineWidth = 3 * e; g.fillText("locadora de sites", 600, 424); };
    tubo(simbolo, ...K.neon); tubo(ponto, ...K.neonPonto); tubo(nome, ...K.neonNome); tubo(sub, ...K.neon);
  });
  const apagado = new THREE.MeshBasicMaterial({ map: neon(false), transparent: true, opacity: .7, depthWrite: false });
  const aceso = new THREE.MeshBasicMaterial({ map: neon(true), transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  plano(4.4, 1.1, apagado, 0, 0, .168, letreiro); plano(4.4, 1.1, aceso, 0, 0, .19, letreiro);

  /* Calçada molhada: o reflexo é uma luz pintada no chão */
  const ladrilho = textura(512, 512, (g, w, h) => {
    const r = sorteio(11), n = 4, s = w / n;
    g.fillStyle = "#1b2531"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const v = 44 + r() * 16; g.fillStyle = `rgb(${v - 4},${v + 4},${v + 15})`; g.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
      g.fillStyle = "rgba(0,0,0,.22)"; for (let k = 1; k < 4; k++) { g.fillRect(i * s + 3, j * s + k * s / 4, s - 6, 4); g.fillRect(i * s + k * s / 4, j * s + 3, 4, s - 6); }
    }
  }, [14, 9]);
  const calcada = plano(22, 14, mat({ map: ladrilho, roughness: .42 }), 0, 0, 7, rua); calcada.rotation.x = -Math.PI / 2;
  const borrao = (cor) => textura(256, 256, (g, w, h) => {
    const d = g.createRadialGradient(w / 2, 0, 0, w / 2, 0, h); d.addColorStop(0, cor); d.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = d; g.fillRect(0, 0, w, h);
  });
  const reflexo = (cor, w, p, x) => { const m = new THREE.MeshBasicMaterial({ map: borrao(cor), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }); const o = plano(w, p, m, x, .006, p / 2 + .06, rua); o.rotation.x = -Math.PI / 2; return m; };
  const refNeon = reflexo(K.reflexo, 4.8, 5.2, 0);
  const refLuz = [reflexo("rgba(255,205,140,.8)", 2.7, 2.6, -2.1), reflexo("rgba(255,205,140,.8)", 2.7, 2.6, 2.1), reflexo("rgba(255,215,160,.9)", 1.4, 3, 0)];

  /* ---------- Loja por dentro ---------- */
  const loja = new THREE.Group(); cena.add(loja);
  const piso = textura(512, 512, (g, w, h) => {
    const r = sorteio(5);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = K.piso[(i + j + 1) % 2]; g.fillRect(i * w / 2, j * h / 2, w / 2, h / 2); }
    for (let i = 0; i < 1500; i++) { g.fillStyle = r() < .5 ? "rgba(255,255,255,.12)" : "rgba(10,25,50,.10)"; g.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 3); }
  }, [8.5, 7.8]);
  const chao = plano(6.8, 6.2, mat({ map: piso, roughness: .36 }), 0, 0, -3.1, loja); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true;
  const tinta = mat({ color: K.parede, roughness: .95 });
  const fundo = plano(6.8, 3.05, tinta, 0, 1.525, FUNDO, loja); fundo.receiveShadow = true;
  const esq = plano(6.2, 3.05, tinta, -3.4, 1.525, -3.1, loja); esq.rotation.y = Math.PI / 2;
  const dir = plano(6.2, 3.05, tinta, 3.4, 1.525, -3.1, loja); dir.rotation.y = -Math.PI / 2;
  const teto = plano(6.8, 6.2, mat({ color: K.teto, roughness: 1 }), 0, 3.05, -3.1, loja); teto.rotation.x = Math.PI / 2;
  /* Faixas pintadas que correm pelas paredes, como nas lojas dos anos 90 */
  const faixasFundo = [];
  [[K.faixas[0], 2.62, .12], [K.faixas[1], 2.46, .07], [K.faixas[2], 2.36, .035]].forEach(([c, y, h]) => {
    const m = mat({ color: c, roughness: .8 });
    const mf = m.clone(); mf.transparent = true; faixasFundo.push(mf);
    plano(6.8, h, mf, 0, y, FUNDO + .004, loja);
    plano(6.2, h, m, -3.396, y, -3.1, loja).rotation.y = Math.PI / 2;
    plano(6.2, h, m, 3.396, y, -3.1, loja).rotation.y = -Math.PI / 2;
  });
  const lampadas = [];
  for (const x of [-1.6, 1.6]) for (const z of [-1.4, -3.2, -5]) {
    const m = new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false });
    caixa(.34, .07, 1.3, m, x, 3.0, z, loja); lampadas.push(m);
  }

  const marinho = mat({ color: K.movel, roughness: .5 });
  const prateleira = mat({ color: K.tabua, roughness: .6 });
  const friso = mat({ color: K.friso, roughness: .6 });

  /* Fitas de lombada: três estampas, muitas cores, poucas chamadas de desenho */
  const cores = K.acervo;
  const estampas = [0, 1, 2].map((k) => textura(64, 400, (g, w, h) => {
    g.fillStyle = "#15171b"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#fff"; g.fillRect(6, 9, w - 12, h - 18);
    g.fillStyle = "rgba(0,0,0,.7)";
    if (k === 0) { g.fillRect(18, 60, 28, 210); g.fillRect(12, 330, 40, 34); }
    if (k === 1) { g.fillRect(0, 34, w, 12); g.fillRect(24, 80, 16, 240); g.fillRect(0, 352, w, 12); }
    if (k === 2) { g.fillRect(10, 40, 44, 60); g.fillRect(22, 130, 10, 190); g.fillRect(38, 130, 6, 140); }
  }));
  const lombadas = [[], [], []];
  const rnd = sorteio(42);
  const encher = (x0, x1, y, z, eixo) => {
    let x = x0;
    while (x < x1 - .046) {
      if (rnd() < .045) { x += .05 + rnd() * .07; continue; }
      const inclina = rnd() < .06 ? (rnd() - .5) * .2 : 0;
      lombadas[Math.floor(rnd() * 3)].push({ a: x + .023, y: y + .15, z: z + (rnd() - .5) * .016, eixo, inclina, cor: cores[Math.floor(rnd() * cores.length)] });
      x += .0475;
    }
  };

  /* Gôndolas do corredor */
  for (const lado of [-1, 1]) {
    const gx = lado * 1.78;
    for (const y of [.02, .42, .82, 1.22, 1.62]) caixa(.46, .03, 2.9, prateleira, gx, y + .015, -2.85, loja);
    caixa(.03, 1.66, 2.9, marinho, gx, .83, -2.85, loja);
    for (const z of [-1.4, -4.3]) caixa(.5, 1.72, .05, marinho, gx, .86, z, loja);
    for (const y of [.05, .45, .85, 1.25]) encher(1.45, 4.25, y, gx - lado * .115, -lado);
  }

  /* Estante dos lançamentos */
  const est = new THREE.Group(); loja.add(est);
  const meio = EST_X + EST_W / 2;
  const liga = (o) => { o.castShadow = o.receiveShadow = true; return o; };
  liga(caixa(EST_W, TOPO_EST + PLACA, .02, marinho, meio, (TOPO_EST + PLACA) / 2, FUNDO + .012, est));
  for (const x of [EST_X, EST_X + EST_W]) liga(caixa(.04, TOPO_EST + PLACA, .3, marinho, x, (TOPO_EST + PLACA) / 2, FUNDO + .15, est));
  for (const y of [...LINHAS, TOPO_EST]) {
    liga(caixa(EST_W, .03, .27, prateleira, meio, y - .015, FUNDO + .145, est));
    caixa(EST_W, .036, .012, friso, meio, y - .016, FUNDO + .286, est);
  }
  caixa(EST_W, .085, .28, marinho, meio, .042, FUNDO + .145, est);
  const testeira = new THREE.MeshStandardMaterial({ roughness: .6, map: textura(2048, 116, (g, w, h) => {
    g.fillStyle = K.placa[0]; g.fillRect(0, 0, w, h);
    g.fillStyle = K.placa[1]; g.font = '800 74px "Manrope"'; g.textBaseline = "middle"; g.textAlign = "left";
    for (const x of [48, 1072]) g.fillText("Lançamentos", x, h / 2 + 5);
  }) });
  caixa(EST_W, PLACA, .05, marinho, meio, TOPO_EST + PLACA / 2, FUNDO + .27, est);
  plano(EST_W, PLACA, testeira, meio, TOPO_EST + PLACA / 2, FUNDO + .297, est);
  encher(EST_X + .05, EST_X + EST_W - .05, LINHAS[0], FUNDO + .16, 0);
  encher(EST_X + .05, EST_X + EST_W - .05, LINHAS[1], FUNDO + .16, 0);

  /* ---------- Fitas com capa ---------- */
  const geoFita = new RoundedBoxGeometry(FITA.w, FITA.h, FITA.d, 3, .0035);
  const plastico = new THREE.MeshPhysicalMaterial({ color: "#10151c", roughness: .35, clearcoat: .8, clearcoatRoughness: .2 });
  const fitas = fitasDados.map((dado, i) => {
    const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; };
    const capa = (c, verso) => new THREE.MeshPhysicalMaterial({ map: tex(c), color: verso ? "#b9b9b9" : "#dedede", roughness: .62, clearcoat: verso ? .22 : .7, clearcoatRoughness: .16, envMapIntensity: verso ? .5 : .85 });
    const ms = [plastico, capa(dado.lombada), plastico, plastico, capa(dado.frente), capa(dado.verso, true)];
    const malha = new THREE.Mesh(geoFita, ms);
    malha.castShadow = true; malha.userData.i = i;
    const reais = i < 5, col = reais ? i : i - 5;
    const casa = new THREE.Vector3(EST_X + .2 + col * .27, LINHAS[reais ? 3 : 2] + FITA.h / 2 + .002, FUNDO + .215);
    loja.add(malha);
    return { malha, casa, p: 0, alvo: 0, giro: 0, giroAlvo: 0, inclina: 0, texturas: [ms[1].map, ms[4].map, ms[5].map] };
  });
  /* Vídeo do site no celular do verso: uma tela fina sobre a fita, para não reenviar o verso inteiro a cada quadro. */
  const geoTela = (() => {
    const { w: cw, h: ch } = FRENTE, lw = TELA.w / cw * FITA.w, lh = TELA.h / ch * FITA.h, r = TELA.r / cw * FITA.w, a = lw / 2, b = lh / 2;
    const s = new THREE.Shape();
    s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2);
    s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5);
    const g = new THREE.ShapeGeometry(s, 8), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / lw + .5, p.getY(i) / lh + .5);
    return g;
  })();
  function passarVideo(i, video) {
    const f = fitas[i];
    if (f.video === video) return;
    const t = new THREE.VideoTexture(video); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    f.tela = new THREE.Mesh(geoTela, new THREE.MeshBasicMaterial({ map: t, toneMapped: false, transparent: true, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    f.tela.position.set((.5 - (TELA.x + TELA.w / 2) / FRENTE.w) * FITA.w, (.5 - (TELA.y + TELA.h / 2) / FRENTE.h) * FITA.h, -FITA.d / 2 - .0004);
    f.tela.rotation.y = Math.PI; f.tela.visible = false; f.video = video; f.malha.add(f.tela);
  }
  /* A tela acende sobre a imagem parada só depois que o vídeo tem quadro para mostrar. */
  function projetar(f, dt) {
    if (f.tela.material.opacity < 1 && f.video.readyState >= 2 && f.video.currentTime > 0) { f.tela.visible = true; f.tela.material.opacity = Math.min(1, f.tela.material.opacity + dt / .4); }
  }
  const sombraM = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0, map: textura(256, 256, (g, w, h) => {
    const d = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); d.addColorStop(0, `rgba(${K.sombra},.95)`); d.addColorStop(.45, `rgba(${K.sombra},.62)`); d.addColorStop(1, `rgba(${K.sombra},0)`);
    g.fillStyle = d; g.fillRect(0, 0, w, h);
  }) });
  const sombra = plano(1, 1, sombraM, 0, 0, 0, loja);
  encher(EST_X + .2 + 5 * .27 - .06, EST_X + EST_W - .05, LINHAS[3], FUNDO + .16, 0);
  encher(EST_X + .2 + 4 * .27 - .06, EST_X + EST_W - .05, LINHAS[2], FUNDO + .16, 0);

  const geoLomb = new THREE.BoxGeometry(.044, .3, .175), aux = new THREE.Object3D(), corAux = new THREE.Color();
  lombadas.forEach((lista, k) => {
    const inst = new THREE.InstancedMesh(geoLomb, mat({ map: estampas[k], roughness: .5 }), lista.length);
    lista.forEach((l, i) => {
      if (l.eixo) { aux.position.set(l.z, l.y, -l.a); aux.rotation.set(0, l.eixo * Math.PI / 2, 0); } else { aux.position.set(l.a, l.y, l.z); aux.rotation.set(0, 0, l.inclina * .5); }
      aux.updateMatrix(); inst.setMatrixAt(i, aux.matrix); inst.setColorAt(i, corAux.set(l.cor));
    });
    inst.castShadow = inst.receiveShadow = true; loja.add(inst);
  });

  /* Cartazes pendurados na vitrine */
  [[-2.75, 0], [-2.1, 4], [-1.45, 5], [1.45, 2], [2.1, 6], [2.75, 3]].forEach(([x, i]) => {
    const f = fitas[i]; if (!f) return;
    plano(.52, .89, new THREE.MeshStandardMaterial({ map: f.texturas[1], roughness: .6, emissive: "#ffffff", emissiveMap: f.texturas[1], emissiveIntensity: .32 }), x, 1.6, -.06, rua);
  });

  /* ---------- Enquadramento: o HTML manda, a câmera obedece ---------- */
  let placaPx = 0, W = 1, H = 1, palco = { x: 0, y: 0, w: 1, h: 1 }, empilhado = false;
  const fim = { pos: new THREE.Vector3(), olhar: new THREE.Vector3() };
  const ini = { pos: new THREE.Vector3(), olhar: new THREE.Vector3() };
  let trilho;

  let preparada = false;
  function medir(novo) {
    const mudou = novo.W !== W || novo.H !== H;
    ({ W, H, palco, empilhado } = novo);
    if (mudou) { renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); }
    camera.aspect = W / H; camera.updateProjectionMatrix();
    const altura = empilhado ? lim((1.22 / Math.min(W, 560)) * H, 1.6, 3.3) : 1.88;
    const mpp = altura / H, dist = altura / (2 * TAN);
    const ancora = empilhado ? { x: EST_X, y: TOPO_EST + PLACA, px: W < 620 ? -3 : 16, py: palco.y - 2 } : { x: EST_X, y: TOPO_EST + PLACA, px: palco.x + palco.w * .03, py: 78 };
    fim.pos.set(ancora.x - (ancora.px - W / 2) * mpp, ancora.y + (ancora.py - H / 2) * mpp, FRENTE_EST + dist);
    placaPx = PLACA / mpp + 4;
    fim.olhar.set(fim.pos.x, fim.pos.y, FUNDO);
    const larg = 5.8, d0 = lim(larg / (2 * TAN * camera.aspect), 6.6, 15);
    ini.pos.set(W > H ? -.9 : 0, 1.5, d0); ini.olhar.set(0, W > H ? 2.05 : 2.2, 0);
    trilho = new THREE.CatmullRomCurve3([ini.pos, new THREE.Vector3(0, 1.5, d0 * .42), new THREE.Vector3(0, 1.48, -.2), new THREE.Vector3(mistura(0, fim.pos.x, .35), 1.46, Math.min(-1.5, mistura(-.2, fim.pos.z, .6))), fim.pos], false, "catmullrom", .35);
    /* Mudar o tamanho apaga a tela: redesenha na hora para não piscar. */
    if (mudou && preparada) quadro(0, performance.now() / 1000);
  }

  /* ---------- Estado ---------- */
  let atual = 0, t = 99, aoFim = null, virada = false;
  const DUR = 6.2, ponteiro = { x: 0, y: 0, sx: 0, sy: 0 };
  let preso = false, velGiro = 0, zoom = 1, sombrasPend = 3;

  function escolher(i, ja) {
    fitas[atual].alvo = 0; fitas[atual].giroAlvo = 0;
    fitas[atual].giro = ((fitas[atual].giro + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    atual = i; virada = false;
    const f = fitas[i]; f.alvo = t < DUR ? 0 : 1; f.giroAlvo = 0;
    if (ja || calmo) { fitas.forEach((x) => { x.p = x.alvo; x.giro = x.giroAlvo; }); }
  }
  function virar() { const f = fitas[atual]; f.giroAlvo = Math.round(f.giroAlvo / Math.PI) * Math.PI + Math.PI; if (calmo) f.giro = f.giroAlvo; virada = Math.abs(Math.round(f.giroAlvo / Math.PI)) % 2 === 1; return virada; }
  function segurar() { preso = true; velGiro = 0; }
  function arrastar(dx, dy) { const f = fitas[atual]; f.giro += dx * .011; f.giroAlvo = f.giro; velGiro = dx * .011; f.inclina = lim(f.inclina + dy * .004, -.5, .5); }
  function soltar() { preso = false; const f = fitas[atual]; f.giroAlvo = Math.round((f.giro + velGiro * 9) / Math.PI) * Math.PI; virada = Math.abs(Math.round(f.giroAlvo / Math.PI)) % 2 === 1; return virada; }

  const raio = new THREE.Raycaster(), pt = new THREE.Vector2();
  function fitaEm(px, py) {
    pt.set((px / W) * 2 - 1, -(py / H) * 2 + 1); raio.setFromCamera(pt, camera);
    const a = raio.intersectObjects(fitas.map((f) => f.malha), false)[0];
    return a ? a.object.userData.i : -1;
  }

  const olho = new THREE.Vector3(), alvoV = new THREE.Vector3(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), focal = new THREE.Vector3();
  function bezier(a, b, c, e, r) { v1.lerpVectors(a, b, e); v2.lerpVectors(b, c, e); return r.lerpVectors(v1, v2, e); }
  const saida = new THREE.Vector3();

  /* Piscadas do neon e das lâmpadas antes de firmar */
  const pisca = (x, marcas) => { if (x <= 0) return 0; if (x >= 1) return 1; let v = 0; for (const [a, b, i] of marcas) if (x >= a && x < b) v = i; return v; };

  function quadro(dt, agora) {
    const abrindo = t < DUR;
    if (abrindo) { t += dt; if (t >= DUR * .8 && aoFim) { const f = aoFim; aoFim = null; f(); } }

    const nz = pisca(trecho(t, .5, 1.75), [[0, .08, .9], [.14, .2, .5], [.3, .36, 1], [.42, .62, .75], [.68, .72, .2], [.72, 1, .95]]);
    const lz = pisca(trecho(t, 1.35, 2.35), [[0, .1, .5], [.2, .3, .25], [.36, .5, .8], [.58, 1, .92]]);
    const dentro = suave(trecho(t, 3.3, 4.6));
    aceso.opacity = nz; refNeon.opacity = nz * .5; neonLuz.intensity = nz * 13;
    refLuz.forEach((m) => { m.opacity = lz * .5; });
    lampadas.forEach((m, i) => { m.color.setScalar(.12 + 1.05 * (lz > .9 ? 1 : lim(lz + (i % 2 ? -.2 : 0)))); });
    ceu.intensity = mistura(.1, 1.15, lz * mistura(.28, 1, dentro)); geral.intensity = 1.15 * dentro;
    foco.intensity = 11 * lz; vitrine.intensity = 10 * lz * (1 - dentro * .75);
    cena.environmentIntensity = mistura(.07, .46, lz * mistura(.3, 1, dentro));
    rua.visible = t < 5.2;
    placa.rotation.y = Math.PI * entraSai(trecho(t, 2.0, 2.65)); placa.rotation.z = Math.sin(t * 9) * .07 * (1 - trecho(t, 2.6, 3.6)) * trecho(t, 2, 2.3);
    porta.rotation.y = 1.62 * entraSai(trecho(t, 2.65, 3.7));

    const q = entraSai(trecho(t, 2.35, 5.75));
    if (q < 1) {
      trilho.getPointAt(q, olho);
      alvoV.copy(ini.olhar).lerp(v1.set(0, 1.42, -6), suave(trecho(q, .02, .4))).lerp(fim.olhar, suave(trecho(q, .45, 1)));
      if (t < 2.6) olho.x += Math.sin(t * .6) * .05;
    } else { olho.copy(fim.pos); alvoV.copy(fim.olhar); }
    const some = empilhado ? 1 - suave(trecho(q, .55, .9)) : 1;
    faixasFundo.forEach((m) => { m.opacity = some; m.visible = some > .01; });
    const calma = calmo ? 0 : suave(trecho(t, 5.4, 6.4));
    ponteiro.sx += (ponteiro.x - ponteiro.sx) * Math.min(1, dt * 4); ponteiro.sy += (ponteiro.y - ponteiro.sy) * Math.min(1, dt * 4);
    olho.x += ponteiro.sx * .05 * calma; olho.y -= ponteiro.sy * .03 * calma;
    camera.position.copy(olho); camera.lookAt(alvoV); camera.updateMatrixWorld();

    /* Onde a fita escolhida flutua: calculado a partir do espaço reservado no HTML */
    const util = palco.h - placaPx; zoom += ((virada && empilhado ? 1.24 : 1) - zoom) * Math.min(1, dt * 6);
    const altPx = zoom * Math.min(util * .93, (palco.w * .62) / (FITA.w / FITA.h)), fr = altPx / H, D = FITA.h / (fr * 2 * TAN);
    const fx = ((palco.x + palco.w / 2 - W / 2) / H) * 2 * TAN * D, fy = -((palco.y + placaPx + util / 2 - H / 2) / H) * 2 * TAN * D;
    focal.set(fx, fy, -D).applyMatrix4(camera.matrixWorld);
    const rumo = -Math.atan2(fx, D) * .85;
    const profundo = (camera.position.z - FRENTE_EST - .02) / D, lado = (FITA.h * profundo) * 1.5;
    sombra.position.set(camera.position.x + fx * profundo + .05, camera.position.y + fy * profundo - .1, FRENTE_EST + .02);
    sombra.scale.set(lado * .86, lado, 1);
    sombraM.opacity = .62 * suave(fitas.reduce((m, f) => Math.max(m, f.p), 0)) * (t > 5 ? 1 : 0);

    fitas.forEach((f, i) => {
      if (f.video) projetar(f, dt);
      if (i === atual && t >= DUR * .74) f.alvo = 1;
      const passo = dt / (f.alvo ? 1.05 : .75);
      f.p = f.alvo ? Math.min(1, f.p + passo) : Math.max(0, f.p - passo);
      if (!(preso && i === atual)) { f.giro += (f.giroAlvo - f.giro) * Math.min(1, dt * 7.5); f.inclina += (0 - f.inclina) * Math.min(1, dt * 6); }
      const e = f.alvo ? sai(f.p) * .55 + entraSai(f.p) * .45 : entraSai(f.p);
      saida.copy(f.casa); saida.z += .75; saida.y += .06; saida.x = mistura(f.casa.x, focal.x, .35);
      bezier(f.casa, saida, focal, e, f.malha.position);
      const bal = calmo ? 0 : e;
      f.malha.position.y += Math.sin(agora * 1.25) * .0028 * bal;
      const verso = Math.abs(Math.cos(f.giro / 2));
      f.malha.rotation.set(
        mistura(-.07, .03 + f.inclina + Math.sin(agora * .9) * .018 * bal + ponteiro.sy * .1 * bal, e),
        mistura(0, rumo + mistura(-.2, .4, verso) + f.giro + Math.sin(agora * .7) * .05 * bal + ponteiro.sx * .16 * bal, e),
        mistura(0, -.025, e), "YXZ");
    });
    /* A sombra só é refeita enquanto alguma fita sai ou volta para a estante. */
    if (fitas.some((f) => f.p > 0 && f.p < 1) || sombrasPend > 0) { renderer.shadowMap.needsUpdate = true; sombrasPend--; }
    renderer.render(cena, camera);
  }

  /* ---------- Laço com qualidade adaptável ---------- */
  let rodando = false, ultimo = 0, soma = 0, n = 0, quadroId = 0;
  let aquecer = null, lisos = 0, desde = 0, aberturaDesde = 0;
  const ajustarNitidez = (v) => { dpr = v; renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); renderer.render(cena, camera); };
  function laco(ms) {
    if (!rodando) return;
    quadroId = requestAnimationFrame(laco);
    const bruto = (ms - ultimo) / 1000; ultimo = ms;
    /* Aquecimento: a abertura só começa quando a placa de vídeo já recebeu tudo. */
    if (aquecer) {
      if (!desde) desde = ms;
      lisos = bruto < .05 ? lisos + 1 : 0;
      quadro(0, ms / 1000);
      if (lisos >= 5 || ms - desde > 3000) { const f = aquecer; aquecer = null; soma = n = 0; aberturaDesde = ms; f(); }
      return;
    }
    quadro(Math.min(.1, Math.max(0, bruto)), ms / 1000);
    /* Aparelho que não acompanha entra direto na loja. */
    if (t < DUR && ms - aberturaDesde > 12000) pular();
    if (bruto < .5) { soma += bruto; n++; }
    if (n >= (t < DUR ? 18 : 45)) { const m = soma / n; soma = n = 0; if (m > .026 && dpr > .8) ajustarNitidez(Math.max(.8, dpr * .8)); }
  }
  function pular() { if (t < DUR) { t = DUR; fitas[atual].alvo = 1; if (aoFim) { const f = aoFim; aoFim = null; f(); } } }
  const ligar = (v) => { if (v === rodando) return; rodando = v; cancelAnimationFrame(quadroId); if (v) { ultimo = performance.now(); aberturaDesde = ultimo; quadroId = requestAnimationFrame(laco); } };

  return {
    medir, escolher, virar, segurar, arrastar, soltar, fitaEm, ligar, passarVideo,
    apontar(x, y) { ponteiro.x = x; ponteiro.y = y; },
    preparar() { renderer.compile(cena, camera); fitas.forEach((f) => f.texturas.forEach((x) => renderer.initTexture(x))); preparada = true; const t0 = t; for (const k of [99, 4.6, 3.4, 0]) { t = k; sombrasPend = 1; quadro(0, 0); } t = t0; sombrasPend = 3; },
    aquecer(fn) { aquecer = fn; lisos = 0; desde = 0; },
    abrir(fn) { fitas.forEach((f) => { f.p = f.alvo = 0; f.giro = f.giroAlvo = 0; }); t = 0; aoFim = fn; aberturaDesde = performance.now(); sombrasPend = 3; },
    pular,
    pronta() { t = 99; fitas[atual].alvo = 1; fitas[atual].p = calmo ? 1 : 0; },
    atualizar(i) { fitas[i].texturas.forEach((x) => { x.needsUpdate = true; }); },
    get virada() { return virada; },
  };
}
