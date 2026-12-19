const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { Logica: L } = require('../scripts/logica.js');
const { LOJA, OFERTAS, PORTOES, CENAS } = require('../scripts/dados.js');
const { ESTOQUE } = require('../scripts/estoque.js');
const raiz = path.join(__dirname, '..');

test('preço, km e hora do jeito brasileiro', () => {
  assert.equal(L.reais(105900), 'R$ 105.900');
  assert.equal(L.milhar(807), '807');
  assert.equal(L.hora(18 + 20 / 60), '18h20');
  assert.equal(L.hora(14), '14h');
});

test('aberta ou fechada no horário da loja', () => {
  const s = (dia, hora) => L.status({ dia, hora }, LOJA.semana);
  assert.deepEqual(s(1, 10), { aberta: true, texto: 'Aberta até 18h20' });
  assert.equal(s(1, 8).texto, 'Abre hoje às 8h30');
  assert.equal(s(6, 15).texto, 'Abre segunda às 8h30');
  assert.equal(s(0, 12).texto, 'Abre amanhã às 8h30');
  // 01h de segunda em UTC ainda é domingo à noite em Viamão
  assert.equal(L.agora(new Date('2026-12-21T01:00:00Z'), LOJA.fuso).dia, 0);
});

test('todo portão tem carro e "até 90 mil" respeita o teto', () => {
  for (const p of PORTOES) assert.ok(L.doPortao(ESTOQUE, p.id).length >= 2, p.id);
  for (const c of L.doPortao(ESTOQUE, 'ate90')) assert.ok(c.preco <= 90000, c.id);
  // nenhum carro barato fica de fora do portão do preço
  for (const c of ESTOQUE) if (c.preco <= 90000) assert.ok(c.portoes.includes('ate90'), c.id);
  const precos = L.doPortao(ESTOQUE, 'suv').map((c) => c.preco);
  assert.deepEqual(precos, [...precos].sort((a, b) => a - b));
  assert.equal(L.daVitrine(ESTOQUE, OFERTAS).length, 3);
});

test('as vagas giram sem repetir carro', () => {
  const l = ['a', 'b', 'c', 'd'];
  assert.deepEqual(L.vagas(l, 3), ['d', 'a', 'b']);
  assert.deepEqual(L.vagas(['a', 'b'], 1), ['b', 'a']);
  assert.equal(L.anda(0, -1, 4), 3);
  assert.equal(L.anda(3, 1, 4), 0);
});

test('busca ignora acento, aceita várias palavras e respeita o teto', () => {
  assert.ok(L.busca(ESTOQUE, 'hibrido').length >= 3);
  assert.ok(L.busca(ESTOQUE, 'corolla vermelha').every((c) => c.nome === 'Corolla'));
  assert.ok(L.busca(ESTOQUE, '', 70000).every((c) => c.preco <= 70000));
  assert.equal(L.busca(ESTOQUE, 'fusca').length, 0);
});

test('o giro escolhe o lado certo e não dá salto de largura', () => {
  const l = { frente: [0, 0, 2, 1], quarto: [0, 0, 4, 1], perfil: [0, 0, 4.6, 1], tras: [0, 0, 4, 1] };
  assert.equal(L.pose(0, l).lado, 'frente');
  assert.deepEqual([L.pose(-45, l).lado, L.pose(-45, l).espelha, L.pose(-45, l).estica], ['quarto', true, 1]);
  assert.equal(L.pose(90, l).lado, 'perfil');
  assert.equal(L.pose(170, l).lado, 'tras');
  for (let g = -135; g < 135; g++) assert.ok(Math.abs(L.pose(g, l).larg - L.pose(g + 1, l).larg) < 0.06, String(g));
});

