const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const A = require("../scripts/analytics.js");
const root = path.join(__dirname, "..");

test("só aceita ID de medição GA4", () => {
  assert.equal(A.isValidId("G-AB12CD34EF"), true);
  assert.equal(A.isValidId(""), false);
  assert.equal(A.isValidId("UA-12345-1"), false);
  assert.equal(A.isValidId("G-xx"), false);
});

test("Analytics nunca carrega sem consentimento", () => {
  assert.equal(A.decide("G-AB12CD34EF", null), "ask");
  assert.equal(A.decide("G-AB12CD34EF", "denied"), "off");
  assert.equal(A.decide("G-AB12CD34EF", "granted"), "load");
  assert.equal(A.decide("", "granted"), "off");
});

test("consentimento lido do armazenamento, com valores inválidos ignorados", () => {
  const mk = (v) => ({ getItem: () => v });
  assert.equal(A.readConsent(mk("granted")), "granted");
  assert.equal(A.readConsent(mk("talvez")), null);
  assert.equal(A.readConsent({ getItem: () => { throw new Error("bloqueado"); } }), null);
});

test("páginas públicas do site oficial incluem o script de medição", () => {
  const pages = [
    "index.html",
    "servicos/criacao-de-sites-para-negocios-locais/index.html",
    "servicos/sites-para-moveis-planejados/index.html",
    "conteudos/perfil-profissional-para-psicologos/index.html",
    "diagnostico/index.html",
  ];
  for (const p of pages) {
    const html = fs.readFileSync(path.join(root, p), "utf8");
    assert.match(html, /<script src="[./]*scripts\/analytics\.js" defer><\/script>/, p);
  }
});

test("ID de medição configurado é válido", () => {
  const src = fs.readFileSync(path.join(root, "scripts/analytics.js"), "utf8");
  const id = (src.match(/var GA_ID = "([^"]*)"/) || [])[1];
  assert.equal(A.isValidId(id), true, `GA_ID inválido: ${id}`);
});

test("política de privacidade existe, está no sitemap e é linkada nas páginas públicas", () => {
  const pol = fs.readFileSync(path.join(root, "privacidade/index.html"), "utf8");
  assert.match(pol, /data-analytics-reset/);
  assert.match(pol, /scripts\/analytics\.js/);
  assert.match(fs.readFileSync(path.join(root, "sitemap.xml"), "utf8"), /marcosdevweb\.com\.br\/privacidade\//);
  for (const p of [
    "index.html",
    "servicos/criacao-de-sites-para-negocios-locais/index.html",
    "servicos/sites-para-moveis-planejados/index.html",
    "conteudos/perfil-profissional-para-psicologos/index.html",
    "diagnostico/index.html",
  ]) {
    assert.match(fs.readFileSync(path.join(root, p), "utf8"), /href="[./]*privacidade\/">Política de privacidade<\/a>/, p);
  }
});

test("logo do cabeçalho tem altura definida no CSS compartilhado", () => {
  const css = fs.readFileSync(path.join(root, "styles/main.css"), "utf8");
  assert.match(css, /\.brand img\s*\{[^}]*height:\s*31px/);
});
