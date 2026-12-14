/* Interações das seções abaixo da estante. Não dependem do 3D. */
(function () {
  const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
  const L = window.HomeLogic, calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!L) return;
  addEventListener("load", () => setTimeout(() => document.documentElement.classList.add("suave"), 600));
  const aoVer = (el, fn, quanto) => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); fn(); } }, { threshold: quanto });
    o.observe(el);
  };

  /* ---------- Rebobine ---------- */
  const tv = $("#tv"), pos = $("#fita-pos"), bt = $("#rebobinar"), tela = $(".tela"), perguntas = $$("#perguntas button");
  let anima = 0, parar = 0, mexeu = false;
  function posicao(v) {
    pos.value = v; tv.style.setProperty("--x", v + "%");
    const novo = v >= 50;
    $("#visor").textContent = novo ? "Site novo" : "Site antigo";
    $("span", bt).textContent = novo ? "Rebobinar" : "Avançar"; bt.classList.toggle("tocar", !novo);
    perguntas.forEach((b) => { const s = $("span", b); s.textContent = novo ? s.dataset.depois : s.dataset.antes; b.classList.toggle("ruim", !novo); });
  }
  function correr(ate, ms = 1500) {
    cancelAnimationFrame(anima);
    if (calmo) return posicao(ate);
    const de = +pos.value, t0 = performance.now(); tv.classList.add("rodando");
    anima = requestAnimationFrame(function q(t) {
      const k = Math.max(0, Math.min(1, (t - t0) / ms)), e = k * k * (3 - 2 * k);
      posicao(de + (ate - de) * e);
      if (k < 1) anima = requestAnimationFrame(q); else tv.classList.remove("rodando");
    });
  }
  pos.addEventListener("input", () => {
    mexeu = true; cancelAnimationFrame(anima); posicao(+pos.value); tv.classList.add("rodando");
    clearTimeout(parar); parar = setTimeout(() => tv.classList.remove("rodando"), 260);
  });
  bt.addEventListener("click", () => { mexeu = true; correr(+pos.value >= 50 ? 0 : 100); });
  perguntas.forEach((b, i) => b.addEventListener("click", () => { tela.dataset.aba = i; perguntas.forEach((x) => x.setAttribute("aria-pressed", String(x === b))); }));
  if (!calmo) { posicao(0); aoVer(tela, () => setTimeout(() => { if (!mexeu) correr(100, 2200); }, 700), .5); }

  /* ---------- Gravação ---------- */
  const passos = $$("#passos li"), lista = $("#passos"), re = $("#rolo-e"), rd = $("#rolo-d"), ee = $("#eixo-e"), ed = $("#eixo-d");
  let pedido = false;
  function gravar() {
    pedido = false;
    const r = lista.getBoundingClientRect(), alvo = innerHeight * (innerWidth < 900 ? .5 : .62), p = Math.max(0, Math.min(1, (alvo - r.top) / r.height));
    /* A área de fita é constante: o que sai de um rolo entra no outro. */
    const a = 92 * 92, b = 40 * 40;
    re.setAttribute("r", Math.sqrt(a + (b - a) * p).toFixed(1)); rd.setAttribute("r", Math.sqrt(b + (a - b) * p).toFixed(1));
    if (!calmo) { ee.setAttribute("transform", `rotate(${-p * 900} 168 193)`); ed.setAttribute("transform", `rotate(${-p * 1080} 392 193)`); }
    let atual = -1; passos.forEach((li, i) => { if (li.getBoundingClientRect().top < alvo) atual = i; });
    passos.forEach((li, i) => li.classList.toggle("agora", i === atual));
  }
  const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(gravar); } };
  addEventListener("scroll", pedir, { passive: true }); addEventListener("resize", pedir); gravar();

  /* ---------- Carteirinha ---------- */
  const PERGUNTAS = [
    { q: "Quem abre seu site ou perfil entende em segundos o que você faz?", fix: "Deixar claro logo no início o que o negócio faz" },
    { q: "Dá para ver trabalhos, fotos ou exemplos reais?", fix: "Mostrar trabalhos reais com contexto" },
    { q: "O botão para falar com você está sempre fácil de achar no celular?", fix: "Facilitar o contato no celular" },
    { q: "Endereço, horário ou região atendida estão atualizados?", fix: "Atualizar endereço, horário ou região" },
    { q: "Quem procura seu nome no Google encontra você?", fix: "Organizar a presença no Google" },
  ];
  const teste = $("#teste"), carimbos = $$("#carimbos i"), carteira = $("#carteira");
  let respostas = [];
  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt) n.textContent = txt; return n; };
  const botao = (txt, cls, fn) => { const b = el("button", cls, txt); b.type = "button"; b.addEventListener("click", fn); return b; };
  const focar = () => { const n = $(".pergunta", teste); n.tabIndex = -1; n.focus({ preventScroll: true }); };
  function perguntar() {
    const i = respostas.length;
    if (i >= PERGUNTAS.length) return resultado();
    const r = el("div", "respostas");
    const responder = (v) => () => { carimbos[i].classList.add(v ? "sim" : "nao"); respostas.push(v); perguntar(); focar(); };
    r.append(botao("Sim", "bt bt-noite", responder(true)), botao("Ainda não", "bt", responder(false)));
    teste.replaceChildren(el("p", "andamento", `Pergunta ${i + 1} de ${PERGUNTAS.length}`), el("p", "pergunta", PERGUNTAS[i].q), r);
  }
  function resultado() {
    const { pending, title } = L.checkResult(PERGUNTAS, respostas);
    const titulo = el("p", "pergunta", title); titulo.style.minHeight = "0";
    const ul = el("ul"); pending.forEach((p) => ul.append(el("li", "", p.fix)));
    const meio = pending.length ? ul : el("p", "sub", "Mesmo assim, posso dar uma olhada e confirmar com você.");
    const a = el("a", "bt bt-noite", "Quero minha Primeira Impressão Digital");
    a.href = L.whatsappUrl(L.checkMessage(pending)); a.target = "_blank"; a.rel = "noopener";
    if (!pending.length) a.style.marginTop = "20px";
    const div = el("div");
    div.append(botao("Refazer o teste", "refazer", () => { respostas = []; carimbos.forEach((c) => c.classList.remove("sim", "nao")); perguntar(); focar(); }));
    teste.replaceChildren(el("p", "andamento", "Carteirinha completa"), titulo, meio, a, div);
  }
  perguntar();
  if (!calmo && matchMedia("(hover: hover)").matches) $("#analise").addEventListener("pointermove", (e) => {
    const r = carteira.getBoundingClientRect();
    carteira.style.setProperty("--ry", ((e.clientX - r.left - r.width / 2) / innerWidth * 26).toFixed(1) + "deg");
    carteira.style.setProperty("--rx", (-(e.clientY - r.top - r.height / 2) / innerHeight * 18).toFixed(1) + "deg");
  });

  /* ---------- O nome do visitante acompanha a loja inteira ---------- */
  const casNome = $("#cas-nome"), fimNome = $("#fim-nome");
  function nomear(nome) {
    const n = nome || "Seu negócio";
    $("#cart-nome").textContent = fimNome.textContent = casNome.textContent = n;
    casNome.removeAttribute("textLength"); casNome.removeAttribute("lengthAdjust");
    if (n.length > 20) { casNome.setAttribute("textLength", "460"); casNome.setAttribute("lengthAdjust", "spacingAndGlyphs"); }
    $("#fim-cta").href = L.whatsappUrl(nome ? `Oi, Marcos! Quero que ${nome} seja o próximo lançamento da locadora. Podemos conversar sobre um site?` : "Oi, Marcos! Quero conversar sobre um site para o meu negócio.");
  }
  document.addEventListener("nome-do-negocio", (e) => nomear(e.detail));
  if (!calmo) aoVer(fimNome, () => fimNome.classList.add("acende"), .6);

  /* ---------- Botão fixo no celular: some onde já existe outro convite ---------- */
  const doca = $("#doca"), vistos = new Set([$("#loja")]);
  const o = new IntersectionObserver((es) => {
    es.forEach((e) => (e.isIntersecting ? vistos.add(e.target) : vistos.delete(e.target)));
    doca.classList.toggle("mostra", !vistos.size);
  });
  [$("#loja"), $("#analise"), $("#fim"), tv].forEach((n) => o.observe(n));
})();
