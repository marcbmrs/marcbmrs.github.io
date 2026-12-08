import {
  produtos, categorias, filtrarProdutos, contarPorCategoria, sugerirArmacoes, combinaCom,
  limparFavoritos, alternarFavorito, mensagemDeLista, mensagemGeral,
  especificacoes, tamanhoDaArmacao, fotosDoProduto, precoFinal, formatarPreco, descontoPercentual,
} from './catalogo.mjs';
import { CORES } from './cadastro.mjs';
import {
  ORDENS, aplicarFiltros, contarOpcoes, alternarOpcao, totalEscolhido, ordenarProdutos,
  facetasVisiveis, opcoesDisponiveis,
} from './filtros.mjs';
import { temas, resolverTema } from './temas.mjs';
import { lerNumero, lerReceita, formatarGrau } from './receita.mjs';
import { PERFIS, USOS, recomendarLente, resumoDaLente, mensagemOrcamento } from './orcamento.mjs';

const $ = (seletor, raiz = document) => raiz.querySelector(seletor);
const $$ = (seletor, raiz = document) => [...raiz.querySelectorAll(seletor)];
const porId = (id) => produtos.find((produto) => produto.id === id);
const vibrar = () => { if (navigator.userActivation?.isActive) navigator.vibrate?.(8); };
const CHAVE_FAV = 'meu-showroom-favoritos';
const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)');

const estado = {
  categoria: 'Todos',
  filtros: {},
  ordem: 'destaques',
  favoritos: (() => {
    try { return limparFavoritos(JSON.parse(localStorage.getItem(CHAVE_FAV) ?? '[]'), produtos); }
    catch { return []; }
  })(),
  tema: resolverTema(new URLSearchParams(location.search).get('tema')),
};

function svg(caminhos) {
  const ns = 'http://www.w3.org/2000/svg';
  const el = document.createElementNS(ns, 'svg');
  el.setAttribute('viewBox', '0 0 24 24');
  el.setAttribute('class', 'icone');
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = caminhos;
  return el;
}
const ICONE_CORACAO = '<path d="M12 19.5s-7.5-4.4-7.5-10A4 4 0 0 1 12 7.3a4 4 0 0 1 7.5 2.2c0 5.6-7.5 10-7.5 10Z"/>';

/* ---------- Movimento de app ---------- */

const comMovimento = () => !movimentoReduzido.matches;

// Reinicia uma animação de CSS (classe) mesmo que ela já tenha rodado.
function animarClasse(el, classe) {
  if (!el || !comMovimento()) return;
  el.classList.remove(classe);
  void el.offsetWidth;
  el.classList.add(classe);
  el.addEventListener('animationend', function fim(evento) {
    if (evento.target !== el) return;
    el.classList.remove(classe);
    el.removeEventListener('animationend', fim);
  });
}

// Foto entra suave quando termina de carregar.
function suavizarFoto(img) {
  if (!comMovimento()) return;
  img.classList.add('carregando');
  const pronto = () => img.classList.remove('carregando');
  img.addEventListener('load', pronto, { once: true });
  img.addEventListener('error', pronto, { once: true });
}

// Aviso rápido acima da barra. Usa popover para ficar por cima das folhas abertas.
let avisoRelogio = null;
function avisar(texto) {
  let aviso = $('#aviso');
  if (!aviso) {
    aviso = document.createElement('div');
    aviso.id = 'aviso';
    aviso.className = 'aviso';
    aviso.setAttribute('role', 'status');
    if ('popover' in aviso) aviso.popover = 'manual';
    document.body.append(aviso);
  }
  aviso.textContent = texto;
  if (aviso.popover) {
    if (aviso.matches(':popover-open')) aviso.hidePopover();
    aviso.showPopover();
  }
  requestAnimationFrame(() => aviso.classList.add('visivel'));
  clearTimeout(avisoRelogio);
  avisoRelogio = setTimeout(() => {
    aviso.classList.remove('visivel');
    setTimeout(() => { if (!aviso.classList.contains('visivel') && aviso.popover && aviso.matches(':popover-open')) aviso.hidePopover(); }, 320);
  }, 2200);
}

// Blocos e cards entram em cascata quando aparecem na tela.
const revelador = 'IntersectionObserver' in window ? new IntersectionObserver((entradas) => {
  let ordem = 0;
  for (const entrada of entradas) {
    if (!entrada.isIntersecting) continue;
    entrada.target.style.setProperty('--i', Math.min(ordem++, 6));
    entrada.target.classList.add('revelado');
    const alvo = entrada.target;
    setTimeout(() => alvo.classList.remove('revelar', 'revelado'), 1000); // devolve o hover de cada tema
    revelador.unobserve(entrada.target);
  }
}, { rootMargin: '0px 0px -8% 0px' }) : null;

function revelar(elementos) {
  if (!revelador || !comMovimento()) return;
  for (const el of elementos) {
    el.classList.add('revelar');
    revelador.observe(el);
  }
}

