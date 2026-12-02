// Rodar na pasta do projeto: node --test tests/logica.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const L = require('../scripts/logica.js');

const em = (s) => new Date(s + '-03:00');
const raiz = path.join(__dirname, '..');

function carregarCatalogo() {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(raiz, 'scripts/catalogo.js'), 'utf8'), ctx);
  return ctx.window.LUMERTZ_CATALOGO;
}

test('status segue Seg–Sáb 9h–19h no fuso da loja', () => {
  assert.equal(L.statusLoja(em('2026-12-02T08:59:00')).texto, 'Fechado · abre hoje às 9h'); // quarta
  assert.equal(L.statusLoja(em('2026-12-02T09:00:00')).aberto, true);
  assert.equal(L.statusLoja(em('2026-12-02T18:59:00')).texto, 'Aberto agora · até 19h');
  assert.equal(L.statusLoja(em('2026-12-02T19:00:00')).texto, 'Fechado · abre amanhã às 9h');
  assert.equal(L.statusLoja(em('2026-12-05T19:30:00')).texto, 'Fechado · abre segunda às 9h'); // sábado
  assert.equal(L.statusLoja(em('2026-12-06T12:00:00')).texto, 'Fechado · abre amanhã às 9h'); // domingo
  // Visitante em outro fuso continua vendo o horário de Porto Alegre.
  assert.equal(L.statusLoja(new Date('2026-12-02T12:30:00Z')).aberto, true);
});

test('turnos de entrega de hoje respeitam a política e a margem de preparo', () => {
  assert.deepEqual(L.turnosDeHoje(em('2026-12-02T09:00:00')).map((t) => t.id), ['manha', 'comeco-tarde', 'fim-tarde']);
  assert.deepEqual(L.turnosDeHoje(em('2026-12-02T11:30:00')).map((t) => t.id), ['comeco-tarde', 'fim-tarde']);
  assert.deepEqual(L.turnosDeHoje(em('2026-12-02T16:00:00')).map((t) => t.id), ['fim-tarde']);
  assert.deepEqual(L.turnosDeHoje(em('2026-12-02T16:01:00')), []);
  assert.deepEqual(L.turnosDeHoje(em('2026-12-06T09:00:00')), []); // domingo não entrega
  assert.equal(L.resumoEntrega(em('2026-12-05T17:00:00')).texto, 'Peça agora para entregar segunda a partir das 9h');
  assert.equal(L.resumoEntrega(em('2026-12-02T17:00:00')).texto, 'Peça agora para entregar amanhã a partir das 9h');
  assert.match(L.resumoEntrega(em('2026-12-02T10:30:00')).texto, /hoje · começo da tarde/);
});

test('opções de "Quando?" pulam o domingo e oferecem os turnos restantes', () => {
  const qua = L.opcoesQuando(em('2026-12-02T14:00:00'));
  assert.deepEqual(qua.slice(0, 2), ['Hoje · Fim da tarde (15h às 18h)', 'Amanhã · Manhã (9h às 12h)']);
  assert.equal(qua.at(-1), 'Outra data (combino pelo WhatsApp)');
  const sab = L.opcoesQuando(em('2026-12-05T18:00:00'));
  assert.equal(sab[0], 'Segunda · Manhã (9h às 12h)');
  assert.equal(sab.length, 4);
});

test('preço, parcela e desconto no formato brasileiro', () => {
  assert.equal(L.preco(149.9), 'R$ 149,90');
  assert.equal(L.preco(1299.9), 'R$ 1.299,90');
  assert.equal(L.parcela(149.9), '2x de R$ 74,95');
  assert.equal(L.desconto({ p: 199.9, de: 279.9 }), 29);
  assert.equal(L.desconto({ p: 199.9, de: 0 }), 0);
});

