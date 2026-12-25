// Modelos 3D ilustrativos: frascos, potes, caixa e elementos aromáticos.
// Formas genéricas, sem texto e sem reproduzir embalagens oficiais.
import * as THREE from './vendor/three-0.170.0.module.min.js'

const TAU = Math.PI * 2

// ---------- texturas desenhadas ----------
function tela(w, h, desenhar) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  desenhar(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

// Símbolo de molécula (três círculos ligados), inspirado no universo da marca.
function molecula(g, x, y, r, cor) {
  g.strokeStyle = cor
  g.lineWidth = Math.max(1.5, r * 0.16)
  const p = [
    [x, y - r * 1.05],
    [x - r * 0.95, y + r * 0.6],
    [x + r * 0.95, y + r * 0.6],
  ]
  for (const [a, b] of p) {
    g.beginPath()
    g.arc(a, b, r * 0.52, 0, TAU)
    g.stroke()
  }
}

function texRotulo(cor, claro = true) {
  return tela(512, 256, (g, w, h) => {
    g.fillStyle = claro ? '#f4f7f6' : '#0a1513'
    g.fillRect(0, 0, w, h)
    const grad = g.createLinearGradient(0, 0, w, 0)
    grad.addColorStop(0, cor)
    grad.addColorStop(1, '#0b6b4f')
    g.fillStyle = grad
    g.fillRect(0, h * 0.72, w, h * 0.28)
    g.fillRect(0, 0, w, h * 0.05)
    for (const x of [w * 0.25, w * 0.75]) {
      molecula(g, x, h * 0.34, 34, claro ? '#0b6b4f' : cor)
      g.fillStyle = claro ? 'rgba(11,60,48,.5)' : 'rgba(255,255,255,.5)'
      g.fillRect(x - 60, h * 0.56, 120, 4)
      g.fillRect(x - 38, h * 0.62, 76, 3)
    }
  })
}

function texPlaca(cor) {
  return tela(256, 256, (g, w, h) => {
    g.fillStyle = '#07120f'
    g.fillRect(0, 0, w, h)
    g.strokeStyle = cor
    g.lineWidth = 5
    g.strokeRect(14, 14, w - 28, h - 28)
    molecula(g, w / 2, h * 0.42, 46, cor)
    g.fillStyle = 'rgba(255,255,255,.55)'
    g.fillRect(w / 2 - 62, h * 0.74, 124, 5)
    g.fillRect(w / 2 - 38, h * 0.81, 76, 4)
  })
}

function texHalo(cor = '#ffffff') {
  return tela(128, 128, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2)
    r.addColorStop(0, cor)
    r.addColorStop(0.25, cor + 'aa')
    r.addColorStop(1, cor + '00')
    g.fillStyle = r
    g.fillRect(0, 0, w, w)
  })
}

// ---------- materiais ----------
export function criarMateriais() {
  const m = {}
  // vidro com refração de verdade; o líquido é opaco para aparecer através dele
  m.vidro = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.04, metalness: 0, transmission: 1, thickness: 0.22, ior: 1.45,
    attenuationColor: 0xcffff0, attenuationDistance: 1.2, envMapIntensity: 1.8, clearcoat: 1, clearcoatRoughness: 0.03,
  })
  m.prata = new THREE.MeshStandardMaterial({ color: 0xf2f6f7, metalness: 1, roughness: 0.24, envMapIntensity: 1.9 })
  m.prataFosca = new THREE.MeshStandardMaterial({ color: 0xcfd6d9, metalness: 1, roughness: 0.38, envMapIntensity: 1.2 })
  m.preto = new THREE.MeshPhysicalMaterial({ color: 0x07100e, metalness: 0.3, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.4 })
  m.branco = new THREE.MeshPhysicalMaterial({ color: 0xf3f6f5, metalness: 0, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.25, envMapIntensity: 1.1 })
  // caixa rígida forrada de papel texturizado, com interior aveludado
  const grao = tela(256, 256, (g, w) => {
    g.fillStyle = '#808080'
    g.fillRect(0, 0, w, w)
    for (let i = 0; i < 5200; i++) {
      const v = 96 + Math.random() * 64
      g.fillStyle = `rgba(${v},${v},${v},.5)`
      g.fillRect(Math.random() * w, Math.random() * w, 1 + Math.random() * 2.2, 1)
      g.fillRect(Math.random() * w, Math.random() * w, 1, 1 + Math.random() * 2.2)
    }
  })
  grao.wrapS = grao.wrapT = THREE.RepeatWrapping
  grao.repeat.set(7, 5)
  grao.colorSpace = THREE.NoColorSpace
  m.esmeralda = new THREE.MeshPhysicalMaterial({ color: 0x0c8a64, metalness: 0, roughness: 0.58, bumpMap: grao, bumpScale: 0.7, roughnessMap: grao, sheen: 0.5, sheenColor: 0x3fe0b0, sheenRoughness: 0.5, clearcoat: 0.12, clearcoatRoughness: 0.5, envMapIntensity: 1.25 })
  m.esmeraldaEscura = new THREE.MeshPhysicalMaterial({ color: 0x053a2c, metalness: 0, roughness: 0.7, bumpMap: grao, bumpScale: 0.6, sheen: 0.4, sheenColor: 0x2fb890, envMapIntensity: 0.9 })
  m.forro = new THREE.MeshPhysicalMaterial({ color: 0x083f30, roughness: 0.95, metalness: 0, sheen: 1, sheenColor: 0x35d6a6, sheenRoughness: 0.35, bumpMap: grao, bumpScale: 0.3, emissive: 0x0fbf8e, emissiveIntensity: 0 })
  // faces com o emblema em hot stamping (tampa e frente): planos finos sobre o papel
  m.papelTampa = m.esmeralda.clone()
  m.papelFrente = m.esmeralda.clone()
  m.halo = texHalo('#ffffff')
  m.sombra = tela(128, 128, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2)
    r.addColorStop(0, 'rgba(0,0,0,.75)')
    r.addColorStop(0.55, 'rgba(0,0,0,.28)')
    r.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = r
    g.fillRect(0, 0, w, w)
  })
  m.cache = new Map()
  m.liquido = cor => guardar(m, 'liq' + cor, () => new THREE.MeshPhysicalMaterial({
    color: cor, roughness: 0.12, metalness: 0.15, envMapIntensity: 1.5,
    emissive: cor, emissiveIntensity: 0.22, clearcoat: 1, clearcoatRoughness: 0.05,
  }))
  m.rotulo = (cor, claro = true) => guardar(m, 'rot' + cor + claro, () => new THREE.MeshPhysicalMaterial({
    map: texRotulo(cor, claro), roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 1,
  }))
  m.placa = cor => guardar(m, 'placa' + cor, () => new THREE.MeshPhysicalMaterial({
    map: texPlaca(cor), roughness: 0.3, metalness: 0.4, clearcoat: 0.8, envMapIntensity: 1.2,
  }))
  m.cor = (cor, extra = {}) => guardar(m, 'cor' + cor + JSON.stringify(extra), () => new THREE.MeshPhysicalMaterial({
    color: cor, roughness: 0.35, metalness: 0.05, clearcoat: 0.7, clearcoatRoughness: 0.2, envMapIntensity: 1.1, ...extra,
  }))
  return m
}
function guardar(m, chave, criar) {
  if (!m.cache.has(chave)) m.cache.set(chave, criar())
  return m.cache.get(chave)
}