// Toque com resposta física: encolhe um pouco e volta com mola (Web Animations, sem mexer no CSS de cada tema).
const TOCAVEIS = '.botao, .produto-card, .atalho, .escolha, .escolha-chip, .opcao, .miniatura, .amostra, [data-categoria], .mini-abrir, .folha-fechar, .demo-temas button, .etapas button, .resumo-editar';
function prepararToque() {
  let pressionado = null;
  const soltar = () => {
    if (!pressionado) return;
    pressionado.animate([{ scale: 0.96 }, { scale: 1.02 }, { scale: 1 }], { duration: 320, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' });
    pressionado = null;
  };
  document.addEventListener('pointerdown', (evento) => {
    if (!comMovimento() || evento.button > 0) return;
    const alvo = evento.target.closest(TOCAVEIS);
    if (!alvo || alvo.disabled || evento.target.closest('.fav-botao')) return;
    pressionado = alvo;
    alvo.animate([{ scale: 1 }, { scale: 0.96 }], { duration: 110, easing: 'ease-out', fill: 'forwards' });
  });
  for (const tipo of ['pointerup', 'pointercancel', 'dragstart']) document.addEventListener(tipo, soltar);
  document.addEventListener('pointermove', (evento) => {
    if (pressionado && !pressionado.contains(document.elementFromPoint(evento.clientX, evento.clientY))) soltar();
  });
}

// Fecha a folha descendo, como no celular. Sem movimento, fecha na hora.
function fecharFolha(folha, valor) {
  if (!folha.open || folha.classList.contains('saindo')) return;
  if (!comMovimento()) { folha.close(valor); return; }
  folha.classList.add('saindo');
  const terminar = () => { folha.classList.remove('saindo'); if (folha.open) folha.close(valor); };
  folha.addEventListener('animationend', function fim(evento) {
    if (evento.target !== folha) return;
    folha.removeEventListener('animationend', fim);
    terminar();
  });
  setTimeout(terminar, 400);
}

function imagem(produto, { prioridade = false, decorativa = false } = {}) {
  const picture = document.createElement('picture');
  const source = document.createElement('source');
  source.type = 'image/avif';
  source.srcset = `assets/images/${produto.imagem}-480w.avif`;
  const img = document.createElement('img');
  img.src = `assets/images/${produto.imagem}-480w.webp`;
  img.alt = decorativa ? '' : `Armação ilustrativa ${produto.nome}`;
  if (!prioridade) suavizarFoto(img);
  img.width = 480;
  img.height = 480;
  img.loading = prioridade ? 'eager' : 'lazy';
  img.decoding = 'async';
  picture.append(source, img);
  return picture;
}

/* ---------- Temas: a mesma vitrine com três identidades ---------- */

function aplicarTema(nome, { animar = true } = {}) {
  estado.tema = resolverTema(nome);
  const tema = temas[estado.tema];
  document.documentElement.dataset.tema = estado.tema;
  $('meta[name="theme-color"]').content = tema.corTema;
  const textos = { loja: tema.loja, simbolo: tema.simbolo, sobretitulo: tema.sobretitulo, 'titulo-a': tema.titulo[0], 'titulo-b': tema.titulo[1], texto: tema.texto };
  for (const el of $$('[data-t]')) {
    const chave = el.dataset.t;
    if (chave === 'selo') {
      el.replaceChildren(...tema.selo.split('\n').flatMap((linha, i) => (i ? [document.createElement('br'), linha] : [linha])));
    } else if (chave in textos) {
      el.textContent = textos[chave];
    }
  }
  for (const botao of $$('[data-tema-opcao]')) botao.setAttribute('aria-pressed', String(botao.dataset.temaOpcao === estado.tema));
  const seletor = $('.demo-temas');
  const ativo = $('[aria-pressed="true"]', seletor);
  if (seletor.scrollWidth > seletor.clientWidth) seletor.scrollLeft = ativo.offsetLeft - (seletor.clientWidth - ativo.offsetWidth) / 2;
  const url = new URL(location.href);
  url.searchParams.set('tema', estado.tema);
  history.replaceState(null, '', url);
  montarHero(animar);
}

function montarHero(animar) {
  const produto = porId(temas[estado.tema].heroProduto);
  const [borrada, nitida] = $$('[data-hero-foto]');
  borrada.replaceChildren(imagem(produto, { prioridade: true, decorativa: true }));
  nitida.replaceChildren(imagem(produto, { prioridade: true }));
  $('[data-hero-nome]').textContent = produto.nome;
  $('[data-hero-codigo]').textContent = produto.id;
  $('[data-hero-abrir]').setAttribute('aria-label', `Ver o modelo em destaque: ${produto.nome}`);
  const moldura = $('.hero-moldura');
  if (animar && !movimentoReduzido.matches) {
    moldura.classList.remove('em-foco');
    void moldura.offsetWidth;
  }
  moldura.classList.add('em-foco');
}

/* ---------- Catálogo ---------- */

function botaoFavorito(produto, classe) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = classe;
  botao.dataset.fav = produto.id;
  botao.append(svg(ICONE_CORACAO));
  atualizarBotaoFav(botao);
  botao.addEventListener('click', (evento) => { evento.stopPropagation(); favoritar(produto.id, botao); });
  return botao;
}

function atualizarBotaoFav(botao) {
  const produto = porId(botao.dataset.fav);
  const ativo = estado.favoritos.includes(produto.id);
  botao.setAttribute('aria-pressed', String(ativo));
  botao.setAttribute('aria-label', ativo ? `Tirar ${produto.nome} dos favoritos` : `Guardar ${produto.nome} nos favoritos`);
}

// Preço com o valor antigo riscado quando está em promoção.
function precoEl(produto, classe) {
  const el = document.createElement('p');
  el.className = classe;
  const atual = document.createElement('strong');
  atual.textContent = formatarPreco(precoFinal(produto));
  el.append(atual);
  if (descontoPercentual(produto)) {
    const antes = document.createElement('s');
    antes.textContent = formatarPreco(produto.preco);
    const leitura = document.createElement('span');
    leitura.className = 'sr-only';
    leitura.textContent = ' em promoção, antes ';
    el.append(leitura, antes);
  }
  return el;
}

function criarCard(produto, indice) {
  const card = document.createElement('article');
  card.className = 'produto-card';
  const visual = document.createElement('div');
  visual.className = 'produto-visual';
  visual.append(imagem(produto, { prioridade: indice < 2 }), botaoFavorito(produto, 'fav-botao'));
  const info = document.createElement('div');
  info.className = 'produto-info';
  const topo = document.createElement('p');
  topo.className = 'produto-topo';
  topo.innerHTML = '<span></span><span></span>';
  topo.children[0].textContent = produto.categoria;
  topo.children[1].textContent = produto.id;
  const titulo = document.createElement('h3');
  const abrir = document.createElement('button');
  abrir.type = 'button';
  abrir.className = 'produto-abrir';
  abrir.textContent = produto.nome;
  abrir.addEventListener('click', () => abrirProduto(produto));
  titulo.append(abrir);
  const detalhe = document.createElement('p');
  detalhe.className = 'produto-detalhe';
  detalhe.textContent = `${produto.cor} · ${produto.estilo}`;
  info.append(topo, titulo, detalhe, precoEl(produto, 'produto-preco'));
  const desconto = descontoPercentual(produto);
  if (desconto) {
    const selo = document.createElement('span');
    selo.className = 'selo-oferta';
    selo.textContent = `-${desconto}%`;
    selo.setAttribute('aria-hidden', 'true');
    visual.append(selo);
  }
  card.append(visual, info);
  card.addEventListener('click', (evento) => { if (evento.target === card || visual.contains(evento.target) && !evento.target.closest('.fav-botao')) abrirProduto(produto); });
  return card;
}

function renderizarCatalogo() {
  const base = filtrarProdutos(produtos, { categoria: estado.categoria, busca: $('#busca').value });
  const encontrados = ordenarProdutos(aplicarFiltros(base, estado.filtros), estado.ordem);
  const cards = encontrados.map(criarCard);
  $('#grade-produtos').replaceChildren(...cards);
  revelar(cards);
  $('#contador').textContent = `${encontrados.length} ${encontrados.length === 1 ? 'modelo' : 'modelos'}`;
  $('#sem-resultados').hidden = encontrados.length > 0;
  renderizarFiltrosAtivos();
  if ($('#folha-filtros').open) montarPainelFiltros();
}

/* ---------- Filtrar e ordenar ---------- */

// Os grupos e as contagens respeitam a categoria e a busca já escolhidas.
const baseDosFiltros = () => filtrarProdutos(produtos, { categoria: estado.categoria, busca: $('#busca').value });

function botaoOpcao({ texto, contagem = null, ativo, aoClicar, amostra = null }) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'filtro-opcao';
  botao.setAttribute('aria-pressed', String(ativo));
  if (amostra) {
    const bolinha = document.createElement('span');
    bolinha.className = 'filtro-amostra';
    bolinha.style.background = amostra;
    bolinha.setAttribute('aria-hidden', 'true');
    botao.append(bolinha);
  }
  botao.append(texto);
  if (contagem !== null) {
    const numero = document.createElement('span');
    numero.className = 'filtro-num';
    numero.textContent = contagem;
    botao.append(numero);
    botao.disabled = contagem === 0 && !ativo;
  }
  botao.addEventListener('click', () => { vibrar(); aoClicar(); });
  return botao;
}

