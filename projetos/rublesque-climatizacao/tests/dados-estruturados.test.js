// Rodar na pasta do projeto: node --test tests/*.test.js
// Confere se o JSON-LD do index.html só usa dados já confirmados.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const blocos = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));

test('há um único bloco JSON-LD válido do tipo HVACBusiness', () => {
  assert.strictEqual(blocos.length, 1);
  assert.strictEqual(blocos[0]['@type'], 'HVACBusiness');
  assert.strictEqual(blocos[0].name, 'Rublesque Climatização');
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
  const s = JSON.stringify(blocos);
  assert.doesNotMatch(s, /openingHours|price|offers|aggregateRating|review/i);
});