// ---------- peças ----------
function malha(geo, mat, pai, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(geo, mat)
  o.position.set(x, y, z)
  if (pai) pai.add(o)
  return o
}
function cil(rTopo, rBase, h, seg = 40) {
  return new THREE.CylinderGeometry(rTopo, rBase, h, seg)
}
// Bloco de cantos arredondados (largura x altura x profundidade), com a base em y = 0.
function bloco(w, h, d, raio = 0.04) {
  const s = new THREE.Shape()
  const x = -w / 2, y = -d / 2
  s.moveTo(x + raio, y)
  s.lineTo(x + w - raio, y)
  s.quadraticCurveTo(x + w, y, x + w, y + raio)
  s.lineTo(x + w, y + d - raio)
  s.quadraticCurveTo(x + w, y + d, x + w - raio, y + d)
  s.lineTo(x + raio, y + d)
  s.quadraticCurveTo(x, y + d, x, y + d - raio)
  s.lineTo(x, y + raio)
  s.quadraticCurveTo(x, y, x + raio, y)
  const b = Math.min(0.02, h * 0.12)
  const g = new THREE.ExtrudeGeometry(s, { depth: h - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 8 })
  g.rotateX(-Math.PI / 2)
  g.translate(0, b, 0)
  return g
}
// Sólido de revolução a partir de pares [raio, altura].
function torno(pontos, seg = 48) {
  return new THREE.LatheGeometry(pontos.map(([r, y]) => new THREE.Vector2(r, y)), seg)
}
function faixa(raio, h, mat, pai, y) {
  const g = new THREE.CylinderGeometry(raio, raio, h, 48, 1, true)
  const o = malha(g, mat, pai, 0, y, 0)
  o.rotation.y = Math.PI / 2
  return o
}

function perfume(M, cor, escala = 1) {
  const g = new THREE.Group()
  malha(bloco(0.39, 0.44, 0.16, 0.035), M.liquido(cor), g, 0, 0.07, 0)
  const corpo = malha(bloco(0.47, 0.6, 0.23, 0.05), M.vidro, g)
  corpo.renderOrder = 2
  malha(new THREE.BoxGeometry(0.2, 0.2, 0.004), M.placa(cor), g, 0, 0.3, 0.119)
  malha(cil(0.07, 0.085, 0.05), M.prata, g, 0, 0.625, 0)
  malha(cil(0.055, 0.055, 0.05), M.prataFosca, g, 0, 0.67, 0)
  malha(bloco(0.24, 0.2, 0.2, 0.03), M.preto, g, 0, 0.69, 0)
  malha(new THREE.BoxGeometry(0.245, 0.012, 0.205), M.prata, g, 0, 0.7, 0)
  g.scale.setScalar(escala)
  g.userData.altura = 0.89 * escala
  return g
}

function perfumeBolso(M, cor) {
  const g = new THREE.Group()
  malha(cil(0.052, 0.052, 0.34), M.liquido(cor), g, 0, 0.19, 0)
  const v = malha(cil(0.065, 0.065, 0.4), M.vidro, g, 0, 0.2, 0)
  v.renderOrder = 2
  malha(cil(0.066, 0.066, 0.02), M.prata, g, 0, 0.01, 0)
  malha(cil(0.068, 0.068, 0.035), M.prata, g, 0, 0.415, 0)
  malha(cil(0.06, 0.06, 0.16), M.preto, g, 0, 0.51, 0)
  g.userData.altura = 0.59
  return g
}

