const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const code = fs.readFileSync(path.join(root, 'apps-script', 'Code.gs'), 'utf8');

function servidor() {
  const rows = [];
  const sheet = { getLastRow: () => rows.length, appendRow: row => rows.push(row) };
  const context = {
    HtmlService: { createHtmlOutput: body => ({ body }) },
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: () => sheet }), flush() {} },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    console: { error() {} }, Date
  };
  vm.createContext(context);
  vm.runInContext(code, context);
  return { rows, post: data => context.doPost({ parameter: data }) };
}

test('formulário oferece os campos essenciais e explica o envio', () => {
  for (const field of ['nome', 'email', 'publicos', 'prioridade']) {
    assert.match(html, new RegExp(`<[^>]+name="${field}"[^>]*required`));
  }
  assert.match(html, /política de privacidade/);
  assert.match(html, /Não envie senhas/);
});

test('uma resposta válida é salva uma vez, com cabeçalho e data', () => {
  const app = servidor();
  const result = app.post({ origem: 'sigma-prospeccao-v1', nome: 'Ana', email: 'ana@empresa.com.br', publicos: 'Lojas', prioridade: 'Retornos' });
  assert.match(result.body, /respostas foram recebidas/);
  assert.equal(app.rows.length, 2);
  assert.equal(app.rows[0][1], 'nome');
  assert.equal(app.rows[1][1], 'Ana');
  assert.ok(app.rows[1][0] instanceof Date);
});

test('entrada inválida não é armazenada e fórmulas são neutralizadas', () => {
  const app = servidor();
  const base = { origem: 'sigma-prospeccao-v1', nome: 'Ana', email: 'ana@empresa.com.br', publicos: 'Lojas', prioridade: 'Retornos' };
  assert.match(app.post({ ...base, email: 'inválido' }).body, /Não foi possível salvar/);
  assert.equal(app.rows.length, 0);
  app.post({ ...base, observacoes: '=HYPERLINK("http://exemplo.test")' });
  assert.equal(app.rows[1].at(-1), "'=HYPERLINK(\"http://exemplo.test\")");
});
