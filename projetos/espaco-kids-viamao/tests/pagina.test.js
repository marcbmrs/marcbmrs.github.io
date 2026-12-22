// Confere o index.html contra os dados de scripts/logica.js e os limites da prévia.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../scripts/logica.js');

const raiz = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const main = fs.readFileSync(path.join(raiz, 'scripts', 'main.js'), 'utf8');

test('a prévia é identificada e fica fora dos buscadores', () => {
  assert.match(html, /<html lang="pt-BR">/);
  assert.match(html, /<meta name="robots" content="noindex,nofollow">/);
  assert.match(html, /Prévia conceitual independente · Marcos Dev/);
  assert.match(html, /Ilustração conceitual/);
  assert.match(html, /As oficinas e os horários por turno precisam ser confirmados com a equipe\./);
  assert.doesNotMatch(html.split('</head>')[1], /marcosdevweb\.com\.br\/projetos\/espaco-kids-viamao/, 'URL pública apenas nos metadados');
});

test('Open Graph e Twitter usam a mesma capa local e identificam o conceito', () => {
  const base = 'https://marcosdevweb.com.br/projetos/espaco-kids-viamao/';
  const capa = 'assets/images/og-espaco-kids-viamao.jpg';
  const head = html.split('</head>')[0];
  const meta = Object.fromEntries(Array.from(head.matchAll(/<meta (?:name="(twitter:[^"]+)"|property="(og:[^"]+)") content="([^"]+)"/g),
    ([, twitter, og, valor]) => [twitter || og, valor]));
  assert.equal(meta['og:url'], base);
  assert.equal(meta['og:image'], base + capa);
  assert.equal(meta['og:image:type'], 'image/jpeg');
  assert.equal(meta['og:image:width'], '1200');
  assert.equal(meta['og:image:height'], '630');
  assert.equal(meta['twitter:card'], 'summary_large_image');
  assert.match(meta['og:description'], /prévia conceitual independente/i);
  for (const campo of ['title', 'description', 'image', 'image:alt']) {
    assert.ok(meta['og:' + campo]);
    assert.equal(meta['twitter:' + campo], meta['og:' + campo]);
  }
  assert.equal(fs.readFileSync(path.join(raiz, capa)).readUInt16BE(0), 0xffd8);
});

test('a lista sem JavaScript traz os mesmos planetas, textos e opções dos dados', () => {
  for (const p of L.PLANETAS) {
    assert.ok(html.includes(`<h3>${p.nome}</h3>`), p.nome);
    assert.ok(html.includes(p.texto), `texto de ${p.nome}`);
    assert.ok(html.includes(p.interesses.map((i) => i.nome).join(', ')), `opções de ${p.nome}`);
  }
});

test('o link de WhatsApp sem JavaScript é a mensagem padrão, sem telefone', () => {
  const href = html.match(/id="abrir-whats" href="([^"]+)"/)[1];
  assert.equal(href, L.linkWhatsApp(L.MENSAGEM_VAZIA));
  assert.ok(!/wa\.me\/\d/.test(html + main), 'nenhum número no endereço');
});

test('todas as imagens usadas existem em AVIF e WebP', () => {
  const nomes = new Set(['foguete', 'astronauta-acena', 'astronauta-lista', ...L.PLANETAS.map((p) => `planeta-${p.id}`)]);
  for (const n of nomes) {
    for (const ext of ['avif', 'webp']) {
      assert.ok(fs.existsSync(path.join(raiz, 'assets', 'images', `${n}.${ext}`)), `${n}.${ext}`);
    }
  }
  for (const m of html.matchAll(/(?:src|srcset|href)="(assets\/[^"]+)"/g)) {
    assert.ok(fs.existsSync(path.join(raiz, m[1])), m[1]);
  }
});

test('sem rastreamento, formulário de envio ou armazenamento de dados', () => {
  const tudo = html + main;
  for (const proibido of ['localStorage', 'sessionStorage', 'document.cookie', 'gtag(', 'fbq(', '<form action', 'fetch(']) {
    assert.ok(!tudo.includes(proibido), proibido);
  }
});
