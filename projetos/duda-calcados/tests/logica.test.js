// Regras do balcão, do filtro e da mensagem. Rodar: node --test tests/logica.test.js tests/dados-estruturados.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../scripts/logica.js');
const { PARES, LOJA, OCASIOES } = require('../scripts/dados.js');

test('filtro por ocasião: todas mostra os seis, festa só as sandálias', () => {
  assert.equal(L.filtrar(PARES, 'todas').length, 6);
  assert.deepEqual(L.filtrar(PARES, 'festa'), ['sandalia-vizzano-dourada', 'sandalia-prateada', 'sandalia-clara']);
  assert.deepEqual(L.filtrar(PARES, 'dia-a-dia').sort(), ['chinelo-plataforma', 'tenis-cinza', 'tenis-sola-clara']);
});

test('toda ocasião do filtro tem ao menos um par, e todo par tem ocasião conhecida', () => {
  const ids = OCASIOES.map(o => o.id);
  ids.filter(id => id !== 'todas').forEach(id => assert.ok(L.filtrar(PARES, id).length > 0, id));
  PARES.forEach(p => p.ocasioes.forEach(o => assert.ok(ids.includes(o), p.id + ' / ' + o)));
});

test('só a sandália dourada tem numeração divulgada (34 ao 39)', () => {
  const divulgados = PARES.filter(p => p.grade.divulgada);
  assert.deepEqual(divulgados.map(p => p.id), ['sandalia-vizzano-dourada']);
  assert.deepEqual(L.numerosDaGrade(divulgados[0]), [34, 35, 36, 37, 38, 39]);
  assert.match(L.textoGrade(divulgados[0]), /34 ao 39/);
  assert.equal(L.rotuloEtiqueta(divulgados[0]), 'nº 34 ao 39');
  const outro = L.acharPar(PARES, 'tenis-cinza');
  assert.match(L.textoGrade(outro), /não informa/);
  assert.equal(L.rotuloEtiqueta(outro), 'nº a consultar');
});

test('número fora da grade do modelo não entra', () => {
  const dourada = L.acharPar(PARES, 'sandalia-vizzano-dourada');
  assert.equal(L.numeroValido(dourada, 40), false);
  assert.equal(L.numeroValido(dourada, 36.5), false);
  const e = L.adicionar(L.estadoVazio(), PARES, 'sandalia-vizzano-dourada', 40);
  assert.equal(e.itens.length, 0);
  assert.equal(L.adicionar(L.estadoVazio(), PARES, 'nao-existe', 36).itens.length, 0);
});

test('dois pares do mesmo modelo guardam números independentes', () => {
  let e = L.estadoVazio();
  e = L.adicionar(e, PARES, 'chinelo-plataforma', 37);
  e = L.adicionar(e, PARES, 'chinelo-plataforma', 39);
  e = L.adicionar(e, PARES, 'tenis-cinza', 42);
  assert.deepEqual(e.itens.map(i => [i.par, i.numero]), [['chinelo-plataforma', 37], ['chinelo-plataforma', 39], ['tenis-cinza', 42]]);
  e = L.alterarNumero(e, PARES, e.itens[0].id, 35);
  assert.deepEqual(e.itens.map(i => i.numero), [35, 39, 42]);
  // número inválido para o modelo não altera nada
  e = L.alterarNumero(e, PARES, e.itens[0].id, 44);
  assert.equal(e.itens[0].numero, 35);
  e = L.remover(e, e.itens[1].id);
  assert.deepEqual(e.itens.map(i => i.numero), [35, 42]);
  // id não é reaproveitado depois de remover
  e = L.adicionar(e, PARES, 'tenis-cinza', 40);
  assert.equal(new Set(e.itens.map(i => i.id)).size, 3);
  assert.equal(L.limpar(e).itens.length, 0);
});

test('o balcão tem limite de pares', () => {
  let e = L.estadoVazio();
  for (let i = 0; i < L.LIMITE_PARES + 3; i++) e = L.adicionar(e, PARES, 'tenis-cinza', 40);
  assert.equal(e.itens.length, L.LIMITE_PARES);
});

