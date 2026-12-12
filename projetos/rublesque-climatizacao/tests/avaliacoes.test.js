// Rodar na pasta do projeto: node --test tests/*.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const secao = html.match(/<section class="secao avaliacoes"[\s\S]*?<\/section>/)[0];
const cartoes = secao.match(/<li class="avaliacao">[\s\S]*?<\/li>/g) || [];

test('seção de avaliações só aparece quando tem cartão, e cada cartão tem texto e autor', () => {
  const escondida = /^<section[^>]*\shidden>/.test(secao);
  assert.strictEqual(escondida, cartoes.length === 0);
  for (const c of cartoes) {
    assert.match(c, /<blockquote>[^<]+<\/blockquote>/);
    assert.match(c, /class="avaliacao__autor">[^<]+/);
  }
});

test('a nota e o total do Google são os mesmos no início e na seção', () => {
  const inicio = html.match(/<a class="nota-google"[\s\S]*?<\/a>/)[0];
  const nota = inicio.match(/<strong>([\d,]+)<\/strong>/)[1];
  const total = inicio.match(/>(\d+) avaliações no Google</)[1];
  assert.ok(inicio.includes(`Nota ${nota} no Google, com ${total} avaliações`));
  assert.ok(secao.includes(`Nota ${nota} em ${total} avaliações, conferida em `));
});

test('os links de avaliações abrem o perfil certo, não o formulário de avaliar', () => {
  const links = html.match(/https:\/\/g\.page\/[^"]+/g);
  assert.deepStrictEqual([...new Set(links)], ['https://g.page/r/CacIXEg2wIoOEBM']);
  assert.strictEqual(links.length, 2);
});