function montarPainelFiltros() {
  $('#filtros-ordem').replaceChildren(...Object.entries(ORDENS).map(([id, rotulo]) => botaoOpcao({
    texto: rotulo,
    ativo: estado.ordem === id,
    aoClicar: () => { estado.ordem = id; renderizarCatalogo(); },
  })));
  const base = baseDosFiltros();
  const grupos = facetasVisiveis(produtos).map((faceta) => {
    const contagem = contarOpcoes(base, estado.filtros, faceta.id);
    const fieldset = document.createElement('fieldset');
    fieldset.className = 'filtro-grupo';
    const legenda = document.createElement('legend');
    legenda.textContent = faceta.rotulo;
    const opcoes = document.createElement('div');
    opcoes.className = `filtro-opcoes${faceta.id === 'cor' ? ' filtro-cores' : ''}`;
    opcoes.append(...opcoesDisponiveis(produtos, faceta.id).map((valor) => botaoOpcao({
      texto: valor,
      contagem: contagem[valor] ?? 0,
      ativo: (estado.filtros[faceta.id] ?? []).includes(valor),
      amostra: faceta.id === 'cor' ? CORES[valor] : null,
      aoClicar: () => { estado.filtros = alternarOpcao(estado.filtros, faceta.id, valor); renderizarCatalogo(); },
    })));
    fieldset.append(legenda, opcoes);
    return fieldset;
  });
  $('#filtros-grupos').replaceChildren(...grupos);
  const total = aplicarFiltros(base, estado.filtros).length;
  $('#filtros-ver').textContent = total ? `Ver ${total} ${total === 1 ? 'modelo' : 'modelos'}` : 'Nenhum modelo com esses filtros';
  $('#filtros-limpar').disabled = !totalEscolhido(estado.filtros) && estado.ordem === 'destaques';
}

function renderizarFiltrosAtivos() {
  const total = totalEscolhido(estado.filtros);
  const contagem = $('#filtros-contagem');
  const mudou = contagem.textContent !== String(total);
  contagem.textContent = total;
  contagem.hidden = total === 0;
  if (mudou && total) animarClasse(contagem, 'salta');
  const pilulas = [];
  if (estado.ordem !== 'destaques') {
    pilulas.push(pilulaAtiva(ORDENS[estado.ordem], 'Voltar à ordem de destaques', () => { estado.ordem = 'destaques'; }));
  }
  for (const [id, valores] of Object.entries(estado.filtros)) {
    for (const valor of valores) {
      pilulas.push(pilulaAtiva(valor, `Tirar o filtro ${valor}`, () => { estado.filtros = alternarOpcao(estado.filtros, id, valor); }, id === 'cor' ? CORES[valor] : null));
    }
  }
  $('#filtros-ativos').replaceChildren(...pilulas);
}

function pilulaAtiva(texto, rotulo, remover, amostra = null) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'filtro-ativo';
  botao.setAttribute('aria-label', rotulo);
  if (amostra) {
    const bolinha = document.createElement('span');
    bolinha.className = 'filtro-amostra';
    bolinha.style.background = amostra;
    botao.append(bolinha);
  }
  botao.append(texto, Object.assign(document.createElement('span'), { className: 'filtro-ativo-x', textContent: '×', ariaHidden: 'true' }));
  botao.addEventListener('click', () => { vibrar(); remover(); renderizarCatalogo(); });
  return botao;
}

function limparFiltros() {
  estado.filtros = {};
  estado.ordem = 'destaques';
  renderizarCatalogo();
}

function escolherCategoria(categoria) {
  estado.categoria = categoria;
  for (const botao of $$('[data-categoria]')) botao.setAttribute('aria-pressed', String(botao.dataset.categoria === categoria));
  renderizarCatalogo();
}

function montarFiltrosEAtalhos() {
  const contagem = contarPorCategoria(produtos);
  const filtros = $('[data-filtros]');
  for (const categoria of ['Todos', ...categorias]) {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.dataset.categoria = categoria;
    botao.setAttribute('aria-pressed', String(categoria === 'Todos'));
    botao.innerHTML = '<span></span><span class="filtro-num"></span>';
    botao.children[0].textContent = categoria;
    botao.children[1].textContent = contagem[categoria];
    botao.addEventListener('click', () => { vibrar(); escolherCategoria(categoria); });
    filtros.append(botao);
  }
  const descricoes = { Grau: 'Para o dia a dia', Sol: 'Proteção com estilo', Infantil: 'Para os pequenos' };
  const trilho = $('[data-atalhos]');
  for (const categoria of categorias) {
    const exemplo = produtos.find((produto) => produto.categoria === categoria);
    const atalho = document.createElement('a');
    atalho.href = '#catalogo';
    atalho.className = 'atalho';
    const texto = document.createElement('span');
    texto.className = 'atalho-texto';
    texto.innerHTML = '<strong></strong><span></span>';
    texto.children[0].textContent = categoria;
    texto.children[1].textContent = `${descricoes[categoria]} · ${contagem[categoria]} ${contagem[categoria] === 1 ? 'modelo' : 'modelos'}`;
    atalho.append(imagem(exemplo, { decorativa: true }), texto);
    atalho.addEventListener('click', () => escolherCategoria(categoria));
    trilho.append(atalho);
  }
  const receita = document.createElement('a');
  receita.href = '#receita';
  receita.className = 'atalho atalho-receita';
  receita.innerHTML = '<span class="atalho-icone" aria-hidden="true"><svg class="icone" viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/></svg></span><span class="atalho-texto"><strong>Sua receita</strong><span>Entenda o grau e peça orçamento</span></span>';
  trilho.append(receita);
}

