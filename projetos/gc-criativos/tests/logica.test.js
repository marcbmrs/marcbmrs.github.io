const test = require('node:test'); const assert = require('node:assert');
const L = require('../scripts/logica.js'); const D = require('../scripts/dados.js');
test('preço por unidade cai na faixa certa', () => { assert.equal(L.unidade('ima', 1), 9); assert.equal(L.unidade('ima', 5), 8.5); assert.equal(L.unidade('ima', 6), 8); assert.equal(L.unidade('ima', 40), 7); });
test('preços reais do catálogo de Natal 2026', () => { assert.equal(L.unidade('imaCartao', 1), 13); assert.equal(L.unidade('imaCartao', 12), 10); assert.equal(L.unidade('calendario', 10), 3); assert.equal(L.unidade('calendario', 100), 1.8); assert.equal(D.PRODUTOS.imaCartao.ficticio, false); });
test('próxima faixa diz quantas faltam', () => { assert.deepEqual(L.proxima('ima', 4), { faltam: 2, preco: 8 }); assert.equal(L.proxima('ima', 12), null); });
test('calendário não sai com menos de 10', () => { assert.equal(L.limita('calendario', 3), 10); assert.equal(L.empresa('cliente', 3).qtd, 10); assert.equal(L.empresa('cliente', 50).total, 110); });
test('festa: uma por convidado ou uma por família', () => {
  const a = L.festa('aniversario', 30, false); assert.equal(a.qtd, 30); assert.equal(a.total, 300); assert.equal(a.porPessoa, 10);
  const b = L.festa('aniversario', 30, true); assert.equal(b.qtd, 10); assert.equal(b.total, 110); assert.equal(L.festa('formatura', 20).id, 'chaveiro'); assert.equal(L.festa('cha', 25).unidade, 4.5);
});
test('prazo avisa quando a festa está perto', () => { assert.equal(L.prazo('2027-01-20', '2027-01-01').situacao, 'tranquilo'); assert.equal(L.prazo('2027-01-07', '2027-01-01').situacao, 'apertado'); assert.equal(L.prazo('2027-01-03', '2027-01-01').situacao, 'curto'); assert.equal(L.prazo('', '2027-01-01'), null); });
test('pedido soma e vira mensagem', () => {
  const p = [{ id: 'ima', qtd: 6 }, { id: 'calendario', qtd: 25, nota: 'com logo' }]; assert.equal(L.total(p), 110.5); assert.equal(L.quantos(p), 31); assert.equal(L.temFicticio(p), true);
  const t = L.texto(p, 'Ana'); assert.match(t, /aqui é Ana/); assert.match(t, /6x Foto ímã 5 x 5 cm: R\$ 48,00/); assert.match(t, /25x Mini calendário de geladeira com logo \(com logo\): R\$ 62,50/); assert.match(t, /Total: R\$ 110,50/);
});
test('o link não leva número enquanto houver preço de exemplo', () => { assert.ok(L.link([{ id: 'ima', qtd: 1 }]).startsWith('https://wa.me/?text=')); assert.equal(D.LOJA.whatsapp, ''); });
test('valores em reais com ponto de milhar', () => { assert.equal(L.reais(1234.5), 'R$ 1.234,50'); });
