/* Rodar: node --test tests/locadora.test.js
   Garante que o conteúdo existe em HTML, sem depender do 3D, e que capas e fichas combinam. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const raiz = path.join(__dirname, "..");
const ler = (p) => fs.readFileSync(path.join(raiz, p), "utf8");
const html = ler("index.html"), capas = ler("scripts/locadora/capas.js"), css = ler("styles/locadora.css");
const fitas = [...html.matchAll(/<article class="fita" data-id="([^"]+)"([^>]*)>([\s\S]*?)<\/article>/g)].map(([, id, attrs, corpo]) => ({ id, attrs, corpo }));

test("um único h1, com texto real e a palavra sites", () => {
  const h1 = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)];
  assert.equal(h1.length, 1);
  assert.match(h1[0][1], /sites/i);
});

test("toda fita tem título, gênero, sinopse e link no HTML", () => {
  assert.equal(fitas.length, 9);
  for (const f of fitas) {
    assert.match(f.corpo, /<h2[^>]*>[^<]+<\/h2>/, f.id);
    assert.match(f.corpo, /class="genero">[^<]+</, f.id);
    assert.match(f.corpo, /class="sinopse">[^<]+</, f.id);
    assert.match(f.corpo, /<a [^>]*href="[^"#]+"/, f.id);
  }
});

test("toda fita tem arte de capa e cores definidas", () => {
  for (const { id } of fitas) {
    assert.ok(capas.includes(`"${id}"(g,`), `sem arte: ${id}`);
    assert.ok(capas.includes(`"${id}": { fundo:`), `sem cores: ${id}`);
  }
});

test("links e imagens locais existem", () => {
  for (const f of fitas) {
    const href = f.corpo.match(/href="([^"]+)"/)[1];
    if (href.startsWith("http")) continue;
    assert.ok(fs.existsSync(path.join(raiz, href, "index.html")), href);
  }
  const bases = { P: "projetos/", M: "projetos/modelos-de-sites/assets/images/", HOME: "assets/images/" };
  for (const [, b, p] of capas.matchAll(/\b(P|M|HOME) \+ "([^"]+)"/g)) assert.ok(fs.existsSync(path.join(raiz, bases[b], p)), p);
  for (const [, p] of capas.matchAll(/"(assets\/images\/[^"]+)"/g)) assert.ok(fs.existsSync(path.join(raiz, p)), p);
});

test("demonstrações não se passam por site no ar", () => {
  for (const f of fitas) if (/modelos-de-sites|data-conceito|astro-burger/.test(f.corpo + f.attrs)) assert.ok(!/data-real/.test(f.attrs), f.id);
});

test("WhatsApp em formato internacional e página aberta para a busca", () => {
  for (const [, n] of (html + ler("scripts/locadora/main.js")).matchAll(/wa\.me\/([^?"`]+)/g)) assert.equal(n, "5551980109047");
  assert.ok(!/noindex/.test(html));
  assert.match(html, /rel="canonical" href="https:\/\/marcosdevweb\.com\.br\/"/);
  JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const og = html.match(/og:image" content="https:\/\/marcosdevweb\.com\.br\/([^"]+)"/)[1];
  assert.ok(fs.existsSync(path.join(raiz, og)), og);
});

test("sem 3D a lista aparece; movimento reduzido é respeitado", () => {
  assert.match(css, /#cena, \.palco, \.virar, \.rever, \.abertura, \.pular-abertura \{ display: none; \}/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.ok(!/<html[^>]*class=/.test(html), "o modo 3D só pode ser ligado por script");
});

test("seções da locadora: títulos, âncoras e arquivos existem", () => {
  const base = raiz, pagina = html;
  const ids = [...pagina.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, "ids repetidos");
  for (const [, id] of pagina.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(id), `âncora #${id}`);
  for (const id of ["antes-e-depois", "como-funciona", "analise", "trabalhos", "balcao", "fim"]) assert.ok(ids.includes(id), id);
  assert.equal((pagina.match(/<h1[\s>]/g) || []).length, 1);
  assert.equal((pagina.match(/<details /g) || []).length, 6);
  const locais = [...pagina.matchAll(/(?:src|srcset|href)="((?:styles\/|scripts\/|assets\/|projetos\/|servicos\/|briefing\/|privacidade\/|presenca-local-google\/)[^"#?\s]*)/g)].map((m) => m[1]);
  for (const a of locais) assert.ok(fs.existsSync(path.join(base, a)), a);
});

test("biblioteca 3D hospedada no próprio site e sem sobras de teste", () => {
  assert.ok(!/jsdelivr|unpkg/.test(html));
  const mapa = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
  const cena = ler("scripts/locadora/cena.js");
  for (const [, m] of cena.matchAll(/from "(three[^"]*)"/g)) {
    const alvo = m === "three" ? mapa.three : m.replace("three/addons/", mapa["three/addons/"]);
    assert.ok(fs.existsSync(path.join(raiz, alvo)), alvo);
  }
  assert.ok(!/__cena|congelar/.test(cena + ler("scripts/locadora/main.js")));
});

test("links de outras páginas para seções da inicial continuam valendo", () => {
  for (const p of ["servicos/criacao-de-sites-para-negocios-locais/index.html", "servicos/sites-para-moveis-planejados/index.html"])
    for (const [, id] of ler(p).matchAll(/href="\.\.\/\.\.\/#([^"]+)"/g)) assert.ok(html.includes(`id="${id}"`), `${p} aponta para #${id}`);
});

test("cada site tem seu vídeo leve no verso, baixado só ao virar", () => {
  for (const { id } of fitas) {
    const arq = path.join(raiz, `assets/media/verso-${id}.mp4`);
    if (id === "sua") { assert.ok(!fs.existsSync(arq)); continue; }
    assert.ok(fs.existsSync(arq), id);
    assert.ok(fs.statSync(arq).size < 900 * 1024, `${id} pesado demais`);
  }
  assert.ok(!html.includes("assets/media/verso-"), "o vídeo não pode ser pedido na abertura");
  assert.match(ler("scripts/locadora/main.js"), /semVideo = calmo \|\| navigator\.connection\?\.saveData/);
});

test("conceito sem acordo com o negócio fica identificado", () => {
  const astro = fitas.find((f) => f.id === "astro-burger");
  assert.match(astro.attrs, /data-conceito/);
  assert.match(css, /\[data-conceito\][^{]*::after \{ content: " \(conceito não oficial\)"/);
});

test("arquivos da locadora usam uma única versão, para não misturar com o cache", () => {
  const alvos = ["styles/locadora.css", "styles/locadora-secoes.css", ...fs.readdirSync(path.join(raiz, "scripts/locadora")).map((f) => `scripts/locadora/${f}`)];
  const versoes = alvos.map((a) => (html.match(new RegExp(`"(?:\\./)?${a.replace(/[.]/g, "\\.")}\\?v=([^"]+)"`)) || [])[1]);
  assert.ok(versoes.every(Boolean), "arquivo sem versão");
  assert.equal(new Set(versoes).size, 1);
  for (const a of alvos) assert.ok(fs.existsSync(path.join(raiz, a)), a);
});