function frascoCapilar(M, cor, h = 0.82) {
  const g = new THREE.Group()
  const r = 0.125
  malha(torno([[0, 0], [r * 0.94, 0], [r, 0.02], [r, h - 0.04], [r * 0.9, h], [0, h]]), M.branco, g)
  faixa(r + 0.002, h * 0.42, M.rotulo(cor), g, h * 0.45)
  malha(cil(r * 0.72, r * 0.72, 0.09), M.cor(cor, { metalness: 0.5, roughness: 0.25 }), g, 0, h + 0.045, 0)
  malha(cil(r * 0.74, r * 0.74, 0.012), M.prata, g, 0, h + 0.004, 0)
  g.userData.altura = h + 0.09
  return g
}

function pote(M, cor) {
  const g = new THREE.Group()
  malha(torno([[0, 0], [0.18, 0], [0.2, 0.03], [0.2, 0.15], [0.17, 0.17], [0, 0.17]]), M.cor(cor, { roughness: 0.2, clearcoat: 1 }), g)
  malha(cil(0.205, 0.205, 0.075), M.prata, g, 0, 0.205, 0)
  malha(cil(0.19, 0.19, 0.004), M.prataFosca, g, 0, 0.245, 0)
  g.userData.altura = 0.25
  return g
}

function serum(M, cor) {
  const g = new THREE.Group()
  malha(cil(0.07, 0.07, 0.2), M.liquido(cor), g, 0, 0.12, 0)
  const v = malha(torno([[0, 0], [0.085, 0], [0.09, 0.02], [0.09, 0.24], [0.05, 0.3], [0.04, 0.33], [0, 0.33]]), M.vidro, g)
  v.renderOrder = 2
  malha(cil(0.05, 0.05, 0.06), M.prata, g, 0, 0.36, 0)
  malha(torno([[0, 0.39], [0.035, 0.39], [0.04, 0.44], [0.032, 0.5], [0, 0.52]]), M.preto, g)
  g.userData.altura = 0.52
  return g
}

function bisnaga(M, cor) {
  const g = new THREE.Group()
  malha(cil(0.075, 0.075, 0.07), M.cor(cor, { metalness: 0.4, roughness: 0.25 }), g, 0, 0.035, 0)
  const corpo = malha(torno([[0, 0.07], [0.09, 0.07], [0.095, 0.1], [0.085, 0.5], [0.08, 0.56], [0, 0.56]]), M.branco, g)
  corpo.scale.z = 0.78
  const f = faixa(0.094, 0.2, M.rotulo(cor), g, 0.27)
  f.scale.z = 0.78
  malha(new THREE.BoxGeometry(0.17, 0.035, 0.02), M.prataFosca, g, 0, 0.565, 0)
  g.userData.altura = 0.58
  return g
}

function pump(M, cor) {
  const g = new THREE.Group()
  const h = 0.52
  malha(torno([[0, 0], [0.13, 0], [0.14, 0.02], [0.14, h - 0.08], [0.07, h], [0, h]]), M.cor(cor, { roughness: 0.22 }), g)
  faixa(0.142, 0.2, M.rotulo(cor), g, 0.22)
  malha(cil(0.06, 0.06, 0.06), M.prata, g, 0, h + 0.03, 0)
  malha(cil(0.018, 0.018, 0.12), M.prataFosca, g, 0, h + 0.1, 0)
  malha(bloco(0.2, 0.04, 0.07, 0.015), M.preto, g, 0.05, h + 0.15, 0)
  g.userData.altura = h + 0.19
  return g
}

function suplemento(M, cor) {
  const g = new THREE.Group()
  malha(torno([[0, 0], [0.15, 0], [0.165, 0.02], [0.165, 0.3], [0.12, 0.35], [0, 0.35]]), M.branco, g)
  faixa(0.167, 0.2, M.rotulo(cor), g, 0.16)
  malha(cil(0.13, 0.13, 0.08), M.cor(cor, { metalness: 0.6, roughness: 0.22 }), g, 0, 0.39, 0)
  malha(cil(0.132, 0.132, 0.01), M.prata, g, 0, 0.352, 0)
  g.userData.altura = 0.43
  return g
}

const FABRICAS = { perfume, perfumeBolso, frascoCapilar, pote, serum, bisnaga, pump, suplemento }

