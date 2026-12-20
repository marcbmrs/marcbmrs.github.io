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

const itens = [{ nome: 'Ariano', preco: 38.9, qtd: 3 }, { nome: 'Batata palito', preco: 9.9, qtd: 1 }];
const vazio = { pagamento: '', bandeira: '', troco: '', modo: '', endereco: { cep: '', cidade: '', rua: '', numero: '', bairro: '', complemento: '' } };
const casa = { cep: '', cidade: '', rua: 'Rua A', numero: '10', bairro: 'Centro', complemento: 'casa 2' };

test('mensagem de entrega em dinheiro leva troco e endereço, uma informação por linha', () => {
  assert.equal(L.total(itens), 126.6);
  assert.equal(L.textoPedido(itens, { ...vazio, pagamento: 'dinheiro', troco: '150', modo: 'entrega', endereco: casa }, D.PAGAMENTOS), [
    'Oi! Quero fazer este pedido:', '', '3x Ariano: R$ 116,70', '1x Batata palito: R$ 9,90', '', 'Total dos itens: R$ 126,60',
    'Forma de pagamento: Dinheiro na entrega', 'Troco para: R$ 150,00', 'É para entrega.', 'Endereço: Rua A, 10, bairro Centro', 'Complemento: casa 2'].join('\n'));
});
test('mensagem de retirada não leva endereço nem troco de outra escolha', () => {
  const t = L.textoPedido(itens, { ...vazio, pagamento: 'vale', bandeira: 'Alelo', troco: '150', modo: 'retirada', endereco: casa }, D.PAGAMENTOS);
  assert.match(t, /Forma de pagamento: Vale-refeição Alelo na retirada\nVou retirar no local\.$/); assert.doesNotMatch(t, /Troco|Endereço/);
  assert.match(L.textoPedido(itens, { ...vazio, pagamento: 'dinheiro', modo: 'retirada' }, D.PAGAMENTOS), /Não preciso de troco/);
  assert.equal(L.textoPedido([], vazio), 'Oi! Quero fazer um pedido.');
});
test('formas de pagamento online e ao receber, como na Brendi', () => {
  const ids = (q) => D.PAGAMENTOS.filter((p) => p.quando === q).map((p) => p.id);
  assert.deepEqual(ids('online'), ['pix', 'credito-online']); assert.deepEqual(ids('receber'), ['credito', 'debito', 'dinheiro', 'vale']);
  assert.match(L.textoPedido(itens, { ...vazio, pagamento: 'credito-online', modo: 'retirada' }, D.PAGAMENTOS), /pagamento: Cartão de crédito online/);
  for (const p of D.PAGAMENTOS) assert.equal(L.faltaPagamento({ ...vazio, pagamento: p.id, bandeira: p.bandeiras?.[0] || '' }, 50), null);
});
test('não deixa seguir sem pagamento, sem bandeira do vale ou com troco errado', () => {
  const campo = (e) => L.faltaPagamento({ ...vazio, ...e }, 50)?.campo;
  assert.equal(campo({}), 'pagamento'); assert.equal(campo({ pagamento: 'vale' }), 'bandeira');
  assert.equal(campo({ pagamento: 'dinheiro', troco: 'abc' }), 'troco'); assert.equal(campo({ pagamento: 'dinheiro', troco: '20' }), 'troco');
  assert.equal(campo({ pagamento: 'dinheiro', troco: '50' }), undefined);
});
test('entrega exige rua, número e bairro; retirada não', () => {
  const campo = (e) => L.faltaEntrega({ ...vazio, ...e })?.campo;
  assert.equal(campo({}), 'modo'); assert.equal(campo({ modo: 'entrega' }), 'rua');
  assert.equal(campo({ modo: 'entrega', endereco: { ...casa, numero: ' ' } }), 'numero');
  assert.equal(campo({ modo: 'entrega', endereco: { ...casa, complemento: '' } }), undefined); assert.equal(campo({ modo: 'retirada' }), undefined);
});
test('lê valores escritos de jeitos diferentes', () => {
  assert.equal(L.lerValor('R$ 100,00'), 100); assert.equal(L.lerValor('1.000,50'), 1000.5); assert.equal(L.lerValor('50.5'), 50.5); assert.equal(L.lerValor('0'), null);
});
test('link do WhatsApp usa número internacional e preserva o texto', () => {
  const u = new URL(L.linkWhatsapp(D.WHATSAPP, 'Olá & até já\n1x Ariano'));
  assert.match(u.pathname, /^\/55\d{11}$/); assert.equal(u.searchParams.get('text'), 'Olá & até já\n1x Ariano');
});
test('acompanhamentos têm preço e não repetem o id de um signo', () => {
  const ids = [...D.SIGNOS, ...D.ACOMPANHAMENTOS].map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length); D.ACOMPANHAMENTOS.forEach((a) => assert.ok(a.preco > 0));
});

