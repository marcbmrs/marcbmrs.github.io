// Testa o backend do Apps Script com uma planilha simulada em memória.
// Rodar na pasta do projeto: node --test tests/apps-script.test.js
// Não substitui o teste de instalação na conta Google real (autorização, gatilho e implantação).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');

const raiz = path.join(__dirname, '..');
const SRC = path.join(raiz, 'apps-script', 'src');

/* ---------- Simulação mínima dos serviços do Google ---------- */

class Intervalo {
  constructor(aba, l, c, nl, nc) { Object.assign(this, { aba, l, c, nl, nc }); }
  getValues() {
    const out = [];
    for (let i = 0; i < this.nl; i++) {
      const linha = this.aba.linhas[this.l - 1 + i] || [];
      const r = [];
      for (let j = 0; j < this.nc; j++) { const v = linha[this.c - 1 + j]; r.push(v === undefined ? '' : v); }
      out.push(r);
    }
    return out;
  }
  setValues(v) {
    v.forEach((linha, i) => {
      const idx = this.l - 1 + i;
      while (this.aba.linhas.length <= idx) this.aba.linhas.push([]);
      linha.forEach((x, j) => { this.aba.linhas[idx][this.c - 1 + j] = x; });
    });
    return this;
  }
  setNumberFormat() { return this; }
  setFontWeight() { return this; }
  setBackground() { return this; }
  setFontColor() { return this; }
}
class Aba {
  constructor(nome) { this.nome = nome; this.linhas = []; }
  getName() { return this.nome; }
  getLastRow() {
    let n = this.linhas.length;
    while (n > 0 && this.linhas[n - 1].every((x) => x === '' || x === undefined)) n--;
    return n;
  }
  getMaxRows() { return 1000; }
  getRange(l, c, nl = 1, nc = 1) { return new Intervalo(this, l, c, nl, nc); }
  deleteRow(l) { this.linhas.splice(l - 1, 1); }
  setFrozenRows() {}
  setColumnWidth(c, px) { (this.larguras = this.larguras || {})[c] = px; }
}

function ambiente(hojeIso, opcoes = {}) {
  const [a, m, d] = hojeIso.split('-').map(Number);
  const fixo = new Date(a, m - 1, d, 9, 0, 0);
  class DataFixa extends Date {
    constructor(...args) { if (args.length) super(...args); else super(fixo.getTime()); }
    static now() { return fixo.getTime(); }
  }
  const abas = {};
  const gatilhos = [];
  const emails = [];
  const alertas = [];
  const p = (n) => String(n).padStart(2, '0');
  const ctx = {
    console,
    Date: DataFixa,
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({
        getName: () => 'Orçamentos da Marcenaria Exemplo',
        getSheetByName: (n) => abas[n] || null,
        getSheets: () => Object.values(abas),
        insertSheet: (n) => (abas[n] = new Aba(n)),
        deleteSheet: (a) => { delete abas[a.getName()]; }
      }),
      getUi: () => {
        const menu = { addItem: () => menu, addSeparator: () => menu, addToUi: () => {} };
        return { createMenu: () => menu, alert: (t) => alertas.push(t), showSidebar: () => {} };
      }
    },
    ScriptApp: {
      getProjectTriggers: () => gatilhos.slice(),
      deleteTrigger: (g) => gatilhos.splice(gatilhos.indexOf(g), 1),
      newTrigger: (fn) => {
        const cfg = { fn };
        const b = { timeBased: () => b, everyDays: (n) => { cfg.dias = n; return b; }, atHour: (h) => { cfg.hora = h; return b; },
          create: () => { const g = { getHandlerFunction: () => fn, cfg }; gatilhos.push(g); return g; } };
        return b;
      },
      getService: () => ({ getUrl: () => 'https://script.google.com/macros/s/TESTE/exec' }),
      getScriptId: () => opcoes.idScript || 'SCRIPT-MODELO'
    },
    MailApp: { sendEmail: (o) => emails.push(o), getRemainingDailyQuota: () => 100 },
    Session: { getScriptTimeZone: () => 'America/Sao_Paulo', getEffectiveUser: () => ({ getEmail: () => opcoes.email || 'dono@exemplo.com' }) },
    Utilities: { formatDate: (dt) => dt.getFullYear() + '-' + p(dt.getMonth() + 1) + '-' + p(dt.getDate()) },
    LockService: { getDocumentLock: () => ({ waitLock() {}, releaseLock() {} }) },
    HtmlService: {}
  };
  vm.createContext(ctx);
  // O Apps Script carrega todos os arquivos .gs no mesmo escopo global.
  fs.readdirSync(SRC).filter((f) => f.endsWith('.gs')).sort().forEach((f) => {
    vm.runInContext(fs.readFileSync(path.join(SRC, f), 'utf8'), ctx, { filename: f });
  });
  return { ctx, abas, gatilhos, emails, alertas };
}