// Fotos de produto (genéricas, com transparência) que substituem os modelos desenhados.
// A foto é recortada rente ao produto; aqui fica a altura que ele ocupa na cena.
export const FOTOS_PRODUTO = {
  'perfume|#eaa838': ['prod-perfume-ambar', 0.89],
  'perfumeBolso|#1fb388': ['prod-perfume-bolso-verde', 0.6],
  'perfumeBolso|#b0563a': ['prod-perfume-bolso-cobre', 0.6],
  'pote|#f1b9c6': ['prod-pote-rosa', 0.26],
  'pote|#58e0cf': ['prod-pote-turquesa', 0.26],
  'pote|#dfe8ee': ['prod-pote-prata', 0.26],
  'pote|#a6e67a': ['prod-pote-verde', 0.26],
  'serum|#f3c9a8': ['prod-serum-pessego', 0.54],
  'serum|#4fd39a': ['prod-serum-verde', 0.54],
  'bisnaga|#f1b9c6': ['prod-bisnaga-rosa', 0.6],
  'bisnaga|#9fc3d8': ['prod-bisnaga-azul', 0.6],
  'bisnaga|#a6e67a': ['prod-bisnaga-verde', 0.6],
  'frascoCapilar|#58e0cf': ['prod-capilar-turquesa', 0.9],
  'frascoCapilar|#8f7be8': ['prod-capilar-violeta', 0.9],
  'pump|#dfe8ee': ['prod-pump-branco', 0.72],
  'pump|#e9f2e2': ['prod-pump-branco', 0.72],
  'suplemento|#4fd39a': ['prod-suplemento-verde', 0.5],
  'suplemento|#e6c98f': ['prod-suplemento-dourado', 0.5],
}
const texturasFoto = new Map()
function texturaFoto(nome, pasta) {
  if (!texturasFoto.has(nome)) {
    texturasFoto.set(nome, new Promise((ok, falha) => new THREE.TextureLoader().load(`${pasta}${nome}.webp`, tex => {
      tex.colorSpace = THREE.SRGBColorSpace
      tex.anisotropy = 4
      ok(tex)
    }, undefined, falha)))
  }
  return texturasFoto.get(nome)
}

// Devolve um grupo com a base em y = 0. Com foto disponível, o produto é uma imagem
// sempre de frente para a câmera; sem ela (ou se falhar), vale o modelo desenhado.
export function criarProduto(M, tipo, cor, arg, pasta = 'assets/images/') {
  const g = new THREE.Group()
  g.userData.tipo = tipo
  const modelo = () => { const m = FABRICAS[tipo](M, cor, arg); g.add(m); g.userData.altura = m.userData.altura }
  const foto = M.fotos !== false && FOTOS_PRODUTO[`${tipo}|${cor}`]
  if (!foto) { modelo(); return g }
  const escala = tipo === 'perfume' ? (arg || 1) : tipo === 'frascoCapilar' && arg ? arg / 0.82 : 1
  const altura = foto[1] * escala
  g.userData.altura = altura
  texturaFoto(foto[0], pasta).then(tex => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, fog: false }))
    s.center.set(0.5, 0)
    s.scale.set(altura * tex.image.width / tex.image.height, altura, 1)
    s.renderOrder = 3
    g.add(s)
    g.userData.foto = s
    // sombra de contato curta, para o produto assentar na superfície
    const sombra = sombraChao(M, altura * tex.image.width / tex.image.height * 0.75, 0.55)
    sombra.position.y = 0.004
    sombra.scale.y = 0.5
    g.add(sombra)
    g.userData.sombra = sombra
  }, modelo)
  return g
}

// Composição de cada categoria na prateleira: [tipo, cor, x, z, giro, arg]
export const COMPOSICOES = {
  perfume: [['perfume', '#eaa838', 0, 0.05, 0.25, 1.12], ['perfumeBolso', '#1fb388', -0.42, -0.1, 0], ['perfumeBolso', '#b0563a', 0.44, -0.14, 0]],
  cosmetico: [['pote', '#f1b9c6', 0.05, 0.16, 0], ['serum', '#f3c9a8', -0.3, -0.08, 0], ['bisnaga', '#f1b9c6', 0.36, -0.14, 0.4]],
  capilar: [['frascoCapilar', '#58e0cf', -0.16, -0.02, 0.3], ['frascoCapilar', '#8f7be8', 0.16, -0.12, -0.5, 0.7], ['pote', '#58e0cf', 0.24, 0.24, 0]],
  pessoal: [['pump', '#dfe8ee', -0.08, -0.04, -0.3], ['bisnaga', '#9fc3d8', 0.3, 0.1, 0.5], ['pote', '#dfe8ee', -0.34, 0.2, 0]],
  bemestar: [['bisnaga', '#a6e67a', -0.24, 0.02, -0.3], ['pump', '#e9f2e2', 0.14, -0.12, 0.3], ['pote', '#a6e67a', 0.16, 0.26, 0]],
  suplemento: [['suplemento', '#4fd39a', -0.17, 0, 0.4], ['suplemento', '#e6c98f', 0.19, -0.1, -0.3], ['serum', '#4fd39a', 0.05, 0.26, 0]],
}

export function criarComposicao(M, modelo) {
  const g = new THREE.Group()
  for (const [tipo, cor, x, z, giro, arg] of COMPOSICOES[modelo]) {
    const p = criarProduto(M, tipo, cor, arg)
    p.position.set(x, 0, z)
    p.rotation.y = giro
    g.add(p)
  }
  return g
}

export function sombraChao(M, raio, opacidade = 0.7) {
  const o = new THREE.Mesh(
    new THREE.PlaneGeometry(raio * 2, raio * 2),
    new THREE.MeshBasicMaterial({ map: M.sombra, transparent: true, opacity: opacidade, depthWrite: false }),
  )
  o.rotation.x = -Math.PI / 2
  o.renderOrder = 1
  return o
}

