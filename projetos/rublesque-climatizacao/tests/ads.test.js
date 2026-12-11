const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const codigo = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'ads.js'), 'utf8');

function pagina(escolhaInicial = null) {
  const memoria = new Map();
  if (escolhaInicial) memoria.set('rublesque_ads_consent_v1', escolhaInicial);
  const scripts = [];
  const ouvintes = {};
  const elemento = () => ({
    hidden: true, ouvintes: {}, atributos: {},
    addEventListener(tipo, fn) { this.ouvintes[tipo] = fn; },
    setAttribute(nome, valor) { this.atributos[nome] = valor; },
  });
  const painel = elemento();
  const abrir = elemento();
  const aceitar = elemento();
  const recusar = elemento();
  painel.querySelector = (seletor) => ({
    '[data-consent-accept]': aceitar,
    '[data-consent-reject]': recusar,
  })[seletor];
  const document = {
    querySelector: (seletor) => ({
      '[data-consent-panel]': painel,
      '[data-consent-open]': abrir,
    })[seletor],
    addEventListener: (tipo, fn) => { ouvintes[tipo] = fn; },
    createElement: () => ({}),
    head: { appendChild: (script) => scripts.push(script) },
  };
  let recarregou = false;
  const window = {
    Rublesque: { WHATSAPP: '5551996016834' },
    location: { reload: () => { recarregou = true; } },
  };
  const localStorage = {
    getItem: (chave) => memoria.get(chave) || null,
    setItem: (chave, valor) => memoria.set(chave, valor),
  };
  vm.runInNewContext(codigo, { window, document, localStorage, URL, Date });
  const clicarLink = (href, marcado = true) => {
    ouvintes.click({ target: { closest: () => marcado ? { href } : null } });
  };
  const eventos = () => (window.dataLayer || []).map((args) => Array.from(args));
  return { painel, abrir, aceitar, recusar, scripts, memoria, clicarLink, eventos,
    recarregou: () => recarregou };
}

test('sem permissão, WhatsApp funciona sem carregar tag nem registrar conversão', () => {
  const p = pagina();
  assert.equal(p.painel.hidden, false);
  p.clicarLink('https://wa.me/5551996016834?text=Oi');
  assert.equal(p.scripts.length, 0);
  assert.deepEqual(p.eventos(), []);
  p.recusar.ouvintes.click();
  assert.equal(p.memoria.get('rublesque_ads_consent_v1'), 'denied');
  p.clicarLink('https://wa.me/5551996016834');
  assert.deepEqual(p.eventos(), []);
});

test('com permissão, só o clique para o WhatsApp do Ricardo registra a conversão', () => {
  const p = pagina();
  p.aceitar.ouvintes.click();
  assert.equal(p.scripts.length, 1);
  assert.equal(p.scripts[0].src, 'https://www.googletagmanager.com/gtag/js?id=AW-18621181098');
  p.clicarLink('https://wa.me/5551996016834?text=Oi');
  p.clicarLink('https://wa.me/5551996016835');
  p.clicarLink('https://example.com/', false);
  const conversoes = p.eventos().filter(([tipo, nome]) => tipo === 'event' && nome === 'conversion');
  assert.equal(conversoes.length, 1);
  assert.equal(conversoes[0][2].send_to, 'AW-18621181098/RkoHCJ6osccdEKrZoq9F');
});

test('permissão anterior carrega a tag e a revogação impede novos cliques medidos', () => {
  const p = pagina('granted');
  assert.equal(p.scripts.length, 1);
  p.abrir.ouvintes.click();
  p.recusar.ouvintes.click();
  assert.equal(p.recarregou(), true);
  p.clicarLink('https://wa.me/5551996016834');
  assert.equal(p.eventos().filter(([tipo, nome]) => tipo === 'event' && nome === 'conversion').length, 0);
});