// Avança o relógio recriando o ambiente com as mesmas abas e gatilhos.
function noDia(anterior, hojeIso) {
  const novo = ambiente(hojeIso);
  Object.assign(novo.abas, anterior.abas);
  novo.gatilhos.push(...anterior.gatilhos);
  return novo;
}

const pedido = (extra = {}) => ({ cliente: 'Ana Lima', telefone: '(51) 98010-9047', descricao: 'Armário', valor: '1.500,00', ...extra });
const json = (x) => JSON.parse(JSON.stringify(x));

/* ---------- Testes ---------- */

test('arquivos gerados a partir do protótipo estão atualizados', () => {
  execFileSync(process.execPath, [path.join(raiz, 'apps-script', 'tools', 'montar.js'), '--verificar'], { stdio: 'pipe' });
  const cad = fs.readFileSync(path.join(raiz, 'scripts', 'cadencia.js'), 'utf8').replace(/\r\n/g, '\n');
  assert.ok(fs.readFileSync(path.join(SRC, 'Cadencia.gs'), 'utf8').replace(/\r\n/g, '\n').endsWith(cad));
});

test('instalar cria as 4 abas, configurações, mensagens e um único gatilho diário', () => {
  const g = ambiente('2026-12-07');
  const r = json(g.ctx.instalar());
  assert.deepEqual(r.abasCriadas, ['Orçamentos', 'Histórico de contatos', 'Configurações', 'Modelos de mensagens']);
  assert.equal(r.email, 'dono@exemplo.com');
  assert.deepEqual(g.abas['Orçamentos'].linhas[0], ['id', 'cliente', 'telefone', 'descricao', 'valor', 'data_cadastro', 'status',
    'proximo_contato', 'ultimo_contato', 'total_tentativas', 'data_fechamento']);
  const cfg = json(g.ctx.lerConfig_());
  assert.deepEqual(cfg.prazos, [2, 3, 5]);
  assert.equal(cfg.max_tentativas, 3);
  assert.equal(cfg.nome_empresa, 'Minha empresa'); // padrão até o dono informar em Ajustes
  assert.equal(g.ctx.lerModelos_().length, 3);
  assert.equal(g.gatilhos.length, 1);
  assert.equal(g.gatilhos[0].getHandlerFunction(), 'enviarResumoDiario');
  assert.equal(g.gatilhos[0].cfg.hora, 8);

  // Rodar de novo não duplica nada e não sobrescreve o que o dono mudou.
  g.abas['Configurações'].linhas.find((l) => l[0] === 'prazo_1')[1] = 4;
  const r2 = json(g.ctx.instalar());
  assert.deepEqual(r2.abasCriadas, []);
  assert.equal(g.gatilhos.length, 1);
  assert.equal(g.abas['Configurações'].getLastRow(), 9); // cabeçalho + 7 chaves + id_instalacao
  assert.equal(g.abas['Modelos de mensagens'].getLastRow(), 4);
  assert.deepEqual(json(g.ctx.lerConfig_().prazos), [4, 3, 5]);
});

test('instalar apaga a "Página1" vazia, mantém a que tem dados e ajusta larguras', () => {
  const g = ambiente('2026-12-07');
  g.abas['Página1'] = new Aba('Página1');
  g.ctx.instalar();
  assert.equal(g.abas['Página1'], undefined);
  assert.equal(g.abas['Orçamentos'].larguras[4], 240);
  const h = ambiente('2026-12-07');
  h.abas['Página1'] = new Aba('Página1');
  h.abas['Página1'].linhas.push(['dado do dono']);
  h.ctx.instalar();
  assert.ok(h.abas['Página1']);
});

