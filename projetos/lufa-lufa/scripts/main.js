// Interações da sala comunal. As regras ficam em logica.js e o conteúdo em dados.js.
(function () {
  'use strict';
  const L = window.LufaLufa;
  const D = window.LufaLufaDados;
  const Som = window.LufaLufaSom;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const raiz = document.documentElement;
  const agora = () => new Date();

  /* ---------- Estado ---------- */
  let guardado = null;
  try { guardado = window.localStorage; } catch (_) { guardado = null; }
  const armazem = L.criarArmazem(guardado);
  let estado = L.registrarVisita(armazem.ler(), agora());
  let guardouNestaVisita = false;
  const salvar = () => armazem.gravar(estado);
  salvar();

  const mqReduz = window.matchMedia('(prefers-reduced-motion: reduce)');
  const economia = Boolean(navigator.connection && navigator.connection.saveData);
  const cenaParada = () => mqReduz.matches || economia || estado.prefs.cenaParada;
  const vibrar = () => { try { if (navigator.vibrate) navigator.vibrate(8); } catch (_) { /* sem vibração */ } };
  const doisQuadros = (f) => requestAnimationFrame(() => requestAnimationFrame(f));

  /* ---------- Elementos ---------- */
  const corpo = document.body;
  const cenaEntrada = $('#entrada');
  const cenaSala = $('#sala');
  const cenaCozinha = $('#cozinha');
  const palcoEntrada = $('[data-palco="entrada"]');
  const palcoSala = $('[data-palco="sala"]');
  const palcoCozinha = $('[data-palco="cozinha"]');
  const videoEntrada = $('#video-entrada');
  const videoSala = $('#video-sala');
  const videoCozinha = $('#video-cozinha');
  const videoMesa = $('#video-mesa');
  const quadroMesa = $('#quadro-mesa');
  const clarao = $('#clarao');
  const botaoTexugo = $('#botao-texugo');
  const botaoPular = $('#pular');
  const pularMesa = $('#pular-mesa');
  const aviso = $('#aviso');
  const avisoTexto = $('#aviso-texto');
  const avisoAcao = $('#aviso-acao');
  const legenda = $('#legenda');
  const folhas = { mesa: $('#folha-mesa'), mural: $('#folha-mural'), livro: $('#folha-livro'), explorar: $('#folha-explorar'), diario: $('#folha-diario'), sobre: $('#folha-sobre') };
  const confirmar = $('#confirmar');
  const bilheteTexugo = $('#bilhete-texugo');
  const soltos = [confirmar, bilheteTexugo]; // diálogos sem rota própria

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
    const vw = raiz.clientWidth;
    const vh = window.innerHeight;
    if (!vw || !vh) return;
    aplicarPalco(palcoEntrada, L.calcularPalco({ vw, vh, proporcao: D.CENAS.entrada.proporcao, essencial: D.CENAS.entrada.essencial }));
    const sala = L.calcularPalco({ vw, vh, proporcao: D.CENAS.sala.proporcao, essencial: D.CENAS.sala.essencial, margens: { topo: 0, base: 64 } });
    aplicarPalco(palcoSala, sala);
    larguraSala = sala.largura;
    cenaSala.style.setProperty('--palco-x', `${Math.max(0, sala.esquerda).toFixed(1)}px`);
    cenaSala.style.setProperty('--palco-l', `${Math.min(vw, sala.largura).toFixed(1)}px`);
    const cozinha = L.calcularPalco({ vw, vh, proporcao: D.CENAS.cozinha.proporcao, essencial: D.CENAS.cozinha.essencial });
    aplicarPalco(palcoCozinha, cozinha);
    cenaCozinha.style.setProperty('--palco-x', `${Math.max(0, cozinha.esquerda).toFixed(1)}px`);
    cenaCozinha.style.setProperty('--palco-l', `${Math.min(vw, cozinha.largura).toFixed(1)}px`);
  }

  function posicionarFixos() {
    const e = D.CENAS.entrada;
    const aro = $('.aro');
    aro.style.left = pct(e.aro.x); aro.style.top = pct(e.aro.y); aro.style.width = pct(e.aro.diametro);
    botaoTexugo.style.left = pct(e.texugo.x); botaoTexugo.style.top = pct(e.texugo.y); botaoTexugo.style.width = pct(e.texugo.largura);
    [[palcoSala, D.CENAS.sala.pontos], [palcoCozinha, D.CENAS.cozinha.pontos]].forEach(([palco, pontos]) => {
      Object.entries(pontos).forEach(([nome, p]) => {
        const b = $(`.ponto--${nome}, .segredo--${nome}`, palco);
        b.style.left = pct(p.x); b.style.top = pct(p.y);
      });
    });
    const s = D.CENAS.sala;
    const lugar = $('#segundo-lugar');
    lugar.style.left = pct(s.segundoLugar.x); lugar.style.top = pct(s.segundoLugar.y); lugar.style.width = pct(s.segundoLugar.largura);
    const vapor = $('#vapor');
    vapor.style.left = pct(s.vapor.x); vapor.style.top = pct(s.vapor.y);
    const servido = $('#servido');
    servido.style.left = pct(s.servido.x); servido.style.top = pct(s.servido.y); servido.style.width = pct(s.servido.largura);
    const brilho = $('#brilho-lareira');
    brilho.style.setProperty('--bx', pct(s.pontos.lareira.x)); brilho.style.setProperty('--by', pct(s.pontos.lareira.y));
  }

  /* ---------- Câmera: aproximação curta até o ponto real da cena ---------- */
  let camTempo = null;
  let emTransito = false;

  let lentaTempo = null;
  function camera(palco, alvo, modo) {
    clearTimeout(lentaTempo);
    palco.classList.toggle('camera-seca', modo === 'seca');
    palco.classList.toggle('camera-lenta', modo === 'lenta');
    palco.style.setProperty('--cam-x', pct(alvo.x));
    palco.style.setProperty('--cam-y', pct(alvo.y));
    palco.style.setProperty('--cam-s', String(alvo.escala));
    palco.classList.add('camera');
    if (modo === 'seca') { void palco.offsetWidth; palco.classList.remove('camera-seca'); }
  }
  function soltarCamera(modo) {
    clearTimeout(camTempo);
    clearTimeout(lentaTempo);
    emTransito = false;
    // No recuo lento os rótulos só voltam quando a câmera pousa.
    if (modo === 'lenta') lentaTempo = setTimeout(() => [palcoSala, palcoCozinha].forEach((p) => p.classList.remove('camera-lenta')), 1000);
    [palcoSala, palcoCozinha].forEach((palco) => {
      palco.classList.toggle('camera-seca', modo === 'seca');
      palco.classList.toggle('camera-lenta', modo === 'lenta');
      palco.classList.remove('camera');
      if (modo === 'seca') { void palco.offsetWidth; palco.classList.remove('camera-seca'); }
    });
  }
  // Aproxima e só então segue. Com movimento reduzido, segue direto.
  function aproximar(palco, alvo, depois) {
    if (emTransito) return;
    if (mqReduz.matches || !alvo) { depois(); return; }
    emTransito = true;
    camera(palco, alvo);
    camTempo = setTimeout(() => { emTransito = false; depois(); }, 290);
  }

  /* ---------- Dia e noite ---------- */
  let periodo = L.cenarioDaLuz(estado.prefs.luz, agora()); // o cenário exibido, não a preferência
  let seriePeriodo = 0;
  let viradaTempo = null;
  const fundo = (p) => $(`.fundo--${p}`, palcoSala);

  function aquecerFundo(p) {
    const f = fundo(p);
    f.classList.add('carregado');
    const img = $('img', f);
    img.loading = 'eager';
    return img;
  }
  function esperarImagem(img, limite) {
    const pronta = img.decode ? img.decode().catch(() => {}) : Promise.resolve();
    return Promise.race([pronta, new Promise((r) => setTimeout(r, limite))]);
  }

  function aplicarPeriodo(alvo) {
    periodo = alvo;
    raiz.classList.toggle('noite', alvo === 'noite');
    atualizarLuz();
  }

  // Dissolve uma sala na outra. O pôster de destino fica pronto antes da troca; o vídeo vem depois, por cima.
  function trocarPeriodo(alvo, imediato) {
    const serie = ++seriePeriodo;
    const img = aquecerFundo(alvo);
    const trocar = () => {
      if (serie !== seriePeriodo) return;
      aplicarPeriodo(alvo);
      videoSala.classList.remove('pronto');
      const semEspera = imediato || mqReduz.matches;
      setTimeout(() => {
        if (serie !== seriePeriodo) return;
        videoSala.pause();
        videoSala.removeAttribute('src');
        try { videoSala.load(); } catch (_) { /* sem mídia */ }
        tocarSala();
      }, semEspera ? 0 : 650);
    };
    if (imediato) trocar(); else esperarImagem(img, 2500).then(trocar);
  }

  // Com cozinha, diálogo ou a cena da caneca em andamento, a troca espera a volta à sala.
  const ocupado = () => entrou && (ambiente !== 'sala' || Boolean(cenaMesa) || Boolean(dialogoAberto()) || emTransito);

  function conferirPeriodo(forcar) {
    const alvo = L.cenarioDaLuz(estado.prefs.luz, agora());
    agendarVirada();
    if (alvo === periodo) return;
    if (!forcar && ocupado()) return; // fica pendente: quem liberar a sala chama de novo
    trocarPeriodo(alvo, !entrou);
  }

  function agendarVirada() {
    clearTimeout(viradaTempo);
    if (estado.prefs.luz !== 'auto') return;
    const ms = Math.min(L.msAteVirada(agora()) + 400, 2147000000);
    viradaTempo = setTimeout(() => conferirPeriodo(), ms);
  }

  function atualizarLuz() {
    const noite = periodo === 'noite';
    const janela = $('#janela');
    janela.setAttribute('aria-label', noite ? 'Janela da sala: é noite. Tocar para amanhecer' : 'Janela da sala: é dia. Tocar para anoitecer');
    $('use', janela).setAttribute('href', noite ? '#i-sol' : '#i-lua');
    $$('input[name="luz"]').forEach((r) => { r.checked = r.value === estado.prefs.luz; });
    $('#luz-agora').textContent = estado.prefs.luz === 'auto'
      ? `Agora é ${noite ? 'noite' : 'dia'} na sala, pelo horário do aparelho.`
      : `Agora é ${noite ? 'noite' : 'dia'} na sala, por escolha tua.`;
  }

  function escolherLuz(preferencia) {
    estado = L.definirLuz(estado, preferencia);
    salvar();
    atualizarLuz();
    conferirPeriodo(true); // escolha da pessoa: vale na hora, mesmo com o menu aberto
  }

  function aoTocarJanela() {
    estado = L.alternarLuz(estado, agora());
    salvar();
    const r = L.descobrir(estado, 'janela');
    if (r.nova) { estado = r.estado; salvar(); voarAchado($('#janela'), 'janela'); atualizarDiario(); }
    const alvo = estado.prefs.luz;
    trocarPeriodo(alvo);
    agendarVirada();
    const p = L.progressoDescobertas(estado);
    avisar(`${alvo === 'noite' ? D.TEXTOS.anoiteceu : D.TEXTOS.amanheceu}${r.nova ? ` Descoberta ${p.achadas} de ${p.total}.` : ''}`, {
      acao: D.TEXTOS.voltarAuto,
      aoAgir: () => { escolherLuz('auto'); avisar('Iluminação no automático: segue o horário do teu aparelho.'); $('#janela').focus({ preventScroll: true }); },
    });
  }

  $$('input[name="luz"]').forEach((r) => r.addEventListener('change', () => { if (r.checked) { vibrar(); escolherLuz(r.value); } }));

  /* ---------- Vídeos de ambiente: só a cena visível toca ---------- */
  let salaVisivel = true;
  function fonteSala() {
    if (!videoSala.getAttribute('src')) {
      const q = L.escolherVideo(larguraSala || 400, window.devicePixelRatio);
      videoSala.src = periodo === 'noite' ? 'assets/media/sala-comunal-noite-720.mp4' : `assets/media/sala-comunal-${q}.mp4`;
      videoSala.preload = 'auto';
    }
  }
  function tocarSala() {
    if (cenaParada()) { videoSala.pause(); videoSala.classList.remove('pronto'); return; }
    fonteSala();
    if (!entrou || ambiente !== 'sala' || cenaMesa || document.hidden || !salaVisivel) return;
    const p = videoSala.play();
    if (p && p.catch) p.catch(() => { /* fica o pôster */ });
  }
  function tocarCozinha() {
    if (cenaParada()) { videoCozinha.pause(); videoCozinha.classList.remove('pronto'); return; }
    if (!videoCozinha.getAttribute('src')) { videoCozinha.src = 'assets/media/cozinha-720.mp4'; videoCozinha.preload = 'auto'; }
    if (ambiente !== 'cozinha' || document.hidden) return;
    const p = videoCozinha.play();
    if (p && p.catch) p.catch(() => { /* fica o pôster */ });
  }
  const tocarAmbiente = () => { if (ambiente === 'cozinha') tocarCozinha(); else tocarSala(); };
  videoSala.addEventListener('playing', () => { if (!cenaParada()) videoSala.classList.add('pronto'); });
  videoSala.addEventListener('error', () => videoSala.classList.remove('pronto'));
  videoCozinha.addEventListener('playing', () => { if (!cenaParada()) videoCozinha.classList.add('pronto'); });
  videoCozinha.addEventListener('error', () => videoCozinha.classList.remove('pronto'));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { videoSala.pause(); videoCozinha.pause(); Som.pausar(true); return; }
    Som.pausar(false);
    tocarAmbiente();
    conferirPeriodo();
  });
  window.addEventListener('focus', () => conferirPeriodo());
  window.addEventListener('pageshow', () => conferirPeriodo());
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entradas) => {
      salaVisivel = entradas[0].isIntersecting;
      if (salaVisivel) tocarSala(); else videoSala.pause();
    }, { threshold: 0.05 }).observe(palcoSala);
  }
  const aoMudarMovimento = () => { tocarAmbiente(); if (mqReduz.matches) soltarCamera('seca'); };
  if (mqReduz.addEventListener) mqReduz.addEventListener('change', aoMudarMovimento); else if (mqReduz.addListener) mqReduz.addListener(aoMudarMovimento);

  /* ---------- Cenas: entrada, sala e cozinha ---------- */
  let entrou = false;      // já passou pelo barril nesta página
  let ambiente = 'sala';   // sala ou cozinha
  let serieAmbiente = 0;
  let ambienteAnimando = false;
  let aoChegarNaSala = null;

  function mostrarEntrada() {
    entrou = false;
    ambiente = 'sala';
    serieAmbiente += 1;
    ambienteAnimando = false;
    cenaEntrada.hidden = false;
    cenaSala.hidden = true;
    cenaCozinha.hidden = true;
    cenaCozinha.classList.remove('chegando', 'saindo');
    corpo.classList.remove('na-sala', 'na-cozinha');
    corpo.classList.add('na-entrada');
    raiz.classList.remove('ja-entrou');
    medir();
    videoSala.pause();
    videoCozinha.pause();
  }
  function mostrarSala() {
    entrou = true;
    cenaEntrada.hidden = true;
    cenaSala.hidden = false;
    corpo.classList.remove('na-entrada');
    corpo.classList.add('na-sala');
    raiz.classList.remove('ja-entrou');
    medir();
    tocarSala();
  }

  // Entra na cozinha pelo arco e sai por ele. Vale a última chamada: voltar no meio do caminho não deixa nada preso.
  function definirAmbiente(alvo, imediato) {
    if (alvo === ambiente) return;
    const serie = ++serieAmbiente;
    const anterior = ambiente;
    ambiente = alvo;
    const animar = !imediato && !mqReduz.matches;
    const naCozinha = alvo === 'cozinha';
    corpo.classList.toggle('na-cozinha', naCozinha);
    corpo.classList.toggle('na-sala', !naCozinha);
    esconderAviso();
    esconderLegenda();
    if (naCozinha) {
      $('img', palcoCozinha).loading = 'eager';
      cenaCozinha.hidden = false;
      cenaCozinha.classList.remove('saindo');
      medir();
      tocarCozinha();
      const chegar = () => {
        if (serie !== serieAmbiente) return;
        ambienteAnimando = false;
        cenaSala.hidden = true;
        videoSala.pause();
        soltarCamera('seca');
        cenaCozinha.classList.remove('chegando');
      };
      ambienteAnimando = animar;
      if (animar) {
        cenaCozinha.classList.add('chegando');
        camera(palcoSala, D.CENAS.sala.camera.cozinha, 'lenta');
        doisQuadros(() => { if (serie === serieAmbiente) cenaCozinha.classList.remove('chegando'); });
        setTimeout(chegar, 520);
      } else chegar();
      $('#titulo-cozinha').focus({ preventScroll: true });
      return;
    }
    // de volta à sala
    cenaSala.hidden = false;
    medir();
    const chegar = () => {
      if (serie !== serieAmbiente) return;
      ambienteAnimando = false;
      cenaCozinha.hidden = true;
      cenaCozinha.classList.remove('saindo');
      videoCozinha.pause();
      soltarCamera();
      atualizarCena();
      const f = aoChegarNaSala;
      aoChegarNaSala = null;
      if (f) f();
      conferirPeriodo();
    };
    ambienteAnimando = animar && anterior === 'cozinha';
    if (ambienteAnimando) {
      camera(palcoSala, D.CENAS.sala.camera.cozinha, 'seca');
      cenaCozinha.classList.add('saindo');
      doisQuadros(() => { if (serie === serieAmbiente) soltarCamera('lenta'); });
      setTimeout(chegar, 420);
    } else chegar();
    tocarSala();
    if (!dialogoAberto()) $('.ponto--cozinha').focus({ preventScroll: true });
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
      mostrarSala();
      atualizarCena(true);
      // dois quadros para a sala pintar antes de a luz baixar
      doisQuadros(() => {
        clarao.classList.add('apagando');
        clarao.classList.remove('aceso');
        $('#titulo-sala').focus({ preventScroll: true });
        setTimeout(() => clarao.classList.remove('apagando'), 1300);
        if (rotaAtual()) sincronizar(true);
        else if (!estado.sentou) setTimeout(() => avisar('Tem um bilhete sobre a mesa.'), 1500);
      });
    }, espera);
  }

  function reverEntrada() {
    fecharTudo();
    if (location.hash.length > 1) history.replaceState(null, '', location.pathname + location.search);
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
    esconderAviso();
    soltarCamera('seca');
    mostrarEntrada();
    if (!cenaParada()) { fonteEntrada(); videoEntrada.preload = 'auto'; }
    botaoTexugo.focus({ preventScroll: true });
  }

  botaoTexugo.addEventListener('click', () => { vibrar(); entrar(true); });
  $('#entrar-direto').addEventListener('click', () => entrar(false));
  botaoPular.addEventListener('click', () => revelar());

  /* ---------- Avisos e legenda ---------- */
  let avisoTempo = null;
  let avisoAoAgir = null;
  function esconderAviso() {
    clearTimeout(avisoTempo);
    aviso.classList.remove('visivel');
    avisoAcao.hidden = true;
    avisoAoAgir = null;
  }
  function avisar(texto, { acao, aoAgir } = {}) {
    if (!legenda.hidden || cenaMesa) return;
    avisoTexto.textContent = texto;
    avisoAcao.hidden = !acao;
    avisoAcao.textContent = acao || '';
    avisoAoAgir = acao ? aoAgir : null;
    aviso.classList.add('visivel');
    clearTimeout(avisoTempo);
    avisoTempo = setTimeout(esconderAviso, acao ? 8000 : 4200);
  }
  avisoAcao.addEventListener('click', () => { const f = avisoAoAgir; esconderAviso(); if (f) f(); });
  // Com o foco no botão do aviso, ele não some sozinho.
  avisoAcao.addEventListener('focus', () => clearTimeout(avisoTempo));
  avisoAcao.addEventListener('blur', () => { if (aviso.classList.contains('visivel')) avisoTempo = setTimeout(esconderAviso, 3000); });

  let legendaTempos = [];
  function esconderLegenda() {
    legendaTempos.forEach(clearTimeout);
    legendaTempos = [];
    legenda.hidden = true;
  }
  // As duas frases chegam uma de cada vez, no alto, sem cobrir a mesa.
  function contarVirada({ comSino, rapido }) {
    esconderAviso();
    const caixa = $('.legenda__texto');
    caixa.replaceChildren();
    legenda.hidden = false;
    const linhas = [D.TEXTOS.viradaUm, D.TEXTOS.viradaDois].map((t) => el('p', null, t));
    const pausa = mqReduz.matches ? 0 : 1;
    const [um, dois] = rapido ? [120, 3600] : [1600, 5200];
    legendaTempos.push(setTimeout(() => { caixa.append(linhas[0]); requestAnimationFrame(() => linhas[0].classList.add('visivel')); }, um * pausa));
    legendaTempos.push(setTimeout(() => { caixa.append(linhas[1]); requestAnimationFrame(() => linhas[1].classList.add('visivel')); if (comSino) Som.toque('sino'); }, dois * pausa));
    $('#legenda-fechar').focus({ preventScroll: true });
  }
  $('#legenda-fechar').addEventListener('click', () => {
    esconderLegenda();
    $('.ponto--mesa').focus({ preventScroll: true });
  });

  /* ---------- Cena conforme o estado ---------- */
  function atualizarCena(semTransicao) {
    if (semTransicao) {
      $$('.luz-quente, .segundo-lugar').forEach((n) => { n.style.transition = 'none'; });
      doisQuadros(() => $$('.luz-quente, .segundo-lugar').forEach((n) => { n.style.transition = ''; }));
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
    atualizarLuz();
    atualizarDiario();
    $('#chave-parada').setAttribute('aria-checked', String(estado.prefs.cenaParada));
  }

  /* ---------- Rotas: a barra de endereço manda, a tela acompanha ---------- */
  // Cada rota diz o ambiente e a folha aberta. "Voltar" do navegador fecha a receita antes de sair da cozinha.
  const ROTAS = {
    '': { ambiente: 'sala' },
    mesa: { ambiente: 'sala', folha: 'mesa' },
    mural: { ambiente: 'sala', folha: 'mural', visao: { filtro: 'todos' } },
    pedidos: { ambiente: 'sala', folha: 'mural', visao: { filtro: 'pedidos' } },
    explorar: { ambiente: 'sala', folha: 'explorar' },
    diario: { ambiente: 'sala', folha: 'diario' },
    sobre: { ambiente: 'sala', folha: 'sobre' },
    cozinha: { ambiente: 'cozinha' },
    livro: { ambiente: 'cozinha', folha: 'livro', pai: 'cozinha' },
  };
  const CAMERA_DA_FOLHA = { mesa: 'mesa', mural: 'mural', livro: 'livro' };
  const enderecoBase = () => location.pathname + location.search;
  const endereco = (rota) => (rota ? `#${rota}` : enderecoBase());
  const rotaAtual = () => { const h = location.hash.slice(1); return ROTAS[h] && h ? h : ''; };
  const nivel = (rota) => (rota ? (ROTAS[rota].pai ? 2 : 1) : 0);
  const profundidade = () => (history.state && Number.isInteger(history.state.lufa) ? history.state.lufa : 0);
  const dialogoAberto = () => $('dialog[open]');

  let gatilho = null;
  let visaoPendente = null;
  let recuando = false;
  let recuoTempo = null;
  let fila = null;

  function navegar(rota, visao) {
    if (!entrou || !ROTAS[rota]) return;
    if (recuando) { fila = () => navegar(rota, visao); return; }
    if (!dialogoAberto()) gatilho = document.activeElement;
    const atual = rotaAtual();
    const destino = ROTAS[rota];
    let prof = profundidade();
    const caminho = destino.pai && atual !== destino.pai ? [destino.pai, rota] : [rota];
    caminho.forEach((passo, i) => {
      if (passo === rotaAtual()) return;
      // Uma folha aberta é passageira: quem sai dela para outro lugar ocupa a mesma posição no histórico.
      if (i === 0 && ROTAS[atual].folha) history.replaceState({ lufa: prof }, '', endereco(passo));
      else { prof += 1; history.pushState({ lufa: prof }, '', endereco(passo)); }
    });
    visaoPendente = visao || null;
    sincronizar();
  }

  // Volta até a rota pedida usando o histórico quando ele é nosso; senão, troca o endereço no lugar.
  function voltarPara(alvo) {
    if (recuando) return; // um recuo por vez: o segundo toque não pode sair do site
    const passos = nivel(rotaAtual()) - nivel(alvo);
    if (passos <= 0) { sincronizar(); return; }
    if (profundidade() >= passos) {
      recuando = true;
      clearTimeout(recuoTempo);
      recuoTempo = setTimeout(() => { if (recuando) { recuando = false; history.replaceState(null, '', endereco(alvo)); sincronizar(); } }, 600);
      history.go(-passos);
    } else {
      history.replaceState(null, '', endereco(alvo));
      sincronizar();
    }
  }
  const recuar = () => voltarPara(ROTAS[rotaAtual()].pai || '');

  window.addEventListener('popstate', () => {
    recuando = false;
    clearTimeout(recuoTempo);
    sincronizar();
    if (fila) { const f = fila; fila = null; f(); }
  });

  function sincronizar(imediato) {
    if (!entrou) return;
    const rota = rotaAtual();
    const destino = ROTAS[rota];
    const visao = { ...(destino.visao || {}), ...(visaoPendente || {}) };
    visaoPendente = null;
    const alvo = destino.folha ? folhas[destino.folha] : null;
    $$('dialog[open]').forEach((d) => { if (d !== alvo) { d.dataset.sinc = '1'; d.close(); } });
    definirAmbiente(destino.ambiente, imediato);
    if (alvo) abrirFolha(destino.folha, visao);
    else if (!cenaMesa && !emTransito && !ambienteAnimando) soltarCamera(); // a passagem pelo arco solta a própria câmera
    marcarDoca(destino.folha || null);
  }

  function marcarDoca(nome) {
    $$('.doca__item').forEach((b) => {
      if (b.dataset.abrir === nome) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
  }

  function abrirFolha(nome, visao) {
    const dlg = folhas[nome];
    esconderLegenda();
    esconderAviso();
    if (RENDER[nome]) RENDER[nome](visao || {});
    dlg.classList.remove('fechando');
    dlg.style.removeProperty('--arrasto');
    const cam = CAMERA_DA_FOLHA[nome];
    if (cam && !mqReduz.matches) camera(ambiente === 'cozinha' ? palcoCozinha : palcoSala, D.CENAS[ambiente].camera[cam]);
    else if (!cenaMesa) soltarCamera();
    if (!dlg.open) dlg.showModal();
    const corpoFolha = $('.folha__corpo', dlg);
    if (corpoFolha) corpoFolha.scrollTop = 0;
    $('h2', dlg).focus({ preventScroll: true });
    if (nome === 'mesa') Som.toque('papel');
  }

  function fechar(dlg) {
    if (!dlg || !dlg.open) return;
    if (!cenaMesa) soltarCamera(); // a câmera volta enquanto a folha desce
    if (mqReduz.matches) { dlg.close(); return; }
    dlg.classList.add('fechando');
    setTimeout(() => { dlg.classList.remove('fechando'); if (dlg.open) dlg.close(); }, 190);
  }
  function fecharTudo() {
    $$('dialog[open]').forEach((d) => { d.dataset.sinc = '1'; d.close(); });
  }

  function restaurarFoco() {
    if (dialogoAberto() || cenaMesa || !entrou) return;
    if (!legenda.hidden) { gatilho = null; $('#legenda-fechar').focus({ preventScroll: true }); return; } // as frases da virada seguram o foco
    const titulo = ambiente === 'cozinha' ? $('#titulo-cozinha') : $('#titulo-sala');
    const cena = ambiente === 'cozinha' ? cenaCozinha : cenaSala;
    const alvo = gatilho && gatilho.isConnected && cena.contains(gatilho) && gatilho.offsetParent !== null ? gatilho : titulo;
    gatilho = null;
    alvo.focus({ preventScroll: true });
  }

  Object.values(folhas).forEach((dlg) => {
    // A limpeza fica no close, que cobre botão, Esc, toque fora, arrasto e voltar.
    dlg.addEventListener('close', () => {
      dlg.classList.remove('fechando', 'arrastando');
      dlg.style.removeProperty('--arrasto');
      const pelaRota = Boolean(dlg.dataset.sinc);
      delete dlg.dataset.sinc;
      requestAnimationFrame(restaurarFoco);
      if (pelaRota) return;
      if (!cenaMesa) soltarCamera();
      marcarDoca(null);
      recuar();
      if (!dialogoAberto()) conferirPeriodo();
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
  soltos.forEach((dlg) => {
    dlg.addEventListener('close', () => { delete dlg.dataset.sinc; requestAnimationFrame(restaurarFoco); });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  });

  // Todo atalho leva ao mesmo lugar. Só o toque no objeto da cena passa pela aproximação da câmera.
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-abrir]');
    if (!b || !ROTAS[b.dataset.abrir] || emTransito || ambienteAnimando) return; // um caminho por vez
    const rota = b.dataset.abrir;
    vibrar();
    const cam = D.CENAS.sala.camera[CAMERA_DA_FOLHA[rota]];
    if (b.classList.contains('ponto') && cam) aproximar(palcoSala, cam, () => navegar(rota));
    else navegar(rota);
  });
  $('#voltar-sala').addEventListener('click', () => { if (ambienteAnimando) return; vibrar(); voltarPara(''); });
  $('#abrir-livro').addEventListener('click', () => {
    if (emTransito || ambienteAnimando) return;
    vibrar();
    aproximar(palcoCozinha, D.CENAS.cozinha.camera.livro, () => navegar('livro'));
  });

  /* ---------- Mesa ---------- */
  const RENDER = {};
  const ASSINATURA = { chegada: 'a casa', sentado: 'a casa', retorno: 'quem tu recebeu' };

  RENDER.mesa = function () {
    const c = $('#corpo-mesa');
    const b = L.bilheteDaMesa(estado, agora(), { nestaVisita: guardouNestaVisita });
    const papel = el('div', { class: 'papel' }, b.linhas.map((t) => el('p', null, t)),
      ASSINATURA[b.fase] ? el('p', { class: 'papel__assinatura' }, `— ${ASSINATURA[b.fase]}`) : null);
    const acoes = el('div', { class: 'acoes' });
    if (b.acao === 'sentar') acoes.append(el('button', { class: 'botao botao--principal', type: 'button', onclick: aoSentar }, D.TEXTOS.sentar));
    if (b.acao === 'mural') acoes.append(el('button', { class: 'botao botao--principal', type: 'button', onclick: () => navegar('mural') }, 'Ver o mural'));

    const receita = L.receitaPorId(estado.receitaServida);
    const posta = el('section', { class: 'mesa-posta' },
      el('h3', null, 'Na mesa agora'),
      el('p', null, estado.lugarGuardado ? 'Dois lugares postos: o teu e o de quem chegou.' : estado.sentou ? 'Um lugar posto: o teu.' : 'Uma caneca quente te esperando.'),
      el('p', null, receita ? `Servido: ${receita.nome}.` : 'Nada servido ainda. O livro de receitas fica na cozinha.'),
      el('div', { class: 'acoes acoes--lado' },
        receita
          ? [el('button', { class: 'botao botao--contorno', type: 'button', onclick: () => navegar('livro', { receita: receita.id }) }, 'Ver a receita'),
            el('button', { class: 'botao botao--contorno', type: 'button', onclick: () => { estado = L.servirReceita(estado, null); salvar(); atualizarCena(); RENDER.mesa(); $('#t-mesa').focus(); } }, 'Recolher')]
          : el('button', { class: 'botao botao--contorno', type: 'button', onclick: () => navegar('cozinha') }, 'Ir à cozinha')));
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
      else {
        acoes.append(el('button', { class: 'botao botao--principal', type: 'button', onclick: aoGuardarLugar }, D.TEXTOS.guardar));
        aquecerMesa(); // com o pedido aberto, a cena da mesa já vai chegando
      }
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
      if (r.ir === 'cozinha') acoes.append(el('button', { class: 'botao botao--principal', type: 'button', onclick: () => navegar('cozinha') }, 'Ir à cozinha'));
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

  /* ---------- Guardar um lugar: a cena aprovada toca uma vez ---------- */
  const CM = D.CENAS.sala.cenaMesa;
  let cenaMesa = null;   // enquanto a cena corre: { fim, sino, vigia, limite, tempos }
  let guardando = false;

  function aquecerMesa() {
    if (cenaParada() || videoMesa.getAttribute('src')) return;
    videoMesa.src = 'assets/media/mesa-guardar-lugar-720.mp4';
    videoMesa.preload = 'auto';
    try { videoMesa.load(); } catch (_) { /* sem mídia */ }
  }

  function aoGuardarLugar() {
    if (guardando || estado.lugarGuardado) return; // toque duplo: registra e apresenta uma vez só
    guardando = true;
    vibrar();
    estado = L.guardarLugar(estado, agora());
    guardouNestaVisita = true;
    salvar();
    const dlg = folhas.mural;
    dlg.addEventListener('close', iniciarCenaMesa, { once: true });
    fechar(dlg);
  }

  function iniciarCenaMesa() {
    if (cenaMesa) return;
    cenaMesa = { fim: false, sino: false, vigia: null, limite: null, tempos: [] };
    const cena = cenaMesa;
    esconderAviso();
    soltarCamera();
    if (cenaParada() || ambiente !== 'sala') { finalizarCenaMesa('parada'); return; }
    corpo.classList.add('cena-mesa'); // some o que duplicaria caneca, prato e bilhete; fica o Pular
    pularMesa.hidden = false;
    pularMesa.focus({ preventScroll: true });
    aquecerMesa();
    const tocar = () => {
      if (cena.fim) return;
      videoSala.pause();
      try { videoMesa.currentTime = 0; } catch (_) { /* ainda sem metadados */ }
      let promessa;
      try { promessa = videoMesa.play(); } catch (_) { finalizarCenaMesa('erro'); return; }
      if (promessa && promessa.catch) promessa.catch(() => finalizarCenaMesa('bloqueado'));
      let ultimo = -1;
      let parado = 0;
      cena.vigia = setInterval(() => {
        const t = videoMesa.currentTime;
        if (t === ultimo) { parado += 100; if (parado >= 2500) finalizarCenaMesa('travou'); } else { parado = 0; ultimo = t; }
        if (!cena.sino && t >= CM.sinoEm) { cena.sino = true; Som.toque('sino'); } // o sino acompanha a caneca
        if (videoMesa.duration && videoMesa.duration - t <= 0.08) finalizarCenaMesa('fim');
      }, 100);
      cena.limite = setTimeout(() => finalizarCenaMesa('limite'), 14000);
    };
    if (periodo === 'noite') {
      // O clipe é diurno: a câmera fecha na mesa (a janela sai do quadro) e o brilho da lareira cobre o corte.
      camera(palcoSala, CM.noite);
      corpo.classList.add('lareira-acesa');
      cena.tempos.push(setTimeout(tocar, 430));
    } else tocar();
  }
  videoMesa.addEventListener('playing', () => {
    if (!cenaMesa || cenaMesa.fim) return;
    quadroMesa.classList.add('pronto');
    corpo.classList.remove('lareira-acesa');
  });
  videoMesa.addEventListener('ended', () => finalizarCenaMesa('fim'));
  videoMesa.addEventListener('error', () => { if (cenaMesa) finalizarCenaMesa('erro'); });
  pularMesa.addEventListener('click', () => finalizarCenaMesa('pulou'));

  // Um só fim para todos os caminhos: clipe inteiro, pulo, falha, travamento ou cena parada.
  function finalizarCenaMesa(motivo) {
    const cena = cenaMesa;
    if (!cena || cena.fim) return;
    cena.fim = true;
    clearInterval(cena.vigia);
    clearTimeout(cena.limite);
    cena.tempos.forEach(clearTimeout);
    pularMesa.hidden = true;
    const completa = motivo === 'fim' && quadroMesa.classList.contains('pronto') && !mqReduz.matches;
    const concluir = () => {
      videoMesa.pause();
      quadroMesa.classList.remove('pronto', 'saindo');
      quadroMesa.style.removeProperty('transform');
      quadroMesa.style.removeProperty('transform-origin');
      corpo.classList.remove('cena-mesa', 'lareira-acesa');
      soltarCamera(completa ? 'lenta' : undefined);
      cenaMesa = null;
      guardando = false;
      tocarSala();
      contarVirada({ comSino: !cena.sino, rapido: completa });
      conferirPeriodo(); // se a hora virou durante a cena, a sala troca agora
    };
    if (!completa) {
      atualizarCena(); // composição estática: a segunda caneca chega com a transição suave
      corpo.classList.remove('lareira-acesa');
      concluir();
      return;
    }
    if (periodo === 'noite') {
      corpo.classList.add('lareira-acesa');
      setTimeout(() => {
        quadroMesa.classList.add('seco');
        quadroMesa.classList.remove('pronto');
        camera(palcoSala, CM.fimNoite, 'seca');
        atualizarCena(true);
        doisQuadros(() => { quadroMesa.classList.remove('seco'); corpo.classList.remove('lareira-acesa'); setTimeout(concluir, 380); });
      }, 400);
      return;
    }
    // De dia: a sala entra por baixo no mesmo enquadramento do último quadro, e a câmera recua devagar.
    camera(palcoSala, CM.fim, 'seca');
    quadroMesa.style.transformOrigin = `${pct(CM.fim.x)} ${pct(CM.fim.y)}`;
    quadroMesa.style.transform = `scale(${(1 / CM.fim.escala).toFixed(5)})`;
    atualizarCena(true);
    doisQuadros(() => { quadroMesa.classList.add('saindo'); setTimeout(concluir, 620); });
  }

  /* ---------- Cozinha: livro de receitas ---------- */
  let paginaLivro = 0;

  RENDER.livro = function ({ receita, pagina, direcao } = {}) {
    const paginas = L.paginasDoLivro(estado);
    if (receita) paginaLivro = L.paginaDaReceita(estado, receita);
    else paginaLivro = Number.isInteger(pagina) ? Math.min(Math.max(pagina, 0), paginas.length - 1) : 0;
    const c = $('#corpo-livro');
    const id = paginas[paginaLivro];
    c.replaceChildren(id === 'indice' ? paginaIndice() : paginaReceita(L.receitaPorId(id)));
    c.scrollTop = 0;
    c.classList.remove('virando-proxima', 'virando-anterior');
    if (direcao && !mqReduz.matches) { void c.offsetWidth; c.classList.add(direcao > 0 ? 'virando-proxima' : 'virando-anterior'); }
    $('#livro-anterior').disabled = paginaLivro === 0;
    $('#livro-proxima').disabled = paginaLivro === paginas.length - 1;
    $('#livro-pagina').textContent = `Página ${paginaLivro + 1} de ${paginas.length}`;
  };

  function virarPagina(direcao, manterFoco) {
    const total = L.paginasDoLivro(estado).length;
    const alvo = paginaLivro + direcao;
    if (alvo < 0 || alvo >= total) return;
    vibrar();
    RENDER.livro({ pagina: alvo, direcao });
    Som.toque('papel');
    if (manterFoco) {
      const b = direcao > 0 ? $('#livro-proxima') : $('#livro-anterior');
      (b.disabled ? (direcao > 0 ? $('#livro-anterior') : $('#livro-proxima')) : b).focus();
    }
  }
  function abrirPagina(id) {
    vibrar();
    const antes = paginaLivro;
    const alvo = L.paginaDaReceita(estado, id);
    RENDER.livro({ pagina: alvo, direcao: alvo >= antes ? 1 : -1 });
    $('#corpo-livro h3').focus({ preventScroll: true });
    Som.toque('papel');
  }
  $('#livro-anterior').addEventListener('click', () => virarPagina(-1, true));
  $('#livro-proxima').addEventListener('click', () => virarPagina(1, true));
  folhas.livro.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); virarPagina(1, false); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); virarPagina(-1, false); }
  });
  // Gesto opcional: deslizar para o lado folheia. Os botões fazem o mesmo.
  (function () {
    const c = $('#corpo-livro');
    let x0 = 0; let y0 = 0; let ativo = false;
    c.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') return; ativo = true; x0 = e.clientX; y0 = e.clientY; });
    c.addEventListener('pointerup', (e) => {
      if (!ativo) return;
      ativo = false;
      const dx = e.clientX - x0; const dy = e.clientY - y0;
      if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 2) virarPagina(dx < 0 ? 1 : -1, false);
    });
    c.addEventListener('pointercancel', () => { ativo = false; });
  })();

  function paginaIndice() {
    const achouMel = estado.descobertas.includes('mel');
    const nos = [
      el('p', { class: 'pagina__sobre' }, 'Índice da casa'),
      el('h3', { class: 'pagina__titulo', tabindex: '-1' }, 'Como tu tá hoje?'),
      el('p', { class: 'livro__dica' }, 'Escolhe um humor e o livro abre na página certa.'),
      el('div', { class: 'humores' }, D.HUMORES.map((h) => el('button', { class: 'humor', type: 'button', 'data-humor': h.id, onclick: () => abrirPagina(h.receita) }, el('span', null, h.rotulo), icone('i-seta')))),
    ];
    if (achouMel) {
      nos.push(el('button', { class: 'humor humor--secreta', type: 'button', 'data-secreta': '', onclick: () => abrirPagina(D.RECEITA_SECRETA.id) }, el('span', null, icone('i-mel'), `Página escondida: ${D.RECEITA_SECRETA.nome}`), icone('i-seta')));
    } else {
      nos.push(el('p', { class: 'livro__segredo' }, 'Falta uma página aqui. Dizem que um ingrediente dourado da cozinha sabe onde ela está.'));
    }
    if (estado.receitasSalvas.length) {
      nos.push(el('p', { class: 'rotulo-secao' }, 'Receitas salvas'));
      nos.push(el('div', { class: 'salvas' }, estado.receitasSalvas.map((id) => {
        const s = L.receitaPorId(id);
        return el('button', { type: 'button', onclick: () => abrirPagina(id) }, icone('i-marcador'), s.nome);
      })));
    }
    return el('div', { class: 'pagina pagina--indice' }, nos);
  }

  function paginaReceita(r) {
    const salva = estado.receitasSalvas.includes(r.id);
    const servida = estado.receitaServida === r.id;
    const secreta = r.id === D.RECEITA_SECRETA.id;
    const reabrir = (indice) => { RENDER.livro({ pagina: paginaLivro }); const b = $$('#corpo-livro .acoes .botao')[indice]; if (b) b.focus(); };
    return el('article', { class: `pagina receita${secreta ? ' receita--secreta' : ''}`, 'data-receita': r.id },
      el('p', { class: 'pagina__sobre' }, secreta ? 'Página escondida' : 'Receita da casa'),
      el('h3', { class: 'pagina__titulo', tabindex: '-1' }, r.nome),
      el('p', { class: 'receita__frase' }, r.frase),
      el('p', { class: 'receita__meta' }, el('span', null, r.tempo), el('span', null, `Rende ${r.rende}`)),
      el('h4', null, 'Ingredientes'),
      el('ul', null, r.ingredientes.map((i) => el('li', null, i))),
      el('h4', null, 'Preparo'),
      el('ol', null, r.preparo.map((p) => el('li', null, p))),
      el('div', { class: 'acoes acoes--lado' },
        el('button', { class: 'botao botao--contorno', type: 'button', 'aria-pressed': String(salva), onclick: () => { vibrar(); estado = L.alternarReceitaSalva(estado, r.id); salvar(); reabrir(0); } }, icone('i-marcador'), salva ? 'Salva' : 'Salvar'),
        servida
          ? el('button', { class: 'botao botao--contorno', type: 'button', onclick: () => { estado = L.servirReceita(estado, null); salvar(); atualizarCena(); reabrir(1); } }, 'Recolher da mesa')
          : el('button', { class: 'botao botao--principal', type: 'button', onclick: () => aoServir(r) }, 'Servir à mesa')));
  }

  // Servir fecha o livro e volta pela porta: o prato aparece na mesa, com os lugares que já estavam postos.
  function aoServir(r) {
    vibrar();
    estado = L.servirReceita(estado, r.id);
    salvar();
    aoChegarNaSala = () => {
      Som.toque('servir');
      setTimeout(() => avisar(`${r.nome}: tá servido na mesa.`), 350);
    };
    voltarPara('');
  }

  /* ---------- Segredos e diário de descobertas ---------- */
  const achado = $('#achado');
  let achadoTempo = null;

  // O objeto encontrado sobe do lugar onde estava. Só na primeira vez.
  function voarAchado(origem, id) {
    const d = L.descobertaPorId(id);
    if (!d || mqReduz.matches) return;
    const r = origem.getBoundingClientRect();
    $('use', achado).setAttribute('href', `#${d.icone}`);
    achado.style.left = `${(r.left + r.width / 2).toFixed(1)}px`;
    achado.style.top = `${(r.top + r.height / 2).toFixed(1)}px`;
    achado.classList.remove('voando');
    void achado.offsetWidth;
    achado.classList.add('voando');
    clearTimeout(achadoTempo);
    achadoTempo = setTimeout(() => achado.classList.remove('voando'), 1500);
  }

  function pulsar(alvo, classe, ms) {
    alvo.classList.remove(classe);
    void alvo.offsetWidth;
    alvo.classList.add(classe);
    setTimeout(() => alvo.classList.remove(classe), ms);
  }

  const REACOES = {
    lareira: () => { pulsar(corpo, 'lareira-viva', 1300); Som.toque('fogo'); },
    caneca: () => { pulsar($('#vapor'), 'subindo', 2300); Som.toque('vapor'); },
    poltrona: () => Som.toque('papel'),
    samambaia: () => Som.toque('vapor'),
    forno: () => { pulsar(corpo, 'forno-vivo', 1300); Som.toque('fogo'); },
    mel: () => Som.toque('servir'),
  };

  function registrarDescoberta(id, botao) {
    const r = L.descobrir(estado, id);
    if (!r.nova) return null;
    estado = r.estado;
    salvar();
    vibrar();
    voarAchado(botao, id);
    atualizarDiario();
    return L.progressoDescobertas(estado);
  }

  function aoSegredo(botao) {
    const id = botao.dataset.segredo;
    if (emTransito || cenaMesa || botao.classList.contains('reagindo')) return; // repetição: uma resposta por vez
    pulsar(botao, 'reagindo', 900);
    if (id === 'janela') { aoTocarJanela(); return; }
    if (id === 'texugo') {
      const p = registrarDescoberta(id, botao);
      $('#bilhete-descoberta').textContent = p ? `Descoberta ${p.achadas} de ${p.total} · Bilhete escondido` : 'Bilhete escondido';
      gatilho = botao;
      setTimeout(() => { if (!dialogoAberto() && entrou && ambiente === 'sala' && !cenaMesa) { bilheteTexugo.showModal(); $('#t-bilhete').focus({ preventScroll: true }); Som.toque('papel'); } }, mqReduz.matches ? 0 : 320);
      return;
    }
    REACOES[id]();
    const p = registrarDescoberta(id, botao);
    if (!p) return; // já conhecida: fica só a resposta visual
    const d = L.descobertaPorId(id);
    if (id === 'mel') {
      avisar(`Descoberta ${p.achadas} de ${p.total}. ${d.mensagem}`, { acao: 'Abrir a página', aoAgir: () => navegar('livro', { receita: D.RECEITA_SECRETA.id }) });
    } else {
      avisar(`Descoberta ${p.achadas} de ${p.total}. ${d.mensagem}`, { acao: 'Ver o diário', aoAgir: () => navegar('diario') });
    }
  }
  $$('[data-segredo]').forEach((b) => b.addEventListener('click', () => aoSegredo(b)));
  $('#bilhete-fechar').addEventListener('click', () => bilheteTexugo.close());

  function atualizarDiario() {
    const p = L.progressoDescobertas(estado);
    $('#diario-resumo').textContent = p.achadas ? `${p.achadas} de ${p.total} descobertas guardadas` : 'A sala guarda alguns segredos';
    $$('[data-segredo]').forEach((b) => b.classList.toggle('achado-ja', estado.descobertas.includes(b.dataset.segredo)));
  }

  RENDER.diario = function () {
    const p = L.progressoDescobertas(estado);
    const c = $('#corpo-diario');
    const lista = el('ul', { class: 'diario' }, D.DESCOBERTAS.map((d) => {
      const achou = estado.descobertas.includes(d.id);
      return el('li', { class: `diario__item${achou ? ' diario__item--achado' : ''}`, 'data-descoberta': d.id },
        el('span', { class: 'diario__objeto', 'aria-hidden': 'true' }, achou ? icone(d.icone) : '?'),
        el('span', { class: 'diario__texto' },
          el('b', null, achou ? d.objeto : (d.onde === 'cozinha' ? 'Algo na cozinha' : 'Algo na sala')),
          el('small', null, achou ? d.mensagem : `Pista: ${d.pista}`)));
    }));
    c.replaceChildren(
      el('p', { class: 'diario__progresso' }, el('b', null, `${p.achadas} de ${p.total}`), ' descobertas guardadas',
        el('span', { class: 'diario__barra', 'aria-hidden': 'true' }, D.DESCOBERTAS.map((d) => el('i', { class: estado.descobertas.includes(d.id) ? 'cheio' : null })))),
      el('p', { class: 'nota' }, p.achadas === p.total ? 'Tu achou tudo o que a sala escondia. Ela continua tua.' : 'Sem pressa e sem placar: são pequenos gestos espalhados pela sala e pela cozinha.'),
      lista);
  };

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
    tocarAmbiente();
  });
  $('#rever-entrada').addEventListener('click', reverEntrada);
  $('#recomecar').addEventListener('click', () => confirmar.showModal());
  $('#confirmar-nao').addEventListener('click', () => confirmar.close());
  $('#confirmar-sim').addEventListener('click', () => {
    armazem.limpar();
    Som.desligar();
    estado = L.registrarVisita(L.estadoInicial(), agora());
    guardouNestaVisita = false;
    guardando = false;
    filtroMural = 'todos';
    paginaLivro = 0;
    salvar();
    reverEntrada();
    atualizarCena(true);
    conferirPeriodo(); // a iluminação volta ao automático
  });

  /* ---------- Partida ---------- */
  posicionarFixos();
  medir();
  const aoRedimensionar = () => {
    medir();
    // Girar a tela ou mudar o tamanho não pode deixar a câmera presa num enquadramento antigo.
    if (!dialogoAberto() && !cenaMesa && !emTransito && !ambienteAnimando) soltarCamera('seca');
  };
  window.addEventListener('resize', aoRedimensionar);
  window.addEventListener('orientationchange', () => setTimeout(aoRedimensionar, 250));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', medir);

  aplicarPeriodo(periodo);  // confirma a classe posta antes da primeira pintura
  aquecerFundo(periodo);
  agendarVirada();

  if (estado.entrou) {
    entrando = true;
    revelada = true;
    corpo.classList.add('tocando');
    mostrarSala();
    atualizarCena(true);
    if (rotaAtual()) sincronizar(true);
  } else {
    mostrarEntrada();
    atualizarCena(true);
    const aquecer = () => (window.requestIdleCallback ? window.requestIdleCallback(aquecerEntrada, { timeout: 2500 }) : setTimeout(aquecerEntrada, 600));
    if (document.readyState === 'complete') aquecer(); else window.addEventListener('load', aquecer, { once: true });
  }

  // Ganchos de teste, só em servidor local.
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    window.__lufa = {
      estado: () => estado, medir, palco: () => palcoSala.getBoundingClientRect(),
      periodo: () => periodo, ambiente: () => ambiente, cenaMesa: () => Boolean(cenaMesa), conferirPeriodo: () => conferirPeriodo(),
    };
  }
})();
