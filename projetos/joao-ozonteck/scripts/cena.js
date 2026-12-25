// Palco 3D único da experiência: caixa, prateleira giratória e rede de conexões.
// A interface (main.js) comanda a cena; todo controle também existe em HTML.
import * as THREE from './vendor/three-0.170.0.module.min.js'
import { criarMateriais, criarProduto, criarComposicao, criarCaixa, vestirCaixa, criarFabricaAromas, sombraChao, halo, CAIXA } from './produtos3d.js'

const TAU = Math.PI * 2
const X_PRATELEIRA = 30
const X_REDE = -30
const RAIO_CARROSSEL = 2.3

const suave = v => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2)
const saida = v => 1 - Math.pow(1 - v, 3)
const mola = v => 1 + 2.2 * Math.pow(v - 1, 3) + 1.2 * Math.pow(v - 1, 2)
const mix = (a, b, t) => a + (b - a) * t

const PRESETS = {
  inicioFechado: { alvo: [0, 0.6, 0], dir: [0.5, 0.42, 1], raio: 1.72 },
  inicioAberto: { alvo: [0, 1.62, 0.1], dir: [0.16, 0.14, 1], raio: 1.72 },
  contato: { alvo: [0, 1.6, 0.1], dir: [-0.5, 0.2, 1], raio: 1.8 },
  comecar: { alvo: [0, 0.95, 0.1], dir: [0.3, 0.95, 1], raio: 1.6 },
  produtos: { alvo: [X_PRATELEIRA, 0.6, RAIO_CARROSSEL], dir: [0, 0.22, 1], raio: 0.98 },
  perfume: { alvo: [X_PRATELEIRA, 0.66, RAIO_CARROSSEL], dir: [0.14, 0.1, 1], raio: 1.02 },
  equipe: { alvo: [X_REDE, 1.78, 0], dir: [0, 0.03, 1], raio: 2.5 },
  apoio: { alvo: [X_REDE - 0.1, 2.3, -0.3], dir: [0.3, 0.04, 1], raio: 1.55 },
  ganhos: { alvo: [X_REDE, 1.62, 0], dir: [0, 0.6, 1], raio: 2.3 },
}
const CONJUNTO = { inicioFechado: 'caixa', inicioAberto: 'caixa', contato: 'caixa', comecar: 'caixa', produtos: 'prateleira', perfume: 'prateleira', equipe: 'rede', apoio: 'rede', ganhos: 'rede' }

// tipo, cor, posição no berço, posição flutuando, inclinação final, argumento
const PECAS_KIT = {
  'kit-capilar': ['frascoCapilar', '#58e0cf', [-0.72, -0.4], [-0.98, 1.7, -0.1], -0.16],
  'kit-corporal': ['bisnaga', '#a6e67a', [-0.4, -0.42], [-0.52, 2.5, -0.35], 0.2],
  'kit-suplemento': ['suplemento', '#4fd39a', [0.3, -0.4], [0.55, 2.52, -0.4], -0.14],
  'kit-pessoal': ['pump', '#dfe8ee', [0.78, -0.38], [1.0, 1.8, -0.15], 0.14],
  'kit-facial': ['pote', '#f1b9c6', [-0.66, 0.36], [-0.72, 1.2, 0.6], 0.12],
  'kit-perfume': ['perfume', '#eaa838', [0.02, 0.32], [0, 1.6, 0.45], 0, 1.1],
  'kit-bolso': ['perfumeBolso', '#1fb388', [0.66, 0.38], [0.7, 1.22, 0.62], -0.2],
}

const NOS = {
  voce: { p: [0, 1.7, 0], cor: '#eafff7', r: 0.15 },
  joao: { p: [-0.25, 3.05, -0.6], cor: '#dfe8ee', r: 0.11 },
  interessados: { p: [-1.7, 2.15, 0.3], cor: '#58e0cf', r: 0.1 },
  clientes: { p: [1.68, 2.3, 0.1], cor: '#e6c98f', r: 0.1 },
  revendedores: { p: [-1.42, 0.8, 0.5], cor: '#8ff0b4', r: 0.1 },
  equipe: { p: [1.5, 0.76, 0.4], cor: '#1fd6a0', r: 0.1 },
}
const ORDEM_REDE = ['voce', 'joao', 'interessados', 'clientes', 'revendedores', 'equipe']

