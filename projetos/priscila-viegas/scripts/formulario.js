// Interface da ficha de saúde (em casa) e da autorização (no dia). Uma tela por vez, como um app.
// As respostas ficam só no sessionStorage desta aba. A única consulta externa é a do CEP, e leva só o CEP.
(function () {
  const L = window.FormularioLogica;
  const { icone, visto, svg, amostra } = window.Icones;
  const TIPO = document.body.dataset.formulario; // "ficha" ou "autorizacao"
  const CHAVE = "priscila-" + TIPO;
  const $ = (s, b = document) => b.querySelector(s);
  const palco = $("[data-palco]");
  const voltar = $("[data-voltar]");
  const gaveta = $("[data-gaveta]");

  /* Movimento: três tempos e duas curvas para tudo. Com movimento reduzido, sobra só a opacidade. */
  const RAPIDO = 160, NORMAL = 320, CALMO = 460;
  const CHEGA = "cubic-bezier(.23, 1, .32, 1)";
  const GAVETA = "cubic-bezier(.32, .72, 0, 1)";
  const reduzido = matchMedia("(prefers-reduced-motion: reduce)");

  function animar(el, quadros, duracao, extra = {}) {
    if (!el.animate) return null;
    const lista = reduzido.matches ? quadros.map(({ opacity = 1 }) => ({ opacity })) : quadros;
    return el.animate(lista, { duration: reduzido.matches ? Math.min(duracao, 180) : duracao, easing: CHEGA, fill: "backwards", ...extra, ...(reduzido.matches ? { delay: 0 } : {}) });
  }
  const tremer = (el) => { if (!reduzido.matches) animar(el, [0, -8, 7, -4, 0].map((x) => ({ transform: `translateX(${x}px)` })), 320, { easing: "ease-in-out" }); };
  const vibrar = (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch { /* sem vibração neste aparelho */ } };

  const criar = (tag, props = {}, ...filhos) => {
    const el = Object.assign(document.createElement(tag), props);
    el.append(...filhos);
    return el;
  };
  const botao = (texto, acao, classe = "botao botao-largo") => {
    const b = criar("button", { type: "button", className: classe, textContent: texto });
    b.addEventListener("click", acao);
    return b;
  };

  /* Respostas */
  function ler() {
    try { return JSON.parse(sessionStorage.getItem(CHAVE)) || {}; } catch { return {}; }
  }
  const salvo = ler();
  const r = { saude: {}, lidos: [], locais: [], cores: [], ...salvo.respostas };
  function guardar() {
    try { sessionStorage.setItem(CHAVE, JSON.stringify({ respostas: r, passo: atual })); } catch { /* aba privada: segue sem guardar */ }
  }

  const passos = TIPO === "ficha"
    ? [
        { id: "inicio", montar: montarInicio },
        { id: "dados", nome: "Dados", montar: () => montarCampos("Primeiro, seus dados", L.CAMPOS_DADOS) },
        { id: "endereco", nome: "Endereço", montar: montarEndereco },
        { id: "locais", nome: "Locais", montar: montarLocais },
        { id: "cores", nome: "Cor", montar: montarCores },
        ...L.PERGUNTAS.map((p, i) => ({ id: p.id, nome: `${i + 1} de ${L.PERGUNTAS.length}`, carta: i, montar: () => montarPergunta(p, i) })),
        { id: "observacao", nome: "Recado", montar: montarObservacao },
        { id: "conferir", nome: "Confira", montar: montarConferencia },
        { id: "assinar", nome: "Assinatura", montar: () => montarAssinatura(L.DECLARACOES_FICHA) },
        { id: "fim", montar: montarFim },
      ]
    : [
        { id: "inicio", montar: montarInicio },
        { id: "termos", nome: "Termos", montar: montarTermos },
        { id: "imagem", nome: "Imagem", montar: montarImagem },
        { id: "dados", nome: "Dados", montar: () => montarCampos("Agora, seus dados", L.CAMPOS_AUTORIZACAO) },
        { id: "assinar", nome: "Assinatura", montar: () => montarAssinatura(null) },
        { id: "fim", montar: montarFim },
      ];
  const indice = (id) => passos.findIndex((p) => p.id === id);
  const ehCarta = (i) => passos[i] && passos[i].carta !== undefined;

  let atual = Math.min(salvo.passo || 0, indice("assinar"));
  let arquivo = null;
  let assinado = null;
  let retornar = null; // volta para a conferência depois de corrigir uma resposta
  let tela, titulo, aviso, nasceu = 0;

  /* Fio dourado do topo: o progresso anda sobre a linha do logo */
  const fio = $("[data-fio]");
  const conta = $("[data-conta]");
  function progresso() {
    const feito = atual / (passos.length - 1);
    document.body.style.setProperty("--feito", feito);
    const total = fio.getTotalLength();
    let a = 0, b = total;
    for (let i = 0; i < 14; i++) {
      const meio = (a + b) / 2;
      if (fio.getPointAtLength(meio).x < feito * 600) a = meio; else b = meio;
    }
    const caixa = fio.ownerSVGElement.getBoundingClientRect();
    conta.style.transform = `translate(${Math.min(caixa.width - 14, Math.max(14, feito * caixa.width))}px, ${(fio.getPointAtLength(a).y / 24) * caixa.height}px)`;
  }
  addEventListener("resize", progresso);

  /* Troca de telas */
  function mostrar(i, { empilhar = true, saida = null } = {}) {
    const antes = atual;
    const velha = palco.lastElementChild;
    const sentido = i >= antes ? 1 : -1;
    const baralho = Boolean(velha) && antes !== i && ehCarta(antes) && ehCarta(i);
    fecharGaveta(true);
    atual = i;
    if (empilhar) history.pushState({ passo: i }, "");

    if (velha) retirar(velha, baralho, sentido, saida);
    tela = criar("section", { className: "tela" });
    titulo = criar("h1", { id: "titulo", tabIndex: -1 });
    aviso = criar("p", { className: "aviso" });
    aviso.setAttribute("role", "status");
    palco.append(tela);
    const ultimo = passos.length - 1;
    voltar.style.visibility = i === 0 || i === ultimo ? "hidden" : "visible";
    $("[data-passo]").textContent = passos[i].nome || "";
    passos[i].montar();
    progresso();
    guardar();
    scrollTo(0, 0);
    titulo.focus({ preventScroll: true });
    nasceu = performance.now();
    entrar(baralho, sentido, Boolean(velha));
  }

  function retirar(velha, baralho, sentido, saida) {
    velha.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
    velha.inert = true;
    velha.classList.add("saindo");
    velha.style.marginTop = `-${scrollY}px`;
    const carta = $(".carta:not(.fundo)", velha);
    if (baralho && sentido === 1 && saida && !reduzido.matches) {
      // A carta segue do ponto em que o dedo soltou.
      velha.classList.add("so-carta");
      const destino = saida === "pessoalmente" ? "translateY(-120vh)" : `translateX(${saida === "sim" ? "" : "-"}115vw) rotate(${saida === "sim" ? 16 : -16}deg)`;
      carta.animate([{ transform: carta.style.transform || "none" }, { transform: destino }], { duration: 420, easing: "cubic-bezier(.25, .6, .4, 1)", fill: "forwards" });
      setTimeout(() => velha.remove(), 400);
      return;
    }
    animar(velha, [{ opacity: 1, transform: "none" }, baralho ? { opacity: 0, transform: "scale(.97)" } : { opacity: 0, transform: `translateX(${-28 * sentido}px)` }], RAPIDO, { fill: "forwards" });
    setTimeout(() => velha.remove(), RAPIDO - 10);
  }

  function entrar(baralho, sentido, trocou) {
    const carta = $(".carta:not(.fundo)", tela);
    if (baralho) {
      const resposta = (r.saude[passos[atual].id] || {}).valor;
      const lado = resposta === "sim" ? 1 : -1;
      animar(carta, [sentido === 1
        ? { transform: "translateY(28px) scale(.94)" }
        : { transform: resposta === "pessoalmente" ? "translateY(-90vh)" : `translateX(${100 * lado}vw) rotate(${12 * lado}deg)` }, { transform: "none" }], sentido === 1 ? NORMAL : CALMO);
      return;
    }
    // Um ritmo só para todas as outras telas: cada bloco chega logo depois do anterior.
    const blocos = [...tela.querySelectorAll("[data-entra]"), ...[...tela.children].filter((el) => !el.querySelector("[data-entra]") && !el.hasAttribute("data-entra"))]
      .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    blocos.forEach((el, i) => animar(el, [{ opacity: 0, transform: trocou ? `translateX(${32 * sentido}px)` : "translateY(16px)" }, { opacity: 1, transform: "none" }], NORMAL + 60, { delay: Math.min(i * 40, 320) }));
  }

  function seguir(saida) {
    const destino = retornar !== null ? retornar : atual + 1;
    retornar = null;
    mostrar(destino, { saida: typeof saida === "string" ? saida : null });
  }

  voltar.addEventListener("click", () => { retornar = null; mostrar(atual - 1); });
  addEventListener("popstate", (e) => {
    const alvo = e.state && Number.isInteger(e.state.passo) ? e.state.passo : 0;
    retornar = null;
    // O PDF só existe depois de assinar; sem ele, a última tela não faz sentido.
    mostrar(alvo === indice("fim") && !arquivo ? indice("assinar") : alvo, { empilhar: false });
  });

  /* Rodapé fixo com o aviso e a ação principal, ao alcance do polegar */
  const acoes = (...els) => criar("div", { className: "acoes" }, aviso, ...els);
  const avisar = (texto, alvo) => {
    aviso.textContent = texto;
    vibrar([12, 50, 12]);
    if (alvo) tremer(alvo);
  };
  const textoAjuda = (texto) => criar("p", { className: "ajuda", textContent: texto });

  /* Gaveta: sobe de baixo, fecha arrastando, tocando fora ou com Esc */
  let aoFechar = null;
  function abrirGaveta(conteudo) {
    gaveta.replaceChildren(criar("div", { className: "pega" }), ...conteudo);
    gaveta.classList.remove("fechando");
    gaveta.style.transform = "";
    gaveta.showModal();
    animar(gaveta, [{ opacity: reduzido.matches ? 0 : 1, transform: "translateY(100%)" }, { opacity: 1, transform: "none" }], CALMO, { easing: GAVETA });
  }
  function fecharGaveta(jaFoi) {
    if (!gaveta.open || gaveta.classList.contains("fechando")) { if (!gaveta.open || !jaFoi) return; }
    const terminar = () => { gaveta.classList.remove("fechando"); if (gaveta.open) gaveta.close(); };
    if (jaFoi) return terminar();
    gaveta.classList.add("fechando");
    animar(gaveta, [{ opacity: 1, transform: gaveta.style.transform || "none" }, { opacity: reduzido.matches ? 0 : 1, transform: "translateY(100%)" }], 240, { easing: GAVETA, fill: "forwards" });
    setTimeout(() => { if (gaveta.classList.contains("fechando")) terminar(); gaveta.getAnimations().forEach((a) => a.cancel()); }, 230);
  }
  gaveta.addEventListener("cancel", (e) => { e.preventDefault(); fecharGaveta(); });
  gaveta.addEventListener("click", (e) => { if (e.target === gaveta) fecharGaveta(); });
  gaveta.addEventListener("close", () => { if (aoFechar) aoFechar(); aoFechar = null; });

  // No iPhone o teclado cobre o que está preso embaixo: a gaveta sobe junto com ele.
  if (window.visualViewport) {
    visualViewport.addEventListener("resize", () => {
      gaveta.style.marginBottom = `${Math.max(0, innerHeight - visualViewport.height - visualViewport.offsetTop)}px`;
    });
  }

  /* Arrasto com um dedo só. O segundo toque é ignorado. */
  function arrastar(el, { eixo, pode, mover, soltar }) {
    let id = null, ativo = false, x0, y0, pontos;
    el.addEventListener("pointerdown", (e) => {
      if (id !== null || e.button !== 0 || (pode && !pode(e))) return;
      id = e.pointerId; ativo = false; x0 = e.clientX; y0 = e.clientY; pontos = [[0, e.timeStamp]];
    });
    el.addEventListener("pointermove", (e) => {
      if (e.pointerId !== id) return;
      const dx = e.clientX - x0, dy = e.clientY - y0;
      const d = eixo === "x" ? dx : dy, outro = eixo === "x" ? dy : dx;
      if (!ativo) {
        if (Math.abs(outro) > 10 && Math.abs(outro) > Math.abs(d)) { id = null; return; }
        if (Math.abs(d) < 7) return;
        ativo = true;
        try { el.setPointerCapture(id); } catch { /* sem captura, o gesto termina ao sair */ }
      }
      pontos.push([d, e.timeStamp]);
      if (pontos.length > 6) pontos.shift();
      mover(d, outro);
    });
    const fim = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      if (!ativo) return;
      ativo = false;
      const [a, b] = [pontos[0], pontos.at(-1)];
      soltar(e.type === "pointercancel" ? 0 : b[0], e.type === "pointercancel" ? 0 : (b[0] - a[0]) / Math.max(1, b[1] - a[1]));
    };
    el.addEventListener("pointerup", fim);
    el.addEventListener("pointercancel", fim);
  }

  arrastar(gaveta, {
    eixo: "y",
    pode: (e) => Boolean(e.target.closest(".pega, .gaveta h2")),
    mover: (dy) => { gaveta.style.transform = `translateY(${dy > 0 ? dy : dy / 6}px)`; }, // para cima, resiste
    soltar: (dy, v) => {
      if (dy > 110 || (dy > 24 && v > 0.5)) return fecharGaveta();
      const de = gaveta.style.transform;
      gaveta.style.transform = "";
      animar(gaveta, [{ transform: de }, { transform: "none" }], NORMAL);
    },
  });

  /* Início */
  function montarInicio() {
    titulo.textContent = TIPO === "ficha" ? "Sua ficha de saúde" : "Autorização do tratamento";
    const itens = [
      ["O site não guarda suas respostas.", "Elas ficam neste aparelho até você fechar a página."],
      ["No final, você assina na tela.", "Um PDF é criado aqui mesmo."],
      ["Quem envia é você.", "O PDF vai para a Priscila pelo WhatsApp."],
    ];
    const onda = svg("0 0 600 120", ["M-10 84 C 110 112, 210 66, 310 52 S 500 66, 610 18"], "onda");
    onda.setAttribute("preserveAspectRatio", "none");
    const comecou = Boolean(r.nome || r.lidos.some(Boolean));
    tela.classList.add("tela-inicio");
    tela.append(
      titulo,
      onda,
      textoAjuda(TIPO === "ficha"
        ? "Leva uns 5 minutos. As respostas ajudam a Priscila a saber se o tratamento é indicado para você, e se agora é o momento."
        : "Preencha no dia, depois que a Priscila explicar o procedimento e tirar as suas dúvidas."),
      criar("ul", { className: "promessas" }, ...itens.map(([forte, resto]) => {
        const li = criar("li", {}, visto(), criar("span", {}, criar("strong", { textContent: forte }), " " + resto));
        li.dataset.entra = "";
        return li;
      })),
      acoes(botao(comecou ? "Continuar de onde parei" : "Começar", () => {
        vibrar(8);
        if (comecou) conferirTudo(true); else seguir();
      }), criar("a", { className: "folha-acao elo", href: "../", textContent: "Conhecer a Priscila" }))
    );
  }

  /* Campos de texto */
  function montarCampos(texto, campos, depois) {
    titulo.textContent = texto;
    const form = criar("form", { noValidate: true, className: "campos" });
    let aberto = !campos.some((c) => c.depois) || campos.some((c) => c.depois && r[c.id]);
    const caixas = campos.map((c) => {
      const entrada = criar("input", { id: "campo-" + c.id, type: c.tipo || "text", value: r[c.id] || "", autocomplete: c.autocomplete || "off", enterKeyHint: "next" });
      if (c.inputmode) entrada.inputMode = c.inputmode;
      if (c.dica) entrada.placeholder = c.dica;
      const erro = criar("p", { className: "erro", id: "erro-" + c.id });
      const caixa = criar("div", { className: "campo" + (c.metade ? " metade" : "") }, criar("label", { htmlFor: entrada.id }, c.rotulo, visto()), entrada, erro);
      caixa.dataset.entra = "";
      const conferir = () => {
        const bom = Boolean(entrada.value.trim()) && c.valido(entrada.value, r, new Date());
        if (bom && !caixa.classList.contains("valido") && document.activeElement === entrada) vibrar(6);
        caixa.classList.toggle("valido", bom);
      };
      entrada.addEventListener("input", () => {
        if (c.mascara) {
          const m = L.aplicarMascara(entrada.value, entrada.selectionStart ?? entrada.value.length, c.mascara);
          if (m.valor !== entrada.value) {
            entrada.value = m.valor;
            if (document.activeElement === entrada) entrada.setSelectionRange(m.cursor, m.cursor);
          }
        }
        r[c.id] = entrada.value;
        limparErro();
        guardar();
        conferir();
        atualizar();
      });
      const limparErro = () => { erro.textContent = ""; entrada.removeAttribute("aria-invalid"); entrada.removeAttribute("aria-describedby"); aviso.textContent = ""; };
      // Ao sair de um campo preenchido errado, avisa ali mesmo, sem esperar o botão.
      entrada.addEventListener("blur", () => { if (entrada.value.trim() && !c.valido(entrada.value, r, new Date())) marcarErro({ c, entrada, erro }); });
      conferir();
      form.append(caixa);
      return { c, caixa, entrada, erro };
    });
    function marcarErro({ c, entrada, erro }) {
      erro.textContent = c.erro;
      entrada.setAttribute("aria-invalid", "true");
      entrada.setAttribute("aria-describedby", erro.id);
    }
    function atualizar() {
      let n = 0;
      caixas.forEach(({ c, caixa }) => {
        const some = (Boolean(c.quando) && !c.quando(r, new Date())) || (Boolean(c.depois) && !aberto);
        if (caixa.hidden && !some && caixa.isConnected) animar(caixa, [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], NORMAL, { delay: 45 * n++ });
        caixa.hidden = some;
      });
    }
    atualizar();
    const visiveis = () => caixas.filter((x) => !x.caixa.hidden);
    form.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" || e.target.tagName !== "INPUT") return;
      const lista = visiveis();
      const proximo = lista[lista.findIndex((x) => x.entrada === e.target) + 1];
      if (proximo) { e.preventDefault(); proximo.entrada.focus(); }
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!aberto) { abrir(); caixas.find((x) => x.c.depois).entrada.focus(); return; }
      const erros = L.validarCampos(campos, r, new Date());
      const ruins = caixas.filter((x) => erros.some((z) => z.id === x.c.id));
      if (!ruins.length) { vibrar(8); return seguir(); }
      ruins.forEach((x) => { marcarErro(x); tremer(x.entrada); });
      avisar(ruins.length === 1 ? "Falta conferir um campo." : `Falta conferir ${ruins.length} campos.`);
      ruins[0].entrada.focus();
    });
    function abrir() { aberto = true; atualizar(); }
    const enviar = criar("button", { type: "submit", className: "botao botao-largo", textContent: "Continuar" });
    form.id = "campos";
    enviar.setAttribute("form", "campos");
    tela.append(titulo, ...(depois ? [textoAjuda(depois)] : []), form, acoes(enviar));
    return { caixas, abrir, estaAberto: () => aberto };
  }

  /* Endereço: o CEP completa rua, bairro, cidade e estado. Tudo continua editável. */
  function montarEndereco() {
    const primeiro = L.primeiroNome(r.nome);
    const { caixas, abrir, estaAberto } = montarCampos(primeiro ? `Onde você mora, ${primeiro}?` : "Onde você mora?", L.CAMPOS_ENDERECO, "Com o CEP, o endereço aparece sozinho. Só o CEP é consultado na internet, no serviço ViaCEP.");
    const desenho = icone("endereco");
    tela.prepend(desenho);
    const campo = (id) => caixas.find((x) => x.c.id === id);
    const cep = campo("cep");
    const situacao = criar("p", { className: "situacao" });
    situacao.setAttribute("role", "status");
    const semCep = botao("Não sei meu CEP", () => { semCep.hidden = true; abrir(); campo("rua").entrada.focus(); }, "folha-acao");
    semCep.hidden = estaAberto();
    cep.caixa.append(criar("span", { className: "busca" }), situacao, semCep);
    let pedido = null;
    let buscado = cep.entrada.value.replace(/\D/g, "");

    cep.entrada.addEventListener("input", async () => {
      const numero = cep.entrada.value.replace(/\D/g, "");
      if (numero === buscado) return;
      buscado = numero;
      if (pedido) pedido.abort();
      cep.caixa.classList.remove("buscando");
      situacao.textContent = "";
      if (numero.length !== 8) return;
      const este = (pedido = new AbortController());
      const limite = setTimeout(() => este.abort(), 8000);
      situacao.textContent = "Buscando o endereço…";
      cep.caixa.classList.add("buscando");
      let achado, falhou = false;
      try {
        const resposta = await fetch(L.urlCep(numero), { signal: este.signal, credentials: "omit", referrerPolicy: "no-referrer" });
        if (!resposta.ok) throw new Error("CEP " + resposta.status);
        achado = L.enderecoDoCep(await resposta.json());
      } catch { falhou = true; }
      clearTimeout(limite);
      if (pedido !== este || !cep.entrada.isConnected) return; // a pessoa já mudou o CEP ou saiu da tela
      cep.caixa.classList.remove("buscando");
      semCep.hidden = true;
      if (achado) {
        Object.entries(achado).forEach(([id, valor]) => {
          const { entrada } = campo(id);
          entrada.value = valor;
          entrada.dispatchEvent(new Event("input"));
        });
        animar(desenho, [{ transform: "none" }, { transform: "translateY(-12px)", offset: 0.4 }, { transform: "none" }], CALMO, { easing: "ease-in-out" });
        vibrar(12);
      }
      abrir();
      situacao.textContent = falhou ? "Não deu para buscar agora. Preencha o endereço abaixo."
        : !achado ? "Não achei esse CEP. Confira o número ou preencha o endereço abaixo."
          : achado.rua ? "Endereço encontrado. Falta o número." : "Cidade encontrada. Complete a rua e o bairro.";
      if (falhou) buscado = "";
      if (achado && document.activeElement === cep.entrada) campo(achado.rua ? "numero" : "rua").entrada.focus();
    });
  }

  /* Manequim: a malha só é baixada na ficha, e uma vez */
  let malha = null;
  function carregarMalha() {
    malha = malha || new Promise((pronto, falhou) => {
      const s = criar("script", { src: "../scripts/manequim-malha.js" });
      s.onload = () => pronto(window.Manequim.abrirMalha(window.ManequimMalha));
      s.onerror = () => { malha = null; falhou(new Error("malha")); };
      document.head.append(s);
    });
    return malha;
  }

  function montarLocais() {
    titulo.textContent = "Onde estão as suas estrias?";
    tela.classList.add("tela-locais");
    const palavra = textoAjuda("Toque no corpo ou deslize as listas. Direito é o seu lado direito.");
    const quadro = criar("canvas", { className: "manequim" });
    quadro.setAttribute("role", "img");
    quadro.setAttribute("aria-label", "Manequim em 3D. Para marcar sem tocar na imagem, use as listas do lado direito e do lado esquerdo.");
    const etiqueta = criar("span", { className: "etiqueta" });
    etiqueta.setAttribute("aria-hidden", "true");
    const cenario = criar("div", { className: "cenario carregando" }, quadro, etiqueta);
    const colunas = { d: "Direito", e: "Esquerdo" };
    for (const [lado, nome] of Object.entries(colunas)) {
      const itens = L.locaisDoLado(lado).map((l) => {
        const b = botao(l.curto, () => { const ligou = mudar(l.id, null, true); if (ligou) mostrar(l.id); }, "local");
        b.setAttribute("aria-label", l.nome);
        b.dataset.local = l.id;
        return b;
      });
      const rolo = criar("div", { className: "rolo" }, ...itens);
      const coluna = criar("div", { className: `coluna coluna-${lado}` }, criar("p", { textContent: nome }), rolo);
      coluna.setAttribute("role", "group");
      coluna.setAttribute("aria-label", `Lado ${nome.toLowerCase()} do corpo`);
      colunas[lado] = { coluna, rolo, itens };
      cenario.append(coluna);
    }
    const chips = criar("div", { className: "marcados" });
    const ler = criar("p", { className: "so-leitor" });
    ler.setAttribute("role", "status");
    let boneco = null;

    const lados = criar("div", { className: "lados" });
    lados.setAttribute("role", "group");
    lados.setAttribute("aria-label", "Lado do manequim");
    [["Frente", 0], ["Costas", Math.PI]].forEach(([nome, giro]) => lados.append(botao(nome, () => { vibrar(6); largar(); if (boneco) boneco.girarPara(giro); }, "lado")));
    const emLista = botao("Escolher em lista", abrirLista, "folha-acao"); // só aparece sem o 3D
    emLista.hidden = true;

    const nomeDe = (id) => L.gruposLocais([id])[0].texto;

    // De costas, o lado direito da pessoa passa para a direita da tela: as listas acompanham.
    let costas = false, volta = null, relogio = 0;
    function acompanhar(cosseno) {
      if (volta !== null || (costas ? cosseno < 0.2 : cosseno > -0.2)) return;
      costas = !costas;
      const trocar = () => cenario.classList.toggle("de-costas", costas);
      if (reduzido.matches) return trocar();
      cenario.classList.add("trocando");
      setTimeout(() => { trocar(); cenario.classList.remove("trocando"); }, 150);
    }
    // Marcou na lista algo que está atrás: o manequim vira, mostra e volta para onde estava.
    function largar() { clearTimeout(relogio); volta = null; }
    function mostrar(id) {
      if (!boneco) return;
      const { ponto, giro } = window.Manequim.ondeFica(boneco.malha, id);
      const agora = volta === null ? (boneco.deFrente() ? 0 : Math.PI) : null;
      if (giro === null || giro === agora) return boneco.marcar(r.locais, ponto);
      if (volta === null) volta = boneco.giro();
      clearTimeout(relogio);
      boneco.girarPara(giro, 600);
      setTimeout(() => { if (quadro.isConnected) boneco.marcar(r.locais, ponto); }, reduzido.matches ? 0 : 330);
      relogio = setTimeout(() => { boneco.girarPara(volta, 700); relogio = setTimeout(largar, 750); }, 2100);
    }

    function mudar(id, ponto, daLista) {
      r.locais = L.alternarLocal(r.locais, id);
      r.locaisDepois = false;
      const ligou = r.locais.includes(id);
      vibrar(ligou ? 12 : 6);
      guardar();
      aviso.textContent = "";
      ler.textContent = `${nomeDe(id)}: ${ligou ? "marcado" : "desmarcado"}`;
      if (boneco && !(daLista && ligou)) boneco.marcar(r.locais, ponto);
      listar();
      if (ligou) for (const { rolo, itens } of Object.values(colunas)) {
        const b = itens.find((x) => x.dataset.local === id);
        const cortado = b && (b.offsetTop < rolo.scrollTop + 6 || b.offsetTop + b.offsetHeight > rolo.scrollTop + rolo.clientHeight - 20);
        if (cortado) rolo.scrollTo({ top: b.offsetTop - (rolo.clientHeight - b.offsetHeight) / 2, behavior: reduzido.matches ? "auto" : "smooth" });
      }
      return ligou;
    }
    function listar() {
      const grupos = L.gruposLocais(r.locais);
      for (const { itens } of Object.values(colunas)) itens.forEach((b) => b.setAttribute("aria-pressed", String(r.locais.includes(b.dataset.local))));
      const tinha = new Set([...chips.children].map((c) => c.dataset.texto));
      chips.replaceChildren(...grupos.map((g) => {
        const b = botao(g.texto, () => { g.ids.forEach((id) => mudar(id)); }, "ficha marcado");
        b.setAttribute("aria-label", "Desmarcar " + g.texto);
        b.dataset.texto = g.texto;
        if (!tinha.has(g.texto)) requestAnimationFrame(() => { animar(b, [{ opacity: 0, transform: "scale(.92)" }, { opacity: 1, transform: "none" }], 220); chips.scrollTo({ left: b.offsetLeft - 22, behavior: reduzido.matches ? "auto" : "smooth" }); });
        return b;
      }));
      pessoal.textContent = grupos.length ? "Desmarcar tudo" : "Prefiro mostrar pessoalmente"; // um botão só, para nada mudar de lugar
    }

    function abrirLista() {
      const cabeca = criar("h2", { id: "gaveta-titulo", tabIndex: -1, textContent: "Onde tem estrias?" });
      gaveta.setAttribute("aria-labelledby", "gaveta-titulo");
      const linhas = L.LOCAIS.map((l) => {
        const opcoes = L.idsDoLocal(l).map((id) => {
          const b = botao(l.d ? (id.endsWith("-d") ? "Direito" : "Esquerdo") : "Marcar", () => b.setAttribute("aria-pressed", String(mudar(id))), "ficha");
          b.setAttribute("aria-label", nomeDe(id));
          b.setAttribute("aria-pressed", String(r.locais.includes(id)));
          return b;
        });
        return criar("div", { className: "lista-local" }, criar("span", { textContent: l.nome.replace(", dos dois lados", "") }), criar("div", {}, ...opcoes));
      });
      abrirGaveta([cabeca, ...linhas, criar("div", { className: "acoes" }, botao("Pronto", () => fecharGaveta()))]);
      cabeca.focus();
    }

    const ir = botao("Continuar", () => {
      if (L.locaisCompletos(r)) { vibrar(8); return seguir(); }
      avisar("Toque em pelo menos um lugar.", cenario);
    });
    const pessoal = botao("", () => {
      vibrar(8);
      if (r.locais.length) {
        r.locais = [];
        guardar();
        ler.textContent = "Tudo desmarcado";
        if (boneco) boneco.marcar([]);
        return listar();
      }
      r.locaisDepois = true;
      guardar();
      seguir();
    }, "folha-acao");
    listar();
    tela.append(titulo, palavra, cenario, chips, ler, acoes(ir, criar("div", { className: "controles" }, emLista, pessoal)));
    cenario.append(lados);

    function semManequim() {
      cenario.hidden = true;
      emLista.hidden = false;
      palavra.textContent = "Neste aparelho o manequim não abre. Escolha os lugares em lista.";
    }
    let some = 0;
    carregarMalha().then((m) => {
      if (!quadro.isConnected || quadro.closest(".saindo")) return;
      boneco = window.Manequim.criar({
        canvas: quadro, malha: m, calmo: reduzido.matches, marcados: r.locais, aoGirar: acompanhar, aoPegar: largar, aoFalhar: () => { if (quadro.isConnected && !quadro.closest(".saindo")) semManequim(); },
        aoTocar(id, ponto, x, y) {
          const ligou = mudar(id, ponto);
          etiqueta.textContent = ligou ? nomeDe(id) : "Desmarcado";
          const meia = etiqueta.offsetWidth / 2 + 6;
          etiqueta.style.left = `${Math.min(cenario.clientWidth - meia, Math.max(meia, x))}px`;
          etiqueta.style.top = `${Math.max(44, y - 26)}px`;
          etiqueta.getAnimations().forEach((a) => a.cancel());
          clearTimeout(some);
          etiqueta.classList.add("aparece");
          animar(etiqueta, [{ opacity: 0, transform: "translate(-50%, -70%) scale(.95)" }, { opacity: 1, transform: "translate(-50%, -100%)" }], 200);
          some = setTimeout(() => etiqueta.classList.remove("aparece"), 1300);
        },
      });
      cenario.classList.remove("carregando");
      if (!boneco) semManequim();
    }).catch(semManequim);
  }

  /* Cor das estrias: quatro amostras de pele. Aceita mais de uma. */
  function montarCores() {
    titulo.textContent = "De que cor elas estão?";
    tela.classList.add("tela-cores");
    const grade = criar("div", { className: "cores" }, ...L.CORES.map((c) => {
      const b = amostra(c, () => {
        r.cores = L.alternarLocal(r.cores, c.id);
        r.coresDepois = false;
        vibrar(r.cores.includes(c.id) ? 12 : 6);
        aviso.textContent = "";
        guardar();
        acender();
      });
      b.append(visto());
      b.dataset.entra = "";
      return b;
    }));
    grade.setAttribute("role", "group");
    grade.setAttribute("aria-labelledby", "titulo");
    const acender = () => [...grade.children].forEach((b) => b.setAttribute("aria-pressed", String(r.cores.includes(b.dataset.cor))));
    acender();
    const ir = botao("Continuar", () => {
      if (L.coresCompletas(r)) { vibrar(8); return seguir(); }
      avisar("Toque em uma cor, ou em Não sei dizer.", grade);
    });
    const naoSei = botao("Não sei dizer", () => { r.cores = []; r.coresDepois = true; vibrar(8); guardar(); seguir(); }, "folha-acao");
    tela.append(titulo, textoAjuda("Se tiver de mais de uma cor, marque todas."), grade, acoes(ir, naoSei));
  }

  // Imagem do manequim marcado, para o PDF. Se não der, o documento sai só com os nomes.
  async function figuraLocais() {
    if (TIPO !== "ficha" || !r.locais.length) return null;
    try { return window.Manequim.figura(await carregarMalha(), r.locais); } catch { return null; }
  }

  /* Pergunta de saúde: um cartão do baralho. Direita é sim, esquerda é não. */
  function montarPergunta(p, posicao) {
    titulo.textContent = p.texto;
    const anterior = r.saude[p.id];
    const carta = criar("article", { className: "carta" }, icone(p.id), titulo);
    if (p.ajuda) carta.append(textoAjuda(p.ajuda));
    if (anterior && anterior.valor) carta.append(criar("p", { className: "resposta-atual" }, "Sua resposta: ", criar("strong", { textContent: L.textoResposta(p, anterior) })));
    const selos = { sim: criar("span", { className: "selo selo-sim", textContent: "Sim" }), nao: criar("span", { className: "selo selo-nao", textContent: "Não" }) };
    Object.values(selos).forEach((s) => { s.setAttribute("aria-hidden", "true"); carta.append(s); });

    const restantes = Math.min(2, L.PERGUNTAS.length - 1 - posicao);
    const fundos = Array.from({ length: restantes }, (_, i) => {
      const f = criar("div", { className: "carta fundo fundo-" + (i + 1) });
      f.setAttribute("aria-hidden", "true");
      return f;
    }).reverse();

    const escolha = (valor, texto, classe) => {
      const b = botao(texto, () => { if (performance.now() - nasceu > 280) responder(valor); }, classe);
      b.setAttribute("aria-pressed", String(Boolean(anterior) && anterior.valor === valor));
      return b;
    };
    const dupla = criar("div", { className: "dupla" }, escolha("nao", "Não", "opcao"), escolha("sim", "Sim", "opcao"));
    dupla.setAttribute("role", "group");
    dupla.setAttribute("aria-labelledby", "titulo");
    const extras = [];
    if (p.reservada) extras.push(escolha("pessoalmente", "Prefiro contar pessoalmente", "folha-acao"));
    else if (posicao === 0 && !anterior) extras.push(criar("p", { className: "gesto", textContent: "Toque ou arraste o cartão para os lados" }));

    tela.classList.add("tela-carta");
    tela.append(criar("div", { className: "baralho" }, ...fundos, carta), acoes(dupla, ...extras));

    const selar = (dx) => {
      selos.sim.style.opacity = Math.min(1, Math.max(0, dx / 90));
      selos.nao.style.opacity = Math.min(1, Math.max(0, -dx / 90));
    };
    let convite = null;
    if (posicao === 0 && !anterior && !reduzido.matches) {
      convite = carta.animate([0, 16, -14, 0].map((x) => ({ transform: `translateX(${x}px) rotate(${x * 0.09}deg)` })), { duration: 1100, delay: 900, easing: "ease-in-out" });
    }
    const assentar = () => {
      const de = carta.style.transform;
      carta.style.transform = "";
      selar(0);
      if (de) animar(carta, [{ transform: de }, { transform: "none" }], CALMO);
    };
    arrastar(carta, {
      eixo: "x",
      mover: (dx, dy) => {
        if (convite) { convite.cancel(); convite = null; }
        carta.style.transform = `translate(${dx}px, ${dy * 0.12}px)` + (reduzido.matches ? "" : ` rotate(${dx * 0.045}deg)`);
        selar(dx);
      },
      soltar: (dx, v) => {
        const valor = L.decisaoArrasto(dx, v);
        if (valor) responder(valor); else assentar();
      },
    });

    function responder(valor) {
      if (convite) convite.cancel();
      vibrar(10);
      if (valor === "sim" && (p.detalhe || p.controlada)) {
        assentar();
        return abrirDetalhe(p, anterior, (resposta) => { r.saude[p.id] = resposta; selar(90); guardar(); seguir("sim"); });
      }
      r.saude[p.id] = { valor };
      selar(valor === "sim" ? 90 : valor === "nao" ? -90 : 0);
      guardar();
      seguir(valor);
    }
  }

  function abrirDetalhe(p, anterior, confirmar) {
    const rascunho = { ...(anterior && anterior.valor === "sim" ? anterior : {}), valor: "sim" };
    const cabeca = criar("h2", { id: "gaveta-titulo", tabIndex: -1, textContent: p.detalhe || "Está controlada?" });
    gaveta.setAttribute("aria-labelledby", "gaveta-titulo");
    const pronto = () => { aoFechar = () => confirmar(rascunho); fecharGaveta(); };

    if (p.controlada) {
      const opcao = (valor, texto) => {
        const b = botao(texto, () => { rascunho.controlada = valor; vibrar(8); b.parentNode.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); setTimeout(pronto, 140); }, "opcao");
        b.setAttribute("aria-pressed", String(rascunho.controlada === valor));
        return b;
      };
      const dupla = criar("div", { className: "opcoes" }, opcao("sim", "Sim, está controlada"), opcao("nao", "Não está controlada"));
      return abrirGaveta([cabeca, dupla]);
    }

    const campo = criar("textarea", { id: "detalhe", rows: 2, value: rascunho.detalhe || "" });
    campo.setAttribute("aria-labelledby", "gaveta-titulo");
    const erro = criar("p", { className: "erro" });
    erro.setAttribute("role", "status");
    const fichas = (p.sugestoes || []).map((s) => {
      const b = botao(s, () => {
        campo.value = rascunho.detalhe = L.alternarTrecho(campo.value, s);
        erro.textContent = "";
        vibrar(6);
        acender();
      }, "ficha");
      return b;
    });
    const acender = () => fichas.forEach((b) => b.setAttribute("aria-pressed", String(L.temTrecho(campo.value, b.textContent))));
    campo.addEventListener("input", () => { rascunho.detalhe = campo.value; erro.textContent = ""; acender(); });
    acender();
    abrirGaveta([
      cabeca,
      ...(fichas.length ? [criar("div", { className: "fichas" }, ...fichas)] : []),
      campo,
      erro,
      botao("Confirmar", () => {
        if (L.perguntaCompleta(p, rascunho)) return pronto();
        erro.textContent = fichas.length ? "Toque em uma opção ou escreva." : "Escreva para continuar.";
        vibrar([12, 50, 12]);
        tremer(campo);
        campo.focus();
      }),
    ]);
    // Com sugestões, o teclado espera: ele cobriria as opções.
    if (!fichas.length) campo.focus(); else cabeca.focus();
  }

  function montarObservacao() {
    titulo.textContent = "Quer contar mais alguma coisa?";
    const campo = criar("textarea", { rows: 5, value: r.observacao || "", placeholder: "Escreva aqui, se quiser" });
    campo.setAttribute("aria-labelledby", "titulo");
    const ir = botao("", () => { vibrar(8); seguir(); });
    const nomear = () => { ir.textContent = campo.value.trim() ? "Continuar" : "Não, pode seguir"; };
    campo.addEventListener("input", () => { r.observacao = campo.value; guardar(); nomear(); });
    nomear();
    tela.append(icone("observacao"), titulo, campo, acoes(ir));
  }

  function montarConferencia() {
    titulo.textContent = "Confira suas respostas";
    const linha = (rotulo, valor, id) => {
      const b = botao("", () => { vibrar(6); retornar = indice("conferir"); mostrar(indice(id)); }, "linha");
      b.append(criar("span", { textContent: rotulo }), criar("strong", { textContent: valor.replace(/(\d)-(\d)/g, "$1\u2011$2") })); // telefone e CEP não quebram no hífen
      b.dataset.entra = "";
      return b;
    };
    const grupo = (nome, linhas) => criar("section", { className: "grupo" }, criar("h2", { textContent: nome }), ...linhas);
    const daPergunta = (p) => linha(p.texto, L.textoResposta(p, r.saude[p.id]), p.id);
    const conversar = L.paraConversar(r.saude);
    const semResposta = L.PERGUNTAS.filter((p) => !r.saude[p.id]);
    const negativas = L.PERGUNTAS.filter((p) => (r.saude[p.id] || {}).valor === "nao");

    tela.append(titulo, textoAjuda("Toque em uma resposta para mudar."));
    tela.append(grupo("Você", [
      linha("Seus dados", r.nome ? `${r.nome}, ${r.telefone || ""}` : "Falta preencher", "dados"),
      linha("Endereço", L.enderecoCompleto(r) || "Falta preencher", "endereco"),
      linha("Onde tem estrias", L.textoLocais(r), "locais"),
      linha("Cor das estrias", L.textoCores(r), "cores"),
    ]));
    if (conversar.length || semResposta.length) tela.append(grupo("Para conversar com a Priscila", [...semResposta, ...conversar].map(daPergunta)));
    if (negativas.length) {
      const todas = negativas.length === L.PERGUNTAS.length;
      const dobra = criar("details", { className: "grupo" }, criar("summary", { textContent: todas ? "Você respondeu não em todas" : `Você respondeu não em ${negativas.length}` }), ...negativas.map(daPergunta));
      dobra.dataset.entra = "";
      dobra.querySelectorAll("[data-entra]").forEach((el) => el.removeAttribute("data-entra"));
      dobra.addEventListener("toggle", () => {
        if (dobra.open) [...dobra.querySelectorAll(".linha")].forEach((el, i) => animar(el, [{ opacity: 0, transform: "translateY(-8px)" }, { opacity: 1, transform: "none" }], 240, { delay: Math.min(i * 25, 250) }));
      });
      tela.append(dobra);
    }
    if ((r.observacao || "").trim()) tela.append(grupo("Seu recado", [linha("Quer contar mais alguma coisa?", r.observacao.trim(), "observacao")]));
    tela.append(acoes(botao("Está tudo certo", () => { if (conferirTudo()) { vibrar(8); seguir(); } })));
  }

  // Leva à primeira tela incompleta, se houver (por exemplo, depois de usar o voltar do celular).
  function conferirTudo(retomando) {
    const incompleto = (campos) => L.validarCampos(campos, r, new Date()).length > 0;
    const falta = TIPO === "ficha"
      ? (incompleto(L.CAMPOS_DADOS) ? "dados" : incompleto(L.CAMPOS_ENDERECO) ? "endereco" : !L.locaisCompletos(r) ? "locais" : !L.coresCompletas(r) ? "cores" : (L.PERGUNTAS.find((p) => !L.perguntaCompleta(p, r.saude[p.id])) || {}).id)
      : (!L.termosLidos(r) ? "termos" : !L.IMAGEM[r.imagem] ? "imagem" : incompleto(L.CAMPOS_AUTORIZACAO) ? "dados" : undefined);
    const fim = indice(TIPO === "ficha" ? "conferir" : "assinar");
    if (retomando) { mostrar(falta ? indice(falta) : fim); return false; }
    if (!falta) return true;
    retornar = fim;
    mostrar(indice(falta));
    aviso.textContent = "Falta completar esta parte.";
    return false;
  }

  function marcar(texto, valor, mudar) {
    const caixa = criar("input", { type: "checkbox", checked: Boolean(valor) });
    caixa.addEventListener("change", () => { vibrar(8); mudar(caixa.checked); aviso.textContent = ""; });
    const el = criar("label", { className: "marcar" }, criar("span", { className: "caixinha" }, caixa, visto()), criar("span", { textContent: texto }));
    el.dataset.entra = "";
    return el;
  }

  /* Cada termo é confirmado com um toque: a leitura acontece, em vez de um aceite único no fim */
  function montarTermos() {
    titulo.textContent = "Leia com calma";
    const contar = () => {
      const faltam = L.TERMOS.length - L.TERMOS.filter((_, i) => r.lidos[i]).length;
      ir.textContent = faltam ? (faltam === 1 ? "Falta 1 item" : `Faltam ${faltam} itens`) : "Concordo com tudo";
      ir.classList.toggle("espera", faltam > 0);
    };
    const itens = L.TERMOS.map((t, i) => marcar(t, r.lidos[i], (v) => { r.lidos[i] = v; guardar(); contar(); }));
    const ir = botao("", () => {
      if (L.termosLidos(r)) { vibrar(8); return seguir(); }
      const alvo = itens[L.TERMOS.findIndex((_, i) => !r.lidos[i])];
      alvo.scrollIntoView({ block: "center", behavior: reduzido.matches ? "auto" : "smooth" });
      avisar("Toque em cada item depois de ler.", alvo);
    });
    contar();
    tela.append(titulo, textoAjuda("Toque em cada item depois de ler. Se algo não ficou claro, pergunte para a Priscila antes de continuar."), criar("div", { className: "lista-marcar" }, ...itens), acoes(ir));
  }

  function montarImagem() {
    titulo.textContent = "Uso da sua imagem";
    const opcoes = criar("div", { className: "opcoes" }, ...[["nao", "Não autorizo"], ["sim", "Autorizo"]].map(([id, texto]) => {
      const b = botao(texto, () => {
        if (performance.now() - nasceu < 280) return;
        r.imagem = id;
        vibrar(10);
        guardar();
        opcoes.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        setTimeout(seguir, 260);
      }, "opcao");
      b.setAttribute("aria-pressed", String(r.imagem === id));
      return b;
    }));
    opcoes.setAttribute("role", "group");
    opcoes.setAttribute("aria-labelledby", "titulo");
    tela.append(icone("imagem"), titulo, criar("p", { className: "pergunta-imagem", textContent: L.IMAGEM.texto }), textoAjuda(L.IMAGEM.ajuda), acoes(opcoes));
  }

  /* Assinatura com o dedo, ou com o nome digitado para quem não consegue desenhar */
  function montarAssinatura(declaracoes) {
    const menor = L.menorDeIdade(r, new Date());
    titulo.textContent = menor ? "Assinatura do responsável" : "Sua assinatura";
    const aceites = (declaracoes || []).map(() => false);
    const marcas = (declaracoes || []).map((t, i) => marcar(t, false, (v) => { aceites[i] = v; }));

    let tracos = [];
    let digitando = false;
    const quadro = criar("canvas", { className: "assinatura" });
    quadro.setAttribute("role", "img");
    quadro.setAttribute("aria-label", "Espaço para assinar com o dedo");
    const convite = criar("p", { className: "assinatura-convite", textContent: "Assine aqui com o dedo" });
    const moldura = criar("div", { className: "moldura" }, quadro, convite);
    const nome = criar("input", { type: "text", id: "nome-assinatura", autocomplete: "off" });
    const areaNome = criar("div", { className: "campo", hidden: true }, criar("label", { htmlFor: nome.id, textContent: "Escreva o nome completo de quem assina" }), nome);
    const trocar = botao("Prefiro digitar meu nome", () => {
      digitando = !digitando;
      moldura.hidden = desfazer.hidden = digitando;
      areaNome.hidden = !digitando;
      trocar.textContent = digitando ? "Prefiro assinar com o dedo" : "Prefiro digitar meu nome";
      aviso.textContent = "";
      if (digitando) nome.focus(); else preparar();
    }, "folha-acao");
    const desfazer = botao("Desfazer", () => { tracos.pop(); vibrar(6); desenhar(); }, "folha-acao");

    const pincel = quadro.getContext("2d");
    let medida = { largura: 0, altura: 0 };
    function preparar() {
      const largura = quadro.clientWidth, altura = quadro.clientHeight;
      if (!largura) return;
      if (medida.largura && medida.largura !== largura) {
        const e = largura / medida.largura;
        tracos = tracos.map((t) => t.map(([x, y]) => [x * e, y * e]));
      }
      medida = { largura, altura };
      const dpr = devicePixelRatio || 1;
      quadro.width = largura * dpr;
      quadro.height = altura * dpr;
      pincel.scale(dpr, dpr);
      desenhar();
    }
    function desenhar() {
      pincel.clearRect(0, 0, medida.largura, medida.altura);
      Object.assign(pincel, { strokeStyle: "#5a3e36", lineWidth: 2.6, lineCap: "round", lineJoin: "round" });
      tracos.forEach((t) => pincel.stroke(new Path2D(L.tracoSuave(t))));
      convite.classList.toggle("some", tracos.length > 0);
      desfazer.disabled = !tracos.length;
    }
    const ponto = (e) => {
      const c = quadro.getBoundingClientRect();
      const limite = (v, max) => Math.round(Math.min(max, Math.max(0, v)) * 10) / 10;
      return [limite(e.clientX - c.left, c.width), limite(e.clientY - c.top, c.height)];
    };
    let dedo = null;
    quadro.addEventListener("pointerdown", (e) => {
      if (dedo !== null) return;
      e.preventDefault();
      dedo = e.pointerId;
      try { quadro.setPointerCapture(dedo); } catch { /* sem captura, o traço termina ao sair */ }
      tracos.push([ponto(e)]);
      aviso.textContent = "";
      desenhar();
    });
    quadro.addEventListener("pointermove", (e) => {
      if (e.pointerId !== dedo) return;
      const eventos = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      tracos.at(-1).push(...(eventos.length ? eventos : [e]).map(ponto));
      desenhar();
    });
    ["pointerup", "pointercancel"].forEach((ev) => quadro.addEventListener(ev, (e) => { if (e.pointerId === dedo) dedo = null; }));

    tela.append(titulo, ...marcas, moldura, areaNome, criar("div", { className: "assinatura-acoes" }, desfazer, trocar), acoes(botao("Assinar e criar o PDF", async (e) => {
      const falta = aceites.indexOf(false);
      if (falta >= 0) return avisar("Marque as duas declarações para assinar.", marcas[falta]);
      const riscado = tracos.reduce((s, t) => s + t.reduce((d, p, i) => (i ? d + Math.hypot(p[0] - t[i - 1][0], p[1] - t[i - 1][1]) : 0), 0), 0);
      if (digitando && nome.value.trim().split(/\s+/).length < 2) return avisar("Escreva nome e sobrenome.", nome);
      if (!digitando && riscado < 60) return avisar("Falta a sua assinatura.", moldura);
      if (!conferirTudo()) return;
      e.currentTarget.disabled = true; // um toque só: a imagem do manequim leva um instante
      const agora = new Date();
      const figura = await figuraLocais();
      assinado = digitando ? { digitada: nome.value.trim() } : { tracos, ...medida };
      const doc = TIPO === "ficha" ? L.documentoFicha(r, assinado, agora, figura) : L.documentoAutorizacao(r, assinado, agora);
      arquivo = new File([window.Pdf.criarPdf(doc)], L.nomeArquivo(TIPO, r.nome, agora), { type: "application/pdf" });
      vibrar([10, 40, 18]);
      mostrar(indice("fim"));
    })));
    preparar();
    const ajustar = () => (quadro.isConnected ? preparar() : removeEventListener("resize", ajustar));
    addEventListener("resize", ajustar);
  }

  /* Miniatura do documento: a assinatura da pessoa é refeita, traço por traço */
  function montarPapel() {
    const papel = criar("div", { className: "papel" },
      criar("p", { className: "papel-nome", textContent: "Priscila Viegas" }),
      criar("p", { className: "papel-titulo", textContent: TIPO === "ficha" ? "Ficha de saúde" : "Autorização do tratamento" }),
      criar("div", { className: "papel-linhas" }, ...Array.from({ length: 5 }, () => criar("i"))));
    papel.setAttribute("aria-hidden", "true");
    if (assinado.digitada) {
      const t = criar("p", { className: "papel-assinatura", textContent: assinado.digitada });
      papel.append(t);
      animar(t, [{ clipPath: "inset(0 100% 0 0)", opacity: 1 }, { clipPath: "inset(0 0 0 0)", opacity: 1 }], 900, { delay: 500, easing: "ease-in-out" });
    } else {
      const desenho = svg(`0 0 ${assinado.largura} ${assinado.altura}`, [], "papel-assinatura");
      let espera = 500;
      assinado.tracos.forEach((t) => {
        const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
        p.setAttribute("d", L.tracoSuave(t));
        p.setAttribute("pathLength", "1");
        desenho.append(p);
        const tempo = Math.min(700, Math.max(120, (1100 * t.length) / assinado.tracos.reduce((s, x) => s + x.length, 0)));
        if (!reduzido.matches) p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: tempo, delay: espera, easing: "ease-in-out", fill: "backwards" });
        espera += tempo;
      });
      papel.append(desenho);
    }
    const carimbo = criar("span", { className: "carimbo", hidden: true }, visto());
    papel.append(carimbo);
    return { papel, carimbar: () => { if (carimbo.hidden) { carimbo.hidden = false; animar(carimbo, [{ opacity: 0, transform: "scale(.9)" }, { opacity: 1, transform: "none" }], NORMAL); } vibrar(14); } };
  }

  /* Envio: o menu de compartilhar do celular leva o PDF; o link do WhatsApp sozinho não anexa arquivo */
  function montarFim() {
    const primeiro = L.primeiroNome(r.nome);
    titulo.textContent = primeiro ? `Assinado, ${primeiro}` : "Documento assinado";
    const podeCompartilhar = Boolean(navigator.canShare && navigator.canShare({ files: [arquivo] }));
    const { papel, carimbar } = montarPapel();

    const baixar = () => {
      const url = URL.createObjectURL(arquivo);
      const a = criar("a", { href: url, download: arquivo.name });
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      aviso.textContent = "PDF baixado. Agora anexe na conversa com a Priscila.";
      carimbar();
    };
    const principais = podeCompartilhar
      ? [
          botao("Enviar para a Priscila", async () => {
            try { await navigator.share({ files: [arquivo], title: arquivo.name }); aviso.textContent = "Confira na conversa se o PDF chegou."; carimbar(); }
            catch (e) { if (e.name !== "AbortError") avisar("Não deu para abrir o envio. Baixe o PDF e anexe na conversa."); }
          }),
          botao("Baixar o PDF", baixar, "botao botao-largo botao-claro"),
        ]
      : [
          botao("Baixar o PDF", baixar),
          criar("a", { className: "botao botao-largo botao-claro", href: L.linkAviso(TIPO), target: "_blank", rel: "noopener", textContent: "Abrir a conversa no WhatsApp" }),
        ];
    tela.classList.add("tela-fim");
    tela.append(
      papel,
      titulo,
      textoAjuda(podeCompartilhar
        ? "Falta enviar. Toque no botão, escolha o WhatsApp e depois a conversa com a Priscila."
        : "Falta enviar. Baixe o PDF e anexe na conversa com a Priscila."),
      acoes(...principais),
      criar("div", { className: "apagar" },
        criar("p", { textContent: "Depois de enviar, apague as respostas deste aparelho. O PDF baixado continua com você." }),
        botao("Apagar e voltar ao site", () => { sessionStorage.removeItem(CHAVE); location.href = "../"; }, "folha-acao"))
    );
  }

  // Quem recarrega a página volta para onde estava. Uma carta precisa do baralho montado do zero.
  history.replaceState({ passo: atual }, "");
  if (TIPO === "ficha") addEventListener("load", () => setTimeout(() => carregarMalha().catch(() => {}), 600));
  mostrar(atual, { empilhar: false });
})();
