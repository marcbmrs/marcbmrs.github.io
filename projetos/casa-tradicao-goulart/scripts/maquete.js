// A maquete 3D. Tudo modelado aqui: nenhuma foto, logo ou textura da Casa.
import * as T from './vendor/three-0.170.0.module.min.js';
import { montagem } from './logica.js';

const COR = {
  ocre: '#d99a3c', lima: '#c8c768', branco: '#f4efe2', madeira: '#a8642c', madeiraEsc: '#6b3a1a', clara: '#dcb277',
  telha: '#a5502f', cortina: '#1f6b50', vermelho: '#ae1b1d', pedra: '#9b8f80', saibro: '#8f8271', asfalto: '#3d3c40',
  agave: '#5f8a6b', dourado: '#c9a24a', toalha: '#f6ecd8', xadrez: '#b8282a', louca: '#fbf8f0', vidro: '#e9f1ee',
};
const LUZ = {
  manha: { sol: '#fff1d6', si: 3.1, pos: [-9, 17, 13], ceu: '#d4e8ff', chao: '#b09a78', hi: 1.5, dentro: 5, vidro: 0.05, jardim: 0, aro: 0.5 },
  tarde: { sol: '#ffb066', si: 3.2, pos: [-17, 11, 9], ceu: '#ffd9b8', chao: '#8a6148', hi: 1.15, dentro: 14, vidro: 0.45, jardim: 1, aro: 0.9 },
  noite: { sol: '#8ea4ff', si: 1.25, pos: [12, 18, 10], ceu: '#7f86cc', chao: '#6a4a4c', hi: 1.5, dentro: 27, vidro: 1.15, jardim: 1.6, aro: 1.3 },
};
// az: giro em volta da casa; el: altura do olhar; raio: quanto precisa caber; "Pe" vale para tela em pé
const VISTAS = {
  entrada: { alvo: [-11.6, 2.5, 6], az: 0.5, el: 0.12, raio: 6.2, azPe: 0.42, raioPe: 3.3 },
  fechada: { alvo: [-2.4, 2.2, 1.6], az: 0.42, el: 0.3, raio: 16.6, azPe: 0.62, raioPe: 13.4 },
  aberta: { alvo: [0.2, 0.4, 0.2], az: 0.3, el: 0.96, raio: 12.6, azPe: 0.74, raioPe: 10.4 },
  cafe: { alvo: [3.4, 0.9, -3.4], az: 0.2, el: 0.42, raio: 5.4, azPe: 0.3, raioPe: 4 },
};
const LARGAS = new Set(['aberta', 'cafe']);
const M = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), S = new T.Vector3(), CIMA = new T.Vector3(0, 1, 0), ZERO = new T.Matrix4().makeScale(0, 0, 0);
const suave = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/* ---------- geometria ---------- */
// junta peças numa só, com a cor em cada ponto. Cor null: a peça já traz as próprias cores
function junta(partes) {
  const pos = [], nor = [], cor = [], c = new T.Color();
  for (const [g0, cr, p = [0, 0, 0], r = [0, 0, 0]] of partes) {
    const g = (g0.index ? g0.toNonIndexed() : g0.clone()).applyMatrix4(new T.Matrix4().compose(
      new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), new T.Vector3(1, 1, 1)));
    const a = g.attributes.position.array, b = g.attributes.normal.array, k = cr === null ? g.attributes.color.array : null;
    if (!k) c.set(cr);
    for (let i = 0; i < a.length; i += 3) { pos.push(a[i], a[i + 1], a[i + 2]); nor.push(b[i], b[i + 1], b[i + 2]); k ? cor.push(k[i], k[i + 1], k[i + 2]) : cor.push(c.r, c.g, c.b); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(cor, 3));
  return g;
}
const cx = (x, y, z) => new T.BoxGeometry(x, y, z);
const cil = (a, b, h, s = 16, aberto = false) => new T.CylinderGeometry(a, b, h, s, 1, aberto);
const bola = (r, s = 10) => new T.SphereGeometry(r, s, Math.ceil(s * 0.7));
const elipse = (r, sx, sy, sz, s = 10) => { const g = bola(r, s); g.scale(sx, sy, sz); return g; };
const tubo = (r, l, s = 7) => new T.CapsuleGeometry(r, l, 2, s);
// cápsula de a até b: braços e pernas
function osso(a, b, r, cor) {
  const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), l = d.length();
  const g = tubo(r, Math.max(0.001, l)); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(CIMA, d.normalize()));
  const m = A.add(B).multiplyScalar(0.5); g.translate(m.x, m.y, m.z); return [g, cor];
}
// toalha xadrez colonial: pinta cada face pelo ângulo e pela altura (ou pelo plano, no tampo)
function xadrez(g0, c1, c2, nA, nY, plano = false) {
  const g = g0.index ? g0.toNonIndexed() : g0.clone(), p = g.attributes.position.array, cor = [], a = new T.Color(c1), b = new T.Color(c2);
  g.computeBoundingBox(); const { min, max } = g.boundingBox;
  for (let i = 0; i < p.length; i += 9) {
    const x = (p[i] + p[i + 3] + p[i + 6]) / 3, y = (p[i + 1] + p[i + 4] + p[i + 7]) / 3, z = (p[i + 2] + p[i + 5] + p[i + 8]) / 3;
    const u = plano ? Math.floor(((x - min.x) / (max.x - min.x + 1e-6)) * nA) : Math.floor(((Math.atan2(z, x) + Math.PI) / (2 * Math.PI)) * nA);
    const v = plano ? Math.floor(((z - min.z) / (max.z - min.z + 1e-6)) * nY) : Math.floor(((y - min.y) / (max.y - min.y + 1e-6)) * nY);
    const c = (u + v) % 2 ? a : b; for (let k = 0; k < 3; k++) cor.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(cor, 3)); return g;
}
const sobe = (lista, y) => lista.map(([g, c, p = [0, 0, 0], r]) => [g, c, [p[0], p[1] + y, p[2]], r]);
const leva = (lista, x, z) => lista.map(([g, c, p = [0, 0, 0], r]) => [g, c, [p[0] + x, p[1], p[2] + z], r]);

let semente = 7;
const ale = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);
function textura(w, h, pinta, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
  return t;
}
const tabuas = (x, w, h) => {
  for (let i = 0; i < 8; i++) {
    x.fillStyle = `hsl(${24 + ale() * 8} ${58 + ale() * 10}% ${38 + ale() * 14}%)`; x.fillRect((i * w) / 8, 0, w / 8, h);
    x.strokeStyle = 'rgba(70,30,8,.16)';
    for (let k = 0; k < 5; k++) { const a = ((i + ale()) * w) / 8; x.beginPath(); x.moveTo(a, 0); x.bezierCurveTo(a + 5, h / 3, a - 5, h / 1.5, a, h); x.stroke(); }
    x.fillStyle = 'rgba(45,18,4,.6)'; x.fillRect((i * w) / 8, 0, 2, h);
  }
};

