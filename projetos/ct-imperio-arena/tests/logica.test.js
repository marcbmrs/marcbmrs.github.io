// Rodar na pasta do projeto: node --test tests/logica.test.js tests/dados-estruturados.test.js
const test = require('node:test');
const assert = require('node:assert');
const L = require('../scripts/logica.js');

const em = (s) => new Date(s + '-03:00');

test('status segue Seg–Sex 6h–23h e Sáb 9h–16h no fuso de Viamão', () => {
  assert.equal(L.statusAcademia(em('2026-12-21T05:59:00')).texto, 'Fechado · abre hoje às 6h'); // segunda
  assert.equal(L.statusAcademia(em('2026-12-21T06:00:00')).texto, 'Aberto agora · até 23h');
  assert.equal(L.statusAcademia(em('2026-12-21T23:00:00')).texto, 'Fechado · abre amanhã às 6h');
  assert.equal(L.statusAcademia(em('2026-12-26T15:59:00')).texto, 'Aberto agora · até 16h'); // sábado
  assert.equal(L.statusAcademia(em('2026-12-26T16:00:00')).texto, 'Fechado · abre segunda às 6h');
  assert.equal(L.statusAcademia(em('2026-12-27T10:00:00')).texto, 'Fechado · abre amanhã às 6h'); // domingo
});

test('preços saem iguais aos do site atual', () => {
  assert.equal(L.oferta('bronze', 'mensal').texto, 'R$ 129,90 por mês');
  assert.equal(L.oferta('silver', 'anual').texto, '12x R$ 89,90');
  assert.equal(L.oferta('gold', 'semestral').texto, '6x R$ 124,90');
  assert.equal(L.oferta('silver', 'mensal'), null);
  assert.equal(L.oferta('bronze', 'anual'), null);
});

test('quem quer aulas coletivas recebe o Gold e a opção mais em conta sem elas', () => {
  const r = L.recomendar({ coletivas: true, compromisso: 'anual' });
  assert.equal(r.principal.rotulo, 'Gold anual');
  assert.equal(r.emConta.rotulo, 'Silver anual');
  assert.equal(r.emConta.economia, 20);
  const m = L.recomendar({ coletivas: true, compromisso: 'mensal' });
  assert.equal(m.principal.rotulo, 'Gold mensal');
  assert.equal(m.emConta.rotulo, 'Bronze mensal');
  assert.equal(m.emConta.economia, 10);
});

test('sem aulas coletivas: Bronze no mensal, Silver nos planos longos, Gold como próximo passo', () => {
  const m = L.recomendar({ coletivas: false, compromisso: 'mensal' });
  assert.equal(m.principal.rotulo, 'Bronze mensal');
  assert.equal(m.alem.rotulo, 'Gold mensal');
  assert.equal(m.alem.acrescimo, 10);
  const s = L.recomendar({ coletivas: false, compromisso: 'semestral' });
  assert.equal(s.principal.rotulo, 'Silver semestral');
  assert.equal(s.emConta.rotulo, 'Silver anual');
  assert.equal(s.emConta.economia, 15);
  assert.equal(s.alem.acrescimo, 20);
  assert.deepEqual(L.recomendar({ coletivas: false, compromisso: 'wellhub' }), { wellhub: true });
  assert.equal(L.recomendar({ coletivas: false, compromisso: 'x' }), null);
});

test('turno escolhido é conferido com o horário do dia', () => {
  assert.equal(L.turnoNoDia(1, 'manha').texto, 'Segunda, manhã: aberto das 6h às 12h.');
  assert.equal(L.turnoNoDia(5, 'noite').texto, 'Sexta, noite: aberto das 18h às 23h.');
  assert.equal(L.turnoNoDia(6, 'tarde').texto, 'Sábado, tarde: aberto das 12h às 16h.');
  const sabNoite = L.turnoNoDia(6, 'noite');
  assert.equal(sabNoite.ok, false);
  assert.equal(sabNoite.texto, 'No sábado a academia funciona das 9h às 16h.');
  assert.equal(L.turnoNoDia(0, 'manha').ok, false);
});

test('mensagem da aula experimental leva o que a pessoa escolheu', () => {
  const msg = L.mensagemAula({ nome: ' Ana ', objetivo: 'massa', coletivas: false, compromisso: 'anual', dia: 2, turno: 'noite' });
  assert.equal(msg, [
    'Olá, CT Império! Quero agendar uma aula experimental.',
    'Nome: Ana',
    'Objetivo: Ganhar massa',
    'Melhor dia: terça, de noite',
    'Aulas coletivas: só musculação',
    'Plano que me interessou: Silver anual (12x R$ 89,90)',
  ].join('\n'));
  assert.match(L.mensagemAula({ compromisso: 'wellhub' }), /Uso Wellhub/);
});

test('links de WhatsApp usam o número em E.164 só com dígitos', () => {
  assert.match(L.WHATSAPP, /^55\d{11}$/);
  const link = L.linkWhatsApp(L.mensagemPlano('gold', 'anual'));
  assert.ok(link.startsWith('https://wa.me/5551996474166?text='));
  assert.equal(decodeURIComponent(link.split('text=')[1]), 'Olá, CT Império! Quero saber mais sobre o plano Gold anual (12x R$ 109,90).');
});
