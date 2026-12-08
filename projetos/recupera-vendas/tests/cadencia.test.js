// Rodar na pasta do projeto: node --test tests/cadencia.test.js
const test = require('node:test');
const assert = require('node:assert');
const C = require('../scripts/cadencia.js');

const HOJE = '2026-12-07'; // segunda-feira
const CFG = C.CONFIG_PADRAO;

function novo(extra = {}, hoje = HOJE, cfg = CFG) {
  return C.criarOrcamento({ cliente: '  Ana   Lima ', telefone: '(51) 98010-9047', descricao: 'Armário', valor: '1.250,50', ...extra }, hoje, cfg, 'ORC-1');
}

test('cadastro: dia 0, primeiro lembrete no dia 2 e dados normalizados', () => {
  const o = novo();
  assert.equal(o.status, 'negociacao');
  assert.equal(o.cliente, 'Ana Lima');
  assert.equal(o.telefone, '5551980109047');
  assert.equal(o.valor, 1250.5);
  assert.equal(o.total_tentativas, 0);
  assert.equal(o.proximo_contato, '2026-12-09');
});

test('cadência padrão cai nos dias 2, 5 e 10 quando o dono contata em dia', () => {
  let o = novo();
  const dias = [];
  for (let i = 0; i < 3; i++) {
    dias.push(C.diasEntre(HOJE, o.proximo_contato));
    o = C.registrarContato(o, o.proximo_contato, CFG).orcamento;
  }
  assert.deepEqual(dias, [2, 5, 10]);
});

test('prazos contam a partir do contato efetivamente feito, não do previsto', () => {
  let o = novo();
  // Lembrete era dia 09; o dono só contatou dia 12.
  o = C.registrarContato(o, '2026-12-12', CFG).orcamento;
  assert.equal(o.ultimo_contato, '2026-12-12');
  assert.equal(o.proximo_contato, '2026-12-15'); // + 3 dias
  o = C.registrarContato(o, '2026-12-20', CFG).orcamento;
  assert.equal(o.proximo_contato, '2026-12-25'); // + 5 dias
});

test('prazos configuráveis mudam a cadência e o recálculo respeita o último contato', () => {
  const cfg = { ...CFG, prazos: [1, 4, 7] };
  let o = novo({}, HOJE, cfg);
  assert.equal(o.proximo_contato, '2026-12-08');
  o = C.registrarContato(o, '2026-12-08', cfg).orcamento;
  assert.equal(o.proximo_contato, '2026-12-12');
  const cfg2 = { ...CFG, prazos: [2, 2, 2] };
  assert.equal(C.recalcularProximo(o, cfg2).proximo_contato, '2026-12-10');
});

test('após o máximo de tentativas, vai para revisar e nunca para recusado sozinho', () => {
  let o = novo();
  for (let i = 0; i < 3; i++) o = C.registrarContato(o, o.proximo_contato, CFG).orcamento;
  assert.equal(o.status, 'revisar');
  assert.equal(o.proximo_contato, '');
  assert.equal(o.total_tentativas, 3);
  // Muito tempo depois, sem resposta: continua para revisar.
  const longe = C.somarDias(HOJE, 400);
  assert.equal(C.situacao(o, longe), 'revisar');
  assert.equal(C.indicadores([o], longe).paraRevisar, 1);
  assert.notEqual(o.status, 'recusado');
});

test('cliente sem resposta nunca muda de status só com o passar do tempo', () => {
  const o = novo();
  for (const d of [0, 3, 30, 365]) {
    const dia = C.somarDias(HOJE, d);
    C.situacao(o, dia); C.devidos([o], dia); C.indicadores([o], dia); C.resumoEmail([o], dia, CFG);
    assert.equal(o.status, 'negociacao');
  }
  assert.equal(C.situacao(o, C.somarDias(HOJE, 30)), 'atrasado');
});

