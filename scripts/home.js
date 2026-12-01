(() => {
  const L = window.HomeLogic;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };

  /* ---------- Sites de demonstração dentro do celular ---------- */
  const M = window.ModeloLogic;
  const BASE = "projetos/modelos-de-sites/";
  const NICHES = [
    { id: "restaurante", label: "Restaurante", name: "Sabor da Vila", color: "#B93815", ping: "quero reservar uma mesa para hoje." },
    { id: "barbearia", label: "Barbearia", name: "Barbearia Norte", color: "#A61E2E", ping: "tem horário amanhã às 18h?" },
    { id: "saude", label: "Saúde", name: "Clínica Raiz", color: "#0F766E", ping: "gostaria de agendar uma consulta." },
    { id: "reformas", label: "Reformas", name: "Base Reformas", color: "#C2410C", ping: "quero um orçamento para o banheiro." },
    { id: "advocacia", label: "Advocacia", name: "Lima Advocacia", color: "#1E3A5F", ping: "preciso tirar uma dúvida." },
    { id: "loja", label: "Loja", name: "Loja Aurora", color: "#A21C5B", ping: "ainda tem a bolsa caramelo?" },
  ];
  const CARPENTER = { id: "marcenaria", label: "Marcenaria", name: "Marcenaria Vale", color: "#2F4A3A" };
  const COLORS = [["#2563EB", "Azul"], ["#0F766E", "Verde"], ["#B93815", "Terracota"], ["#A21C5B", "Rosa"], ["#1F2937", "Grafite"]];

  const stage = $("#stage"), wipe = $(".stage-wipe"), preview = $("#preview"), ping = $("#ping"), phone = $("#hero-phone");
  const input = $("#biz"), chips = $("#chips"), swatches = $("#swatches");
  const full = $("#full"), fullBox = $("#full-site");
  const state = { niche: 0, color: NICHES[0].color, picked: false, name: "", touched: false, visible: false };
  const canPlay = matchMedia("(hover: hover) and (pointer: fine)").matches;
  let pingTimer;

  const niche = () => NICHES[state.niche];
  const shownName = () => state.name || niche().name;
  const post = (frame, data) => { try { frame.contentWindow.postMessage(data, "*"); } catch { /* quadro ainda abrindo */ } };
  const theme = () => ({ type: "modelo:set", name: state.name, color: state.color });
  const siteUrl = (site = niche(), color = state.color) => `${BASE}${site.id}/index.html${M.makeHash(state.name, color)}`;
  /* A tela cheia pode mostrar o ramo escolhido ou o site da comparação. */
  let fullSite = null;
  const fullTheme = () => ({ ...theme(), color: fullSite && !state.picked ? fullSite.color : state.color });
  function paintFull() {
    const { color } = fullTheme();
    full.style.setProperty("--fc", color);
    full.style.setProperty("--fo", M.onColor(color));
    $("#full-name").textContent = state.name || (fullSite || niche()).name;
    $("#full-cta").href = state.touched ? L.whatsappUrl(L.previewMessage(state.name, (fullSite || niche()).label)) : $("#hero-cta").href;
    $$(".swatches button", full).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.c === color)));
    const f = $("iframe", fullBox);
    if (f) post(f, fullTheme());
  }

  function syncFrames() {
    if (current) post(current, theme());
    paintFull();
  }

  function paintColor(next, instant) {
    const prev = state.color;
    state.color = next;
    $$(".swatches button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.c === next)));
    $$(".swatches input").forEach((i) => { i.value = next.toLowerCase(); });
    stage.style.color = M.onColor(next);
    syncFrames();
    if (instant || calm.matches || prev === next || !wipe.animate) { stage.style.backgroundColor = next; return; }
    wipe.style.backgroundColor = next;
    wipe.animate([{ clipPath: "circle(0% at 50% 45%)" }, { clipPath: "circle(110% at 50% 45%)" }], { duration: 750, easing: "cubic-bezier(.77,0,.175,1)" })
      .onfinish = () => { if (state.color === next) stage.style.backgroundColor = next; };
  }

  function showPing() {
    clearTimeout(pingTimer);
    ping.classList.remove("on");
    pingTimer = setTimeout(() => {
      ping.classList.add("on");
      pingTimer = setTimeout(() => ping.classList.remove("on"), 2800);
    }, 4400);
  }

  function paintName() {
    const name = shownName(), n = niche();
    $("#ping-text").textContent = `Oi! Vi o site da ${name} e ${n.ping}`;
    const url = L.whatsappUrl(state.touched ? L.previewMessage(state.name, n.label) : "Oi, Marcos! Quero conversar sobre um site para o meu negócio.");
    ["#hero-cta", "#end-cta", "#dock-cta"].forEach((s) => { $(s).href = url; });
    $("#end-name").textContent = state.name || "O seu negócio";
    $("#dock-text").textContent = state.name ? `Quero um site para ${state.name}` : "Quero um site assim";
    syncFrames();
  }

  /* Um quadro por vez; o anterior só sai depois que o novo está pronto. */
  let current = null, pending = null, started = false;
  function setTour() { if (current) post(current, { type: "modelo:tour", on: state.visible && !full.open && !(canPlay && state.played) }); }

  function loadSite() {
    if (!started) return;
    if (pending) { pending.remove(); pending = null; }
    if (current && current.dataset.id === niche().id) { preview.classList.remove("loading"); syncFrames(); return; }
    const f = document.createElement("iframe");
    f.className = "site";
    f.dataset.id = niche().id;
    f.title = `Site de demonstração: ${niche().label}`;
    if (!canPlay) f.tabIndex = -1;
    pending = f;
    preview.classList.add("loading");
    let done = false;
    const reveal = () => {
      if (done || pending !== f) return;
      done = true;
      pending = null;
      preview.classList.remove("loading");
      const old = current;
      current = f;
      post(f, theme());
      f.classList.add("on");
      const end = () => { if (old) old.remove(); $(".poster", preview)?.remove(); };
      if (calm.matches || !f.animate) end();
      else f.animate([{ clipPath: "circle(0% at 50% 100%)" }, { clipPath: "circle(150% at 50% 100%)" }], { duration: 850, easing: "cubic-bezier(.77,0,.175,1)" }).onfinish = end;
      showPing();
      setTimeout(setTour, 2200);
    };
    f.addEventListener("load", () => setTimeout(reveal, 120));
    setTimeout(() => { if (f.dataset.ready) reveal(); }, 3000);
    f.src = siteUrl();
    preview.append(f);
  }
  addEventListener("message", (e) => {
    if (!e.data || e.data.type !== "modelo:ready") return;
    if (pending && e.source === pending.contentWindow) pending.dataset.ready = "1";
    const f = $("iframe", fullBox);
    if (f && e.source === f.contentWindow) post(f, fullTheme());
  });

  function fit() { preview.style.setProperty("--k", preview.clientWidth / 390); }
  fit();
  new ResizeObserver(fit).observe(preview);

  function setNiche(index, centerChip) {
    state.niche = index;
    if (!state.picked) paintColor(NICHES[index].color);
    loadSite();
    paintName();
    $$("button", chips).forEach((b, i) => b.setAttribute("aria-pressed", String(i === index)));
    if (centerChip) {
      const chip = chips.children[index];
      chips.scrollTo({ left: chip.offsetLeft - (chips.clientWidth - chip.clientWidth) / 2, behavior: calm.matches ? "auto" : "smooth" });
    }
  }
  function touch() { state.touched = true; stopDemo(); }

  NICHES.forEach((n, i) => {
    const b = el("button", "", n.label);
    b.type = "button";
    b.addEventListener("click", () => { touch(); start(); setNiche(i, true); });
    chips.append(b);
  });
  $$(".swatches").forEach((box) => {
    const pick = (c, instant) => { touch(); start(); state.picked = true; paintColor(c, instant); };
    COLORS.forEach(([c, label]) => {
      const b = el("button");
      b.type = "button";
      b.dataset.c = c;
      b.style.setProperty("--s", c);
      b.setAttribute("aria-label", label);
      b.addEventListener("click", () => pick(c));
      box.append(b);
    });
    const any = el("label", "any");
    const c = el("input");
    c.type = "color";
    c.setAttribute("aria-label", "Escolher qualquer cor");
    c.addEventListener("input", () => pick(c.value.toUpperCase(), true));
    any.append(c);
    box.append(any);
  });

  input.addEventListener("input", () => { touch(); start(); state.name = L.cleanName(input.value); paintName(); });
  $("#try").addEventListener("submit", (e) => {
    e.preventDefault();
    touch(); start();
    input.blur();
    paintName();
    showPing();
    const box = stage.getBoundingClientRect();
    if (box.bottom > innerHeight || box.top < 60) stage.scrollIntoView({ behavior: calm.matches ? "auto" : "smooth", block: "start" });
  });
  input.addEventListener("focus", touch);

  /* Tela cheia: o site inteiro, com a cor ao alcance do polegar. */
  function openFull(site) {
    touch(); start();
    fullSite = site || null;
    const f = document.createElement("iframe");
    f.title = `Site de demonstração de ${state.name || (site || niche()).name}`;
    f.src = siteUrl(site || niche(), fullTheme().color);
    fullBox.replaceChildren(f);
    paintFull();
    full.showModal();
    document.documentElement.classList.add("locked");
    history.pushState({ full: true }, "");
    setTour();
  }
  function closeFull(fromBack) {
    if (!full.open) return;
    full.close();
    if (!fromBack && history.state && history.state.full) history.back();
  }
  full.addEventListener("close", () => {
    fullBox.replaceChildren();
    document.documentElement.classList.remove("locked");
    setTour();
  });
  full.addEventListener("cancel", (e) => { e.preventDefault(); closeFull(); });
  $("#full-close").addEventListener("click", () => closeFull());
  addEventListener("popstate", () => closeFull(true));
  $("#open-site").addEventListener("click", () => openFull());
  $("#tap").addEventListener("click", () => openFull());

  /* Mostra alguns ramos sozinho; para no primeiro toque ou fora da tela. */
  let demo = null, demoLeft = 3;
  function stopDemo() { clearInterval(demo); demo = null; }
  function startDemo() {
    const net = navigator.connection;
    if (demo || state.touched || calm.matches || demoLeft <= 0 || (net && (net.saveData || /2g/.test(net.effectiveType || "")))) return;
    demo = setInterval(() => {
      if (document.hidden || pending) return;
      setNiche((state.niche + 1) % NICHES.length, true);
      if (--demoLeft <= 0) stopDemo();
    }, 9500);
  }
  function start() { if (!started) { started = true; loadSite(); } }
  phone.addEventListener("pointerenter", () => { if (canPlay && state.visible && current) { state.played = true; touch(); setTour(); } });

  setNiche(0, false);
  stage.style.backgroundColor = state.color;
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
  addEventListener("load", () => idle(() => { if (state.visible) { start(); startDemo(); } state.loaded = true; }, { timeout: 1500 }));
  new IntersectionObserver(([e]) => {
    state.visible = e.isIntersecting;
    if (state.visible && state.loaded) { start(); startDemo(); } else if (!state.visible) stopDemo();
    setTour();
  }, { threshold: 0.2 }).observe(stage);

  /* ---------- Velocidade medida no aparelho do visitante ---------- */
  addEventListener("load", () => setTimeout(() => {
    const paint = performance.getEntriesByName("first-contentful-paint")[0];
    const text = paint && paint.startTime <= 3000 ? L.formatSeconds(paint.startTime) : null;
    if (!text) return;
    const num = $("#speed-num");
    num.textContent = text;
    num.hidden = false;
    $("#speed-txt").textContent = "foi o tempo até esta página aparecer no seu aparelho, medido agora. Bonito e animado não precisa ser lento.";
  }, 300));

  /* ---------- Antes e depois ---------- */
  const cmp = $("#cmp"), view = $(".cmp-view"), range = $("#cmp-range"), asks = $$("#asks button");
  function compare(value) {
    view.style.setProperty("--x", `${value}%`);
    $("#cmp-bar").textContent = value >= 50 ? "Site novo" : "Site antigo";
    L.revealedAnswers(value, [35, 45, 55]).forEach((ok, i) => {
      if (asks[i].classList.contains("ok") === ok && asks[i].dataset.set) return;
      asks[i].dataset.set = "1";
      asks[i].classList.toggle("ok", ok);
      const a = $(".ask-a", asks[i]);
      a.textContent = ok ? a.dataset.yes : a.dataset.no;
    });
  }
  let nudge = 0;
  function sweep(from, to, ms) {
    cancelAnimationFrame(nudge);
    const set = (v) => { range.value = v; compare(v); };
    if (calm.matches) { set(to); return; }
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(Math.max(t - t0, 0) / ms, 1);
      set(from + (to - from) * (1 - Math.pow(1 - p, 4)));
      if (p < 1) nudge = requestAnimationFrame(step);
    };
    nudge = requestAnimationFrame(step);
  }
  range.addEventListener("input", () => { cancelAnimationFrame(nudge); compare(+range.value); });
  range.addEventListener("pointerdown", () => cancelAnimationFrame(nudge));
  range.value = calm.matches ? 50 : 4;
  compare(+range.value);
  asks.forEach((b, i) => b.addEventListener("click", () => {
    cmp.dataset.tab = i;
    asks.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    sweep(8, 60, 1900);
  }));
  $("#cmp-open").addEventListener("click", () => openFull(CARPENTER));
  const cmpIO = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    cmpIO.disconnect();
    if (!calm.matches) sweep(4, 58, 2000);
  }, { threshold: 0.55 });
  cmpIO.observe(cmp);

  /* ---------- Site por dentro: as camadas seguem o dedo ---------- */
  const xp = $("#por-dentro"), track = $("#xp-track"), plane = $(".xp-plane"), dots = $$(".xp-dots i"), slides = $$("article", track);
  const layers = $$(".ly", plane).map((node) => [node, node.dataset.l]);
  const extras = $$(".xt", xp).map((node) => [node, +node.dataset.x]);
  const prev = $("#xp-prev"), next = $("#xp-next");
  const last = slides.length - 1;
  let hint = 0, xpRaf = 0, hintRaf = 0, shownStep = -1, xpSeen = false;
  function drawXp() {
    xpRaf = 0;
    const w = track.clientWidth || 1;
    const raw = Math.max(0, Math.min(track.scrollLeft / w + hint, last));
    const p = calm.matches ? Math.round(raw) : raw;
    const s = L.sceneAt(p);
    plane.style.transform = `translateY(calc(${s.plane.y} * var(--u))) rotateX(${s.plane.rx}deg) rotateZ(${s.plane.rz}deg) scale(${s.plane.s})`;
    layers.forEach(([node, id]) => {
      const l = s.layers[id];
      node.style.transform = `translateZ(calc(${l.z} * var(--u))) scale(${l.s})`;
      node.style.opacity = l.o;
    });
    plane.style.setProperty("--code", s.code);
    extras.forEach(([node, at]) => {
      const k = Math.max(0, 1 - Math.abs(p - at) * 2.4);
      node.style.opacity = k;
      node.style.transform = `translate(calc(-50% + ${((at - p) * 60).toFixed(1)}px), ${((1 - k) * 18).toFixed(1)}px)`;
    });
    slides.forEach((a, i) => { a.style.opacity = Math.max(0, 1 - Math.abs(raw - hint - i) * 1.6); });
    const step = Math.round(raw);
    if (step === shownStep) return;
    shownStep = step;
    xp.dataset.step = step;
    dots.forEach((d, n) => d.classList.toggle("on", n === step));
    prev.disabled = step === 0;
    next.disabled = step === last;
  }
  const queueXp = () => { if (!xpRaf) xpRaf = requestAnimationFrame(drawXp); };
  function stopHint() { cancelAnimationFrame(hintRaf); if (hint) { hint = 0; queueXp(); } }
  let aim = 0;
  track.addEventListener("scroll", queueXp, { passive: true });
  track.addEventListener("scrollend", () => { aim = Math.round(track.scrollLeft / track.clientWidth); });
  ["pointerdown", "wheel", "keydown", "touchstart"].forEach((n) => track.addEventListener(n, stopHint, { passive: true }));
  const goXp = (i) => {
    stopHint();
    aim = Math.max(0, Math.min(i, last));
    track.scrollTo({ left: aim * track.clientWidth, behavior: calm.matches ? "auto" : "smooth" });
  };
  prev.addEventListener("click", () => goXp(aim - 1));
  next.addEventListener("click", () => goXp(aim + 1));
  track.addEventListener("keydown", (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) { e.preventDefault(); goXp(aim + d); }
  });
  /* Arrastar com o mouse */
  track.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button) return;
    const x0 = e.clientX, left = track.scrollLeft, from = Math.round(left / track.clientWidth);
    const move = (m) => { track.classList.add("drag"); track.scrollLeft = left - (m.clientX - x0); };
    const up = (m) => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      const dx = m.clientX - x0;
      if (Math.abs(dx) < 4) { track.classList.remove("drag"); return; }
      goXp(from + (Math.abs(dx) > 60 ? -Math.sign(dx) : 0));
      setTimeout(() => track.classList.remove("drag"), 550);
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
  });
  new ResizeObserver(() => { track.scrollTo({ left: aim * track.clientWidth, behavior: "instant" }); queueXp(); }).observe(track);
  drawXp();
  /* Um leve convite: as camadas abrem e voltam, mostrando que dá para deslizar. */
  const xpIO = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting || xpSeen) return;
    xpSeen = true;
    xpIO.disconnect();
    if (calm.matches || track.scrollLeft > 4) return;
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(Math.max(t - t0 - 500, 0) / 1900, 1);
      hint = Math.pow(Math.sin(k * Math.PI), 2) * 0.6;
      drawXp();
      hintRaf = k < 1 ? requestAnimationFrame(step) : 0;
    };
    hintRaf = requestAnimationFrame(step);
  }, { threshold: 0.6 });
  xpIO.observe($(".xp-scene"));

  /* ---------- Trabalhos: cada tela passa quando está em foco ---------- */
  const panIO = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle("play", e.isIntersecting)), { threshold: 0.6 });
  $$(".work .pan").forEach((p) => panIO.observe(p));

  /* ---------- Teste rápido ---------- */
  const QUESTIONS = [
    { q: "Quem abre seu site ou perfil entende em segundos o que você faz?", fix: "Deixar claro logo no início o que o negócio faz" },
    { q: "Dá para ver trabalhos, fotos ou exemplos reais?", fix: "Mostrar trabalhos reais com contexto" },
    { q: "O botão para falar com você está sempre fácil de achar no celular?", fix: "Facilitar o contato no celular" },
    { q: "Endereço, horário ou região atendida estão atualizados?", fix: "Atualizar endereço, horário ou região" },
    { q: "Quem procura seu nome no Google encontra você?", fix: "Organizar a presença no Google" },
  ];
  const quiz = $("#quiz");
  let answers = [];
  function quizStep() {
    const i = answers.length;
    if (i >= QUESTIONS.length) return quizEnd();
    const box = el("div", "q-body");
    const bar = el("div", "q-bar");
    QUESTIONS.forEach((_, n) => bar.append(el("i", n <= i ? "on" : "")));
    const row = el("div", "q-row");
    [["Sim", true], ["Não", false]].forEach(([t, v]) => {
      const b = el("button", v ? "q-yes" : "q-no", t);
      b.type = "button";
      b.addEventListener("click", () => { answers.push(v); quizStep(); const next = $("button,a", quiz); next && next.focus({ preventScroll: true }); });
      row.append(b);
    });
    box.append(el("p", "q-count", `Pergunta ${i + 1} de ${QUESTIONS.length}`), el("p", "q-text", QUESTIONS[i].q), row);
    quiz.replaceChildren(bar, box);
  }
  function quizEnd() {
    const r = L.checkResult(QUESTIONS, answers);
    const box = el("div", "q-body");
    box.append(el("p", "q-text", r.title));
    if (r.pending.length) {
      const ul = el("ul", "q-list");
      r.pending.forEach((p, i) => { const li = el("li", "", p.fix); li.style.animationDelay = `${i * 70}ms`; ul.append(li); });
      box.append(ul);
    } else box.append(el("p", "q-note", "Mesmo assim, um olhar de fora pode achar detalhes que passam despercebidos."));
    const a = el("a", "btn btn-teal");
    a.href = L.whatsappUrl(L.checkMessage(r.pending));
    a.target = "_blank";
    a.rel = "noopener";
    a.innerHTML = '<svg aria-hidden="true"><use href="#i-wa"/></svg><span>Pedir minha Primeira Impressão Digital</span>';
    const again = el("button", "q-again", "Refazer o teste");
    again.type = "button";
    again.addEventListener("click", () => { answers = []; quizStep(); });
    box.append(a, again);
    quiz.replaceChildren(box);
  }
  quizStep();

  /* ---------- Entradas, menu e barra de contato ---------- */
  const rIO = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); rIO.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  $$("[data-r]").forEach((n) => rIO.observe(n));

  const menuBtn = $(".menu-btn"), nav = $("#menu");
  const setMenu = (open) => { menuBtn.setAttribute("aria-expanded", String(open)); nav.classList.toggle("open", open); };
  menuBtn.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menuBtn.focus(); } });
  document.addEventListener("pointerdown", (e) => { if (!e.target.closest(".top")) setMenu(false); });

  const dock = $("#dock");
  const hideFor = new Set();
  const dockIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? hideFor.add(e.target) : hideFor.delete(e.target)));
    dock.classList.toggle("off", hideFor.size > 0);
  }, { threshold: 0.35 });
  [$("#fim"), $("#quiz"), view, $(".xp-scene")].forEach((n) => dockIO.observe(n));
  input.addEventListener("focus", () => dock.classList.add("typing"));
  input.addEventListener("blur", () => dock.classList.remove("typing"));

  const endIO = new IntersectionObserver(([e]) => { if (e.isIntersecting) { $(".end").classList.add("draw"); endIO.disconnect(); } }, { threshold: 0.4 });
  endIO.observe($(".end"));
})();
