const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const L = require("../scripts/modelo-logic.js");
const root = path.join(__dirname, "..");

test("qualquer cor escolhida continua legível", () => {
  for (const c of ["#FFE600", "#FFFFFF", "#000000", "#14B8A6", "#FF69B4", "#2563EB", "#808080"]) {
    assert.ok(L.contrast(L.readable(c, "#FFFFFF"), "#FFFFFF") >= 4.5, c);
    assert.ok(L.contrast(L.readable(c, "#111111"), "#111111") >= 4.5, c);
    assert.ok(L.contrast(L.onColor(c), c) >= 4.5, `texto sobre ${c}`);
  }
});
test("cor inválida é recusada", () => {
  for (const v of ["red", "#12", "url(x)", null]) assert.equal(L.hex(v), null);
  assert.equal(L.hex("2563eb"), "#2563EB");
});
test("iniciais", () => {
  assert.equal(L.initials("Padaria do Zé"), "PZ");
  assert.equal(L.initials("ótica"), "Ó");
  assert.equal(L.initials(""), "•");
});
test("nome e cor sobrevivem ao fragmento", () => {
  assert.deepEqual(L.parseHash(L.makeHash("Café & Cia #1", "#0F766E")), { name: "Café & Cia #1", color: "#0F766E" });
  assert.deepEqual(L.parseHash(""), { name: "", color: null });
});
test("carrinho e moeda", () => {
  assert.equal(L.total([{ price: 4990, qty: 2 }, { price: 1000, qty: 1 }]), 10980);
  assert.equal(L.brl(123456), "R$ 1.234,56");
});
test("horário", () => {
  const s = { 2: [[690, 900]] };
  assert.equal(L.isOpen(s, new Date(2026, 11, 1, 12, 0)), true);
  assert.equal(L.isOpen(s, new Date(2026, 11, 1, 15, 0)), false);
  assert.equal(L.isOpen(s, new Date(2026, 11, 2, 12, 0)), false);
});
test("mensagem preenche os campos escolhidos", () => {
  assert.equal(L.fill("Mesa para {p} {dia}{x}", { p: "2", dia: "sex" }), "Mesa para 2 sex");
});
test("páginas: arquivos e âncoras existem, noindex presente", () => {
  for (const d of ["restaurante", "barbearia", "saude", "reformas", "advocacia", "loja", "marcenaria"]) {
    const f = path.join(root, d, "index.html"), html = fs.readFileSync(f, "utf8");
    assert.match(html, /noindex/);
    assert.doesNotMatch(html, /\[\[(img|cart|meta)/);
    for (const [, v] of html.matchAll(/(?:href|src|srcset)="([^"]+)"/g)) {
      if (/^(https?:|data:)/.test(v)) continue;
      if (v.startsWith("#")) { if (v.length > 1) assert.ok(html.includes(`id="${v.slice(1)}"`), d + v); continue; }
      assert.ok(fs.existsSync(path.resolve(path.dirname(f), v.split(/[#?]/)[0])), `${d}: ${v}`);
    }
  }
});
