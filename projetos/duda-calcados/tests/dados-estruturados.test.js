// Confere o que a página promete: conceito com noindex e aviso, JSON-LD só com dado real,
// nenhum telefone ou link de WhatsApp, e todas as fotos derivadas no lugar.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const raiz = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const js = ['dados.js', 'logica.js', 'main.js'].map(f => fs.readFileSync(path.join(raiz, 'scripts', f), 'utf8')).join('\n');
const { LOJA, PARES } = require('../scripts/dados.js');

test('a página é conceito: noindex e aviso visível, também dentro do palco', () => {
  assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
  assert.match(html, /Conceito independente da Marcos Dev · Site não oficial/);
  assert.match(html, /class="palco__aviso">Conceito · não oficial/);
  assert.match(html, /não encomendou, não revisou e não aprovou/);
});

test('JSON-LD é válido e bate com os dados da loja, sem telefone, horário ou nota', () => {
  const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(m, 'bloco JSON-LD presente');
  const d = JSON.parse(m[1]);
  assert.equal(d['@type'], 'ShoeStore');
  assert.equal(d.name, LOJA.nome);
  assert.equal(d.address.streetAddress, LOJA.endereco.rua);
  assert.equal(d.address.addressLocality, LOJA.endereco.cidade);
  assert.deepEqual(d.sameAs, [LOJA.instagram]);
  ['telephone', 'openingHours', 'openingHoursSpecification', 'aggregateRating', 'priceRange', 'url'].forEach(c => assert.equal(d[c], undefined, c));
});

test('nenhum link de WhatsApp nem telefone no HTML e nos dados', () => {
  assert.doesNotMatch(html, /wa\.me|api\.whatsapp|tel:/);
  assert.doesNotMatch(fs.readFileSync(path.join(raiz, 'scripts', 'dados.js'), 'utf8'), /wa\.me|\d{10,}/);
  assert.equal(LOJA.whatsapp, null);
});

test('a página não fala em preço, estoque garantido ou pagamento', () => {
  assert.doesNotMatch(html + js, /R\$|em estoque|pronta entrega|pix|cart[aã]o de cr[eé]dito/i);
});

test('cada par tem fonte no Instagram da loja e as seis versões da foto', () => {
  assert.equal(PARES.length, 6);
  PARES.forEach(p => {
    assert.match(p.post, /^https:\/\/www\.instagram\.com\/dudacalcadosrs\/p\/[\w-]+\/$/, p.id);
    assert.ok(p.alt.length > 20, p.id);
    [160, 480, 900].forEach(l => ['avif', 'webp'].forEach(f => {
      assert.ok(fs.existsSync(path.join(raiz, 'assets', 'images', 'pares', `${p.id}-${l}w.${f}`)), `${p.id}-${l}w.${f}`);
    }));
  });
});

test('imagens: só AVIF, WebP e a capa de compartilhar; nada de original ou referência', () => {
  const pasta = path.join(raiz, 'assets', 'images');
  const todos = fs.readdirSync(pasta, { recursive: true }).map(String).filter(f => /\.\w+$/.test(f));
  todos.forEach(f => assert.match(f, /\.(avif|webp)$|^compartilhar\.jpg$/, f));
  todos.forEach(f => assert.doesNotMatch(f, /referencia-|perfil-/, f));
  assert.ok(fs.existsSync(path.join(pasta, 'compartilhar.jpg')));
  assert.ok(fs.existsSync(path.join(raiz, 'assets', 'icons', 'favicon.svg')));
});

// ---------- Segunda versão ----------
const css = fs.readFileSync(path.join(raiz, 'styles', 'main.css'), 'utf8');

test('filtro por ocasião: a animação de entrada não prende o brilho da caixa recuada', () => {
  // Regressão de 22/12/2026: com "both", a animação "chama" segurava filter: none e a caixa desativada continuava clara.
  const regra = css.match(/\.caixa--par\s*\{[^}]*\}/)[0];
  assert.match(regra, /animation:\s*chama[^;]*\bbackwards\b/);
  assert.doesNotMatch(regra, /animation:\s*chama[^;]*\b(both|forwards)\b/);
  assert.match(css, /\.caixa--par\[disabled\]\s*\{[^}]*filter:\s*brightness/);
});

test('cada par tem o calçado recortado nas quatro versões e com o tamanho declarado', () => {
  PARES.forEach(p => {
    assert.ok(p.recorte && p.recorte.w === 720 && p.recorte.h > 0, p.id);
    [360, 720].forEach(l => ['avif', 'webp'].forEach(f => {
      assert.ok(fs.existsSync(path.join(raiz, 'assets', 'images', 'revelacao', `${p.id}-${l}w.${f}`)), `${p.id}-${l}w.${f}`);
    }));
    assert.match(p.caixa, /^(preta|creme|kraft)$/, p.id);
  });
  ['papelao', 'madeira', 'seda', 'fundo'].forEach(t => assert.match(css, new RegExp(`revelacao/${t}-\\d+w\\.(avif|webp)`), t));
});

test('a ilustração gerada com IA é identificada e a foto original continua acessível', () => {
  assert.match(html, /class="palco__ia">Ilustração gerada com IA</);
  assert.match(html, /imagem ilustrativa gerada com IA a partir da foto da loja; detalhes podem diferir/);
  assert.match(html, /id="ver-original"[\s\S]*?Ver foto original/);
  assert.match(html, /<dialog class="original-folha" id="original"/);
  assert.match(js, /gerada com IA a partir da foto da loja/);
});

