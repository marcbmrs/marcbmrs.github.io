import test from 'node:test';
import assert from 'node:assert/strict';
import { montagem, reparte, limita, dataValida, quando, mensagem, linkWhats, SALAO, MINIMO } from '../scripts/logica.js';
import { CASA, OCASIOES, PERIODOS } from '../scripts/dados.js';

test('cada pessoa tem um lugar, dentro do salão, sem sentar em cima de outra', () => {
  for (const { forma } of OCASIOES) for (let n = MINIMO; n <= CASA.capacidade; n++) {
    const m = montagem(forma, n), q = `${forma} ${n}`;
    assert.equal(m.lugares.length, n, q);
    m.lugares.forEach((a, i) => {
      assert.ok(a.x > SALAO.x0 + 0.3 && a.x < SALAO.x1 - 0.3 && a.z > SALAO.mesaCafe + 0.3 && a.z < SALAO.z1 - 0.3, `${q} fora: ${a.x} ${a.z}`);
      for (let j = i + 1; j < n; j++) assert.ok(Math.hypot(a.x - m.lugares[j].x, a.z - m.lugares[j].z) > 0.44, `${q} colados ${i} ${j}`);
    });
  }
});
test('mesa nenhuma fica vazia e as rodas ficam equilibradas', () => {
  assert.deepEqual(reparte(17, 3), [6, 6, 5]);
  assert.equal(montagem('rodas', 100).mesas.length, 13);
  assert.equal(montagem('rodas', 10).mesas.length, 2);
  assert.equal(montagem('auditorio', 50).mesas.length, 0);
});
test('quem senta à mesa redonda olha para o centro dela', () => {
  const { mesas, lugares } = montagem('rodas', 10);
  const l = lugares[0], m = mesas[0], d = Math.hypot(m.x - l.x, m.z - l.z);
  assert.ok((Math.sin(l.r) * (m.x - l.x) + Math.cos(l.r) * (m.z - l.z)) / d > 0.99);
});
test('número de convidados respeita os limites', () => {
  assert.deepEqual([limita(3, 100), limita('x', 100), limita(64.4, 100), limita(400, 100)], [10, 10, 64, 100]);
});
test('data: só de hoje em diante e que exista', () => {
  const hoje = new Date(2026, 11, 20, 23, 30);
  assert.ok(dataValida('2026-12-20', hoje));
  assert.ok(!dataValida('2026-12-19', hoje));
  assert.ok(!dataValida('2027-02-30', hoje));
  assert.ok(!dataValida('', hoje));
});
test('mensagem leva o que a pessoa montou, sem confirmar reserva', () => {
  const p = { pessoas: 60, acima: false, cafe: true, periodo: 'noite', data: '2027-01-16' };
  const t = mensagem(p, OCASIOES[0], CASA);
  for (const s of ['Palestra', 'cerca de 60', 'Coffee break: sim', 'sábado, 16/01/2027, à noite', 'orçamento', 'Essa data está livre?']) assert.ok(t.includes(s), s);
  assert.ok(!/reservad|confirmad/i.test(t));
  const s = mensagem({ ...p, data: '', acima: true, cafe: false }, OCASIOES[4], CASA);
  assert.ok(s.includes('mais de 100') && s.includes('data a combinar') && !s.includes('está livre'));
});
test('todos os períodos têm texto', () => PERIODOS.forEach(({ id }) => assert.ok(!quando({ periodo: id }).includes('undefined'))));
test('o pedido abre o WhatsApp oficial da Casa, em E.164 só com dígitos', () => {
  assert.match(CASA.whatsapp, /^55\d{10,11}$/);
  assert.ok(linkWhats(CASA.whatsapp, 'oi').startsWith('https://wa.me/555134981004?text='));
  assert.equal(linkWhats('', 'a'), '');
  assert.equal(linkWhats('5551999990000', 'a b'), 'https://wa.me/5551999990000?text=a%20b');
});

import { situacao, horaDeBrasilia } from '../scripts/logica.js';
test('aberto agora segue o horário de Brasília, das 7h30 às 21h', () => {
  const em = (iso) => situacao(new Date(iso));
  assert.equal(horaDeBrasilia(new Date('2026-12-21T10:30:00Z')), 7 * 60 + 30); // 7h30 em Brasília (UTC-3)
  assert.deepEqual(em('2026-12-21T10:29:00Z'), { aberto: false, texto: 'Fechado agora', detalhe: 'Abre hoje às 7h30' });
  assert.equal(em('2026-12-21T10:30:00Z').aberto, true);
  assert.deepEqual(em('2026-12-21T23:59:00Z'), { aberto: true, texto: 'Aberto agora', detalhe: 'Fecha às 21h' });
  assert.deepEqual(em('2026-12-22T00:00:00Z'), { aberto: false, texto: 'Fechado agora', detalhe: 'Abre amanhã às 7h30' });
});