/* ---------- Favoritos ---------- */

function favoritar(id, origem = null) {
  vibrar();
  estado.favoritos = alternarFavorito(estado.favoritos, id);
  const guardou = estado.favoritos.includes(id);
  try { localStorage.setItem(CHAVE_FAV, JSON.stringify(estado.favoritos)); } catch { /* armazenamento indisponível */ }
  for (const botao of $$('[data-fav]')) atualizarBotaoFav(botao);
  atualizarFichaFav();
  atualizarContagemFav();
  if ($('#folha-favoritos').open) renderizarFavoritos();
  if (origem?.isConnected) {
    animarClasse(origem, 'coracao-bate');
    if (guardou && comMovimento()) estourar(origem);
  }
  avisar(guardou ? 'Guardado nos favoritos' : 'Removido dos favoritos');
}

// Partículas saindo do coração.
function estourar(botao) {
  const estouro = document.createElement('span');
  estouro.className = 'estouro';
  estouro.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 8; i++) {
    const ponto = document.createElement('i');
    ponto.style.setProperty('--a', `${i * 45}deg`);
    estouro.append(ponto);
  }
  botao.append(estouro);
  setTimeout(() => estouro.remove(), 700);
}

function atualizarContagemFav() {
  for (const el of $$('[data-fav-contagem]')) {
    const mudou = el.textContent !== String(estado.favoritos.length);
    el.textContent = estado.favoritos.length;
    el.hidden = estado.favoritos.length === 0;
    if (mudou && !el.hidden) animarClasse(el, 'salta');
  }
}

function itemMini(produto, acao) {
  const item = document.createElement('div');
  item.className = 'mini';
  const abrir = document.createElement('button');
  abrir.type = 'button';
  abrir.className = 'mini-abrir';
  const texto = document.createElement('span');
  texto.innerHTML = '<strong></strong><small><span></span> · <span class="nowrap"></span></small>';
  texto.children[0].textContent = produto.nome;
  texto.children[1].children[0].textContent = `${produto.categoria} · ${produto.cor}`;
  texto.children[1].children[1].textContent = formatarPreco(precoFinal(produto));
  abrir.append(imagem(produto, { decorativa: true }), texto);
  abrir.addEventListener('click', () => abrirProduto(produto));
  item.append(abrir);
  if (acao) item.append(acao);
  return item;
}

function renderizarFavoritos() {
  const lista = estado.favoritos.map(porId);
  $('#favoritos-lista').replaceChildren(...lista.map((produto) => itemMini(produto, botaoFavorito(produto, 'fav-botao fav-mini'))));
  $('#favoritos-vazio').hidden = lista.length > 0;
  $('#favoritos-consultar').hidden = lista.length === 0;
}

/* ---------- Folhas (dialog) ---------- */

let ultimaOrigem = null;

// Como no Instagram, a aba da tela aberta fica com o ícone mais grosso. Sem folha aberta, vale "Armações".
function marcarAba() {
  const atual = $('dialog.folha[open]:not(.saindo)')?.id ?? 'catalogo';
  for (const aba of $$('.aba')) {
    const era = aba.hasAttribute('aria-current');
    aba.toggleAttribute('aria-current', aba.dataset.aba === atual);
    if (!era && aba.dataset.aba === atual && aba.dataset.aba !== 'catalogo') animarClasse($('.aba-pilula', aba) ?? $('.icone', aba), 'quica');
  }
  for (const aba of $$('.aba[aria-current]')) aba.setAttribute('aria-current', 'page');
}

function abrirFolha(id) {
  const folha = document.getElementById(id);
  for (const aberta of $$('dialog[open]')) if (aberta !== folha) aberta.close('trocar');
  if (!folha.open) {
    ultimaOrigem = ultimaOrigem ?? document.activeElement;
    folha.showModal();
  }
  document.body.classList.add('com-folha');
  folha.scrollTop = 0;
  marcarAba();
}

function prepararFolhas() {
  for (const folha of $$('dialog.folha')) {
    folha.addEventListener('close', () => {
      marcarAba();
      if (folha.returnValue === 'trocar') { folha.returnValue = ''; return; }
      if ($$('dialog[open]').length) return;
      document.body.classList.remove('com-folha');
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
      ultimaOrigem?.focus?.({ preventScroll: true });
      ultimaOrigem = null;
    });
    folha.addEventListener('click', (evento) => {
      if (evento.target === folha) fecharFolha(folha);
      if (evento.target.closest('[data-fechar]')) fecharFolha(folha);
    });
    folha.addEventListener('cancel', (evento) => {
      if (!comMovimento()) return;
      evento.preventDefault();
      fecharFolha(folha);
    });
    const pega = $('.folha-pega', folha);
    let inicio = null;
    pega.addEventListener('pointerdown', (evento) => { inicio = evento.clientY; pega.setPointerCapture(evento.pointerId); folha.classList.add('arrastando'); });
    pega.addEventListener('pointermove', (evento) => {
      if (inicio === null) return;
      folha.style.transform = `translateY(${Math.max(0, evento.clientY - inicio)}px)`;
    });
    const soltar = (evento) => {
      if (inicio === null) return;
      const distancia = evento.clientY - inicio;
      inicio = null;
      folha.classList.remove('arrastando');
      if (distancia > 90 && comMovimento()) {
        // Continua o gesto: a folha desce a partir de onde o dedo soltou.
        folha.animate([{ transform: `translateY(${distancia}px)` }, { transform: 'translateY(100%)' }], { duration: 200, easing: 'ease-in', fill: 'forwards' })
          .finished.then(() => { folha.style.transform = ''; folha.close(); folha.getAnimations().forEach((animacao) => animacao.cancel()); });
        return;
      }
      folha.style.transform = '';
      if (distancia > 90) folha.close();
    };
    pega.addEventListener('pointerup', soltar);
    pega.addEventListener('pointercancel', soltar);
  }
}

/* ---------- Ficha do produto ---------- */

let produtoAberto = null;

