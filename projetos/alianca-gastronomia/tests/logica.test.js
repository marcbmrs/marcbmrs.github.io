// Rodar na pasta do projeto: node --test tests/logica.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../scripts/logica.js');
const D = require('../scripts/dados.js');
const A = require('../scripts/burger-arte.js');
const em = (s) => L.statusLoja(new Date(s + '-03:00'), D.horarios);

test('status segue os horários reais, nos limites', () => {
  assert.equal(em('2026-11-30T14:56:00').texto, 'Abre quarta às 18h'); // segunda
  assert.equal(em('2026-12-01T20:00:00').texto, 'Abre amanhã às 18h'); // terça
  assert.equal(em('2026-12-02T17:59:00').texto, 'Abre hoje às 18h');
  assert.deepEqual(em('2026-12-02T18:00:00'), { aberto: true, dia: 3, texto: 'Aberto até 22h' });
  assert.equal(em('2026-12-02T21:59:00').aberto, true);
  assert.equal(em('2026-12-02T22:00:00').aberto, false);
  assert.equal(em('2026-12-05T22:30:00').texto, 'Aberto até 23h');
  assert.equal(em('2026-12-06T22:00:00').texto, 'Abre quarta às 18h');
});

test('status usa o fuso da loja, não o do visitante', () => {
  assert.equal(L.statusLoja(new Date('2026-12-03T00:30:00Z'), D.horarios).aberto, true); // quarta, 21h30
});

test('busca ignora acento e caixa e procura no cardápio todo', () => {
  assert.deepEqual(L.filtrar(D.itens, 'burgers', 'GAUCHO').map((i) => i.id), ['gaucho']);
  assert.deepEqual(L.filtrar(D.itens, 'burgers', 'tilapia').map((i) => i.id), ['tilapia']);
  assert.equal(L.filtrar(D.itens, 'burgers', 'xyz').length, 0);
});

test('toda categoria tem item e só devolve o que é dela', () => {
  D.categorias.forEach((c) => {
    const r = L.filtrar(D.itens, c.id, '');
    assert.ok(r.length, c.id);
    assert.ok(r.every((i) => i.tags.includes(c.id)));
  });
});

test('quantidade nunca fica negativa, respeita o limite e não altera a original', () => {
  const a = { alianca: 1 };
  assert.deepEqual(L.mudarQtd(a, 'alianca', -1), {});
  assert.deepEqual(L.mudarQtd({}, 'alianca', -1), {});
  assert.equal(L.mudarQtd({ alianca: 20 }, 'alianca', 1).alianca, 20);
  assert.deepEqual(a, { alianca: 1 });
});

test('lista salva corrompida é saneada', () => {
  assert.deepEqual(L.sanear({ alianca: 2, sumiu: 3, smash: -1, gaucho: 'x' }, D.itens), { alianca: 2 });
  assert.deepEqual(L.sanear(null, D.itens), {});
});

test('texto para compartilhar', () => {
  assert.equal(L.textoLista({ alianca: 2 }, D.itens), 'Minha pedida no Aliança 🍔\n2x Aliança');
});

test('gesto: distância, peteleco e toque acidental', () => {
  assert.equal(L.decidirGesto(120, 900, 100), 1);
  assert.equal(L.decidirGesto(-50, 60, 100), -1);
  assert.equal(L.decidirGesto(40, 600, 100), 0);
  assert.equal(L.decidirGesto(10, 5, 100), 0);
});

test('ids únicos, camadas desenháveis e bacon só quando descrito', () => {
  assert.equal(new Set(D.itens.map((i) => i.id)).size, D.itens.length);
  D.burgers.forEach((b) => {
    b.camadas.forEach((c) => assert.ok(A.existe(c), b.id + ':' + c));
    assert.equal(b.camadas.includes('bacon'), /bacon crocante/.test(b.desc), b.id);
  });
});

test('arquivos locais citados no HTML existem', () => {
  const raiz = path.join(__dirname, '..');
  const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
  const refs = [...html.matchAll(/(?:src|href)="((?:assets|styles|scripts)\/[^"]+)"/g)].map((m) => m[1]);
  [...html.matchAll(/(assets\/images\/\S+?) \d+w/g)].forEach((m) => refs.push(m[1]));
  assert.ok(refs.length > 5);
  refs.forEach((r) => assert.ok(fs.existsSync(path.join(raiz, r)), r));
});