export function criarCena(canvas, opcoes) {
  const { categorias, itensKit, imagensAroma = {}, reduzido = false } = opcoes
  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' })
  } catch {
    return null
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.08
  renderer.setClearColor(0x020807, 1)

  const cena = new THREE.Scene()
  cena.fog = new THREE.FogExp2(0x020807, 0.038)
  cena.environment = ambiente(renderer)
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80)
  const M = criarMateriais()

  cena.add(new THREE.HemisphereLight(0xa8ffe4, 0x000000, 0.22))
  const sol = new THREE.DirectionalLight(0xffffff, 1.5)
  sol.position.set(3, 6, 5)
  // sombra real só para a caixa (a tampa sombreia a base e o interior; a caixa sombreia o chão)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  sol.castShadow = true
  sol.shadow.mapSize.set(1024, 1024)
  sol.shadow.camera.left = sol.shadow.camera.bottom = -3.2
  sol.shadow.camera.right = sol.shadow.camera.top = 3.2
  sol.shadow.camera.near = 1
  sol.shadow.camera.far = 16
  sol.shadow.bias = -0.0015
  sol.shadow.normalBias = 0.02
  sol.shadow.radius = 5
  cena.add(sol)
  const recorte = new THREE.DirectionalLight(0x7dffd9, 1.8)
  recorte.position.set(-5, 3, -4)
  cena.add(recorte)

  const chao = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.MeshStandardMaterial({ color: 0x020a08, roughness: 0.7, metalness: 0, envMapIntensity: 0.05 }))
  chao.rotation.x = -Math.PI / 2
  chao.receiveShadow = true
  cena.add(chao)

  // ---------- conjunto 1: caixa ----------
  const conjCaixa = new THREE.Group()
  cena.add(conjCaixa)
  const caixa = criarCaixa(M)
  vestirCaixa(M, caixa)
  conjCaixa.add(caixa)
  conjCaixa.add(sombraChao(M, 2.3, 0.85))
  const fundoCaixa = halo(M, 0x0fae84, 7, 0.2)
  fundoCaixa.position.set(0, 1.5, -2.6)
  conjCaixa.add(fundoCaixa)
  const poca = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: M.halo, color: 0x0c8f6c, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false }))
  poca.rotation.x = -Math.PI / 2
  poca.position.y = 0.004
  conjCaixa.add(poca)
  // fresta de luz entre a tampa e a base: convida a abrir
  const fresta = new THREE.Mesh(new THREE.BoxGeometry(CAIXA.w + 0.02, 0.012, CAIXA.d + 0.02), new THREE.MeshBasicMaterial({ color: 0x9dffe6, transparent: true, opacity: 0.8, toneMapped: false, fog: false }))
  fresta.position.y = CAIXA.h + 0.03 - CAIXA.aba - 0.008
  conjCaixa.add(fresta)
  const luzCaixa = new THREE.PointLight(0x58ffd0, 0, 7, 1.6)
  luzCaixa.position.set(0, 0.8, 0)
  conjCaixa.add(luzCaixa)
  const brilhoCaixa = halo(M, 0x7dffd9, 3.4, 0)
  brilhoCaixa.position.set(0, 1.05, 0)
  conjCaixa.add(brilhoCaixa)

  const pecas = itensKit.map((item, i) => {
    const [tipo, cor, berco, voo, inclina, arg] = PECAS_KIT[item.id]
    const obj = criarProduto(M, tipo, cor, arg)
    obj.userData.toque = { tipo: 'kit', id: item.id }
    conjCaixa.add(obj)
    const aura = halo(M, 0x7dffd9, 0.9, 0)
    conjCaixa.add(aura)
    return { id: item.id, obj, aura, berco, voo, inclina, e: 0, lev: 0, fase: i * 1.7 }
  })

  // faíscas da abertura
  const N_FAISCA = 70
  const faiscaPos = new Float32Array(N_FAISCA * 3)
  const faiscaVel = []
  const faiscaGeo = new THREE.BufferGeometry()
  faiscaGeo.setAttribute('position', new THREE.BufferAttribute(faiscaPos, 3))
  const faiscaMat = new THREE.PointsMaterial({ map: M.halo, color: 0xbfffe9, size: 0.09, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })
  const faiscas = new THREE.Points(faiscaGeo, faiscaMat)
  faiscas.frustumCulled = false
  conjCaixa.add(faiscas)
  let faiscaT = 1

  // ---------- conjunto 2: prateleira giratória ----------
  const conjPrat = new THREE.Group()
  conjPrat.position.x = X_PRATELEIRA
  conjPrat.visible = false
  cena.add(conjPrat)
  const carrossel = new THREE.Group()
  conjPrat.add(carrossel)
  const estacoes = categorias.map((cat, i) => {
    const a = (i / categorias.length) * TAU
    const g = new THREE.Group()
    g.position.set(Math.sin(a) * RAIO_CARROSSEL, 0, Math.cos(a) * RAIO_CARROSSEL)
    g.rotation.y = a
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.68, 0.1, 64), M.preto)
    ped.position.y = 0.05
    g.add(ped)
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.01, 12, 80), M.prata)
    aro.rotation.x = Math.PI / 2
    aro.position.y = 0.1
    g.add(aro)
    const luzAro = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.012, 8, 80), new THREE.MeshBasicMaterial({ color: cat.cor, toneMapped: false }))
    luzAro.rotation.x = Math.PI / 2
    luzAro.position.y = 0.012
    g.add(luzAro)
    const comp = criarComposicao(M, cat.modelo)
    comp.position.y = 0.1
    g.add(comp)
    g.add(sombraChao(M, 1.1, 0.7))
    carrossel.add(g)
    return { g, comp, cor: new THREE.Color(cat.cor) }
  })
  const fundoPrat = halo(M, 0xffffff, 6, 0.1)
  fundoPrat.position.set(0, 1.3, RAIO_CARROSSEL - 2.6)
  conjPrat.add(fundoPrat)
  const luzPrat = new THREE.PointLight(0xffffff, 9, 6, 1.5)
  luzPrat.position.set(0.9, 1.9, RAIO_CARROSSEL + 1.3)
  conjPrat.add(luzPrat)
  const aromas = new THREE.Group()
  aromas.position.set(0, 0.6, RAIO_CARROSSEL + 0.04)
  conjPrat.add(aromas)
  const fabricarAroma = criarFabricaAromas(M, imagensAroma)
  let itensAroma = []
  let categoriaAtual = 0
  let giroAlvo = 0
  const corPrat = new THREE.Color(categorias[0].cor)

  // ---------- conjunto 3: rede ----------
  const conjRede = new THREE.Group()
  conjRede.position.x = X_REDE
  conjRede.visible = false
  cena.add(conjRede)
  const rede = new THREE.Group()
  conjRede.add(rede)
  const fundoRede = halo(M, 0x0fae84, 9, 0.1)
  fundoRede.position.set(0, 1.9, -3)
  conjRede.add(fundoRede)
  const nos = {}
  for (const id of ORDEM_REDE) {
    const d = NOS[id]
    const g = new THREE.Group()
    g.position.set(...d.p)
    const cor = new THREE.Color(d.cor)
    const nucleo = new THREE.Mesh(new THREE.SphereGeometry(d.r, 32, 24), new THREE.MeshBasicMaterial({ color: cor, toneMapped: false, fog: false }))
    g.add(nucleo)
    const aura = halo(M, cor, d.r * 10, 0.75)
    g.add(aura)
    const anel = new THREE.Mesh(new THREE.TorusGeometry(d.r * 1.9, 0.008, 8, 64), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.7, toneMapped: false }))
    g.add(anel)
    const alvo = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), new THREE.MeshBasicMaterial({ visible: false }))
    alvo.userData.toque = { tipo: 'no', id }
    g.add(alvo)
    // pontos satélites fixos: ilustração, não representam quantidade de pessoas
    const sat = []
    if (id !== 'voce' && id !== 'joao') {
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * TAU + d.p[0]
        const s = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.9, toneMapped: false }))
        s.position.set(Math.cos(a) * 0.42, Math.sin(a) * 0.36, Math.sin(a * 2) * 0.25)
        g.add(s)
        sat.push(s)
      }
    }
    g.scale.setScalar(id === 'voce' ? 1 : 0.0001)
    rede.add(g)
    nos[id] = { g, aura, anel, v: id === 'voce' ? 1 : 0, alvoV: id === 'voce' ? 1 : 0, destaque: 0, raio: d.r, linha: null, pulso: null, curva: null }
  }
  for (const id of ORDEM_REDE.slice(1)) {
    const a = new THREE.Vector3(...NOS.voce.p), b = new THREE.Vector3(...NOS[id].p)
    const meio = a.clone().lerp(b, 0.5)
    meio.z += 0.55
    meio.y += id === 'joao' ? 0 : 0.25
    const curva = new THREE.QuadraticBezierCurve3(a, meio, b)
    const geo = new THREE.BufferGeometry().setFromPoints(curva.getPoints(60))
    const linha = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: NOS[id].cor, transparent: true, opacity: 0.9, toneMapped: false }))
    geo.setDrawRange(0, 0)
    rede.add(linha)
    const pulso = halo(M, NOS[id].cor, 0.22, 0)
    rede.add(pulso)
    Object.assign(nos[id], { linha, pulso, curva })
  }

  // níveis do plano: anéis em volta de "Você". Um ponto por anel: não representa quantidade de pessoas.
  const niveis = new THREE.Group()
  niveis.position.set(...NOS.voce.p)
  niveis.visible = false
  rede.add(niveis)
  const aneis = []
  for (let k = 1; k <= 9; k++) {
    const r = 0.42 + k * 0.2
    const cor = new THREE.Color(k <= 6 ? '#2be3b0' : '#dfe8ee')
    const anel = new THREE.Mesh(new THREE.TorusGeometry(r, 0.007, 6, 120), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0, toneMapped: false, fog: false, depthWrite: false }))
    anel.rotation.x = Math.PI / 2
    const ponto = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0, toneMapped: false, fog: false }))
    const brilho = halo(M, cor, 0.55, 0)
    niveis.add(anel, ponto, brilho)
    aneis.push({ r, anel, ponto, brilho, op: 0, ativo: 0 })
  }
  const elo = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)]),
    new THREE.LineBasicMaterial({ color: 0xeafff7, transparent: true, opacity: 0, toneMapped: false }))
  elo.frustumCulled = false
  const eloPulso = halo(M, 0xeafff7, 0.3, 0)
  niveis.add(elo, eloPulso)
  const modoNiveis = { ligado: false, nivel: 1, alcance: 9 }

  // poeira luminosa discreta, acompanha o alvo da câmera
  const N_PO = 110
  const poPos = new Float32Array(N_PO * 3)
  for (let i = 0; i < N_PO; i++) {
    poPos[i * 3] = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 5
    poPos[i * 3 + 1] = Math.abs(Math.sin(i * 78.233) * 43758.5453 % 1) * 3.6
    poPos[i * 3 + 2] = (Math.sin(i * 39.425) * 43758.5453 % 1) * 3.5
  }
  const poGeo = new THREE.BufferGeometry()
  poGeo.setAttribute('position', new THREE.BufferAttribute(poPos, 3))
  const poeira = new THREE.Points(poGeo, new THREE.PointsMaterial({ map: M.halo, color: 0x9dffe2, size: 0.05, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }))
  poeira.frustumCulled = false
  cena.add(poeira)

  // ---------- estado ----------
  const estado = { vista: 'inicio', preset: 'inicioFechado', aberta: false, abertura: 0, etapaRede: 0, animando: false, perfume: false, niveis: modoNiveis }
  const cam = { alvo: new THREE.Vector3(), dir: new THREE.Vector3(), raio: 1, cx: 0.5, cy: 0.5 }
  const alvoTela = { x: 0, y: 0, w: 1, h: 1 }
  let W = 1, H = 1
  const ponteiro = { x: 0, y: 0 }

  // ---------- animações ----------
  const tweens = new Map()
  function animar(chave, segundos, passo, curva = suave) {
    const antiga = tweens.get(chave)
    if (antiga) antiga.fim()
    if (reduzido || segundos <= 0) {
      passo(1)
      return Promise.resolve()
    }
    return new Promise(fim => tweens.set(chave, { t: 0, segundos, passo, curva, fim }))
  }
  function esperar(segundos) {
    return reduzido ? Promise.resolve() : animar('espera' + Math.random(), segundos, () => {})
  }

  function aplicarPreset(nome, segundos = 1.1) {
    const p = PRESETS[nome]
    const de = { alvo: cam.alvo.clone(), dir: cam.dir.clone(), raio: cam.raio }
    const para = { alvo: new THREE.Vector3(...p.alvo), dir: new THREE.Vector3(...p.dir).normalize(), raio: p.raio }
    estado.preset = nome
    return animar('camera', segundos, v => {
      cam.alvo.lerpVectors(de.alvo, para.alvo, v)
      cam.dir.lerpVectors(de.dir, para.dir, v).normalize()
      cam.raio = mix(de.raio, para.raio, v)
    })
  }

  function mostrarConjunto(nome) {
    conjCaixa.visible = nome === 'caixa'
    conjPrat.visible = nome === 'prateleira'
    conjRede.visible = nome === 'rede'
  }

  let trocaId = 0
  async function trocarPreset(nome, segundos) {
    const atual = CONJUNTO[estado.preset], novo = CONJUNTO[nome]
    if (atual === novo) return aplicarPreset(nome, segundos)
    const id = ++trocaId
    if (!reduzido) {
      canvas.style.opacity = '0'
      await new Promise(r => setTimeout(r, 240))
      if (id !== trocaId) return
    }
    mostrarConjunto(novo)
    const t = tweens.get('camera')
    if (t) { tweens.delete('camera'); t.fim() }
    const p = PRESETS[nome]
    cam.alvo.set(...p.alvo)
    cam.dir.set(...p.dir).normalize()
    cam.raio = p.raio * 1.12
    estado.preset = nome
    canvas.style.opacity = '1'
    return aplicarPreset(nome, 0.9)
  }

  function animarCaixa(abertura, emerg, segundos = 0.9) {
    const de = estado.abertura
    const a = animar('tampa', segundos, v => { estado.abertura = mix(de, abertura, v) })
    const b = pecas.map((p, i) => {
      const e0 = p.e
      return animar('peca' + i, segundos, v => { p.e = mix(e0, emerg, v) }, saida)
    })
    return Promise.all([a, ...b])
  }

  // ---------- API ----------
  const api = {
    estado,
    reduzido,

    definirAlvo(r) {
      Object.assign(alvoTela, r)
    },

    async irPara(vista, sub) {
      estado.vista = vista
      for (const p of pecas) p.lev = 0
      if (vista === 'inicio') {
        await trocarPreset(estado.aberta ? 'inicioAberto' : 'inicioFechado')
        if (estado.vista === 'inicio' && !estado.animando) animarCaixa(estado.aberta ? 1 : 0, estado.aberta ? 1 : 0)
      } else if (vista === 'contato') {
        const fora = CONJUNTO[estado.preset] !== 'caixa'
        if (fora) { estado.abertura = 1; pecas.forEach(p => (p.e = 1)) } else animarCaixa(1, 1)
        await trocarPreset('contato')
      } else if (vista === 'comecar') {
        const fora = CONJUNTO[estado.preset] !== 'caixa'
        if (fora) { estado.abertura = 1; pecas.forEach(p => (p.e = 0)) } else animarCaixa(1, 0)
        await trocarPreset('comecar')
      } else if (vista === 'produtos') {
        await trocarPreset(sub === 'perfume' ? 'perfume' : 'produtos')
      } else if (vista === 'equipe') {
        await trocarPreset(sub === 'apoio' ? 'apoio' : sub === 'ganhos' ? 'ganhos' : 'equipe')
      }
    },

    // p de 0 a 1 enquanto o visitante arrasta a tampa
    arrastarTampa(p) {
      if (estado.aberta || estado.animando) return
      const t = tweens.get('tampa')
      if (t) { tweens.delete('tampa'); t.fim() }
      estado.abertura = Math.max(0, Math.min(0.5, p * 0.5))
    },
    soltarTampa() {
      if (estado.aberta || estado.animando) return
      const de = estado.abertura
      animar('tampa', 0.45, v => { estado.abertura = mix(de, 0, v) }, saida)
    },

    async abrirCaixa(instantaneo = false) {
      if (estado.aberta) return
      estado.aberta = true
      if (instantaneo || reduzido) {
        for (const chave of [...tweens.keys()]) { const t = tweens.get(chave); tweens.delete(chave); t.fim() }
        estado.abertura = 1
        pecas.forEach(p => (p.e = estado.vista === 'comecar' ? 0 : 1))
        if (estado.vista === 'inicio') {
          const p = PRESETS.inicioAberto
          cam.alvo.set(...p.alvo); cam.dir.set(...p.dir).normalize(); cam.raio = p.raio
          estado.preset = 'inicioAberto'
        }
        return
      }
      estado.animando = true
      const de = estado.abertura
      const tampa = animar('tampa', 1.5, v => { estado.abertura = mix(de, 1, v) }, mola)
      await esperar(0.38)
      iniciarFaiscas()
      const camera = aplicarPreset('inicioAberto', 2.3)
      const subida = pecas.map((p, i) => esperar(i * 0.085).then(() => animar('peca' + i, 1.3, v => { p.e = v }, saida)))
      await Promise.all([tampa, camera, ...subida])
      estado.animando = false
    },

    async fecharCaixa() {
      if (!estado.aberta || estado.animando) return
      estado.animando = true
      aplicarPreset('inicioFechado', 1.2)
      await animarCaixa(1, 0, 0.7)
      await animarCaixa(0, 0, 0.7)
      estado.aberta = false
      estado.animando = false
    },

    selecionarCategoria(i) {
      const n = categorias.length
      categoriaAtual = ((i % n) + n) % n
      const base = -(categoriaAtual / n) * TAU
      let d = base - giroAlvo
      d = ((d + Math.PI) % TAU + TAU) % TAU - Math.PI
      const de = giroAlvo
      giroAlvo = de + d
      const corDe = corPrat.clone(), corPara = estacoes[categoriaAtual].cor
      animar('giro', 0.85, v => {
        carrossel.rotation.y = mix(de, giroAlvo, v)
        corPrat.lerpColors(corDe, corPara, v)
      })
      if (categoriaAtual !== 0) api.mostrarElementos(null)
    },

    focarPerfume(ativo) {
      estado.perfume = ativo
      if (ativo) fabricarAroma.carregarFotos()
      if (estado.vista === 'produtos') aplicarPreset(ativo ? 'perfume' : 'produtos', 0.9)
    },

    // lista de tipos de elementos aromáticos, ou null para recolher
    mostrarElementos(lista) {
      const antigos = itensAroma
      itensAroma = []
      antigos.forEach((it, i) => {
        const s0 = it.obj.scale.x
        animar('aromaSai' + i + Math.random(), 0.3, v => it.obj.scale.setScalar(Math.max(0.0001, mix(s0, 0, v)))).then(() => aromas.remove(it.obj))
      })
      if (!lista) return
      lista.forEach((tipo, i) => {
        const obj = fabricarAroma(tipo)
        const it = { obj, ang: (i / lista.length) * TAU + 0.5, raio: 0.56 + (i % 2) * 0.14, alt: (i % 3 - 1) * 0.24 + (i % 2 ? 0.07 : -0.05), giro: 0.5 + i * 0.37, s: 0 }
        obj.scale.setScalar(0.0001)
        aromas.add(obj)
        itensAroma.push(it)
        esperar(0.12 + i * 0.11).then(() => animar('aroma' + i, 0.7, v => { it.s = v }, mola))
      })
    },

    redeEtapa(n) {
      estado.etapaRede = n
      ORDEM_REDE.forEach((id, i) => { nos[id].alvoV = i <= n ? 1 : 0 })
    },
    // op: { nivel, alcance } liga os anéis de níveis; null volta à rede de pontos
    redeNiveis(op) {
      modoNiveis.ligado = !!op
      if (op) { modoNiveis.nivel = op.nivel; modoNiveis.alcance = op.alcance }
    },
    redeDestacar(id) {
      for (const k of ORDEM_REDE) nos[k].alvoDestaque = k === id ? 1 : 0
    },
    destacarItemKit(id) {
      for (const p of pecas) p.lev = p.id === id ? 1 : 0
    },

    // posições dos rótulos da rede em pixels CSS
    rotulos() {
      const v = new THREE.Vector3()
      return ORDEM_REDE.map(id => {
        nos[id].g.getWorldPosition(v)
        v.y -= nos[id].raio * 2.4 + 0.1
        v.project(camera)
        return { id, x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H, visivel: nos[id].v > 0.5 && conjRede.visible && (estado.preset !== 'apoio' || id === 'voce' || id === 'joao') }
      })
    },

    tocar(x, y) {
      const ndc = new THREE.Vector2((x / W) * 2 - 1, -(y / H) * 2 + 1)
      const raio = new THREE.Raycaster()
      raio.setFromCamera(ndc, camera)
      const conj = conjCaixa.visible ? conjCaixa : conjRede.visible ? conjRede : null
      if (!conj) return null
      if (estado.vista === 'inicio' && !estado.aberta) return raio.intersectObject(caixa, true).length ? { tipo: 'caixa' } : null
      for (const hit of raio.intersectObject(conj, true)) {
        let o = hit.object
        while (o) {
          if (o.userData.toque) {
            if (o.userData.toque.tipo === 'no' && nos[o.userData.toque.id].v < 0.5) break
            return o.userData.toque
          }
          o = o.parent
        }
      }
      return null
    },

    ponteiro(x, y) {
      ponteiro.x = x
      ponteiro.y = y
    },
    redimensionar,
    quadro,
    destruir() {
      cancelAnimationFrame(raf)
      renderer.dispose()
    },
  }

  function iniciarFaiscas() {
    faiscaT = 0
    faiscaVel.length = 0
    for (let i = 0; i < N_FAISCA; i++) {
      const a = Math.random() * TAU, r = Math.random()
      faiscaPos[i * 3] = Math.cos(a) * r * CAIXA.w * 0.4
      faiscaPos[i * 3 + 1] = 0.6 + Math.random() * 0.3
      faiscaPos[i * 3 + 2] = Math.sin(a) * r * CAIXA.d * 0.4
      faiscaVel.push([Math.cos(a) * 0.35 * Math.random(), 0.9 + Math.random() * 1.5, Math.sin(a) * 0.35 * Math.random()])
    }
  }

  function redimensionar() {
    W = canvas.clientWidth || 1
    H = canvas.clientHeight || 1
    const dpr = Math.min(window.devicePixelRatio || 1, W * H > 900000 ? 1.5 : 2)
    renderer.setPixelRatio(dpr)
    renderer.setSize(W, H, false)
    camera.aspect = W / H
  }

  const tmp = new THREE.Vector3(), direita = new THREE.Vector3(), cima = new THREE.Vector3(0, 1, 0)
  let tempo = 0

  function atualizar(dt) {
    if (!reduzido) tempo += dt
    for (const [chave, t] of [...tweens]) {
      t.t += dt / t.segundos
      const v = Math.min(1, t.t)
      t.passo(t.curva(v))
      if (v >= 1 && tweens.get(chave) === t) { tweens.delete(chave); t.fim() }
      else if (v >= 1) t.fim()
    }

    // caixa
    const ab = estado.abertura
    caixa.userData.tampa.rotation.x = -ab * 1.82
    M.forro.emissiveIntensity = ab * 0.1
    luzCaixa.intensity = ab * 9
    fresta.material.opacity = Math.max(0, 1 - ab * 5) * (0.55 + Math.sin(tempo * 2.2) * 0.3)
    fresta.visible = ab < 0.2
    brilhoCaixa.material.opacity = Math.min(1, ab * 1.4) * 0.4
    const noBerco = estado.preset === 'comecar'
    pecas.forEach((p, i) => {
      const e = p.e
      const yb = 0.435 + p.lev * 0.34
      const flut = Math.sin(tempo * 0.8 + p.fase) * 0.035 * e
      p.obj.visible = ab > 0.03
      p.obj.position.set(
        mix(p.berco[0], p.voo[0], e),
        mix(yb, p.voo[1], e) + Math.sin(e * Math.PI) * 0.35 + flut,
        mix(p.berco[1], p.voo[2], e),
      )
      p.obj.rotation.y = (1 - e) * (i % 2 ? 2.4 : -2.4) + Math.sin(tempo * 0.35 + p.fase) * 0.22 * e + (noBerco ? 0 : 0.15) + p.lev * Math.sin(tempo * 1.2) * 0.25
      p.obj.rotation.z = p.inclina * e
      const s = mix(1, 1.32, e)
      p.obj.scale.setScalar(s * (p.obj.userData.tipo === 'perfume' ? 1.1 : 1))
      if (p.obj.userData.foto) {
        // a foto acompanha a inclinação e ganha a luz verde da caixa enquanto sai dela
        p.obj.userData.foto.material.rotation = p.obj.rotation.z
        p.obj.userData.foto.material.color.setRGB(mix(0.5, 1, Math.max(e, p.lev)), mix(0.86, 1, Math.max(e, p.lev)), mix(0.72, 1, Math.max(e, p.lev)))
        p.obj.userData.sombra.visible = e < 0.05
      }
      p.aura.position.copy(p.obj.position)
      p.aura.position.y += 0.3
      p.aura.material.opacity = p.lev * 0.5
    })
    if (faiscaT < 1) {
      faiscaT += dt / 2.4
      for (let i = 0; i < N_FAISCA; i++) {
        const v = faiscaVel[i]
        faiscaPos[i * 3] += v[0] * dt
        faiscaPos[i * 3 + 1] += v[1] * dt * (1 - faiscaT * 0.6)
        faiscaPos[i * 3 + 2] += v[2] * dt
      }
      faiscaGeo.attributes.position.needsUpdate = true
      faiscaMat.opacity = Math.sin(Math.min(1, faiscaT) * Math.PI) * 0.9
    } else faiscaMat.opacity = 0

    // prateleira
    if (conjPrat.visible) {
      estacoes.forEach((s, i) => {
        s.comp.rotation.y = i === categoriaAtual ? Math.sin(tempo * 0.45) * 0.32 : 0
        // só a estação da frente e as vizinhas aparecem
        s.g.visible = Math.cos((i / estacoes.length) * TAU + carrossel.rotation.y) > (estado.perfume ? 0.9 : 0.2)
      })
      fundoPrat.material.color.copy(corPrat)
      luzPrat.color.copy(corPrat).lerp(new THREE.Color(0xffffff), 0.55)
      itensAroma.forEach(it => {
        const a = it.ang + tempo * 0.28
        it.obj.position.set(Math.cos(a) * it.raio, it.alt + Math.sin(tempo * 0.7 + it.ang) * 0.04, Math.sin(a) * it.raio * 0.62)
        it.obj.rotation.y = tempo * 0.4 * it.giro
        it.obj.rotation.z = Math.sin(tempo * 0.5 + it.giro) * 0.4
        if (it.obj.userData.foto) it.obj.userData.foto.material.rotation = Math.sin(tempo * 0.4 + it.giro) * 0.35 + it.giro
        it.obj.scale.setScalar(Math.max(0.0001, it.s * 0.9))
      })
    }

    // rede
    if (conjRede.visible) {
      rede.rotation.y = Math.sin(tempo * 0.22) * 0.2
      ORDEM_REDE.forEach((id, i) => {
        const n = nos[id]
        const passo = Math.min(1, dt * 2.2)
        const av = modoNiveis.ligado && id !== 'voce' ? 0 : n.alvoV
        n.v = reduzido ? av : mix(n.v, av, av > n.v ? passo * 0.8 : passo * 2)
        n.destaque = mix(n.destaque, n.alvoDestaque || 0, Math.min(1, dt * 6))
        const pulsa = 1 + Math.sin(tempo * 1.6 + i) * 0.06
        const naLinha = n.linha ? Math.max(0, Math.min(1, n.v * 1.6)) : 1
        const noNo = n.linha ? Math.max(0, Math.min(1, n.v * 2.2 - 1.2)) : 1
        n.g.scale.setScalar(Math.max(0.0001, mola(noNo) * (1 + n.destaque * 0.35) * pulsa))
        n.aura.material.opacity = 0.45 + n.destaque * 0.45 + (id === 'voce' && estado.etapaRede === 0 ? Math.sin(tempo * 2.4) * 0.2 + 0.2 : 0)
        n.anel.rotation.x = tempo * 0.5 + i
        n.anel.rotation.y = tempo * 0.37
        if (n.linha) {
          n.linha.geometry.setDrawRange(0, Math.round(61 * naLinha))
          const k = (tempo * 0.32 + i * 0.21) % 1
          n.curva.getPoint(k, tmp)
          n.pulso.position.copy(tmp)
          n.pulso.material.opacity = n.v > 0.95 && !reduzido ? Math.sin(k * Math.PI) * 0.9 : 0
        }
      })
      let algum = false
      aneis.forEach((a, i) => {
        const k = i + 1
        const sel = modoNiveis.ligado && k === modoNiveis.nivel ? 1 : 0
        const alvo = !modoNiveis.ligado ? 0 : k > modoNiveis.alcance ? 0.07 : sel ? 1 : 0.3
        const passo = reduzido ? 1 : Math.min(1, dt * 5)
        a.op = mix(a.op, alvo, passo)
        a.ativo = mix(a.ativo, sel, passo)
        a.anel.material.opacity = a.op * 0.85
        const ang = k * 2.4 + (reduzido ? 0 : tempo * (0.3 - k * 0.018))
        a.ponto.position.set(Math.cos(ang) * a.r, 0, Math.sin(ang) * a.r)
        a.ponto.scale.setScalar(0.7 + a.ativo * 0.9)
        a.ponto.material.opacity = Math.min(1, a.op * 1.6)
        a.brilho.position.copy(a.ponto.position)
        a.brilho.material.opacity = a.ativo * 0.9
        if (a.op > 0.01) algum = true
        if (sel) {
          // conexão do nível escolhido até "Você", com um pulso viajando para o centro
          elo.geometry.attributes.position.setXYZ(1, a.ponto.position.x, 0, a.ponto.position.z)
          elo.geometry.attributes.position.needsUpdate = true
          elo.material.opacity = a.ativo * 0.7
          const f = reduzido ? 0.5 : (tempo * 0.55) % 1
          eloPulso.position.copy(a.ponto.position).multiplyScalar(1 - f)
          eloPulso.material.opacity = a.ativo * Math.sin(f * Math.PI) * 0.9
        }
      })
      if (!modoNiveis.ligado) { elo.material.opacity *= 0.8; eloPulso.material.opacity = 0 }
      niveis.visible = algum
    }

    // câmera
    const metade = THREE.MathUtils.degToRad(camera.fov / 2)
    const tv = Math.tan(metade)
    const aV = Math.atan(tv * Math.max(0.2, alvoTela.h / H))
    const aH = Math.atan(tv * (W / H) * Math.max(0.2, alvoTela.w / W))
    const dist = (cam.raio / Math.sin(Math.min(aV, aH))) * (W >= 960 ? 1.4 : 1)
    direita.crossVectors(cam.dir, cima).normalize()
    const dx = (Math.sin(tempo * 0.3) * 0.05 + ponteiro.x * 0.06) * cam.raio
    const dy = (Math.sin(tempo * 0.23) * 0.03 - ponteiro.y * 0.04) * cam.raio
    camera.position.copy(cam.alvo).addScaledVector(cam.dir, dist).addScaledVector(direita, dx)
    camera.position.y += dy
    camera.lookAt(cam.alvo)
    const cx = alvoTela.x + alvoTela.w / 2, cy = alvoTela.y + alvoTela.h / 2
    cam.cx = mix(cam.cx, cx, reduzido ? 1 : Math.min(1, dt * 7))
    cam.cy = mix(cam.cy, cy, reduzido ? 1 : Math.min(1, dt * 7))
    camera.setViewOffset(W, H, W / 2 - cam.cx, H / 2 - cam.cy, W, H)

    poeira.position.copy(cam.alvo)
    poeira.position.y = Math.max(0.2, cam.alvo.y - 1.6)
    poeira.rotation.y = tempo * 0.03
  }

  let raf = 0, ultimo = 0, pausado = false
  function quadro(agora) {
    raf = requestAnimationFrame(quadro)
    if (pausado) return
    const dt = Math.min(0.05, (agora - ultimo) / 1000 || 0.016)
    ultimo = agora
    atualizar(dt)
    renderer.render(cena, camera)
  }
  document.addEventListener('visibilitychange', () => {
    pausado = document.hidden
    ultimo = performance.now()
  })

  redimensionar()
  {
    const p = PRESETS.inicioFechado
    cam.alvo.set(...p.alvo)
    cam.dir.set(...p.dir).normalize()
    cam.raio = p.raio
    cam.cx = W / 2
    cam.cy = H / 2
  }
  raf = requestAnimationFrame(quadro)
  api.avancar = segundos => {
    // usado nos testes: avança o tempo sem depender do relógio do navegador
    for (let t = 0; t < segundos; t += 1 / 30) atualizar(1 / 30)
    renderer.render(cena, camera)
  }
  return api
}

// Estúdio escuro com softboxes: gera os reflexos de vidro e metal.
function ambiente(renderer) {
  const s = new THREE.Scene()
  s.background = new THREE.Color(0x0b1714)
  const painel = (r, g, b, w, h, pos) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), side: THREE.DoubleSide }))
    m.position.set(...pos)
    m.lookAt(0, 0, 0)
    s.add(m)
  }
  painel(9, 9, 9, 5, 2.4, [-3, 6, 4]) // luz principal, alta e à esquerda
  painel(5, 6, 5.6, 1.2, 7, [7, 2, 2]) // faixa lateral
  painel(0.5, 4.2, 3, 1.6, 6, [-7, 1.5, -2]) // recorte esmeralda
  painel(2.2, 3.2, 3, 8, 1.2, [0, 3.5, -7]) // contraluz
  painel(0.6, 1.6, 1.3, 6, 6, [0, -6, 0]) // rebatedor do chão
  const pm = new THREE.PMREMGenerator(renderer)
  const tex = pm.fromScene(s, 0.035).texture
  pm.dispose()
  return tex
}
