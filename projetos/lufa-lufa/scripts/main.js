// Interações da sala comunal. As regras ficam em logica.js e o conteúdo em dados.js.
(function () {
  'use strict';
  const L = window.LufaLufa;
  const D = window.LufaLufaDados;
  const Som = window.LufaLufaSom;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- Estado ---------- */
  let guardado = null;
  try { guardado = window.localStorage; } catch (_) { guardado = null; }
  const armazem = L.criarArmazem(guardado);
  let estado = L.registrarVisita(armazem.ler(), new Date());
  let guardouNestaVisita = false;
  const salvar = () => armazem.gravar(estado);
  salvar();

  const mqReduz = window.matchMedia('(prefers-reduced-motion: reduce)');
  const economia = Boolean(navigator.connection && navigator.connection.saveData);
  const cenaParada = () => mqReduz.matches || economia || estado.prefs.cenaParada;
  const vibrar = () => { try { if (navigator.vibrate) navigator.vibrate(8); } catch (_) { /* sem vibração */ } };

  /* ---------- Elementos ---------- */
  const corpo = document.body;
  const cenaEntrada = $('#entrada');
  const cenaSala = $('#sala');
  const palcoEntrada = $('[data-palco="entrada"]');
  const palcoSala = $('[data-palco="sala"]');
  const videoEntrada = $('#video-entrada');
  const videoSala = $('#video-sala');
  const clarao = $('#clarao');
  const botaoTexugo = $('#botao-texugo');
  const botaoPular = $('#pular');
  const aviso = $('#aviso');
  const legenda = $('#legenda');
  const folhas = { mesa: $('#folha-mesa'), mural: $('#folha-mural'), cozinha: $('#folha-cozinha'), explorar: $('#folha-explorar'), sobre: $('#folha-sobre') };
  const confirmar = $('#confirmar');

  // Pequeno construtor de elementos: texto sempre entra como texto, nunca como HTML.
  function el(tag, atributos, ...filhos) {
    const n = document.createElement(tag);
    Object.entries(atributos || {}).forEach(([k, v]) => {
      if (v === false || v == null) return;
      if (k === 'class') n.className = v;
      else if (k === 'onclick') n.addEventListener('click', v);
      else n.setAttribute(k, v === true ? '' : v);
    });
    filhos.flat().forEach((f) => { if (f != null && f !== false) n.append(f); });
    return n;
  }
  function icone(nome) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'icone');
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `#${nome}`);
    svg.append(use);
    return svg;
  }

  /* ---------- Palco: mídia e botões no mesmo quadro ---------- */
  const pct = (v) => `${(v * 100).toFixed(3)}%`;
  let larguraSala = 0;

  function aplicarPalco(alvo, p) {
    alvo.style.left = `${p.esquerda.toFixed(2)}px`;
    alvo.style.top = `${p.topo.toFixed(2)}px`;
    alvo.style.width = `${p.largura.toFixed(2)}px`;
    alvo.style.height = `${p.altura.toFixed(2)}px`;
    alvo.style.setProperty('--fx', p.sobraX > 1 ? '8%' : '0%');
    alvo.style.setProperty('--ft', p.sobraTopo > 1 ? '8%' : '0%');
    alvo.style.setProperty('--fb', p.sobraBase > 1 ? '10%' : '0%');
    alvo.classList.add('medido');
  }

  function medir() {
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    if (!vw || !vh) return;
    aplicarPalco(palcoEntrada, L.calcularPalco({ vw, vh, proporcao: D.CENAS.entrada.proporcao, essencial: D.CENAS.entrada.essencial }));
    const sala = L.calcularPalco({ vw, vh, proporcao: D.CENAS.sala.proporcao, essencial: D.CENAS.sala.essencial, margens: { topo: 0, base: 64 } });
    aplicarPalco(palcoSala, sala);
    larguraSala = sala.largura;
    cenaSala.style.setProperty('--palco-x', `${Math.max(0, sala.esquerda).toFixed(1)}px`);
    cenaSala.style.setProperty('--palco-l', `${Math.min(vw, sala.largura).toFixed(1)}px`);
  }

  function posicionarFixos() {
    const e = D.CENAS.entrada;
    const aro = $('.aro');
    aro.style.left = pct(e.aro.x); aro.style.top = pct(e.aro.y); aro.style.width = pct(e.aro.diametro);
    botaoTexugo.style.left = pct(e.texugo.x); botaoTexugo.style.top = pct(e.texugo.y); botaoTexugo.style.width = pct(e.texugo.largura);
    const s = D.CENAS.sala;
    Object.entries(s.pontos).forEach(([nome, p]) => {
      const b = $(`.ponto--${nome}`);
      b.style.left = pct(p.x); b.style.top = pct(p.y);
    });
    const lugar = $('#segundo-lugar');
    lugar.style.left = pct(s.segundoLugar.x); lugar.style.top = pct(s.segundoLugar.y); lugar.style.width = pct(s.segundoLugar.largura);
    const vapor = $('#vapor');
    vapor.style.left = pct(s.vaporSegundo.x); vapor.style.top = pct(s.vaporSegundo.y);
    const servido = $('#servido');
    servido.style.left = pct(s.servido.x); servido.style.top = pct(s.servido.y); servido.style.width = pct(s.servido.largura);
  }

  /* ---------- Vídeo da sala ---------- */
  let salaVisivel = true;
  function fonteSala() {
    if (!videoSala.getAttribute('src')) {
      const q = L.escolherVideo(larguraSala || 400, window.devicePixelRatio);
      videoSala.src = `assets/media/sala-comunal-${q}.mp4`;
      videoSala.preload = 'auto';
    }
  }
  function tocarSala() {
    if (cenaParada()) { videoSala.pause(); videoSala.classList.remove('pronto'); return; }
    fonteSala();
    if (cenaSala.hidden || document.hidden || !salaVisivel) return;
    const p = videoSala.play();
    if (p && p.catch) p.catch(() => { /* fica o pôster */ });
  }
  videoSala.addEventListener('playing', () => { if (!cenaParada()) videoSala.classList.add('pronto'); });
  videoSala.addEventListener('error', () => videoSala.classList.remove('pronto'));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { videoSala.pause(); Som.pausar(true); } else { tocarSala(); Som.pausar(false); }
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entradas) => {
      salaVisivel = entradas[0].isIntersecting;
      if (salaVisivel) tocarSala(); else videoSala.pause();
    }, { threshold: 0.05 }).observe(palcoSala);
  }
  const aoMudarMovimento = () => tocarSala();
  if (mqReduz.addEventListener) mqReduz.addEventListener('change', aoMudarMovimento); else if (mqReduz.addListener) mqReduz.addListener(aoMudarMovimento);

  /* ---------- Cenas ---------- */
  function mostrarCena(nome) {
    const naSala = nome === 'sala';
    cenaEntrada.hidden = naSala;
    cenaSala.hidden = !naSala;
    corpo.classList.toggle('na-sala', naSala);
    corpo.classList.toggle('na-entrada', !naSala);
    document.documentElement.classList.remove('ja-entrou');
    medir();
    if (naSala) tocarSala(); else videoSala.pause();
  }

  /* ---------- Entrada pelo barril ---------- */
  let entrando = false;
  let revelada = false;
  let vigia = null;
  let limite = null;

  function fonteEntrada() {
    if (!videoEntrada.getAttribute('src')) {
      const largura = parseFloat(palcoEntrada.style.width) || 400;
      videoEntrada.src = `assets/media/entrada-barril-${L.escolherVideo(largura, window.devicePixelRatio)}.mp4`;
    }
  }
  function aquecerEntrada() {
    if (cenaParada() || estado.entrou) return;
    fonteEntrada();
    videoEntrada.preload = 'auto';
    videoEntrada.load();
  }

  function entrar(comAnimacao) {
    if (entrando) return; // ignora toque duplo
    entrando = true;
    corpo.classList.add('tocando');
    botaoTexugo.disabled = true;
    if (!cenaParada()) { fonteSala(); videoSala.load(); } // a sala se prepara enquanto a porta abre
    if (!comAnimacao || cenaParada()) { revelar(); return; }
    fonteEntrada();
    botaoPular.hidden = false;
    let ultimo = -1;
    let parado = 0;
    try { videoEntrada.currentTime = 0; } catch (_) { /* ainda sem metadados */ }
    let promessa;
    try { promessa = videoEntrada.play(); } catch (_) { revelar(); return; }
    if (promessa && promessa.catch) promessa.catch(() => revelar()); // reprodução bloqueada
    vigia = setInterval(() => {
      const t = videoEntrada.currentTime;
      if (t === ultimo) { parado += 100; if (parado >= 2500) revelar(); } // travou ou nem começou
      else { parado = 0; ultimo = t; }
      if (videoEntrada.duration && videoEntrada.duration - t <= 0.4) revelar(); // luz quente nos últimos 0,4 s
    }, 100);
    limite = setTimeout(revelar, 12000);
  }
  videoEntrada.addEventListener('playing', () => { if (entrando) videoEntrada.classList.add('pronto'); });
  videoEntrada.addEventListener('ended', () => revelar());
  videoEntrada.addEventListener('error', () => { if (entrando) revelar(); });

  function revelar() {
    if (revelada) return;
    revelada = true;
    clearInterval(vigia);
    clearTimeout(limite);
    botaoPular.hidden = true;
    estado = L.marcarEntrada(estado);
    salvar();
    clarao.classList.remove('apagando');
    clarao.classList.add('aceso');
    const espera = mqReduz.matches ? 0 : 430;
    setTimeout(() => {
      videoEntrada.pause();
      mostrarCena('sala');
      atualizarCena(true);
      // dois quadros para a sala pintar antes de a luz baixar
      requestAnimationFrame(() => requestAnimationFrame(() => {
        clarao.classList.add('apagando');
        clarao.classList.remove('aceso');
        $('#titulo-sala').focus({ preventScroll: true });
        setTimeout(() => clarao.classList.remove('apagando'), 1300);
        if (location.hash.length > 1) aplicarHash();
        else if (!estado.sentou) setTimeout(() => avisar('Tem um bilhete sobre a mesa.'), 1500);
      }));
    }, espera);
  }

  function reverEntrada() {
    fecharTudo();
    clearInterval(vigia);
    clearTimeout(limite);
    entrando = false;
    revelada = false;
    corpo.classList.remove('tocando');
    botaoTexugo.disabled = false;
    botaoPular.hidden = true;
    videoEntrada.pause();
    videoEntrada.classList.remove('pronto');
    try { videoEntrada.currentTime = 0; } catch (_) { /* sem mídia */ }
    esconderLegenda();
    mostrarCena('entrada');
    if (!cenaParada()) { fonteEntrada(); videoEntrada.preload = 'auto'; }
    botaoTexugo.focus({ preventScroll: true });
  }

  botaoTexugo.addEventListener('click', () => { vibrar(); entrar(true); });
  $('#entrar-direto').addEventListener('click', () => entrar(false));
  botaoPular.addEventListener('click', () => revelar());

  /* ---------- Avisos e legenda ---------- */
  let avisoTempo = null;
  function avisar(texto) {
    if (!legenda.hidden) return;
    aviso.textContent = texto;
    aviso.classList.add('visivel');
    clearTimeout(avisoTempo);
    avisoTempo = setTimeout(() => aviso.classList.remove('visivel'), 4200);
  }

  let legendaTempos = [];
  function esconderLegenda() {
    legendaTempos.forEach(clearTimeout);
    legendaTempos = [];
    legenda.hidden = true;
  }
  function contarVirada() {
    aviso.classList.remove('visivel');
    const caixa = $('.legenda__texto');
    caixa.replaceChildren();
    legenda.hidden = false;
    const linhas = [D.TEXTOS.viradaUm, D.TEXTOS.viradaDois].map((t) => el('p', null, t));
    const pausa = mqReduz.matches ? 0 : 1;
    legendaTempos.push(setTimeout(() => { caixa.append(linhas[0]); requestAnimationFrame(() => linhas[0].classList.add('visivel')); }, 1600 * pausa));
    legendaTempos.push(setTimeout(() => { caixa.append(linhas[1]); requestAnimationFrame(() => linhas[1].classList.add('visivel')); Som.toque('sino'); }, 5200 * pausa));
  }
  $('#legenda-fechar').addEventListener('click', () => {
    esconderLegenda();
    $('.ponto--mesa').focus({ preventScroll: true });
  });

  /* ---------- Cena conforme o estado ---------- */
  function atualizarCena(semTransicao) {
    if (semTransicao) {
      $$('.luz-quente, .segundo-lugar, .vapor').forEach((n) => { n.style.transition = 'none'; });
      requestAnimationFrame(() => requestAnimationFrame(() => $$('.luz-quente, .segundo-lugar, .vapor').forEach((n) => { n.style.transition = ''; })));
    }
    corpo.classList.toggle('sentou', estado.sentou);
    corpo.classList.toggle('lugar-guardado', estado.lugarGuardado);
    const novo = L.temRecadoNovo(estado);
    $('.ponto__novo').hidden = !novo;
    $('.doca__novo').hidden = !novo;
    // SVG não tem a propriedade hidden: o atributo é que vale.
    $$('#servido svg').forEach((s) => s.toggleAttribute('hidden', s.dataset.servido !== estado.receitaServida));
    $('.ponto--mesa').setAttribute('aria-label', estado.lugarGuardado ? 'Mesa: dois lugares postos' : 'Bilhete sobre a mesa');
    atualizarSom();
    $('#chave-parada').setAttribute('aria-checked', String(estado.prefs.cenaParada));
  }

  /* ---------- Folhas (dialog) ---------- */
  const ROTAS = {
    mesa: () => abrir('mesa'),
    mural: () => abrir('mural', { filtro: 'todos' }),
    pedidos: () => abrir('mural', { filtro: 'pedidos' }, 'pedidos'),
    cozinha: () => abrir('cozinha'),
    explorar: () => abrir('explorar'),
    sobre: () => abrir('sobre'),
  };
  let gatilho = null;
  const folhaAberta = () => $('dialog.folha[open]');

  function marcarDoca(nome) {
    $$('.doca__item').forEach((b) => {
      if (b.dataset.abrir === nome) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
  }

  function abrir(nome, visao, rota) {
    const dlg = folhas[nome];
    if (!dlg || cenaSala.hidden) return;
    const aberta = folhaAberta();
    if (aberta && aberta !== dlg) { aberta.dataset.troca = '1'; aberta.close(); } // o close chega depois: a marca avisa que é troca
    else if (!aberta) gatilho = document.activeElement;
    esconderLegenda();
    if (RENDER[nome]) RENDER[nome](visao || {});
    dlg.classList.remove('fechando');
    dlg.style.removeProperty('--arrasto');
    if (!dlg.open) dlg.showModal();
    const corpoFolha = $('.folha__corpo', dlg);
    if (corpoFolha) corpoFolha.scrollTop = 0;
    $('h2', dlg).focus({ preventScroll: true });
    const hash = `#${rota || nome}`;
    if (location.hash !== hash) history.pushState(null, '', hash);
    marcarDoca(nome);
    if (nome === 'mesa') Som.toque('papel');
  }

  function fechar(dlg) {
    if (!dlg || !dlg.open) return;
    if (mqReduz.matches) { dlg.close(); return; }
    dlg.classList.add('fechando');
    setTimeout(() => { dlg.classList.remove('fechando'); if (dlg.open) dlg.close(); }, 190);
  }
  function fecharTudo() {
    const a = folhaAberta();
    if (a) a.close();
    if (confirmar.open) confirmar.close();
  }

  Object.values(folhas).forEach((dlg) => {
    // A limpeza fica no close, que cobre botão, Esc, toque fora, arrasto e voltar.
    dlg.addEventListener('close', () => {
      dlg.classList.remove('fechando', 'arrastando');
      dlg.style.removeProperty('--arrasto');
      if (dlg.dataset.troca) { delete dlg.dataset.troca; return; }
      if (location.hash.length > 1) history.replaceState(null, '', location.pathname + location.search);
      marcarDoca(null);
      const alvo = gatilho && gatilho.isConnected && !gatilho.closest('dialog') && gatilho.offsetParent !== null ? gatilho : $('#titulo-sala');
      gatilho = null;
      if (!cenaSala.hidden) alvo.focus({ preventScroll: true });
    });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) fechar(dlg); });
    $$('[data-fechar]', dlg).forEach((b) => b.addEventListener('click', () => fechar(dlg)));
    // Arrastar a pega para baixo fecha a folha.
    const pega = $('.folha__pega', dlg);
    let y0 = 0; let dy = 0; let t0 = 0; let ativo = false;
    pega.addEventListener('pointerdown', (e) => { ativo = true; y0 = e.clientY; dy = 0; t0 = performance.now(); pega.setPointerCapture(e.pointerId); dlg.classList.add('arrastando'); });
    pega.addEventListener('pointermove', (e) => { if (!ativo) return; dy = Math.max(0, e.clientY - y0); dlg.style.setProperty('--arrasto', `${dy}px`); });
    const soltar = () => {
      if (!ativo) return;
      ativo = false;
      dlg.classList.remove('arrastando');
      const rapido = dy > 30 && dy / Math.max(performance.now() - t0, 1) > 0.5;
      if (dy > 110 || rapido) dlg.close(); else dlg.style.removeProperty('--arrasto');
    };
    pega.addEventListener('pointerup', soltar);
    pega.addEventListener('pointercancel', soltar);
  });

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-abrir]');
    if (!b) return;
    const rota = ROTAS[b.dataset.abrir];
    if (rota) { vibrar(); rota(); }
  });

  function aplicarHash() {
    if (cenaSala.hidden) return;
    const rota = ROTAS[location.hash.slice(1)];
    if (rota) rota(); else fecharTudo();
  }
  window.addEventListener('popstate', aplicarHash);

  /* ---------- Mesa ---------- */
  const RENDER = {};
  const ASSINATURA = { chegada: 'a casa', sentado: 'a casa', retorno: 'quem tu recebeu' };

  RENDER.mesa = function () {
    const c = $('#corpo-mesa');
    const b = L.bilheteDaMesa(estado, new Date(), { nestaVisita: guardouNestaVisita });
    const papel = el('div', { class: 'papel' }, b.linhas.map((t) => el('p', null, t)),
      ASSINATURA[b.fase] ? el('p', { class: 'papel__assinatura' }, `— ${ASSINATURA[b.fase]}`) : null);
    const acoes = el('div', { class: 'acoes' });
    if (b.acao === 'sentar') acoes.append(el('button', { class: 'botao botao--principal', type: 'button', onclick: aoSentar }, D.TEXTOS.sentar));
    if (b.acao === 'mural') acoes.append(el('button', { class: 'botao botao--principal', type: 'button', onclick: () => abrir('mural', { filtro: 'todos' }) }, 'Ver o mural'));

    const receita = L.receitaPorId(estado.receitaServida);
    const posta = el('section', { class: 'mesa-posta' },
      el('h3', null, 'Na mesa agora'),
      el('p', null, estado.lugarGuardado ? 'Dois lugares postos: o teu e o de quem chegou.' : estado.sentou ? 'Um lugar posto: o teu.' : 'Uma caneca quente te esperando.'),
      el('p', null, receita ? `Servido: ${receita.nome}.` : 'Nada servido ainda. O livro de receitas fica na cozinha.'),
      el('div', { class: 'acoes acoes--lado' },
        receita
          ? [el('button', { class: 'botao botao--contorno', type: 'button', onclick: () => abrir('cozinha', { receita: receita.id }) }, 'Ver a receita'),
            el('button', { class: 'botao botao--contorno', type: 'button', onclick: () => { estado = L.servirReceita(estado, null); salvar(); atualizarCena(); RENDER.mesa(); $('#t-mesa').focus(); } }, 'Recolher')]
          : el('button', { class: 'botao botao--contorno', type: 'button', onclick: () => abrir('cozinha') }, 'Ir à cozinha')));
    c.replaceChildren(papel, acoes, posta);
  };

  function aoSentar() {
    vibrar();
    estado = L.sentar(estado);
    salvar();
    const dlg = folhas.mesa;
    dlg.addEventListener('close', () => {
      atualizarCena();
      Som.toque('servir');
      setTimeout(() => avisar('Tu sentou. Chegou um recado novo no mural.'), 350);
    }, { once: true });
    fechar(dlg);
  }

  /* ---------- Mural ---------- */
  let filtroMural = 'todos';
  const FILTROS = [['todos', 'Todos'], ['pedidos', 'Pedidos de ajuda'], ['favoritos', 'Favoritos']];

  RENDER.mural = function ({ filtro, recado }) {
    if (filtro) filtroMural = filtro;
    const c = $('#corpo-mural');
    const voltar = $('#mural-voltar');
    const r = recado ? L.recadoPorId(recado) : null;
    voltar.hidden = !r;
    if (r) { $('#t-mural').textContent = D.ROTULO_TIPO[r.tipo]; c.replaceChildren(...verRecado(r)); return; }
    $('#t-mural').textContent = 'Mural';
    const lista = L.recadosVisiveis(estado, filtroMural);
    const chips = el('div', { class: 'filtros', role: 'group', 'aria-label': 'Filtrar recados' },
      FILTROS.map(([id, nome]) => el('button', { class: 'chip', type: 'button', 'aria-pressed': String(id === filtroMural), onclick: () => { vibrar(); RENDER.mural({ filtro: id }); $(`.chip[aria-pressed="true"]`).focus(); } }, nome)));
    const cortica = el('div', { class: 'cortica' });
    // O recado novo vai para o topo enquanto não foi atendido.
    const ordenada = [...lista].sort((a, b) => (b.id === D.RECADO_PRINCIPAL) - (a.id === D.RECADO_PRINCIPAL));
    ordenada.forEach((item) => cortica.append(cartaoRecado(item)));
    if (!lista.length) {
      cortica.append(el('p', { class: 'vazio' }, filtroMural === 'favoritos' ? 'Nenhum favorito ainda. Abre um recado e toca na estrela.' : 'Nenhum recado por aqui.'));
    }
    c.replaceChildren(chips, cortica, el('p', { class: 'nota rotulo-secao' }, 'Recados e nomes fictícios, escritos para esta sala.'));
  };

  function cartaoRecado(r) {
    const principal = r.id === D.RECADO_PRINCIPAL;
    const marcas = el('span', { class: 'recado__marcas' });
    if (principal && !estado.recadoLido) marcas.append(el('span', { class: 'marca-mini marca-mini--novo' }, 'novo'));
    if (principal && estado.lugarGuardado) marcas.append(el('span', { class: 'marca-mini' }, 'lugar guardado'));
    if (estado.favoritos.includes(r.id)) marcas.append(el('span', { class: 'marca-mini' }, icone('i-estrela'), 'favorito'));
    if (estado.ajudas.includes(r.id)) marcas.append(el('span', { class: 'marca-mini' }, 'conta comigo'));
    return el('button', { class: `recado recado--${r.papel}${principal ? ' recado--principal' : ''}`, type: 'button', 'data-recado': r.id, onclick: () => abrirRecado(r.id) },
      el('span', { class: 'recado__titulo' }, r.titulo),
      el('span', { class: 'recado__texto' }, r.texto),
      marcas.childNodes.length ? marcas : null);
  }

  function abrirRecado(id) {
    vibrar();
    if (id === D.RECADO_PRINCIPAL && !estado.recadoLido) { estado = L.lerRecado(estado); salvar(); atualizarCena(); }
    RENDER.mural({ recado: id });
    $('#corpo-mural').scrollTop = 0;
    $('#t-mural').focus({ preventScroll: true });
    Som.toque('papel');
  }
  function voltarAoMural(id) {
    RENDER.mural({});
    const alvo = id && $(`[data-recado="${id}"]`);
    (alvo || $('#t-mural')).focus();
  }
  $('#mural-voltar').addEventListener('click', () => voltarAoMural());

  function verRecado(r) {
    const principal = r.id === D.RECADO_PRINCIPAL;
    const papel = el('div', { class: `papel papel--${r.papel}` }, el('p', null, r.texto), el('p', { class: 'papel__assinatura' }, `— ${r.assinatura}`));
    const acoes = el('div', { class: 'acoes' });
    const nos = [papel];
    if (principal) {
      if (estado.lugarGuardado) nos.push(el('p', { class: 'confirmado' }, 'Tu guardou um lugar. Tem mais uma caneca na mesa.'));
      else acoes.append(el('button', { class: 'botao botao--principal', type: 'button', onclick: aoGuardarLugar }, D.TEXTOS.guardar));
    } else {
      const fav = estado.favoritos.includes(r.id);
      const linha = el('div', { class: r.tipo === 'pedido' ? 'acoes acoes--lado' : 'acoes' });
      linha.append(el('button', { class: 'botao botao--contorno', type: 'button', 'aria-pressed': String(fav), onclick: () => { vibrar(); estado = L.alternarFavorito(estado, r.id); salvar(); reabrir(r.id, 0); } }, icone('i-estrela'), fav ? 'Favorito' : 'Favoritar'));
      if (r.tipo === 'pedido') {
        const aj = estado.ajudas.includes(r.id);
        linha.append(el('button', { class: 'botao botao--contorno', type: 'button', 'aria-pressed': String(aj), onclick: () => { vibrar(); estado = L.alternarAjuda(estado, r.id); salvar(); reabrir(r.id, 1); } }, aj ? 'Conta comigo ✓' : 'Conta comigo'));
      }
      nos.push(linha);
      if (estado.ajudas.includes(r.id)) nos.push(el('p', { class: 'confirmado' }, 'Tu deixou um “conta comigo” neste recado. Fica guardado só no teu aparelho.'));
      if (r.ir === 'cozinha') acoes.append(el('button', { class: 'botao botao--principal', type: 'button', onclick: () => abrir('cozinha') }, 'Ir à cozinha'));
    }
    acoes.append(el('button', { class: 'botao botao--contorno', type: 'button', onclick: () => voltarAoMural(r.id) }, D.TEXTOS.voltarMural));
    nos.push(acoes);
    return nos;
  }
  function reabrir(id, indice) {
    RENDER.mural({ recado: id });
    const b = $$('#corpo-mural .acoes--lado .botao, #corpo-mural .acoes .botao')[indice];
    if (b) b.focus();
  }

  function aoGuardarLugar() {
    vibrar();
    estado = L.guardarLugar(estado, new Date());
    guardouNestaVisita = true;
    salvar();
    const dlg = folhas.mural;
    dlg.addEventListener('close', () => {
      atualizarCena();
      Som.toque('servir');
      contarVirada();
    }, { once: true });
    fechar(dlg);
  }

  /* ---------- Cozinha ---------- */
  RENDER.cozinha = function ({ receita }) {
    const c = $('#corpo-cozinha');
    const r = receita ? L.receitaPorId(receita) : null;
    $('#cozinha-voltar').hidden = !r;
    if (r) { $('#t-cozinha').textContent = r.nome; c.replaceChildren(verReceita(r)); return; }
    $('#t-cozinha').textContent = 'Cozinha';
    const livro = el('div', { class: 'livro' },
      el('p', { class: 'livro__pergunta' }, 'Como tu tá hoje?'),
      el('p', { class: 'livro__dica' }, 'O livro de receitas abre na página certa.'),
      el('div', { class: 'humores' }, D.HUMORES.map((h) => el('button', { class: 'humor', type: 'button', 'data-humor': h.id, onclick: () => abrirReceita(h.receita) }, el('span', null, h.rotulo), icone('i-seta')))));
    const nos = [livro];
    if (estado.receitasSalvas.length) {
      nos.push(el('p', { class: 'rotulo-secao' }, 'Receitas salvas'));
      nos.push(el('div', { class: 'salvas' }, estado.receitasSalvas.map((id) => {
        const s = L.receitaPorId(id);
        return el('button', { type: 'button', onclick: () => abrirReceita(id) }, icone('i-marcador'), s.nome);
      })));
    }
    c.replaceChildren(...nos);
  };
  function abrirReceita(id) {
    vibrar();
    RENDER.cozinha({ receita: id });
    $('#corpo-cozinha').scrollTop = 0;
    $('#t-cozinha').focus({ preventScroll: true });
    Som.toque('papel');
  }
  $('#cozinha-voltar').addEventListener('click', () => { RENDER.cozinha({}); $('#t-cozinha').focus(); });

  function verReceita(r) {
    const salva = estado.receitasSalvas.includes(r.id);
    const servida = estado.receitaServida === r.id;
    return el('article', { class: 'receita' },
      el('p', { class: 'receita__frase' }, r.frase),
      el('p', { class: 'receita__meta' }, el('span', null, r.tempo), el('span', null, `Rende ${r.rende}`)),
      el('h3', null, 'Ingredientes'),
      el('ul', null, r.ingredientes.map((i) => el('li', null, i))),
      el('h3', null, 'Preparo'),
      el('ol', null, r.preparo.map((p) => el('li', null, p))),
      el('div', { class: 'acoes acoes--lado' },
        el('button', { class: 'botao botao--contorno', type: 'button', 'aria-pressed': String(salva), onclick: () => { vibrar(); estado = L.alternarReceitaSalva(estado, r.id); salvar(); RENDER.cozinha({ receita: r.id }); $('#corpo-cozinha .acoes .botao').focus(); } }, icone('i-marcador'), salva ? 'Salva' : 'Salvar'),
        servida
          ? el('button', { class: 'botao botao--contorno', type: 'button', onclick: () => { estado = L.servirReceita(estado, null); salvar(); atualizarCena(); RENDER.cozinha({ receita: r.id }); $$('#corpo-cozinha .acoes .botao')[1].focus(); } }, 'Recolher da mesa')
          : el('button', { class: 'botao botao--principal', type: 'button', onclick: () => aoServir(r) }, 'Servir à mesa')));
  }
  function aoServir(r) {
    vibrar();
    estado = L.servirReceita(estado, r.id);
    salvar();
    const dlg = folhas.cozinha;
    dlg.addEventListener('close', () => {
      atualizarCena();
      Som.toque('servir');
      setTimeout(() => avisar(`${r.nome}: tá servido na mesa.`), 350);
    }, { once: true });
    fechar(dlg);
  }

  /* ---------- Sobre, som e preferências ---------- */
  $('#contato').href = L.linkContato();
  if (!armazem.persistente) $('#nota-armazenamento').textContent = 'Este navegador não deixou salvar. Tua visita vale até fechar a página.';

  function atualizarSom() {
    const ligado = estado.prefs.som && Som.ativo;
    const b = $('#botao-som');
    b.setAttribute('aria-pressed', String(ligado));
    b.setAttribute('aria-label', ligado ? 'Som ambiente ligado. Desligar' : 'Som ambiente desligado. Ligar');
    $('use', b).setAttribute('href', ligado ? '#i-som' : '#i-mudo');
    $('#chave-som').setAttribute('aria-checked', String(ligado));
  }
  function alternarSom() {
    const ligar = !(estado.prefs.som && Som.ativo);
    if (ligar) { if (!Som.ligar()) { avisar('Este navegador não tem som disponível.'); return; } } else Som.desligar();
    estado = L.definirPreferencia(estado, 'som', ligar);
    salvar();
    atualizarSom();
  }
  if (!Som.disponivel) { $('#botao-som').hidden = true; $('#chave-som').disabled = true; }
  $('#botao-som').addEventListener('click', alternarSom);
  $('#chave-som').addEventListener('click', alternarSom);
  // Quem deixou o som ligado na visita anterior volta a ouvir no primeiro gesto (regra do navegador).
  if (estado.prefs.som) {
    const retomar = (e) => {
      document.removeEventListener('pointerdown', retomar, true);
      if (e.target.closest && e.target.closest('#botao-som, #chave-som')) return;
      if (estado.prefs.som && Som.ligar()) atualizarSom();
    };
    document.addEventListener('pointerdown', retomar, true);
  }

  $('#chave-parada').addEventListener('click', () => {
    estado = L.definirPreferencia(estado, 'cenaParada', !estado.prefs.cenaParada);
    salvar();
    atualizarCena();
    tocarSala();
  });
  $('#rever-entrada').addEventListener('click', reverEntrada);
  $('#recomecar').addEventListener('click', () => confirmar.showModal());
  $('#confirmar-nao').addEventListener('click', () => confirmar.close());
  confirmar.addEventListener('click', (e) => { if (e.target === confirmar) confirmar.close(); });
  $('#confirmar-sim').addEventListener('click', () => {
    armazem.limpar();
    Som.desligar();
    estado = L.registrarVisita(L.estadoInicial(), new Date());
    guardouNestaVisita = false;
    filtroMural = 'todos';
    salvar();
    confirmar.close();
    atualizarCena(true);
    reverEntrada();
  });

  /* ---------- Partida ---------- */
  posicionarFixos();
  medir();
  window.addEventListener('resize', medir);
  window.addEventListener('orientationchange', () => setTimeout(medir, 250));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', medir);

  if (estado.entrou) {
    entrando = true;
    revelada = true;
    corpo.classList.add('tocando');
    mostrarCena('sala');
    atualizarCena(true);
    if (location.hash.length > 1) aplicarHash();
  } else {
    mostrarCena('entrada');
    atualizarCena(true);
    const aquecer = () => (window.requestIdleCallback ? window.requestIdleCallback(aquecerEntrada, { timeout: 2500 }) : setTimeout(aquecerEntrada, 600));
    if (document.readyState === 'complete') aquecer(); else window.addEventListener('load', aquecer, { once: true });
  }

  // Ganchos de teste, só em servidor local.
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    window.__lufa = { estado: () => estado, medir, palco: () => palcoSala.getBoundingClientRect() };
  }
})();
