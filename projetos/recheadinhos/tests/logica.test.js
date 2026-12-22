const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { Logica: L } = require('../scripts/logica.js');
const { CASA, XIS, WHATSAPP, PAGAMENTOS, BEBIDAS } = require('../scripts/dados.js');
const raiz = path.join(__dirname, '..');
const ids = XIS.map((x) => x.id);

test('são os nove xis listados na Brendi, cada um com foto, miniatura e ficha', () => {
  assert.equal(XIS.length, 9);
  assert.equal(new Set(ids).size, 9);
  for (const x of XIS) {
    for (const f of [`corte/${x.id}-640w.webp`, `corte/${x.id}-1080w.avif`, `mini/${x.id}-240w.webp`]) assert.ok(fs.existsSync(path.join(raiz, 'assets/images', f)), f);
    assert.match(x.brendi, /^https:\/\/pedido\.brendi\.com\.br\/recheadinhos-petropolis\/produto\/[a-z0-9-]+$/, x.id);
    assert.ok(x.partes.length >= 3 && x.partes.every((p) => p.x > 0 && p.x < 100 && p.y > 0 && p.y < 100), x.id);
    assert.ok(x.efeito.tipo.length >= 1 && x.efeito.y > 0 && x.efeito.y < 1, x.id);
  }
  assert.ok(!ids.includes('calabresa'), 'o Xis Calabresa estava indisponível');
});

test('preços da Brendi nos nove xis e nas bebidas, em reais', () => {
  for (const x of XIS) assert.ok(typeof x.preco === 'number' && x.preco > 20 && x.preco < 80, x.id);
  assert.equal(BEBIDAS.length, 11);
  assert.ok(!BEBIDAS.some((b) => /sprite/i.test(b.nome)), 'Sprite está em falta');
  assert.equal(L.preco(54.9), 'R$ 54,90');
  assert.equal(L.preco(1234.5), 'R$ 1.234,50');
  assert.equal(L.total([{ preco: 54.9, qtd: 1 }, { preco: 8, qtd: 2 }]), 70.9);
});

const itensTeste = [
  { tipo: 'xis', id: 'carne-de-panela', nome: 'Xis Carne de Panela', preco: 54.9, qtd: 1, obs: '  sem   tomate ' },
  { tipo: 'xis', id: 'salada', nome: 'Xis Salada', preco: 37.9, qtd: 2, obs: '' },
  { tipo: 'bebida', id: 'coca-lata', nome: 'Coca-Cola Lata 350 ml', preco: 8, qtd: 2 },
];

test('mensagem do pedido para entrega, uma informação por linha', () => {
  const e = { modo: 'entrega', pagamento: 'pix', nome: 'Ana', endereco: { cep: '90410006', rua: 'Av. Protásio Alves', numero: '100', complemento: 'ap 3', bairro: 'Petrópolis', referencia: '', cidade: 'Porto Alegre' } };
  assert.equal(L.textoPedido(itensTeste, e, PAGAMENTOS), [
    'Oi! Quero fazer este pedido:', '',
    '1x Xis Carne de Panela: R$ 54,90', 'Observação: sem tomate',
    '2x Xis Salada: R$ 75,80',
    '2x Coca-Cola Lata 350 ml: R$ 16,00', '',
    'Total dos itens: R$ 146,70', 'Forma de pagamento: Pix', 'É para entrega.',
    'Endereço: Av. Protásio Alves, 100, bairro Petrópolis, Porto Alegre', 'Complemento: ap 3', 'CEP: 90410-006', 'Nome: Ana',
  ].join('\n'));
});

test('mensagem do pedido para retirada com cartão online', () => {
  const texto = L.textoPedido([itensTeste[1]], { modo: 'retirada', pagamento: 'credito', nome: 'Beto', endereco: {} }, PAGAMENTOS);
  assert.match(texto, /Forma de pagamento: Cartão de crédito online\nVou retirar no local\.\nNome: Beto$/);
  assert.doesNotMatch(texto, /Endereço|entrega/);
});

test('o pedido só segue com o que a casa precisa, e o pagamento é só online', () => {
  assert.equal(L.faltaEntrega({}).campo, 'modo');
  assert.equal(L.faltaEntrega({ modo: 'retirada', nome: ' ' }).campo, 'nome');
  assert.equal(L.faltaEntrega({ modo: 'retirada', nome: 'Ana' }), null);
  const end = { rua: 'Rua A', numero: '', bairro: 'Centro' };
  assert.equal(L.faltaEntrega({ modo: 'entrega', nome: 'Ana', endereco: end }).campo, 'numero');
  assert.equal(L.faltaEntrega({ modo: 'entrega', nome: 'Ana', endereco: { ...end, numero: '5' } }), null);
  assert.equal(L.faltaPagamento({ pagamento: 'dinheiro' }, PAGAMENTOS).campo, 'pagamento');
  assert.deepEqual(PAGAMENTOS.map((f) => f.id), ['pix', 'credito']);
  assert.equal(L.lerCep('90410-006'), '90410006'); assert.equal(L.lerCep('9041'), null);
});

