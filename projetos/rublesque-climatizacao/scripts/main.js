// Comportamento da prévia: oferta, folhas, assistente de orçamento, visor de fotos e WhatsApp.
(function () {
  const R = window.Rublesque;
  if (!R) return;
  const agora = new Date();
  const $ = (sel, raiz = document) => raiz.querySelector(sel);
  const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];

  // Todo link marcado com data-whats usa o número único de logica.js.
  $$('[data-whats]').forEach((a) => {
    a.href = R.linkWhats('Oi, Ricardo! Vi o site da Rublesque Climatização e quero agendar.');
  });

  // ---------- Oferta: some sozinha depois de 20/12 ----------
  const promo = R.promoAtiva(agora);
  $$('[data-promo]').forEach((el) => { el.hidden = !promo; });
  $$('[data-sem-promo]').forEach((el) => { el.hidden = promo; });
  const precoHig = R.formatarReais(R.precoServico('higienizacao', agora).centavos);
  $$('[data-preco="higienizacao"]').forEach((el) => { el.textContent = precoHig; });
  // Contador até o fim da oferta. Quando zera, recarrega para a página mostrar o preço novo.
  const contadores = $$('[data-contador]');
  const dois = (n) => String(n).padStart(2, '0');
  let relogio = null;
  function contar() {
    const t = R.tempoRestante(new Date());
    if (!t) {
      clearInterval(relogio);
      if (promo) window.location.reload();
      return;
    }
    contadores.forEach((c) => {
      $('[data-c="dias"]', c).textContent = t.dias;
      $('[data-c="horas"]', c).textContent = dois(t.horas);
      $('[data-c="minutos"]', c).textContent = dois(t.minutos);
      $('[data-c="segundos"]', c).textContent = dois(t.segundos);
    });
  }
  if (promo && contadores.length) {
    contar();
    relogio = setInterval(contar, 1000);
  }

  // ---------- Folhas ----------
  const folhas = {};
  $$('dialog[data-folha]').forEach((d) => {
    folhas[d.dataset.folha] = d;
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); // toque fora fecha
    $$('[data-fechar]', d).forEach((b) => b.addEventListener('click', () => d.close()));
  });

  // ---------- Assistente de orçamento ----------
  const form = $('[data-orcamento]');
  const estado = { quantidade: 1 };
  const el = {
    qtd: $('[data-qtd-valor]', form),
    menos: $('[data-qtd="-1"]', form),
    mais: $('[data-qtd="1"]', form),
    sinais: $('[data-campo-sinais]', form),
    rotuloBairro: $('[data-rotulo-bairro]', form),
    total: $('[data-total]', form),
    depois: $('[data-depois-total]', form),
    detalhe: $('[data-detalhe]', form),
    enviar: $('[data-enviar]', form),
  };

  function ler() {
    const dados = new FormData(form);
    return {
      servico: dados.get('servico'),
      quantidade: estado.quantidade,
      sinais: dados.getAll('sinais'),
      bairro: dados.get('bairro'),
      data: new Date(),
    };
  }

  function atualizar() {
    const pedido = ler();
    const higienizacao = pedido.servico === 'higienizacao';
    el.sinais.hidden = !higienizacao;
    el.rotuloBairro.textContent = higienizacao ? '4.' : '3.';
    el.qtd.textContent = estado.quantidade;
    el.menos.disabled = estado.quantidade <= R.QTD_MIN;
    el.mais.disabled = estado.quantidade >= R.QTD_MAX;

    const o = R.montarOrcamento(pedido);
    if (!o) return;
    el.total.textContent = o.totalTexto;
    el.detalhe.textContent = o.detalhe;
    el.depois.hidden = !o.depoisTotalTexto;
    el.depois.textContent = o.depoisTotalTexto ? `A partir de 21/12: ${o.depoisTotalTexto}` : '';
    el.enviar.href = R.linkWhats(o.mensagem);
  }

  form.addEventListener('input', atualizar);
  form.addEventListener('change', atualizar);
  form.addEventListener('submit', (e) => e.preventDefault());
  $$('[data-qtd]', form).forEach((b) => b.addEventListener('click', () => {
    estado.quantidade = R.limitarQuantidade(estado.quantidade + Number(b.dataset.qtd));
    atualizar();
  }));

  $$('[data-abrir]').forEach((b) => b.addEventListener('click', () => {
    const d = folhas[b.dataset.abrir];
    if (!d) return;
    if (b.dataset.servico) {
      const r = $(`input[name="servico"][value="${b.dataset.servico}"]`, form);
      if (r) r.checked = true;
    }
    atualizar();
    d.showModal();
  }));

  atualizar();

  // ---------- Visor de fotos ----------
  const visor = $('[data-visor]');
  const fotos = $$('img[data-ampliar]');
  const v = {
    img: $('[data-visor-img]', visor),
    avif: $('[data-visor-avif]', visor),
    legenda: $('[data-visor-legenda]', visor),
    contagem: $('[data-visor-contagem]', visor),
    palco: $('[data-visor-palco]', visor),
  };
  let atual = 0;
  let origem = null;

  function mostrar(i) {
    atual = (i + fotos.length) % fotos.length;
    const f = fotos[atual];
    const grande = f.dataset.grande || f.getAttribute('src').replace('-480w.webp', '-960w');
    v.avif.srcset = `${grande}.avif`;
    v.img.src = `${grande}.webp`;
    v.img.height = f.getAttribute('height');
    v.img.width = f.getAttribute('width');
    v.img.alt = f.alt;
    v.legenda.textContent = f.alt;
    v.contagem.textContent = `${atual + 1} / ${fotos.length}`;
    // Já deixa a próxima carregando, para o deslizar ser instantâneo.
    const p = fotos[(atual + 1) % fotos.length];
    new Image().src = `${p.dataset.grande || p.getAttribute('src').replace('-480w.webp', '-960w')}.webp`;
  }

  fotos.forEach((f, i) => {
    // Envolve cada foto num botão para funcionar com toque, mouse e teclado.
    const alvo = f.closest('picture') || f;
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'foto-botao';
    botao.setAttribute('aria-label', `Ver foto grande: ${f.alt}`);
    alvo.replaceWith(botao);
    botao.append(alvo);
    botao.insertAdjacentHTML('beforeend', '<span class="foto-botao__lupa" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg></span>');
    botao.addEventListener('click', () => {
      origem = botao;
      mostrar(i);
      visor.showModal();
    });
  });

  $$('[data-visor-passo]', visor).forEach((b) => b.addEventListener('click', () => mostrar(atual + Number(b.dataset.visorPasso))));
  $('[data-fechar]', visor).addEventListener('click', () => visor.close());
  visor.addEventListener('click', (e) => { if (e.target === visor || e.target === v.palco) visor.close(); });
  visor.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') mostrar(atual + 1);
    if (e.key === 'ArrowLeft') mostrar(atual - 1);
  });
  visor.addEventListener('close', () => { if (origem) origem.focus({ preventScroll: true }); });

  // Deslizar com o dedo troca de foto.
  let toqueX = null;
  let toqueY = null;
  visor.addEventListener('touchstart', (e) => { toqueX = e.touches[0].clientX; toqueY = e.touches[0].clientY; }, { passive: true });
  visor.addEventListener('touchend', (e) => {
    if (toqueX === null) return;
    const dx = e.changedTouches[0].clientX - toqueX;
    const dy = e.changedTouches[0].clientY - toqueY;
    toqueX = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) mostrar(atual + (dx < 0 ? 1 : -1));
    else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) visor.close(); // puxar para baixo fecha
  });

  // ---------- Pontinhos do trilho de fotos ----------
  const trilho = $('[data-trilho]');
  const pontos = $('[data-pontos]');
  if (trilho && pontos) {
    const itens = [...trilho.children];
    itens.forEach(() => pontos.insertAdjacentHTML('beforeend', '<span></span>'));
    const marcas = [...pontos.children];
    const marcar = () => {
      const centro = trilho.scrollLeft + trilho.clientWidth / 2;
      let melhor = 0;
      itens.forEach((it, i) => {
        if (Math.abs(it.offsetLeft + it.offsetWidth / 2 - centro) < Math.abs(itens[melhor].offsetLeft + itens[melhor].offsetWidth / 2 - centro)) melhor = i;
      });
      marcas.forEach((m, i) => m.classList.toggle('ativo', i === melhor));
    };
    trilho.addEventListener('scroll', () => requestAnimationFrame(marcar), { passive: true });
    marcar();
  }
})();
