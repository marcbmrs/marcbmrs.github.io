// Confere o JSON-LD do index.html com os dados de logica.js.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../scripts/logica.js');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const dados = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const hora = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

test('JSON-LD bate com horários e telefone da lógica', () => {
  assert.equal(dados['@type'], 'ExerciseGym');
  assert.equal(dados.telephone.replace(/\D/g, ''), L.WHATSAPP);
  const [semana, sabado] = dados.openingHoursSpecification;
  assert.deepEqual([semana.opens, semana.closes], L.HORARIOS[1].map(hora));
  assert.deepEqual([sabado.opens, sabado.closes], L.HORARIOS[6].map(hora));
  assert.equal(semana.dayOfWeek.length, 5);
});

test('prévia não indexa e não traz nota do Google nos dados estruturados', () => {
  assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
  assert.equal(dados.aggregateRating, undefined);
});

test('todas as imagens declaram largura e altura, e os arquivos existem', () => {
  for (const tag of html.match(/<img\b[^>]*>/g)) {
    assert.match(tag, /width="\d+"/, tag);
    assert.match(tag, /height="\d+"/, tag);
  }
  for (const [, src] of html.matchAll(/(?:src|srcset)="(assets\/[^" ,]+)/g)) {
    assert.ok(fs.existsSync(path.join(__dirname, '..', src)), src);
  }
});

test('imagem de compartilhamento usa endereço completo e o arquivo existe', () => {
  const og = html.match(/<meta property="og:image" content="([^"]+)"/)[1];
  assert.match(og, /^https:\/\/marcosdevweb\.com\.br\/projetos\/ct-imperio-arena\//);
  const arquivo = og.replace(/^https:\/\/[^/]+\/projetos\/ct-imperio-arena\//, '').split('?')[0];
  assert.ok(fs.existsSync(path.join(__dirname, '..', arquivo)), arquivo);
  assert.match(html, /<meta name="twitter:card" content="summary_large_image">/);
});
