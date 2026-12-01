const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const L = require("../scripts/home-logic.js");
const root = path.join(__dirname, "..");

test("link do WhatsApp usa E.164 e codifica a mensagem", () => {
  const url = L.whatsappUrl("Olá & até\nlogo");
  assert.ok(url.startsWith("https://wa.me/5551980109047?text="));
  assert.equal(new URL(url).searchParams.get("text"), "Olá & até\nlogo");
});

test("nome é limpo e limitado", () => {
  assert.equal(L.cleanName("  Padaria \n do   Zé "), "Padaria do Zé");
  assert.equal(L.cleanName("x".repeat(80)).length, 26);
  assert.equal(L.cleanName(null), "");
});

test("mensagem da prévia funciona com e sem nome", () => {
  assert.match(L.previewMessage("Padaria do Zé", "Restaurante"), /Padaria do Zé \(Restaurante\)/);
  assert.match(L.previewMessage("  ", "Restaurante"), /ramo: Restaurante/);
});

test("teste rápido lista somente as respostas não", () => {
  const q = [{ fix: "a" }, { fix: "b" }, { fix: "c" }];
  assert.deepEqual(L.checkResult(q, [true, false, false]).pending.map((i) => i.fix), ["b", "c"]);
  assert.match(L.checkResult(q, [true, true, true]).title, /bem resolvida/);
  assert.match(L.checkResult(q, [false, true, true]).title, /1 ponto /);
  assert.match(L.checkMessage([{ fix: "b" }]), /- b$/);
});

test("tempo inválido não vira número", () => {
  for (const v of [0, -1, NaN, undefined]) assert.equal(L.formatSeconds(v), null);
  assert.equal(L.formatSeconds(640), "0,64 s");
  assert.equal(L.formatSeconds(1840), "1,8 s");
});

test("respostas aparecem conforme o controle avança", () => {
  assert.deepEqual(L.revealedAnswers(50, [30, 50, 80]), [true, true, false]);
});

test("páginas oficiais não usam wa.me sem código do país", () => {
  for (const f of ["index.html", "servicos/criacao-de-sites-para-negocios-locais/index.html", "servicos/sites-para-moveis-planejados/index.html", "conteudos/perfil-profissional-para-psicologos/index.html", "diagnostico/index.html", "diagnostico/scripts/main.js"]) {
    const html = fs.readFileSync(path.join(root, f), "utf8");
    for (const [, n] of html.matchAll(/wa\.me\/(\d+)/g)) assert.equal(n, L.WHATSAPP, f);
  }
});

test("arquivos e âncoras internas da home existem", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  for (const [, ref] of html.matchAll(/(?:href|src|srcset)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|data:)/.test(ref)) continue;
    if (ref.startsWith("#")) {
      assert.ok(html.includes(`id="${ref.slice(1)}"`), `âncora ${ref}`);
      continue;
    }
    assert.ok(fs.existsSync(path.join(root, ref.split(/[#?]/)[0])), `arquivo ${ref}`);
  }
});

test("URL das fontes usa intervalos de peso válidos", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const urls = html.match(/fonts\.googleapis\.com\/css2[^"]+/g);
  assert.ok(urls.length >= 1);
  for (const u of urls) for (const [, a, b] of u.matchAll(/wght@(\d+)\.\.(\d+)/g)) assert.ok(+a >= 100 && +b >= 400 && +a < +b, u);
});

test("cena por dentro: começa e termina fechada, destaca uma camada por passo e não salta", () => {
  for (const p of [0, 7, -3, 99, NaN]) assert.deepEqual(L.sceneAt(p).plane, { y: 0, rx: 0, rz: 0, s: 1 });
  ["photo", "head", "serv", "proof", "wa", "base"].forEach((id, i) => {
    const s = L.sceneAt(i + 1);
    for (const other of L.LAYERS.slice(1)) if (other !== id) assert.ok(s.layers[id].o > s.layers[other].o, `${id} > ${other}`);
  });
  for (let p = 0; p < 7; p += 0.02) assert.ok(Math.abs(L.sceneAt(p + 0.02).plane.rx - L.sceneAt(p).plane.rx) < 2.5);
});

test("home: slides, pontos e cenas têm a mesma quantidade", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const part = html.slice(html.indexOf('id="por-dentro"'), html.indexOf('id="trabalhos"'));
  assert.equal((part.match(/<article>/g) || []).length, 8);
  assert.equal(/class="xp-dots"[^>]*>(.*?)<\/div>/.exec(part)[1].match(/<i>/g).length, 8);
});
