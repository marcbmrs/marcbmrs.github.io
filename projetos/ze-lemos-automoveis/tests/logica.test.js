// Rodar: node --test tests/logica.test.js tests/dados-estruturados.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../scripts/logica.js');
const ESTOQUE = require('../scripts/estoque.js');

const cods = (itens) => itens.map((i) => (i.v || i).cod);
const memoria = () => { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, m }; };

test('a amostra tem 20 anúncios, com zeros iniciais nos códigos', () => {
  assert.equal(ESTOQUE.length, 20);
  for (const v of ESTOQUE) assert.match(v.cod, /^0\d{4}$/);
  assert.equal(ESTOQUE.filter((v) => v.tipo === 'moto').length, 4);
});

test('a chave Moto só mostra motos, e todas aparecem ao ampliar o limite', () => {
  const r = L.sugerir(ESTOQUE, 'moto', L.TETO_MAX);
  assert.ok(r.dentro.length > 0);
  assert.ok(r.dentro.every((i) => i.v.tipo === 'moto'));
  assert.deepEqual(cods(r.dentro).sort(), ['00657', '00892', '00895', '00925']);
  assert.equal(r.acima.length, 0);
});

test('nenhuma outra chave mistura motos', () => {
  for (const it of L.INTENCOES.filter((i) => i.id !== 'moto')) {
    const r = L.sugerir(ESTOQUE, it.id, L.TETO_MAX);
    assert.ok(r.dentro.every((i) => i.v.tipo === 'carro'), it.id);
  }
});

test('o teto separa o que cabe do que fica acima, e o 208 só aparece ao ampliar', () => {
  const r = L.sugerir(ESTOQUE, 'familia', 67000);
  assert.ok(cods(r.dentro).includes('00878'));
  assert.ok(cods(r.dentro).includes('00853'));
  assert.ok(!cods(r.dentro).includes('00863'));
  assert.ok(r.dentro.every((i) => i.v.preco <= 67000));
  assert.equal(r.proximoTeto, 68900);
  const ampliado = L.sugerir(ESTOQUE, 'familia', r.proximoTeto);
  assert.ok(cods(ampliado.dentro).includes('00863'));
});

test('cada sugestão explica por que aparece', () => {
  const r = L.sugerir(ESTOQUE, 'familia', 67000);
  for (const i of r.dentro) {
    assert.ok(i.motivos.includes('Automático'));
    assert.ok(i.motivos.length >= 2);
  }
});

test('o limite fica entre o mínimo e o máximo e guarda o preço exato', () => {
  assert.equal(L.limitarTeto(5), L.TETO_MIN);
  assert.equal(L.limitarTeto(999999), L.TETO_MAX);
  assert.equal(L.limitarTeto(66900), 66900);
});

// Regressão (Codex, 21/12): "Ampliar até R$ 68.900" aplicava R$ 69 mil.
test('ampliar aplica exatamente o limite prometido', () => {
  const r = L.sugerir(ESTOQUE, 'familia', 67000);
  const prometido = r.proximoTeto;
  assert.equal(prometido, 68900);
  const aplicado = L.limitarTeto(prometido);
  assert.equal(aplicado, prometido);
  assert.equal(L.precoCurto(aplicado), 'R$ 68.900');
  const arm = memoria(); const e = L.estadoVazio(); e.tetos.familia = aplicado; L.salvar(arm, e);
  assert.equal(L.carregar(arm, ESTOQUE).tetos.familia, 68900);
  for (const v of ESTOQUE) if (v.preco >= L.TETO_MIN && v.preco <= L.TETO_MAX) assert.equal(L.limitarTeto(v.preco), v.preco, v.cod);
});

test('filtro do estoque por tipo e ordem de preço', () => {
  const motos = L.filtrarEstoque(ESTOQUE, { tipo: 'moto' });
  assert.equal(motos.length, 4);
  const carros = L.filtrarEstoque(ESTOQUE, { tipo: 'carro', ordem: 'maior' });
  assert.equal(carros.length, 16);
  assert.ok(carros[0].preco >= carros[carros.length - 1].preco);
});

test('duelo com o mesmo preço mostra diferença zero', () => {
  const a = L.existe(ESTOQUE, '00878');
  const b = L.existe(ESTOQUE, '00853');
  const c = L.comparar(a, b);
  assert.equal(c.diferenca, 0);
  assert.equal(c.maisCaro, null);
  assert.match(c.texto, /Mesmo preço/);
  const d = L.comparar(a, L.existe(ESTOQUE, '00863'));
  assert.equal(d.diferenca, 2000);
  assert.equal(d.maisCaro, '00863');
});

test('guardar, remover e o par do duelo', () => {
  let ch = [];
  ch = L.alternarChave(ch, '00878');
  ch = L.alternarChave(ch, '00853');
  ch = L.alternarChave(ch, '00936');
  assert.deepEqual(ch, ['00878', '00853', '00936']);
  ch = L.removerChave(ch, '00853');
  assert.deepEqual(ch, ['00878', '00936']);
  ch = L.alternarChave(ch, '00878');
  assert.deepEqual(ch, ['00936']);
  assert.deepEqual(L.parDoDuelo(['00878', '00853', '00936'], ['00936']), ['00936', '00878']);
  assert.deepEqual(L.parDoDuelo(['00878'], ['00853', '00878']), ['00878']);
});