/* ---------- a gente da Casa ---------- */
// dez figuras, cada uma com cabelo, roupa e jeito próprios. Ninguém é retrato de alguém real.
const GENTE = [
  { pele: '#c68654', roupa: '#f1e6cf', calca: '#5b3a24', bombacha: true, chapeu: '#2b211c', bigode: '#e4dfd6', cabelo: '#d9d4cc', estilo: 'curto', lenco: '#b8282a', item: 'cuia', bracos: 'mesa' },
  { pele: '#f1c7a1', roupa: '#2f8f86', saia: true, cabelo: '#6b3e22', estilo: 'longo', item: 'taca', bracos: 'colo' },
  { pele: '#8d5a3b', roupa: '#e0a93a', calca: '#3c5677', cabelo: '#1d1512', estilo: 'cacheado', bracos: 'mesa' },
  { pele: '#f6d6bc', roupa: '#8c2b3d', saia: true, cabelo: '#cfcac4', estilo: 'coque', oculos: true, bracos: 'colo' },
  { pele: '#e0a97e', roupa: '#c9643d', calca: '#55585e', cabelo: '#2a1d16', estilo: 'careca', barba: '#2a1d16', item: 'taca', bracos: 'mesa' },
  { pele: '#f1c7a1', roupa: '#ef8a6f', calca: '#3c5677', cabelo: '#e9c46a', estilo: 'rabo', bracos: 'colo' },
  { pele: '#d39a6a', roupa: '#4f79b5', calca: '#7c7a72', bombacha: true, chapeu: '#d9bf86', cabelo: '#3a2618', estilo: 'curto', lenco: '#f3efe4', item: 'cuia', bracos: 'colo' },
  { pele: '#f6d6bc', roupa: '#d9a23f', saia: true, cabelo: '#b4532a', estilo: 'chanel', bracos: 'mesa' },
  { pele: '#e8b48c', roupa: '#f7f4ee', colete: '#6b4126', calca: '#3d3a36', cabelo: '#8a8680', estilo: 'curto', oculos: true, bracos: 'colo' },
  { pele: '#7b4a2e', roupa: '#33a3a0', saia: true, cabelo: '#1d1512', estilo: 'cacheado', item: 'taca', bracos: 'mesa' },
];
const OLHO = '#2a1a12', BOTA = '#3a2418';
function cabeca(d, P, y) {
  const h = (g, c, p = [0, 0, 0], r) => P.push([g, c, [p[0], p[1] + y, p[2]], r]);
  const grisalho = d.cabelo === '#d9d4cc' || d.cabelo === '#cfcac4' || d.cabelo === '#8a8680';
  h(cil(0.055, 0.06, 0.1, 10), d.pele, [0, -0.19, 0]);
  h(bola(0.19, 14), d.pele);
  for (const k of [-1, 1]) {
    h(elipse(0.03, 1, 1.15, 0.7, 8), OLHO, [k * 0.068, 0.015, 0.168]);
    h(bola(0.009, 6), '#ffffff', [k * 0.068 + 0.011, 0.03, 0.192]);
    h(elipse(0.032, 1, 0.6, 0.4, 8), '#ee8f7e', [k * 0.112, -0.045, 0.142]);
    h(bola(0.042, 8), d.pele, [k * 0.188, 0, -0.01]);
    h(elipse(0.034, 1.4, 0.35, 0.5, 6), grisalho ? '#9c948a' : d.cabelo, [k * 0.07, 0.074, 0.168], [0, 0, k * -0.15]);
  }
  h(elipse(0.032, 1, 0.8, 1, 8), d.pele, [0, -0.025, 0.188]);
  h(elipse(0.035, 1.1, 0.38, 0.5, 8), '#7a3a2c', [0, -0.085, 0.172]);
  if (d.oculos) for (const k of [-1, 1]) h(new T.TorusGeometry(0.045, 0.008, 5, 14), '#2b2522', [k * 0.068, 0.015, 0.183]);
  if (d.bigode) h(tubo(0.024, 0.1, 6), d.bigode, [0, -0.058, 0.184], [0, 0, Math.PI / 2]);
  if (d.barba) h(elipse(0.15, 1, 0.75, 0.75, 12), d.barba, [0, -0.1, 0.05]);
  const capa = new T.SphereGeometry(0.205, 14, 7, 0, Math.PI * 2, 0, Math.PI * 0.55); capa.rotateX(-0.32);
  if (d.estilo !== 'careca') h(capa, d.cabelo, [0, 0.012, -0.012]);
  if (d.estilo === 'longo') h(elipse(0.17, 1.05, 1.5, 0.55), d.cabelo, [0, -0.13, -0.1]);
  if (d.estilo === 'chanel') h(elipse(0.2, 1.06, 0.72, 0.9, 12), d.cabelo, [0, -0.03, -0.04]);
  if (d.estilo === 'coque') h(bola(0.085, 10), d.cabelo, [0, 0.2, -0.1]);
  if (d.estilo === 'rabo') h(tubo(0.06, 0.18), d.cabelo, [0, -0.06, -0.22], [0.35, 0, 0]);
  if (d.estilo === 'cacheado') for (let i = 0; i < 16; i++) { const a = i * 2.4, b = 0.2 + (i / 16) * 1.25; h(bola(0.072, 7), d.cabelo, [Math.sin(b) * Math.cos(a) * 0.2, Math.cos(b) * 0.19 + 0.02, Math.sin(b) * Math.sin(a) * 0.2 - 0.03]); }
  if (d.chapeu) { h(cil(0.32, 0.32, 0.022, 24), d.chapeu, [0, 0.16, -0.01], [-0.08, 0, 0]); h(cil(0.15, 0.17, 0.15, 18), d.chapeu, [0, 0.24, -0.02]); h(cil(0.172, 0.172, 0.035, 18), '#1c1512', [0, 0.18, -0.015]); }
}
const ITEM = {
  cuia: (m) => [[elipse(0.055, 1, 1.15, 1, 10), '#6b4a2a', m], [cil(0.045, 0.045, 0.012, 10), '#3f6b2a', [m[0], m[1] + 0.06, m[2]]], [cil(0.007, 0.007, 0.16, 5), '#cfd3d6', [m[0] + 0.02, m[1] + 0.1, m[2] - 0.01], [0, 0, -0.25]]],
  taca: (m) => [[cil(0.008, 0.008, 0.09, 5), '#f0f3f1', [m[0], m[1] - 0.02, m[2]]], [cil(0.035, 0.032, 0.012, 10), '#f0f3f1', [m[0], m[1] - 0.06, m[2]]], [cil(0.045, 0.02, 0.07, 10), '#8e1b2e', [m[0], m[1] + 0.05, m[2]]]],
};
// sentado: o quadril fica na altura do assento da cadeira e os pés no chão
function pessoa(d, sentado) {
  const P = [], z = sentado ? -0.05 : 0, dy = sentado ? 0.08 : 0, U = (p) => [p[0], p[1] + dy, p[2]];
  const calca = d.saia ? d.roupa : d.calca, manga = d.roupa, rl = d.bombacha ? 0.088 : 0.07;
  for (const k of [-1, 1]) {
    const x = k * 0.085;
    if (sentado) {
      P.push(osso([x, 0.6, -0.02], [x, 0.6, 0.27], rl, calca), osso([x, 0.58, 0.29], [x, 0.12, 0.31], d.saia ? 0.05 : 0.062, d.saia ? d.pele : calca), [cx(0.1, 0.08, 0.18), BOTA, [x, 0.04, 0.35]]);
      if (d.bombacha) P.push(osso([x, 0.34, 0.31], [x, 0.1, 0.31], 0.068, BOTA));
    } else {
      P.push(osso([x, 0.55, 0], [x, 0.14, 0], d.saia ? 0.05 : rl, d.saia ? d.pele : calca), [cx(0.1, 0.08, 0.18), BOTA, [x, 0.04, 0.04]]);
      if (d.bombacha) P.push(osso([x, 0.34, 0], [x, 0.1, 0], 0.07, BOTA));
    }
  }
  if (d.saia && !sentado) P.push([cil(0.14, 0.25, 0.4, 16), d.roupa, [0, 0.5, 0]]);
  if (d.saia && sentado) P.push([elipse(0.2, 1.2, 0.35, 1.35, 12), d.roupa, [0, 0.64, 0.1]]);
  if (d.bombacha) P.push([new T.TorusGeometry(0.135, 0.03, 5, 16), '#3a2418', U([0, 0.56, z]), [Math.PI / 2, 0, 0]]);
  const tronco = tubo(0.15, 0.17, 12); tronco.scale(1, 1, 0.8); P.push([tronco, d.roupa, U([0, 0.74, z])]);
  if (d.colete) { const c = tubo(0.155, 0.14, 12); c.scale(1.02, 1, 0.84); P.push([c, d.colete, U([0, 0.72, z + 0.004])]); }
  if (d.lenco) P.push([new T.ConeGeometry(0.075, 0.13, 3), d.lenco, U([0, 0.9, z + 0.11]), [Math.PI, 0, 0]]);
  const pose = sentado ? d.bracos : 'lado';
  for (const k of [-1, 1]) {
    const om = U([k * 0.17, 0.86, z]), segura = d.item && k === 1;
    let co, mao;
    if (segura) { co = [0.22, 0.68, z + 0.1]; mao = [0.13, 0.84, z + 0.24]; } else if (pose === 'mesa') { co = [k * 0.23, 0.7, z + 0.1]; mao = [k * 0.15, 0.8, z + 0.36]; } else if (pose === 'colo') { co = [k * 0.22, 0.66, z + 0.04]; mao = [k * 0.11, 0.62, z + 0.25]; } else { co = [k * 0.23, 0.66, 0]; mao = [k * 0.24, 0.48, 0.05]; }
    co = U(co); mao = U(mao);
    P.push(osso(om, co, 0.05, manga), osso(co, mao, 0.045, manga), [bola(0.048, 8), d.pele, mao]);
    if (segura) P.push(...ITEM[d.item]([mao[0] - 0.01, mao[1] + 0.06, mao[2] + 0.02]));
  }
  cabeca(d, P, 1.15 + dy);
  return junta(P);
}
function cachorro() { // o caramelo da porta
  const c = '#c98a4a', P = [[elipse(0.12, 1, 0.85, 1.6), c, [0, 0.27, 0]], [bola(0.1, 12), c, [0, 0.4, 0.2]], [elipse(0.05, 1, 0.8, 1.3), '#e8c9a0', [0, 0.37, 0.29]], [bola(0.02, 6), '#2a1a12', [0, 0.39, 0.34]]];
  for (const k of [-1, 1]) P.push([bola(0.016, 6), '#2a1a12', [k * 0.045, 0.43, 0.285]], [new T.ConeGeometry(0.04, 0.08, 6), '#a66a32', [k * 0.06, 0.5, 0.17], [0.4, 0, k * 0.5]], osso([k * 0.06, 0.22, 0.12], [k * 0.06, 0.02, 0.12], 0.028, c), osso([k * 0.06, 0.22, -0.12], [k * 0.06, 0.02, -0.12], 0.028, c));
  P.push(osso([0, 0.32, -0.18], [0, 0.48, -0.28], 0.022, c), [new T.TorusGeometry(0.07, 0.014, 6, 14), '#b8282a', [0, 0.36, 0.13], [1.2, 0, 0]]);
  return junta(P);
}