test('na cópia de outra pessoa, o e-mail do modelo é trocado pelo do novo dono', () => {
  const modelo = ambiente('2026-12-07', { email: 'marcos@exemplo.com', idScript: 'SCRIPT-MODELO' });
  modelo.ctx.instalar();
  assert.equal(modelo.ctx.lerConfig_().email_notificacao, 'marcos@exemplo.com');
  // "Fazer uma cópia": mesmas abas, outro script e outro dono.
  const copia = ambiente('2026-12-08', { email: 'cliente@exemplo.com', idScript: 'SCRIPT-COPIA' });
  Object.keys(modelo.abas).forEach((n) => { copia.abas[n] = modelo.abas[n]; });
  modelo.ctx.rvSalvarAjustes({ ...json(modelo.ctx.lerConfig_()), nome_empresa: 'Recupera Vendas' }, json(modelo.ctx.lerModelos_()));
  Object.keys(modelo.abas).forEach((n) => { copia.abas[n] = modelo.abas[n]; });
  const r = json(copia.ctx.instalar());
  assert.equal(r.email, 'cliente@exemplo.com');
  assert.equal(copia.ctx.lerConfig_().nome_empresa, 'Minha empresa');
  // Reinstalar na mesma cópia não sobrescreve um e-mail escolhido pelo dono.
  const cfg = json(copia.ctx.lerConfig_());
  copia.ctx.rvSalvarAjustes({ ...cfg, email_notificacao: 'vendas@exemplo.com' }, json(copia.ctx.lerModelos_()));
  assert.equal(json(copia.ctx.instalar()).email, 'vendas@exemplo.com');
});

test('sem instalar, a tela recebe um erro que explica o que fazer', () => {
  const g = ambiente('2026-12-07');
  assert.throws(() => g.ctx.rvCarregar(), /Instalar ou reparar/);
});

test('cadastro grava na planilha com o 1º lembrete no dia 2 e numeração sequencial', () => {
  const g = ambiente('2026-12-07');
  g.ctx.instalar();
  const r1 = json(g.ctx.rvSalvarOrcamento(pedido()));
  const r2 = json(g.ctx.rvSalvarOrcamento(pedido({ cliente: 'Bruno Reis' })));
  assert.equal(r1.orcamento.id, 'ORC-001');
  assert.equal(r2.orcamento.id, 'ORC-002');
  assert.equal(r1.orcamento.proximo_contato, '2026-12-09');
  const linha = g.abas['Orçamentos'].linhas[1];
  assert.deepEqual(linha.slice(0, 8), ['ORC-001', 'Ana Lima', '5551980109047', 'Armário', 1500, '2026-12-07', 'negociacao', '2026-12-09']);
  assert.equal(r2.estado.orcamentos.length, 2);
  assert.equal(r2.estado.demo, false);
});

test('erro de validação volta campo a campo e nada é gravado', () => {
  const g = ambiente('2026-12-07');
  g.ctx.instalar();
  let msg = '';
  try { g.ctx.rvSalvarOrcamento(pedido({ telefone: '123', valor: '0' })); } catch (e) { msg = e.message; }
  assert.match(msg, /^VALIDACAO:/);
  const erros = JSON.parse(msg.slice(10));
  assert.deepEqual(Object.keys(erros).sort(), ['telefone', 'valor']);
  assert.equal(g.abas['Orçamentos'].getLastRow(), 1);
});