export function halo(M, cor, tamanho, opacidade = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({
    map: M.halo, color: cor, transparent: true, opacity: opacidade, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  }))
  s.scale.setScalar(tamanho)
  return s
}

// ---------- caixa ----------
// Texturas fotográficas (papel com relevo de linho, emblema prateado e forro de camurça).
// Sem os arquivos, a caixa fica com os materiais desenhados acima.
export function vestirCaixa(M, caixa, pasta = 'assets/images/') {
  const carregar = (nome, feito) => new THREE.TextureLoader().load(`${pasta}${nome}.webp`, tex => {
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 8
    feito(tex)
  }, undefined, () => {})
  const aplicar = (mat, tex, relevo) => {
    mat.map = tex
    mat.color.set(0xffffff)
    mat.bumpMap = tex
    mat.bumpScale = relevo
    if (mat.roughnessMap && mat.roughnessMap.isCanvasTexture) mat.roughnessMap = null
    mat.needsUpdate = true
  }
  carregar('tex-papel', tex => {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    aplicar(M.esmeralda, tex, 1.2)
    const escuro = tex.clone()
    escuro.needsUpdate = true
    aplicar(M.esmeraldaEscura, escuro, 1)
    M.esmeraldaEscura.color.set(0x8a8a8a)
  })
  // o emblema é folha metálica: um segundo mapa diz onde a face é folha lisa (brilha) e onde é papel fosco
  const estampar = (mat, nome, aneis) => {
    carregar(nome, tex => { aplicar(mat, tex, 1.2); aneis.visible = false })
    carregar(nome + '-metal', tex => {
      tex.colorSpace = THREE.NoColorSpace
      mat.roughnessMap = tex
      mat.roughness = 1
      mat.needsUpdate = true
    })
  }
  estampar(M.papelTampa, 'tex-papel-tampa', caixa.userData.aneisTampa)
  estampar(M.papelFrente, 'tex-papel-frente', caixa.userData.aneisFrente)
  carregar('tex-forro', tex => {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(2, 1.5)
    M.forro.map = tex
    M.forro.color.set(0xffffff)
    M.forro.bumpMap = null
    M.forro.needsUpdate = true
  })
}

// Caixa com UV em unidades da cena, para o papel repetir no mesmo tamanho em todas as faces.
const PAPEL_POR_UNIDADE = 0.62
// Linhas da malha ao longo de uma dimensão: fatias finas perto das arestas (onde a face curva)
// e, se pedido, uma linha extra na espessura da parede.
function linhas(dim, r, borda) {
  const m = dim / 2
  const lado = [45, 30, 15, 0].map(g => r * (1 - Math.tan((g * Math.PI) / 180)))
  if (borda && borda > r + 1e-4) lado.push(borda)
  return [...lado.map(t => -m + t), ...lado.map(t => m - t).reverse()]
}
// Caixa de arestas e cantos arredondados, com UV em unidades da cena para o papel repetir
// no mesmo tamanho em todas as faces. Faces (como no BoxGeometry): 0 +x, 1 -x, 2 +y, 3 -y, 4 +z, 5 -z.
//  aberta: índice da face sem o miolo (fica só a borda, da espessura da parede)
//  inteiras: faces cuja textura cobre a face toda de 0 a 1 (as que levam o emblema)
function caixaRedonda(w, h, d, { r = 0.04, aberta = -1, borda = 0, inteiras = [] } = {}) {
  const meia = [w / 2, h / 2, d / 2]
  // eixo da normal, sinal, eixo e sentido de u, eixo e sentido de v
  const FACES = [[0, 1, 2, -1, 1, 1], [0, -1, 2, 1, 1, 1], [1, 1, 0, 1, 2, -1], [1, -1, 0, 1, 2, 1], [2, 1, 0, 1, 1, 1], [2, -1, 0, -1, 1, 1]]
  const pos = [], nor = [], uv = [], ind = []
  const g = new THREE.BufferGeometry()
  FACES.forEach(([en, sn, eu, su, ev, sv], f) => {
    const du = meia[eu] * 2, dv = meia[ev] * 2
    const lu = linhas(du, r, f === aberta ? borda : 0), lv = linhas(dv, r, f === aberta ? borda : 0)
    const base = pos.length / 3, inicio = ind.length
    for (let j = 0; j < lv.length; j++)
      for (let i = 0; i < lu.length; i++) {
        const p = [0, 0, 0]
        p[en] = sn * meia[en]
        p[eu] = su * lu[i]
        p[ev] = sv * lv[j]
        const c = p.map((v, k) => Math.max(-meia[k] + r, Math.min(meia[k] - r, v)))
        const n = p.map((v, k) => v - c[k])
        const t = Math.hypot(...n)
        pos.push(c[0] + (n[0] / t) * r, c[1] + (n[1] / t) * r, c[2] + (n[2] / t) * r)
        nor.push(n[0] / t, n[1] / t, n[2] / t)
        const u = lu[i] + du / 2, v = lv[j] + dv / 2
        if (inteiras.includes(f)) uv.push(u / du, v / dv)
        else uv.push(u * PAPEL_POR_UNIDADE, v * PAPEL_POR_UNIDADE)
      }
    for (let j = 0; j < lv.length - 1; j++)
      for (let i = 0; i < lu.length - 1; i++) {
        const miolo = lu[i] >= -du / 2 + borda - 1e-4 && lu[i + 1] <= du / 2 - borda + 1e-4 && lv[j] >= -dv / 2 + borda - 1e-4 && lv[j + 1] <= dv / 2 - borda + 1e-4
        if (f === aberta && miolo) continue
        const a = base + j * lu.length + i, b = a + 1, c2 = a + lu.length + 1, d2 = a + lu.length
        ind.push(a, b, c2, a, c2, d2)
      }
    g.addGroup(inicio, ind.length - inicio, f)
  })
  g.setIndex(ind)
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  return g
}
// Plano com o papel na mesma escala das faces da caixa.
function planoPapel(w, h) {
  const g = new THREE.PlaneGeometry(w, h)
  const uv = g.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w * PAPEL_POR_UNIDADE, uv.getY(i) * h * PAPEL_POR_UNIDADE)
  return g
}
function projetar(o) {
  o.castShadow = true
  o.receiveShadow = true
  return o
}