const { MONTAGEM: M } = require('../scripts/montagem.js');
const existe = (f) => require('node:fs').existsSync(require('node:path').join(__dirname, '../assets/images', f));
const simples = { carne: 'costela', ponto: 'ao', queijo: '', porcao: '', extras: {} };
const signo = (id) => SIGNOS.find((s) => s.id === id);

test('lanche montado bate com o pedido que a Brendi já leu: R$ 53,30', () => {
  const op = { ...simples, porcao: 'batata-palito', extras: { bacon: 1 } }; const s = signo('sagitario');
  assert.equal(L.unitario(s, op, M), 53.3);
  const t = L.textoPedido([{ nome: s.burger, preco: 53.3, qtd: 1, escolhas: L.escolhas(s, op, M) }], vazio);
  assert.match(t, /1x Sagitariano: R\$ 53,30\nCarne: Costela\nPonto: Ao ponto\nPorção: Batata Palito \(\+R\$ 8,90\)\nExtra: Bacon \(\+R\$ 4,50\)\n\nTotal/);
});
test('extras repetidos, troca de queijo e quantidade entram na conta e no texto', () => {
  const op = { ...simples, carne: 'vegetariano', ponto: 'bem', queijo: 'gorgonzola', extras: { barbecue: 2 } }; const s = signo('leao');
  assert.equal(L.unitario(s, op, M), 56.4); // 39,90 + 3 + 6,50 + 2 x 3,50
  const t = L.textoPedido([{ nome: s.burger, preco: 56.4, qtd: 2, escolhas: L.escolhas(s, op, M) }], vazio);
  assert.match(t, /2x Leonino: R\$ 112,80 \(R\$ 56,40 cada\)/); assert.match(t, /Troca: Trocar por gorgonzola \(\+R\$ 6,50\)/);
  assert.match(t, /Extra: 2x Molho barbecue extra dentro do burger \(\+R\$ 7,00\)/); assert.match(t, /Porção: Não quero porção/);
});
test('toda opção tem imagem, todo lanche tem troca de queijo e opção inventada é recusada', () => {
  const extras = M.extras.flatMap((g) => g.itens); assert.equal(extras.length, 25);
  [...M.carnes, ...extras].forEach((x) => assert.ok(existe(`extras/${x.id}.webp`), x.id)); M.porcoes.forEach((x) => assert.ok(existe(`acompanhamentos/${x.id}.webp`), x.id));
  SIGNOS.forEach((s) => assert.ok(M.trocas[M.queijoDe[s.id] || 'cheddar'].length));
  assert.throws(() => L.escolhas(signo('aries'), { ...simples, extras: { ouro: 1 } }, M));
});
test('lanches iguais se juntam, em qualquer ordem de extras', () => {
  assert.ok(L.mesmaEscolha({ ...simples, extras: { bacon: 1, picles: 2 } }, { ...simples, extras: { picles: 2, bacon: 1 } }));
  assert.ok(!L.mesmaEscolha(simples, { ...simples, ponto: 'bem' })); assert.ok(L.mesmaEscolha(null, null));
});
test('CEP completo entra na mensagem com a cidade', () => {
  assert.equal(L.lerCep('94495-570'), '94495570'); assert.equal(L.lerCep('9449'), null);
  const t = L.textoPedido(itens, { ...vazio, modo: 'entrega', endereco: { ...casa, cep: '94495-570', cidade: 'Viamão' } }, D.PAGAMENTOS);
  assert.match(t, /bairro Centro, Viamão\nComplemento: casa 2\nCEP: 94495-570$/);
});