/* ---------- mesas e comida, no jeito da Casa (ilustração, não cardápio) ---------- */
const cuca = (w = 0.46, d = 0.3) => { const P = [[cx(w, 0.07, d), '#d79a45', [0, 0.035, 0]]]; for (let i = 0; i < 26; i++) P.push([bola(0.018, 5), i % 3 ? '#f2d08b' : '#5c2347', [(ale() - 0.5) * w * 0.9, 0.075, (ale() - 0.5) * d * 0.9]]); return P; };
const paes = () => [[cil(0.2, 0.16, 0.08, 14, true), '#9a6a3a', [0, 0.05, 0]], [cil(0.16, 0.16, 0.01, 14), '#9a6a3a', [0, 0.01, 0]], [elipse(0.08, 1.4, 0.75, 1), '#c88a44', [-0.06, 0.1, 0]], [elipse(0.075, 1.4, 0.75, 1), '#b8793a', [0.07, 0.1, 0.04]], [elipse(0.07, 1.3, 0.75, 1), '#d39a52', [0.02, 0.13, -0.06]]];
const flores = () => { const P = [[cil(0.05, 0.04, 0.12, 10), '#e7f0ec', [0, 0.06, 0]]]; for (let i = 0; i < 7; i++) { const a = i * 0.9, r = i ? 0.05 : 0; P.push([cil(0.004, 0.004, 0.12, 4), '#4f7d45', [Math.cos(a) * r * 0.5, 0.16, Math.sin(a) * r * 0.5]], [bola(0.028, 7), i % 2 ? '#f3c63f' : '#fbf6ea', [Math.cos(a) * r, 0.23 + (i % 3) * 0.015, Math.sin(a) * r]]); } return P; };
const lugar = (a, r) => [[cil(0.1, 0.09, 0.012, 16), COR.louca, [Math.cos(a) * r, 0.006, Math.sin(a) * r]], [elipse(0.045, 1.3, 0.4, 1), '#c9783a', [Math.cos(a) * r, 0.02, Math.sin(a) * r]], [cil(0.022, 0.018, 0.08, 8), COR.vidro, [Math.cos(a + 0.28) * (r + 0.02), 0.04, Math.sin(a + 0.28) * (r + 0.02)]]];
const trofeu = (x, z, h = 0.3) => [[cx(0.1, 0.06, 0.1), COR.madeiraEsc, [x, 0.03, z]], [cil(0.02, 0.03, h * 0.4, 8), '#e2b53e', [x, 0.06 + h * 0.2, z]], [cil(0.09, 0.03, h * 0.5, 14), '#e2b53e', [x, 0.06 + h * 0.65, z]], ...[-1, 1].map((k) => [new T.TorusGeometry(0.035, 0.008, 6, 10), '#e2b53e', [x + k * 0.09, 0.06 + h * 0.7, z]])];
const notebook = () => [[cx(0.2, 0.012, 0.14), '#55585e', [0, 0.006, 0]], [cx(0.2, 0.13, 0.008), '#3d4046', [0, 0.07, -0.08], [-0.25, 0, 0]], [cx(0.18, 0.11, 0.002), '#9fd3e6', [0, 0.07, -0.074], [-0.25, 0, 0]]];
const caderno = () => [[cx(0.16, 0.014, 0.21), '#f6f0e0', [0, 0.007, 0]], [cx(0.012, 0.016, 0.2), COR.vermelho, [-0.075, 0.008, 0]], [cx(0.012, 0.012, 0.15), '#2f5fa8', [0.02, 0.02, 0.01], [0, 0.5, 0]]];
const bolo3 = () => [[cil(0.22, 0.22, 0.16, 24), '#fbf3e2', [0, 0.08, 0]], [cil(0.15, 0.15, 0.14, 24), '#fbf3e2', [0, 0.23, 0]], [cil(0.09, 0.09, 0.12, 20), '#fbf3e2', [0, 0.36, 0]], [new T.TorusGeometry(0.21, 0.02, 6, 24), '#f0c65a', [0, 0.16, 0], [Math.PI / 2, 0, 0]],
  ...Array.from({ length: 10 }, (_, i) => [bola(0.03, 6), '#c92a2a', [Math.cos(i * 0.63) * 0.2, 0.17, Math.sin(i * 0.63) * 0.2]]), ...Array.from({ length: 6 }, (_, i) => [bola(0.025, 6), '#c92a2a', [Math.cos(i * 1.05) * 0.12, 0.31, Math.sin(i * 1.05) * 0.12]]), [bola(0.04, 8), '#c92a2a', [0, 0.44, 0]]];
function geoMoveis() {
  const pe = (w, d, h, g = 0.045) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [cx(g, h, g), COR.clara, [(a * w) / 2, h / 2, (b * d) / 2]]);
  const redonda = [
    [cil(0.16, 0.2, 0.74, 10), COR.clara, [0, 0.37, 0]], [cil(0.4, 0.44, 0.05, 16), COR.clara, [0, 0.03, 0]],
    [xadrez(cil(0.87, 0.92, 0.36, 40, true), COR.xadrez, COR.toalha, 20, 3), null, [0, 0.6, 0]], [cil(0.87, 0.87, 0.03, 40), COR.toalha, [0, 0.78, 0]], [new T.TorusGeometry(0.87, 0.018, 5, 40), COR.xadrez, [0, 0.79, 0], [Math.PI / 2, 0, 0]],
    ...Array.from({ length: 8 }, (_, i) => sobe(lugar((i / 8) * Math.PI * 2 + Math.PI / 8, 0.62), 0.795)).flat(),
    ...leva(sobe(paes(), 0.795), -0.14, 0), ...leva(sobe(flores(), 0.795), 0.15, 0.05),
  ];
  const alta = [
    [cil(0.05, 0.05, 1.02, 8), COR.madeiraEsc, [0, 0.54, 0]], [cil(0.27, 0.3, 0.05, 16), COR.madeiraEsc, [0, 0.03, 0]], [cil(0.38, 0.38, 0.05, 24), COR.clara, [0, 1.06, 0]],
    [xadrez(cil(0.39, 0.41, 0.14, 24, true), COR.xadrez, COR.toalha, 12, 1), null, [0, 1.02, 0]],
    [cx(0.26, 0.025, 0.16), '#9a6a3a', [0, 1.1, 0]], ...[[-0.06, 0], [0.02, 0.03], [0.07, -0.03]].map(([x, z]) => [cx(0.04, 0.04, 0.04), '#f2c14e', [x, 1.13, z]]), ...[-0.08, 0.06].map((x) => [cil(0.028, 0.028, 0.012, 10), '#a33b3b', [x, 1.12, 0.04]]),
    ...[[0.2, 0.12], [-0.18, 0.16], [0.05, -0.22]].flatMap(([x, z]) => ITEM.taca([x, 1.17, z])),
  ];
  const reta = [[cx(0.62, 0.05, 4.05), COR.clara, [0, 0.75, 0]], ...[-1.8, 0, 1.8].map((z) => [cx(0.4, 0.72, 0.06), COR.clara, [0, 0.37, z]])];
  // quem senta na mesa de trabalho olha para +x: cada lugar ganha notebook ou caderno e um copo d'água
  [-1.56, -0.78, 0, 0.78, 1.56].forEach((z, i) => {
    const giro = (l) => l.map(([g, c, p, r = [0, 0, 0]]) => [g, c, [-p[2] + 0.06, p[1] + 0.775, p[0] + z], [r[0], r[1] - Math.PI / 2, r[2]]]);
    reta.push(...giro(i % 2 ? caderno() : notebook()), [cil(0.03, 0.03, 0.14, 8), '#cfe7ef', [-0.18, 0.84, z + 0.22]]);
  });
  const cadeira = [[cx(0.42, 0.05, 0.4), '#efe2c4', [0, 0.45, 0]], ...pe(0.36, 0.34, 0.44), [cx(0.05, 0.5, 0.05), COR.clara, [-0.18, 0.7, -0.19]], [cx(0.05, 0.5, 0.05), COR.clara, [0.18, 0.7, -0.19]], [cx(0.4, 0.2, 0.04), COR.clara, [0, 0.86, -0.19]], [cx(0.36, 0.035, 0.34), COR.xadrez, [0, 0.49, 0.01]]];
  return { redonda: junta(redonda), alta: junta(alta), reta: junta(reta), cadeira: junta(cadeira) };
}

