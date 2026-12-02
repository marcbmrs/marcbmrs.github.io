/* Interações da prévia. Regras puras ficam em logica.js. */
(function () {
  'use strict';
  const L = window.LumertzLogica;
  const CAT = window.LUMERTZ_CATALOGO || [];
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const POR_PAGINA = 24;
  const porId = (id) => CAT.find((p) => p.id === Number(id));
  const tocar = () => { try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) { /* sem vibração */ } };

  const ROTULOS = {
    todos: 'Todos', ofertas: 'Ofertas', 'buques-de-flores': 'Buquês', 'arranjos-de-flores': 'Arranjos',
    'box-de-flores': 'Box', kits: 'Kits', 'rosas-vermelhas': 'Rosas vermelhas', girassois: 'Girassóis', campo: 'Flores do campo',
    orquideas: 'Orquídeas e plantas', cestas: 'Cestas', mimos: 'Mimos', complementos: 'Complementos',
    'rosa-cor-de-rosa': 'Rosas cor-de-rosa', 'rosas-amarelas': 'Rosas amarelas', 'rosas-brancas': 'Rosas brancas',
    'rosas-coloridas': 'Rosas coloridas', 'lirio-rosa': 'Lírios', astromelias: 'Astromélias', noivas: 'Noivas',
    'coroas-de-flores': 'Coroas', assinatura: 'Assinatura'
  };

  // ---------- Estado persistente ----------
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* modo privado */ } };
  const ler = (k, padrao) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? padrao : v; } catch (e) { return padrao; } };

  const estado = {
    cidade: ler('lumertz-cidade', 'poa'),
    sacola: ler('lumertz-sacola', []).filter((i) => porId(i.id)).map((i) => ({ ...i, x: L.ehComplemento(porId(i.id)) ? 1 : 0 })),
    filtro: { categoria: 'todos', busca: '', ordem: '', ids: null },
    mostrando: POR_PAGINA,
    escolha: ler('lumertz-escolha', {}),
    assistente: { passo: 0 }
  };

  // ---------- HTML de produtos ----------
  function esc(t) { return String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  const nome = (p) => esc(L.nomeCurto(p.n));
  function picture(p, eager) {
    const c = 'assets/images/catalogo/' + p.i;
    return '<picture><source type="image/avif" srcset="' + c + '.avif"><img src="' + c + '.webp" width="' + p.w + '" height="' + p.h +
      '" alt="' + nome(p) + '"' + (eager ? '' : ' loading="lazy"') + ' decoding="async"></picture>';
  }
  const precoHTML = (p, cls) => (p.de ? '<span class="card__de">' + L.preco(p.de) + '</span>' : '') +
    '<span class="' + (cls || 'card__preco') + '">' + (p.var ? 'a partir de ' : '') + L.preco(p.p) + '</span>';
  function marcarCarregadas(raiz) {
    $$('img', raiz).forEach((img) => {
      if (img.complete) img.classList.add('is-carregada');
      else img.addEventListener('load', () => img.classList.add('is-carregada'), { once: true });
    });
  }
  const iconeMais = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';
  const iconeOk = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg>';

  function cardHTML(p, selo) {
    const off = L.desconto(p);
    const s = selo || (off ? '-' + off + '%' : '');
    return '<div class="card" data-id="' + p.id + '">' +
      '<button class="card__abrir" type="button" data-abrir-produto="' + p.id + '">' +
        '<div class="card__img">' + (s ? '<span class="selo-off">' + s + '</span>' : '') + picture(p) + '</div>' +
        '<div class="card__corpo"><span class="card__nome">' + nome(p) + '</span>' +
        '<span class="card__precos">' + precoHTML(p) + '<span class="card__parcela">ou ' + L.parcela(p.p) + ' sem juros</span></span></div>' +
      '</button>' +
      '<button class="card__add" type="button" data-adicionar="' + p.id + '" aria-label="Adicionar ' + nome(p) + ' à sacola">' + iconeMais + '</button>' +
    '</div>';
  }
  function cardPremiumHTML(p) {
    return '<button class="cartaz" type="button" data-abrir-produto="' + p.id + '">' + picture(p) +
      '<span class="cartaz__texto"><span class="cartaz__selo">Inesquecível</span><strong>' + nome(p) + '</strong>' +
      '<span class="cartaz__preco">' + L.preco(p.p) + ' <small>ou ' + L.parcela(p.p) + '</small></span></span></button>';
  }
  function linhaHTML(p, rotulo, extra) {
    return '<button class="linha-prod" type="button" data-abrir-produto="' + p.id + '">' + picture(p) +
      '<span class="linha-prod__texto">' + (rotulo ? '<span class="linha-prod__rotulo">' + rotulo + '</span>' : '') +
      '<strong>' + nome(p) + '</strong><span>' + precoHTML(p) + (extra || '') + '</span></span>' +
      '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg></button>';
  }
  function mimoHTML(p, marcado) {
    return '<button class="mimo' + (marcado ? ' is-marcado' : '') + '" type="button" data-mimo="' + p.id + '" aria-pressed="' + !!marcado + '">' +
      '<span class="mimo__img">' + picture(p) + '<span class="mimo__check">' + (marcado ? iconeOk : iconeMais) + '</span></span>' +
      '<span class="mimo__nome">' + nome(p) + '</span><span class="mimo__preco">+ ' + L.preco(p.p) + '</span></button>';
  }

  // ---------- Aviso ----------
  let avisoT;
  function avisar(texto) {
    const a = $('[data-aviso]');
    a.textContent = texto;
    a.classList.add('is-visivel');
    clearTimeout(avisoT);
    avisoT = setTimeout(() => a.classList.remove('is-visivel'), 2200);
  }

  // ---------- Status e entrega ao vivo ----------
  function atualizarTempo() {
    const agora = new Date();
    const s = L.statusLoja(agora);
    const st = $('[data-status]');
    st.classList.toggle('is-aberto', s.aberto);
    st.classList.toggle('is-fechado', !s.aberto);
    $('[data-status-texto]').textContent = s.texto;
    $$('[data-status-loja]').forEach((el) => { el.textContent = s.texto; });
    $('[data-entrega-texto]').textContent = L.resumoEntrega(agora).texto;
    const hoje = L.turnosDeHoje(agora).map((t) => t.id);
    const diaUtil = L.opcoesQuando(agora)[0].startsWith('Hoje') || s.aberto;
    $$('[data-turno]').forEach((li) => {
      li.classList.toggle('is-passou', diaUtil && !hoje.includes(li.dataset.turno));
      li.classList.toggle('is-proximo', hoje[0] === li.dataset.turno);
    });
  }

  // ---------- Cidade / WhatsApp geral ----------
  function aplicarCidade() {
    const loja = L.lojaPorId(estado.cidade);
    $('[data-cidade-nome]').textContent = loja.cidade;
    $$('[data-whats-geral]').forEach((a) => { a.href = L.linkWhatsApp(loja.whatsapp, 'Olá, Floricultura Lumertz! 🌹 Vim pelo site e gostaria de ajuda para escolher um presente.'); });
    $$('[data-lista-cidades] button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cidade === loja.id)));
  }
  function montarCidades() {
    $('[data-lista-cidades]').innerHTML = L.LOJAS.map((l) =>
      '<button type="button" data-cidade="' + l.id + '" aria-pressed="false"><span><strong>' + l.cidade + '</strong><small>Loja ' + l.bairro + ' · ' + l.endereco + '</small></span><span aria-hidden="true">→</span></button>').join('');
    $('[data-lista-cidades]').addEventListener('click', (e) => {
      const b = e.target.closest('[data-cidade]');
      if (!b) return;
      estado.cidade = b.dataset.cidade;
      guardar('lumertz-cidade', estado.cidade);
      aplicarCidade();
      fecharFolha($('[data-folha-cidade]'));
      avisar('Pedidos vão para a loja de ' + L.lojaPorId(estado.cidade).cidade);
    });
  }

  // ---------- Vitrines do início ----------
  function renderInicio() {
    $('[data-pessoas]').innerHTML = Object.entries(L.PERFIS).map(([k, p]) =>
      '<button class="pessoa" type="button" data-abrir-assistente data-para="' + k + '"><span class="pessoa__emoji pessoa__emoji--' + k + '" aria-hidden="true">' + p.emoji + '</span><span>' + p.nome + '</span></button>').join('');
    const kits = CAT.filter((p) => p.c.includes('kits') && !/maternidade/i.test(p.n)).sort((a, b) => b.p - a.p);
    $('[data-kits]').innerHTML = kits.map((p) => cardHTML(p, 'Completo')).join('');
    const premium = CAT.filter((p) => !p.c.some((c) => ['complementos', 'coroas-de-flores', 'assinatura', 'noivas'].includes(c)) && !p.var)
      .sort((a, b) => b.p - a.p).slice(0, 8);
    $('[data-premium]').innerHTML = premium.map(cardPremiumHTML).join('');
    const ofertas = L.filtrar(CAT, { categoria: 'ofertas', ordem: 'ofertas' });
    $('[data-ofertas]').innerHTML = ofertas.map((p) => cardHTML(p)).join('');
    marcarCarregadas(document);
  }

  // ---------- Assistente "Presente ideal" ----------
  const PASSOS = ['para', 'momento', 'impressao', 'resultado'];
  function abrirAssistente(para) {
    const a = estado.assistente;
    Object.assign(a, { para: para || '', momento: '', impressao: '', passo: para ? 1 : 0 });
    if (para && L.PERFIS[para].direto) a.passo = 2;
    renderAssistente();
    const d = $('[data-folha-assistente]');
    if (!d.open) abrirFolha(d);
  }
  function renderAssistente() {
    const a = estado.assistente;
    const corpo = $('[data-assistente]');
    const direto = a.para && L.PERFIS[a.para].direto;
    const total = direto ? 3 : 4;
    const atual = direto && a.passo > 1 ? a.passo : a.passo + 1;
    $('[data-progresso]').style.width = Math.round((atual / total) * 100) + '%';
    let h = '';
    if (a.passo === 0) {
      h = '<p class="passo__num">Pergunta 1 de ' + (total - 1) + '</p><h2 class="passo__titulo">Para quem é o presente?</h2>' +
        '<div class="opcoes opcoes--grade">' + Object.entries(L.PERFIS).map(([k, p]) =>
          '<button class="opcao" type="button" data-escolher="para" data-valor="' + k + '"><span class="opcao__emoji" aria-hidden="true">' + p.emoji + '</span>' + p.nome + '</button>').join('') + '</div>';
    } else if (a.passo === 1) {
      h = '<p class="passo__num">Pergunta 2 de 3</p><h2 class="passo__titulo">Qual é o momento?</h2>' +
        '<div class="opcoes">' + Object.entries(L.MOMENTOS).map(([k, m]) =>
          '<button class="opcao opcao--linha" type="button" data-escolher="momento" data-valor="' + k + '"><span class="opcao__emoji" aria-hidden="true">' + m.emoji + '</span>' + m.nome + '</button>').join('') + '</div>';
    } else if (a.passo === 2) {
      const pool = L.poolPresente(CAT, a).map((x) => x.p);
      const ordem = ['inesquecivel', 'surpreender', 'carinho'];
      h = '<p class="passo__num">Última pergunta</p><h2 class="passo__titulo">Que impressão você quer causar?</h2>' +
        '<div class="opcoes">' + ordem.map((k) => {
          const imp = L.IMPRESSOES[k];
          const n = pool.filter((p) => p.p > imp.faixa[0] && (k === 'inesquecivel' || p.p <= imp.faixa[1])).length;
          if (!n) return '';
          const faixa = k === 'carinho' ? 'até ' + L.preco(imp.faixa[1]) : k === 'inesquecivel' ? 'acima de ' + L.preco(imp.faixa[0]) : L.preco(imp.faixa[0]) + ' a ' + L.preco(imp.faixa[1]);
          return '<button class="opcao opcao--impressao opcao--' + k + '" type="button" data-escolher="impressao" data-valor="' + k + '">' +
            '<span class="opcao__titulo">' + imp.nome + '</span><span class="opcao__desc">' + imp.desc + '</span>' +
            '<span class="opcao__faixa">' + faixa + ' · ' + n + (n === 1 ? ' opção' : ' opções') + '</span></button>';
        }).join('') + '</div>';
    } else {
      h = resultadoHTML();
    }
    corpo.innerHTML = '<div class="passo">' + h + '</div>';
    corpo.scrollTop = 0;
    $('[data-folha-assistente]').scrollTop = 0;
    marcarCarregadas(corpo);
  }
  function resultadoHTML() {
    const a = estado.assistente;
    const t = L.montarTrio(CAT, a);
    estado.escolha = { para: a.para, momento: a.momento };
    guardar('lumertz-escolha', estado.escolha);
    const resumo = [L.PERFIS[a.para].nome, a.momento && L.MOMENTOS[a.momento].nome, L.IMPRESSOES[a.impressao].nome].filter(Boolean).join(' · ');
    if (!t.recomendado) return '<h2 class="passo__titulo">Vamos montar juntos?</h2><p>Para esse caso, a equipe da loja indica a melhor opção pelo WhatsApp.</p>';
    const r = t.recomendado;
    let h = '<p class="passo__num">Pronto! Para: ' + esc(resumo) + '</p><h2 class="passo__titulo">Separamos para você</h2>' +
      '<article class="sugestao">' +
        '<button class="sugestao__img" type="button" data-abrir-produto="' + r.id + '"><span class="sugestao__selo">✨ Nossa sugestão</span>' + picture(r, true) + '</button>' +
        '<div class="sugestao__corpo"><h3>' + nome(r) + '</h3>' +
        '<p class="sugestao__precos">' + precoHTML(r, 'sugestao__preco') + '</p><p class="card__parcela">ou ' + L.parcela(r.p) + ' sem juros</p>' +
        '<button class="btn btn--primario btn--largo" type="button" data-abrir-produto="' + r.id + '">Quero este presente</button></div>' +
      '</article>';
    if (t.inesquecivel) {
      h += '<div class="upgrade"><p class="upgrade__titulo">Quer deixar <em>inesquecível</em>?</p>' +
        linhaHTML(t.inesquecivel, 'Mais marcante', '<small class="upgrade__dif">+ ' + L.preco(t.inesquecivel.p - r.p) + '</small>') + '</div>';
    }
    if (t.essencial) h += '<div class="alternativa">' + linhaHTML(t.essencial, 'Opção mais em conta') + '</div>';
    const mimos = L.complementosPara(CAT, a, estado.sacola).slice(0, 6);
    if (mimos.length) {
      h += '<div class="completar"><h3>Complete o presente</h3><p>Vão juntos na mesma entrega.</p>' +
        '<div class="mimos__lista">' + mimos.map((p) => mimoHTML(p, estado.sacola.some((i) => i.id === p.id))).join('') + '</div></div>';
    }
    h += '<div class="resultado__acoes">' +
      (t.total > 3 ? '<button class="btn btn--contorno btn--largo" type="button" data-ver-ideias>Ver todas as ' + t.total + ' ideias</button>' : '') +
      '<button class="link-limpar" type="button" data-refazer>Refazer as perguntas</button></div>';
    estado.ultimasIdeias = t.todos.map((p) => p.id);
    return h;
  }
  function iniciarAssistente() {
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-abrir-assistente]');
      if (b) { tocar(); abrirAssistente(b.dataset.para); }
    });
    const d = $('[data-folha-assistente]');
    d.addEventListener('click', (e) => {
      const a = estado.assistente;
      const op = e.target.closest('[data-escolher]');
      if (op) {
        tocar();
        op.classList.add('is-escolhida');
        a[op.dataset.escolher] = op.dataset.valor;
        const prox = op.dataset.escolher === 'para' ? (L.PERFIS[a.para].direto ? 2 : 1) : PASSOS.indexOf(op.dataset.escolher) + 1;
        if (op.dataset.escolher === 'para') a.momento = '';
        setTimeout(() => { a.passo = prox; renderAssistente(); }, movimentoReduzido ? 0 : 180);
        return;
      }
      if (e.target.closest('[data-voltar]')) {
        if (a.passo === 0) return fecharFolha(d);
        a.passo = a.passo === 2 && L.PERFIS[a.para].direto ? 0 : a.passo - 1;
        renderAssistente();
        return;
      }
      if (e.target.closest('[data-refazer]')) { abrirAssistente(); return; }
      if (e.target.closest('[data-ver-ideias]')) {
        Object.assign(estado.filtro, { categoria: 'todos', busca: '', ids: estado.ultimasIdeias });
        $('[data-busca]').value = '';
        renderCatalogo(true);
        fecharFolha(d);
        setTimeout(() => $('#catalogo').scrollIntoView(), 220);
      }
    });
  }

  // ---------- Catálogo ----------
  const contagem = L.contarPorCategoria(CAT);
  function renderChips() {
    const ordem = Object.keys(ROTULOS).filter((k) => contagem[k]);
    $('[data-chips]').innerHTML = ordem.map((k) =>
      '<button type="button" role="tab" data-categoria="' + k + '" aria-selected="' + (estado.filtro.categoria === k) + '">' + ROTULOS[k] + '<small>' + contagem[k] + '</small></button>').join('');
  }
  function renderCatalogo(reiniciar) {
    if (reiniciar) estado.mostrando = POR_PAGINA;
    const f = estado.filtro;
    const base = f.ids ? f.ids.map(porId).filter(Boolean) : CAT;
    let lista = L.filtrar(base, f);
    // "Destaques": ofertas primeiro, depois a ordem da loja original (ou a do assistente).
    if (!f.ordem && !f.ids) lista = lista.filter((p) => L.desconto(p)).concat(lista.filter((p) => !L.desconto(p)));
    const grade = $('[data-grade]');
    const parte = lista.slice(0, estado.mostrando);
    $('[data-resultado]').innerHTML = lista.length + (lista.length === 1 ? ' presente' : ' presentes') +
      (f.ids ? ' sugeridos para você · <button type="button" class="link-limpar" data-limpar>ver todos</button>' : '') +
      (f.busca ? ' com “' + esc(f.busca) + '”' : '');
    if (!lista.length) {
      grade.innerHTML = '<div class="grade__vazio"><strong>Nada encontrado por aqui</strong>Tente outra palavra ou peça uma montagem especial pelo WhatsApp.</div>';
    } else if (reiniciar || !grade.querySelector('.card')) {
      grade.innerHTML = parte.map((p) => cardHTML(p)).join('');
    } else {
      grade.insertAdjacentHTML('beforeend', parte.slice(grade.querySelectorAll('.card').length).map((p) => cardHTML(p)).join(''));
    }
    marcarCarregadas(grade);
    $$('[data-categoria]').forEach((b) => b.setAttribute('aria-selected', String(!f.ids && b.dataset.categoria === f.categoria)));
    const mais = $('[data-mais]');
    mais.hidden = lista.length <= estado.mostrando;
    mais.textContent = 'Mostrar mais ' + Math.min(POR_PAGINA, lista.length - estado.mostrando);
  }
  function irParaCategoria(cat) {
    Object.assign(estado.filtro, { categoria: cat, busca: '', ids: null });
    $('[data-busca]').value = '';
    renderCatalogo(true);
    const chip = $('[data-categoria="' + cat + '"]');
    if (chip) chip.scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  function iniciarCatalogo() {
    $('[data-total]').textContent = CAT.length;
    renderChips();
    renderCatalogo(true);
    $('[data-chips]').addEventListener('click', (e) => {
      const b = e.target.closest('[data-categoria]');
      if (!b) return;
      estado.filtro.categoria = b.dataset.categoria;
      estado.filtro.ids = null;
      renderCatalogo(true);
      b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: movimentoReduzido ? 'auto' : 'smooth' });
    });
    let t;
    $('[data-busca]').addEventListener('input', (e) => {
      clearTimeout(t);
      t = setTimeout(() => {
        estado.filtro.busca = e.target.value.trim();
        if (estado.filtro.busca) { estado.filtro.categoria = 'todos'; estado.filtro.ids = null; }
        renderCatalogo(true);
      }, 160);
    });
    $('[data-ordem]').addEventListener('change', (e) => { estado.filtro.ordem = e.target.value; renderCatalogo(true); });
    $('[data-resultado]').addEventListener('click', (e) => {
      if (!e.target.closest('[data-limpar]')) return;
      estado.filtro.ids = null;
      renderCatalogo(true);
    });
    $('[data-mais]').addEventListener('click', () => { estado.mostrando += POR_PAGINA; renderCatalogo(false); });
    $$('[data-ir-categoria]').forEach((a) => a.addEventListener('click', () => irParaCategoria(a.dataset.irCategoria)));
  }

  // ---------- Folhas (dialog) ----------
  const pilhaFoco = [];
  function abrirFolha(d) {
    pilhaFoco.push(document.activeElement);
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    d.scrollTop = 0;
    document.documentElement.classList.add('com-folha');
  }
  function fecharFolha(d) {
    if (!d.open) return;
    const fim = () => {
      d.classList.remove('is-saindo');
      if (typeof d.close === 'function') d.close(); else d.removeAttribute('open');
      if (!$$('dialog.folha').some((x) => x.open)) document.documentElement.classList.remove('com-folha');
      const o = pilhaFoco.pop();
      if (o && document.contains(o)) o.focus({ preventScroll: true });
    };
    if (movimentoReduzido) return fim();
    d.classList.add('is-saindo');
    setTimeout(fim, 200);
  }
  function iniciarFolhas() {
    $$('dialog.folha').forEach((d) => {
      d.addEventListener('cancel', (e) => { e.preventDefault(); fecharFolha(d); });
      d.addEventListener('click', (e) => {
        if (e.target === d) {
          const r = d.getBoundingClientRect();
          if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right || e.clientY > r.bottom) fecharFolha(d);
        }
        if (e.target.closest('[data-fechar]')) fecharFolha(d);
      });
      if (d.classList.contains('folha--cheia')) return;
      // Arrastar para baixo fecha, como nos apps.
      let y0 = null, dy = 0;
      d.addEventListener('touchstart', (e) => { if (d.scrollTop <= 0) { y0 = e.touches[0].clientY; dy = 0; } }, { passive: true });
      d.addEventListener('touchmove', (e) => {
        if (y0 == null) return;
        dy = e.touches[0].clientY - y0;
        if (dy > 0) d.style.transform = 'translateY(' + dy + 'px)'; else { y0 = null; d.style.transform = ''; }
      }, { passive: true });
      d.addEventListener('touchend', () => {
        if (y0 == null) return;
        d.style.transform = '';
        if (dy > 110) fecharFolha(d);
        y0 = null;
      });
    });
    $('[data-abrir-cidade]').addEventListener('click', () => abrirFolha($('[data-folha-cidade]')));
    $$('[data-abrir-sacola]').forEach((b) => b.addEventListener('click', () => { renderSacola(); abrirFolha($('[data-folha-sacola]')); }));
  }

  // ---------- Produto (com versão maior e complementos) ----------
  const produtoAberto = { id: 0, extras: new Set() };
  function escolhaParaProduto(p) {
    if (estado.escolha && estado.escolha.para) return estado.escolha;
    if (p.c.includes('rosas-vermelhas') || p.c.includes('box-de-flores')) return { para: 'amor' };
    if (p.c.includes('rosa-cor-de-rosa')) return { para: 'mae' };
    return {};
  }
  function totalProduto() {
    const p = porId(produtoAberto.id);
    return p.p + Array.from(produtoAberto.extras).reduce((a, id) => a + porId(id).p, 0);
  }
  function atualizarRodapeProduto() {
    const b = $('[data-produto] [data-adicionar-presente]');
    if (!b) return;
    const n = produtoAberto.extras.size;
    b.innerHTML = '<span>' + (n ? 'Adicionar presente · ' + (n + 1) + ' itens' : 'Adicionar à sacola') + '</span><strong>' + L.preco(totalProduto()) + '</strong>';
  }
  function abrirProduto(id) {
    const p = porId(id);
    if (!p) return;
    produtoAberto.id = p.id;
    produtoAberto.extras = new Set();
    const off = L.desconto(p);
    const loja = L.lojaPorId(estado.cidade);
    const complemento = L.ehComplemento(p);
    const maior = L.versaoMaior(CAT, p);
    const mimos = complemento ? [] : L.complementosPara(CAT, escolhaParaProduto(p), estado.sacola).slice(0, 6);
    $('[data-produto]').innerHTML =
      '<div class="produto__img">' + picture(p, true) + (off ? '<span class="selo-off">-' + off + '%</span>' : '') + '</div>' +
      '<div class="produto__info-col"><h2 id="produto-nome">' + nome(p) + '</h2>' +
      '<div class="produto__precos">' + precoHTML(p, 'produto__preco') + '</div>' +
      '<span class="card__parcela">ou ' + L.parcela(p.p) + ' sem juros no cartão</span>' +
      (p.d ? '<p class="produto__desc">' + esc(p.d) + '</p>' : '') +
      (complemento ? '<p class="produto__aviso">Complementos são entregues somente junto com flores.</p>' : '') +
      '<ul class="produto__info">' +
        '<li><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>' + esc(L.resumoEntrega(new Date()).texto) + '</li>' +
        '<li><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/></svg>Vai com a sua mensagem num cartão</li>' +
        '<li><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 21c-4-2-7-5-7-10a7 7 0 0 1 14 0c0 5-3 8-7 10Z"/></svg>Flores de Holambra; pode haver troca por flores de igual ou maior valor</li>' +
      '</ul>' +
      (maior ? '<div class="upgrade upgrade--produto"><p class="upgrade__titulo">Quer um pouco mais de <em>impacto</em>?</p>' +
        linhaHTML(maior, 'Versão mais generosa', '<small class="upgrade__dif">+ ' + L.preco(maior.p - p.p) + '</small>') + '</div>' : '') +
      (mimos.length ? '<div class="completar"><h3>Complete o presente</h3><p>Toque para incluir. Vão juntos na mesma entrega.</p><div class="mimos__lista" data-extras>' +
        mimos.map((m) => mimoHTML(m, false)).join('') + '</div></div>' : '') +
      '</div>' +
      '<div class="folha__rodape produto__rodape">' +
        '<button class="btn btn--primario btn--largo" type="button" data-adicionar-presente>Adicionar à sacola</button>' +
        '<a class="btn btn--whats-claro btn--largo" target="_blank" rel="noopener" href="' + L.linkWhatsApp(loja.whatsapp, L.mensagemProduto({ n: L.nomeCurto(p.n), p: p.p })) + '">Tirar dúvida no WhatsApp</a>' +
      '</div>';
    atualizarRodapeProduto();
    const d = $('[data-folha-produto]');
    if (!d.open) abrirFolha(d); else d.scrollTop = 0;
    marcarCarregadas(d);
  }

  // ---------- Sacola ----------
  function salvarSacola() {
    guardar('lumertz-sacola', estado.sacola);
    const n = estado.sacola.reduce((a, i) => a + i.q, 0);
    $$('[data-contador]').forEach((c) => {
      c.hidden = !n;
      c.textContent = n;
      c.classList.remove('is-pulo'); void c.offsetWidth; c.classList.add('is-pulo');
    });
    $$('[data-abrir-sacola]').forEach((b) => b.setAttribute('aria-label', 'Abrir sacola, ' + n + (n === 1 ? ' item' : ' itens')));
  }
  function voarParaSacola(origem) {
    if (movimentoReduzido || !origem) return;
    const img = origem.querySelector('img');
    const alvo = $$('[data-abrir-sacola]').find((b) => b.offsetParent !== null);
    if (!img || !alvo) return;
    const a = img.getBoundingClientRect(), b = alvo.getBoundingClientRect();
    const v = document.createElement('img');
    v.src = img.currentSrc || img.src; v.className = 'voo'; v.alt = '';
    Object.assign(v.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
    document.body.appendChild(v);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    v.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: 'translate(' + dx * .5 + 'px,' + (dy * .5 - 80) + 'px) scale(.45)', opacity: .9, offset: .6 },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.08)', opacity: .2 }
    ], { duration: 650, easing: 'cubic-bezier(.5,0,.75,0)' }).onfinish = () => v.remove();
  }
  function adicionar(ids, origem) {
    ids.forEach((id) => { const p = porId(id); if (p) estado.sacola = L.adicionar(estado.sacola, p, 1); });
    salvarSacola();
    voarParaSacola(origem);
    tocar();
  }
  function marcarBotaoOk(botao) {
    botao.classList.add('is-ok');
    botao.innerHTML = iconeOk;
    setTimeout(() => { botao.classList.remove('is-ok'); botao.innerHTML = iconeMais; }, 1400);
  }
  function renderSacola() {
    const box = $('[data-sacola-itens]');
    const form = $('[data-pedido]');
    const mimosBox = $('[data-sacola-mimos]');
    if (!estado.sacola.length) {
      box.innerHTML = '<div class="sacola__vazia"><strong>Sua sacola está vazia</strong>Não sabe o que escolher? Responda 3 perguntas e a gente sugere.<br>' +
        '<button class="btn btn--primario" type="button" data-abrir-assistente>✨ Encontrar o presente ideal</button></div>';
      form.hidden = true;
      mimosBox.innerHTML = '';
      return;
    }
    box.innerHTML = estado.sacola.map((i) => {
      const p = porId(i.id);
      return '<div class="sacola__item">' + picture(p) +
        '<div><div class="sacola__nome">' + esc(i.n) + '</div><div class="sacola__preco">' + L.preco(i.p) + '</div></div>' +
        '<div class="qtd"><button type="button" data-qtd="-1" data-item="' + i.id + '" aria-label="Diminuir">−</button><span>' + i.q + '</span><button type="button" data-qtd="1" data-item="' + i.id + '" aria-label="Aumentar">+</button></div></div>';
    }).join('');
    const temFlor = estado.sacola.some((i) => !i.x);
    const temMimo = estado.sacola.some((i) => i.x);
    if (!temFlor) {
      mimosBox.innerHTML = '<p class="produto__aviso">Complementos são entregues somente junto com flores. Escolha um buquê ou arranjo para acompanhar.</p>';
    } else if (!temMimo) {
      const primeira = porId(estado.sacola.find((i) => !i.x).id);
      const lista = L.complementosPara(CAT, escolhaParaProduto(primeira), estado.sacola).slice(0, 6);
      mimosBox.innerHTML = '<div class="completar"><h3>Que tal um mimo junto?</h3><p>Chocolate, pelúcia ou cartão deixam o presente completo.</p><div class="mimos__lista">' +
        lista.map((m) => mimoHTML(m, false)).join('') + '</div></div>';
    } else mimosBox.innerHTML = '';
    form.hidden = false;
    $('[data-total-sacola]').textContent = L.preco(L.totalSacola(estado.sacola));
    $('[data-segmentos-cidade]').innerHTML = L.LOJAS.map((l) =>
      '<label><input type="radio" name="loja" value="' + l.id + '"' + (l.id === estado.cidade ? ' checked' : '') + '><span>' + l.cidade + '</span></label>').join('');
    const opcoes = L.opcoesQuando(new Date());
    const atual = form.elements.quando && form.elements.quando.value;
    $('[data-quando]').innerHTML = opcoes.map((o, k) =>
      '<label><input type="radio" name="quando" value="' + esc(o) + '"' + ((atual ? o === atual : k === 0) ? ' checked' : '') + '><span>' + esc(o) + '</span></label>').join('');
    marcarCarregadas(box.parentNode);
  }
  function iniciarSacola() {
    document.addEventListener('click', (e) => {
      const add = e.target.closest('[data-adicionar]');
      if (add) {
        adicionar([Number(add.dataset.adicionar)], add.closest('.card'));
        if (add.classList.contains('card__add')) marcarBotaoOk(add);
        avisar('Adicionado à sacola 🌹');
        return;
      }
      const presente = e.target.closest('[data-adicionar-presente]');
      if (presente) {
        const ids = [produtoAberto.id].concat(Array.from(produtoAberto.extras));
        adicionar(ids, $('[data-produto] .produto__img'));
        avisar(ids.length > 1 ? 'Presente completo na sacola 🎁' : 'Adicionado à sacola 🌹');
        setTimeout(() => {
          fecharFolha($('[data-folha-produto]'));
          const ass = $('[data-folha-assistente]');
          if (ass.open) setTimeout(() => fecharFolha(ass), 220);
        }, 300);
        return;
      }
      const mimo = e.target.closest('[data-mimo]');
      if (mimo) {
        tocar();
        const id = Number(mimo.dataset.mimo);
        // Dentro do produto: marca para ir junto. Fora dele: vai direto para a sacola.
        if (mimo.closest('[data-produto]')) {
          if (produtoAberto.extras.has(id)) produtoAberto.extras.delete(id); else produtoAberto.extras.add(id);
          const on = produtoAberto.extras.has(id);
          mimo.classList.toggle('is-marcado', on);
          mimo.setAttribute('aria-pressed', String(on));
          $('.mimo__check', mimo).innerHTML = on ? iconeOk : iconeMais;
          atualizarRodapeProduto();
        } else if (!estado.sacola.some((i) => i.id === id)) {
          adicionar([id]);
          mimo.classList.add('is-marcado');
          mimo.setAttribute('aria-pressed', 'true');
          $('.mimo__check', mimo).innerHTML = iconeOk;
          avisar('Mimo adicionado 🎁');
          if (mimo.closest('[data-folha-sacola]')) renderSacola();
        }
        return;
      }
      const abrir = e.target.closest('[data-abrir-produto]');
      if (abrir) { abrirProduto(abrir.dataset.abrirProduto); return; }
      const q = e.target.closest('[data-qtd]');
      if (q) {
        estado.sacola = L.mudarQtd(estado.sacola, Number(q.dataset.item), Number(q.dataset.qtd));
        salvarSacola();
        renderSacola();
      }
    });
    const form = $('[data-pedido]');
    form.addEventListener('change', (e) => {
      if (e.target.name === 'loja') { estado.cidade = e.target.value; guardar('lumertz-cidade', estado.cidade); aplicarCidade(); }
    });
    form.elements.cartao.addEventListener('input', (e) => { $('[data-contagem]').textContent = e.target.value.length + '/240'; });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const dados = { loja: estado.cidade, bairro: form.elements.bairro.value, quando: form.elements.quando.value, cartao: form.elements.cartao.value };
      window.open(L.linkWhatsApp(L.lojaPorId(dados.loja).whatsapp, L.mensagemPedido(estado.sacola, dados)), '_blank', 'noopener');
    });
    salvarSacola();
  }

  // ---------- Lojas (abas) ----------
  function iniciarLojas() {
    const abas = $$('[data-aba]');
    function ativar(aba, foco) {
      abas.forEach((a) => {
        const sel = a === aba;
        a.setAttribute('aria-selected', String(sel));
        a.tabIndex = sel ? 0 : -1;
        $('#' + a.getAttribute('aria-controls')).hidden = !sel;
      });
      if (foco) aba.focus();
    }
    abas.forEach((a, i) => {
      a.addEventListener('click', () => ativar(a));
      a.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { e.preventDefault(); ativar(abas[(i + d + abas.length) % abas.length], true); }
      });
    });
    const inicial = abas.find((a) => a.dataset.aba === estado.cidade);
    if (inicial) ativar(inicial);
  }

  // ---------- Rolagem: topo, barra e revelação ----------
  function iniciarRolagem() {
    const topo = $('[data-topo]');
    const marcar = () => topo.classList.toggle('is-rolado', scrollY > 8);
    addEventListener('scroll', marcar, { passive: true });
    marcar();
    if (!('IntersectionObserver' in window)) { $$('[data-reveal]').forEach((el) => el.classList.add('is-visivel')); return; }
    const rev = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-visivel'); rev.unobserve(en.target); }
    }), { rootMargin: '0px 0px -10% 0px' });
    $$('[data-reveal]').forEach((el) => rev.observe(el));
    const mapa = { inicio: 'inicio', completos: 'inicio', impressionar: 'inicio', ofertas: 'catalogo', catalogo: 'catalogo', lojas: 'lojas' };
    const sec = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (!en.isIntersecting) return;
      const alvo = mapa[en.target.id];
      $$('[data-barra]').forEach((a) => a.classList.toggle('is-atual', a.dataset.barra === alvo));
    }), { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section[id]').forEach((s) => sec.observe(s));
  }

  // ---------- Início ----------
  montarCidades();
  aplicarCidade();
  atualizarTempo();
  setInterval(atualizarTempo, 60000);
  renderInicio();
  iniciarAssistente();
  iniciarCatalogo();
  iniciarFolhas();
  iniciarSacola();
  iniciarLojas();
  iniciarRolagem();
})();