test('os três lugares ficam acima do painel e dentro do salão', () => {
  for (const c of Object.values(CENAS)) for (const livre of [0, (c.frente[0] + c.frente[1]) / 2, 9999]) {
    const [f, e, d] = L.lugares(c, livre);
    assert.ok(f.y >= c.frente[0] && f.y <= c.frente[1]);
    assert.ok(e.y < f.y && e.y > c.hor && e.x < f.x && d.x > f.x);
    assert.ok(L.ppm(c, f.y) > L.ppm(c, e.y));
  }
});

test('mensagem leva o carro e a troca', () => {
  const c = ESTOQUE.find((x) => x.id === '2170');
  const m = L.mensagem(c, { modelo: 'Gol 1.0', ano: '2015', km: '90.000' });
  assert.match(m, /Toyota Corolla XEi 2\.0, 2017\/2018, 57\.018 km, R\$ 105\.900/);
  assert.match(m, /Tenho para a troca: Gol 1\.0, 2015, 90\.000 km\./);
  assert.doesNotMatch(L.mensagem(c, { modelo: ' ' }), /troca/);
  assert.match(L.mensagem(null, { modelo: 'Gol' }), /Podem avaliar/);
  assert.match(L.link('', 'a b&c'), /^https:\/\/wa\.me\/\?text=a%20b%26c$/);
});

test('toda imagem citada no estoque existe e tem dados completos', () => {
  for (const c of ESTOQUE) {
    for (const l of ['quarto', 'perfil', 'frente', 'tras']) assert.ok(fs.existsSync(path.join(raiz, `assets/images/carros/${c.id}-${l}.webp`)), `${c.id} ${l}`);
    for (let n = 1; n <= c.fotos; n++) assert.ok(fs.existsSync(path.join(raiz, `assets/images/fotos/${c.id}-${n}.webp`)), `${c.id} foto ${n}`);
    assert.ok(c.preco > 10000 && c.km > 0 && c.cor && c.cambio && c.combustivel, c.id);
  }
});

test('página: conceito avisado, fora do Google e dados estruturados iguais aos da loja', () => {
  const h = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
  assert.match(h, /name="robots" content="noindex/);
  assert.match(h, /Não é o site oficial/);
  const j = JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(j['@type'], 'AutoDealer');
  assert.equal(j.name, LOJA.nome);
  assert.ok(LOJA.endereco.includes('1130') && j.address.streetAddress.includes('1130'));
  assert.equal(j.aggregateRating, undefined);
});

test('a troca de ângulo é gradual e o carro nunca fica transparente', () => {
  const l = { frente: [1, 1, 1.8, 1.5], quarto: [1, 1, 3.4, 1.5], perfil: [1, 1, 4.2, 1.5], tras: [1, 1, 3.3, 1.5] };
  const forca = (g) => Object.fromEntries(L.camadas(g, l).map((c) => [c.lado, c.forca]));
  for (const [g, lado] of [[0, 'frente'], [45, 'quarto'], [-45, 'quarto'], [90, 'perfil'], [135, 'tras'], [170, 'tras']]) assert.deepEqual(forca(g), { [lado]: 1 }, String(g));
  for (let g = -140; g < 140; g += 0.25) {
    const a = forca(g); const b = forca(g + 0.25); assert.equal(Math.max(...Object.values(a)), 1, String(g));
    for (const { 0: lado } of L.LADOS) assert.ok(Math.abs((a[lado] || 0) - (b[lado] || 0)) < 0.1, `${g} ${lado}`);
  }
});

test('o giro passa pelos pontos marcados sem parar no meio nem passar do valor', () => {
  const k = [[0, 45], [0.3, 90], [0.6, 130], [0.85, 90], [1, 90]];
  for (const [t, v] of k) assert.ok(Math.abs(L.chaves(k, t) - v) < 1e-9, String(t));
  assert.ok(L.chaves(k, 0.31) - L.chaves(k, 0.29) > 2);
  for (let t = 0; t <= 1; t += 0.01) { const v = L.chaves(k, t); assert.ok(v >= 45 && v <= 130.0001, String(t)); }
});
