/* Tela da demonstração: destaque que se reveza, fileiras de capas, TVs à venda, aparelhos e mensagem para o WhatsApp. */
(function () {
  const D = window.DADOS, L = window.LOGICA;
  const $ = s => document.querySelector(s);
  // ?movimento=reduzido força o modo sem animação (para testar sem mudar o sistema).
  const reduz = /movimento=reduzido/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduz) document.documentElement.classList.add('sem-movimento');
  // Tocar na abertura pula direto para a página.
  $('#abertura').addEventListener('click', () => document.documentElement.classList.add('sem-abertura'));

  const capa = (id, sizes, larguras = [480, L.titulo(id).largura || 960], lazy = true) => {
    const set = f => larguras.map(w => `assets/images/telas/${id}-${w}w.${f} ${w}w`).join(', ');
    return `<picture data-id="${id}"><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}">` +
      `<img src="assets/images/telas/${id}-${larguras[0]}w.webp" srcset="${set('webp')}" sizes="${sizes}" alt="" width="960" height="540"${lazy ? ' loading="lazy"' : ''} decoding="async"></picture>`;
  };
  const anunciar = t => { $('#anuncio').textContent = t; };

  /* ---------- Fileiras ---------- */
  const seloAoVivo = t => t.cat === 'aovivo'
    ? `<i class="selo selo--vivo">Ao vivo</i><img class="emissora" src="assets/images/marcas/${t.logo}" alt="" title="${t.canal}">`
    : '';
  const TAM_CARTAO = '(min-width: 1100px) 22vw, (min-width: 700px) 30vw, 54vw';
  $('#fileiras').innerHTML = D.FILEIRAS.map(f => `
    <section class="fileira" id="${f.id}" aria-labelledby="${f.id}-t">
      <div class="fileira__cabeca">
        <div><h2 id="${f.id}-t">${f.titulo}</h2>${f.apoio ? '<p>' + f.apoio + '</p>' : ''}</div>
        <div class="fileira__setas"><button type="button" data-rolar="-1" aria-label="Anteriores de ${f.titulo}">‹</button><button type="button" data-rolar="1" aria-label="Próximos de ${f.titulo}">›</button></div>
      </div>
      <ul class="trilho">${L.daFileira(f.id).map(t => `
        <li><button class="cartao" type="button" data-titulo="${t.id}">
          <span class="cartao__capa">${capa(t.id, TAM_CARTAO)}
            ${seloAoVivo(t)}${t.cat === 'aovivo' ? `<i class="barra"><i style="width:${Math.round(t.progresso * 100)}%"></i></i>` : ''}
            <i class="cartao__ver" aria-hidden="true"></i></span>
          <span class="cartao__nome">${t.titulo}</span>
          <span class="cartao__meta">${t.canal} · ${t.info}</span>
        </button></li>`).join('')}
      </ul>
    </section>`).join('');

  // A frase inteira reserva o espaço e continua disponível para leitores de tela.
  function digitarSaudacao() {
    const frase = $('.gabriel > p'), texto = frase.textContent;
    const original = document.createElement('span'), digitado = document.createElement('span');
    original.textContent = texto;
    digitado.setAttribute('aria-hidden', 'true');
    frase.replaceChildren(original, digitado);
    frase.classList.add('digitando');
    const inicio = performance.now();
    function escrever(agora) {
      const n = Math.floor((agora - inicio) / 20);
      if (n >= texto.length) {
        frase.textContent = texto;
        frase.classList.remove('digitando');
        return;
      }
      digitado.textContent = texto.slice(0, n);
      requestAnimationFrame(escrever);
    }
    requestAnimationFrame(escrever);
  }

  if (!reduz && 'IntersectionObserver' in window) {
    const entrada = new IntersectionObserver(itens => {
      for (const item of itens) {
        if (!item.isIntersecting) continue;
        item.target.classList.add('em-cena');
        entrada.unobserve(item.target);
      }
    });
    document.querySelectorAll('#marcas ul, #marcas .canais, .fileira').forEach(lista => entrada.observe(lista));
    // Loja, aparelhos e atendimento: entram uma vez, quando um bom pedaço já está na tela.
    document.documentElement.classList.add('com-movimento');
    const bloco = new IntersectionObserver(itens => {
      for (const item of itens) {
        if (!item.isIntersecting) continue;
        item.target.classList.add('em-cena');
        bloco.unobserve(item.target);
        if (item.target.matches('.gabriel')) digitarSaudacao();
      }
    }, { threshold: .3 });
    document.querySelectorAll('.tvs, .gabriel, .duvidas').forEach(el => el.classList.add('entra'));
    document.querySelectorAll('.entra, .parede, .produtos, .passos').forEach(el => bloco.observe(el));
  }

  document.addEventListener('click', ev => {
    const seta = ev.target.closest('[data-rolar]');
    if (seta) {
      const trilho = seta.closest('.fileira').querySelector('.trilho');
      trilho.scrollBy({ left: +seta.dataset.rolar * trilho.clientWidth * .8, behavior: reduz ? 'auto' : 'smooth' });
      return;
    }
    const c = ev.target.closest('[data-titulo]');
    if (c) return abrirDetalhe(c.dataset.titulo);
    const falar = ev.target.closest('[data-falar]');
    if (falar) return abrirFalar({
      origem: falar.dataset.falar,
      tamanho: falar.closest('.abas') && falar.dataset.falar === 'tv' ? pol : undefined,
      compatibilidade: falar.hasAttribute('data-compatibilidade'),
      gabriel: falar.hasAttribute('data-gabriel'),
      duvida: falar.hasAttribute('data-duvida') ? $('.duvidas details[open] summary')?.textContent : '',
    });
    if (ev.target.closest('[data-fechar]')) return ev.target.closest('dialog').close();
  });

  /* ---------- Destaque do topo ---------- */
  const fotos = $('#destaque-fotos'), pontos = $('#destaque-pontos');
  let atual = 0, relogio = null;
  pontos.innerHTML = D.DESTAQUES.map((id, i) => `<button type="button" data-i="${i}" aria-label="${L.titulo(id).titulo}"${i === 0 ? ' aria-current="true"' : ''}><i></i></button>`).join('');
  function mostrar(i, porToque) {
    atual = i;
    const id = D.DESTAQUES[i], t = L.titulo(id);
    if (!fotos.querySelector(`[data-id="${id}"]`)) fotos.insertAdjacentHTML('beforeend', capa(id, '100vw', [960, 1536], false));
    fotos.querySelectorAll('picture').forEach(p => p.classList.toggle('ativa', p.dataset.id === id));
    pontos.querySelectorAll('button').forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
    const nome = $('#destaque-nome');
    if (nome.textContent !== t.titulo && !reduz) {
      nome.animate?.([{ opacity: .25, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' });
    }
    nome.textContent = t.titulo;
    if (porToque) { parar(); anunciar(`Em destaque: ${t.titulo}`); }
  }
  const parar = () => { clearInterval(relogio); relogio = null; pontos.classList.add('parado'); };
  const rodar = () => { if (!reduz && !relogio) { pontos.classList.remove('parado'); relogio = setInterval(() => mostrar(L.girar(atual, D.DESTAQUES.length, 1)), 6000); } };
  pontos.addEventListener('click', ev => { const b = ev.target.closest('button'); if (b) mostrar(+b.dataset.i, true); });
  $('#destaque-abrir').addEventListener('click', () => abrirDetalhe(D.DESTAQUES[atual]));
  document.addEventListener('visibilitychange', () => document.hidden ? clearInterval(relogio) || (relogio = null) : (pontos.classList.contains('parado') || rodar()));
  if (reduz) pontos.classList.add('parado'); else rodar();

  const topo = $('#topo');
  const rolou = () => topo.classList.toggle('rolou', scrollY > 24);
  addEventListener('scroll', rolou, { passive: true }); rolou();

  /* ---------- Folhas ---------- */
  const abrir = d => { if (!d.open) d.showModal(); };
  document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', ev => { if (ev.target === d) d.close(); }));

  let contexto = {};
  function abrirDetalhe(id) {
    const t = L.titulo(id); if (!t) return;
    contexto = { origem: 'canais', categoria: t.cat, tituloId: t.id };
    $('#detalhe-capa').innerHTML = capa(t.id, '(min-width: 700px) 620px, 100vw', undefined, false) + seloAoVivo(t);
    $('#detalhe-olho').textContent = `${D.CATEGORIAS[t.cat].nome} · ${t.canal} · ${t.info}`;
    $('#detalhe-titulo').textContent = t.titulo;
    $('#detalhe-sinopse').textContent = t.sinopse;
    abrir($('#detalhe'));
  }
  $('#detalhe-quero').addEventListener('click', () => { $('#detalhe').close(); abrirFalar(contexto); });

  const mensagem = $('#mensagem'), opcao = $('#guia-opcao'), whats = $('#whatsapp');
  const interesses = document.querySelectorAll('[data-interesse]');
  const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  D.PRODUTOS.forEach(item => {
    const botao = document.querySelector('[data-produto="' + item.id + '"]');
    botao.querySelector('span').textContent = item.valor ? moeda.format(item.valor) : 'Sob consulta';
    botao.addEventListener('click', () => abrirFalar({ origem: 'produto', produto: item.id }));
  });
  const editor = $('#editar'), modelo = $('#modelo'), listaAparelhos = $('#aparelhos-lista');
  const aparelhos = [...D.APARELHOS, { id: 'ajuda', nome: 'Não sei qual é. Preciso de ajuda' }];
  const icones = {
    smart: 'M3 4H21V17H3ZM8 21h8M12 17v4',
    box: 'M3 13h18v6H3ZM3 13l3-7h12l3 7M16 16h2',
    celular: 'M6 2h12v20H6ZM11 19h2',
    computador: 'M4 4h16v13H4ZM4 17l-3 3h22l-3-3',
    ajuda: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M9 9a3 3 0 1 1 4 3l-1 1v1M12 17h.01',
  };
  listaAparelhos.innerHTML = aparelhos.map(a =>
    `<button type="button" data-ap="${a.id}" aria-pressed="false"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icones[a.id]}"/></svg>${a.nome}</button>`).join('');
  let pedido, interesse, sugestao;
  const rascunhos = new Map();

  function atualizarAcoes() {
    const editada = mensagem.value !== sugestao;
    whats.disabled = !L.linkWhatsApp(D.MARCA.whatsapp, mensagem.value);
    $('#restaurar').hidden = !editada;
    $('#copiar').disabled = !mensagem.value.trim();
    $('#copiar').textContent = 'Copiar mensagem';
    const resumo = $('#guia-resumo');
    if (resumo.textContent !== mensagem.value) {
      resumo.textContent = mensagem.value;
      resumo.classList.remove('novo'); void resumo.offsetWidth; resumo.classList.add('novo');
    }
    $('#falar-motivo').textContent = !D.MARCA.whatsapp ? 'Contato indisponível. Copie a mensagem.'
      : whats.disabled ? 'Escreve uma mensagem para continuar.'
      : editada ? 'Mantivemos tua edição. Confere o texto antes de enviar.' : 'Tu confirma o envio no WhatsApp.';
  }
  function prepararMensagem() {
    const dados = { origem: interesse };
    if (!interesse) Object.assign(dados, { gabriel: pedido.gabriel, duvida: pedido.duvida });
    if (interesse === 'tv') dados.tamanho = Number(opcao.value);
    if (interesse === 'produto') dados.produto = opcao.value;
    if (interesse === 'canais') {
      const { tituloId, categoria, aparelho, compatibilidade } = pedido;
      Object.assign(dados, { tituloId, categoria, aparelho, compatibilidade, modelo: modelo.value });
    }
    sugestao = L.mensagem(dados);
    mensagem.value = rascunhos.get(interesse) ?? sugestao;
    atualizarAcoes();
  }
  function escolherAparelho(id) {
    pedido.aparelho = id;
    listaAparelhos.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.ap === id));
    $('#modelo-campo').hidden = !id || id === 'ajuda';
    prepararMensagem();
  }
  function selecionarInteresse(tipo) {
    interesse = tipo;
    interesses.forEach(b => b.setAttribute('aria-pressed', b.dataset.interesse === tipo));
    $('#guia-canais').hidden = tipo !== 'canais';
    $('#guia-compra').hidden = tipo !== 'tv' && tipo !== 'produto';
    $('#comparar-tv').hidden = tipo !== 'tv';
    if (tipo === 'canais') return escolherAparelho(pedido.aparelho);
    if (tipo === 'tv' || tipo === 'produto') {
      const tv = tipo === 'tv';
      $('#guia-pergunta').textContent = tv ? 'Qual tamanho tu procura?' : 'Qual aparelho te interessa?';
      const itens = tv ? D.TAMANHOS.map(p => new Option(p + ' polegadas', p))
        : D.PRODUTOS.map(item => new Option(item.nome, item.id));
      opcao.replaceChildren(new Option('Ainda não sei', ''), ...itens);
      opcao.value = (tv ? pedido.tamanho : pedido.produto) || '';
    }
    prepararMensagem();
  }
  function abrirFalar(dados = {}) {
    pedido = { ...dados };
    rascunhos.clear();
    modelo.value = dados.modelo || '';
    editor.open = !D.MARCA.whatsapp;
    $('#falar-titulo').textContent = dados.gabriel ? 'Falar com o Gabriel' : 'Bora conversar, guri?';
    selecionarInteresse(dados.origem || (dados.aparelho ? 'canais' : ''));
    abrir($('#falar'));
    $('#falar').scrollTop = 0;
  }
  interesses.forEach(b => b.addEventListener('click', () => {
    if (interesse !== b.dataset.interesse) selecionarInteresse(b.dataset.interesse);
  }));
  listaAparelhos.addEventListener('click', ev => {
    const botao = ev.target.closest('[data-ap]');
    if (!botao || pedido.aparelho === botao.dataset.ap) return;
    modelo.value = '';
    escolherAparelho(botao.dataset.ap);
  });
  modelo.addEventListener('input', prepararMensagem);
  opcao.addEventListener('change', () => {
    if (interesse === 'tv') pedido.tamanho = Number(opcao.value);
    else pedido.produto = opcao.value;
    prepararMensagem();
  });
  $('#comparar-tv').addEventListener('click', () => {
    if (pedido.tamanho) escolher(pedido.tamanho);
    $('#falar').close();
  });
  mensagem.addEventListener('input', () => {
    if (mensagem.value === sugestao) rascunhos.delete(interesse);
    else rascunhos.set(interesse, mensagem.value);
    atualizarAcoes();
  });
  $('#restaurar').addEventListener('click', () => {
    rascunhos.delete(interesse);
    prepararMensagem();
    mensagem.focus();
  });
  whats.addEventListener('click', () => {
    const url = L.linkWhatsApp(D.MARCA.whatsapp, mensagem.value);
    if (url) window.open(url, '_blank', 'noopener,noreferrer');
  });
  $('#copiar').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(mensagem.value); }
    catch {
      mensagem.select();
      if (!document.execCommand('copy')) {
        $('#falar-motivo').textContent = 'Usa a opção Copiar do aparelho.';
        return;
      }
    }
    $('#copiar').textContent = 'Copiada ✓';
  });

  /* ---------- TVs à venda ---------- */
  const tela = $('#tela'), lista = $('#tamanhos');
  let pol = D.TV_PADRAO;
  const larg = $('#tela-larg');
  let cm = 0, quadro;
  // A régua em cima da tela conta os centímetros até a largura escolhida.
  function contar(ate) {
    cancelAnimationFrame(quadro);
    if (reduz || !cm) { cm = ate; larg.textContent = ate + ' cm'; return; }
    const de = cm, inicio = performance.now();
    (function passo(agora) {
      const k = Math.min(1, (agora - inicio) / 450);
      cm = Math.round(de + (ate - de) * (1 - Math.pow(1 - k, 3)));
      larg.textContent = cm + ' cm';
      if (k < 1) quadro = requestAnimationFrame(passo);
    })(inicio);
  }
  lista.innerHTML = D.TAMANHOS.map(p => `<button type="button" role="radio" data-pol="${p}" aria-checked="${p === pol}" tabindex="${p === pol ? 0 : -1}">${p}"</button>`).join('');
  function escolher(p, foco, manual = true) {
    tvEscolhida = manual;
    pol = p; const m = L.medidas(p);
    tela.style.setProperty('--prop', L.proporcao(p).toFixed(4));
    lista.querySelectorAll('button').forEach(b => { const on = +b.dataset.pol === p; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; if (on && foco) b.focus(); });
    $('#tvs-medida').innerHTML = `<b>${p} polegadas</b> · cerca de ${m.largura} cm de largura por ${m.altura} cm de altura`;
    contar(m.largura);
    rotular();
  }
  lista.addEventListener('click', ev => { const b = ev.target.closest('button'); if (b) escolher(+b.dataset.pol); });
  lista.addEventListener('keydown', ev => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key]; if (!d) return;
    ev.preventDefault(); const i = D.TAMANHOS.indexOf(pol);
    escolher(D.TAMANHOS[(i + d + D.TAMANHOS.length) % D.TAMANHOS.length], true);
  });
  $('#tvs-quero').addEventListener('click', () => abrirFalar({ origem: 'tv', tamanho: pol }));

  /* ---------- Atalho verde do celular acompanha a seção ---------- */
  const atalho = $('.abas button'), rotulo = document.createElement('span');
  rotulo.textContent = 'WhatsApp';
  atalho.lastChild.replaceWith(rotulo);
  const secoes = [
    [$('#marcas'), 'canais'], [$('#aparelhos'), 'compatibilidade'], [$('#fileiras'), 'canais'],
    [$('#tvs'), 'tv'],
    [$('.produtos'), 'produto'], [$('.gabriel'), 'gabriel']
  ];
  const abas = $('.abas');
  let tvEscolhida = false, quadroContato;
  function rotular() {
    quadroContato = null;
    if (!abas.offsetHeight) return;
    const limite = topo.getBoundingClientRect().bottom, base = abas.getBoundingClientRect().top;
    const seletor = lista.getBoundingClientRect();
    if (seletor.top < limite || seletor.bottom > base) tvEscolhida = false;
    const areas = secoes.map(([el, tipo]) => {
      const { top, bottom } = el.getBoundingClientRect();
      return { tipo, top, bottom };
    });
    const contexto = L.contextoContato(areas, (limite + base) / 2, tvEscolhida);
    const secao = contexto === 'compatibilidade' ? 'canais' : contexto;
    atalho.toggleAttribute('data-compatibilidade', contexto === 'compatibilidade');
    const texto = L.rotuloContato(secao, pol);
    atalho.dataset.falar = secao === 'gabriel' ? '' : secao;
    atalho.toggleAttribute('data-gabriel', secao === 'gabriel');
    if (rotulo.textContent === texto) return;
    rotulo.textContent = texto;
    if (secao) atalho.setAttribute('aria-label', `${texto}: perguntar no WhatsApp`); else atalho.removeAttribute('aria-label');
    rotulo.classList.remove('novo'); void rotulo.offsetWidth; rotulo.classList.add('novo');
  }
  function agendarRotulo() {
    if (!quadroContato) quadroContato = requestAnimationFrame(rotular);
  }
  window.addEventListener('scroll', agendarRotulo, { passive: true });
  window.addEventListener('resize', agendarRotulo);
  window.addEventListener('load', agendarRotulo);
  escolher(pol, false, false);

  window.__tv = { mostrar, abrirDetalhe, abrirFalar, escolher, get destaque() { return atual; }, get pol() { return pol; } };
})();
