const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const R = require("../recuperacao-de-vendas/scripts/main.js");
const html = fs.readFileSync(path.join(__dirname, "..", "recuperacao-de-vendas", "index.html"), "utf8");

test("botão da cópia só aceita link /copy de planilha do Google", () => {
  assert.equal(R.linkCopiaValido("https://docs.google.com/spreadsheets/d/1AbC_d-9/copy"), true);
  assert.equal(R.linkCopiaValido(""), false);
  assert.equal(R.linkCopiaValido("https://docs.google.com/spreadsheets/d/1AbC/edit"), false);
  assert.equal(R.linkCopiaValido("https://exemplo.com/spreadsheets/d/1AbC/copy"), false);
  assert.equal(R.linkCopiaValido("javascript:alert(1)//docs.google.com/spreadsheets/d/x/copy"), false);
});

test("vídeo só aceita ID do YouTube de 11 caracteres", () => {
  assert.equal(R.videoIdValido("dQw4w9WgXcQ"), true);
  assert.equal(R.videoIdValido(""), false);
  assert.equal(R.videoIdValido("https://youtu.be/dQw4w9WgXcQ"), false);
});

test("links de WhatsApp usam E.164 só com dígitos", () => {
  const links = html.match(/https:\/\/wa\.me\/[^"?]+/g) || [];
  assert.ok(links.length > 0);
  for (const l of links) assert.equal(l, "https://wa.me/5551980109047");
});

test("página fica fora do Google até a publicação ser decidida", () => {
  assert.match(html, /<meta name="robots" content="noindex,follow">/);
});

test("imagem principal declara dimensões e não carrega tardiamente", () => {
  const img = html.match(/<img src="\.\.\/assets\/images\/recupera-vendas-painel[^>]+>/)[0];
  assert.match(img, /width="390" height="844"/);
  assert.doesNotMatch(img, /loading="lazy"/);
});

const css = fs.readFileSync(path.join(__dirname, "..", "recuperacao-de-vendas", "styles", "main.css"), "utf8");

test("animações desligam para quem prefere menos movimento", () => {
  const bloco = css.slice(css.indexOf("@media (prefers-reduced-motion:reduce)"));
  assert.match(bloco, /animation:none !important/);
  assert.match(bloco, /\[data-revelar\] \{ opacity:1; transform:none; \}/);
});

test("simulador avisa que os dados são fictícios", () => {
  const sim = html.slice(html.indexOf("<div class=\"rv-sim\""), html.indexOf("data-sim-status"));
  assert.match(sim, /dados fictícios/);
});

test("link da cópia configurado na página é válido", () => {
  const link = html.match(/data-link-copia="([^"]*)"/)[1];
  assert.equal(R.linkCopiaValido(link), true);
});

test("dúvidas não mandam a pessoa pedir suporte no WhatsApp", () => {
  const faq = html.slice(html.indexOf('class="rv-faq"'), html.indexOf('id="sob-medida"'));
  assert.ok(faq.length > 0);
  assert.doesNotMatch(faq, /wa\.me/);
  assert.match(faq, /Implantar &gt; Nova implantação/);
});

test("WhatsApp da Marcos Dev só aparece como convite para automação sob medida", () => {
  const antesDoFim = html.slice(0, html.indexOf('id="sob-medida"'));
  assert.doesNotMatch(antesDoFim, /wa\.me/);
});