test('mensagem leva modelo, marca, número, link da publicação e a unidade', () => {
  let e = L.adicionar(L.estadoVazio(), PARES, 'sandalia-vizzano-dourada', 36);
  const uma = L.montarMensagem(e, PARES, LOJA);
  assert.match(uma, /este modelo/);
  assert.match(uma, /Santa Isabel/);
  assert.match(uma, /1\. Sandália dourada com brilho \(Vizzano\), número 36/);
  assert.match(uma, /instagram\.com\/dudacalcadosrs\/p\/Dg2z00-RJox\//);
  e = L.adicionar(e, PARES, 'tenis-sola-clara', 41);
  const duas = L.montarMensagem(e, PARES, LOJA);
  assert.match(duas, /estes modelos/);
  assert.match(duas, /2\. Tênis cinza de sola clara \(Ecko Unltd\.\), número 41/);
  assert.equal(L.montarMensagem(L.estadoVazio(), PARES, LOJA), '');
  // a mensagem pergunta; não afirma disponibilidade nem preço
  assert.doesNotMatch(duas, /dispon[ií]vel|R\$|reserv/i);
});

test('sem WhatsApp confirmado não existe link; com número E.164 o link sai certo', () => {
  assert.equal(LOJA.whatsapp, null);
  assert.equal(L.linkWhatsApp(LOJA, 'oi'), null);
  const loja = Object.assign({}, LOJA, { whatsapp: '5551999990000' });
  assert.equal(L.linkWhatsApp(loja, 'oi tudo'), 'https://wa.me/5551999990000?text=oi%20tudo');
  assert.equal(L.linkWhatsApp(Object.assign({}, LOJA, { whatsapp: '(51) 99999-0000' }), 'oi'), null);
  assert.equal(L.linkWhatsApp(loja, ''), null);
});

test('carregar descarta lixo e o que não fecha com os dados atuais', () => {
  assert.deepEqual(L.carregar('nada', PARES), L.estadoVazio());
  assert.deepEqual(L.carregar(null, PARES), L.estadoVazio());
  const salvo = JSON.stringify({ seq: 1, itens: [
    { id: 1, par: 'tenis-cinza', numero: 42 },
    { id: 1, par: 'tenis-cinza', numero: 43 },
    { id: 5, par: 'sandalia-vizzano-dourada', numero: 50 },
    { id: 7, par: 'modelo-antigo', numero: 36 },
    { id: 9, par: 'sandalia-clara', numero: 35 },
    null
  ] });
  const e = L.carregar(salvo, PARES);
  assert.deepEqual(e.itens, [{ id: 1, par: 'tenis-cinza', numero: 42 }, { id: 9, par: 'sandalia-clara', numero: 35 }]);
  assert.equal(e.seq, 9);
  assert.deepEqual(L.carregar(L.salvar(e), PARES), e);
});

test('rótulo de contagem', () => {
  assert.equal(L.rotuloContagem(1), '1 par');
  assert.equal(L.rotuloContagem(3), '3 pares');
});

// ---------- Terceira rodada ----------
test('selo da caixa: reúne os números guardados de um modelo, em ordem e sem repetir', () => {
  let e = L.estadoVazio();
  e = L.adicionar(e, PARES, 'chinelo-plataforma', 39);
  e = L.adicionar(e, PARES, 'chinelo-plataforma', 37);
  e = L.adicionar(e, PARES, 'tenis-cinza', 42);
  assert.deepStrictEqual(L.numerosGuardados(e, 'chinelo-plataforma'), [37, 39]);
  assert.deepStrictEqual(L.numerosGuardados(e, 'sandalia-clara'), []);
  assert.strictEqual(L.rotuloGuardado([37, 39]), 'Guardado no balcão: números 37 e 39');
  assert.strictEqual(L.rotuloGuardado([35, 37, 39]), 'Guardado no balcão: números 35, 37 e 39');
  assert.strictEqual(L.rotuloGuardado([42]), 'Guardado no balcão: número 42');
  assert.strictEqual(L.rotuloGuardado([]), '');
});

test('selo da caixa: some só quando o último número do modelo sai do balcão', () => {
  let e = L.estadoVazio();
  e = L.adicionar(e, PARES, 'chinelo-plataforma', 37);
  e = L.adicionar(e, PARES, 'chinelo-plataforma', 39);
  e = L.remover(e, e.itens[0].id);
  assert.deepStrictEqual(L.numerosGuardados(e, 'chinelo-plataforma'), [39]);
  e = L.alterarNumero(e, PARES, e.itens[0].id, 35);
  assert.deepStrictEqual(L.numerosGuardados(e, 'chinelo-plataforma'), [35]);
  e = L.limpar(e);
  assert.deepStrictEqual(L.numerosGuardados(e, 'chinelo-plataforma'), []);
});

test('a confirmação diz o número que foi guardado', () => {
  assert.strictEqual(L.textoConfirmacao(37), 'Número 37 guardado no balcão');
});

// ---------- Ajustes antes de publicar ----------
test('mensagem agrupa os números do mesmo modelo e manda o link uma vez só', () => {
  let e = L.estadoVazio();
  e = L.adicionar(e, PARES, 'tenis-cinza', 42);
  e = L.adicionar(e, PARES, 'sandalia-vizzano-dourada', 36);
  e = L.adicionar(e, PARES, 'tenis-cinza', 40);
  const m = L.montarMensagem(e, PARES, LOJA);
  assert.match(m, /estes modelos/);
  assert.match(m, /1\. Tênis preto com cinza \(Ecko Unltd\.\), números 40 e 42\n/);
  assert.match(m, /2\. Sandália dourada com brilho \(Vizzano\), número 36\n/);
  assert.doesNotMatch(m, /3\. /);
  assert.equal(m.split('DhLfyMOIwjn').length - 1, 1);
  assert.match(m, /Tem nesses números\?/);
  // um modelo só, com dois números: singular no modelo, plural nos números
  let u = L.adicionar(L.adicionar(L.estadoVazio(), PARES, 'chinelo-plataforma', 39), PARES, 'chinelo-plataforma', 37);
  const mu = L.montarMensagem(u, PARES, LOJA);
  assert.match(mu, /este modelo/);
  assert.match(mu, /números 37 e 39/);
  assert.match(mu, /Tem nesses números\?/);
});