/* ---------- a maquete ---------- */
export function criaMaquete(canvas, { reduzido = false, leve = false, inicio = 'entrada', aoDesenhar } = {}) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.1;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.5, 400), casa = new T.Group();
  cena.add(casa);

  const pintado = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 });
  const matGente = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 });
  const matMovel = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 });
  const add = (geo, mat = pintado, pai = casa, sombra = true) => {
    const m = new T.Mesh(geo, mat); m.castShadow = sombra; m.receiveShadow = true; pai.add(m); return m;
  };

  /* luzes: sol, céu, um recorte por trás (como em filme) e as luzes quentes da Casa */
  const sol = new T.DirectionalLight();
  sol.castShadow = true; sol.shadow.mapSize.setScalar(leve ? 1536 : 2048); sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.035; sol.shadow.radius = 4;
  Object.assign(sol.shadow.camera, { left: -19, right: 19, top: 17, bottom: -17, near: 1, far: 60 }); sol.shadow.camera.updateProjectionMatrix();
  const aro = new T.DirectionalLight('#ffd2a1'); aro.position.set(-14, 6, -16);
  const ceu = new T.HemisphereLight();
  cena.add(sol, aro, ceu);
  const ponto = (cor, x, y, z, alcance, queda) => { const l = new T.PointLight(cor, 0, alcance, queda); l.position.set(x, y, z); casa.add(l); return l; };
  const dentro = [-5.6, 0.4, 6.2].map((x) => ponto('#ffc27a', x, 3.3, 0.2, 15, 1.7));
  const brasa = [-7, 0.5, 7].map((x) => ponto('#ff6a1f', x, 0.5, 7, 6, 2));
  const varanda = ponto('#ffb866', -12.6, 2.6, 6.8, 9, 1.5);
  const loja = ponto('#ffc27a', -12.7, 2.4, 2.4, 7, 1.6);

  /* base, saibro e estrada */
  const ret = (x0, x1, z0, z1, r) => {
    const s = new T.Shape();
    s.moveTo(x0 + r, z0); s.lineTo(x1 - r, z0); s.quadraticCurveTo(x1, z0, x1, z0 + r); s.lineTo(x1, z1 - r); s.quadraticCurveTo(x1, z1, x1 - r, z1);
    s.lineTo(x0 + r, z1); s.quadraticCurveTo(x0, z1, x0, z1 - r); s.lineTo(x0, z0 + r); s.quadraticCurveTo(x0, z0, x0 + r, z0);
    return s;
  };
  const placa = (s, h, y, bev = 0) => {
    const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 3, curveSegments: 10 });
    g.rotateX(Math.PI / 2); g.translate(0, y, 0); return g;
  };
  const saibro = textura(256, 256, (x, w, h) => {
    x.fillStyle = COR.saibro; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 4200; i++) { x.fillStyle = `rgba(${ale() > 0.5 ? '255,240,215' : '50,35,25'},${ale() * 0.22})`; x.fillRect(ale() * w, ale() * h, 2, 2); }
  }, 0.16, 0.16);
  add(junta([[placa(ret(-17.4, 12.4, -9.4, 13.4, 1.4), 0.9, -0.12, 0.14), '#5b321a']]));
  add(placa(ret(-17.2, 12.2, -9.2, 13.2, 1.3), 0.12, 0), new T.MeshStandardMaterial({ map: saibro, roughness: 1 }));
  const faixa = [[cx(29.3, 0.03, 2.5), COR.asfalto, [-2.5, 0.02, 11.6]], [cx(29.3, 0.01, 0.07), '#eeeeee', [-2.5, 0.045, 10.5]], [cx(29.3, 0.01, 0.07), '#eeeeee', [-2.5, 0.045, 12.7]]];
  for (let x = -16; x < 12; x += 2.2) faixa.push([cx(1.2, 0.01, 0.1), '#e8b93c', [x, 0.045, 11.6]]);
  add(junta(faixa), pintado, casa, false);

  /* piso do salão */
  const azulejo = textura(256, 256, (x, w) => {
    x.fillStyle = '#c9c2b2'; x.fillRect(0, 0, w, w);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = `hsl(42 24% ${87 + ale() * 5}%)`; x.fillRect(i * 64 + 1.5, j * 64 + 1.5, 61, 61); }
  }, 18.2 / 2.6, 11.2 / 2.6);
  const piso = add(new T.PlaneGeometry(18.2, 11.2), new T.MeshStandardMaterial({ map: azulejo, roughness: 0.42 }), casa, false);
  piso.rotation.x = -Math.PI / 2; piso.position.y = 0.1;
  add(junta([[cx(18.7, 0.1, 11.7), COR.pedra, [0, 0.04, 0]]]));

  /* paredes: por fora ocre, por dentro lima */
  const ALT = 3.1;
  const vidro = new T.MeshStandardMaterial({ color: '#ffe2ad', emissive: '#ffb04d', transparent: true, opacity: 0.34, roughness: 0.15, side: T.DoubleSide, depthWrite: false });
  const interno = new T.MeshStandardMaterial({ color: COR.lima, roughness: 0.9, side: T.DoubleSide });
  const furo = (s, x, y, w, h) => { const f = new T.Path(); f.moveTo(x - w / 2, y); f.lineTo(x - w / 2, y + h); f.lineTo(x + w / 2, y + h); f.lineTo(x + w / 2, y); f.closePath(); s.holes.push(f); };
  function parede(larg, vaos, pos, giro) {
    const s = new T.Shape(); s.moveTo(-larg / 2, 0); s.lineTo(larg / 2, 0); s.lineTo(larg / 2, ALT); s.lineTo(-larg / 2, ALT); s.closePath();
    for (const v of vaos) furo(s, ...v);
    const g = new T.Group(); g.position.set(...pos); g.rotation.y = giro; casa.add(g);
    add(junta([[new T.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: false }), COR.ocre]]), pintado, g);
    add(new T.ShapeGeometry(s), interno, g, false).position.z = -0.015;
    const m = [];
    for (const [x, y, w, h] of vaos) {
      add(new T.PlaneGeometry(w, h), vidro, g, false).position.set(x, y + h / 2, 0.12);
      for (const k of [-1, 1]) m.push([cx(0.1, h + 0.1, 0.3), COR.madeira, [x + (k * w) / 2, y + h / 2, 0.11]], [cx(w + 0.2, 0.1, 0.3), COR.madeira, [x, y + (k > 0 ? h : 0), 0.11]]);
      if (w > 1.5) m.push([cx(0.07, h, 0.12), COR.madeira, [x, y + h / 2, 0.11]]);
    }
    if (m.length) add(junta(m), pintado, g);
  }
  const jan = (xs, w, y = 0.85, h = 1.7) => xs.map((x) => [x, y, w, h]);
  parede(18.6, jan([-6.6, -2.2, 2.2, 6.6], 2.6, 0.35, 2.3), [0, 0.06, 5.6], 0);
  parede(18.6, jan([-6.6, -3.4], 1.7), [0, 0.06, -5.6], Math.PI);
  parede(11.2, jan([-3, 0, 3], 2.1, 0.3, 2.3), [9.1, 0.06, 0], Math.PI / 2);
  parede(11.2, [], [-9.1, 0.06, 0], -Math.PI / 2);

  // cortinas verdes, pilares e vasos de planta no salão
  const enf = [];
  for (const x of [3.4, 6.6]) {
    enf.push([cx(2.3, 0.34, 0.14), COR.cortina, [x, 2.72, -5.48]]);
    for (const k of [-1, 1]) for (let i = 0; i < 3; i++) enf.push([cil(0.09, 0.13, 1.9, 8), COR.cortina, [x + k * (1.06 - i * 0.14), 1.72, -5.46]]);
    for (let i = 0; i < 9; i++) enf.push([cil(0.07, 0.07, 1.75, 6), '#f3efe4', [x - 0.64 + i * 0.16, 1.78, -5.5]]);
  }
  for (const x of [-9, -4.6, 0, 4.6, 9]) for (const z of [-5.45, 5.45]) enf.push([cx(0.2, ALT, 0.2), COR.madeiraEsc, [x, ALT / 2 + 0.06, z]]);
  for (const [x, z] of [[-8.5, -5], [-8.5, 5], [8.5, 5], [8.5, -5]]) {
    enf.push([cil(0.22, 0.16, 0.4, 12), '#b5643c', [x, 0.3, z]], [cil(0.23, 0.23, 0.04, 12), '#9a5232', [x, 0.5, z]]);
    for (let i = 0; i < 9; i++) { const a = i * 0.7; const f = elipse(0.07, 1, 1, 4.4, 6); f.rotateX(-(0.3 + (i % 3) * 0.28)); f.rotateY(a); enf.push([f, i % 2 ? '#3f7a45' : '#5b9654', [x + Math.sin(a) * 0.12, 0.85, z + Math.cos(a) * 0.12]]); }
  }
  add(junta(enf));
  const lampada = new T.MeshStandardMaterial({ color: '#fff3d8', emissive: '#ffc978' });
  for (const x of [-5.6, -1.2, 1.2]) add(cil(0.05, 0.12, 0.22, 10), lampada, casa, false).position.set(x, 2.15, -5.46);

  /* telhado: duas águas com dobradiça no beiral, que abrem como um livro */
  const SUB = 2.5, VAO = 5.82, INC = Math.atan(SUB / VAO), COMP = Math.hypot(SUB, VAO), LARG = 19.4;
  const forro = new T.MeshStandardMaterial({ map: textura(512, 512, tabuas, LARG / 3.4, 1), roughness: 0.6, side: T.DoubleSide });
  const barro = new T.MeshStandardMaterial({ roughness: 0.85, side: T.DoubleSide });
  const geoTelha = (() => {
    const g = new T.CylinderGeometry(0.15, 0.17, 0.62, 7, 1, true, -Math.PI / 2, Math.PI);
    g.rotateX(-Math.PI / 2); g.computeBoundingBox();
    if (g.boundingBox.max.y < 0.1) g.rotateZ(Math.PI);
    return g;
  })();
  const telhas = (pai, larg, comp) => {
    const c = Math.round(larg / 0.31), l = Math.ceil(comp / 0.52), m = new T.InstancedMesh(geoTelha, barro, c * l), k = new T.Color();
    for (let i = 0, n = 0; i < c; i++) for (let j = 0; j < l; j++, n++) {
      m.setMatrixAt(n, M.makeRotationX(-0.05).setPosition(-larg / 2 + (i + 0.5) * (larg / c), 0.1, 0.5 - (j + 0.5) * 0.52));
      m.setColorAt(n, k.set(COR.telha).offsetHSL((ale() - 0.5) * 0.02, 0, (ale() - 0.5) * 0.1));
    }
    m.castShadow = m.receiveShadow = true; pai.add(m);
  };
  const aguas = [0, Math.PI].map((giro) => {
    const lado = new T.Group(); lado.rotation.y = giro; casa.add(lado);
    const dobra = new T.Group(); dobra.position.set(0, ALT + 0.06, VAO); lado.add(dobra);
    const agua = new T.Group(); agua.rotation.x = INC; dobra.add(agua);
    add(junta([[cx(LARG, 0.1, COMP + 0.5), COR.madeiraEsc, [0, 0.05, 0.25 - COMP / 2]]]), pintado, agua);
    telhas(agua, LARG, COMP + 0.5);
    const f = add(new T.PlaneGeometry(LARG - 0.1, COMP), forro, agua, false); f.rotation.x = Math.PI / 2; f.position.set(0, -0.012, -COMP / 2);
    const v = [];
    for (const x of [-9, -4.6, 0, 4.6, 9]) v.push([cx(0.22, 0.26, COMP - 0.1), COR.madeira, [x, -0.14, -COMP / 2]]);
    for (const z of [-2, -4.1]) v.push([cx(LARG - 0.3, 0.14, 0.14), COR.madeira, [0, -0.08, z]]);
    add(junta(v), pintado, agua);
    const tri = new T.Shape(); tri.moveTo(0, 0); tri.lineTo(VAO, 0); tri.lineTo(VAO, SUB); tri.closePath();
    const emp = new T.ExtrudeGeometry(tri, { depth: 0.2, bevelEnabled: false }); emp.rotateY(Math.PI / 2);
    add(junta([[emp, COR.ocre, [9.02, 0, 0]], [emp, COR.ocre, [-9.22, 0, 0]]]), pintado, dobra);
    return dobra;
  });

  /* entrada alta: placa redonda, lustre de ferro e a loja colonial atrás do vidro */
  {
    const torre = new T.Group(); torre.position.set(-12.7, 0, 1.6); casa.add(torre);
    const A = 5.4, w = 4.9, d = 6.4, alto = 1.9, s = new T.Shape();
    s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, A); s.lineTo(0, A + alto); s.lineTo(-w / 2, A); s.closePath();
    for (const [x, y, l, h] of [[0, 0.1, 3.9, 2.5], [0, 2.95, 3.9, 1.5]]) { furo(s, x, y, l, h); add(new T.PlaneGeometry(l, h), vidro, torre, false).position.set(x, y + h / 2, d / 2 - 0.1); }
    const pote = ['#d98c2b', '#6b2a3a', '#e3b341', '#8a4a1f'], caixa = ['#e7c27a', '#b5302c', '#d79a45', '#f3e6cf'];
    add(junta([
      [new T.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false }), COR.ocre, [0, 0, d / 2 - 0.2]],
      [cx(0.2, A, d), COR.ocre, [w / 2, A / 2, 0]], [cx(0.2, A, d), COR.ocre, [-w / 2, A / 2, 0]], [cx(w, A, 0.2), COR.ocre, [0, A / 2, -d / 2]],
      [cx(w, 0.1, d), COR.clara, [0, 0.05, 0]], [cx(4, 0.2, 0.24), COR.madeira, [0, 2.75, d / 2]],
      ...[-1.95, -0.65, 0.65, 1.95].map((x) => [cx(0.1, 4.5, 0.2), COR.madeira, [x, 2.3, d / 2]]),
      [cx(2.6, 0.9, 0.6), COR.madeira, [-0.3, 0.55, 1.6]], [cx(2.7, 0.06, 0.7), COR.madeiraEsc, [-0.3, 1.02, 1.6]],
      ...Array.from({ length: 10 }, (_, i) => [cil(0.06, 0.06, 0.14, 8), pote[i % 4], [-1.4 + i * 0.24, 1.12, 1.6]]),
      [cx(3.8, 1.8, 0.3), COR.madeira, [0, 1.3, -2.9]],
      ...[0.7, 1.3, 1.9].flatMap((y, n) => [[cx(3.7, 0.04, 0.34), COR.madeiraEsc, [0, y, -2.85]], ...Array.from({ length: 12 }, (_, i) => [cx(0.18, 0.2, 0.16), caixa[(i + n) % 4], [-1.65 + i * 0.3, y + 0.12, -2.85]])]),
      [cil(0.008, 0.008, 1.2, 4), '#2b2522', [0, 4.6, 0.6]], [new T.TorusGeometry(0.45, 0.02, 6, 24), '#2b2522', [0, 4, 0.6], [Math.PI / 2, 0, 0]],
      ...Array.from({ length: 8 }, (_, i) => [cil(0.025, 0.025, 0.1, 6), '#f3e6cf', [Math.cos(i * 0.785) * 0.45, 4.08, 0.6 + Math.sin(i * 0.785) * 0.45]]),
    ]), pintado, torre);
    for (let i = 0; i < 8; i++) add(bola(0.03, 6), lampada, torre, false).position.set(Math.cos(i * 0.785) * 0.45, 4.17, 0.6 + Math.sin(i * 0.785) * 0.45);
    const inc = Math.atan(alto / (w / 2)), c = Math.hypot(alto, w / 2);
    for (const k of [0, Math.PI]) {
      const g = new T.Group(), a = new T.Group();
      g.rotation.y = k + Math.PI / 2; a.position.set(0, A, w / 2); a.rotation.x = inc; g.add(a); torre.add(g);
      add(junta([[cx(d + 0.9, 0.12, c + 0.45), COR.madeira, [0, 0.03, 0.22 - c / 2]]]), pintado, a); telhas(a, d + 0.9, c + 0.45);
    }
    const rot = textura(512, 512, (x) => {
      const disco = (cor, r) => { x.fillStyle = cor; x.beginPath(); x.arc(256, 256, r, 0, 7); x.fill(); };
      const diz = (t, y, f, cor) => { x.fillStyle = cor; x.font = f; x.fillText(t, 256, y); };
      disco(COR.dourado, 254); disco('#fffaf0', 226); x.textAlign = 'center';
      diz('CASA', 130, '600 44px Georgia', '#8a6a25'); diz('TRADIÇÃO', 182, '600 44px Georgia', '#8a6a25');
      x.fillStyle = COR.vermelho; x.fillRect(8, 214, 496, 112);
      diz('Goulart', 302, 'italic 700 92px Georgia', '#fff'); diz('DESDE 1991', 390, '600 34px Georgia', '#8a6a25');
    });
    const p = add(new T.CircleGeometry(1.02, 40), new T.MeshStandardMaterial({ map: rot, transparent: true, roughness: 0.6, emissive: '#ffffff', emissiveMap: rot, emissiveIntensity: 0.22 }), torre, false);
    p.position.set(0, 5.35, d / 2 + 0.12);
  }

  /* pergolado com varal de lâmpadas, banco, agaves, pedras e arvoredo */
  const jd = [];
  for (const x of [-15.2, -10.2]) jd.push([cx(0.26, 2.9, 0.26), COR.madeira, [x, 1.45, 8]]);
  jd.push([cx(6, 0.2, 0.2), COR.madeira, [-12.7, 2.95, 8]]);
  for (let i = 0; i < 11; i++) jd.push([cx(0.1, 0.18, 3.8), COR.madeira, [-15.3 + i * 0.52, 3.12, 6.7]]);
  jd.push([cx(1.7, 0.08, 0.45), COR.madeira, [-14.1, 0.47, 6.4]], ...[-14.85, -13.35].map((x) => [cx(0.08, 0.42, 0.4), COR.madeiraEsc, [x, 0.22, 6.4]]), [cx(1.7, 0.4, 0.06), COR.madeira, [-14.1, 0.75, 6.18]]);
  const folha = new T.ConeGeometry(0.075, 1, 4); folha.translate(0, 0.5, 0);
  for (const [x, z, t] of [[-8, 7.1, 1.1], [-4.6, 7.2, 0.9], [-1.6, 6.9, 1], [2.2, 7.2, 0.85], [5, 7, 1.1], [8.4, 7.1, 0.95], [-16.1, 7.2, 1.2], [10.6, 4.6, 1], [10.7, -1, 0.9]]) {
    for (let i = 0; i < 18; i++) { const g = folha.clone(); g.scale(1, t, 1); g.rotateX(0.22 + (i / 18) * 0.95); g.rotateY(i * 2.4); jd.push([g, i % 3 ? COR.agave : '#86ab7c', [x, 0.05, z]]); }
    for (let i = 0; i < 5; i++) jd.push([new T.DodecahedronGeometry(0.16 + ale() * 0.14), i % 2 ? COR.pedra : '#b3a48f', [x + Math.cos(i * 1.3) * 0.95, 0.08, z + Math.sin(i * 1.3) * 0.5], [ale() * 3, ale() * 3, 0]]);
  }
  for (const [x, z, r] of [[-15.2, -5.6, 1.6], [-11.6, -6.8, 1.25], [-13.2, -3.9, 1.1], [11, -7.2, 1.2]]) {
    jd.push([cil(0.14, 0.2, 1.8, 7), COR.madeiraEsc, [x, 0.9, z]]);
    for (const [a, b, c, k] of [[0, 2.5, 0, 1], [0.6, 2, 0.4, 0.7], [-0.6, 2.1, -0.3, 0.72]]) jd.push([new T.IcosahedronGeometry(r * k, 2), k === 1 ? '#4f7d45' : '#5f8f4e', [x + a * r * 0.8, b * 0.95, z + c * r]]);
  }
  const fio = [];
  const bulbos = new T.InstancedMesh(bola(0.06, 8), lampada, 24);
  { let n = 0; for (const z of [5.4, 7.9]) for (let i = 0; i < 12; i++) { const yy = (k) => 2.92 - Math.sin((k / 11) * Math.PI) * 0.32, x = -15 + i * 0.42; bulbos.setMatrixAt(n++, M.makeTranslation(x, yy(i) - 0.04, z)); if (i) fio.push(osso([x - 0.42, yy(i - 1) + 0.02, z], [x, yy(i) + 0.02, z], 0.008, '#2b2522')); } }
  casa.add(bulbos); add(junta(jd)); add(junta(fio), pintado, casa, false);
  const fogo = new T.MeshStandardMaterial({ color: '#ff8a3c', emissive: '#ff6a1f' });
  for (const l of brasa) add(cx(0.34, 0.22, 0.34), fogo, casa, false).position.set(l.position.x, 0.14, l.position.z);

  /* gente */
  const GEOS = GENTE.map((d) => ({ sentado: pessoa(d, true), pe: pessoa(d, false) }));
  // na porta: o gaúcho de cuia, uma moça chegando, uma senhora no banco e o caramelo
  for (const [d, x, z, r, sentado] of [[0, -11.5, 7.15, 0.65, false], [1, -10.75, 6.75, -0.85, false], [3, -14.1, 6.45, 0.1, true]]) {
    const m = add(GEOS[d][sentado ? 'sentado' : 'pe'], matGente); m.position.set(x, sentado ? 0 : 0.06, z); m.rotation.y = r;
  }
  const dog = add(cachorro(), matGente); dog.position.set(-12.3, 0.06, 7.7); dog.rotation.y = 1.25;

  const MOVEIS = geoMoveis();
  const exames = {};
  const novo = (nome, max, desenha, malhas) => { exames[nome] = { desenha, malhas, itens: Array.from({ length: max }, () => ({ x: 0, z: 0, y: 0, r: 0, s: 0, ax: 0, az: 0, ay: 0, ar: 0, as: 0, espera: 0 })) }; };
  const instancias = (geo, mat, max) => { const m = new T.InstancedMesh(geo, mat, max); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; for (let i = 0; i < max; i++) m.setMatrixAt(i, ZERO); casa.add(m); return m; };
  for (const [nome, max] of [['cadeira', 100], ['redonda', 13], ['reta', 20], ['alta', 25]]) {
    const m = instancias(MOVEIS[nome], matMovel, max);
    novo(nome, max, (i, mt) => m.setMatrixAt(i, mt), [m]);
  }
  // a pessoa i usa a figura i % 10, sentada ou em pé conforme a montagem
  const POR = Math.ceil(100 / GENTE.length), figuras = GEOS.map((g) => [instancias(g.sentado, matGente, POR), instancias(g.pe, matGente, POR)]);
  let sentados = true;
  novo('gente', 100, (i, mt) => { const [a, b] = figuras[i % GENTE.length], j = Math.floor(i / GENTE.length); (sentados ? a : b).setMatrixAt(j, mt); (sentados ? b : a).setMatrixAt(j, ZERO); }, figuras.flat());

  const atraso = { gente: 0.25, cadeira: 0.12 };
  const poe = (nome, lista, y, ritmo) => exames[nome].itens.forEach((o, i) => {
    const a = lista[i];
    if (!a) { o.as = 0; o.espera = 0; return; }
    if (o.s < 0.02) { o.x = a.x; o.z = a.z; o.y = y; o.r = a.r || 0; }
    o.ax = a.x; o.az = a.z; o.ay = y; o.ar = a.r || 0;
    if (!o.as) o.espera = Math.min(1.1, i * ritmo) + (atraso[nome] || 0);
    o.as = 1;
  });

  /* peças que aparecem inteiras */
  const pecas = {};
  const peca = (nome, pos, partes) => { const g = new T.Group(); g.position.set(...pos); add(junta(partes), matMovel, g); casa.add(g); pecas[nome] = { g, s: 0, as: 0, espera: 0 }; return g; };
  const slide = textura(512, 256, (x) => { x.fillStyle = '#fbf7ec'; x.fillRect(0, 0, 512, 256); x.fillStyle = COR.vermelho; x.fillRect(40, 48, 200, 22); x.fillStyle = '#cdbf9f'; for (let i = 0; i < 4; i++) x.fillRect(40, 100 + i * 30, 300 - i * 40, 12); x.fillStyle = '#e3b341'; x.beginPath(); x.arc(400, 140, 62, 0, 7); x.fill(); });
  const matSlide = new T.MeshStandardMaterial({ map: slide, emissive: '#ffffff', emissiveMap: slide, emissiveIntensity: 0.35 });
  const tl = peca('telao', [-8.95, 0.1, 0.65], [[cx(0.08, 1.75, 3.3), '#2a2420', [0, 1.85, 0]]]);
  const quadroTela = add(new T.PlaneGeometry(3.1, 1.58), matSlide, tl, false); quadroTela.position.set(0.05, 1.85, 0); quadroTela.rotation.y = Math.PI / 2;
  peca('pulpito', [-7.5, 0.1, -2.2], [[cx(0.45, 1, 0.5), COR.madeira, [0, 0.5, 0]], [cx(0.5, 0.05, 0.6), COR.madeiraEsc, [0.02, 1.06, 0], [0, 0, 0.2]], [cx(0.02, 0.14, 0.3), COR.dourado, [0.235, 0.72, 0]]]);
  peca('palco', [-7.75, 0.1, 0.65], [[cx(1.7, 0.28, 5.2), COR.madeira, [0, 0.14, 0]], [cx(1.72, 0.04, 5.22), COR.vermelho, [0, 0.29, 0]], [cx(0.5, 0.75, 1.3), COR.branco, [0, 0.68, 0.9]],
    ...sobe([...trofeu(0, 0.5), ...trofeu(0, 0.9, 0.42), ...trofeu(0, 1.3)], 1.05)]);
  { // varal de lâmpadas, para coquetel e festa
    const g = new T.Group(), f = [], luzes = new T.InstancedMesh(bola(0.075, 8), lampada, 56);
    let n = 0;
    for (const x of [-6, -2, 2, 6]) {
      let ant = null;
      for (let i = 0; i <= 15; i++) {
        const u = i / 15, z = -5.3 + u * 10.6, y = 2.95 - Math.sin(u * Math.PI) * 0.5;
        if (ant) f.push(osso([x, ant[1], ant[0]], [x, y, z], 0.01, '#3a2418'));
        if (i && i < 15) luzes.setMatrixAt(n++, M.makeTranslation(x, y - 0.1, z));
        ant = [z, y];
      }
    }
    luzes.frustumCulled = false; g.add(luzes); add(junta(f), pintado, g, false); casa.add(g); pecas.varal = { g, s: 0, as: 0, espera: 0 };
  }
  // mesa do café com o que a padaria e a confeitaria da Casa fazem: cuca, pão, chimarrão, sonho, bolo, cuca de doce de leite, geleias
  const X0 = 1.1, Z = -4.85;
  peca('cafe', [X0 + 3, 0.1, Z], [[cx(6.2, 0.74, 0.82), COR.madeira, [0, 0.37, 0]], [xadrez(cx(6.3, 0.04, 0.9), COR.xadrez, COR.toalha, 28, 4, true), null, [0, 0.76, 0]], [xadrez(cx(6.32, 0.3, 0.92), COR.xadrez, COR.toalha, 28, 2, true), null, [0, 0.62, 0]]]);
  const termica = (c, x) => [[cil(0.11, 0.12, 0.36, 16), c, [x, 0.18, 0]], [cil(0.07, 0.11, 0.07, 16), '#2a2420', [x, 0.39, 0]], [cx(0.04, 0.16, 0.05), '#2a2420', [x, 0.26, 0.13]]];
  const pote = (c, x) => [[cil(0.07, 0.07, 0.13, 12), '#e9f1ee', [x, 0.07, 0]], [cil(0.062, 0.062, 0.1, 12), c, [x, 0.06, 0]], [xadrez(cil(0.09, 0.075, 0.04, 12), COR.xadrez, COR.toalha, 8, 1), null, [x, 0.15, 0]]];
  const tabua = [cx(0.62, 0.025, 0.42), '#9a6a3a', [0, 0.012, 0]];
  const comida = [
    [tabua, ...sobe(cuca(0.5, 0.32), 0.025)],
    paes(),
    [...termica(COR.vermelho, -0.2), ...ITEM.cuia([0.05, 0.08, 0.05]), ...termica('#b9bcc2', 0.24)],
    Array.from({ length: 12 }, (_, i) => [cil(0.05, 0.035, 0.07, 10), COR.louca, [(i % 4) * 0.14 - 0.21, 0.04, (Math.floor(i / 4) - 1) * 0.15]]),
    [[cx(0.72, 0.04, 0.5), COR.louca, [0, 0.02, 0]], ...Array.from({ length: 12 }, (_, i) => { const x = (i % 4) * 0.16 - 0.24, z = (Math.floor(i / 4) - 1) * 0.15; return [[bola(0.06, 9), '#d9953f', [x, 0.08, z]], [elipse(0.035, 1.2, 0.6, 1.2), '#fbf3e2', [x, 0.13, z]]]; }).flat()],
    [[cil(0.34, 0.34, 0.03, 24), '#ffffff', [0, 0.14, 0]], [cil(0.06, 0.1, 0.13, 10), '#ffffff', [0, 0.065, 0]], ...sobe(bolo3(), 0.155)],
    [tabua, ...Array.from({ length: 10 }, (_, i) => [cx(0.12, 0.035, 0.08), i % 3 ? '#b8732e' : '#e0a24f', [(i % 5) * 0.12 - 0.24, 0.045 + Math.floor(i / 5) * 0.035, (i % 2) * 0.1 - 0.05], [0, (i % 3) * 0.3, 0]])],
    [...pote('#c27a1f', -0.16), ...pote('#7a8a2a', 0), ...pote('#e9b84a', 0.16)],
  ];
  comida.forEach((p, i) => peca('item' + i, [X0 + 0.4 + i * 0.745, 0.89, Z], p));

  /* estado */
  let abertura = 0, deAb = 0, paraAb = 0, iniAb = 0, luz = 'noite', l0 = null, iniLuz = 0;
  let vista = inicio, giro = 0, giroAlvo = 0, margem = { baixo: 0, direita: 0, topo: 0 }, W = 1, H = 1, pr = 1;
  let cv = null, deV = null, iniV = 0, durV = 1, rodando = false, visivel = true, antes = 0, balanco = !reduzido, primeira = true, rodada = 0, chegada = !reduzido;
  const estadoLuz = (n) => { const l = LUZ[n]; return { ...l, sol: new T.Color(l.sol), ceu: new T.Color(l.ceu), chao: new T.Color(l.chao), pos: new T.Vector3(...l.pos) }; };
  let agoraLuz = estadoLuz(luz);

  function aplicaLuz(t) {
    const b = estadoLuz(luz), a = l0 || b, L = {};
    for (const k in b) L[k] = typeof b[k] === 'number' ? a[k] + (b[k] - a[k]) * t : a[k].clone().lerp(b[k], t);
    agoraLuz = L;
    sol.color.copy(L.sol); sol.intensity = L.si; sol.position.copy(L.pos); aro.intensity = L.aro;
    ceu.color.copy(L.ceu); ceu.groundColor.copy(L.chao); ceu.intensity = L.hi;
    for (const x of dentro) x.intensity = L.dentro;
    for (const x of brasa) x.intensity = L.jardim * 5;
    varanda.intensity = L.jardim * 7; loja.intensity = 2 + L.jardim * 6;
    fogo.emissiveIntensity = 0.15 + L.jardim; lampada.emissiveIntensity = 0.5 + L.dentro / 18; vidro.emissiveIntensity = L.vidro;
  }
  function alvoCamera() {
    const v = VISTAS[vista], lw = Math.max(120, W - margem.direita), lh = Math.max(120, H - margem.baixo - margem.topo), pe = lw < lh * 1.15;
    const raio = pe ? v.raioPe : v.raio, meia = Math.tan((cam.fov * Math.PI) / 360);
    // tem que caber na largura livre e na altura livre
    const d = Math.max((raio * H) / (lw * meia), (raio * (LARGAS.has(vista) ? 0.66 : 0.5) * H) / (lh * meia));
    return { x: v.alvo[0], y: v.alvo[1], z: v.alvo[2], az: pe ? v.azPe : v.az, el: v.el, d };
  }
  const parada = () => vista === 'entrada' || vista === 'fechada';
  function poeCamera(c, tempo) {
    const az = c.az + giro + (balanco && parada() && !iniV ? Math.sin(tempo / 5200) * 0.045 : 0), ce = Math.cos(c.el);
    cam.position.set(c.x + Math.sin(az) * ce * c.d, c.y + Math.sin(c.el) * c.d, c.z + Math.cos(az) * ce * c.d);
    cam.lookAt(c.x, c.y, c.z);
    cam.setViewOffset(W, H, margem.direita / 2, (margem.baixo - margem.topo) / 2, W, H);
  }
  const passo = (o, k, dt, v) => {
    const d = o['a' + k] - o[k];
    if (Math.abs(d) < 0.002) { o[k] = o['a' + k]; return false; }
    o[k] += d * (1 - Math.exp(-dt * v)); return true;
  };
  const VEL = [['x', 6], ['z', 6], ['y', 9], ['r', 7]];
  // entre a porta e o salão a câmera faz um arco, como uma grua: sobe no meio e desce sobre as mesas
  const ARCO = { entrada: { aberta: 0.34, cafe: 0.3 }, aberta: { entrada: 0.3 }, cafe: { entrada: 0.3 } };
  function quadro(t) {
    rodando = false;
    if (!visivel) return;
    const dt = Math.min(0.05, Math.max(0, (t - antes) / 1000) || 0.016), dr = reduzido ? 9 : dt;
    antes = t;
    let mexe = false;
    const anda = (ini, dur) => { const p = Math.min(1, Math.max(0, (t - ini) / (reduzido ? 1 : dur))); if (p < 1) mexe = true; return p; };
    if (chegada) { // primeira cena: a câmera chega pela estrada e se aproxima da porta
      chegada = false; const b0 = alvoCamera();
      deV = { ...b0, d: b0.d * 1.9, el: b0.el + 0.2, az: b0.az + 0.5, arco: 0 }; iniV = t; durV = 3800;
    }
    if (iniAb) { const p = anda(iniAb, 2600); abertura = deAb + (paraAb - deAb) * suave(p); if (p === 1) iniAb = 0; }
    aguas.forEach((a, i) => (a.rotation.x = Math.max(0, Math.min(1, abertura * 1.12 - i * 0.12)) * 2.82));
    if (iniLuz) { const p = anda(iniLuz, 1100); aplicaLuz(p); if (p === 1) { iniLuz = 0; l0 = null; } }
    const b = alvoCamera();
    if (iniV) {
      const p = anda(iniV, durV), e = suave(p); cv = {};
      for (const k of ['x', 'y', 'z', 'az', 'el']) cv[k] = deV[k] + (b[k] - deV[k]) * e;
      cv.d = Math.exp(Math.log(deV.d) + (Math.log(b.d) - Math.log(deV.d)) * e); // distância em escala: aproximação sem tranco
      cv.el += Math.sin(p * Math.PI) * deV.arco;
      if (p === 1) iniV = 0;
    } else cv = b;
    if (Math.abs(giroAlvo - giro) > 0.001) { giro += (giroAlvo - giro) * (1 - Math.exp(-dt * 9)); mexe = true; }
    for (const ex of Object.values(exames)) {
      ex.itens.forEach((o, i) => {
        if (o.espera > 0) { o.espera -= dr; mexe = true; } else {
          for (const [k, v] of VEL) if (passo(o, k, dr, v)) mexe = true;
          if (passo(o, 's', dr, o.as ? 8 : 14)) mexe = true;
        }
        const cai = o.as ? (1 - o.s) * 1.5 : 0;
        ex.desenha(i, o.s < 0.001 ? ZERO : M.compose(V.set(o.x, o.y + 0.1 + cai, o.z), Q.setFromAxisAngle(CIMA, o.r), S.setScalar(o.s)));
      });
      let ult = -1; ex.itens.forEach((o, i) => { if (o.s >= 0.001) ult = i; });
      if (ex.malhas.length === 1) ex.malhas[0].count = ult + 1;
      else ex.malhas.forEach((m, k) => { const f = k >> 1; m.count = ult >= f ? Math.floor((ult - f) / GENTE.length) + 1 : 0; });
      for (const m of ex.malhas) m.instanceMatrix.needsUpdate = true;
    }
    for (const o of Object.values(pecas)) {
      if (o.espera > 0) { o.espera -= dr; mexe = true; } else if (passo(o, 's', dr, 8)) mexe = true;
      o.g.scale.setScalar(Math.max(0.0001, o.s)); o.g.visible = o.s > 0.01;
    }
    poeCamera(cv, t);
    R.render(cena, cam);
    if (primeira) { primeira = false; aoDesenhar?.(); }
    if (mexe || (balanco && parada())) acorda();
  }
  function acorda() { if (!rodando && visivel) { rodando = true; rodada = requestAnimationFrame(quadro); } }
  const mostra = (nome, sim, espera = 0) => { const o = pecas[nome]; if (o.as !== +sim) { o.as = +sim; o.espera = sim ? espera : 0; } };
  const dimensiona = (w, h, m, p) => { W = w; H = h; pr = p; margem = { topo: 0, baixo: 0, direita: 0, ...m }; R.setPixelRatio(p); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  function monta(oc, n) {
    const m = montagem(oc.forma, n);
    for (const t of ['redonda', 'reta', 'alta']) poe(t, t === m.tipo ? m.mesas : [], 0, 0.05);
    poe('cadeira', m.cadeiras ? m.lugares : [], 0, 0.012);
    if (sentados !== m.cadeiras) { // trocou de sentado para em pé: some quem estava, todos voltam caindo
      sentados = m.cadeiras;
      for (const ms of exames.gente.malhas) for (let j = 0; j < POR; j++) ms.setMatrixAt(j, ZERO);
      for (const o of exames.gente.itens) o.s = 0;
    }
    poe('gente', m.lugares, 0, 0.012);
    mostra('telao', oc.forma === 'auditorio' || oc.forma === 'trabalho', 0.2); mostra('pulpito', oc.forma === 'auditorio', 0.3); mostra('palco', !!oc.palco, 0.2);
    mostra('varal', oc.id === 'festa' || oc.id === 'coquetel', 0.5);
  }

  /* miniaturas dos cartões de ocasião: uma bandeja de madeira com a cena de cada uma */
  function vitrine(id, w, h) {
    const mini = new T.Scene(), descarte = [], g = new T.Group(); mini.add(g);
    const s = new T.DirectionalLight('#fff1dc', 3.2); s.position.set(3, 6, 4); s.castShadow = true; s.shadow.mapSize.setScalar(1024); s.shadow.radius = 3; s.shadow.normalBias = 0.02;
    Object.assign(s.shadow.camera, { left: -2.2, right: 2.2, top: 2.2, bottom: -2.2, near: 1, far: 15 }); s.shadow.camera.updateProjectionMatrix();
    const a = new T.DirectionalLight('#ffc48a', 1.8); a.position.set(-4, 3, -4);
    mini.add(s, a, new T.HemisphereLight('#fff6e8', '#8a6148', 1.5));
    const p = (geo, mat, x, y, z, r = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = r; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
    const nova = (partes, mat = matMovel) => { const geo = junta(partes); descarte.push(geo); return [geo, mat]; };
    p(...nova([[cil(1.5, 1.56, 0.16, 48), '#8a4b22', [0, -0.08, 0]], [cil(1.42, 1.42, 0.02, 48), '#efe7d6', [0, 0.005, 0]]], pintado), 0, 0, 0);
    const gente = (i, x, z, r, sent, y = 0) => p(GEOS[i][sent ? 'sentado' : 'pe'], matGente, x, y, z, r);
    const cad = (x, z, r) => p(MOVEIS.cadeira, matMovel, x, 0, z, r);
    if (id === 'palestra') {
      p(...nova([[cx(1.7, 0.95, 0.06), '#2a2420', [0, 1.15, -1.05]], [cx(0.05, 0.7, 0.05), '#2a2420', [-0.6, 0.35, -1.05]], [cx(0.05, 0.7, 0.05), '#2a2420', [0.6, 0.35, -1.05]]]), 0, 0, 0);
      const t = p(new T.PlaneGeometry(1.58, 0.82), matSlide, 0, 1.15, -1.015); t.castShadow = false;
      p(...nova([[cx(0.4, 0.9, 0.36), COR.madeira, [0, 0.45, 0]], [cx(0.44, 0.04, 0.42), COR.madeiraEsc, [0, 0.92, 0]]]), 0.75, 0, -0.55, -0.5);
      gente(8, 0.78, -0.85, -0.3, false);
      [[-0.65, 0.05], [0, 0.05], [-0.35, 0.7], [0.3, 0.7], [0.65, 0.05]].forEach(([x, z], i) => { cad(x, z, Math.PI); gente([0, 1, 2, 5, 7][i], x, z, Math.PI, true); });
    } else if (id === 'curso') {
      p(...nova([[cx(2.1, 0.05, 0.62), COR.clara, [0, 0.75, 0]], ...[-0.95, 0.95].flatMap((x) => [[cx(0.05, 0.72, 0.5), COR.clara, [x, 0.37, 0]]]),
        ...leva(sobe(notebook(), 0.775), -0.6, 0.06), ...leva(sobe(caderno(), 0.775), 0.05, 0.08), ...leva(sobe(notebook(), 0.775), 0.65, 0.06),
        ...[-0.35, 0.35].map((x) => [cil(0.03, 0.03, 0.12, 8), '#cfe7ef', [x, 0.84, -0.18]]), [cx(0.24, 0.04, 0.16), '#9a6a3a', [-0.1, 0.795, -0.16]], ...sobe(cuca(0.2, 0.13), 0.815).map(([gg, c, pp]) => [gg, c, [pp[0] - 0.1, pp[1], pp[2] - 0.16]])]), 0, 0, 0.15);
      [-0.6, 0.05, 0.65].forEach((x, i) => { cad(x, -0.4, 0); gente([8, 3, 9][i], x, -0.4, 0, true); });
    } else if (id === 'premiacao') {
      p(...nova([[cx(2, 0.32, 0.95), COR.madeira, [0, 0.16, 0]], [cx(2.02, 0.04, 0.97), COR.vermelho, [0, 0.34, 0]], [cx(0.5, 0.42, 0.42), COR.branco, [0.45, 0.57, 0]], ...sobe(leva(trofeu(0, 0, 0.75), 0.45, 0), 0.78), [cx(0.05, 1.2, 0.05), COR.madeiraEsc, [-0.9, 0.9, -0.4]], [cx(0.04, 0.6, 0.9), COR.vermelho, [-0.88, 1.15, -0.4], [0, Math.PI / 2, 0]]]), 0, 0, -0.55);
      gente(4, -0.15, -0.5, 0.25, false, 0.36); gente(1, 0.75, 0.55, -2.7, false); gente(6, -0.5, 0.7, 2.8, false); gente(5, 0.15, 0.95, 3.1, false);
    } else if (id === 'coquetel') {
      p(MOVEIS.alta, matMovel, 0, 0, 0); gente(9, 0.62, 0.22, -1.9, false); gente(0, -0.6, 0.3, 2.05, false); gente(5, 0.05, -0.68, 0.1, false); gente(4, 1.05, -0.75, -0.9, false);
      p(...nova(ITEM.taca([1.02, 1.0, -0.6])), 0, 0, 0);
    } else {
      p(MOVEIS.redonda, matMovel, 0, 0, -0.1);
      p(...nova(leva(sobe(bolo3(), 0.795), 0.2, -0.3)), 0, 0, 0);
      [0.75, -0.55, 2.15].forEach((ang, i) => { const x = Math.sin(ang) * 1.18, z = Math.cos(ang) * 1.18 - 0.1; cad(x, z, ang + Math.PI); gente([2, 7, 0][i], x, z, ang + Math.PI, true); });
    }
    const c = new T.PerspectiveCamera(24, w / h, 0.1, 50); c.position.set(3.35, 3.4, 4.95); c.lookAt(0, 0.48, 0);
    R.setPixelRatio(1); R.setSize(w, h, false); R.setClearColor(0, 0); R.render(mini, c);
    const url = canvas.toDataURL('image/png');
    descarte.forEach((x) => x.dispose()); s.shadow.map?.dispose();
    return url;
  }

  aplicaLuz(1);
  return {
    tamanho(w, h, m) { dimensiona(w, h, m, Math.min(devicePixelRatio || 1, leve ? 1.75 : 2)); acorda(); },
    vai(nome, ms = 1500) {
      if (nome !== vista) { deV = { ...(cv || alvoCamera()), arco: ARCO[vista]?.[nome] || 0 }; vista = nome; giroAlvo = 0; durV = ms; iniV = performance.now(); }
      acorda();
    },
    abre(sim) { if (paraAb === +sim) return; deAb = abertura; paraAb = +sim; iniAb = performance.now(); acorda(); },
    luz(nome) { if (nome === luz) return; l0 = agoraLuz; luz = nome; iniLuz = performance.now(); acorda(); },
    monta(oc, n) { monta(oc, n); acorda(); },
    cafe(sim) { mostra('cafe', sim); comida.forEach((_, i) => mostra('item' + i, sim, 0.35 + i * 0.12)); acorda(); },
    gira(d) { giroAlvo = Math.max(-0.55, Math.min(0.55, giroAlvo + d)); acorda(); },
    visivel(v) { visivel = v; if (v) { antes = performance.now(); acorda(); } },
    // quadro parado, para as imagens da página: resolve toda animação na hora
    foto({ w, h, vista: v, aberto = 1, margem: m, giro: g = 0, ...ajuste }) {
      cancelAnimationFrame(rodada); rodando = true;
      const antigo = { ...VISTAS[v] }; Object.assign(VISTAS[v], ajuste);
      dimensiona(w, h, m, 1);
      vista = v; iniV = iniAb = iniLuz = 0; chegada = false; l0 = null; aplicaLuz(1); abertura = deAb = paraAb = aberto; giro = giroAlvo = g; balanco = false; visivel = true;
      for (const { itens } of Object.values(exames)) for (const o of itens) { o.espera = 0; for (const k of 'xzyrs') o[k] = o['a' + k]; }
      for (const o of Object.values(pecas)) { o.espera = 0; o.s = o.as; }
      quadro(performance.now()); cancelAnimationFrame(rodada); rodando = true;
      VISTAS[v] = antigo;
      return canvas.toDataURL('image/png');
    },
    // miniatura de um cartão (para gerar as imagens dos cartões); devolve o canvas ao tamanho da página
    vitrine(id, w = 480, h = 360) {
      cancelAnimationFrame(rodada); rodando = true;
      const W0 = W, H0 = H, m0 = margem, p0 = pr, url = vitrine(id, w, h);
      dimensiona(W0, H0, m0, p0); rodando = false; acorda();
      return url;
    },
    info: () => ({ parada: !rodando, desenhos: R.info.render.calls, triangulos: R.info.render.triangles }),
  };
}