test('a mensagem não leva a chave descartada', () => {
  let ch = ['00878', '00853'];
  const antes = L.montarMensagem(ESTOQUE, ch);
  assert.match(antes, /00878/);
  assert.match(antes, /00853/);
  ch = L.removerChave(ch, '00853');
  const depois = L.montarMensagem(ESTOQUE, ch);
  assert.match(depois, /Toyota Corolla GLi Flex 2013\/2014 \(cód\. 00878\)/);
  assert.doesNotMatch(depois, /00853|Fit/);
  assert.match(depois, /tomar um café\?$/);
  assert.doesNotMatch(L.montarMensagem(ESTOQUE, ['99999']), /99999/);
});

test('a mensagem com duas chaves lista as duas', () => {
  const m = L.montarMensagem(ESTOQUE, ['00878', '00853']);
  assert.match(m, /duas chaves/);
  assert.equal((m.match(/^• /gm) || []).length, 2);
});

test('o chaveiro persiste e descarta códigos que saíram da amostra', () => {
  const arm = memoria();
  const e = L.estadoVazio();
  e.chaves = ['00878', '00853'];
  e.duelo = ['00853'];
  e.tetos = { familia: 68900 };
  assert.ok(L.salvar(arm, e));
  const lido = L.carregar(arm, ESTOQUE);
  assert.deepEqual(lido.chaves, ['00878', '00853']);
  assert.deepEqual(lido.duelo, ['00853']);
  assert.equal(lido.tetos.familia, 68900);
  arm.setItem(L.CHAVE_ARMAZENAMENTO, JSON.stringify({ chaves: ['00878', '12345', '00878'], duelo: ['12345'], tetos: { nada: 1 } }));
  const limpo = L.carregar(arm, ESTOQUE);
  assert.deepEqual(limpo.chaves, ['00878']);
  assert.deepEqual(limpo.duelo, []);
  assert.deepEqual(limpo.tetos, {});
  arm.setItem(L.CHAVE_ARMAZENAMENTO, '{quebrado');
  assert.deepEqual(L.carregar(arm, ESTOQUE).chaves, []);
});

test('campos duvidosos da ficha ficam de fora', () => {
  for (const cod of ['00878', '00920', '00923', '00889', '00925']) assert.equal(L.existe(ESTOQUE, cod).km, null, cod);
  const d = L.existe(ESTOQUE, '00925');
  assert.equal(d.marca, null);
  assert.equal(d.combustivel, null);
  assert.equal(L.existe(ESTOQUE, '00936').km, 34000);
});

// Regressão (Codex, 21/12): tirar o Fit da mensagem apagava o que a pessoa tinha escrito.
test('o recado livre sobrevive à remoção de um veículo da mensagem', () => {
  const recado = 'Posso ir sábado?';
  const duas = L.montarMensagem(ESTOQUE, ['00878', '00853'], recado);
  assert.match(duas, /Posso ir sábado\?/);
  const umaSo = L.montarMensagem(ESTOQUE, ['00878'], recado);
  assert.match(umaSo, /Toyota Corolla GLi Flex 2013\/2014 \(cód\. 00878\)/);
  assert.match(umaSo, /Posso ir sábado\?/);
  assert.doesNotMatch(umaSo, /Fit|00853/);
  assert.match(umaSo, /tomar um café\?$/);
  assert.equal(L.montarMensagem(ESTOQUE, ['00878'], '   '), L.montarMensagem(ESTOQUE, ['00878']));
});

test('duelo Corolla × Fit: diferenças factuais e mesmo preço em destaque', () => {
  const a = L.existe(ESTOQUE, '00878'), b = L.existe(ESTOQUE, '00853');
  const d = L.detalharDuelo(a, b);
  assert.equal(d.mesmoPreco, true);
  const campo = (n) => d.linhas.find((x) => x.campo === n);
  assert.deepEqual([campo('Ano').a, campo('Ano').b], ['2013/2014', '2015/2016']);
  assert.deepEqual([campo('Carroceria').a, campo('Carroceria').b], ['Sedã', 'Hatch']);
  assert.equal(campo('Preço').igual, true);
  assert.equal(d.maisNovo, '00853');
  assert.ok(d.emComum.includes('Air bag'));
  assert.ok(d.soNoB.includes('Câmera de ré'));
  assert.ok(!d.soNoA.includes('Air bag'));
  assert.ok(d.fotos.dentro.every((i) => i >= 0), 'os dois têm foto de dentro');
  assert.ok(d.fotos.fora.every((i) => i >= 0));
  const r = L.resumoDuelo(a, b);
  assert.match(r, /Mesmo preço: R\$ 66\.900 cada/);
  assert.match(r, /não é o site oficial/);
});

test('foto por lado: moto sem foto de dentro devolve -1', () => {
  assert.equal(L.fotoPorLado(L.existe(ESTOQUE, '00892'), 'dentro'), -1);
  assert.equal(L.fotoPorLado(L.existe(ESTOQUE, '00936'), 'dentro'), 2);
});

test('a preferência de som começa desligada e só liga se salva assim', () => {
  const arm = memoria();
  assert.equal(L.carregar(arm, ESTOQUE).som, false);
  const e = L.estadoVazio(); e.som = true; L.salvar(arm, e);
  assert.equal(L.carregar(arm, ESTOQUE).som, true);
  arm.setItem(L.CHAVE_ARMAZENAMENTO, JSON.stringify({ som: 'sim' }));
  assert.equal(L.carregar(arm, ESTOQUE).som, false);
});
