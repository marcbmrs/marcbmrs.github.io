// Interações da prévia Missão Contraturno. Regras e textos ficam em scripts/logica.js.
(function () {
  'use strict';
  const L = window.MissaoContraturno;
  if (!L || !('HTMLDialogElement' in window)) return; // sem suporte: fica a lista estática

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const movimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const telaLarga = window.matchMedia('(min-width: 720px)');
  const janelaCentral = window.matchMedia('(min-width: 960px)');

  // Ângulo do pouso no topo de cada planeta (graus a partir do alto) e fração do raio da imagem.
  const POUSO = { movimento: -34, sabores: 30, conhecimento: -30, diversao: 32, acolhimento: -26 };
  const RAIO_PLANETA = 0.34;

  let estado = L.criarEstado();
  let rascunho = L.criarRascunho(L.montarMensagem(estado));
  let planetaAberto = null;
  let empurrouHistorico = false;
  let destinoAoFechar = null;
  let vooFolha = null;
  let comemorada = null;
  let fogueteEm = 'base';
  let foguete = { x: 0, y: 0, r: 0 };
  let voo = null;
  let pontos = {};
  let base = { x: 0, y: 0 };
  let ultimaContagem = 0;

  const el = {
    corpo: document.body,
    mapa: $('#planetas'),
    orbita: $('#orbita'),
    trilha: $('#trilha'),
    foguete: $('#foguete-mapa'),
    lista: $('#lista-planetas'),
    tituloMapa: $('#titulo-mapa'),
    resumo: $('#resumo-turno'),
    trocar: $('#trocar-turno'),
    escolhaTurno: $('#escolha-turno'),
    folha: $('#folha'),
    folhaCorpo: $('#folha-corpo'),
    folhaImg: $('#folha-img'),
    folhaFoguete: $('#folha-foguete'),
    folhaPoeira: $('#folha-poeira'),
    missaoAstronauta: $('#missao-astronauta'),
    missaoStatus: $('#missao-status'),
    folhaTitulo: $('#folha-titulo'),
    folhaSobre: $('#folha-sobre'),
    folhaPouso: $('#folha-pouso'),
    folhaTexto: $('#folha-texto'),
    folhaOpcoes: $('#folha-opcoes'),
    folhaConta: $('#folha-conta'),
    folhaProximo: $('#folha-proximo'),
    missaoTurno: $('#missao-turno'),
    escolhas: $('#escolhas'),
    escolhasVazio: $('#escolhas-vazio'),
    mensagem: $('#mensagem'),
    avisoAtualizar: $('#aviso-atualizar'),
    erro: $('#mensagem-erro'),
    whats: $('#abrir-whats'),
    copiarStatus: $('#copiar-status'),
    recomecar: $('#recomecar'),
    confirmar: $('#confirmar'),
    aviso: $('#aviso'),
  };

  const imagem = (nome, extra = '') =>
    `<picture><source srcset="assets/images/${nome}.avif" type="image/avif"><img src="assets/images/${nome}.webp" alt="" width="640" height="640" decoding="async" ${extra}></picture>`;
  const ICONE_OK = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ICONE_X = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';

  function anunciar(texto) {
    el.aviso.textContent = '';
    window.setTimeout(() => { el.aviso.textContent = texto; }, 40);
  }
  function rolarPara(alvo, bloco = 'start') {
    alvo.scrollIntoView({ behavior: movimentoReduzido.matches ? 'auto' : 'smooth', block: bloco });
  }
  function vibrar() {
    const tocou = !navigator.userActivation || navigator.userActivation.hasBeenActive;
    if (navigator.vibrate && tocou) navigator.vibrate(8);
  }

  function opcoesHtml(planeta, prefixo) {
    return '<div class="opcoes">' + planeta.interesses.map((i) => `
      <label class="opcao" for="${prefixo}-${i.id}">
        <input type="checkbox" id="${prefixo}-${i.id}" data-interesse="${i.id}">
        <span><span class="opcao-nome">${i.nome}</span>${i.dica ? `<span class="opcao-dica">${i.dica}</span>` : ''}</span>
      </label>`).join('') + '</div>';
  }

  // ---------- Montagem ----------
  function montarMapa() {
    const html = L.PLANETAS.map((p, i) => `
      <div class="mundo" data-planeta="${p.id}" style="--ritmo:${4.6 + i * 0.5}s">
        <button type="button" class="mundo-botao" data-abrir="${p.id}" aria-haspopup="dialog">
          <span class="mundo-arte" aria-hidden="true">${imagem('planeta-' + p.id)}</span>
          <span class="mundo-nome">${p.nome}</span>
          <span class="mundo-conta" hidden>${ICONE_OK}<span></span></span>
        </button>
      </div>`).join('');
    el.orbita.insertAdjacentHTML('beforeend', html);
    el.orbita.hidden = false;
  }

  function montarLista() {
    el.lista.innerHTML = L.PLANETAS.map((p) => `
      <li class="item-planeta" id="lista-${p.id}">
        <div class="item-planeta-cabeca">
          <span aria-hidden="true">${imagem('planeta-' + p.id, 'loading="lazy"')}</span>
          <div><h3>${p.nome}</h3><span class="mundo-conta" hidden>${ICONE_OK}<span></span></span></div>
        </div>
        <p>${p.texto}</p>
        <fieldset class="folha-opcoes"><legend class="sr-only">Opções de ${p.nome}</legend>${opcoesHtml(p, 'l')}</fieldset>
      </li>`).join('');
  }

  // ---------- Posições do mapa ----------
  function calcularPontos() {
    const W = el.orbita.clientWidth;
    if (!W) return false;
    pontos = {};
    let tam;
    if (telaLarga.matches) {
      const H = el.orbita.clientHeight;
      tam = Math.round(Math.min(200, Math.max(128, W * 0.19)));
      const grade = [[0.14, 0.27], [0.32, 0.7], [0.5, 0.27], [0.68, 0.7], [0.86, 0.27]];
      L.PLANETAS.forEach((p, i) => { pontos[p.id] = { x: W * grade[i][0], y: H * grade[i][1], tam }; });
      base = { x: W * 0.05 + 24, y: H * 0.93 };
    } else {
      tam = Math.round(Math.min(176, Math.max(128, W * 0.42)));
      const passo = tam + 84;
      const topo = 150;
      L.PLANETAS.forEach((p, i) => {
        pontos[p.id] = { x: W * (i % 2 ? 0.7 : 0.3), y: topo + i * passo, tam };
      });
      el.orbita.style.height = `${topo + (L.PLANETAS.length - 1) * passo + tam / 2 + 86}px`;
      base = { x: W * 0.68, y: 66 };
    }
    return true;
  }

  function posicionarMundos() {
    $$('.mundo', el.orbita).forEach((m) => {
      const p = pontos[m.dataset.planeta];
      m.style.setProperty('--tam', `${p.tam}px`);
      m.style.width = `${p.tam}px`;
      m.style.transform = `translate(${p.x - p.tam / 2}px, ${p.y - p.tam / 2}px)`;
    });
  }

  function desenharTrilha() {
    const W = el.orbita.clientWidth;
    const H = el.orbita.clientHeight;
    const lista = [base].concat(L.PLANETAS.map((p) => pontos[p.id]));
    let d = `M${lista[0].x.toFixed(1)} ${lista[0].y.toFixed(1)}`;
    for (let i = 1; i < lista.length; i += 1) {
      const a = lista[i - 1];
      const b = lista[i];
      const dy = (b.y - a.y) * 0.55;
      const dx = telaLarga.matches ? 0 : (b.x - a.x) * 0.1;
      d += ` C${(a.x + dx).toFixed(1)} ${(a.y + dy).toFixed(1)} ${(b.x - dx).toFixed(1)} ${(b.y - dy).toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
    }
    el.trilha.setAttribute('viewBox', `0 0 ${W} ${H}`);
    el.trilha.innerHTML = `<path d="${d}"/>`;
  }

  // ---------- Foguete ----------
  function tamanhoFoguete() {
    const algum = pontos[L.PLANETAS[0].id];
    return Math.round(Math.min(64, Math.max(46, (algum ? algum.tam : 150) * 0.38)));
  }
  function alvoDoFoguete(onde) {
    if (onde === 'base' || !pontos[onde]) return { x: base.x, y: base.y, r: 0 };
    const p = pontos[onde];
    const ang = POUSO[onde] || 0;
    const raio = p.tam * RAIO_PLANETA;
    const rad = (ang * Math.PI) / 180;
    return { x: p.x + Math.sin(rad) * raio, y: p.y - Math.cos(rad) * raio, r: ang };
  }
  function transformar(pos) {
    const s = tamanhoFoguete();
    return `translate(${(pos.x - s / 2).toFixed(1)}px, ${(pos.y - s * 0.92).toFixed(1)}px) rotate(${pos.r.toFixed(1)}deg)`;
  }
  function colocarFoguete(pos) {
    const s = tamanhoFoguete();
    el.foguete.style.width = `${s}px`;
    el.foguete.style.height = `${s}px`;
    el.foguete.style.transform = transformar(pos);
    foguete = pos;
  }
  const suavizar = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const misturarAngulo = (a, b, t) => a + (((b - a + 540) % 360) - 180) * t;

  function amostrarVoo(v, t) {
    const e = suavizar(Math.min(1, Math.max(0, t)));
    const u = 1 - e;
    const x = u * u * v.de.x + 2 * u * e * v.c.x + e * e * v.para.x;
    const y = u * u * v.de.y + 2 * u * e * v.c.y + e * e * v.para.y;
    const tx = 2 * u * (v.c.x - v.de.x) + 2 * e * (v.para.x - v.c.x);
    const ty = 2 * u * (v.c.y - v.de.y) + 2 * e * (v.para.y - v.c.y);
    const rumo = (Math.atan2(ty, tx) * 180) / Math.PI + 90;
    let r;
    if (t < 0.2) r = misturarAngulo(v.de.r, rumo, t / 0.2);
    else if (t > 0.78) r = misturarAngulo(rumo, v.para.r, (t - 0.78) / 0.22);
    else r = rumo;
    return { x, y, r };
  }
  function posicaoDoFoguete() {
    if (voo && voo.anim.playState === 'running') {
      return amostrarVoo(voo, (voo.anim.currentTime || 0) / voo.dur);
    }
    return foguete;
  }
  function voarPara(onde, de) {
    const para = alvoDoFoguete(onde);
    const inicio = de || posicaoDoFoguete();
    if (voo) { voo.anim.cancel(); voo = null; }
    fogueteEm = onde;
    if (movimentoReduzido.matches || !el.foguete.animate) { colocarFoguete(para); return; }
    const dist = Math.hypot(para.x - inicio.x, para.y - inicio.y);
    if (dist < 2) { colocarFoguete(para); return; }
    const altura = Math.min(150, Math.max(50, dist * 0.35));
    const mx = (inicio.x + para.x) / 2;
    const my = (inicio.y + para.y) / 2;
    let nx = -(para.y - inicio.y) / dist;
    let ny = (para.x - inicio.x) / dist;
    if (ny > 0) { nx = -nx; ny = -ny; } // arco sempre para cima
    const v = { de: inicio, para, c: { x: mx + nx * altura, y: my + ny * altura }, dur: Math.round(Math.min(650, Math.max(450, 430 + dist * 0.28))) };
    const quadros = [];
    for (let i = 0; i <= 16; i += 1) quadros.push({ transform: transformar(amostrarVoo(v, i / 16)) });
    colocarFoguete(inicio);
    v.anim = el.foguete.animate(quadros, { duration: v.dur, easing: 'linear', fill: 'forwards' });
    voo = v;
    v.anim.onfinish = () => {
      if (voo !== v) return;
      colocarFoguete(para);
      v.anim.cancel();
      voo = null;
    };
  }

  function arrumarMapa() {
    if (el.mapa.dataset.vista === 'lista' || !calcularPontos()) return;
    posicionarMundos();
    desenharTrilha();
    if (voo) { voo.anim.cancel(); voo = null; }
    colocarFoguete(alvoDoFoguete(fogueteEm));
    if (vooFolha && planetaAberto) { pararVooFolha(); pousarNaFolha(planetaAberto, false); el.folha.classList.remove('pouso-no-mapa'); marcarPousado(); }
    if (el.folha.open && el.folha.dataset.lado && planetaAberto) el.folha.dataset.lado = ladoDaJanela(planetaAberto);
  }

  // ---------- Pouso no cabeçalho da folha ----------
  // No celular a folha cobre o mapa: a chegada acontece junto da miniatura do planeta.
  const FOGUETE_FOLHA = 34;
  function alvoNaFolha(id) {
    const lado = el.folhaImg.offsetWidth || 88;
    const ang = POUSO[id] || 0;
    const rad = (ang * Math.PI) / 180;
    const raio = lado * RAIO_PLANETA;
    return { x: lado / 2 + Math.sin(rad) * raio, y: lado / 2 - Math.cos(rad) * raio, r: ang };
  }
  function transformarNaFolha(pos) {
    const s = FOGUETE_FOLHA;
    return `translate(${(pos.x - s / 2).toFixed(1)}px, ${(pos.y - s * 0.92).toFixed(1)}px) rotate(${pos.r.toFixed(1)}deg)`;
  }
  function pararVooFolha() {
    if (vooFolha) { vooFolha.forEach((a) => a.cancel()); vooFolha = null; }
  }
  function marcarPousado() {
    el.folhaPouso.classList.remove('chegou');
    void el.folhaPouso.offsetWidth;
    el.folhaPouso.classList.add('chegou');
  }
  function pousarNaFolha(id, mostrar) {
    pararVooFolha();
    el.folha.classList.toggle('pouso-no-mapa', !mostrar);
    const para = alvoNaFolha(id);
    el.folhaFoguete.style.transform = transformarNaFolha(para);
    el.folhaPoeira.style.left = `${para.x}px`;
    el.folhaPoeira.style.top = `${para.y}px`;
    if (!mostrar) return;
    if (movimentoReduzido.matches || !el.folhaFoguete.animate) { marcarPousado(); return; }
    // entra por cima do título e desce em arco até a miniatura do planeta
    const de = { x: para.x + 150, y: para.y + 16, r: -64 };
    const v = { de, para, c: { x: para.x + 64, y: para.y - 16 }, dur: 560 };
    const quadros = [];
    for (let i = 0; i <= 16; i += 1) {
      const q = { transform: transformarNaFolha(amostrarVoo(v, i / 16)) };
      if (i === 0) q.opacity = 0;
      if (i === 3) q.opacity = 1;
      quadros.push(q);
    }
    const voo1 = el.folhaFoguete.animate(quadros, { duration: v.dur, easing: 'linear' });
    vooFolha = [voo1];
    voo1.onfinish = () => {
      if (!vooFolha || vooFolha[0] !== voo1) return;
      // aterrissagem: encosta, amassa de leve e assenta
      const base = transformarNaFolha(para);
      const assentar = el.folhaFoguete.animate([
        { transform: `${base} scale(1, 1)` },
        { transform: `${base} scale(1.12, .86)`, offset: 0.35 },
        { transform: `${base} scale(.96, 1.05)`, offset: 0.7 },
        { transform: `${base} scale(1, 1)` },
      ], { duration: 260, easing: 'ease-out' });
      const poeira = el.folhaPoeira.animate([
        { opacity: 0.9, transform: 'translate(-50%, -50%) scale(.3)' },
        { opacity: 0, transform: 'translate(-50%, -50%) scale(1.6)' },
      ], { duration: 420, easing: 'ease-out' });
      vooFolha = [assentar, poeira];
      marcarPousado();
      assentar.onfinish = () => { if (vooFolha && vooFolha[0] === assentar) vooFolha = null; };
    };
  }

  // No computador a janela fica ao lado do planeta escolhido, e o foguete do mapa voa à vista.
  function ladoDaJanela(id) {
    const m = $(`[data-planeta="${id}"]`);
    if (!m) return 'direita';
    const r = m.getBoundingClientRect();
    return r.left + r.width / 2 > window.innerWidth / 2 ? 'esquerda' : 'direita';
  }
  function planetaNaTela(id) {
    const m = $(`[data-planeta="${id}"]`);
    if (!m) return false;
    const r = m.getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight && r.width > 0;
  }

  // ---------- Folha de detalhes ----------
  function proximoPlaneta(id) {
    const i = L.PLANETAS.findIndex((p) => p.id === id);
    return L.PLANETAS[(i + 1) % L.PLANETAS.length];
  }

  function preencherFolha(p) {
    el.folhaImg.src = `assets/images/planeta-${p.id}.webp`;
    el.folhaTitulo.textContent = p.nome;
    el.folhaSobre.textContent = `Planeta ${L.PLANETAS.indexOf(p) + 1} de ${L.PLANETAS.length}`;
    el.folhaPouso.textContent = `O foguete pousou em ${p.nome}.`;
    el.folhaPouso.classList.remove('chegou');
    el.folhaTexto.textContent = p.texto;
    el.folhaOpcoes.innerHTML = opcoesHtml(p, 'f');
    const prox = proximoPlaneta(p.id);
    el.folhaProximo.innerHTML = `<img src="assets/images/planeta-${prox.id}.webp" alt="" width="640" height="640">
      <span class="folha-proximo-texto"><span class="folha-proximo-rotulo">Próximo planeta</span><span class="folha-proximo-nome">${prox.nome}</span></span>
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    el.folhaProximo.setAttribute('aria-label', `Próximo planeta: ${prox.nome}`);
    sincronizarCaixas();
    contarNaFolha();
  }

  function contarNaFolha() {
    if (!planetaAberto) return;
    const n = L.contagemPorPlaneta(estado, planetaAberto);
    el.folhaConta.textContent = n ? `${L.rotuloContagem(n)} neste planeta.` : 'Nada marcado aqui. Tudo bem só conhecer.';
  }

  function abrirPlaneta(id, origem) {
    const p = L.planetaPorId(id);
    if (!p) return;
    const jaAberta = el.folha.open;
    planetaAberto = id;
    $$('.mundo').forEach((m) => m.classList.toggle('ativo', m.dataset.planeta === id));
    preencherFolha(p);
    anunciar(`O foguete pousou em ${p.nome}.`);

    const noMapa = el.mapa.dataset.vista !== 'lista' && !el.orbita.hidden;
    // Um foguete por vez: ou voa no mapa (computador, planeta à vista) ou pousa no cabeçalho da folha.
    const vooNoMapa = noMapa && janelaCentral.matches && planetaNaTela(id);
    if (vooNoMapa) {
      el.folha.dataset.lado = ladoDaJanela(id);
      el.orbita.classList.remove('com-folha');
      voarPara(id);
    } else if (noMapa) {
      el.orbita.classList.add('com-folha');
      if (voo) { voo.anim.cancel(); voo = null; }
      fogueteEm = id;
      colocarFoguete(alvoDoFoguete(id));
    }
    if (!vooNoMapa) delete el.folha.dataset.lado;
    if (noMapa) {
      if (!janelaCentral.matches && origem !== 'hash') {
        const pt = pontos[id];
        const topoOrbita = el.orbita.getBoundingClientRect().top + window.scrollY;
        const topo = topoOrbita + pt.y - window.innerHeight * 0.15;
        if (jaAberta) {
          // com a folha aberta a página está travada: destrava só para levar o planeta novo ao alto
          document.documentElement.classList.remove('travada');
          window.scrollTo({ top: topo, behavior: 'auto' });
          document.documentElement.classList.add('travada');
        } else {
          window.scrollTo({ top: topo, behavior: movimentoReduzido.matches ? 'auto' : 'smooth' });
        }
      }
    }

    if (origem === 'toque') {
      if (location.hash !== `#${id}`) {
        history.pushState({ planeta: id }, '', `#${id}`);
        empurrouHistorico = true;
      }
    } else if (origem === 'proximo') {
      history.replaceState(history.state, '', `#${id}`);
    }

    if (jaAberta) {
      el.folhaCorpo.classList.remove('trocando');
      void el.folhaCorpo.offsetWidth;
      el.folhaCorpo.classList.add('trocando');
      el.folhaCorpo.scrollTop = 0;
    } else {
      // A folha abre na hora e já aceita toque; a chegada acontece enquanto ela sobe.
      el.folha.classList.remove('fechando');
      el.folha.showModal();
      document.documentElement.classList.add('travada');
      el.folhaCorpo.scrollTop = 0;
    }
    pousarNaFolha(id, !vooNoMapa);
    if (vooNoMapa) marcarPousadoAoFimDoVoo();
  }
  function marcarPousadoAoFimDoVoo() {
    if (!voo || movimentoReduzido.matches) { marcarPousado(); return; }
    const v = voo;
    v.anim.finished.then(() => { if (planetaAberto) marcarPousado(); }, () => {});
  }

  function fecharFolha(animar = true) {
    pararVooFolha();
    if (!el.folha.open) { planetaAberto = null; return; }
    if (!animar || movimentoReduzido.matches) { el.folha.close(); return; }
    el.folha.classList.add('fechando');
    let feito = false;
    const fim = () => { if (feito) return; feito = true; el.folha.close(); };
    el.folha.addEventListener('animationend', fim, { once: true });
    window.setTimeout(fim, 280);
  }

  function aoFecharFolha() {
    const id = planetaAberto;
    el.folha.classList.remove('fechando');
    el.folha.style.transform = '';
    el.folha.style.transition = '';
    pararVooFolha();
    el.orbita.classList.remove('com-folha');
    document.documentElement.classList.remove('travada');
    $$('.mundo').forEach((m) => m.classList.remove('ativo'));
    planetaAberto = null;

    const destino = destinoAoFechar;
    destinoAoFechar = null;
    if (location.hash === `#${id}`) {
      if (destino) history.replaceState(null, '', `#${destino}`);
      else if (empurrouHistorico) history.back();
      else history.replaceState(null, '', location.pathname + location.search);
    }
    empurrouHistorico = false;

    if (destino === 'missao') {
      rolarPara($('#missao'));
      $('#titulo-revisao').focus({ preventScroll: true });
      return;
    }
    const botao = el.mapa.dataset.vista === 'lista' ? $(`#lista-${id} input`) : $(`[data-abrir="${id}"]`);
    if (botao) botao.focus({ preventScroll: true });
  }

  // Arrastar a pega para baixo fecha a folha (celular).
  function ativarArrasto() {
    let inicioY = null;
    let ultimoY = 0;
    let ultimoT = 0;
    let velocidade = 0;
    const alvos = [$('#folha-pega'), $('.folha-cabeca', el.folha)];
    const mover = (e) => {
      if (inicioY === null) return;
      const dy = Math.max(0, e.clientY - inicioY);
      const agora = performance.now();
      velocidade = (e.clientY - ultimoY) / Math.max(1, agora - ultimoT);
      ultimoY = e.clientY; ultimoT = agora;
      el.folha.style.transform = `translateY(${dy}px)`;
    };
    const soltar = (e) => {
      if (inicioY === null) return;
      const dy = Math.max(0, e.clientY - inicioY);
      inicioY = null;
      if (dy > 110 || (dy > 30 && velocidade > 0.6)) { fecharFolha(true); return; }
      el.folha.style.transition = 'transform .25s cubic-bezier(.22,.8,.24,1)';
      el.folha.style.transform = '';
      window.setTimeout(() => { el.folha.style.transition = ''; }, 260);
    };
    alvos.forEach((a) => {
      a.addEventListener('pointerdown', (e) => {
        if (janelaCentral.matches || e.target.closest('button')) return;
        inicioY = e.clientY; ultimoY = e.clientY; ultimoT = performance.now(); velocidade = 0;
        el.folha.style.transition = '';
        a.setPointerCapture(e.pointerId);
      });
      a.addEventListener('pointermove', mover);
      a.addEventListener('pointerup', soltar);
      a.addEventListener('pointercancel', soltar);
    });
  }

  // ---------- Rotas por fragmento (#movimento, #missao) ----------
  function seguirFragmento() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (el.folha.open && h !== planetaAberto) {
      empurrouHistorico = false;
      fecharFolha(false);
    }
    if (L.planetaPorId(h) && planetaAberto !== h) abrirPlaneta(h, 'hash');
  }

  // ---------- Turno ----------
  function escolherTurno(valor, rolar) {
    const turno = valor === 'livre' ? null : valor;
    estado = L.definirTurno(estado, turno);
    renderizar();
    anunciar(turno ? L.resumoTurno(turno) : 'Explorando sem escolher o turno.');
    if (!rolar) return;
    const dec = $('#inicio');
    if (!movimentoReduzido.matches) {
      dec.classList.add('decolando');
      window.setTimeout(() => dec.classList.remove('decolando'), 1300);
    }
    window.setTimeout(() => {
      rolarPara(el.mapa);
      el.tituloMapa.focus({ preventScroll: true });
      if (fogueteEm === 'base' && el.mapa.dataset.vista !== 'lista') {
        window.setTimeout(() => voarPara('base', { x: base.x - 30, y: -90, r: 10 }), movimentoReduzido.matches ? 0 : 380);
      }
    }, movimentoReduzido.matches ? 0 : 260);
  }

  function alternarEscolhaTurno(abrir) {
    const mostrar = abrir === undefined ? el.escolhaTurno.hidden : abrir;
    el.escolhaTurno.hidden = !mostrar;
    el.trocar.setAttribute('aria-expanded', String(mostrar));
  }

  // ---------- Renderização ----------
  function sincronizarCaixas() {
    $$('input[data-interesse]').forEach((c) => { c.checked = estado.interesses.includes(c.dataset.interesse); });
  }

  function renderizarContagens() {
    L.PLANETAS.forEach((p) => {
      const n = L.contagemPorPlaneta(estado, p.id);
      $$(`[data-planeta="${p.id}"] .mundo-conta, #lista-${p.id} .mundo-conta`).forEach((c) => {
        c.hidden = !n;
        c.lastElementChild.textContent = L.rotuloContagem(n);
      });
    });
    const total = estado.interesses.length;
    $$('[data-contador]').forEach((c) => {
      c.textContent = String(total);
      c.dataset.zero = String(total === 0);
      if (total > ultimaContagem && !movimentoReduzido.matches) {
        c.classList.remove('salto'); void c.offsetWidth; c.classList.add('salto');
      }
    });
    ultimaContagem = total;
  }

  function renderizarMissao() {
    el.missaoTurno.textContent = L.resumoTurno(estado.turno);
    el.escolhas.innerHTML = estado.interesses.map((id) => {
      const i = L.interessePorId(id);
      const p = L.planetaPorId(i.planeta);
      return `<li data-escolha="${id}">${i.nome}<span class="planeta-mini">${p.nome}</span>
        <button type="button" class="remover" data-remover="${id}">${ICONE_X}<span class="sr-only">Remover ${i.nome}</span></button></li>`;
    }).join('');
    el.escolhasVazio.hidden = estado.interesses.length > 0;
    el.missaoStatus.textContent = L.textoDaRevisao(estado);
    el.missaoStatus.classList.toggle('cumprida', estado.interesses.length > 0);
  }

  // Comemora uma vez por conjunto de escolhas, só ao entrar na revisão.
  function aoEntrarNaRevisao() {
    const r = L.entrarNaRevisao(comemorada, estado);
    comemorada = r.chave;
    if (!r.comemorar || movimentoReduzido.matches) return;
    const a = el.missaoAstronauta;
    a.classList.remove('comemorando');
    void a.offsetWidth;
    a.classList.add('comemorando');
    window.clearTimeout(aoEntrarNaRevisao.t);
    aoEntrarNaRevisao.t = window.setTimeout(() => a.classList.remove('comemorando'), 1500);
  }

  function mensagemGerada() {
    return L.montarMensagem(estado);
  }

  function renderizarMensagem() {
    const gerada = mensagemGerada();
    rascunho = L.sincronizarRascunho(rascunho, gerada);
    if (!rascunho.editado && el.mensagem.value !== rascunho.texto) el.mensagem.value = rascunho.texto;
    el.avisoAtualizar.hidden = !L.rascunhoDesatualizado(rascunho, gerada);
    atualizarLink();
  }

  function atualizarLink() {
    const link = L.linkWhatsApp(el.mensagem.value);
    if (link) {
      el.whats.href = link;
      el.whats.removeAttribute('aria-disabled');
      el.erro.hidden = true;
      el.mensagem.removeAttribute('aria-invalid');
    } else {
      el.whats.href = '#mensagem';
      el.whats.setAttribute('aria-disabled', 'true');
    }
  }

  function renderizar() {
    const cena = L.cenaDoTurno(estado.turno);
    el.corpo.dataset.ceu = cena.ceu;
    el.tituloMapa.textContent = cena.mapa;
    el.resumo.textContent = L.resumoTurno(estado.turno);
    $$('.botao-turno').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.turno === estado.turno)));
    $$('.opcao-turno').forEach((b) => {
      const v = b.dataset.turno === 'livre' ? null : b.dataset.turno;
      b.setAttribute('aria-pressed', String(v === estado.turno));
    });
    sincronizarCaixas();
    renderizarContagens();
    contarNaFolha();
    renderizarMissao();
    renderizarMensagem();
  }

  // ---------- Eventos ----------
  function ligarEventos() {
    $$('[data-turno]').forEach((b) => b.addEventListener('click', () => {
      const naDecolagem = !!b.closest('#inicio');
      escolherTurno(b.dataset.turno, naDecolagem);
      if (!naDecolagem) { alternarEscolhaTurno(false); el.trocar.focus(); }
    }));
    el.trocar.addEventListener('click', () => {
      alternarEscolhaTurno();
      if (!el.escolhaTurno.hidden) $('.opcao-turno', el.escolhaTurno).focus();
    });
    $('[data-ir-turno]').addEventListener('click', () => {
      rolarPara(el.mapa);
      alternarEscolhaTurno(true);
      $('.opcao-turno', el.escolhaTurno).focus({ preventScroll: true });
    });

    $$('.vista').forEach((b) => b.addEventListener('click', () => {
      el.mapa.dataset.vista = b.dataset.vista;
      $$('.vista').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      if (b.dataset.vista === 'mapa') requestAnimationFrame(arrumarMapa);
      anunciar(b.dataset.vista === 'lista' ? 'Planetas em lista.' : 'Planetas no mapa.');
    }));

    el.orbita.addEventListener('click', (e) => {
      const b = e.target.closest('[data-abrir]');
      if (b) abrirPlaneta(b.dataset.abrir, 'toque');
    });

    document.addEventListener('change', (e) => {
      const c = e.target.closest('input[data-interesse]');
      if (!c) return;
      estado = L.marcarInteresse(estado, c.dataset.interesse, c.checked);
      vibrar();
      renderizar();
      const i = L.interessePorId(c.dataset.interesse);
      anunciar(`${i.nome} ${c.checked ? 'marcado' : 'desmarcado'}. ${estado.interesses.length} na missão.`);
    });

    $('#folha-fechar').addEventListener('click', () => fecharFolha(true));
    $('#folha-continuar').addEventListener('click', () => fecharFolha(true));
    $('#folha-missao').addEventListener('click', () => { destinoAoFechar = 'missao'; fecharFolha(true); });
    el.folhaProximo.addEventListener('click', () => abrirPlaneta(proximoPlaneta(planetaAberto).id, 'proximo'));
    el.folha.addEventListener('click', (e) => { if (e.target === el.folha) fecharFolha(true); });
    el.folha.addEventListener('close', aoFecharFolha);
    ativarArrasto();

    window.addEventListener('popstate', seguirFragmento);
    window.addEventListener('hashchange', seguirFragmento);

    el.escolhas.addEventListener('click', (e) => {
      const b = e.target.closest('[data-remover]');
      if (!b) return;
      const id = b.dataset.remover;
      const botoes = $$('[data-remover]', el.escolhas);
      const pos = botoes.indexOf(b);
      estado = L.removerInteresse(estado, id);
      renderizar();
      anunciar(`${L.interessePorId(id).nome} removido.`);
      const restantes = $$('[data-remover]', el.escolhas);
      (restantes[Math.min(pos, restantes.length - 1)] || $('.missao-acoes a')).focus();
    });

    let confirmarTimer = 0;
    el.recomecar.addEventListener('click', () => {
      if (!el.recomecar.classList.contains('confirmando')) {
        el.recomecar.classList.add('confirmando');
        el.recomecar.textContent = 'Toque de novo para recomeçar';
        confirmarTimer = window.setTimeout(() => {
          el.recomecar.classList.remove('confirmando');
          el.recomecar.textContent = 'Recomeçar';
        }, 4000);
        return;
      }
      window.clearTimeout(confirmarTimer);
      el.recomecar.classList.remove('confirmando');
      el.recomecar.textContent = 'Recomeçar';
      estado = L.reiniciar();
      comemorada = null;
      el.missaoAstronauta.classList.remove('comemorando');
      rascunho = L.criarRascunho(mensagemGerada());
      el.mensagem.value = rascunho.texto;
      fogueteEm = 'base';
      arrumarMapa();
      renderizar();
      anunciar('Missão recomeçada. Nada marcado.');
    });

    el.mensagem.addEventListener('input', () => {
      rascunho = L.editarRascunho(rascunho, el.mensagem.value, mensagemGerada());
      el.avisoAtualizar.hidden = !L.rascunhoDesatualizado(rascunho, mensagemGerada());
      atualizarLink();
    });
    $('#atualizar-mensagem').addEventListener('click', () => {
      el.confirmar.returnValue = '';
      el.confirmar.showModal();
    });
    el.confirmar.addEventListener('close', () => {
      const gerada = mensagemGerada();
      if (el.confirmar.returnValue === 'sim') {
        rascunho = L.criarRascunho(gerada);
        el.mensagem.value = gerada;
        anunciar('Mensagem atualizada com suas escolhas.');
      } else {
        rascunho = L.manterRascunho(rascunho, gerada);
      }
      el.avisoAtualizar.hidden = true;
      atualizarLink();
      el.mensagem.focus();
    });

    el.whats.addEventListener('click', (e) => {
      if (L.mensagemValida(el.mensagem.value)) return;
      e.preventDefault();
      el.erro.hidden = false;
      el.mensagem.setAttribute('aria-invalid', 'true');
      el.mensagem.focus();
    });
    $('#copiar').addEventListener('click', async () => {
      const texto = el.mensagem.value;
      if (!L.mensagemValida(texto)) { el.erro.hidden = false; el.mensagem.focus(); return; }
      try {
        await navigator.clipboard.writeText(texto);
        el.copiarStatus.textContent = 'Mensagem copiada.';
      } catch (erro) {
        el.mensagem.focus();
        el.mensagem.select();
        el.copiarStatus.textContent = 'Não deu para copiar sozinho. O texto ficou selecionado: toque e segure para copiar.';
      }
    });

    $('[data-ir-mensagem]').addEventListener('click', (e) => {
      e.preventDefault();
      if (location.hash !== '#missao') history.pushState(null, '', '#missao');
      rolarPara($('.cartao-mensagem'), 'center');
      el.whats.focus({ preventScroll: true });
    });

    let quadro = 0;
    window.addEventListener('resize', () => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(arrumarMapa);
    });
    telaLarga.addEventListener('change', arrumarMapa);
  }

  function observarSecoes() {
    if (!('IntersectionObserver' in window)) return;
    const itens = $$('.barra-item[data-secao]');
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => {
        if (!en.isIntersecting) return;
        itens.forEach((a) => {
          const atual = a.dataset.secao === en.target.id;
          a.classList.toggle('atual', atual);
          if (atual) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['inicio', 'planetas', 'missao', 'espaco'].forEach((id) => obs.observe(document.getElementById(id)));
    const pausa = new IntersectionObserver(([en]) => el.orbita.classList.toggle('parado', !en.isIntersecting));
    pausa.observe(el.orbita);
    const decolagem = $('#inicio');
    new IntersectionObserver(([en]) => decolagem.classList.toggle('parada', !en.isIntersecting)).observe(decolagem);
    let revisaoVisivel = false;
    new IntersectionObserver(([en]) => {
      const agora = en.isIntersecting;
      if (agora && !revisaoVisivel) aoEntrarNaRevisao();
      revisaoVisivel = agora;
    }, { threshold: 0.6 }).observe($('.missao-cabeca'));
  }

  // ---------- Abertura ----------
  function prepararAbertura() {
    const raiz = document.documentElement;
    if (!raiz.classList.contains('abrindo')) return;
    const ab = $('#abertura');
    let fim = 0;
    const encerrar = (rapido) => {
      if (!raiz.classList.contains('abrindo')) return;
      window.clearTimeout(fim);
      const tirar = () => { raiz.classList.remove('abrindo'); };
      if (rapido) { ab.classList.add('saindo'); window.setTimeout(tirar, 300); } else tirar();
    };
    fim = window.setTimeout(() => encerrar(false), 2700);
    ab.addEventListener('click', () => encerrar(true));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') encerrar(true); }, { once: true });
    window.addEventListener('hashchange', () => encerrar(false), { once: true });
  }

  // ---------- Início ----------
  prepararAbertura();
  el.mapa.dataset.vista = 'mapa';
  el.tituloMapa.setAttribute('tabindex', '-1');
  montarMapa();
  montarLista();
  ligarEventos();
  renderizar();
  arrumarMapa();
  observarSecoes();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(arrumarMapa);
  seguirFragmento();
})();
