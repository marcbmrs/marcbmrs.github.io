const test = require('node:test');
const assert = require('node:assert');
const { PADROES, avaliar } = require('../scripts/jogo.js');
const bater = (vaos) => vaos.reduce((t, v) => [...t, t[t.length - 1] + v], [0]);

test('o ritmo exato vale em qualquer velocidade', () => {
  for (const p of PADROES) for (const ms of [180, 400, 750]) assert.equal(avaliar(bater(p.map((v) => v * ms)), p), 'certo');
});
test('uma mão humana, com até 15% de desvio, passa', () => {
  for (const p of PADROES) assert.equal(avaliar(bater(p.map((v, i) => v * 400 * (i % 2 ? 0.87 : 1.13))), p), 'certo');
});
test('bater tudo igual não abre nenhuma rodada', () => {
  for (const p of PADROES) assert.equal(avaliar(bater(p.map(() => 400)), p), 'ritmo');
});
test('ritmo invertido, batida a menos e a mais são recusados', () => {
  assert.equal(avaliar(bater([800, 400]), PADROES[0]), 'ritmo');
  assert.equal(avaliar([0, 400], PADROES[0]), 'faltou');
  assert.equal(avaliar([0, 400, 1200, 1600], PADROES[0]), 'sobrou');
  assert.equal(avaliar([5, 5, 5], PADROES[0]), 'ritmo');
});
