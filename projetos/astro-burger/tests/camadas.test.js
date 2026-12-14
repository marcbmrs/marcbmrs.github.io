const test = require('node:test'); const assert = require('node:assert');
const fs = require('node:fs'); const path = require('node:path'); const vm = require('node:vm');
const raiz = path.join(__dirname, '..');
const ler = (a, nome) => vm.runInNewContext(fs.readFileSync(path.join(raiz, 'scripts', a), 'utf8') + `;${nome}`);
const CAMADAS = ler('camadas.js', 'CAMADAS'); const SIGNOS = ler('dados.js', 'SIGNOS');

test('os 12 lanches têm foto e camadas que existem no disco', () => {
  assert.equal(SIGNOS.length, 12);
  for (const s of SIGNOS) {
    const c = CAMADAS[s.id];
    assert.ok(c && c.camadas && c.camadas.length >= 7, `${s.id} sem camadas`);
    for (const arq of [c.foto, ...c.camadas.map((d) => d.arq)]) assert.ok(fs.existsSync(path.join(raiz, arq)), arq);
    assert.equal(new Set(c.camadas.map((d) => d.z)).size, c.camadas.length, `${s.id}: ordem repetida`);
    assert.ok(c.camadas.slice(0, -1).every((d) => d.nome), `${s.id}: rótulo vazio`);
  }
});
