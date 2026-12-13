(function () {
  const { PERGUNTAS, caminho, montarMensagem, linkWhatsApp, faseDaEstria } = window.Logica;
  const $ = (s, b = document) => b.querySelector(s);
  const $$ = (s, b = document) => [...b.querySelectorAll(s)];
  const semMovimento = matchMedia("(prefers-reduced-motion: reduce)");

  /* Idade da estria */
  const tempo = $("#tempo");
  const pele = $("[data-pele]");
  function pintarPele() {
    const fase = faseDaEstria(tempo.value);
    pele.style.setProperty("--t", tempo.value / 100);
    tempo.setAttribute("aria-valuetext", fase === "recente" ? "Estria recente" : "Estria antiga");
    $$("[data-fase]").forEach((el) => el.classList.toggle("ativa", el.dataset.fase === fase));
  }
  tempo.addEventListener("input", pintarPele);
  pintarPele();

  /* Fios dourados: desenham ao aparecer; o do caminho acompanha a rolagem */
  const visto = new IntersectionObserver((itens) => {
    itens.forEach((i) => {
      if (!i.isIntersecting) return;
      i.target.classList.add("desenhado");
      visto.unobserve(i.target);
    });
  });
  $$(".fio").forEach((f) => visto.observe(f));

  const corpo = $(".caminho-corpo");
  const passosCaminho = $$(".caminho li");
  let pedido = false;
  function seguirCaminho() {
    pedido = false;
    const caixa = corpo.getBoundingClientRect();
    const feito = semMovimento.matches ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.72 - caixa.top) / caixa.height));
    corpo.style.setProperty("--feito", feito);
    passosCaminho.forEach((li, i) => li.classList.toggle("alcancado", feito >= (i + 0.45) / passosCaminho.length));
  }
  const agendar = () => { if (!pedido) { pedido = true; requestAnimationFrame(seguirCaminho); } };
  addEventListener("scroll", agendar, { passive: true });
  addEventListener("resize", agendar);
  seguirCaminho();

  /* Barra do celular: só entre a abertura e o convite final */
  const barra = $("[data-barra]");
  const emCena = new Set();
  const vigia = new IntersectionObserver((itens) => {
    itens.forEach((i) => (i.isIntersecting ? emCena.add(i.target) : emCena.delete(i.target)));
    const mostrar = emCena.size === 0;
    barra.classList.toggle("visivel", mostrar);
    barra.inert = !mostrar;
  });
  [$(".abertura"), $(".fecho"), $(".rodape")].forEach((el) => vigia.observe(el));

  /* Conversa em passos */
  const folha = $("#folha");
  const titulo = $("#folha-titulo");
  const ajuda = $("[data-ajuda]");
  const conteudo = $("[data-conteudo]");
  const voltar = $("[data-voltar]");
  let respostas = {};
  let atual = "marca";

  const criar = (tag, props) => Object.assign(document.createElement(tag), props);

  function irPara(passo) {
    atual = passo;
    const passos = caminho(respostas);
    const n = passos.indexOf(passo);
    // Antes da primeira resposta o total ainda pode mudar, então não é mostrado.
    $("[data-passo]").textContent = respostas.marca ? `${n + 1} de ${passos.length}` : "";
    folha.style.setProperty("--feito", (n + 1) / passos.length);
    voltar.style.visibility = n === 0 ? "hidden" : "visible";
    conteudo.replaceChildren();
    if (passo === "mensagem") mostrarMensagem();
    else mostrarPergunta(passo);
    folha.scrollTop = 0;
    titulo.focus({ preventScroll: true });
  }

  function avancar() {
    const passos = caminho(respostas);
    irPara(passos[passos.indexOf(atual) + 1]);
  }

  function mostrarPergunta(passo) {
    const p = PERGUNTAS[passo];
    titulo.textContent = p.titulo;
    ajuda.textContent = p.ajuda || "";
    const lista = criar("div", { className: "opcoes" + (p.varias ? " opcoes-varias" : "") });
    lista.setAttribute("role", "group");
    lista.setAttribute("aria-labelledby", "folha-titulo");
    p.opcoes.forEach((o) => {
      const b = criar("button", { type: "button", className: "opcao", textContent: o.rotulo });
      const marcada = () => (p.varias ? (respostas[passo] || []).includes(o.id) : respostas[passo] === o.id);
      b.setAttribute("aria-pressed", marcada());
      b.addEventListener("click", () => {
        if (p.varias) {
          const antes = respostas[passo] || [];
          respostas[passo] = antes.includes(o.id) ? antes.filter((x) => x !== o.id) : [...antes, o.id];
          b.setAttribute("aria-pressed", marcada());
        } else {
          respostas[passo] = o.id;
          avancar();
        }
      });
      lista.append(b);
    });
    conteudo.append(lista);
    if (p.varias) {
      const seguir = criar("button", { type: "button", className: "botao botao-largo", textContent: "Ver minha mensagem" });
      seguir.addEventListener("click", avancar);
      conteudo.append(seguir);
    }
  }

  function mostrarMensagem() {
    titulo.textContent = "Sua mensagem está pronta";
    ajuda.textContent = "Mude o que quiser. Ela só é enviada quando você tocar em enviar, lá no WhatsApp.";
    const rotulo = criar("label", { className: "so-leitor", htmlFor: "mensagem", textContent: "Mensagem para a Priscila" });
    const caixa = criar("textarea", { id: "mensagem", rows: 6, value: montarMensagem(respostas) });
    const abrir = criar("a", { className: "botao botao-largo", target: "_blank", rel: "noopener", textContent: "Abrir no WhatsApp" });
    const atualizar = () => { abrir.href = linkWhatsApp(caixa.value.trim() || montarMensagem(respostas)); };
    caixa.addEventListener("input", atualizar);
    atualizar();
    conteudo.append(rotulo, caixa, abrir);
  }

  $$("[data-conversa]").forEach((link) => {
    link.href = linkWhatsApp(montarMensagem({}));
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || !folha.showModal) return;
      e.preventDefault();
      respostas = {};
      folha.showModal();
      document.documentElement.classList.add("com-folha");
      irPara("marca");
    });
  });
  voltar.addEventListener("click", () => {
    const passos = caminho(respostas);
    irPara(passos[Math.max(0, passos.indexOf(atual) - 1)]);
  });
  $("[data-fechar]").addEventListener("click", () => folha.close());
  folha.addEventListener("click", (e) => { if (e.target === folha) folha.close(); });
  folha.addEventListener("close", () => document.documentElement.classList.remove("com-folha"));
})();
