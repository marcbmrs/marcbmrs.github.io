// Geografia do Rastreador: continentes desenhados à mão, matemática da esfera e montagem da rota.
// Só funções puras (sem DOM), para rodarem também nos testes com `node --test`.
import { countdown } from './time.js';

export const RAD = Math.PI / 180;
const EARTH_KM = 6371;

// ---------- Continentes: polígonos [lon, lat] simplificados, escritos à mão ----------
// kind: 0 = terra, 1 = gelo. Nenhum polígono cruza o meridiano de 180°.
export const LAND = [
  { name: 'América do Norte', kind: 0, pts: [[-168,66],[-162,70],[-156,71],[-141,70],[-128,70],[-115,68],[-108,68],[-96,68],[-94,72],[-85,70],[-82,67],[-87,64],[-94,60],[-92,57],[-85,55],[-82,52],[-79,51],[-79,55],[-77,57],[-78,62],[-72,62],[-68,58],[-64,60],[-61,56],[-56,52],[-60,50],[-66,50],[-65,47],[-61,46],[-66,44],[-70,43],[-70,41],[-74,40],[-76,35],[-81,31],[-80,26],[-82,25],[-83,29],[-85,30],[-90,29],[-94,29],[-97,27],[-97,22],[-95,19],[-91,19],[-90,21],[-87,21],[-88,16],[-84,15],[-83,11],[-79,9],[-77,8],[-80,7],[-83,8],[-86,11],[-88,13],[-92,14],[-96,16],[-101,17],[-105,20],[-106,23],[-110,27],[-113,31],[-115,31],[-117,33],[-121,35],[-124,40],[-124,47],[-128,51],[-133,56],[-140,60],[-148,61],[-153,58],[-158,56],[-163,55],[-158,59],[-164,60],[-166,63],[-161,64]] },
  { name: 'Baixa Califórnia', kind: 0, pts: [[-115,31],[-113,29],[-110,24],[-109.5,23],[-112,26],[-115,29],[-117,32]] },
  { name: 'Ilha de Baffin', kind: 1, pts: [[-88,73],[-78,73.5],[-70,71],[-62,67],[-65,62],[-72,63.5],[-78,65],[-82,69.5]] },
  { name: 'Ilha Victoria', kind: 1, pts: [[-120,72],[-105,73],[-100,70],[-110,68.5],[-118,70]] },
  { name: 'Ellesmere', kind: 1, pts: [[-95,76],[-85,76],[-75,78],[-62,82],[-75,83],[-90,81],[-100,79]] },
  { name: 'Groenlândia', kind: 1, pts: [[-73,78],[-60,76],[-54,70],[-52,65],[-48,61],[-43,60],[-40,64],[-32,68],[-22,70],[-20,75],[-18,80],[-30,83.5],[-50,82.5],[-65,81]] },
  { name: 'Cuba', kind: 0, pts: [[-84.8,22],[-80,23],[-74.2,20.2],[-77.5,19.9]] },
  { name: 'Hispaniola', kind: 0, pts: [[-74.3,19.8],[-69,19.5],[-68.5,18.3],[-74.3,18.3]] },
  { name: 'América do Sul', kind: 0, pts: [[-77,8],[-72,12],[-68,11.5],[-62,10.5],[-57,6],[-52,5],[-50,1],[-48,-1],[-44,-2.5],[-40,-3],[-37,-5],[-35,-7],[-35.5,-10],[-38,-13],[-39,-17],[-41,-22],[-45,-23.5],[-48,-25.5],[-48.6,-28],[-51,-31],[-53.5,-34],[-56.5,-35],[-57.5,-38],[-62,-39],[-65,-41],[-64,-43],[-67,-46],[-66,-48],[-69,-51],[-68.5,-53],[-71,-54],[-74,-52],[-75,-47],[-73,-42],[-73.5,-37],[-71.5,-30],[-70,-22],[-70.5,-18],[-76,-14],[-79,-8],[-81,-5],[-80,-2],[-80,1],[-78,3],[-77.5,7]] },
  { name: 'Terra do Fogo', kind: 0, pts: [[-68.5,-53],[-65,-54.7],[-69,-55.5],[-72,-54]] },
  { name: 'Eurásia', kind: 0, pts: [[-9,37],[-9.5,43],[-2,43.5],[-1.5,46],[-4.5,48.5],[1.5,50],[4,52],[8,54],[8.5,57],[10.5,57.5],[10,54.5],[14,54],[19,54.5],[21,57],[24,59],[30,60],[23,60],[21.5,63],[25,65.5],[22,65.8],[17.5,62],[18,59.5],[16,56.5],[13,55.5],[11,59],[7,58],[5,61],[10,64.5],[14,68],[20,70],[28,71],[32,69.5],[41,67.5],[40,65],[34,66.5],[34.5,64.5],[38,64],[44,66.5],[44,68.5],[54,68.5],[60,69.5],[68,68.5],[72,72.5],[80,73],[88,75.5],[100,77.5],[112,76.5],[113,74],[128,73],[140,72.5],[150,71],[160,69.8],[170,70],[180,69],[180,65],[178,62.5],[170,60],[163,58],[162,54.5],[156.5,51],[155.5,57],[160,61],[155,59.5],[143,59.5],[135,54.5],[141,53],[140,48],[135,44],[130,42.5],[127.5,39.5],[129.5,35.5],[126.5,34.5],[126,37.5],[124.5,40],[121,40.5],[118,39],[122,37],[119.5,35],[121.5,31],[121,28],[117,23.5],[113,22],[110,21],[108,21.5],[106,19],[109,13],[107,10.5],[105,8.8],[103,12],[100.5,13.5],[99.5,9],[103,3],[104,1.5],[101,3],[98.5,8],[98.5,15],[94.5,16],[94,19.5],[91,22.5],[87,21.5],[80.5,15.5],[80,10.5],[77.5,8],[75,13],[73,19],[72.5,21],[69,22.5],[67,25],[61.5,25],[57,25.5],[56.5,27],[51,28],[48.5,30],[50,26.5],[51.5,24.5],[54,24],[56.5,26],[59.5,22.5],[55,17.5],[52,16.5],[45,13],[43.5,12.7],[42.5,16.5],[39,21.5],[35,28],[34.8,29.5],[34.5,31.5],[36,36],[32,36.5],[27.5,37],[26.5,40],[29,41],[35,42],[41.5,41.5],[39,44],[37,45.5],[39,47],[35,46],[33,45],[30.5,46.5],[28.5,43.5],[28,41.5],[24,40.8],[23,40],[24,38],[22.5,36.5],[21,38.5],[19.5,41],[19,42.5],[14,45.5],[12.5,44],[16,41.5],[18.5,40],[16.5,39],[16,38],[15.5,40],[12,42],[9,44.3],[6,43],[3.5,43.3],[0,39.5],[-0.5,38],[-2,36.7],[-5.5,36],[-7,37]] },
  { name: 'Chukotka', kind: 0, pts: [[-180,69],[-170,66],[-173,64],[-180,65]] },
  { name: 'Grã-Bretanha', kind: 0, pts: [[-5.5,50],[1,51],[1.5,53],[-1.5,55],[-2,57.5],[-3.5,58.6],[-6,57.5],[-5,54.8],[-3,53.5],[-5,52],[-3.5,51.4]] },
  { name: 'Irlanda', kind: 0, pts: [[-10,52],[-6.5,52.2],[-6,54],[-8,55.2],[-10,54]] },
  { name: 'Islândia', kind: 1, pts: [[-24,65.5],[-18,66.4],[-14,65],[-18,63.5],[-22.5,64]] },
  { name: 'Svalbard', kind: 1, pts: [[11,79.5],[21,80.3],[26,79],[18,77]] },
  { name: 'Nova Zembla', kind: 1, pts: [[52,71],[57,73.5],[68,77],[60,76],[54,73.5]] },
  { name: 'África', kind: 0, pts: [[-6,35.8],[-2,35],[3,37],[10,37.3],[11,33.5],[15,32.5],[20,31],[25,32],[32,31.2],[32.5,30],[35.5,24],[37.5,18.5],[43,11.5],[51,12],[48,5],[42,-1.5],[39,-6.5],[40.5,-13],[36,-19],[35,-24.5],[32.5,-28.5],[28,-33],[22,-34.5],[18.5,-34],[15,-27],[12,-17.5],[13.5,-11],[12,-5],[9,-1],[9.5,4],[5,5.5],[-4,5],[-8,4.5],[-13,8.5],[-17,14.5],[-16,20],[-13,27.5],[-10,31]] },
  { name: 'Madagascar', kind: 0, pts: [[49.5,-12.5],[50.5,-16],[47.5,-25],[44,-25],[43.5,-21],[44.5,-16.5]] },
  { name: 'Sri Lanka', kind: 0, pts: [[80,9.7],[81.8,7.5],[80.3,6]] },
  { name: 'Honshu', kind: 0, pts: [[130,31.5],[132,33.5],[135.5,34],[140,35.5],[141.5,38.5],[141.5,41],[140,41],[138.5,37.5],[136,36],[132.5,35.3],[130,33.5]] },
  { name: 'Hokkaido', kind: 0, pts: [[140.5,42],[143,42],[145.5,43.5],[142,45.4],[141,43.2]] },
  { name: 'Taiwan', kind: 0, pts: [[120.2,23],[121.6,25],[121,22]] },
  { name: 'Filipinas', kind: 0, pts: [[120,18.5],[122.3,18],[122,14],[124,13],[126,9],[125.5,6.5],[122,7],[123,10.5],[120.5,13.5]] },
  { name: 'Sumatra', kind: 0, pts: [[95.5,5.5],[98,4],[103.5,-1],[106,-5.8],[104.5,-5.8],[100.5,-2],[97,2]] },
  { name: 'Java', kind: 0, pts: [[105.5,-6.5],[108.5,-6.6],[114.3,-7.7],[114,-8.6],[106,-7.5]] },
  { name: 'Bornéu', kind: 0, pts: [[109,1.5],[113,3.5],[117,7],[119,5],[117.8,1],[116,-4],[110.5,-3],[109,-0.5]] },
  { name: 'Celebes', kind: 0, pts: [[119.5,0.5],[124.5,1.2],[121.5,-1],[123,-5],[120,-5.5],[120,-2]] },
  { name: 'Nova Guiné', kind: 0, pts: [[131,-0.8],[134,-2.5],[138,-1.7],[141,-2.6],[145,-4.5],[147.5,-6],[150.5,-10.3],[146,-8.5],[143,-9],[138,-8.2],[137.5,-5],[133,-4]] },
  { name: 'Austrália', kind: 0, pts: [[114,-22],[114,-26],[115.5,-31.5],[115.5,-34.3],[119,-34.5],[124,-33],[129,-31.7],[134,-32.5],[138,-35],[140.5,-38],[144.5,-38.3],[147,-39],[150,-37.5],[153,-32],[153.5,-27],[149.5,-22],[146,-19],[145.3,-15],[142.5,-10.8],[141.5,-13.5],[140.5,-17.5],[136,-15.5],[136.8,-12.2],[132.5,-11.3],[129.5,-15],[125.5,-14.2],[122,-17.5],[119,-20]] },
  { name: 'Tasmânia', kind: 0, pts: [[144.7,-41],[148.3,-41],[147.5,-43.5],[146,-43.5]] },
  { name: 'Nova Zelândia Norte', kind: 0, pts: [[173,-34.5],[176,-37.5],[178.3,-38],[176.5,-41.3],[174.8,-41.3],[174,-39]] },
  { name: 'Nova Zelândia Sul', kind: 0, pts: [[172.7,-40.6],[174.2,-41.8],[171,-45.8],[168.5,-46.6],[166.5,-45.8],[170,-43]] },
  { name: 'Antártida', kind: 1, pts: [[-180,-90],[-180,-78],[-150,-77],[-120,-74],[-100,-73],[-75,-73],[-66,-66],[-57,-63.5],[-61,-70],[-58,-75],[-35,-78],[-20,-74],[0,-70],[30,-69.5],[55,-66.5],[80,-67.5],[110,-66],[140,-66.5],[165,-71],[170,-78],[180,-78],[180,-90]] }
];