function atualizarFichaFav() {
  if (!produtoAberto) return;
  const ativo = estado.favoritos.includes(produtoAberto.id);
  const botao = $('#ficha-favoritar');
  botao.setAttribute('aria-pressed', String(ativo));
  botao.replaceChildren(svg(ICONE_CORACAO), ativo ? 'Nos favoritos' : 'Guardar');
}

// Foto de uma vista, com 960 px quando existir (ficha maior e telas de alta densidade).
function fotoDaVista(foto, alt, { prioridade = false, tamanhos = '(min-width: 960px) 470px, 92vw' } = {}) {
  const picture = document.createElement('picture');
  const conjunto = (formato) => foto.larguras.map((largura) => `assets/images/${foto.base}-${largura}w.${formato} ${largura}w`).join(', ');
  const source = document.createElement('source');
  source.type = 'image/avif';
  source.srcset = conjunto('avif');
  source.sizes = tamanhos;
  const img = document.createElement('img');
  img.src = `assets/images/${foto.base}-480w.webp`;
  img.srcset = conjunto('webp');
  img.sizes = tamanhos;
  img.alt = alt;
  suavizarFoto(img);
  img.width = 480;
  img.height = 480;
  img.loading = prioridade ? 'eager' : 'lazy';
  img.decoding = 'async';
  picture.append(source, img);
  return picture;
}

function montarGaleria(produto) {
  const fotos = fotosDoProduto(produto);
  const principal = document.createElement('div');
  principal.className = 'galeria-principal';
  const miniaturas = document.createElement('div');
  miniaturas.className = 'galeria-miniaturas';
  miniaturas.setAttribute('role', 'group');
  miniaturas.setAttribute('aria-label', 'Fotos da armação');
  const botoes = fotos.map((foto, indice) => {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'miniatura';
    botao.setAttribute('aria-label', `Ver foto: ${foto.rotulo}`);
    botao.append(fotoDaVista({ ...foto, larguras: [480] }, '', { tamanhos: '80px' }));
    botao.addEventListener('click', () => mostrar(indice));
    return botao;
  });
  function mostrar(indice) {
    const foto = fotos[indice];
    principal.replaceChildren(fotoDaVista(foto, `Armação ilustrativa ${produto.nome}, foto ${foto.rotulo.toLocaleLowerCase('pt-BR')}`, { prioridade: true }));
    botoes.forEach((botao, i) => botao.setAttribute('aria-pressed', String(i === indice)));
  }
  // Deslizar a foto principal para os lados troca de vista (celular).
  let inicioX = null;
  principal.addEventListener('pointerdown', (evento) => { inicioX = evento.clientX; });
  principal.addEventListener('pointerup', (evento) => {
    if (inicioX === null) return;
    const delta = evento.clientX - inicioX;
    inicioX = null;
    if (Math.abs(delta) < 40) return;
    const atual = botoes.findIndex((botao) => botao.getAttribute('aria-pressed') === 'true');
    mostrar((atual + (delta < 0 ? 1 : -1) + fotos.length) % fotos.length);
  });
  miniaturas.append(...botoes);
  mostrar(0);
  return [principal, miniaturas];
}

function montarMedidas(produto) {
  const [lente, ponte, haste] = produto.medidas;
  const tamanho = tamanhoDaArmacao(produto);
  $('#ficha-tamanho').textContent = tamanho === 'Infantil' ? 'Tamanho infantil' : `Tamanho ${tamanho}`;
  const itens = [['Lente', lente], ['Ponte', ponte], ['Haste', haste]].filter(([, valor]) => valor);
  $('#ficha-medidas').replaceChildren(...itens.map(([rotulo, valor]) => {
    const li = document.createElement('li');
    const numero = document.createElement('strong');
    numero.textContent = valor;
    const legenda = document.createElement('span');
    legenda.textContent = `mm · ${rotulo.toLocaleLowerCase('pt-BR')}`;
    li.append(numero, legenda);
    return li;
  }));
}

function abrirProduto(produto) {
  produtoAberto = produto;
  $('#ficha-imagem').replaceChildren(...montarGaleria(produto));
  $('#ficha-categoria').textContent = `Armação de ${produto.categoria.toLocaleLowerCase('pt-BR')} · ${produto.id}`;
  $('#produto-titulo').textContent = produto.nome;
  const preco = precoEl(produto, 'ficha-preco');
  const desconto = descontoPercentual(produto);
  if (desconto) preco.append(Object.assign(document.createElement('span'), { className: 'selo-oferta selo-ficha', textContent: `-${desconto}%`, ariaHidden: 'true' }));
  preco.id = 'ficha-preco';
  $('#ficha-preco').replaceWith(preco);
  montarMedidas(produto);
  const dados = $('#ficha-dados');
  dados.replaceChildren();
  for (const [rotulo, valor] of especificacoes(produto)) {
    const linha = document.createElement('div');
    const dt = document.createElement('dt');
    dt.textContent = rotulo;
    const dd = document.createElement('dd');
    dd.textContent = valor;
    linha.append(dt, dd);
    dados.append(linha);
  }
  atualizarFichaFav();
  const sugestoes = combinaCom(produtos, produto);
  $('#ficha-combina').hidden = sugestoes.length === 0;
  $('#combina-lista').replaceChildren(...sugestoes.map((item) => itemMini(item)));
  abrirFolha('folha-produto');
}

/* ---------- Mensagem pronta ---------- */

function abrirConversa(texto) {
  $('#whatsapp-mensagem').textContent = texto;
  const botao = $('#whatsapp-copiar');
  botao.textContent = 'Copiar mensagem';
  abrirFolha('folha-whatsapp');
}

async function copiarMensagem(evento) {
  const botao = evento.currentTarget;
  try {
    await navigator.clipboard.writeText($('#whatsapp-mensagem').textContent);
    botao.textContent = 'Mensagem copiada';
    avisar('Mensagem copiada');
  } catch {
    botao.textContent = 'Selecione e copie o texto acima';
  }
}

/* ---------- Assistente ---------- */

const respostas = {};
const etapas = [
  { chave: 'para', titulo: 'Para quem são os óculos?', opcoes: [['mim', 'Para mim', 'Armações adultas'], ['crianca', 'Para uma criança', 'Modelos infantis']] },
  { chave: 'uso', titulo: 'Como vai usar?', opcoes: [['Grau', 'No dia a dia, com grau', 'Para enxergar melhor'], ['Sol', 'Para o sol', 'Proteção e estilo']] },
  { chave: 'impressao', titulo: 'Que impressão você quer passar?', opcoes: [['Leve', 'Leve e discreta', 'Quase não aparece'], ['Clássico', 'Clássica', 'Combina com tudo'], ['Marcante', 'Marcante', 'Para ser notada'], ['Tanto faz', 'Ainda não sei', 'Mostre um pouco de tudo']] },
];
let etapaAtual = 0;
let sugestoesAtuais = [];

