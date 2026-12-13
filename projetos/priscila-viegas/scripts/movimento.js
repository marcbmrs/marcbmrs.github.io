// Movimento da página inicial, pensado primeiro para o dedo. Com "reduzir movimento" ligado, tudo aparece pronto e parado.
(function () {
  const $ = (s, b = document) => b.querySelector(s);
  const $$ = (s, b = document) => [...b.querySelectorAll(s)];
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const criar = (tag, props = {}, ...filhos) => { const el = Object.assign(document.createElement(tag), props); el.append(...filhos); return el; };
  const limite = (v, a, b) => Math.min(b, Math.max(a, v));

  /* Aparecer ao entrar na tela, uma vez */
  const chegada = new IntersectionObserver((itens) => itens.forEach((i) => {
    if (!i.isIntersecting) return;
    i.target.classList.add(i.target.matches(".fio") ? "desenhado" : "chegou");
    chegada.unobserve(i.target);
  }), { rootMargin: "0px 0px -12% 0px" });
  $$(".fio, [data-surge]").forEach((el) => chegada.observe(el));

  /* Fio com conta: a conta anda sobre a curva conforme o progresso */
  function fioComConta(caixa) {
    const linha = $(".base", caixa), conta = $(".gota", caixa);
    const total = linha.getTotalLength();
    const alturas = Array.from({ length: 61 }, (_, i) => linha.getPointAtLength((total * i) / 60).y / 24);
    return (p) => {
      caixa.style.setProperty("--feito", p);
      conta.style.top = alturas[Math.round(p * 60)] * 100 + "%";
    };
  }
  const andarTopo = fioComConta($(".topo-fio"));

  /* Fio vivo: uma corda calma. O dedo empurra, a rolagem embala, e ela volta ao lugar. */
  const N = 48;
  function fioVivo(secao) {
    const fio = $(".fio path", secao), svg = fio.ownerSVGElement, fundo = $(".borda:not(.fio) path", secao);
    const total = fio.getTotalLength();
    const base = Array.from({ length: N + 1 }, (_, i) => fio.getPointAtLength((total * i) / N));
    const desvio = new Float32Array(N + 1), vel = new Float32Array(N + 1);
    let quadro = 0, antes = null, unidade = 1; // unidades do desenho por pixel de altura
    const medir = () => { unidade = svg.viewBox.baseVal.height / Math.max(1, svg.getBoundingClientRect().height); };
    medir();
    addEventListener("resize", medir);
    const desenhar = () => {
      let d = `M${base[0].x} ${base[0].y + desvio[0]}`;
      for (let i = 1; i < N; i++) {
        const a = base[i], b = base[i + 1];
        d += `Q${a.x.toFixed(1)} ${(a.y + desvio[i]).toFixed(1)} ${((a.x + b.x) / 2).toFixed(1)} ${((a.y + desvio[i] + b.y + desvio[i + 1]) / 2).toFixed(1)}`;
      }
      d += `L${base[N].x} ${base[N].y + desvio[N]}`;
      fio.setAttribute("d", d);
      if (fundo) fundo.setAttribute("d", d + "V620H-10Z");
    };
    const passo = () => {
      quadro = 0;
      let energia = 0;
      for (let volta = 0; volta < 2; volta++) {
        for (let i = 0; i <= N; i++) {
          const e = desvio[Math.max(0, i - 1)], f = desvio[Math.min(N, i + 1)];
          vel[i] = (vel[i] + (e + f - 2 * desvio[i]) * 0.16 - desvio[i] * 0.006) * 0.972;
        }
        for (let i = 0; i <= N; i++) { desvio[i] = limite(desvio[i] + vel[i], -22 * unidade, 22 * unidade); energia += (Math.abs(vel[i]) + Math.abs(desvio[i]) * 0.05) / unidade; }
      }
      if (energia < 0.3) { desvio.fill(0); vel.fill(0); } else pedir();
      desenhar();
    };
    const pedir = () => { if (!quadro) quadro = requestAnimationFrame(passo); };
    function tocar(x, y) {
      const c = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal;
      const px = ((x - c.left) / c.width) * vb.width, py = ((y - c.top) / c.height) * vb.height;
      const i = limite(Math.round(((px - base[0].x) / (base[N].x - base[0].x)) * N), 0, N);
      const perto = Math.abs(((py - base[i].y) / vb.height) * c.height) < 54;
      if (antes && perto) {
        const forca = limite(((py - antes.py) || (px - antes.px) * 0.12) * 0.5, -8 * unidade, 8 * unidade);
        for (let k = -6; k <= 6; k++) if (i + k >= 0 && i + k <= N) vel[i + k] += forca * Math.exp(-(k * k) / 9);
        pedir();
      }
      antes = { px, py };
    }
    secao.addEventListener("touchmove", (e) => tocar(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    secao.addEventListener("touchend", () => { antes = null; }, { passive: true });
    secao.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") tocar(e.clientX, e.clientY); });
    secao.addEventListener("pointerleave", () => { antes = null; });
    return (dy) => {
      const c = svg.getBoundingClientRect();
      if (c.bottom < 0 || c.top > innerHeight) return;
      for (let i = 0; i <= N; i++) vel[i] += limite(dy, -60, 60) * 0.011 * unidade * Math.sin((i / N) * Math.PI * 3);
      pedir();
    };
  }
  const embalar = calmo ? [] : $$("[data-fio-vivo]").map(fioVivo);

  /* A história se acende palavra por palavra, no ritmo da leitura */
  const historia = $("[data-acende]");
  let palavras = [];
  if (!calmo) {
    $$("p", historia).forEach((p) => {
      p.replaceChildren(...p.textContent.split(/(\s+)/).map((t) => (t.trim() ? criar("span", { className: "palavra", textContent: t }) : t)));
    });
    const medir = () => {
      const c = historia.getBoundingClientRect();
      palavras = $$(".palavra:not(.acesa)", historia).map((el) => { const q = el.getBoundingClientRect(); return { el, onde: q.top - c.top + ((q.left - c.left) / c.width) * q.height }; });
    };
    medir();
    addEventListener("resize", medir);
    document.fonts.ready.then(medir);
  }
  function acender() {
    if (!palavras.length) return;
    const linha = innerHeight * 0.74 - historia.getBoundingClientRect().top;
    palavras = palavras.filter((p) => { if (p.onde > linha) return true; p.el.classList.add("acesa"); return false; });
  }

  /* Tudo o que acompanha a rolagem, num quadro só */
  const foto = $(".abertura-foto img"), heroi = $(".abertura h1 em");
  let pedido = false, ultimo = scrollY;
  function rolar() {
    pedido = false;
    const y = scrollY, dy = y - ultimo;
    ultimo = y;
    andarTopo(limite(y / Math.max(1, document.documentElement.scrollHeight - innerHeight), 0, 1));
    if (calmo) return;
    embalar.forEach((f) => f(dy));
    acender();
    if (y < innerHeight * 1.2) {
      foto.style.transform = `translateY(${(y * 0.07).toFixed(1)}px)`;
      heroi.style.transform = `translateX(${(-y * 0.06).toFixed(1)}px)`;
    }
  }
  const pedirRolar = () => { if (!pedido) { pedido = true; requestAnimationFrame(rolar); } };
  addEventListener("scroll", pedirRolar, { passive: true });
  addEventListener("resize", pedirRolar);
  rolar();

  /* Pele: arrastar em qualquer ponto muda a idade da estria */
  const pele = $("[data-pele]"), tempo = $("#tempo");
  const porTempo = (v) => { tempo.value = v; tempo.dispatchEvent(new Event("input")); };
  let mexeu = false, pega = null;
  tempo.addEventListener("pointerdown", () => { mexeu = true; });
  tempo.addEventListener("keydown", () => { mexeu = true; });
  pele.addEventListener("pointerdown", (e) => { mexeu = true; pega = { x: e.clientX, v: Number(tempo.value) }; pele.setPointerCapture(e.pointerId); });
  pele.addEventListener("pointermove", (e) => { if (pega) porTempo(limite(pega.v + ((e.clientX - pega.x) / pele.clientWidth) * 130, 0, 100)); });
  ["pointerup", "pointercancel"].forEach((t) => pele.addEventListener(t, () => { pega = null; }));
  // Um convite: ao chegar, ela se mexe sozinha uma vez.
  if (!calmo) new IntersectionObserver((itens, vigia) => {
    if (!itens[0].isIntersecting) return;
    vigia.disconnect();
    const inicio = performance.now() + 500;
    requestAnimationFrame(function ir(agora) {
      if (mexeu) return;
      const t = limite((agora - inicio) / 2400, 0, 1);
      porTempo(Math.sin(t * Math.PI) ** 2 * 46);
      if (t < 1) requestAnimationFrame(ir);
    });
  }, { threshold: 0.7 }).observe(pele);

  /* Passos: cartões que deslizam, com a conta andando junto */
  const trilho = $("[data-passos]"), cartoes = [...trilho.children];
  const andarPassos = fioComConta($(".passos-fio"));
  let lendo = false;
  function verPassos() {
    lendo = false;
    const sobra = trilho.scrollWidth - trilho.clientWidth;
    const p = sobra > 4 ? limite(trilho.scrollLeft / sobra, 0, 1) : 1;
    andarPassos(0.04 + p * 0.92);
    const atual = Math.round(p * (cartoes.length - 1));
    cartoes.forEach((li, i) => li.classList.toggle("ativo", sobra <= 4 || i === atual));
  }
  const pedirPassos = () => { if (!lendo) { lendo = true; requestAnimationFrame(verPassos); } };
  trilho.addEventListener("scroll", pedirPassos, { passive: true });
  addEventListener("resize", pedirPassos);
  cartoes.forEach((li) => li.addEventListener("click", (e) => {
    if (li.classList.contains("ativo") || e.target.closest("a")) return;
    trilho.scrollTo({ left: li.offsetLeft - (trilho.clientWidth - li.offsetWidth) / 2, behavior: calmo ? "auto" : "smooth" });
  }));
  new IntersectionObserver((itens, vigia) => { if (itens[0].isIntersecting) { vigia.disconnect(); trilho.classList.add("a-vista"); verPassos(); } }, { threshold: 0.35 }).observe(trilho);
  verPassos();

  /* Dúvidas: a lista vira conversa. As respostas são as mesmas do HTML, escritas antes. */
  const lista = $("[data-duvidas]");
  const perguntas = $$("details", lista).map((d) => ({ texto: $("summary", d).textContent, resposta: [...$("p", d).childNodes] }));
  const log = criar("div", { className: "papo-falas", tabIndex: -1 });
  log.setAttribute("role", "log");
  const fichas = criar("div", { className: "papo-fichas" });
  fichas.setAttribute("role", "group");
  fichas.setAttribute("aria-label", "Perguntas");
  const balao = (classe, ...filhos) => {
    const b = criar("p", { className: "balao " + classe }, ...filhos);
    log.append(b);
    requestAnimationFrame(() => b.classList.add("veio"));
    return b;
  };
  let digitando = false;
  function perguntar(p, ficha) {
    if (digitando) return;
    digitando = true;
    ficha.remove();
    balao("dela", p.texto);
    log.focus({ preventScroll: true });
    const pontos = criar("span", { className: "pontos" }, criar("i"), criar("i"), criar("i"));
    pontos.setAttribute("aria-hidden", "true");
    const espera = calmo ? null : balao("minha", pontos);
    const trazer = (el) => { const q = el.getBoundingClientRect(), fim = innerHeight - 110; if (q.bottom > fim) scrollBy({ top: q.bottom - fim, behavior: calmo ? "auto" : "smooth" }); };
    if (espera) trazer(espera);
    setTimeout(() => {
      if (espera) espera.remove();
      trazer(balao("minha", ...p.resposta));
      digitando = false;
    }, calmo ? 0 : 750);
  }
  perguntas.forEach((p) => {
    const b = criar("button", { type: "button", className: "papo-ficha", textContent: p.texto });
    b.addEventListener("click", () => perguntar(p, b));
    fichas.append(b);
  });
  fichas.append(criar("a", { className: "papo-ficha papo-outra", target: "_blank", rel: "noopener", textContent: "Tenho outra dúvida", href: window.Logica.linkWhatsApp("Olá, Priscila! Vim pelo seu site e tenho uma dúvida: ") }));
  const rosto = criar("img", { src: "assets/images/priscila-viegas-retrato-480w.webp", width: 48, height: 48, alt: "", loading: "lazy" });
  lista.classList.add("papo");
  lista.replaceChildren(criar("div", { className: "papo-topo" }, criar("span", { className: "papo-rosto" }, rosto), criar("p", {}, criar("strong", { textContent: "Priscila" }), criar("span", { textContent: "As respostas que eu mais dou" }))), log, fichas);
  balao("minha", "Toque em uma pergunta que eu te respondo.");
})();
