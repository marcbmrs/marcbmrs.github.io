// Confere o que o HTML promete ao Google e a quem compartilha: noindex, aviso de conceito,
// JSON-LD válido com endereço da bio e nenhuma informação inventada (telefone, horário, nota).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const raiz = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const LOJA = require('../scripts/dados.js');

test('a página é conceito: noindex e aviso visível', () => {
  assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
  assert.match(html, /Conceito independente da Marcos Dev · Site não oficial/);
});

test('JSON-LD é válido e usa o endereço da bio, não o do mapa antigo', () => {
  const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(m, 'bloco JSON-LD presente');
  const d = JSON.parse(m[1]);
  assert.equal(d['@type'], 'AutoDealer');
  assert.equal(d.name, LOJA.nome);
  assert.equal(d.address.streetAddress, LOJA.rua);
  assert.equal(d.address.addressLocality, 'Pelotas');
  assert.ok(!/Marc[ií]lio/i.test(m[1]), 'sem o endereço do mapa do Linktree');
  for (const campo of ['telephone', 'openingHours', 'openingHoursSpecification', 'aggregateRating', 'review', 'foundingDate']) {
    assert.equal(d[campo], undefined, `sem ${campo} inventado`);
  }
});

test('sem número de WhatsApp ou link de envio real nesta etapa', () => {
  assert.equal(LOJA.whatsapp, '');
  assert.ok(!/wa\.me\/|api\.whatsapp\.com/.test(html));
  const js = fs.readFileSync(path.join(raiz, 'scripts', 'main.js'), 'utf8');
  assert.ok(!/wa\.me\/|api\.whatsapp\.com/.test(js));
});

test('imagem de compartilhamento existe e tem 1200x630', () => {
  assert.match(html, /og:image" content="[^"]*compartilhar\.jpg"/);
  const buf = fs.readFileSync(path.join(raiz, 'assets', 'images', 'compartilhar.jpg'));
  // Lê largura e altura do primeiro marcador SOF do JPEG.
  let i = 2, w = 0, h = 0;
  while (i < buf.length) {
    const marca = buf[i + 1], tam = buf.readUInt16BE(i + 2);
    if (marca >= 0xc0 && marca <= 0xc2) { h = buf.readUInt16BE(i + 5); w = buf.readUInt16BE(i + 7); break; }
    i += 2 + tam;
  }
  assert.deepEqual([w, h], [1200, 630]);
});

test('toda foto citada no estoque existe nas duas larguras e dois formatos', () => {
  const E = require('../scripts/estoque.js');
  const faltando = [];
  for (const v of E) for (const f of v.fotos) for (const w of ['360w', '600w']) for (const ext of ['avif', 'webp']) {
    const nome = `${v.cod}-${String(f.n).padStart(2, '0')}-${w}.${ext}`;
    if (!fs.existsSync(path.join(raiz, 'assets', 'images', 'estoque', nome))) faltando.push(nome);
  }
  assert.deepEqual(faltando, []);
});

test('ambiente: toda imagem citada existe, a abertura não espera e nenhum PNG privado entrou', () => {
  const js = fs.readFileSync(path.join(raiz, 'scripts', 'main.js'), 'utf8');
  const citadas = new Set([...(html + js).matchAll(/ambiente\/([a-z-]+-\d+w\.(?:avif|webp))/g)].map((m) => m[1]));
  // As chaves vêm de um prefixo montado no script: confere as duas larguras de cada uma.
  for (const nome of ['chave-couro', 'chave-moto']) for (const w of ['240w', '480w']) for (const ext of ['avif', 'webp']) citadas.add(`${nome}-${w}.${ext}`);
  const pasta = path.join(raiz, 'assets', 'images', 'ambiente');
  const faltando = [...citadas].filter((n) => !fs.existsSync(path.join(pasta, n)));
  assert.deepEqual(faltando, []);
  assert.deepEqual(fs.readdirSync(pasta).filter((n) => /\.png$/i.test(n)), [], 'sem PNG original no repositório');

  const fundo = /<picture class="balcao__fundo"[\s\S]*?<\/picture>/.exec(html)[0];
  assert.match(fundo, /media="\(min-width: 960px\)"[^>]*salao-balcao/, 'tela larga baixa só o salão largo');
  assert.match(fundo, /salao-celular/, 'celular baixa o salão em retrato');
  assert.ok(!/loading="lazy"/.test(fundo), 'o fundo da abertura não espera');
  assert.match(fundo, /fetchpriority="high"/);
  const xicara = /<picture class="bancada__xicara"[\s\S]*?<\/picture>/.exec(html)[0];
  assert.ok(!/loading="lazy"/.test(xicara));
  assert.match(html, /ilustrações geradas por IA/, 'o rodapé avisa que o ambiente é ilustração');
});

test('abertura da marca: até 3 s, sem esconder o aviso e sem prender quem chega por link ou com movimento reduzido', () => {
  const css = fs.readFileSync(path.join(raiz, 'styles', 'main.css'), 'utf8');
  const m = /\.entrada \{[^}]*animation: entrada-sai ([\d.]+)s [^;]* ([\d.]+)s forwards/.exec(css);
  assert.ok(m, 'a cortina some sozinha pelo CSS');
  assert.ok(Number(m[1]) + Number(m[2]) <= 3, `abertura em até 3 s (tem ${Number(m[1]) + Number(m[2])} s)`);
  const bloco = /<div class="entrada"[\s\S]*?<\/div>\s*<\/div>|<div class="entrada"[\s\S]*?entrada__aviso[\s\S]*?<\/p>/.exec(html)[0];
  assert.match(bloco, /aria-hidden="true"/);
  assert.match(html, /entrada__aviso">Conceito independente da Marcos Dev/);
  assert.match(html, /sessionStorage\.getItem\('zl-entrada'\) \|\| location\.hash \|\| matchMedia\('\(prefers-reduced-motion: reduce\)'\)/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{ \.entrada \{ display: none; \} \}/);
});