export const CAIXA = { w: 2.3, h: 0.95, d: 1.7, e: 0.06, aba: 0.3 }

function emblema(M, pai, raio) {
  const g = new THREE.Group()
  const anel = new THREE.TorusGeometry(raio * 0.5, raio * 0.085, 16, 48)
  for (const [x, y] of [[0, raio * 0.62], [-raio * 0.56, -raio * 0.36], [raio * 0.56, -raio * 0.36]]) malha(anel, M.prata, g, x, y, 0)
  pai.add(g)
  return g
}

export function criarCaixa(M) {
  const { w, h, d, e, aba } = CAIXA
  const R = 0.04 // raio das arestas
  const caixa = new THREE.Group()
  const base = new THREE.Group()
  caixa.add(base)

  // base: uma peça só, de cantos arredondados, aberta em cima; a frente leva o emblema
  const E = M.esmeralda
  projetar(malha(caixaRedonda(w, h, d, { r: R, aberta: 2, borda: e, inteiras: [4] }), [E, E, E, M.esmeraldaEscura, M.papelFrente, E], base, 0, h / 2, 0))

  // forro interno que acende quando a caixa abre
  const forro = new THREE.Group()
  base.add(forro)
  const li = w - e * 2, di = d - e * 2
  const chao = malha(new THREE.PlaneGeometry(li, di), M.forro, forro, 0, e + 0.005, 0)
  chao.receiveShadow = true
  chao.rotation.x = -Math.PI / 2
  const pf = malha(new THREE.PlaneGeometry(li, h - e), M.forro, forro, 0, (h + e) / 2, di / 2)
  pf.rotation.y = Math.PI
  malha(new THREE.PlaneGeometry(li, h - e), M.forro, forro, 0, (h + e) / 2, -di / 2)
  const pe = malha(new THREE.PlaneGeometry(di, h - e), M.forro, forro, -li / 2, (h + e) / 2, 0)
  pe.rotation.y = Math.PI / 2
  const pd = malha(new THREE.PlaneGeometry(di, h - e), M.forro, forro, li / 2, (h + e) / 2, 0)
  pd.rotation.y = -Math.PI / 2
  for (const o of [pf, pe, pd]) o.receiveShadow = true

  // berço onde os produtos ficam apoiados
  malha(new THREE.BoxGeometry(li, 0.03, di), M.forro, base, 0, 0.42, 0).receiveShadow = true

  // frisos metálicos, recuados para não passarem dos cantos arredondados
  const f = 0.018
  malha(new THREE.BoxGeometry(w - R * 2, f, f), M.prata, base, 0, h - 0.34, d / 2 - f / 2 + 0.004)
  malha(new THREE.BoxGeometry(w - R * 2, f, f), M.prata, base, 0, R + 0.016, d / 2 - f / 2 + 0.004)
  malha(new THREE.BoxGeometry(f, f, d - R * 2), M.prata, base, w / 2 - f / 2 + 0.004, R + 0.016, 0)
  malha(new THREE.BoxGeometry(f, f, d - R * 2), M.prata, base, -w / 2 + f / 2 - 0.004, R + 0.016, 0)
  const selo = emblema(M, base, 0.2)
  selo.position.set(0, 0.3, d / 2 + 0.012)

  // tampa articulada na aresta de trás
  const tampa = new THREE.Group()
  // dobradiça na base da aba de trás, para a tampa abrir sem atravessar a caixa
  tampa.position.set(0, h + 0.03 - aba, -d / 2 - 0.04)
  caixa.add(tampa)
  const corpoTampa = new THREE.Group()
  corpoTampa.position.set(0, aba - 0.03, d / 2 + 0.04)
  tampa.add(corpoTampa)
  const tw = w + 0.07, td = d + 0.07
  const topoY = 0.03 + e / 2, fundoY = 0.03 - aba, pt = e * 0.7 // parede da tampa
  // tampa: uma peça só, aberta embaixo; o topo leva o emblema
  projetar(malha(caixaRedonda(tw, topoY - fundoY, td, { r: R, aberta: 3, borda: pt, inteiras: [2] }), [E, E, M.papelTampa, E, E, E], corpoTampa, 0, (topoY + fundoY) / 2, 0))
  // paredes internas da tampa, vistas quando ela abre
  const ti = tw - pt * 2, tdi = td - pt * 2, th = -fundoY
  const t1 = malha(planoPapel(ti, th), E, corpoTampa, 0, fundoY / 2, tdi / 2)
  t1.rotation.y = Math.PI
  malha(planoPapel(ti, th), E, corpoTampa, 0, fundoY / 2, -tdi / 2)
  const t3 = malha(planoPapel(tdi, th), E, corpoTampa, -ti / 2, fundoY / 2, 0)
  t3.rotation.y = Math.PI / 2
  const t4 = malha(planoPapel(tdi, th), E, corpoTampa, ti / 2, fundoY / 2, 0)
  t4.rotation.y = -Math.PI / 2
  malha(new THREE.BoxGeometry(tw - R * 2, f, f), M.prata, corpoTampa, 0, fundoY + R + 0.014, td / 2 - f / 2 + 0.004)
  malha(new THREE.BoxGeometry(f, f, td - R * 2), M.prata, corpoTampa, tw / 2 - f / 2 + 0.004, fundoY + R + 0.014, 0)
  malha(new THREE.BoxGeometry(f, f, td - R * 2), M.prata, corpoTampa, -tw / 2 + f / 2 - 0.004, fundoY + R + 0.014, 0)
  // moldura e emblema no topo
  const mold = new THREE.Group()
  mold.position.y = topoY + 0.002
  corpoTampa.add(mold)
  const mw = tw - 0.34, md = td - 0.34, mf = 0.014
  malha(new THREE.BoxGeometry(mw, mf, mf), M.prata, mold, 0, 0, md / 2)
  malha(new THREE.BoxGeometry(mw, mf, mf), M.prata, mold, 0, 0, -md / 2)
  malha(new THREE.BoxGeometry(mf, mf, md), M.prata, mold, mw / 2, 0, 0)
  malha(new THREE.BoxGeometry(mf, mf, md), M.prata, mold, -mw / 2, 0, 0)
  const aneisTopo = emblema(M, mold, 0.3)
  aneisTopo.rotation.x = -Math.PI / 2
  aneisTopo.position.y = 0.006
  // interior da tampa, também iluminado
  const forroTampa = malha(new THREE.PlaneGeometry(ti, tdi), M.forro, corpoTampa, 0, -0.002, 0)
  forroTampa.rotation.x = Math.PI / 2

  // os anéis em relevo saem de cena quando chega a textura com o emblema estampado
  caixa.userData = { tampa, base, aneisFrente: selo, aneisTampa: aneisTopo }
  return caixa
}