test('venda fechada e recusa interrompem os lembretes', () => {
  const fechado = C.fecharVenda(novo(), '2026-12-08').orcamento;
  assert.equal(fechado.status, 'fechado');
  assert.equal(fechado.proximo_contato, '');
  assert.equal(fechado.data_fechamento, '2026-12-08');
  const recusado = C.marcarRecusa(novo(), '2026-12-08').orcamento;
  assert.equal(recusado.proximo_contato, '');
  const longe = C.somarDias(HOJE, 60);
  assert.equal(C.devidos([fechado, recusado], longe).length, 0);
  assert.equal(C.resumoEmail([fechado, recusado], longe, CFG), null);
  assert.throws(() => C.registrarContato(fechado, longe, CFG));
  assert.throws(() => C.fecharVenda(fechado, longe));
});

test('revisar: dar mais prazo volta à negociação e o próximo contato volta para revisar', () => {
  let o = novo();
  for (let i = 0; i < 3; i++) o = C.registrarContato(o, o.proximo_contato, CFG).orcamento;
  o = C.darMaisPrazo(o, '2026-12-20', 7).orcamento;
  assert.equal(o.status, 'negociacao');
  assert.equal(o.proximo_contato, '2026-12-27');
  o = C.registrarContato(o, '2026-12-27', CFG).orcamento;
  assert.equal(o.status, 'revisar');
  assert.equal(o.total_tentativas, 4);
});

test('reabrir orçamento encerrado por engano preserva tentativas', () => {
  let o = C.registrarContato(novo(), '2026-12-09', CFG).orcamento;
  o = C.marcarRecusa(o, '2026-12-10').orcamento;
  o = C.reabrir(o, '2026-12-11', CFG);
  assert.equal(o.status, 'negociacao');
  assert.equal(o.total_tentativas, 1);
  assert.equal(o.proximo_contato, '2026-12-11');
});

test('prioridades de hoje: só negociação vencida, mais atrasado primeiro, depois maior valor', () => {
  const a = { ...novo(), id: 'A', valor: 100, proximo_contato: '2026-12-05' };
  const b = { ...novo(), id: 'B', valor: 900, proximo_contato: '2026-12-07' };
  const c = { ...novo(), id: 'C', valor: 500, proximo_contato: '2026-12-07' };
  const d = { ...novo(), id: 'D', valor: 999, proximo_contato: '2026-12-08' };
  const e = { ...novo(), id: 'E', status: 'revisar', proximo_contato: '' };
  assert.deepEqual(C.devidos([d, c, e, b, a], HOJE).map((o) => o.id), ['A', 'B', 'C']);
});

test('indicadores e conversão com base explícita', () => {
  const lista = [
    { ...novo(), valor: 1000 },
    { ...novo(), status: 'revisar', valor: 500 },
    { ...novo(), status: 'fechado', valor: 2000 },
    { ...novo(), status: 'recusado', valor: 300 },
    { ...novo(), status: 'arquivado', valor: 100 }
  ];
  const i = C.indicadores(lista, '2026-12-09');
  assert.equal(i.emNegociacao, 1500);
  assert.equal(i.vendasFechadas, 2000);
  assert.equal(i.retornosPendentes, 1);
  assert.equal(i.conversao, 33);
  assert.equal(i.baseConversao, 3);
  assert.equal(C.indicadores([novo()], HOJE).conversao, null);
});

test('mensagens seguem a tentativa e o link wa.me usa E.164 só com dígitos', () => {
  let o = novo({ descricao: 'Armário de cozinha' });
  const cfg = { ...CFG, nome_empresa: 'Marcenaria Exemplo' };
  assert.equal(C.mensagem(o, cfg), 'Olá, Ana! Aqui é da Marcenaria Exemplo. Conseguiu avaliar o orçamento de armário de cozinha que te encaminhei?');
  assert.equal(C.rotuloTentativa(o, cfg), '1º acompanhamento');
  o = C.registrarContato(o, '2026-12-09', cfg).orcamento;
  o = C.registrarContato(o, '2026-12-12', cfg).orcamento;
  assert.match(C.mensagem(o, cfg), /ainda tem interesse/);
  assert.equal(C.rotuloTentativa(o, cfg), 'Último acompanhamento');
  const link = C.linkWhatsApp('+55 (51) 98010-9047', 'Olá!');
  assert.equal(link, 'https://wa.me/5551980109047?text=Ol%C3%A1!');
  assert.match(link, /^https:\/\/wa\.me\/\d+\?/);
  assert.equal(C.linkWhatsApp(null, 'Oi'), 'https://wa.me/?text=Oi');
});

