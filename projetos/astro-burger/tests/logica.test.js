const test = require('node:test');
const assert = require('node:assert/strict');
const { SIGNOS } = require('../scripts/dados.js');
const L = require('../scripts/logica.js');
const nome = (m, d) => SIGNOS[L.indicePorData(SIGNOS, new Date(2026, m - 1, d))].signo;

test('signo do dia, inclusive nas viradas e no começo do ano', () => {
  assert.equal(nome(12, 13), 'Sagitário');
  assert.equal(nome(12, 21), 'Sagitário');
  assert.equal(nome(12, 22), 'Capricórnio');
  assert.equal(nome(1, 1), 'Capricórnio');
  assert.equal(nome(1, 20), 'Aquário');
  assert.equal(nome(3, 20), 'Peixes');
  assert.equal(nome(3, 21), 'Áries');
});

test('roda: encaixe, índice e volta completa', () => {
  assert.equal(L.encaixar(-44), -30);
  assert.equal(L.indicePorAngulo(-240), 8);
  assert.equal(L.indicePorAngulo(30), 11);
  assert.equal(L.indicePorAngulo(-720 - 30), 1);
});

test('gira pelo caminho mais curto até o signo', () => {
  assert.equal(L.anguloPara(0, -330), -360);
  assert.equal(L.anguloPara(11, 0), 30);
  for (let i = 0; i < 12; i++) assert.equal(L.indicePorAngulo(L.anguloPara(i, 1234)), i);
});

test('12 signos com preço, link e constelação válidos', () => {
  assert.equal(SIGNOS.length, 12);
  for (const s of SIGNOS) {
    assert.ok(s.preco > 0 && s.ingredientes.length > 20, s.id);
    for (const [a, b] of s.linhas) assert.ok(s.estrelas[a] && s.estrelas[b], s.id);
  }
  assert.equal(L.preco(39.9), 'R$ 39,90');
});

const D = require('../scripts/dados.js');
test('período de cada signo vai até a véspera do seguinte', () => {
  assert.equal(L.periodo(SIGNOS, SIGNOS.findIndex((s) => s.id === 'sagitario')), '22/11 a 21/12');
  assert.equal(L.periodo(SIGNOS, SIGNOS.findIndex((s) => s.id === 'peixes')), '19/02 a 20/03');
});
test('os quatro elementos cobrem os 12 signos sem repetir', () => {
  assert.deepEqual(D.ELEMENTOS.flatMap((e) => e.signos).sort(), SIGNOS.map((s) => s.id).sort());
});
test('aberto, fechado e próxima abertura', () => {
  const em = (d, h, m = 0) => L.situacao(D.FUNCIONAMENTO, new Date(2026, 11, d, h, m)).texto; // 13/12/2026 é domingo
  assert.equal(em(13, 20), 'Abre amanhã às 19h');
  assert.equal(em(14, 18, 59), 'Abre hoje às 19h');
  assert.equal(em(14, 19), 'Aberto até as 23h30');
  assert.equal(em(14, 23, 30), 'Abre amanhã às 19h');
  assert.equal(em(19, 23, 45), 'Abre segunda às 19h');
});

test('sacola soma em centavos e monta o texto do WhatsApp', () => {
  const itens = [{ nome: 'Ariano', preco: 38.9, qtd: 3 }, { nome: 'Batata palito', preco: 9.9, qtd: 1 }];
  assert.equal(L.total(itens), 126.6);
  const t = L.textoPedido(itens, 'entrega');
  assert.match(t, /3x Ariano: R\$ 116,70/); assert.match(t, /Total dos itens: R\$ 126,60/); assert.match(t, /Meu endereço: $/);
  assert.match(L.textoPedido(itens, 'retirada'), /retirar no local/);
  assert.equal(L.textoPedido([], 'entrega'), 'Oi! Quero fazer um pedido.');
});
test('link do WhatsApp usa número internacional e preserva o texto', () => {
  const u = new URL(L.linkWhatsapp(D.WHATSAPP, 'Olá & até já\n1x Ariano'));
  assert.match(u.pathname, /^\/55\d{11}$/); assert.equal(u.searchParams.get('text'), 'Olá & até já\n1x Ariano');
});
test('acompanhamentos têm preço e não repetem o id de um signo', () => {
  const ids = [...D.SIGNOS, ...D.ACOMPANHAMENTOS].map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length); D.ACOMPANHAMENTOS.forEach((a) => assert.ok(a.preco > 0));
});
