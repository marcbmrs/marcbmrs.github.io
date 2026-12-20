const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { Logica: L } = require('../scripts/logica.js');
const { ESTOQUE } = require('../scripts/estoque.js');
const { LOJA, FAIXAS, ABERTURA, CAMPANHA, BRINDES } = require('../scripts/dados.js');
const tem = (...p) => fs.existsSync(path.join(__dirname, '..', 'assets', 'images', ...p));

test('todo veículo tem preço, ano e todas as imagens no disco', () => {
  for (const c of ESTOQUE) {
    assert.ok(c.preco > 1000 && /^\d{4}\/\d{4}$/.test(c.ano) && c.fotos > 0, c.id);
    for (let n = 1; n <= c.fotos; n++) assert.ok(tem('fotos', `${c.id}-${n}.webp`), `${c.id}-${n}`);
    assert.ok(tem('fotos', `${c.id}-capa.webp`), c.id);
    if (c.mirante) assert.ok(tem('carros', `${c.id}.webp`), c.id);
  }
});
test('cada veículo cai em uma única faixa, e toda faixa tem gente no mirante', () => {
  for (const c of ESTOQUE) assert.equal(FAIXAS.filter((f) => L.naFaixa(c, f)).length, 1, c.id);
  for (const f of FAIXAS) assert.ok(L.mirante(ESTOQUE, f, ABERTURA).length >= 5, f.id);
});
test('o mirante abre na ordem escolhida e sem repetir', () => {
  const l = L.mirante(ESTOQUE, null, ABERTURA).map((c) => c.id);
  assert.deepEqual(l.slice(0, ABERTURA.length), ABERTURA);
  assert.equal(new Set(l).size, l.length);
});
test('busca ignora acento, junta palavras e respeita os filtros', () => {
  const r = L.filtra(ESTOQUE, { texto: 'citroen automatico' });
  assert.ok(r.length > 0 && r.every((c) => c.marca === 'Citroën' && c.cambio === 'Automático'));
  const m = L.filtra(ESTOQUE, { tipo: 'moto', faixa: FAIXAS[0] });
  assert.ok(m.length > 0 && m.every((c) => c.tipo === 'moto' && c.preco < 50000));
  assert.equal(L.filtra(ESTOQUE, { texto: 'xyzabc' }).length, 0);
});
test('km zerado não vira carro zero', () => {
  assert.equal(L.km({ km: 0 }), 'km a confirmar');
  assert.equal(L.km({ km: 131662 }), '131.662 km');
});
test('anos iguais aparecem uma vez', () => {
  assert.equal(L.anos({ ano: '2020/2020' }), '2020');
  assert.equal(L.anos({ ano: '2019/2020' }), '2019/2020');
});
test('mensagem leva o veículo e a troca; o conceito não tem destinatário', () => {
  const m = L.mensagem(ESTOQUE.find((x) => x.id === '5928433'), ' Gol 2012 ');
  assert.match(m, /Honda Civic 2\.0 EX, 2020, 131\.662 km, R\$ 113\.900/);
  assert.match(m, /troca: Gol 2012\./);
  assert.equal(LOJA.whatsapp, '');
  assert.ok(L.link('', m).startsWith('https://wa.me/?text='));
});
test('aberto e fechado no horário da loja', () => {
  const s = (dia, hora) => L.status({ dia, hora }, LOJA.semana).texto;
  assert.equal(s(1, 10), 'Aberta até 18h');
  assert.equal(s(1, 8), 'Abre hoje às 9h');
  assert.equal(s(6, 16), 'Abre segunda às 9h');
  assert.equal(s(0, 12), 'Abre amanhã às 9h');
});
test('a roda do mirante dá a volta', () => {
  assert.equal(L.anda(0, -1, 5), 4);
  assert.equal(L.anda(4, 1, 5), 0);
});
test('a ficha não leva texto de propaganda nem campo vazio', () => {
  for (const c of ESTOQUE) {
    const e = L.especificacoes(c);
    assert.ok(e.length >= 2 && e.every(([k, v]) => k && String(v).trim()), c.id);
    for (const x of [...c.docs, ...c.itens, ...e.map((p) => String(p[1]))]) assert.ok(!/[?•]|R\$|DKAR/i.test(x) && x.length < 60, `${c.id}: ${x}`);
    assert.equal(new Set(e.map((p) => p[0])).size, e.length);
  }
  const t = Object.fromEntries(L.especificacoes({ tipo: 'carro', ano: '2019/2019', km: 10, motor: '1.6', cambio: '', tecnica: { Motor: '1.6 16V' } }));
  assert.equal(t.Motor, '1.6 16V'); assert.equal(t.Câmbio, 'a confirmar'); assert.ok(!('Cor' in t));
});
test('o brinde entra na mensagem sem virar promessa', () => {
  const c = ESTOQUE.find((x) => x.id === '5928433');
  assert.match(L.mensagem(c, 'Gol 2012', 'PlayStation 5'), /Honda Civic[\s\S]*Gol 2012\.\nQuero negociar com: PlayStation 5\./);
  assert.ok(!/negociar com/.test(L.mensagem(c)));
  for (const b of BRINDES) assert.ok(!/ganh|sorte|concorr/i.test(b.nome));
  assert.equal(new Set(BRINDES.map((b) => b.id)).size, BRINDES.length);
});
test('depois do último dia o site não diz que abre amanhã nem que a campanha vale', () => {
  const s = (data, dia, hora) => L.status({ data, dia, hora }, LOJA.semana, '2026-12-22').texto;
  assert.equal(s('2026-12-21', 1, 19), 'Abre amanhã às 9h');
  assert.equal(s('2026-12-22', 2, 10), 'Aberta até 18h');
  assert.equal(s('2026-12-22', 2, 18), 'Em férias: confirma a volta');
  assert.equal(s('2027-01-05', 2, 10), 'Em férias: confirma a volta');
  assert.equal(L.campanha('2026-12-22', CAMPANHA.ate), 'Campanha da loja até 22/12.');
  assert.match(L.campanha('2026-12-23', CAMPANHA.ate), /confirma/);
  assert.equal(L.agora(new Date('2026-12-23T01:30:00Z'), LOJA.fuso).data, '2026-12-22');
});
