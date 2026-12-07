// Rodar na pasta do projeto: node --test tests/*.test.js
// Confere se o JSON-LD do index.html só usa dados já confirmados.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const todos = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const site = todos.filter((b) => b['@type'] === 'WebSite');
// Os testes abaixo olham a empresa em blocos[0].
const blocos = todos.filter((b) => b['@type'] === 'HVACBusiness');
const URL_SITE = 'https://rublesque.marcosdevweb.com.br/';

test('JSON-LD válido: um WebSite e um HVACBusiness, ligados pelo @id', () => {
  assert.strictEqual(todos.length, 2);
  assert.strictEqual(site.length, 1);
  assert.strictEqual(blocos.length, 1);
  assert.strictEqual(blocos[0].name, 'Rublesque Climatização');
  assert.strictEqual(site[0].name, blocos[0].name);
  assert.strictEqual(site[0].url, URL_SITE);
  assert.strictEqual(site[0].publisher['@id'], blocos[0]['@id']);
});

test('imagens citadas nos metadados existem no projeto e ficam no subdomínio', () => {
  const urls = [blocos[0].image, blocos[0].logo];
  for (const m of html.matchAll(/(?:og:image|twitter:image)" content="([^"]+)"/g)) urls.push(m[1]);
  for (const m of html.matchAll(/<link rel="(?:icon|apple-touch-icon)" href="([^"]+)"/g)) urls.push(URL_SITE + m[1]);
  assert.ok(urls.length >= 6);
  for (const u of urls) {
    assert.ok(u.startsWith(URL_SITE), u);
    assert.ok(fs.existsSync(path.join(__dirname, '..', u.slice(URL_SITE.length))), u);
  }
});

test('área atendida é só Porto Alegre', () => {
  assert.strictEqual(blocos[0].areaServed.name, 'Porto Alegre');
  assert.strictEqual(blocos[0].address.addressLocality, 'Porto Alegre');
  assert.ok(!blocos[0].address.streetAddress);
});

test('telefone e endereço da página batem com o WhatsApp de logica.js', () => {
  const L = require('../scripts/logica.js');
  assert.strictEqual(blocos[0].telephone.replace(/\D/g, ''), L.WHATSAPP);
  assert.strictEqual(blocos[0].url, 'https://rublesque.marcosdevweb.com.br/');
});

test('sem dado ainda não confirmado: horário, preço, nota ou avaliações', () => {
  const s = JSON.stringify(todos);
  assert.doesNotMatch(s, /openingHours|price|offers|aggregateRating|review/i);
});
