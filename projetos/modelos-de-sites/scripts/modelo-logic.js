/* Regras puras dos modelos: nome, cor, contraste, carrinho e horário. Sem DOM. */
(function (root) {
  const HEX = /^#?([0-9a-f]{6})$/i;
  const hex = (v) => { const m = HEX.exec(String(v || "").trim()); return m ? `#${m[1].toUpperCase()}` : null; };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const toHex = (a) => `#${a.map((n) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, "0")).join("").toUpperCase()}`;
  const lum = (h) => {
    const [r, g, b] = rgb(h).map((n) => { const s = n / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  const onColor = (c) => (contrast(c, "#FFFFFF") >= 4.5 || contrast(c, "#FFFFFF") >= contrast(c, "#111111") ? "#FFFFFF" : "#111111");
  const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return toHex(x.map((n, i) => n + (y[i] - n) * t)); };
  /* Aproxima a cor do preto ou do branco até ficar legível sobre o fundo. */
  function readable(c, bg, min = 4.5) {
    const target = lum(bg) > 0.4 ? "#000000" : "#FFFFFF";
    for (let t = 0; t <= 1; t += 0.05) { const m = mix(c, target, t); if (contrast(m, bg) >= min) return m; }
    return target;
  }
  const cleanName = (v, max = 26) => String(v || "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max).trim();
  function initials(name) {
    const skip = new Set(["de", "da", "do", "das", "dos", "e", "a", "o"]);
    const w = cleanName(name).split(" ").filter((x) => x && !skip.has(x.toLowerCase()));
    if (!w.length) return "•";
    return (w.length === 1 ? [...w[0]].slice(0, 1) : [[...w[0]][0], [...w[w.length - 1]][0]]).join("").toUpperCase();
  }
  /* O nome viaja no fragmento (#), que não é enviado ao servidor. */
  function parseHash(h) {
    const p = new URLSearchParams(String(h || "").replace(/^#/, ""));
    return { name: cleanName(p.get("nome")), color: hex(p.get("cor")) };
  }
  const makeHash = (name, color) => `#${new URLSearchParams({ ...(cleanName(name) ? { nome: cleanName(name) } : {}), ...(hex(color) ? { cor: hex(color).slice(1) } : {}) })}`;
  const total = (items) => items.reduce((s, i) => s + i.price * i.qty, 0);
  const brl = (cents) => `R$ ${(cents / 100).toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?=,))/g, ".")}`;
  function isOpen(slots, date) {
    const now = date.getHours() * 60 + date.getMinutes();
    return (slots[date.getDay()] || []).some(([a, b]) => now >= a && now < b);
  }
  const fill = (tpl, values) => tpl.replace(/\{(\w+)\}/g, (_, k) => values[k] ?? "");
  const api = { hex, contrast, onColor, readable, mix, cleanName, initials, parseHash, makeHash, total, brl, isOpen, fill };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.ModeloLogic = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