// Ponto dentro de polígono (regra par-ímpar, raio horizontal). pts: [[x, y], ...].
export function pointInPolygon(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function bbox(pts) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of pts) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return [x0, y0, x1, y1];
}

// Em qual tipo de terra o ponto cai: -1 (mar), 0 (terra), 1 (gelo).
let boxes = null;
export function landKind(lon, lat) {
  boxes ||= LAND.map(p => bbox(p.pts));
  for (let i = 0; i < LAND.length; i++) {
    const b = boxes[i];
    if (lon < b[0] || lon > b[2] || lat < b[1] || lat > b[3]) continue;
    if (pointInPolygon(lon, lat, LAND[i].pts)) return LAND[i].kind;
  }
  return -1;
}

export function toVec(lon, lat) {
  const l = lon * RAD, p = lat * RAD, c = Math.cos(p);
  return [c * Math.sin(l), Math.sin(p), c * Math.cos(l)];
}
export function toLonLat(v) {
  return [Math.atan2(v[0], v[2]) / RAD, Math.asin(Math.max(-1, Math.min(1, v[1]))) / RAD];
}
export function angleBetween(a, b) {
  return Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
}
export const distanceKm = (a, b) => angleBetween(a, b) * EARTH_KM;

// Interpolação esférica: ponto no grande círculo entre a e b (vetores unitários), t de 0 a 1.
export function slerp(a, b, t) {
  const w = angleBetween(a, b);
  const s = Math.sin(w);
  if (s < 1e-6) return t < 0.5 ? a.slice() : b.slice();
  const ka = Math.sin((1 - t) * w) / s, kb = Math.sin(t * w) / s;
  return [a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb, a[2] * ka + b[2] * kb];
}