test('link do WhatsApp em E.164 só com dígitos e mensagem codificada', () => {
  if (WHATSAPP !== null) assert.match(WHATSAPP, /^55\d{10,11}$/);
  assert.equal(L.linkWhatsapp('5551999999999', 'Oi! 1x Xis'), 'https://wa.me/5551999999999?text=Oi!%201x%20Xis');
});

test('fechamentos de fim de ano informados pela Brendi', () => {
  const em = (iso) => L.situacao(CASA, new Date(iso));
  assert.equal(em('2026-12-24T22:00:00Z').texto, 'Fechado: Natal · volta 26/12');
  assert.equal(em('2026-12-26T22:00:00Z').aberto, true);
  assert.equal(em('2027-01-02T22:00:00Z').texto, 'Fechado: recesso de fim de ano · volta 04/01');
});

test('horário no fuso de Porto Alegre: terça a domingo, das 18h às 23h30', () => {
  const em = (iso) => L.situacao(CASA, new Date(iso));
  assert.equal(em('2026-12-22T20:59:00Z').aberto, false); // terça 17h59
  assert.equal(em('2026-12-22T21:00:00Z').aberto, true); // 18h00 abre
  assert.equal(em('2026-12-23T02:29:00Z').aberto, true); // terça 23h29
  assert.equal(em('2026-12-23T02:30:00Z').aberto, false); // 23h30 fecha
  assert.equal(em('2026-12-21T22:00:00Z').aberto, false); // segunda
  assert.match(em('2026-12-21T22:00:00Z').texto, /abre amanhã às 18h/);
  assert.match(em('2026-12-22T15:00:00Z').texto, /abre hoje às 18h/);
  assert.match(em('2026-12-22T22:00:00Z').texto, /Aberto até 23h30/);
  assert.match(em('2026-12-28T02:45:00Z').texto, /abre terça às 18h/); // domingo 23h45, segunda fechada
  const s = L.semana(CASA, new Date('2026-12-22T15:00:00Z'));
  assert.equal(s.length, 7); assert.equal(s.find((d) => d.hoje).dia, 'terça'); assert.equal(s.find((d) => d.dia === 'segunda').texto, 'fechado');
});

test('mata-mata com nove: repescagem, quartas, semi e final, oito duelos e um campeão', () => {
  const t = L.torneio(ids, 7);
  const fases = [];
  while (t.duelo()) {
    const [a, b] = t.duelo();
    assert.notEqual(a, b);
    fases.push(t.fase());
    t.escolhe(a);
  }
  assert.equal(t.historico.length, 8);
  assert.deepEqual([...new Set(fases)], ['Repescagem', 'Quartas de final', 'Semifinal', 'Final']);
  assert.deepEqual(fases.map((f) => f[0]).join(''), 'RQQQQSSF');
  assert.ok(ids.includes(t.campeao));
  const perdedores = t.historico.map((h) => h.perdeu);
  assert.equal(new Set(perdedores).size, 8);
  assert.ok(!perdedores.includes(t.campeao));
  assert.ok(t.caminho(t.campeao).length >= 3);
});

test('o mata-mata avisa quem se classificou e não aceita escolha fora do duelo', () => {
  const t = L.torneio(ids, 3);
  assert.throws(() => t.escolhe('nao-existe'));
  const [a] = t.duelo();
  const r = t.escolhe(a);
  assert.equal(r.faseTerminou, 'Repescagem');
  assert.equal(r.classificados.length, 8);
  assert.ok(r.classificados.includes(a));
  assert.equal(t.fase(), 'Quartas de final');
});

test('sorteio muda com a semente e não perde ninguém', () => {
  const a = L.embaralha(ids, 1); const b = L.embaralha(ids, 2);
  assert.notDeepEqual(a, b);
  assert.deepEqual([...a].sort(), [...ids].sort());
  assert.deepEqual(L.embaralha(ids, 1), a);
});

test('texto do campeão para compartilhar', () => {
  assert.equal(L.textoCampeao('Cura TPM', ['Salada', 'Coração', 'Frango']), 'Meu campeão no mata-mata do Recheadinhos é o Xis Cura TPM. Passou por Salada, Coração e Frango. E o teu?');
});

test('etiquetas: nome do lado oposto ao ponto, dentro da foto e sem uma cobrir a outra, nos nove xis', () => {
  for (const x of XIS) {
    const lista = L.etiquetas(x.partes);
    assert.equal(lista.length, x.partes.length, x.id);
    lista.forEach((p, k) => {
      assert.equal(p.nome, x.partes[k].nome, `${x.id}: ordem`);
      assert.equal(p.lado, p.x >= 50 ? 'esq' : 'dir', `${x.id}: lado`);
      assert.ok(p.ly >= 9 && p.ly <= 91, `${x.id}: ${p.nome} fora da foto`);
    });
    for (const lado of ['esq', 'dir']) {
      const ys = lista.filter((p) => p.lado === lado).map((p) => p.ly).sort((a, b) => a - b);
      for (let k = 1; k < ys.length; k++) assert.ok(ys[k] - ys[k - 1] >= 18.99, `${x.id}: etiquetas encavaladas`);
    }
  }
});
