const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const raiz = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const codigo = fs.readFileSync(path.join(raiz, 'scripts', 'ads.js'), 'utf8');
const tag = html.match(/<script id="google-ads-tag-config">([\s\S]*?)<\/script>/)?.[1];

function pagina(escolhaInicial = null) {
  const memoria = new Map();
  if (escolhaInicial) memoria.set('rublesque_ads_consent_v1', escolhaInicial);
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
  };
  const localStorage = {
    getItem: (chave) => memoria.get(chave) || null,
    setItem: (chave, valor) => memoria.set(chave, valor),
  };
  const ambiente = { document, localStorage, URL, Date,
    Rublesque: { WHATSAPP: '5551996016834' } };
  ambiente.window = ambiente;
  vm.runInNewContext(tag, ambiente);
  vm.runInNewContext(codigo, ambiente);
  const clicarLink = (href, marcado = true) => {
    ouvintes.click({ target: { closest: () => marcado ? { href } : null } });
  };
  const eventos = () => Array.from(ambiente.dataLayer, (args) => Array.from(args));
  return { painel, abrir, aceitar, recusar, memoria, clicarLink, eventos };
}

test('tag única é declarada no HTML e o padrão de consentimento vem antes da configuração', () => {
  assert.ok(tag);
  assert.equal((html.match(/googletagmanager\.com\/gtag\/js\?id=AW-18621181098/g) || []).length, 1);
  const p = pagina();
  assert.equal(p.painel.hidden, false);
  assert.deepEqual(p.eventos().map((evento) => evento[0]), ['consent', 'js', 'config']);
  assert.equal(p.eventos()[2][1], 'AW-18621181098');
  assert.equal(p.eventos()[0][2].ad_storage, 'denied');
  assert.equal(p.eventos()[0][2].ad_user_data, 'denied');
});

test('sem escolha ou com recusa, o clique correto emite apenas o sinal de conversão sem cookies', () => {
  const p = pagina();
  p.clicarLink('https://wa.me/5551996016834?text=Oi');
  p.recusar.ouvintes.click();
  p.clicarLink('https://wa.me/5551996016834');
  p.clicarLink('https://wa.me/5551996016835');
  p.clicarLink('https://example.com/', false);
  const eventos = p.eventos();
  const conversoes = eventos.filter(([tipo, nome]) => tipo === 'event' && nome === 'conversion');
  assert.equal(conversoes.length, 2);
  assert.equal(conversoes[0][2].send_to, 'AW-18621181098/RkoHCJ6osccdEKrZoq9F');
  assert.equal(p.memoria.get('rublesque_ads_consent_v1'), 'denied');
  assert.equal(eventos.find(([tipo, nome]) => tipo === 'consent' && nome === 'update')[2].ad_storage, 'denied');
  assert.equal(eventos.some(([tipo, , dados]) => tipo === 'consent' && dados.ad_storage === 'granted'), false);
});

test('aceite libera cookies de anúncios e revogação os nega antes de novos cliques', () => {
  const p = pagina();
  p.aceitar.ouvintes.click();
  assert.equal(p.memoria.get('rublesque_ads_consent_v1'), 'granted');
  p.clicarLink('https://wa.me/5551996016834');
  p.abrir.ouvintes.click();
  p.recusar.ouvintes.click();
  p.clicarLink('https://wa.me/5551996016834');
  const estados = p.eventos()
    .filter(([tipo]) => tipo === 'consent')
    .map(([, , dados]) => [dados.ad_storage, dados.ad_user_data]);
  assert.deepEqual(estados, [['denied', 'denied'], ['granted', 'granted'], ['denied', 'denied']]);
  assert.equal(p.eventos().filter(([tipo, nome]) => tipo === 'event' && nome === 'conversion').length, 2);
});

test('escolha anterior é aplicada antes do primeiro config', () => {
  for (const escolha of ['granted', 'denied']) {
    const p = pagina(escolha);
    assert.equal(p.painel.hidden, true);
    assert.equal(p.eventos()[0][2].ad_storage, escolha);
    assert.equal(p.eventos()[0][2].ad_user_data, escolha);
  }
});
