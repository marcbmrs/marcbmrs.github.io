// Rodar na pasta do projeto: node --test tests/logica.test.js tests/dados-estruturados.test.js
// Confere se os dados estruturados (JSON-LD) do index.html batem com os dados reais de scripts/logica.js.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../scripts/logica.js');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const blocos = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const digitos = (t) => String(t).replace(/\D/g, '');
const DIAS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const hhmm = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');

test('há um único bloco JSON-LD, do tipo HealthAndBeautyBusiness', () => {
  assert.strictEqual(blocos.length, 1);
  assert.strictEqual(blocos[0]['@type'], 'HealthAndBeautyBusiness');
  assert.strictEqual(blocos[0].name, L.CLINICA.nome);
});

test('endereço e telefone vêm de CLINICA', () => {
  const a = blocos[0].address;
  assert.strictEqual(a.streetAddress, L.CLINICA.enderecoSchema);
  assert.strictEqual(a.addressLocality, L.CLINICA.cidade);
  assert.strictEqual(a.addressRegion, L.CLINICA.uf);
  assert.strictEqual(a.postalCode, L.CLINICA.cep);
  assert.strictEqual(digitos(blocos[0].telephone), '55' + digitos(L.CLINICA.telefone));
  assert.ok(blocos[0].sameAs.includes(L.CLINICA.instagram));
});

test('horário bate com HORARIO', () => {
  const h = blocos[0].openingHoursSpecification;
  assert.strictEqual(h.length, 1);
  assert.deepStrictEqual(h[0].dayOfWeek, DIAS_EN.filter((_, i) => L.HORARIO[i]));
  assert.strictEqual(h[0].opens, hhmm(L.HORARIO.find(Boolean)[0]));
  assert.strictEqual(h[0].closes, hhmm(L.HORARIO.find(Boolean)[1]));
});

test('não traz nota nem avaliações (a nota do Google não entra nos dados estruturados)', () => {
  assert.doesNotMatch(JSON.stringify(blocos), /aggregateRating|review/i);
});
