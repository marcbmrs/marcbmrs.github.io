// Tela: salão, carros andando, portões e folhas. As regras ficam em logica.js.
(() => {
  const L = Logica; const $ = (s, p = document) => p.querySelector(s); const $$ = (s, p = document) => [...p.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)'); const raiz = document.documentElement;
  const IMG = 'assets/images/'; const doId = (id) => ESTOQUE.find((c) => c.id === id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const palco = $('#palco'); const tela = $('#carros'); const ctx = tela.getContext('2d'); const cenaEl = $('#cena'); const camera = $('#camera'); const painel = $('#painel');

  // ---------- desenho de um carro (usado no giro da ficha) ----------
  const M = 100; // px por metro no tamanho natural do elemento
  function montaCarro(c) {
    const el = document.createElement('div'); el.className = 'carro';
    const img = {}; el.innerHTML = '<i class="sombra"></i>';
    for (const [l] of L.LADOS) {
      const [w, h, lm, am] = c.lados[l]; const i = new Image(w, h); i.alt = ''; i.draggable = false; i.decoding = 'async';
      i.style.cssText = `width:${lm * M}px;height:${am * M}px`; img[l] = i; el.append(i);
    }
    const s = el.firstChild; const acesas = {};
    return {
      el, img,
      carrega: (lados) => Promise.all(lados.map((l) => { const i = img[l]; if (!i.src) i.src = `${IMG}carros/${c.id}-${l}.webp`; return i.decode().catch(() => {}); })),
      gira(g) {
        const camadas = L.camadas(g, c.lados); let pe = 0; let soma = 0;
        for (const l in img) {
          const p = camadas.find((q) => q.lado === l); let forca = p ? p.forca : 0;
          if (p) {
            const i = img[l]; if (!i.src) i.src = `${IMG}carros/${c.id}-${l}.webp`;
            i.style.transform = `translateX(${(p.espelha ? 1 : -1) * c.lados[l][2] * M * p.estica / 2}px) scale(${(p.espelha ? -1 : 1) * p.estica}, 1)`;
            pe += forca * (l === 'perfil' ? 0.1 : 0.16); soma += forca;
            // se o outro desenho ainda não chegou, este segura sozinho
            if (camadas.some((q) => q !== p && !(img[q.lado].complete && img[q.lado].naturalWidth))) forca = 1;
          }
          if (acesas[l] !== forca) { acesas[l] = forca; img[l].style.opacity = forca; }
        }
        const w = L.pose(g, c.lados).larg * M; s.style.transform = `translate(${-w * 0.52}px, ${-w * pe / soma}px) scale(${w * 1.04 / 400}, ${w * 0.2 / 80})`;
      },
    };
  }

  // ---------- salão ----------
  let cena; let escala = 1; let offY = 0; let lugares = []; let ativos = new Map(); let grupo = 'ofertas'; let lista = []; let idx = 0; let vez = 0;
  const portas = {};
  const bg = (estado) => `url(${IMG}salao/${estado}-${cena.nome}.webp)`;
  const caixa = (g) => { const v = cena.vaos[g].vao; const xs = v.map((p) => p[0]); const ys = v.map((p) => p[1]); return { x: Math.min(...xs), y: Math.min(...ys), x2: Math.max(...xs), y2: Math.max(...ys) }; };

  function montaCena(nome) {
    cena = { nome, ...CENAS[nome] };
    cenaEl.style.width = cena.w + 'px'; cenaEl.style.height = cena.h + 'px'; $('#fundo').style.backgroundImage = bg('fechado');
    const [lx, ly, lw] = cena.placar; $('#letreiro').style.cssText = `left:${lx}px;top:${ly}px;width:${lw}px`;
    $('#vaos').innerHTML = ''; $('#toques').innerHTML = '';
    for (const p of PORTOES) {
      const b = caixa(p.id); const w = b.x2 - b.x; const h = b.y2 - b.y; const v = cena.vaos[p.id];
      const pos = (x, y) => `background-size:${cena.w}px ${cena.h}px;background-position:${-x}px ${-y}px`;
      const el = document.createElement('div'); el.className = 'vao';
      el.style.cssText = `left:${b.x}px;top:${b.y}px;width:${w}px;height:${h}px;clip-path:polygon(${v.vao.map((q) => `${q[0] - b.x}px ${q[1] - b.y}px`).join(',')})`;
      el.innerHTML = `<i style="${pos(b.x, b.y)}"></i><b style="${pos(b.x, b.y)};background-image:${bg('fechado')}"></b>`;
      const br = document.createElement('div'); br.className = 'brilho'; const yb = v.vao[2][1]; const bx = Math.max(0, b.x - w * 0.3); const bw = w * 1.6; const bh = h * 0.5;
      br.style.cssText = `left:${bx}px;top:${yb}px;width:${bw}px;height:${bh}px;${pos(bx, yb)};clip-path:polygon(${p.lado > 0 ? '0 14%,100% 0,100% 100%,0 100%' : '0 0,100% 14%,100% 100%,0 100%'})`;
      $('#vaos').append(br, el);
      portas[p.id] = { el, br, folha: el.lastChild, p: 0, alvo: 0, fundo: el.firstChild };
      const t = document.createElement('button'); t.type = 'button'; t.className = 'porta-toque'; t.dataset.grupo = p.id; t.setAttribute('aria-label', `Abrir o portão ${p.nome}`); t.tabIndex = -1;
      t.style.cssText = `left:${b.x - 4}px;top:${v.placa}px;width:${w + 8}px;height:${b.y2 - v.placa}px`; $('#toques').append(t);
    }
  }
  let medida = '';
  function mede() {
    const W = palco.clientWidth; const H = palco.clientHeight; const nova = [W, H, painel.offsetHeight].join(); if (nova === medida) return; medida = nova; // nada mudou: não mexe em quem está andando
    const nome = W >= H ? 'computador' : 'celular';
    const trocou = !cena || cena.nome !== nome; if (trocou) montaCena(nome);
    escala = W / cena.w; offY = Math.min(0, (H - cena.h * escala) * cena.ancora);
    cenaEl.style.transform = `translate(0, ${offY}px) scale(${escala})`;
    const topo = painel.getBoundingClientRect().top; const folga = cena.nome === 'computador' ? 26 : 20;
    lugares = L.lugares(cena, (topo - folga - offY) / escala);
    $$('.anel').forEach((a, i) => { const l = lugares[i]; const k = L.ppm(cena, l.y) / M; a.style.transform = `translate(${l.x}px, ${l.y - 26 * k}px) scale(${k * 1.02})`; a.style.left = a.style.top = 0; });
    for (const a of ativos.values()) { a.anim = null; if (a.vaga == null) tira(a); else Object.assign(a, lugares[a.vaga], { giro: giroDa(a), clip: null, luz: 0 }); }
    dpr = Math.min(2, devicePixelRatio || 1); tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr); pinta();
    if (trocou) for (const g in portas) poePorta(portas[g]);
  }
  const giroDa = (a) => lugares[a.vaga].giro;
  const portaoDe = (c) => PORTOES.find((p) => p.id === (c.portoes.includes(grupo) ? grupo : c.portoes[0])) || PORTOES[0];

  // Os carros do salão são pintados numa tela só: mover dezenas de camadas da página travava o celular.
  let dpr = 1; let suja = false;
  const repinta = () => { suja = true; liga(); };
  function mancha(cores) { const t = document.createElement('canvas'); t.width = t.height = 128; const q = t.getContext('2d'); const g = q.createRadialGradient(64, 64, 0, 64, 64, 64); cores.forEach(([p, c]) => g.addColorStop(p, c)); q.fillStyle = g; q.fillRect(0, 0, 128, 128); return t; }
  const sombra = mancha([[0, '#000d'], [0.45, '#000d'], [0.7, '#0008'], [1, '#0000']]); const luz = mancha([[0, '#e8f1ffaa'], [0.5, '#a9cdff44'], [1, '#a9cdff00']]);
  function pinta() {
    suja = false; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, tela.width, tela.height); ctx.imageSmoothingQuality = 'medium';
    for (const a of [...ativos.values()].sort((p, q) => p.y - q.y)) {
      const { bmp, c } = a.g; const todas = L.camadas(a.giro, c.lados); let camadas = todas.filter((p) => bmp[p.lado]); if (!camadas.length) continue;
      if (camadas.length < todas.length) camadas = [{ ...camadas[0], forca: 1 }]; // o outro desenho ainda não chegou
      const e = dpr * escala; const k = L.ppm(cena, a.y) / M; ctx.save(); ctx.setTransform(e, 0, 0, e, 0, dpr * offY);
      if (a.clip) { const [lado, x] = a.clip; ctx.beginPath(); ctx.rect(lado > 0 ? x : x - 9999, -9999, 9999, 19998); ctx.clip(); } // o batente esconde o resto
      ctx.translate(a.x, a.y); ctx.scale(k, k);
      const w = L.pose(a.giro, c.lados).larg * M; const pe = camadas.reduce((s, p) => s + p.forca * (p.lado === 'perfil' ? 0.1 : 0.16), 0) / camadas.reduce((s, p) => s + p.forca, 0);
      ctx.drawImage(sombra, -w * 0.52, -w * pe, w * 1.04, w * 0.2);
      for (const p of camadas) { const [, , lm, am] = c.lados[p.lado]; const lw = lm * M * p.estica; ctx.save(); if (p.espelha) ctx.scale(-1, 1); ctx.globalAlpha = p.forca; ctx.drawImage(bmp[p.lado], -lw / 2, -am * M, lw, am * M); ctx.restore(); }
      const r = a.giro * Math.PI / 180; ctx.globalAlpha = (0.35 + 0.55 * a.luz) * (1 - L.suave(95, 125, Math.abs(a.giro)));
      ctx.drawImage(luz, Math.sin(r) * 330 - 190, Math.cos(r) * 70 - 60, 380, 120); ctx.restore();
    }
  }
  function poePorta(p) { p.el.classList.toggle('ativo', p.p > 0); const s = L.suave(0, 1, p.p); p.folha.style.transform = `translateY(${-s * 100}%)`; p.br.style.opacity = s; }
  function abre(g) { const p = portas[g]; if (!p) return; if (!p.fundo.style.backgroundImage) p.fundo.style.backgroundImage = p.br.style.backgroundImage = bg('aberto'); p.alvo = 1; liga(); }

  // Desenhos de cada carro do salão. O arquivo fica guardado; a imagem aberta só enquanto o carro está na tela.
  const garagem = new Map();
  function daGaragem(c) {
    let g = garagem.get(c.id); if (g) return g;
    const arq = {}; const indo = {};
    g = { c, bmp: {}, baixa: (l) => (arq[l] ??= fetch(`${IMG}carros/${c.id}-${l}.webp`).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); }).catch((e) => { delete arq[l]; throw e; })),
      carrega: (lados) => Promise.all(lados.map((l) => (indo[l] ??= g.baixa(l).then(createImageBitmap).then((b) => { g.bmp[l] = b; repinta(); }).catch(() => { delete indo[l]; })))),
      solta() { for (const l in g.bmp) { g.bmp[l].close(); delete g.bmp[l]; delete indo[l]; } } };
    garagem.set(c.id, g); return g;
  }
  function limpa() { const usa = L.vagas(lista, idx); for (const g of garagem.values()) if (!ativos.has(g.c.id) && !usa.includes(g.c)) g.solta(); }
  function cria(c) { const a = { c, g: daGaragem(c), x: 0, y: 0, giro: 0, luz: 0, vaga: null, clip: null, anim: null }; ativos.set(c.id, a); a.g.carrega(L.LADOS.map(([l]) => l)); return a; }
  function tira(a) { if (ativos.get(a.c.id) === a) ativos.delete(a.c.id); limpa(); repinta(); }

  // de onde o carro sai: logo atrás do batente mais perto de quem olha
  function boca(c, g) { const b = caixa(g.id); const v = cena.vaos[g.id].vao; const y = (v[2][1] + v[3][1]) / 2; const m = c.lados.perfil[2] / 2 * L.ppm(cena, y); const bat = g.lado > 0 ? b.x : b.x2; return { y, batente: bat, x: bat - g.lado * m * 1.05, m }; }
  function entra(a, vaga, espera) {
    const g = portaoDe(a.c); const b = boca(a.c, g); abre(g.id); const l = lugares[vaga]; a.vaga = vaga; const fim = giroDa(a);
    const giros = [[0, 90 * g.lado], [0.42, 90 * g.lado], [1, fim]];
    a.x = b.x; a.y = b.y; a.giro = 90 * g.lado; a.clip = [g.lado, b.batente];
    a.anim = { ini: 0, espera, dur: 2000, p0: [b.x, b.y], p1: [L.mistura(b.batente + g.lado * b.m * 2.2, l.x, vaga ? 0.35 : 0.75), b.y + (l.y - b.y) * 0.12], p2: [l.x, l.y], giros, clip: [g.lado, b.batente, 0.3, 0.62, 1], ease: (t) => 1 - (1 - t) ** 2.4 };
  }
  function sai(a, espera) {
    const g = portaoDe(a.c); const b = boca(a.c, g); abre(g.id); a.vaga = null; const s = -g.lado; const sobe = a.y > b.y + 80;
    const veio = !!a.anim; if (veio) espera = 0;
    a.anim = { ini: 0, espera, dur: 1250, p0: [a.x, a.y], p1: [L.mistura(b.batente + g.lado * b.m * 1.6, a.x, 0.45), b.y + (a.y - b.y) * 0.15], p2: [b.x, b.y], giros: sobe ? [[0, a.giro], [0.3, 90 * s], [0.6, 130 * s], [0.85, 90 * s], [1, 90 * s]] : [[0, a.giro], [0.4, 90 * s], [1, 90 * s]], clip: [g.lado, b.batente, 0.45, 0.8, -1], ease: veio ? (t) => t * (1.25 - 0.25 * t) : (t) => t * t * (1.9 - 0.9 * t), fim: () => tira(a) };
  }
  function desliza(a, vaga, espera) {
    const l = lugares[vaga]; a.vaga = vaga; a.clip = null; const fim = giroDa(a); if (!a.anim && a.x === l.x && a.y === l.y) return;
    const veio = !!a.anim; // já vinha andando: continua no embalo em vez de parar e arrancar de novo
    a.anim = { ini: 0, espera: veio ? 0 : espera, dur: 1100, p0: [a.x, a.y], p1: [(a.x + l.x) / 2, Math.max(a.y, l.y)], p2: [l.x, l.y], giros: [[0, a.giro], [1, fim]], ease: veio ? (t) => 1 - (1 - t) ** 2.4 : (t) => t * t * (3 - 2 * t) };
  }

  let rodando = false; let antes = 0;
  function liga() { if (!rodando) { rodando = true; antes = 0; requestAnimationFrame(quadro); } }
  function quadro(agora) {
    const dt = antes ? Math.min(50, agora - antes) : 16; antes = agora; let vivo = false;
    for (const a of [...ativos.values()]) {
      const n = a.anim; if (!n) continue; vivo = true; n.ini += dt;
      const t = Math.min(1, Math.max(0, (n.ini - n.espera) / n.dur)); const e = n.ease(t);
      a.x = L.curva(n.p0[0], n.p1[0], n.p2[0], e); a.y = L.curva(n.p0[1], n.p1[1], n.p2[1], e); a.giro = L.chaves(n.giros, e); a.luz = L.mistura(a.luz, t > 0.75 || t <= 0 ? 0 : 1, 1 - Math.exp(-dt / 110));
      if (n.clip) { const [lado, bat, i, f, sentido] = n.clip; const s = L.suave(i, f, e); const solto = sentido > 0 ? s : 1 - s; a.clip = solto >= 1 ? null : [lado, bat - lado * solto * bat * (lado > 0 ? 1 : (cena.w - bat) / bat)]; }
      if (t >= 1) { a.anim = null; a.luz = 0; if (n.fim) { n.fim(); continue; } a.clip = null; }
    }
    if (vivo || suja) pinta();
    if (!vivo) for (const g in portas) portas[g].alvo = 0;
    for (const g in portas) { const p = portas[g]; if (p.p !== p.alvo) { vivo = true; const d = dt / 750; p.p = p.alvo > p.p ? Math.min(1, p.p + d) : Math.max(0, p.p - d); poePorta(p); } }
    if (vivo) requestAnimationFrame(quadro); else rodando = false;
  }

  async function arruma() {
    const minha = ++vez; const quero = L.vagas(lista, idx); atualizaPainel();
    const novos = quero.filter((c) => !ativos.has(c.id)); const saem = [...ativos.values()].filter((a) => !quero.includes(a.c));
    if (!calmo.matches) { saem.filter((a) => a.vaga != null).sort((a, b) => b.vaga - a.vaga).forEach((a, i) => sai(a, i * 130)); for (const c of novos) abre(portaoDe(c).id); }
    quero.forEach((c, v) => { const a = ativos.get(c.id); if (a && !calmo.matches) desliza(a, v, 120); });
    liga();
    const prontos = novos.map((c) => daGaragem(c).carrega(['quarto', 'perfil', 'frente']));
    await Promise.race([Promise.all(prontos), new Promise((r) => setTimeout(r, 4000))]);
    if (minha !== vez) return;
    if (calmo.matches) { saem.forEach(tira); quero.forEach((c, v) => { const a = ativos.get(c.id) || cria(c); a.vaga = v; Object.assign(a, lugares[v]); a.giro = giroDa(a); }); limpa(); repinta(); return; }
    const base = saem.length && novos.length > 1 ? 550 : 150;
    novos.forEach((c, i) => { const a = cria(c); entra(a, quero.indexOf(c), base + i * 420); });
    limpa(); liga();
  }
  function mostra(g) {
    if (g === grupo && lista.length) return; const l = g === 'ofertas' ? L.daVitrine(ESTOQUE, OFERTAS) : L.doPortao(ESTOQUE, g);
    // quem já está no salão sai pelo portão de onde veio
    if (!calmo.matches) { const ficam = new Set(L.vagas(l, 0)); [...ativos.values()].filter((a) => a.vaga != null && !ficam.has(a.c)).sort((a, b) => b.vaga - a.vaga).forEach((a, i) => sai(a, i * 130)); }
    grupo = g; lista = l; idx = 0; arruma();
    history.replaceState(null, '', g === 'ofertas' ? location.pathname : '#' + g); navigator.vibrate?.(8);
  }
  function anda(p) { if (lista.length < 2) return; idx = L.anda(idx, p, lista.length); arruma(); }

  function atualizaPainel() {
    const c = lista[idx];
    $('#resumo').innerHTML = `<h2>${esc(c.nome)} <span>${esc(c.versao)}</span></h2><p class="det">${L.anos(c)} · ${L.milhar(c.km)} km<span class="so-largo"> · ${c.cambio}</span></p><p class="preco">${L.reais(c.preco)} <span class="some">carro ${idx + 1} de ${lista.length}</span></p><button class="ver" type="button" data-carro="${c.id}">Ver fotos</button>`;
    $('#anterior').disabled = $('#proximo').disabled = lista.length < 2;
    $$('#filtros .pilula').forEach((b) => b.setAttribute('aria-pressed', b.dataset.grupo === grupo));
    // medir a pílula no mesmo toque obrigava a página a se recalcular duas vezes
    requestAnimationFrame(() => { const at = $(`#filtros [data-grupo="${grupo}"]`); const f = $('#filtros'); if (at) f.scrollTo({ left: at.offsetLeft - (f.clientWidth - at.offsetWidth) / 2, behavior: calmo.matches ? 'auto' : 'smooth' }); });
  }
  $('#filtros').innerHTML = [{ id: 'ofertas', nome: 'Ofertas', n: OFERTAS.length }, ...PORTOES.map((p) => ({ ...p, n: L.doPortao(ESTOQUE, p.id).length }))].map((p) => `<button class="pilula" type="button" data-grupo="${p.id}" aria-pressed="false">${p.nome}<small>${p.n}</small></button>`).join('');

  // toque: carro, portão ou arrasto para o lado
  let pegou = null; let engole = false;
  camera.addEventListener('pointerdown', (e) => { pegou = { x: e.clientX, y: e.clientY }; engole = false; });
  camera.addEventListener('pointerup', (e) => {
    if (!pegou) return; const dx = e.clientX - pegou.x; const dy = e.clientY - pegou.y; pegou = null;
    engole = Math.hypot(dx, dy) > 12; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) return anda(dx < 0 ? 1 : -1);
    if (engole) return;
    const x = e.clientX / escala; const y = (e.clientY - offY) / escala;
    const a = [...ativos.values()].filter((q) => q.vaga != null && !q.anim).sort((p, q) => q.y - p.y).find((q) => { const k = L.ppm(cena, q.y); const [, , w, h] = q.c.lados.quarto; return Math.abs(x - q.x) < w * k / 2 && y < q.y + 10 && y > q.y - h * k * 0.95; });
    if (a) { engole = true; aproxima(a); }
  });
  function aproxima(a) {
    const alvo = a.vaga; if (alvo) { idx = L.anda(idx, alvo, lista.length); atualizaPainel(); }
    if (calmo.matches) return abreFicha(a.c.id);
    const x = a.x * escala; const y = a.y * escala + offY; const z = 1.6;
    camera.style.transform = `translate(${palco.clientWidth / 2 - x * z}px, ${palco.clientHeight * 0.45 - (y - 60) * z}px) scale(${z})`; camera.style.transformOrigin = '0 0';
    setTimeout(() => abreFicha(a.c.id), 380);
  }
  const afasta = () => { camera.style.transform = ''; if (ativos.size && lista[idx] && ativos.get(lista[idx].id)?.vaga !== 0) arruma(); };

  // ---------- folhas ----------
  const folhas = $$('dialog'); let troca = {}; let carroZap = null;
  function abreFolha(id) { const d = $('#' + id); if (!d.open) d.showModal(); }
  folhas.forEach((d) => {
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('.fecha')) d.close(); });
  });
  const icone = { x: $('.fecha').innerHTML, e: $('#anterior').innerHTML, d: $('#proximo').innerHTML };

  function abreFicha(id) {
    const c = doId(id); const f = $('#ficha'); carroZap = c; const n = [...Array(c.fotos).keys()].map((i) => i + 1); const corte = 10;
    const alt = (i) => `Foto ${i} de ${c.fotos}: ${L.titulo(c)} na loja`;
    f.innerHTML = `
      <div class="midia">
        <button class="fecha" type="button" aria-label="Fechar">${icone.x}</button>
        <div class="modos" role="group" aria-label="Como ver o carro"><button type="button" data-modo="fotos" aria-pressed="true">Fotos</button><button type="button" data-modo="giro" aria-pressed="false">Girar</button></div>
        <div class="trilho" id="fotos">${n.map((i) => `<button type="button" aria-label="Ampliar foto ${i}"><img src="${IMG}fotos/${id}-${i}.webp" alt="${esc(alt(i))}" width="960" height="720" ${i > 1 ? 'loading="lazy"' : ''}></button>`).join('')}</div>
        <span class="conta-foto" id="conta-foto">1/${c.fotos}</span>
        <div class="minis" id="minis">${n.map((i) => `<button type="button" data-foto="${i}" aria-label="Ver foto ${i}"><img src="${IMG}fotos/${id}-${i}-p.webp" alt="" width="220" height="165"></button>`).join('')}</div>
        <div class="giro" id="giro" hidden><button class="vira e" type="button" aria-label="Girar para a esquerda">${icone.e}</button><button class="vira d" type="button" aria-label="Girar para a direita">${icone.d}</button><p>Arrasta para girar. Imagem feita com IA a partir das fotos da loja.</p></div>
      </div>
      <div class="corpo dados">
        <div class="cabeca-ficha"><h2 id="ficha-nome">${esc(L.titulo(c))}</h2><p class="versao">${esc(c.versao)}</p><p class="preco">${L.reais(c.preco)}</p><p class="visto">Preço visto no ${c.fonte} da loja em ${LOJA.lidoEm}</p></div>
        <dl class="specs">${[['Ano', L.anos(c)], ['Km', L.milhar(c.km)], ['Câmbio', c.cambio], ['Combustível', c.combustivel], ['Cor', c.cor], ['Portas', c.portas]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
        ${c.opcionais.length ? `<h3>Opcionais</h3><ul class="itens">${c.opcionais.map((o, i) => `<li ${i >= corte ? 'hidden' : ''}>${esc(o)}</li>`).join('')}</ul>${c.opcionais.length > corte ? `<button class="mais" type="button">Ver os ${c.opcionais.length}</button>` : ''}` : ''}
        <label class="liga"><input type="checkbox" id="tem-troca" ${troca.modelo ? 'checked' : ''}>Tenho um carro para dar na troca</label>
        <form class="campos" id="troca-ficha" ${troca.modelo ? '' : 'hidden'}><label>Modelo<input name="modelo" placeholder="Ex.: Gol 1.0" autocomplete="off" value="${esc(troca.modelo || '')}"></label><div class="dupla"><label>Ano<input name="ano" inputmode="numeric" maxlength="4" value="${esc(troca.ano || '')}"></label><label>Km<input name="km" inputmode="numeric" maxlength="9" value="${esc(troca.km || '')}"></label></div></form>
      </div>
      <div class="rodape-ficha"><button class="botao verde" type="button" id="quero">Tenho interesse</button></div>`;
    abreFolha('ficha'); $('.dados', f).scrollTop = 0;
    const tr = $('#fotos'); const marca = () => { const i = Math.round(tr.scrollLeft / tr.clientWidth) + 1; $('#conta-foto').textContent = `${i}/${c.fotos}`; $$('#minis button').forEach((b, k) => { if (k + 1 === i) { if (b.getAttribute('aria-current') !== 'true') { b.setAttribute('aria-current', 'true'); const m = $('#minis'); m.scrollTo({ left: b.offsetLeft - m.clientWidth / 2 + 36, behavior: 'smooth' }); } } else b.removeAttribute('aria-current'); }); };
    tr.addEventListener('scroll', () => requestAnimationFrame(marca), { passive: true }); marca();
    $('#minis').onclick = (e) => { const b = e.target.closest('[data-foto]'); if (b) tr.scrollTo({ left: (b.dataset.foto - 1) * tr.clientWidth, behavior: calmo.matches ? 'auto' : 'smooth' }); };
    tr.onclick = (e) => { const b = e.target.closest('button'); if (b) amplia(c, [...tr.children].indexOf(b), alt); };
    const mais = $('.mais', f); if (mais) mais.onclick = () => { $$('.itens [hidden]', f).forEach((l) => { l.hidden = false; }); mais.remove(); };
    const tf = $('#troca-ficha'); $('#tem-troca').onchange = (e) => { tf.hidden = !e.target.checked; if (e.target.checked) { tf.modelo.focus(); tf.scrollIntoView({ block: 'nearest' }); } };
    tf.onsubmit = (e) => { e.preventDefault(); $('#quero').click(); };
    $('#quero').onclick = () => { troca = $('#tem-troca').checked ? Object.fromEntries(new FormData(tf)) : {}; abreZap(c); };
    $('.modos', f).onclick = (e) => { const b = e.target.closest('[data-modo]'); if (!b) return; const g = b.dataset.modo === 'giro'; $$('.modos button', f).forEach((x) => x.setAttribute('aria-pressed', x === b)); tr.hidden = $('#minis').hidden = $('#conta-foto').hidden = g; $('#giro').hidden = !g; if (g) montaGiro(c); };
    history.replaceState(null, '', '#carro-' + id);
  }
  function montaGiro(c) {
    const g = $('#giro'); if (g.dataset.ok) return; g.dataset.ok = 1; const d = montaCarro(c); g.append(d.el);
    const passos = [0, 45, 90, 135]; let i = 1; let giro = 45; let quadroId;
    const k = Math.min(g.clientWidth * 0.86 / (Math.max(...Object.values(c.lados).map((l) => l[2])) * M), g.clientHeight * 0.62 / (c.lados.quarto[3] * M)); d.el.style.transform = `scale(${k})`;
    d.carrega(['quarto']).then(() => d.gira(45)); d.carrega(['frente', 'perfil', 'tras']);
    const vai = (n) => { i = Math.min(3, Math.max(0, i + n)); $('.vira.e', g).disabled = !i; $('.vira.d', g).disabled = i === 3; const de = giro; const para = passos[i]; cancelAnimationFrame(quadroId); if (calmo.matches) { giro = para; return d.gira(giro); } let t0; const q = (t) => { t0 ??= t; const p = Math.min(1, (t - t0) / 260); giro = L.mistura(de, para, L.suave(0, 1, p)); d.gira(giro); if (p < 1) quadroId = requestAnimationFrame(q); }; quadroId = requestAnimationFrame(q); };
    $('.vira.e', g).onclick = () => vai(-1); $('.vira.d', g).onclick = () => vai(1);
    let x0 = null; g.onpointerdown = (e) => { if (e.target.closest('button')) return; x0 = e.clientX; g.setPointerCapture(e.pointerId); };
    g.onpointermove = (e) => { if (x0 == null) return; const p = Math.max(38, g.clientWidth / 8); if (Math.abs(e.clientX - x0) > p) { vai(e.clientX > x0 ? 1 : -1); x0 = e.clientX; } }; g.onpointerup = g.onpointercancel = () => { x0 = null; };
  }
  function amplia(c, i, alt) {
    const t = $('#visor-trilho'); t.innerHTML = Array.from({ length: c.fotos }, (_, n) => `<img src="${IMG}fotos/${c.id}-${n + 1}.webp" alt="${esc(alt(n + 1))}" width="960" height="720" loading="lazy">`).join('');
    abreFolha('visor'); t.scrollLeft = i * t.clientWidth;
  }
  $('#ficha').addEventListener('close', () => { afasta(); carroZap = null; history.replaceState(null, '', grupo === 'ofertas' ? location.pathname : '#' + grupo); });

  function abreZap(c) { const m = L.mensagem(c, troca); $('#bolha').textContent = m; $('#zap-link').href = L.link(LOJA.whatsapp, m); abreFolha('zap'); }
  $('#form-troca').onsubmit = (e) => { e.preventDefault(); troca = Object.fromEntries(new FormData(e.target)); abreZap(null); };

  let teto = 0; const TETOS = [0, 70000, 90000, 120000, 160000, 200000];
  $('#tetos').innerHTML = TETOS.map((t) => `<button class="pilula" type="button" data-teto="${t}" aria-pressed="${!t}">${t ? `Até ${t / 1000} mil` : 'Todos os preços'}</button>`).join('');
  function pintaLista() {
    const r = L.busca(ESTOQUE, $('#busca').value, teto);
    $('#conta').textContent = r.length ? `${r.length} ${r.length === 1 ? 'carro' : 'carros'}, do menor para o maior preço. Seleção do estoque visto em ${LOJA.lidoEm}.` : 'Nenhum carro assim nesta seleção. Muda a busca ou o preço.';
    $('#cartoes').innerHTML = r.map((c) => `<li><button type="button" data-carro="${c.id}"><img src="${IMG}fotos/${c.id}-1-p.webp" alt="" width="220" height="165" loading="lazy"><span><b>${esc(L.titulo(c))}</b><span class="det">${esc(c.versao)}<br>${L.anos(c)} · ${L.milhar(c.km)} km</span><span class="preco">${L.reais(c.preco)}</span></span></button></li>`).join('');
  }
  $('#busca').oninput = pintaLista;
  $('#tetos').onclick = (e) => { const b = e.target.closest('[data-teto]'); if (!b) return; teto = Number(b.dataset.teto); $$('#tetos button').forEach((x) => x.setAttribute('aria-pressed', x === b)); pintaLista(); };

  const hoje = () => L.agora(new Date(), LOJA.fuso);
  function pintaStatus() { const s = L.status(hoje(), LOJA.semana); const b = $('#status'); b.textContent = s.texto; b.classList.toggle('aberta', s.aberta); }
  pintaStatus(); setInterval(pintaStatus, 60000);
  function pintaLoja() {
    const d = hoje().dia;
    $('#loja-corpo').innerHTML = `<p>Compra, venda, troca e financiamento de seminovos. Em Viamão desde ${LOJA.desde}.</p>
      <div class="loja-nota"><b>${LOJA.google.nota}</b><span>no Google, com ${LOJA.google.avaliacoes} avaliações<br><small>Visto em ${LOJA.lidoEm}</small></span></div>
      <h3>Onde fica</h3><p>${LOJA.endereco}</p><a class="botao" href="${LOJA.mapa}" target="_blank" rel="noopener">Como chegar</a>
      <h3>Horário</h3><table class="horas"><tbody>${[['Segunda a sexta', 1, [1, 2, 3, 4, 5]], ['Sábado', 6, [6]], ['Domingo', 0, [0]]].map(([n, i, ds]) => `<tr class="${ds.includes(d) ? 'hoje' : ''}"><td>${n}${ds.includes(d) ? ' (hoje)' : ''}</td><td>${LOJA.semana[i] ? `${L.hora(LOJA.semana[i][0])} às ${L.hora(LOJA.semana[i][1])}` : 'Fechada'}</td></tr>`).join('')}</tbody></table>
      <p><a href="https://www.instagram.com/${LOJA.instagram}/" target="_blank" rel="noopener">@${LOJA.instagram} no Instagram</a></p>
      <p class="miudo">Conceito criado pela Marcos Dev. Não é o site oficial. As três ofertas da abertura são um exemplo nosso. Carros, fotos e preços vistos em ${LOJA.lidoEm} no site e no Instagram da loja; podem já ter mudado. O salão e os carros em movimento são imagens feitas com IA a partir dessas fotos.</p>`;
  }

  document.addEventListener('click', (e) => {
    const f = e.target.closest('[data-grupo]'); if (f) return engole && f.matches('.porta-toque') ? (engole = false) : mostra(f.dataset.grupo);
    const c = e.target.closest('[data-carro]'); if (c) { const a = [...ativos.values()].find((q) => q.c.id === c.dataset.carro && q.vaga === 0 && !q.anim); return a && !$('#lista').open ? aproxima(a) : abreFicha(c.dataset.carro); }
    const a = e.target.closest('[data-abre]'); if (a) { const id = a.dataset.abre; if (id === 'lista') pintaLista(); if (id === 'loja') pintaLoja(); if (id === 'zap') return abreZap(null); abreFolha(id); }
  });
  $('#anterior').onclick = () => anda(-1); $('#proximo').onclick = () => anda(1);
  addEventListener('keydown', (e) => { if ($('dialog[open]') || /INPUT/.test(e.target.tagName)) return; if (e.key === 'ArrowRight') anda(1); if (e.key === 'ArrowLeft') anda(-1); });

  // ---------- começo ----------
  const h = location.hash.slice(1); const pedeCarro = h.startsWith('carro-') && doId(h.slice(6)); const pedePortao = PORTOES.some((p) => p.id === h);
  lista = L.daVitrine(ESTOQUE, OFERTAS); atualizaPainel(); mede();
  new ResizeObserver(mede).observe(palco); new ResizeObserver(mede).observe(painel);
  lista.forEach((c, v) => { const a = cria(c); a.vaga = v; Object.assign(a, lugares[v]); a.giro = giroDa(a); });
  // com a tela parada, busca os primeiros carros de cada portão, para saírem na hora do toque
  async function adianta() {
    if (navigator.connection?.saveData || calmo.matches) return;
    const folga = () => new Promise((r) => { const v = () => (rodando || $('dialog[open]') ? setTimeout(v, 400) : window.requestIdleCallback ? requestIdleCallback(r, { timeout: 1500 }) : setTimeout(r, 200)); v(); });
    for (const p of PORTOES) for (const c of L.vagas(L.doPortao(ESTOQUE, p.id), 0)) { await folga(); await Promise.all(['quarto', 'perfil', 'frente'].map(daGaragem(c).baixa)).catch(() => {}); }
    if (cena) { await folga(); new Image().src = `${IMG}salao/aberto-${cena.nome}.webp`; }
  }
  const acende = () => { if (!raiz.classList.contains('apagado')) return; raiz.classList.replace('apagado', 'acende'); try { sessionStorage.setItem('classe-luz', '1'); } catch { /* sem armazenamento, a abertura repete */ } setTimeout(() => raiz.classList.remove('acende'), 2000); };
  Promise.race([Promise.all(lista.map((c) => daGaragem(c).carrega(['quarto']))), new Promise((r) => setTimeout(r, 2500))]).then(() => { acende(); if (pedePortao) mostra(h); if (pedeCarro) abreFicha(pedeCarro.id); adianta(); });
})();