function etapasValidas() {
  return respostas.para === 'crianca' ? etapas.slice(0, 1) : etapas;
}

function renderizarAssistente() {
  const validas = etapasValidas();
  const noResultado = etapaAtual >= validas.length;
  $('#assistente-opcoes').hidden = noResultado;
  $('#assistente-resultado').hidden = !noResultado;
  $('#assistente-voltar').hidden = etapaAtual === 0;
  const total = validas.length + 1;
  $('#assistente-progresso').style.transform = `scaleX(${(Math.min(etapaAtual, validas.length) + 1) / total})`;
  if (!noResultado) {
    const etapa = validas[etapaAtual];
    $('#assistente-etapa').textContent = `Passo ${etapaAtual + 1} de ${validas.length}`;
    $('#assistente-titulo').textContent = etapa.titulo;
    $('#assistente-opcoes').replaceChildren(...etapa.opcoes.map(([valor, rotulo, apoio]) => {
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.className = 'opcao';
      botao.setAttribute('aria-pressed', String(respostas[etapa.chave] === valor));
      botao.innerHTML = '<strong></strong><span></span>';
      botao.children[0].textContent = rotulo;
      botao.children[1].textContent = apoio;
      botao.addEventListener('click', () => {
        vibrar();
        respostas[etapa.chave] = valor;
        etapaAtual += 1;
        renderizarAssistente();
        $('#assistente-titulo').focus?.();
      });
      return botao;
    }));
    return;
  }
  sugestoesAtuais = sugerirArmacoes(produtos, respostas);
  $('#assistente-etapa').textContent = 'Sugestões para você';
  $('#assistente-titulo').textContent = sugestoesAtuais.length === 1 ? 'Este modelo combina com o que você procura' : 'Estes modelos combinam com o que você procura';
  const rotulos = ['Mais alinhada', 'Outra opção', 'Outra opção'];
  const itens = sugestoesAtuais.map((produto, i) => {
    const item = itemMini(produto, botaoFavorito(produto, 'fav-botao fav-mini'));
    const selo = document.createElement('span');
    selo.className = 'mini-selo';
    selo.textContent = rotulos[i];
    $('.mini-abrir span', item).prepend(selo);
    return item;
  });
  const consultar = document.createElement('button');
  consultar.type = 'button';
  consultar.className = 'botao botao-principal largo';
  consultar.textContent = sugestoesAtuais.length === 1 ? 'Consultar este modelo' : 'Consultar estas opções';
  consultar.addEventListener('click', () => abrirConversa(mensagemDeLista(sugestoesAtuais, 'O assistente da vitrine me sugeriu estes modelos:')));
  const recomecar = document.createElement('button');
  recomecar.type = 'button';
  recomecar.className = 'botao botao-texto';
  recomecar.textContent = 'Recomeçar';
  recomecar.addEventListener('click', () => { for (const chave of Object.keys(respostas)) delete respostas[chave]; etapaAtual = 0; renderizarAssistente(); });
  const lista = document.createElement('div');
  lista.className = 'lista-mini';
  lista.append(...itens);
  $('#assistente-resultado').replaceChildren(lista, consultar, recomecar);
}

function abrirAssistente() {
  renderizarAssistente();
  abrirFolha('folha-assistente');
}

/* ---------- Pedir orçamento: lente → receita → resumo ---------- */

const formReceita = $('#receita-form');
const ETAPAS = ['lente', 'receita', 'resumo'];
const TITULOS = { lente: 'Qual lente combina com você?', receita: 'Entenda sua receita', resumo: 'Seu pedido de orçamento' };
const orcamento = { etapa: 'lente', armacoes: [], perfil: null, usos: new Set(), pulouLente: false, pulouReceita: false };
let resultadoReceita = lerReceita();

function lerFormulario() {
  const valor = (nome) => formReceita.elements[nome].value;
  for (const nome of ['od-esf', 'od-cil', 'oe-esf', 'oe-cil', 'adicao']) {
    formReceita.elements[nome].setAttribute('aria-invalid', String(Number.isNaN(lerNumero(valor(nome)))));
  }
  return lerReceita({ od: { esf: valor('od-esf'), cil: valor('od-cil') }, oe: { esf: valor('oe-esf'), cil: valor('oe-cil') }, adicao: valor('adicao') });
}

const receitaUsada = () => (!orcamento.pulouReceita && resultadoReceita.valido ? resultadoReceita : null);
function lenteAtual() {
  if (orcamento.pulouLente || !orcamento.perfil) return null;
  return recomendarLente({ perfil: orcamento.perfil, usos: [...orcamento.usos], adicao: receitaUsada()?.adicao ?? 0 });
}

function renderizarReceita() {
  resultadoReceita = lerFormulario();
  const saida = $('#receita-leitura');
  atualizarAcoes();
  if (resultadoReceita.vazio) { saida.replaceChildren(); return; }
  if (!resultadoReceita.valido) {
    const lista = document.createElement('ul');
    lista.className = 'receita-erros';
    lista.append(...resultadoReceita.erros.map((erro) => Object.assign(document.createElement('li'), { textContent: erro })));
    saida.replaceChildren(lista);
    return;
  }
  const cartoes = resultadoReceita.itens.map((item) => {
    const cartao = document.createElement('article');
    cartao.className = 'condicao';
    const titulo = document.createElement('h3');
    titulo.textContent = item.titulo;
    if (item.grau) {
      const grau = document.createElement('span');
      grau.className = `condicao-grau grau-${item.grau}`;
      grau.textContent = item.grau;
      titulo.append(' ', grau);
    }
    cartao.append(titulo, Object.assign(document.createElement('p'), { textContent: item.texto }));
    return cartao;
  });
  const extras = [];
  if (resultadoReceita.lenteFina) extras.push('Seu grau pede atenção à espessura: lentes de índice mais alto deixam o óculos mais fino e leve.');
  if (resultadoReceita.multifocal) extras.push('Com adição, dá para fazer óculos só de leitura ou multifocal (longe e perto juntos).');
  saida.replaceChildren(...cartoes, ...extras.map((texto) => Object.assign(document.createElement('p'), { className: 'receita-extra', textContent: texto })));
}

