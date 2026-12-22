const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { Logica: L } = require('../scripts/logica.js');
const { CASA, XIS } = require('../scripts/dados.js');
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

test('nenhum preço no site: o valor fica na Brendi', () => {
  const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8') + fs.readFileSync(path.join(raiz, 'scripts/dados.js'), 'utf8');
  assert.doesNotMatch(html, /R\$\s?\d/);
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
