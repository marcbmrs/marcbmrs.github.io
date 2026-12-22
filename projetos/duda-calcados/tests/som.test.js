const test = require('node:test');
const assert = require('node:assert');
const { criarSom } = require('../scripts/som.js');

// Contexto de áudio de mentira: conta o que foi criado e tocado.
function fabrica() {
  const conta = { contextos: 0, fontes: 0, osciladores: 0 };
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
  const no = extra => Object.assign({ connect() {}, start() {}, stop() {} }, extra);
  function Contexto() {
    conta.contextos++;
    this.sampleRate = 8000; this.currentTime = 0; this.state = 'running'; this.destination = {};
    this.createBuffer = (c, n) => ({ getChannelData: () => new Float32Array(n) });
    this.createBufferSource = () => { conta.fontes++; return no({ buffer: null }); };
    this.createBiquadFilter = () => no({ type: '', Q: param(), frequency: param() });
    this.createGain = () => no({ gain: param() });
    this.createOscillator = () => { conta.osciladores++; return no({ type: '', frequency: param() }); };
  }
  return { Contexto, conta };
}

test('som começa desligado e não cria contexto de áudio nem toca sozinho', () => {
  const { Contexto, conta } = fabrica();
  const som = criarSom(Contexto);
  assert.strictEqual(som.estaLigado(), false);
  ['deslizar', 'tampa', 'seda', 'confirma'].forEach(n => assert.strictEqual(som.tocar(n), false));
  assert.deepStrictEqual(conta, { contextos: 0, fontes: 0, osciladores: 0 });
});

test('depois de ligar, os quatro efeitos tocam; desligar volta ao silêncio', () => {
  const { Contexto, conta } = fabrica();
  const som = criarSom(Contexto);
  assert.strictEqual(som.alternar(), true);
  assert.deepStrictEqual(som.efeitos.sort(), ['confirma', 'deslizar', 'seda', 'tampa']);
  som.efeitos.forEach(n => assert.strictEqual(som.tocar(n), true, n));
  assert.strictEqual(conta.contextos, 1);
  assert.ok(conta.fontes > 0 && conta.osciladores > 0);
  assert.strictEqual(som.tocar('nao-existe'), false);
  assert.strictEqual(som.alternar(), false);
  const antes = conta.fontes;
  assert.strictEqual(som.tocar('seda'), false);
  assert.strictEqual(conta.fontes, antes);
});

test('sem suporte a áudio no navegador, nada quebra e o som fica desligado', () => {
  const som = criarSom(undefined);
  assert.strictEqual(som.ligar(), false);
  assert.strictEqual(som.estaLigado(), false);
  assert.strictEqual(som.tocar('tampa'), false);
});