test('cadência completa na planilha: dias 2, 5 e 10, depois revisar — nunca perdido', () => {
  let g = ambiente('2026-12-07');
  g.ctx.instalar();
  g.ctx.rvSalvarOrcamento(pedido());
  const dias = ['2026-12-09', '2026-12-12', '2026-12-17'];
  dias.forEach((d) => {
    g = noDia(g, d);
    const prox = json(g.ctx.lerOrcamentos_())[0].proximo_contato;
    assert.equal(prox, d);
    g.ctx.rvAcao('ORC-001', 'enviei');
  });
  const o = json(g.ctx.lerOrcamentos_())[0];
  assert.equal(o.status, 'revisar');
  assert.equal(o.total_tentativas, 3);
  assert.equal(o.proximo_contato, '');
  const hist = json(g.ctx.lerContatos_());
  assert.deepEqual(hist.map((c) => [c.id, c.tentativa, c.resultado]), [
    ['CON-0001', 1, 'mensagem enviada'], ['CON-0002', 2, 'mensagem enviada'], ['CON-0003', 3, 'mensagem enviada']]);

  // Um ano depois, sem ninguém mexer, continua para revisar.
  g = noDia(g, '2027-12-17');
  g.ctx.enviarResumoDiario();
  assert.equal(json(g.ctx.lerOrcamentos_())[0].status, 'revisar');
});

test('prazos contam do contato registrado, mesmo atrasado', () => {
  let g = ambiente('2026-12-07');
  g.ctx.instalar();
  g.ctx.rvSalvarOrcamento(pedido());
  g = noDia(g, '2026-12-15'); // lembrete era dia 09
  const r = json(g.ctx.rvAcao('ORC-001', 'enviei'));
  assert.equal(r.orcamento.ultimo_contato, '2026-12-15');
  assert.equal(r.orcamento.proximo_contato, '2026-12-18');
});

test('venda fechada e recusa encerram lembretes e ficam fora do e-mail', () => {
  let g = ambiente('2026-12-07');
  g.ctx.instalar();
  g.ctx.rvSalvarOrcamento(pedido());
  g.ctx.rvSalvarOrcamento(pedido({ cliente: 'Bruno Reis' }));
  g.ctx.rvAcao('ORC-001', 'fechou');
  g.ctx.rvAcao('ORC-002', 'recusou', { observacao: 'achou caro' });
  g = noDia(g, '2026-12-20');
  assert.equal(g.ctx.enviarResumoDiario(), 'nada para hoje');
  assert.equal(g.emails.length, 0);
  const [a, b] = json(g.ctx.lerOrcamentos_());
  assert.equal(a.status, 'fechado');
  assert.equal(a.data_fechamento, '2026-12-07');
  assert.equal(b.status, 'recusado');
  assert.equal(json(g.ctx.lerContatos_())[1].observacao, 'achou caro');
  assert.throws(() => g.ctx.rvAcao('ORC-001', 'enviei'), /em negociação/);
  assert.throws(() => g.ctx.rvAcao('ORC-001', 'perdido'), /desconhecida/);
});

test('resumo diário: um e-mail com links wa.me em E.164, e não altera nenhum orçamento', () => {
  let g = ambiente('2026-12-07');
  g.ctx.instalar();
  g.ctx.rvSalvarOrcamento(pedido({ descricao: 'Armário de cozinha' }));
  g.ctx.rvSalvarOrcamento(pedido({ cliente: 'Bruno <b>Reis</b>', telefone: '51 99999-0000' }));
  g = noDia(g, '2026-12-09');
  const antes = JSON.stringify(g.abas['Orçamentos'].linhas);
  assert.equal(g.ctx.enviarResumoDiario(), 'enviado');
  assert.equal(JSON.stringify(g.abas['Orçamentos'].linhas), antes);
  assert.equal(g.emails.length, 1);
  const e = g.emails[0];
  assert.equal(e.to, 'dono@exemplo.com');
  assert.match(e.subject, /2 retorno\(s\) para hoje/);
  assert.match(e.htmlBody, /https:\/\/wa\.me\/5551980109047\?text=Ol%C3%A1%2C%20Ana!/);
  assert.match(e.htmlBody, /https:\/\/wa\.me\/5551999990000\?text=/);
  assert.match(e.htmlBody, /Bruno &lt;b&gt;Reis&lt;\/b&gt;/); // nome escapado
  assert.match(e.htmlBody, /script\.google\.com\/macros\/s\/TESTE\/exec/);
});