function montarEscolhas() {
  $('#lente-perfis').replaceChildren(...Object.entries(PERFIS).map(([id, rotulo]) => {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'escolha';
    botao.dataset.perfil = id;
    botao.textContent = rotulo;
    botao.addEventListener('click', () => { vibrar(); orcamento.perfil = id; orcamento.pulouLente = false; renderizarLente(); });
    return botao;
  }));
  $('#lente-usos').replaceChildren(...Object.entries(USOS).map(([id, rotulo]) => {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'escolha escolha-chip';
    botao.dataset.uso = id;
    botao.textContent = rotulo;
    botao.addEventListener('click', () => {
      vibrar();
      const usos = orcamento.usos;
      if (usos.has(id)) usos.delete(id); else usos.add(id);
      renderizarLente();
    });
    return botao;
  }));
}

function renderizarLente() {
  for (const botao of $$('[data-perfil]')) botao.setAttribute('aria-pressed', String(botao.dataset.perfil === orcamento.perfil));
  for (const botao of $$('[data-uso]')) botao.setAttribute('aria-pressed', String(orcamento.usos.has(botao.dataset.uso)));
  const lente = lenteAtual();
  const saida = $('#lente-sugestao');
  if (!lente) { saida.replaceChildren(); atualizarAcoes(); return; }
  const rotulo = Object.assign(document.createElement('p'), { className: 'sugestao-rotulo', textContent: 'Sugestão da vitrine' });
  const nome = Object.assign(document.createElement('h3'), { textContent: lente.base.nome });
  const texto = Object.assign(document.createElement('p'), { textContent: lente.base.texto });
  const lista = document.createElement('ul');
  lista.className = 'tratamentos';
  for (const item of [...lente.tratamentos, ...(lente.extra ? [lente.extra] : [])]) {
    const li = document.createElement('li');
    li.append(Object.assign(document.createElement('strong'), { textContent: item.nome }), ` ${item.texto}`);
    lista.append(li);
  }
  saida.replaceChildren(rotulo, nome, texto, lista);
  atualizarAcoes();
}

function linhaResumo(rotulo, valor, etapa) {
  const linha = document.createElement('div');
  const dt = Object.assign(document.createElement('dt'), { textContent: rotulo });
  const dd = document.createElement('dd');
  dd.append(valor);
  if (etapa) {
    const editar = Object.assign(document.createElement('button'), { type: 'button', className: 'resumo-editar', textContent: 'Editar' });
    editar.addEventListener('click', () => irPara(etapa));
    dd.append(editar);
  }
  linha.append(dt, dd);
  return linha;
}

function renderizarResumo() {
  const { armacoes } = orcamento;
  const lente = lenteAtual();
  const receita = receitaUsada();
  const textoArmacoes = armacoes.length ? armacoes.map((p) => `${p.nome} (${p.id})`).join(', ') : 'Nenhuma escolhida. A loja pode sugerir.';
  const olho = (o) => `${formatarGrau(o.esf)} / ${formatarGrau(o.cil)}`;
  const textoReceita = receita
    ? `OD ${olho(receita.olhos.od)} · OE ${olho(receita.olhos.oe)}${receita.adicao ? ` · adição ${formatarGrau(receita.adicao)}` : ''}`
    : 'Vou mandar a foto no WhatsApp.';
  $('#orcamento-resumo').replaceChildren(
    linhaResumo(armacoes.length > 1 ? 'Armações' : 'Armação', textoArmacoes),
    linhaResumo('Lente', lente ? resumoDaLente(lente) : 'Sem sugestão. A loja orienta.', 'lente'),
    linhaResumo('Receita', textoReceita, 'receita'),
  );
}

function atualizarAcoes() {
  const indice = ETAPAS.indexOf(orcamento.etapa);
  $('#orcamento-voltar').hidden = indice === 0;
  $('#orcamento-pular').hidden = orcamento.etapa === 'resumo';
  $('.orcamento-direto').hidden = orcamento.etapa === 'resumo';
  const avancar = $('#orcamento-avancar');
  avancar.textContent = orcamento.etapa === 'resumo' ? 'Pedir orçamento no WhatsApp' : 'Continuar';
  const receitaComErro = orcamento.etapa === 'receita' && !resultadoReceita.valido && !resultadoReceita.vazio;
  const semEscolha = (orcamento.etapa === 'lente' && !orcamento.perfil) || (orcamento.etapa === 'receita' && resultadoReceita.vazio);
  avancar.disabled = receitaComErro || semEscolha;
}

function irPara(etapa) {
  const anterior = ETAPAS.indexOf(orcamento.etapa);
  orcamento.etapa = etapa;
  for (const secao of $$('[data-etapa]')) secao.hidden = secao.dataset.etapa !== etapa;
  const indice = ETAPAS.indexOf(etapa);
  if ($('#folha-orcamento').open && anterior !== indice && anterior >= 0) {
    animarClasse($(`[data-etapa="${etapa}"]`), indice > anterior ? 'vem-frente' : 'vem-tras');
  }
  $$('[data-ir]').forEach((botao, i) => {
    botao.toggleAttribute('aria-current', i === indice);
    if (i === indice) botao.setAttribute('aria-current', 'step');
    botao.classList.toggle('feita', i < indice);
  });
  $('#orcamento-titulo').textContent = TITULOS[etapa];
  if (etapa === 'lente') renderizarLente();
  if (etapa === 'receita') renderizarReceita();
  if (etapa === 'resumo') renderizarResumo();
  atualizarAcoes();
  $('#folha-orcamento').scrollTop = 0;
}

function abrirOrcamento({ armacoes = null, etapa = 'lente' } = {}) {
  orcamento.armacoes = armacoes ?? estado.favoritos.map(porId).filter(Boolean);
  abrirFolha('folha-orcamento');
  irPara(etapa);
}

montarEscolhas();
formReceita.addEventListener('input', () => { orcamento.pulouReceita = false; renderizarReceita(); });
formReceita.addEventListener('submit', (evento) => evento.preventDefault());
$('#receita-exemplo').addEventListener('click', () => {
  const exemplo = { 'od-esf': '-2,25', 'od-cil': '-0,75', 'oe-esf': '-1,75', 'oe-cil': '-0,50', adicao: '' };
  for (const [nome, valor] of Object.entries(exemplo)) formReceita.elements[nome].value = valor;
  orcamento.pulouReceita = false;
  renderizarReceita();
});
for (const botao of $$('[data-ir]')) botao.addEventListener('click', () => irPara(botao.dataset.ir));
$('#orcamento-voltar').addEventListener('click', () => irPara(ETAPAS[ETAPAS.indexOf(orcamento.etapa) - 1]));
$('#orcamento-pular').addEventListener('click', () => {
  if (orcamento.etapa === 'lente') orcamento.pulouLente = true;
  if (orcamento.etapa === 'receita') orcamento.pulouReceita = true;
  irPara(ETAPAS[ETAPAS.indexOf(orcamento.etapa) + 1]);
});
$('#orcamento-avancar').addEventListener('click', () => {
  if (orcamento.etapa !== 'resumo') { irPara(ETAPAS[ETAPAS.indexOf(orcamento.etapa) + 1]); return; }
  abrirConversa(mensagemOrcamento({ armacoes: orcamento.armacoes, lente: lenteAtual(), receita: receitaUsada() }));
});
$('#orcamento-direto').addEventListener('click', () => abrirConversa(mensagemOrcamento({ armacoes: orcamento.armacoes })));