test('validação de telefone, valor e data', () => {
  assert.equal(C.normalizarTelefone('051 98010-9047'), '5551980109047');
  assert.equal(C.normalizarTelefone('5551980109047'), '5551980109047');
  assert.equal(C.normalizarTelefone('98010-9047'), null);
  const e = C.validar({ cliente: ' ', telefone: '123', descricao: '', valor: '0', data_cadastro: '2026-12-31' }, HOJE);
  assert.deepEqual(Object.keys(e).sort(), ['cliente', 'data_cadastro', 'descricao', 'telefone', 'valor']);
  assert.throws(() => novo({ valor: 'abc' }), (err) => Boolean(err.erros.valor));
  assert.equal(C.lerValor('R$ 8.400'), 8400);
  assert.equal(C.lerValor('1250.5'), 1250.5);
});

test('edição muda dados, mas não a cadência', () => {
  const o = C.registrarContato(novo(), '2026-12-09', CFG).orcamento;
  const ed = C.editarOrcamento(o, { valor: '2.000,00', cliente: 'Ana Souza' }, HOJE);
  assert.equal(ed.valor, 2000);
  assert.equal(ed.cliente, 'Ana Souza');
  assert.equal(ed.proximo_contato, o.proximo_contato);
  assert.equal(ed.total_tentativas, 1);
});

test('dados fictícios geram uma mistura útil para a demonstração', () => {
  const { orcamentos, contatos } = C.orcamentosFicticios(HOJE);
  assert.equal(orcamentos.length, 10);
  assert.ok(C.devidos(orcamentos, HOJE).length >= 3);
  assert.equal(C.paraRevisar(orcamentos).length, 1);
  assert.ok(orcamentos.some((o) => o.status === 'fechado'));
  assert.ok(contatos.every((c) => orcamentos.some((o) => o.id === c.orcamento_id)));
  const email = C.resumoEmail(orcamentos, HOJE, { ...CFG, nome_empresa: C.NEGOCIO_FICTICIO });
  assert.match(email.assunto, /retorno\(s\) para hoje/);
});

test('aplicarAcao concentra as ações do dono e reabrir registra no histórico', () => {
  let o = novo();
  o = C.aplicarAcao(o, 'enviei', '2026-12-09', CFG, 'H1').orcamento;
  assert.equal(o.total_tentativas, 1);
  const r = C.aplicarAcao(o, 'recusou', '2026-12-10', CFG, 'H2', { observacao: 'achou caro' });
  assert.equal(r.orcamento.status, 'recusado');
  assert.equal(r.contato.observacao, 'achou caro');
  const re = C.aplicarAcao(r.orcamento, 'reabrir', '2026-12-11', CFG, 'H3');
  assert.equal(re.orcamento.status, 'negociacao');
  assert.equal(re.contato.resultado, 'negociação reaberta');
  assert.throws(() => C.aplicarAcao(re.orcamento, 'reabrir', '2026-12-11', CFG, 'H4'));
  assert.throws(() => C.aplicarAcao(o, 'perdido', HOJE, CFG, 'H5'), /desconhecida/);
});

test('proximoId continua a numeração sem repetir', () => {
  assert.equal(C.proximoId([], 'ORC'), 'ORC-001');
  assert.equal(C.proximoId(['ORC-001', 'ORC-010', 'ORC-003', 'X-99'], 'ORC'), 'ORC-011');
  assert.equal(C.proximoId(['CON-0009'], 'CON', 4), 'CON-0010');
});