test('resumo desligado não envia; ajustes ligam e desligam o gatilho', () => {
  let g = ambiente('2026-12-07');
  g.ctx.instalar();
  g.ctx.rvSalvarOrcamento(pedido());
  const cfg = json(g.ctx.lerConfig_());
  g.ctx.rvSalvarAjustes({ ...cfg, notificacoes_ativas: false }, json(g.ctx.lerModelos_()));
  assert.equal(g.gatilhos.length, 0);
  g = noDia(g, '2026-12-09');
  assert.equal(g.ctx.enviarResumoDiario(), 'desligado');
  assert.equal(g.emails.length, 0);
  g.ctx.rvSalvarAjustes({ ...cfg, notificacoes_ativas: true }, json(g.ctx.lerModelos_()));
  assert.equal(g.gatilhos.length, 1);
});

test('ajustes mudam prazos, recalculam lembretes e guardam mensagens próprias', () => {
  const g = ambiente('2026-12-07');
  g.ctx.instalar();
  g.ctx.rvSalvarOrcamento(pedido());
  const cfg = json(g.ctx.lerConfig_());
  const est = json(g.ctx.rvSalvarAjustes({ ...cfg, nome_empresa: 'Marcenaria Exemplo', prazos: [1, 2, 3] },
    ['Oi, {nome}! Viu o orçamento de {servico}?', '', 'Última: {empresa}']));
  assert.deepEqual(est.config.prazos, [1, 2, 3]);
  assert.equal(est.orcamentos[0].proximo_contato, '2026-12-08');
  assert.equal(est.modelos[0], 'Oi, {nome}! Viu o orçamento de {servico}?');
  assert.match(est.modelos[1], /alguma dúvida/); // vazia volta ao padrão
  assert.throws(() => g.ctx.rvSalvarAjustes({ ...cfg, prazos: [0, 2, 3] }, est.modelos), /1 a 60/);
  assert.throws(() => g.ctx.rvSalvarAjustes({ ...cfg, email_notificacao: 'sem-arroba' }, est.modelos), /e-mail/);
});

test('editar não mexe na cadência; excluir apaga orçamento e histórico', () => {
  const g = ambiente('2026-12-07');
  g.ctx.instalar();
  g.ctx.rvSalvarOrcamento(pedido());
  g.ctx.rvSalvarOrcamento(pedido({ cliente: 'Bruno Reis' }));
  g.ctx.rvAcao('ORC-001', 'enviei');
  g.ctx.rvAcao('ORC-002', 'enviei');
  const antes = json(g.ctx.lerOrcamentos_())[0];
  const r = json(g.ctx.rvSalvarOrcamento({ id: 'ORC-001', cliente: 'Ana Souza', telefone: '51980109047', descricao: 'Armário', valor: '2000' }));
  assert.equal(r.orcamento.cliente, 'Ana Souza');
  assert.equal(r.orcamento.valor, 2000);
  assert.equal(r.orcamento.proximo_contato, antes.proximo_contato);
  assert.equal(g.abas['Orçamentos'].getLastRow(), 3); // não duplicou a linha
  const est = json(g.ctx.rvExcluirOrcamento('ORC-001'));
  assert.deepEqual(est.orcamentos.map((o) => o.id), ['ORC-002']);
  assert.deepEqual(est.contatos.map((c) => c.orcamento_id), ['ORC-002']);
  assert.throws(() => g.ctx.rvExcluirOrcamento('ORC-001'), /não encontrado/);
});

test('datas e telefones vindos como Date ou número da planilha são lidos corretamente', () => {
  const g = ambiente('2026-12-07');
  g.ctx.instalar();
  // Simula a planilha convertendo sozinha: data vira Date e telefone vira número.
  g.abas['Orçamentos'].linhas.push(['ORC-001', 'Ana', 5551980109047, 'Armário', 900, new Date(2026, 11, 1), 'negociacao',
    new Date(2026, 11, 3), '', 0, '']);
  const o = json(g.ctx.lerOrcamentos_())[0];
  assert.equal(o.data_cadastro, '2026-12-01');
  assert.equal(o.proximo_contato, '2026-12-03');
  assert.equal(o.telefone, '5551980109047');
  assert.equal(json(g.ctx.resumoDoDia_()).prioridades.length, 1);
});
