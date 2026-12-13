// Manequim 3D da ficha, em WebGL2 puro. A malha vem de manequim-malha.js.
// x positivo é o lado esquerdo da pessoa; de frente, ele aparece à direita da tela.
(function (raiz, fabrica) {
  const api = fabrica();
  if (typeof module === "object" && module.exports) module.exports = api;
  else raiz.Manequim = api;
})(typeof self !== "undefined" ? self : this, function () {
  const CENTRO = 0.865, DISTANCIA = 4.6, MEIA_ALTURA = 0.92, MEIA_LARGURA = 0.44;

  /* Malha */
  function abrirMalha(d) {
    const bytes = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
    const pos = Float32Array.from(new Int16Array(bytes(d.pos).buffer), (v) => v * d.escala);
    const tri = new Uint16Array(bytes(d.tri).buffer);
    const total = pos.length / 3;
    // Vizinhos de cada vértice, para arredondar a borda das regiões marcadas.
    const conta = new Uint32Array(total + 1);
    for (const v of tri) conta[v + 1]++;
    for (let i = 0; i < total; i++) conta[i + 1] += conta[i];
    const viz = new Uint16Array(tri.length), usado = conta.slice();
    for (let i = 0; i < tri.length; i += 3) for (let k = 0; k < 3; k++) viz[usado[tri[i + k]]++] = tri[i + ((k + 1) % 3)];
    return { regioes: d.regioes, pos, tri, total, conta, viz, nrm: new Int8Array(bytes(d.nrm).buffer), luz: bytes(d.luz), reg: bytes(d.reg) };
  }

  const foco = (proporcao) => Math.min(DISTANCIA / MEIA_ALTURA, (DISTANCIA * proporcao) / MEIA_LARGURA);

  // Ponto da tela (-1 a 1) vira um raio no espaço do manequim já girado.
  function raioDaTela(x, y, proporcao, giro) {
    const f = foco(proporcao), c = Math.cos(giro), s = Math.sin(giro);
    const desgirar = ([a, b, z]) => [a * c - z * s, b, a * s + z * c];
    const dir = [(x * proporcao) / f, y / f, -1];
    return { origem: desgirar([0, 0, DISTANCIA]).map((v, i) => (i === 1 ? v + CENTRO : v)), direcao: desgirar(dir) };
  }

  // Primeiro triângulo atingido pelo raio, com o nome da região.
  function acertar(m, { origem: o, direcao: d }) {
    const { pos, tri, reg } = m;
    let melhor = Infinity, regiao = 0;
    for (let i = 0; i < tri.length; i += 3) {
      const a = tri[i] * 3, b = tri[i + 1] * 3, c = tri[i + 2] * 3;
      const ax = pos[a], ay = pos[a + 1], az = pos[a + 2];
      const e1x = pos[b] - ax, e1y = pos[b + 1] - ay, e1z = pos[b + 2] - az;
      const e2x = pos[c] - ax, e2y = pos[c + 1] - ay, e2z = pos[c + 2] - az;
      const px = d[1] * e2z - d[2] * e2y, py = d[2] * e2x - d[0] * e2z, pz = d[0] * e2y - d[1] * e2x;
      const det = e1x * px + e1y * py + e1z * pz;
      if (Math.abs(det) < 1e-12) continue;
      const tx = o[0] - ax, ty = o[1] - ay, tz = o[2] - az;
      const u = (tx * px + ty * py + tz * pz) / det;
      if (u < 0 || u > 1) continue;
      const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x;
      const v = (d[0] * qx + d[1] * qy + d[2] * qz) / det;
      if (v < 0 || u + v > 1) continue;
      const t = (e2x * qx + e2y * qy + e2z * qz) / det;
      if (t <= 0 || t >= melhor) continue;
      melhor = t;
      const w = 1 - u - v;
      regiao = reg[tri[i + (w >= u && w >= v ? 0 : u >= v ? 1 : 2)]];
    }
    if (melhor === Infinity) return null;
    return { regiao: regiao ? m.regioes[regiao - 1] : null, ponto: o.map((v, i) => v + d[i] * melhor) };
  }

  // Dedo é grosso e braço é fino: se o toque não pega uma região, procura em volta.
  function tocar(m, px, py, largura, altura, giro) {
    for (const folga of [0, 9, 17]) {
      for (let k = 0; k < (folga ? 8 : 1); k++) {
        const a = (k * Math.PI) / 4;
        const x = ((px + folga * Math.cos(a)) / largura) * 2 - 1, y = 1 - ((py + folga * Math.sin(a)) / altura) * 2;
        const achado = acertar(m, raioDaTela(x, y, largura / altura, giro));
        if (achado && achado.regiao) return achado;
      }
    }
    return null;
  }

  // 0 ou 1 por vértice, com a borda suavizada.
  function mascara(m, ids) {
    const ligadas = new Set(ids.map((id) => m.regioes.indexOf(id) + 1).filter(Boolean));
    let a = Float32Array.from(m.reg, (r) => (ligadas.has(r) ? 1 : 0));
    if (!ligadas.size) return a;
    for (let volta = 0; volta < 5; volta++) {
      const b = new Float32Array(m.total);
      for (let i = 0; i < m.total; i++) {
        let soma = a[i];
        for (let k = m.conta[i]; k < m.conta[i + 1]; k++) soma += a[m.viz[k]];
        b[i] = soma / (m.conta[i + 1] - m.conta[i] + 1);
      }
      a = b;
    }
    return a;
  }

  // Meio da região e de que lado ela aparece: 0 de frente, PI de costas, null quando dá para ver dos dois.
  function ondeFica(m, id) {
    const alvo = m.regioes.indexOf(id) + 1, p = [0, 0, 0];
    let n = 0, nx = 0, nz = 0;
    for (let i = 0; i < m.total; i++) if (alvo && m.reg[i] === alvo) {
      n++; nx += m.nrm[i * 3]; nz += m.nrm[i * 3 + 2];
      for (let k = 0; k < 3; k++) p[k] += m.pos[i * 3 + k];
    }
    if (!n) return null;
    const frontal = nz / Math.hypot(nx, nz);
    return { ponto: p.map((v) => v / n), giro: frontal > 0.6 ? 0 : frontal < -0.6 ? Math.PI : null };
  }

  /* Desenho */
  const VERTICE = `#version 300 es
    in vec3 pos; in vec3 nrm; in float luz; in float marca;
    uniform vec4 cam; // cosseno, seno, foco em x, foco em y
    out vec3 vN; out float vLuz; out float vMarca;
    vec3 gira(vec3 p) { return vec3(p.x * cam.x + p.z * cam.y, p.y, p.z * cam.x - p.x * cam.y); }
    void main() {
      vec3 p = gira(pos - vec3(0., ${CENTRO}, 0.));
      vN = gira(nrm); vLuz = luz; vMarca = marca;
      float w = ${DISTANCIA.toFixed(1)} - p.z;
      gl_Position = vec4(p.x * cam.z, p.y * cam.w, (w - ${DISTANCIA.toFixed(1)}) * w * .8, w);
    }`;
  const FRAGMENTO = `#version 300 es
    precision highp float;
    in vec3 vN; in float vLuz; in float vMarca;
    out vec4 cor;
    void main() {
      vec3 n = normalize(vN);
      float chave = max(dot(n, normalize(vec3(-.45, .62, .72))), 0.);
      float recorte = pow(1. - max(n.z, 0.), 3.);
      float sombra = mix(.55, 1., vLuz);
      float passo = max(fwidth(vMarca), .004);
      float dentro = smoothstep(.5 - passo, .5 + passo, vMarca);
      float fio = 1. - smoothstep(passo * 1.2, passo * 2.6, abs(vMarca - .5));
      vec3 pele = mix(vec3(.925, .835, .780), vec3(.690, .365, .350), dentro);
      pele = mix(pele, vec3(.663, .549, .373), fio * step(.02, vMarca) * step(vMarca, .98));
      vec3 c = pele * (.60 + .46 * chave) * sombra + vec3(1., .96, .92) * recorte * .10;
      c += vec3(.10) * pow(max(dot(reflect(vec3(.45, -.62, -.72) / 1.05, n), vec3(0., 0., 1.)), 0.), 22.);
      cor = vec4(c, 1.);
    }`;

  // Monta a cena num canvas. Devolve null quando o aparelho não tem WebGL2.
  function criarCena(canvas, m) {
    const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) return null;
    const prog = gl.createProgram();
    for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, FRAGMENTO]]) {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, fonte);
      gl.compileShader(s);
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    const atributo = (nome, dados, n, tipo, normal, uso = gl.STATIC_DRAW) => {
      const b = gl.createBuffer(), onde = gl.getAttribLocation(prog, nome);
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, dados, uso);
      gl.enableVertexAttribArray(onde);
      gl.vertexAttribPointer(onde, n, tipo, normal, 0, 0);
      return b;
    };
    atributo("pos", m.pos, 3, gl.FLOAT, false);
    atributo("nrm", m.nrm, 3, gl.BYTE, true);
    atributo("luz", m.luz, 1, gl.UNSIGNED_BYTE, true);
    const marca = atributo("marca", new Float32Array(m.total), 1, gl.FLOAT, false, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.tri, gl.STATIC_DRAW);
    gl.enable(gl.DEPTH_TEST);
    const cam = gl.getUniformLocation(prog, "cam");
    return {
      gl,
      pintar(valores) { gl.bindBuffer(gl.ARRAY_BUFFER, marca); gl.bufferSubData(gl.ARRAY_BUFFER, 0, valores); },
      limpar(...fundo) { gl.clearColor(...fundo); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); },
      desenhar(giro, x, y, l, a) {
        const f = foco(l / a);
        gl.viewport(x, y, l, a);
        gl.uniform4f(cam, Math.cos(giro), Math.sin(giro), (f * a) / l, f);
        gl.drawElements(gl.TRIANGLES, m.tri.length, gl.UNSIGNED_SHORT, 0);
      },
      soltar() { const e = gl.getExtension("WEBGL_lose_context"); if (e) e.loseContext(); },
    };
  }

  /* Manequim vivo: gira com o dedo, com embalo, e avisa onde foi tocado */
  function criar({ canvas, malha: m, calmo, marcados = [], aoTocar, aoFalhar, aoGirar = () => {}, aoPegar = () => {} }) {
    const cena = criarCena(canvas, m);
    if (!cena) return null;
    let giro = calmo ? 0 : -1.1, vel = 0, meta = null, onda = null, quadro = 0, antes = 0, solto = false;
    let dedo = null, x0 = 0, y0 = 0, ux = 0, ut = 0, girando = false;
    let atual = mascara(m, marcados);
    cena.pintar(atual);
    const suave = (t) => 1 - Math.pow(1 - t, 4);

    function passo(agora) {
      quadro = 0;
      if (solto) return;
      if (!canvas.isConnected) return soltar();
      const dt = Math.min(40, agora - antes || 16);
      antes = agora;
      if (meta) {
        const t = Math.min(1, (agora - meta.inicio) / meta.tempo);
        giro = meta.de + (meta.para - meta.de) * suave(t);
        if (t === 1) meta = null;
      } else if (vel && dedo === null) {
        giro += vel * dt;
        vel *= Math.pow(0.9945, dt);
        if (Math.abs(vel) < 0.00004) vel = 0;
      }
      if (onda) {
        const t = agora - onda.inicio;
        let falta = false;
        for (let i = 0; i < m.total; i++) {
          const k = Math.min(1, Math.max(0, (t * 0.0011 - onda.longe[i]) / 0.05));
          if (k < 1 && onda.de[i] !== onda.para[i]) falta = true;
          atual[i] = onda.de[i] + (onda.para[i] - onda.de[i]) * k;
        }
        cena.pintar(atual);
        if (!falta) onda = null;
      }
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const l = Math.round(canvas.clientWidth * dpr), a = Math.round(canvas.clientHeight * dpr);
      if (l && a) {
        if (canvas.width !== l || canvas.height !== a) { canvas.width = l; canvas.height = a; }
        cena.limpar(0, 0, 0, 0);
        cena.desenhar(giro, 0, 0, l, a);
        aoGirar(Math.cos(giro));
      }
      if (meta || (vel && dedo === null) || onda) pedir();
    }
    const pedir = () => { if (!quadro && !solto) { if (!meta && !vel && !onda) antes = 0; quadro = requestAnimationFrame(passo); } };

    function girarPara(alvo, tempo = 700) {
      vel = 0;
      const volta = Math.PI * 2;
      const para = giro + ((((alvo - giro) % volta) + volta * 1.5) % volta) - Math.PI; // pelo caminho mais curto
      if (calmo) { giro = para; meta = null; } else meta = { de: giro, para, inicio: performance.now(), tempo };
      pedir();
    }

    function marcar(ids, ponto) {
      const para = mascara(m, ids);
      if (calmo) { atual = para; cena.pintar(atual); return pedir(); }
      const longe = new Float32Array(m.total);
      if (ponto) for (let i = 0; i < m.total; i++) longe[i] = Math.hypot(m.pos[i * 3] - ponto[0], m.pos[i * 3 + 1] - ponto[1], m.pos[i * 3 + 2] - ponto[2]);
      onda = { de: atual.slice(), para, longe, inicio: performance.now() };
      pedir();
    }

    canvas.addEventListener("pointerdown", (e) => {
      if (dedo !== null || e.button !== 0) return;
      dedo = e.pointerId; x0 = ux = e.clientX; y0 = e.clientY; ut = e.timeStamp; girando = false;
      vel = 0; meta = null;
      aoPegar();
    });
    canvas.addEventListener("pointermove", (e) => {
      if (e.pointerId !== dedo) return;
      if (!girando) {
        if (Math.abs(e.clientX - x0) < 8) return;
        girando = true;
        ux = e.clientX; ut = e.timeStamp;
        try { canvas.setPointerCapture(dedo); } catch { /* sem captura, o giro para ao sair */ }
        return;
      }
      const d = ((e.clientX - ux) / canvas.clientWidth) * 4.2;
      const dt = Math.max(1, e.timeStamp - ut);
      giro += d;
      vel = vel * 0.6 + (d / dt) * 0.4;
      ux = e.clientX; ut = e.timeStamp;
      pedir(); // o embalo só vem ao soltar
    });
    const fim = (e) => {
      if (e.pointerId !== dedo) return;
      dedo = null;
      if (girando) {
        if (calmo || e.type === "pointercancel" || e.timeStamp - ut > 80) vel = 0;
        return pedir();
      }
      if (e.type === "pointercancel" || Math.hypot(e.clientX - x0, e.clientY - y0) > 10) return;
      const c = canvas.getBoundingClientRect();
      const achado = tocar(m, e.clientX - c.left, e.clientY - c.top, c.width, c.height, giro);
      if (achado) aoTocar(achado.regiao, achado.ponto, e.clientX - c.left, e.clientY - c.top);
    };
    canvas.addEventListener("pointerup", fim);
    canvas.addEventListener("pointercancel", fim);
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); if (!solto) { solto = true; aoFalhar(); } });
    const medir = new ResizeObserver(pedir);
    medir.observe(canvas);

    function soltar() {
      if (solto) return;
      solto = true;
      medir.disconnect();
      cena.soltar();
    }
    if (!calmo) girarPara(0, 1300); else pedir();
    return { malha: m, marcar, girarPara, soltar, deFrente: () => Math.cos(giro) >= 0, giro: () => giro };
  }

  /* Figura do PDF: frente e costas lado a lado, em JPEG */
  function figura(m, ids) {
    const canvas = document.createElement("canvas");
    const largura = 1000, altura = 900;
    canvas.width = largura;
    canvas.height = altura;
    const cena = criarCena(canvas, m);
    if (!cena) return null;
    cena.pintar(mascara(m, ids));
    cena.limpar(1, 1, 1, 1);
    cena.desenhar(0, 0, 0, largura / 2, altura);
    cena.desenhar(Math.PI, largura / 2, 0, largura / 2, altura);
    const dados = atob(canvas.toDataURL("image/jpeg", 0.88).split(",")[1]);
    cena.soltar();
    return { jpeg: dados, largura, altura };
  }

  return { abrirMalha, raioDaTela, acertar, tocar, mascara, ondeFica, criar, figura };
});
