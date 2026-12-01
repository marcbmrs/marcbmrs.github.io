/* Base comum: aplica nome e cor, conversa simulada, escolhas e carrinho. */
(() => {
  const L = window.ModeloLogic;
  const $ = (s, e = document) => e.querySelector(s);
  const $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const root = document.documentElement, body = document.body;
  const embedded = window.parent !== window;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const state = { name: "", color: "" };

  function apply({ name, color } = {}) {
    const n = L.cleanName(name) || body.dataset.name;
    const c = L.hex(color) || body.dataset.color;
    if (n !== state.name) {
      state.name = n;
      $$("[data-n]").forEach((x) => { x.textContent = n; });
      $$("[data-i]").forEach((x) => { x.textContent = L.initials(n); });
      document.title = n;
    }
    if (c !== state.color) {
      state.color = c;
      const s = root.style;
      s.setProperty("--c", c);
      s.setProperty("--on", L.onColor(c));
      s.setProperty("--ct", L.readable(c, L.mix(c, "#FFFFFF", 0.88)));
      s.setProperty("--cd", L.readable(c, L.mix(c, "#141414", 0.8), 5));
    }
  }
  apply(L.parseHash(location.hash));
  addEventListener("hashchange", () => { if (/nome=|cor=/.test(location.hash)) apply(L.parseHash(location.hash)); });
  if (embedded) root.classList.add("embed");

  /* Passeio automático dentro do celular da página inicial. */
  let tour = false, raf = 0, last = 0, pos = 0;
  function step(t) {
    if (!tour) return;
    const dt = Math.min(t - last, 50); last = t;
    const max = root.scrollHeight - innerHeight;
    pos = Math.min(pos + dt * 0.06, max);
    scrollTo(0, pos);
    if (pos >= max - 1) {
      setTimeout(() => { if (!tour) return; root.style.scrollBehavior = "smooth"; scrollTo(0, 0); setTimeout(() => setTour(tour), 1800); }, 1400);
      return;
    }
    raf = requestAnimationFrame(step);
  }
  function setTour(on) {
    cancelAnimationFrame(raf);
    tour = on && !calm.matches;
    root.style.scrollBehavior = tour ? "auto" : "";
    if (tour) { pos = scrollY; last = performance.now(); raf = requestAnimationFrame(step); }
  }
  ["pointerdown", "wheel", "keydown"].forEach((e) => addEventListener(e, () => { if (tour) setTour(false); }, { passive: true }));

  addEventListener("message", (e) => {
    if (e.source !== window.parent || !e.data || typeof e.data !== "object") return;
    if (e.data.type === "modelo:set") apply(e.data);
    if (e.data.type === "modelo:tour") setTour(!!e.data.on);
  });

  /* Âncoras rolam sem mexer no endereço: o fragmento guarda nome e cor. */
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const alvo = document.getElementById(a.getAttribute("href").slice(1));
    e.preventDefault();
    if (tour) setTour(false);
    if (alvo) { alvo.scrollIntoView({ behavior: calm.matches ? "auto" : "smooth" }); alvo.tabIndex = -1; alvo.focus({ preventScroll: true }); }
  });

  /* Conversa simulada */
  const chat = el("dialog", "chat");
  chat.setAttribute("aria-label", "Simulação de conversa no WhatsApp");
  body.append(chat);
  function openChat(text) {
    const top = el("div", "chat-top");
    const id = el("div"); id.append(el("b", "", state.name), el("small", "", "Simulação de conversa"));
    const x = el("button", "chat-x", "Fechar"); x.type = "button"; x.onclick = () => chat.close();
    top.append(el("span", "chat-av", L.initials(state.name)), id, x);
    const log = el("div", "chat-log");
    const me = el("p", "bub me", text), wait = el("p", "bub typing"), ok = el("p", "bub", "Recebemos a sua mensagem! Já vamos responder por aqui.");
    wait.append(el("i"), el("i"), el("i")); wait.setAttribute("aria-hidden", "true");
    log.append(me, wait);
    setTimeout(() => wait.replaceWith(ok), calm.matches ? 0 : 1900);
    const note = el("p", "chat-note", "É assim que o pedido chega organizado. No site pronto, este botão abre o WhatsApp de verdade.");
    chat.replaceChildren(top, log, note);
    if (!chat.open) chat.showModal();
  }
  chat.addEventListener("click", (e) => { if (e.target === chat) chat.close(); });

  const toast = el("div", "toast"); toast.setAttribute("role", "status"); body.append(toast);
  let tt;
  function say(t) { toast.textContent = t; toast.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("on"), 2200); }

  /* Dias reais a partir de amanhã */
  $$("[data-days]").forEach((box) => {
    const d = new Date(), closed = (box.dataset.closed || "").split(",").filter(Boolean).map(Number);
    for (let n = 0, i = 1; n < +box.dataset.days && i < 25; i++) {
      const day = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i);
      if (closed.includes(day.getDay())) continue;
      const w = day.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "");
      const b = el("button", "day"); b.type = "button";
      b.append(el("small", "", w), el("b", "", String(day.getDate())));
      b.dataset.v = `${w}, ${day.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}`;
      box.append(b); n++;
    }
  });

  /* Grupos de escolha: data-g="nome"; data-multi permite várias. */
  const values = (g) => $$("button[aria-pressed=true]", g).map((b) => b.dataset.v || b.textContent.trim()).join(" + ");
  $$("[data-g]").forEach((g) => {
    $$("button", g).forEach((b) => { if (!b.hasAttribute("aria-pressed")) b.setAttribute("aria-pressed", "false"); });
    g.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if ("multi" in g.dataset) b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"));
      else $$("button", g).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      g.classList.remove("miss");
      g.dispatchEvent(new CustomEvent("pick", { bubbles: true, detail: { group: g.dataset.g, value: values(g) } }));
    });
  });
  const collect = (scope) => {
    const v = {};
    $$("[data-g]", scope).forEach((g) => { v[g.dataset.g] = values(g); });
    $$("[data-f]", scope).forEach((f) => { v[f.dataset.f] = f.value; });
    return v;
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-msg]"); if (!b) return;
    e.preventDefault();
    const form = b.closest("[data-form]");
    const miss = form ? $$("[data-g]:not([data-opt])", form).find((g) => !values(g)) : null;
    if (miss) {
      miss.classList.add("miss");
      say(miss.dataset.ask || "Escolha uma opção");
      miss.scrollIntoView({ block: "center", behavior: calm.matches ? "auto" : "smooth" });
      return;
    }
    openChat(L.fill(b.dataset.msg, { ...collect(form || body), nome: state.name }));
  });

  /* Quantidade: output com data-f e botões data-step */
  $$("[data-step]").forEach((b) => b.addEventListener("click", () => {
    const f = b.parentElement.querySelector("output");
    f.value = String(Math.max(+(f.dataset.min || 1), Math.min(+(f.dataset.max || 20), +f.value + +b.dataset.step)));
  }));

  /* Carrinho: produtos com data-item, data-title, data-price (centavos) */
  const cart = new Map();
  const bar = $("#cartbar"), sheet = $("#cart");
  function add(item, d = 1) {
    const cur = cart.get(item.id) || { ...item, qty: 0 };
    cur.qty += d;
    if (cur.qty <= 0) cart.delete(item.id); else cart.set(item.id, cur);
    paintCart();
  }
  function paintCart() {
    if (!bar) return;
    const items = [...cart.values()], n = items.reduce((s, i) => s + i.qty, 0);
    bar.classList.toggle("on", n > 0);
    $$("[data-cart-n]").forEach((x) => { x.textContent = n; });
    $$("[data-cart-t]").forEach((x) => { x.textContent = L.brl(L.total(items)); });
    const list = $("#cart-list"); list.replaceChildren();
    items.forEach((i) => {
      const li = el("li"), q = el("div", "qty");
      const mk = (t, d, a) => { const b = el("button", "", t); b.type = "button"; b.setAttribute("aria-label", `${a} ${i.title}`); b.onclick = () => add(i, d); return b; };
      q.append(mk("−", -1, "Tirar"), el("b", "", i.qty), mk("+", 1, "Somar"));
      const tx = el("div"); tx.append(el("b", "", i.title), el("small", "", L.brl(i.price * i.qty)));
      li.append(tx, q); list.append(li);
    });
    if (!n && sheet.open) sheet.close();
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-add]"); if (!b) return;
    const p = b.closest("[data-item]");
    const size = values(p.querySelector("[data-g=tam]") || document.createElement("i"));
    const title = p.dataset.title + (size ? `, tam. ${size}` : "");
    add({ id: p.dataset.item + size, title, price: +p.dataset.price });
    say("Adicionado");
  });
  if (bar) {
    $$("[data-cart-open]").forEach((b) => b.addEventListener("click", () => (cart.size ? sheet.showModal() : say("Escolha um item primeiro"))));
    sheet.addEventListener("click", (e) => { if (e.target === sheet || e.target.closest("[data-close]")) sheet.close(); });
    $("#cart-send").addEventListener("click", () => {
      const items = [...cart.values()];
      sheet.close();
      openChat(`Olá! Quero pedir:\n${items.map((i) => `${i.qty}x ${i.title}`).join("\n")}\nTotal: ${L.brl(L.total(items))}`);
    });
  }

  /* Filtros: data-filter aponta para a lista; itens usam data-cat */
  $$("[data-filter]").forEach((g) => g.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    $$("button", g).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    $$(`#${g.dataset.filter} [data-cat]`).forEach((i) => {
      const show = b.dataset.v === "*" || i.dataset.cat.split(" ").includes(b.dataset.v);
      i.hidden = !show;
      if (show && !calm.matches && i.animate) i.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: "cubic-bezier(.23,1,.32,1)" });
    });
  }));
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-fav]"); if (b) b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"));
  });

  /* Antes e depois */
  $$(".ba input").forEach((r) => { const f = () => r.parentElement.style.setProperty("--x", `${r.value}%`); r.addEventListener("input", f); f(); });

  /* Aberto agora */
  $$("[data-hours]").forEach((n) => {
    const open = L.isOpen(JSON.parse(n.dataset.hours), new Date());
    n.classList.toggle("open", open);
    n.textContent = open ? "Aberto agora" : "Fechado agora";
  });

  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.1 });
  root.classList.add("js");
  $$("[data-r]").forEach((n) => io.observe(n));

  if (!embedded) {
    const rb = el("div", "ribbon");
    const a = el("a", "", "Quero um assim");
    a.href = `https://wa.me/5551980109047?text=${encodeURIComponent(`Oi, Marcos! Vi o modelo de ${body.dataset.model} e quero conversar sobre um site para o meu negócio.`)}`;
    a.target = "_blank"; a.rel = "noopener";
    rb.append(el("span", "", "Modelo ilustrativo da Marcos Dev"), a);
    body.append(rb);
  } else window.parent.postMessage({ type: "modelo:ready" }, "*");
  window.Modelo = { openChat, say, collect };
})();