// Malha de pontos dentro dos continentes, com espaçamento quase uniforme na esfera.
// Calculada uma única vez. Acima de 71° de latitude a terra vira gelo; o mar perto do polo norte ganha a calota.
export const GRID_STEP = 2.3;
let landCache = null;
export function landPoints(step = GRID_STEP) {
  if (landCache && landCache.step === step) return landCache;
  const xs = [], kinds = [];
  let row = 0;
  for (let lat = -88; lat <= 88.001; lat += step, row++) {
    const n = Math.max(1, Math.round((360 * Math.cos(lat * RAD)) / step));
    const dl = 360 / n;
    for (let i = 0; i < n; i++) {
      const lon = -180 + (i + (row % 2 ? 0.5 : 0)) * dl + 0.01;
      let kind = landKind(lon, lat);
      if (kind < 0 && lat > 81) kind = 1;
      if (kind < 0) continue;
      if (kind === 0 && lat > 71) kind = 1;
      const v = toVec(lon, lat);
      xs.push(v[0], v[1], v[2]);
      kinds.push(kind);
    }
  }
  landCache = { step, count: kinds.length, xyz: Float32Array.from(xs), kind: Uint8Array.from(kinds) };
  return landCache;
}

// ---------- Cidades ----------
export const CITIES = {
  polo: { name: 'Polo Norte', lon: 0, lat: 90, prep: 'no' },
  toquio: { name: 'Tóquio', lon: 139.69, lat: 35.68, prep: 'em' },
  sydney: { name: 'Sydney', lon: 151.21, lat: -33.87, prep: 'em' },
  nairobi: { name: 'Nairóbi', lon: 36.82, lat: -1.29, prep: 'em' },
  paris: { name: 'Paris', lon: 2.35, lat: 48.86, prep: 'em' },
  lisboa: { name: 'Lisboa', lon: -9.14, lat: 38.72, prep: 'em' },
  'nova-york': { name: 'Nova York', lon: -74.0, lat: 40.71, prep: 'em' },
  mexico: { name: 'Cidade do México', lon: -99.13, lat: 19.43, prep: 'na' },
  recife: { name: 'Recife', lon: -34.88, lat: -8.05, prep: 'em' },
  rio: { name: 'Rio de Janeiro', lon: -43.2, lat: -22.91, prep: 'no' },
  'sao-paulo': { name: 'São Paulo', lon: -46.63, lat: -23.55, prep: 'em' },
  canoas: { name: 'Canoas', lon: -51.18, lat: -29.92, prep: 'em', metro: true },
  cachoeirinha: { name: 'Cachoeirinha', lon: -51.09, lat: -29.95, prep: 'em', metro: true },
  gravatai: { name: 'Gravataí', lon: -50.99, lat: -29.94, prep: 'em', metro: true },
  alvorada: { name: 'Alvorada', lon: -51.08, lat: -29.99, prep: 'em', metro: true },
  'porto-alegre': { name: 'Porto Alegre', lon: -51.23, lat: -30.03, prep: 'em', metro: true },
  viamao: { name: 'Viamão', lon: -51.02, lat: -30.08, prep: 'em', metro: true }
};
export const WORLD = ['toquio', 'sydney', 'nairobi', 'paris', 'lisboa', 'nova-york', 'mexico', 'recife', 'rio', 'sao-paulo'];
export const METRO = ['canoas', 'cachoeirinha', 'gravatai', 'alvorada', 'porto-alegre', 'viamao'];
export const DESTINATIONS = [...METRO.slice().reverse(), 'sao-paulo', 'rio', 'recife', 'lisboa', 'toquio', 'nova-york'];
export const DEFAULT_DESTINATION = 'viamao';

