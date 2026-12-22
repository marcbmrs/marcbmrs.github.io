// Pinta o J de cabelo: a cor nova avança pelas fibras a partir do ponto de contato.
// Usa o mesmo recorte para todas as cores (tabela de tons sobre o brilho original).
import { tabelaDeCor, distanciaNoCabelo } from './logica.js';

export async function criarPintura(img, canvas) {
  await img.decode().catch(() => {});
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx || !img.naturalWidth) return null;
  const W = Math.min(img.naturalWidth, 960), H = Math.round(img.naturalHeight * W / img.naturalWidth);
  canvas.width = W; canvas.height = H;
  ctx.drawImage(img, 0, 0, W, H);
  let orig;
  try { orig = ctx.getImageData(0, 0, W, H); } catch { return null; }
  const o = orig.data, N = W * H;
  const lum = new Uint8Array(N), alfa = new Uint8Array(N);
  for (let i = 0; i < N; i++) { const p = i * 4; lum[i] = (o[p] * 0.3 + o[p + 1] * 0.55 + o[p + 2] * 0.15) | 0; alfa[i] = o[p + 3]; }
  // grade reduzida para a distância pelo cabelo
  const G = 8, gw = Math.ceil(W / G), gh = Math.ceil(H / G), grade = new Uint8Array(gw * gh);
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (alfa[y * W + x] > 60) grade[((y / G) | 0) * gw + ((x / G) | 0)] = 1;
  // ruído que segue o brilho das fibras + manchas largas: frente irregular
  const ruido = new Float32Array(N); let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const mw = 24, mh = Math.ceil(24 * H / W), manchas = Float32Array.from({ length: (mw + 1) * (mh + 1) }, rnd);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const fx = x / W * mw, fy = y / H * mh, ix = fx | 0, iy = fy | 0, ax = fx - ix, ay = fy - iy, r = (a, b) => manchas[(iy + b) * (mw + 1) + ix + a];
    const m = (r(0, 0) * (1 - ax) + r(1, 0) * ax) * (1 - ay) + (r(0, 1) * (1 - ax) + r(1, 1) * ax) * ay;
    ruido[y * W + x] = m * 0.6 + (lum[y * W + x] / 255) * 0.4;
  }
  const atual = new Uint8ClampedArray(o); // o que está na tela agora
  const saida = ctx.createImageData(W, H);
  let corAtual = 'chocolate', anim = 0, dist = null, maxD = 1;
  const alvoDe = (id) => { const t = tabelaDeCor(id), a = new Uint8ClampedArray(N * 4);
    if (id === 'chocolate') { a.set(o); return a; }
    for (let i = 0; i < N; i++) { const p = i * 4, l = lum[i] * 3; a[p] = t[l]; a[p + 1] = t[l + 1]; a[p + 2] = t[l + 2]; a[p + 3] = alfa[i]; }
    return a; };
  const cache = new Map(); const alvo = (id) => { if (!cache.has(id)) cache.set(id, alvoDe(id)); return cache.get(id); };

  function preparaDistancia(px, py) {
    const d = distanciaNoCabelo(grade, gw, gh, px / G, py / G);
    let m = 1; for (const v of d) if (v !== Infinity && v > m) m = v;
    // completa células fora da grade (fios soltos) com a vizinha mais próxima
    const f = new Float32Array(d); for (let k = 0; k < 3; k++) for (let i = 0; i < f.length; i++) if (f[i] === Infinity) {
      const x = i % gw, y = (i - x) / gw; let b = Infinity;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < gw && ny < gh) b = Math.min(b, d[ny * gw + nx]); }
      if (b !== Infinity) f[i] = b + 1;
    }
    dist = new Float32Array(N);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = f[((y / G) | 0) * gw + ((x / G) | 0)]; dist[y * W + x] = v === Infinity ? m : v; }
    maxD = m + 1;
  }

  function quadro(a, b, t, pig) {
    // t: 0..1 avanço; a frente tem uma concentração de pigmento mais escura e saturada
    const frente = t * (maxD + 8) - 4, larg = 4.5, sd = saida.data;
    for (let i = 0; i < N; i++) {
      const p = i * 4; if (!alfa[i]) { sd[p + 3] = 0; continue; }
      let k = (frente - dist[i] + (ruido[i] - 0.5) * 7) / larg; k = k < 0 ? 0 : k > 1 ? 1 : k;
      const c = k * (1 - k) * 4 * 0.45;
      for (let j = 0; j < 3; j++) { const v = a[p + j] + (b[p + j] - a[p + j]) * k; sd[p + j] = v + (pig[j] * (lum[i] / 255 + 0.25) - v) * c; }
      sd[p + 3] = alfa[i];
    }
    ctx.putImageData(saida, 0, 0);
  }

  // comparação: metade esquerda numa cor, direita na outra
  function comparar(idA, idB, corte) {
    const a = alvo(idA), b = alvo(idB), sd = saida.data, cx = Math.round(W * corte);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, p = i * 4, src = x < cx ? a : b; sd[p] = src[p]; sd[p + 1] = src[p + 1]; sd[p + 2] = src[p + 2]; sd[p + 3] = alfa[i]; }
    for (let y = 0; y < H; y++) for (let d = -1; d <= 1; d++) { const x = cx + d; if (x < 0 || x >= W) continue; const p = (y * W + x) * 4; if (alfa[y * W + x] > 30) { sd[p] = 245; sd[p + 1] = 239; sd[p + 2] = 232; } }
    ctx.putImageData(saida, 0, 0);
  }
  const mostra = (dados) => { saida.data.set(dados); ctx.putImageData(saida, 0, 0); };

  return {
    largura: W, altura: H,
    get cor() { return corAtual; },
    // há cabelo neste ponto (coordenadas relativas 0..1)?
    temCabelo(rx, ry, raio = 10) {
      const cx = Math.round(rx * W), cy = Math.round(ry * H);
      for (let y = cy - raio; y <= cy + raio; y += 2) for (let x = cx - raio; x <= cx + raio; x += 2) if (x >= 0 && y >= 0 && x < W && y < H && alfa[y * W + x] > 120) return true;
      return false;
    },
    pintar(id, rx = 0.72, ry = 0.08, { instantaneo = false, duracao = 1000 } = {}) {
      cancelAnimationFrame(anim);
      const de = new Uint8ClampedArray(atual), para = alvo(id), pig = (tabelaDeCor(id === 'chocolate' ? corAtual : id)).slice(110 * 3, 110 * 3 + 3);
      corAtual = id;
      if (instantaneo) { atual.set(para); mostra(atual); return Promise.resolve(); }
      preparaDistancia(rx * W, ry * H);
      return new Promise((ok) => { const t0 = performance.now();
        const passo = (agora) => { const t = Math.min(1, (agora - t0) / duracao), e = 1 - Math.pow(1 - t, 2.2);
          quadro(de, para, e, pig);
          if (t < 1) anim = requestAnimationFrame(passo); else { atual.set(para); mostra(atual); ok(); } };
        anim = requestAnimationFrame(passo); });
    },
    comparar, mostrarAtual: () => mostra(atual),
  };
}