const itens = [
  { id: 1, n: 'Buquê de 12 Rosas Vermelhas', d: '', p: 199.9, de: 0, c: ['rosas-vermelhas', 'buques-de-flores'] },
  { id: 2, n: 'Box de 8 Girassóis', d: 'caixa com girassóis', p: 279.9, de: 329.9, c: ['girassois', 'box-de-flores'] },
  { id: 3, n: 'Orquídea Phalaenopsis', d: 'plantada em vaso', p: 129.9, de: 0, c: ['orquideas'] }
];

test('filtros combinam busca sem acento, categoria, ocasião, faixa e ordem', () => {
  assert.deepEqual(L.filtrar(itens, { busca: 'girassois' }).map((i) => i.id), [2]);
  assert.deepEqual(L.filtrar(itens, { busca: 'ORQUIDEA vaso' }).map((i) => i.id), [3]);
  assert.deepEqual(L.filtrar(itens, { categoria: 'ofertas' }).map((i) => i.id), [2]);
  assert.deepEqual(L.filtrar(itens, { ocasiao: 'amor' }).map((i) => i.id), [1, 2]);
  assert.deepEqual(L.filtrar(itens, { faixa: 'ate150' }).map((i) => i.id), [3]);
  assert.deepEqual(L.filtrar(itens, { ordem: 'menor' }).map((i) => i.id), [3, 1, 2]);
  assert.deepEqual(L.filtrar(itens, { ordem: 'maior' }).map((i) => i.id), [2, 1, 3]);
  assert.equal(L.filtrar(itens, {}).length, 3);
  assert.equal(L.contarPorCategoria(itens).ofertas, 1);
});

test('links de WhatsApp usam E.164 só com dígitos e os números reais das lojas', () => {
  for (const loja of L.LOJAS) assert.match(loja.whatsapp, /^5551\d{9}$/);
  const link = L.linkWhatsApp('+55 (51) 99910-4278', 'Oi & tchau');
  assert.equal(link, 'https://wa.me/5551999104278?text=Oi%20%26%20tchau');
  assert.equal(L.lojaPorId('x').id, 'poa');
});

test('sacola soma, limita e monta a mensagem do pedido', () => {
  let s = L.adicionar([], itens[0]);
  s = L.adicionar(s, itens[0], 2);
  s = L.adicionar(s, itens[2]);
  assert.equal(s.find((i) => i.id === 1).q, 3);
  assert.equal(L.totalSacola(s), 199.9 * 3 + 129.9);
  assert.equal(L.mudarQtd(s, 3, -1).length, 1);
  assert.equal(L.adicionar([], itens[0], 50)[0].q, 20);
  const msg = L.mensagemPedido(s, { loja: 'alvorada', bairro: ' Bela Vista ', quando: 'Hoje, fim da tarde', cartao: ' Te amo! ' });
  assert.match(msg, /3x Buquê de 12 Rosas Vermelhas \(R\$ 199,90\)/);
  assert.match(msg, /Total dos produtos: R\$ 729,60/);
  assert.match(msg, /Entrega em: Alvorada – Bela Vista/);
  assert.match(msg, /Mensagem do cartão: "Te amo!"/);
  assert.doesNotMatch(L.mensagemPedido(s, {}), /cartão/);
});

test('catálogo coletado é íntegro e cada produto tem imagem otimizada', () => {
  const cat = carregarCatalogo();
  assert.ok(cat.length >= 250, 'catálogo completo');
  const ids = new Set();
  for (const p of cat) {
    assert.ok(!ids.has(p.id), 'id repetido ' + p.id);
    ids.add(p.id);
    assert.ok(p.n && p.p > 0, 'nome e preço ' + p.id);
    for (const ext of ['avif', 'webp']) {
      assert.ok(fs.existsSync(path.join(raiz, 'assets/images/catalogo', p.i + '.' + ext)), 'imagem ' + p.i + ' ' + ext);
    }
  }
});

