// Luz do estudio: caixas de luz proprias, sem HDR de terceiros. O resultado filtrado fica em assets/model/estudio.bin
// (gerado por 3d/web/assa.mjs); montarEstudio refaz o mesmo calculo no aparelho quando o arquivo nao puder ser usado.
import { Scene, Mesh, PlaneGeometry, SphereGeometry, MeshBasicMaterial, Color, DoubleSide, PMREMGenerator, CompressedCubeTexture, DataUtils, RGBAFormat, HalfFloatType, LinearFilter, LinearMipmapLinearFilter } from 'three';
// Cubo filtrado de 256: seis niveis. O arquivo traz do nivel PRIMEIRO em diante; os anteriores so servem a espelhos, que nao existem aqui.
export const LADO = 256, NIVEIS = 6, PRIMEIRO = 2, TETO = 9;
export function montarEstudio(rende) {
  const est = new Scene(), pm = new PMREMGenerator(rende);
  const caixa = (cor, f, x, y, z, w, h) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(cor).multiplyScalar(f), side: DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); est.add(m);
  };
  est.add(new Mesh(new SphereGeometry(40, 24, 16), new MeshBasicMaterial({ color: new Color(.055, .026, .032), side: DoubleSide })));
  caixa(0xffead4, 6.2, -18, 10, 7, 9, 18);    // principal, lateral alta
  caixa(0xf3c3a4, .55, 17, 2, 12, 9, 18);     // preenchimento
  caixa(0xffb870, 7, 17, 7, -13, 5, 20);      // recorte champagne
  caixa(0xffd2a0, 3.2, -18, 4, -12, 3, 18);
  caixa(0xfff0de, 1.9, -4, 22, 1, 13, 7);
  caixa(0x7a2c40, .9, 0, -20, 6, 26, 20);     // rebatimento vinho
  const alvo = pm.fromScene(est, .035, .1, 100, { size: LADO });
  pm.dispose(); est.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  return alvo;
}
export function lerEstudio(bytes) { // raiz quadrada em 8 bits por canal
  const meio = Uint16Array.from({ length: 256 }, (_, i) => DataUtils.toHalfFloat((i / 255) ** 2 * TETO)), um = DataUtils.toHalfFloat(1); let o = 0;
  const faces = Array.from({ length: 6 }, () => ({ width: LADO, height: LADO, isCompressedTexture: true, mipmaps: Array.from({ length: NIVEIS }, (_, l) => {
    const w = LADO >> l, n = w * w, data = new Uint16Array(n * 4);
    if (l >= PRIMEIRO) { for (let i = 0; i < n; i++) { data[i * 4] = meio[bytes[o + i]]; data[i * 4 + 1] = meio[bytes[o + n + i]]; data[i * 4 + 2] = meio[bytes[o + 2 * n + i]]; data[i * 4 + 3] = um; } o += 3 * n; }
    return { width: w, height: w, data };
  }) }));
  const t = new CompressedCubeTexture(faces, RGBAFormat, HalfFloatType);
  t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.isPMREMTexture = true; t.needsUpdate = true; return t;
}