/* ---------- Rotas por âncora ---------- */

const rotas = {
  '#escolher': abrirAssistente,
  '#favoritos': () => { renderizarFavoritos(); abrirFolha('folha-favoritos'); },
  '#whatsapp': () => abrirConversa(mensagemGeral),
  '#receita': () => abrirOrcamento({ armacoes: $('#folha-produto').open ? [produtoAberto] : null, etapa: 'receita' }),
  '#orcamento': () => abrirOrcamento({ armacoes: $('#folha-produto').open ? [produtoAberto] : null }),
};

function seguirRota(hash) {
  const rota = rotas[hash];
  if (!rota) return false;
  rota();
  return true;
}

document.addEventListener('click', (evento) => {
  const link = evento.target.closest('a[href^="#"]');
  if (!link) return;
  const hash = link.getAttribute('href');
  if (rotas[hash]) {
    evento.preventDefault();
    ultimaOrigem = link;
    history.replaceState(null, '', location.pathname + location.search + hash);
    seguirRota(hash);
  } else if (link.closest('dialog')) {
    link.closest('dialog').close();
  }
});

// Endereço digitado ou colado com a página já aberta (ex.: …/#orcamento) também abre a folha.
// Os cliques acima usam replaceState, que não dispara hashchange, então não abre duas vezes.
window.addEventListener('hashchange', () => seguirRota(location.hash));

/* ---------- Início ---------- */

montarFiltrosEAtalhos();
renderizarCatalogo();
atualizarContagemFav();
prepararFolhas();
aplicarTema(estado.tema, { animar: true });

for (const botao of $$('[data-tema-opcao]')) {
  botao.addEventListener('click', () => {
    vibrar();
    if (document.startViewTransition && comMovimento()) {
      // Trocar de tema rápido interrompe a transição anterior; isso é esperado e não é erro.
      const transicao = document.startViewTransition(() => aplicarTema(botao.dataset.temaOpcao, { animar: false }));
      transicao.ready.catch(() => {});
      transicao.finished.catch(() => {});
    }
    else aplicarTema(botao.dataset.temaOpcao);
    if (botao.classList.contains('amostra')) $('.hero').scrollIntoView({ behavior: movimentoReduzido.matches ? 'auto' : 'smooth' });
  });
}
$('#busca').addEventListener('input', renderizarCatalogo);
$('#limpar-busca').addEventListener('click', () => { $('#busca').value = ''; estado.filtros = {}; estado.ordem = 'destaques'; escolherCategoria('Todos'); $('#busca').focus(); });
$('#abrir-filtros').addEventListener('click', (evento) => { vibrar(); ultimaOrigem = evento.currentTarget; montarPainelFiltros(); abrirFolha('folha-filtros'); });
$('#filtros-limpar').addEventListener('click', () => { vibrar(); limparFiltros(); });
$('[data-hero-abrir]').addEventListener('click', () => abrirProduto(porId(temas[estado.tema].heroProduto)));
$('#ficha-orcamento').addEventListener('click', () => abrirOrcamento({ armacoes: [produtoAberto], etapa: 'lente' }));
$('#ficha-favoritar').addEventListener('click', (evento) => favoritar(produtoAberto.id, evento.currentTarget));
$('#favoritos-consultar').addEventListener('click', () => abrirConversa(mensagemDeLista(estado.favoritos.map(porId))));
$('#whatsapp-copiar').addEventListener('click', copiarMensagem);
$('#assistente-voltar').addEventListener('click', () => { etapaAtual = Math.max(0, etapaAtual - 1); if (etapaAtual === 0) delete respostas.uso; renderizarAssistente(); });
$('#assistente-titulo').tabIndex = -1;

/* ---------- Benefícios para o lojista: animações ao aparecer ---------- */

function animarBeneficios() {
  const bloco = $('[data-beneficios]');
  if (!bloco || !('IntersectionObserver' in window)) return;
  $$('.beneficio', bloco).forEach((item, indice) => item.style.setProperty('--i', indice));
  bloco.classList.add('preparado');
  const contagem = $('[data-contagem-fav]', bloco);
  let relogio = null;

  function contarMedidas() {
    for (const numero of $$('[data-contar]', bloco)) {
      const alvo = Number(numero.dataset.contar);
      const inicio = performance.now();
      const passo = (agora) => {
        const progresso = Math.min(1, (agora - inicio) / 1100);
        numero.textContent = Math.round(alvo * (1 - (1 - progresso) ** 3));
        if (progresso < 1) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    }
  }

  new IntersectionObserver(([entrada]) => {
    if (entrada.isIntersecting) {
      const primeiraVez = !bloco.classList.contains('ativo');
      bloco.classList.add('ativo');
      if (movimentoReduzido.matches) return;
      if (primeiraVez) contarMedidas();
      let valor = 0;
      clearInterval(relogio);
      relogio = setInterval(() => {
        valor = (valor % 3) + 1;
        contagem.textContent = valor;
        contagem.classList.remove('pula');
        void contagem.offsetWidth;
        contagem.classList.add('pula');
      }, 1200);
    } else {
      clearInterval(relogio);
    }
  }, { threshold: 0.2 }).observe(bloco);
}

animarBeneficios();
prepararToque();
revelar($$('.atalho, .passos-lista li, .vendas-amostras > *, .secao-cabecalho'));
marcarAba();
seguirRota(location.hash);
window.addEventListener('storage', (evento) => {
  if (evento.key !== CHAVE_FAV) return;
  try { estado.favoritos = limparFavoritos(JSON.parse(evento.newValue ?? '[]'), produtos); } catch { estado.favoritos = []; }
  for (const botao of $$('[data-fav]')) atualizarBotaoFav(botao);
  atualizarContagemFav();
});