// Rota até o destino. Região metropolitana: mundo inteiro, as outras cinco cidades e a escolhida por último.
// Outras cidades: as demais paradas do mundo na ordem e a escolhida por último.
export function buildRoute(dest = DEFAULT_DESTINATION) {
  if (!DESTINATIONS.includes(dest)) dest = DEFAULT_DESTINATION;
  const ids = CITIES[dest].metro
    ? ['polo', ...WORLD, ...METRO.filter(id => id !== dest), dest]
    : ['polo', ...WORLD.filter(id => id !== dest), dest];
  return ids.map(id => ({ id, ...CITIES[id], vec: toVec(CITIES[id].lon, CITIES[id].lat) }));
}

// Linha do tempo: cada trecho ganha um peso pela distância (com mínimo, para os saltos curtos aparecerem).
// Devolve a duração total (35 a 45 s) e as frações acumuladas de cada parada.
export function buildTimeline(stops) {
  const weights = [];
  for (let i = 1; i < stops.length; i++) {
    const km = distanceKm(stops[i - 1].vec, stops[i].vec);
    weights.push(1.3 + 1.9 * Math.min(1, km / 9000));
  }
  const sum = weights.reduce((a, b) => a + b, 0) || 1;
  const cum = [0];
  weights.forEach(w => cum.push(cum[cum.length - 1] + w / sum));
  cum[cum.length - 1] = 1;
  return { duration: Math.max(35, Math.min(45, sum * 1.28)), cum, weights };
}