test('assistente monta 3 opções em degraus de preço, sem repetir', () => {
  const cat = carregarCatalogo();
  for (const para of Object.keys(L.PERFIS)) {
    for (const impressao of Object.keys(L.IMPRESSOES)) {
      const t = L.montarTrio(cat, { para, momento: L.PERFIS[para].direto ? '' : 'aniversario', impressao });
      assert.ok(t.recomendado, 'recomendado para ' + para + '/' + impressao);
      if (t.essencial) assert.ok(t.essencial.p < t.recomendado.p, 'essencial mais em conta ' + para + '/' + impressao);
      if (t.inesquecivel) assert.ok(t.inesquecivel.p > t.recomendado.p, 'upgrade mais caro ' + para + '/' + impressao);
      const ids = [t.essencial, t.recomendado, t.inesquecivel].filter(Boolean).map((p) => p.id);
      assert.equal(new Set(ids).size, ids.length);
      for (const p of t.todos) assert.ok(!L.ehComplemento(p), 'complemento sozinho não é presente');
    }
  }
});

test('assistente respeita o contexto de cada perfil', () => {
  const cat = carregarCatalogo();
  const nomes = (para) => L.poolPresente(cat, { para }).map((x) => x.p.n);
  assert.ok(nomes('amor').every((n) => !/maternidade|formatura/i.test(n)));
  assert.ok(nomes('bebe').some((n) => /maternidade/i.test(n)));
  assert.ok(nomes('formatura').some((n) => /formatura/i.test(n)));
  assert.ok(nomes('luto').every((n) => !/ferrero|urso|bal[aã]o|vermelh/i.test(n)));
  assert.ok(nomes('luto').some((n) => /coroa/i.test(n)));
  assert.ok(nomes('mae').every((n) => !/coroa/i.test(n)));
  assert.equal(L.montarTrio(cat, { para: 'amor', impressao: 'inesquecivel' }).recomendado.c.includes('rosas-vermelhas'), true);
});

test('upsell: versão maior do mesmo formato e complementos que combinam', () => {
  const cat = carregarCatalogo();
  const buque = cat.find((p) => p.id === 3613); // Buquê Kraft – 20 Rosas Vermelhas
  const maior = L.versaoMaior(cat, buque);
  assert.ok(maior.p > buque.p && maior.p <= buque.p * 1.8);
  assert.ok(maior.c.includes('buques-de-flores') && maior.c.includes('rosas-vermelhas'));
  assert.equal(L.versaoMaior(cat, cat.find((p) => L.ehComplemento(p))), null);
  const amor = L.complementosPara(cat, { para: 'amor' });
  assert.match(amor[0].n, /cart[aã]o de amor/i);
  assert.ok(amor.every((p) => L.ehComplemento(p) && !/dia das m[aã]es/i.test(p.n)));
  assert.match(L.complementosPara(cat, { para: 'mae' })[0].n, /dia das m[aã]es/i);
  const naSacola = L.complementosPara(cat, { para: 'amor' }, [{ id: amor[0].id }]);
  assert.ok(!naSacola.some((p) => p.id === amor[0].id));
  assert.equal(L.nomeCurto('Urso Médio 22cm (Entregue Somente Mediante Compra de Flores Junto)'), 'Urso Médio 22cm');
  assert.equal(L.adicionar([], amor[0])[0].x, 1);
});

test('página referencia apenas arquivos que existem', () => {
  const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
  const refs = [...html.matchAll(/\b(src|href|srcset|imagesrcset)="([^"#]+)"/g)].flatMap((m) =>
    /srcset/.test(m[1]) ? m[2].split(',').map((s) => s.trim().split(/\s+/)[0]) : [m[2]]);
  const locais = refs.filter((r) => r && !/^(https?:|mailto:|tel:|data:)/.test(r));
  assert.ok(locais.length > 10);
  for (const r of locais) assert.ok(fs.existsSync(path.join(raiz, r)), 'arquivo ausente: ' + r);
  assert.ok(!/wa\.me\/(?!55\d{10,11}\b)/.test(html), 'wa.me sem E.164 completo');
});