// ---------- elementos aromáticos ----------
function texCitrico(polpa, casca) {
  return tela(256, 256, (g, w) => {
    const c = w / 2
    g.fillStyle = casca
    g.beginPath(); g.arc(c, c, c, 0, TAU); g.fill()
    g.fillStyle = '#fff6dc'
    g.beginPath(); g.arc(c, c, c * 0.9, 0, TAU); g.fill()
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU
      const grad = g.createRadialGradient(c, c, 4, c, c, c * 0.82)
      grad.addColorStop(0, '#fff3c4')
      grad.addColorStop(1, polpa)
      g.fillStyle = grad
      g.beginPath()
      g.moveTo(c + Math.cos(a + 0.05) * 12, c + Math.sin(a + 0.05) * 12)
      g.arc(c, c, c * 0.82, a + 0.045, a + TAU / 10 - 0.045)
      g.closePath()
      g.fill()
    }
  })
}
function texMadeira() {
  return tela(256, 128, (g, w, h) => {
    g.fillStyle = '#8a5a33'
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 46; i++) {
      g.strokeStyle = `rgba(${40 + (i * 37) % 60},${22 + (i * 13) % 30},10,${0.25 + ((i * 7) % 10) / 30})`
      g.lineWidth = 1 + (i % 3)
      const y = (i / 46) * h
      g.beginPath()
      g.moveTo(0, y)
      g.bezierCurveTo(w * 0.3, y + ((i * 5) % 9) - 4, w * 0.7, y - ((i * 3) % 7) + 3, w, y + ((i * 11) % 5) - 2)
      g.stroke()
    }
  })
}

