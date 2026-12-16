const test = require('node:test'); const assert = require('node:assert/strict');
const fs = require('node:fs'); const path = require('node:path');
const L = require('../scripts/logica.js'); const D = require('../scripts/dados.js');
const ler = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('preço: à vista, parcelado e sem valor', () => {
  assert.equal(L.preco({ preco: 599 }), 'R$ 599');
  assert.equal(L.preco({ preco: 1500, parcelas: 10 }), 'R$ 1.500 ou 10x de R$ 150');
  assert.equal(L.preco({ preco: null }), 'Valor na avaliação');
});
test('mensagem junta os cuidados marcados', () => {
  assert.match(L.mensagem([]), /marcar uma avaliação/);
  assert.match(L.mensagem([D.CUIDADOS[0]]), /sobre: otomodelação\./);
  assert.match(L.mensagem(D.CUIDADOS.slice(0, 3)), /otomodelação, botox e preenchimento de olheiras\./);
});
test('link usa número internacional só com dígitos e texto codificado', () => {
  assert.match(D.CLINICA.whatsapp, /^55\d{11}$/);
  const u = new URL(L.link(D.CLINICA.whatsapp, 'a & b?')); assert.equal(u.host, 'wa.me'); assert.equal(u.searchParams.get('text'), 'a & b?');
});
test('marcados: ignora lixo guardado, alterna e circula', () => {
  assert.deepEqual(L.limpar(['testa', 'x', 'testa'], D.CUIDADOS), ['testa']); assert.deepEqual(L.limpar(null, D.CUIDADOS), []);
  assert.deepEqual(L.alternar(['a'], 'b'), ['a', 'b']); assert.deepEqual(L.alternar(['a', 'b'], 'a'), ['b']);
  assert.equal(L.vizinho(D.CUIDADOS, D.CUIDADOS[0].id, -1).id, D.CUIDADOS.at(-1).id); assert.equal(L.vizinho(D.CUIDADOS, D.CUIDADOS.at(-1).id, 1).id, D.CUIDADOS[0].id);
});
test('ponto acompanha a aproximação do espelho', () => {
  assert.deepEqual(L.naTela([0.3, 0.4], [0.3, 0.4], 2), [0.5, 0.5]); assert.deepEqual(L.naTela([0.25, 0.75], [0.5, 0.5], 1), [0.25, 0.75]);
});
test('todo cuidado tem ponto no rosto, texto e id único', () => {
  assert.equal(new Set(D.CUIDADOS.map((c) => c.id)).size, D.CUIDADOS.length);
  for (const c of D.CUIDADOS) { assert.ok(c.ponto.every((v) => v > 0.05 && v < 0.95), c.id); assert.ok(c.texto && c.saber.length === 3, c.id); }
});
test('rolagem: fase vai e volta, meio chega nas pontas e a lente centraliza', () => {
  assert.equal(L.fase(50, 100, 0), 0.5); assert.equal(L.fase(-9, 100, 0), 1); assert.equal(L.fase(200, 100, 0), 0); assert.equal(L.fase(5, 5, 5), 1);
  assert.deepEqual(L.meio([0, 1], [1, 3], 0), [0, 1]); assert.deepEqual(L.meio([0, 1], [1, 3], 1), [1, 3]);
  assert.equal(L.lente([0.5, 0.5, 1]), 'translate(0.00%, 0.00%) scale(1.000)'); assert.equal(L.lente([0.5, 0.25, 2]), 'translate(-50.00%, 0.00%) scale(2.000)');
  for (const c of D.CUIDADOS) assert.equal(c.lente.length, 3, c.id);
  assert.match(ler('scripts/rolagem.js'), /prefers-reduced-motion/);
});
test('todo cuidado tem orientação de antes, depois e alerta', () => {
  for (const c of D.CUIDADOS) assert.equal(D.ZELOS.filter((z) => z.cuidados.includes(c.id)).length, 1, c.id);
  for (const z of D.ZELOS) { assert.equal(z.antes.length, 3, z.id); assert.equal(z.depois.length, 3, z.id); assert.ok(z.alerta, z.id); }
  assert.match(ler('scripts/main.js'), /tel:192/);
});
test('regras de publicidade: conceito marcado, fora do Google e sem promessa', () => {
  const html = ler('index.html'); const tudo = (html + ler('scripts/dados.js')).toLowerCase(); assert.match(html, /ainda não foi revisado pela Tatiane/);
  assert.match(html, /noindex/); assert.match(html, /Não é o site oficial/); assert.match(ler('scripts/main.js'), /Coren-RS/);
  for (const p of ['garantid', 'sem riscos', 'sem dor', '100%', 'melhor de porto alegre', 'especialista', 'resultado imediato', 'definitivo']) assert.ok(!tudo.includes(p), p);
});
test('todo som usado existe e toda imagem do HTML está na pasta', () => {
  const som = ler('scripts/som.js');
  for (const [, s] of ler('scripts/main.js').matchAll(/Som\.(\w+)/g)) assert.match(som, new RegExp(`\\b${s}(:|\\(| ?\\()`), s);
  for (const [, f] of (ler('index.html') + ler('styles/main.css') + ler('scripts/main.js')).matchAll(/(assets\/[\w./-]+\.(?:webp|svg))/g)) assert.ok(fs.existsSync(path.join(__dirname, '..', f)), f);
});