// ---------- Terceira rodada ----------
test('som: controle acessível, desligado por padrão, sem arquivo de áudio nem reprodução automática', () => {
  assert.match(html, /<button class="som" type="button" id="som" aria-pressed="false" aria-label="Efeitos sonoros"/);
  assert.match(html, /id="som-palco" aria-pressed="false"/);
  assert.doesNotMatch(html, /<audio|<video|autoplay/i);
  assert.doesNotMatch(html + js + css, /\.(mp3|ogg|wav|m4a)\b/i);
  assert.ok(html.indexOf('scripts/som.js') < html.indexOf('scripts/main.js'));
});

test('primeira tela: título e apoio da terceira rodada, com a Santa Isabel', () => {
  assert.match(html, /<h1 id="titulo">O teu próximo par<br><em>está aqui dentro\.<\/em><\/h1>/);
  assert.match(html, /Puxa uma caixa e descobre\./);
  assert.match(html, /class="abertura__texto">[^<]*<strong>[^<]*<\/strong>[^<]*Santa Isabel/);
});

test('palco: confirmação no lugar do botão, continuar e ver o balcão, e toque no calçado', () => {
  assert.match(html, /id="confirma" tabindex="-1" hidden/);
  assert.match(html, /id="continuar">Continuar escolhendo</);
  assert.match(html, /id="ir-balcao">Ver meu balcão</);
  assert.match(html, /<button class="par__toque" type="button" id="par-toque" aria-haspopup="dialog">/);
  assert.match(html, /id="palco-status" role="status"/);
  // O toque no calçado abre o mesmo visualizador da foto real e deixa a página rolar.
  assert.match(js, /toque\.addEventListener\('click', function \(\) \{ if \(!ignorarToque\) abrirOriginal\(\); \}\)/);
  assert.match(css, /\.par__toque\s*\{[^}]*touch-action:\s*pan-y/);
});

test('"Ver foto original" fica numa faixa acima do calçado, fora da silhueta', () => {
  assert.match(css, /--faixa:\s*40px/);
  assert.match(css, /\.par\s*\{[^}]*top:\s*calc\(var\(--topo\) \+ var\(--faixa\)\)/);
  const regras = css.match(/\.original\s*\{[^}]*\}/g).filter(r => /top:/.test(r));
  assert.match(regras[regras.length - 1], /top:\s*calc\(var\(--topo\) - 1px\)/);
});

test('caixas com par guardado ganham selo e a parede sincroniza a cada mudança do balcão', () => {
  assert.match(js, /class="caixa__selo" aria-hidden="true" hidden/);
  assert.match(js, /atualizarConta\(\);\s*sincronizarSelos\(\);\s*\}/);
  assert.match(css, /\.caixa__selo\s*\{/);
});

test('desktop: duas colunas só com CSS; o celular não entra nessas regras', () => {
  assert.match(css, /@media \(min-width: 1000px\)\s*\{\s*main\s*\{[^}]*grid-template-columns/);
  assert.match(css, /@media \(min-width: 1000px\) and \(min-height: 640px\)\s*\{[^@]*\.ficha\s*\{/);
});

// ---------- Ajustes antes de publicar ----------
test('320 px: os filtros se ajustam à largura; desktop: as linhas do título não quebram', () => {
  assert.match(css, /@media \(max-width: 350px\)\s*\{[^@]*\.ocasiao\s*\{[^}]*flex:\s*1 1 auto/);
  assert.match(css, /@media \(min-width: 1000px\)\s*\{[^@]*\.abertura h1\s*\{[^}]*white-space:\s*nowrap/);
});

// ---------- Pedido de Marcos em 22/12/2026: a caixa abre sozinha ----------
test('a caixa abre sozinha depois de pousar, sem exigir arrasto', () => {
  assert.match(js, /fase\('fechada'\);[\s\S]{0,260}depois\(abrirTampa, t\(ABRE_SOZINHA_MS\)\)/);
  const ms = Number(js.match(/ABRE_SOZINHA_MS = (\d+)/)[1]);
  assert.ok(ms >= 900 && ms <= 1500, 'abre logo depois de a caixa chegar');
  assert.doesNotMatch(html, /Arrasta a tampa/);
});

// ---------- Abertura com a tampa ----------
test('abertura: dura no máximo 3 s, some sem JavaScript, respeita movimento reduzido e mantém o aviso', () => {
  assert.match(html, /<div class="entrada" id="entrada" aria-hidden="true">/);
  assert.match(html, /class="entrada__nota">Conceito independente · não oficial</);
  const fim = css.match(/animation:\s*entrada-some 0s ([\d.]+)s forwards/);
  assert.ok(fim && Number(fim[1]) <= 3 && Number(fim[1]) >= 2, 'entre 2 e 3 segundos');
  assert.match(css, /@keyframes entrada-some\s*\{\s*to\s*\{[^}]*visibility:\s*hidden/);
  assert.match(css, /prefers-reduced-motion: reduce\)\s*\{\s*\.entrada\s*\{\s*display:\s*none/);
  assert.match(html, /sessionStorage\.getItem\('duda-entrada'\) \|\| location\.hash\.length > 1/);
  assert.match(js, /entrada\.addEventListener\('click'/);
});