export function criarFabricaAromas(M, imagens = {}, pasta = 'assets/images/') {
  const lima = new THREE.MeshPhysicalMaterial({ map: texCitrico('#b9d84a', '#5f9d2a'), roughness: 0.35, clearcoat: 0.8 })
  const laranja = new THREE.MeshPhysicalMaterial({ map: texCitrico('#ffab2e', '#f08a1c'), roughness: 0.35, clearcoat: 0.8 })
  const cascaLima = M.cor('#5f9d2a'), cascaLaranja = M.cor('#f08a1c')
  const madeira = new THREE.MeshStandardMaterial({ map: texMadeira(), roughness: 0.75 })
  const petalaRosa = new THREE.MeshPhysicalMaterial({ color: 0xf6a9c0, roughness: 0.5, sheen: 1, sheenColor: 0xffffff, side: THREE.DoubleSide })
  const petalaBranca = new THREE.MeshPhysicalMaterial({ color: 0xfff4ea, roughness: 0.5, sheen: 1, sheenColor: 0xffe1ec, side: THREE.DoubleSide })
  const miolo = M.cor('#f0c040', { roughness: 0.6 })
  const fava = new THREE.MeshPhysicalMaterial({ color: 0x2a1609, roughness: 0.45, clearcoat: 0.6 })
  const anis = new THREE.MeshPhysicalMaterial({ color: 0x6d3a1c, roughness: 0.55, clearcoat: 0.3 })
  const canela = new THREE.MeshStandardMaterial({ color: 0x9a5a2c, roughness: 0.7, side: THREE.DoubleSide })
  const ambar = new THREE.MeshPhysicalMaterial({ color: 0xf2a23a, roughness: 0.05, transparent: true, opacity: 0.82, emissive: 0xc86a10, emissiveIntensity: 0.35, envMapIntensity: 1.8 })
  const agua = M.vidro

  const gPetala = new THREE.SphereGeometry(0.1, 16, 12)
  gPetala.scale(0.62, 0.14, 1)
  gPetala.translate(0, 0, 0.1)
  let alterna = 0

  const tipos = {
    citrico() {
      const g = new THREE.Group()
      const usarLima = alterna++ % 2 === 0
      const disco = new THREE.Mesh(cil(0.16, 0.16, 0.035, 40), [usarLima ? cascaLima : cascaLaranja, usarLima ? lima : laranja, usarLima ? lima : laranja])
      disco.rotation.x = Math.PI / 2
      g.add(disco)
      return g
    },
    madeira() {
      const g = new THREE.Group()
      const lasca = malha(new THREE.BoxGeometry(0.34, 0.035, 0.09), madeira, g)
      lasca.rotation.z = 0.2
      const l2 = malha(new THREE.BoxGeometry(0.26, 0.03, 0.07), madeira, g, 0.03, 0.05, 0.03)
      l2.rotation.set(0.3, 0.6, -0.15)
      return g
    },
    flor() {
      const g = new THREE.Group()
      const mat = alterna++ % 2 === 0 ? petalaRosa : petalaBranca
      for (let i = 0; i < 6; i++) {
        const p = new THREE.Mesh(gPetala, mat)
        p.rotation.y = (i / 6) * TAU
        p.rotation.order = 'YXZ'
        p.rotation.x = -0.35
        g.add(p)
      }
      malha(new THREE.SphereGeometry(0.035, 12, 10), miolo, g, 0, 0.02, 0)
      g.rotation.x = Math.PI / 2.6
      return g
    },
    baunilha() {
      const g = new THREE.Group()
      const curva = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.2, -0.03, 0), new THREE.Vector3(-0.06, 0.02, 0.02), new THREE.Vector3(0.08, 0, -0.02), new THREE.Vector3(0.21, 0.05, 0)])
      malha(new THREE.TubeGeometry(curva, 20, 0.014, 8), fava, g)
      const c2 = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.18, 0.04, 0.04), new THREE.Vector3(0, 0.01, 0.05), new THREE.Vector3(0.19, -0.03, 0.03)])
      malha(new THREE.TubeGeometry(c2, 20, 0.012, 8), fava, g)
      return g
    },
    especiaria() {
      const g = new THREE.Group()
      if (alterna++ % 2 === 0) {
        const s = new THREE.Shape()
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * TAU, r = i % 2 === 0 ? 0.15 : 0.05
          s[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(a) * r, Math.sin(a) * r)
        }
        s.closePath()
        const geo = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 })
        geo.translate(0, 0, -0.015)
        malha(geo, anis, g)
        malha(new THREE.SphereGeometry(0.03, 12, 10), fava, g, 0, 0, 0.02)
      } else {
        for (const [x, r] of [[-0.018, 0.022], [0.018, 0.02]]) {
          const c = malha(new THREE.CylinderGeometry(r, r, 0.36, 16, 1, true), canela, g, x, 0, 0)
          c.rotation.z = Math.PI / 2 - 0.25
        }
      }
      return g
    },
    ambar() {
      const g = new THREE.Group()
      const o = malha(new THREE.SphereGeometry(0.075, 24, 18), ambar, g)
      o.scale.set(1, 1.25, 1)
      return g
    },
    gota() {
      const g = new THREE.Group()
      malha(new THREE.SphereGeometry(0.05, 20, 16), agua, g)
      malha(new THREE.SphereGeometry(0.026, 16, 12), agua, g, 0.09, 0.07, 0.02)
      return g
    },
  }
  // fotos com transparência, carregadas sob demanda; enquanto não chegam, vale o modelo 3D
  const fotos = {}
  let pedido = false
  function carregarFotos() {
    if (pedido) return
    pedido = true
    const carregador = new THREE.TextureLoader()
    for (const [tipo, nomes] of Object.entries(imagens)) {
      fotos[tipo] = { prontas: [], vez: 0 }
      for (const nome of nomes)
        carregador.load(`${pasta}${nome}-384w.webp`, tex => {
          tex.colorSpace = THREE.SRGBColorSpace
          fotos[tipo].prontas.push(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }))
        }, undefined, () => {})
    }
  }
  function fabricar(tipo) {
    const f = fotos[tipo]
    if (f && f.prontas.length) {
      const g = new THREE.Group()
      const s = new THREE.Sprite(f.prontas[f.vez++ % f.prontas.length].clone())
      s.scale.setScalar(tipo === 'gota' ? 0.3 : 0.44)
      g.add(s)
      g.userData.foto = s
      return g
    }
    return (tipos[tipo] || tipos.gota)()
  }
  fabricar.carregarFotos = carregarFotos
  return fabricar
}