// Progresso (0 a 1) → trecho atual. `reached` é a última parada alcançada; `next`, a seguinte.
export function locate(progress, cum) {
  const last = cum.length - 1;
  const p = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  if (p >= 1) return { leg: last - 1, t: 1, reached: last, next: last, done: true };
  let leg = 0;
  while (leg < last - 1 && p >= cum[leg + 1]) leg++;
  const span = cum[leg + 1] - cum[leg];
  return { leg, t: span > 0 ? (p - cum[leg]) / span : 0, reached: leg, next: leg + 1, done: false };
}

export const ease = t => t * t * (3 - 2 * t);

// Posição das cidades no radar regional (viewBox 300 × 210), preservando a posição relativa real.
export const REGION = { w: 300, h: 210, lon: -51.11, lat: -30.0, pxKm: 7.4 };
export function regionXY(lon, lat) {
  return [
    REGION.w / 2 + (lon - REGION.lon) * 96.4 * REGION.pxKm,
    116 + (REGION.lat - lat) * 111 * REGION.pxKm
  ];
}

// Texto da contagem regressiva a partir do resultado de christmas(). Nunca negativo.
const two = n => String(n).padStart(2, '0');
export function clockMessage(c) {
  if (c.phase === 'natal') return { lead: 'Feliz Natal!', value: '', tail: 'Missão cumprida.' };
  const k = countdown(Math.max(0, Number(c.remaining) || 0));
  const hms = `${two(k.hours)}:${two(k.minutes)}:${two(k.seconds)}`;
  if (c.phase === 'missao') return { lead: 'O trenó está no ar! Meia-noite em', value: hms, tail: '' };
  const days = k.days ? `${k.days} ${k.days === 1 ? 'dia' : 'dias'} e ` : '';
  return { lead: 'Faltam', value: days + hms, tail: 'para o Natal' };
}

// Leituras do painel derivadas dos totais do estado central.
export function fuelFromMagic(magic) {
  const m = Math.max(0, Math.min(100, Number(magic) || 0));
  return Math.round(Math.min(100, 62 + m * 0.38));
}
export function reindeerText(available, total = 8) {
  if (available >= total) return { value: 'Todas', note: 'em excelentes condições', full: 'Todas em excelentes condições' };
  if (available <= 0) return { value: 'Nenhuma', note: 'pronta para voo', full: 'Nenhuma rena pronta para voo' };
  const note = available === 1 ? 'pronta para voo' : 'prontas para voo';
  return { value: `${available} de ${total}`, note, full: `${available} de ${total} ${note}` };
}
