const test = require('node:test'), ok = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const L = require('../scripts/logica.js'), { LOJA, DIA_DO_CONCEITO, SETORES, PRODUTOS, APELIDOS, PRESENTES, FICTICIOS } = require('../scripts/dados.js');
const raiz = path.join(__dirname, '..'), ler = (f) => fs.readFileSync(path.join(raiz, f), 'utf8');

test('dinheiro em português', () => { ok.equal(L.reais(24.99), 'R$ 24,99'); ok.equal(L.reais(1234.5), 'R$ 1.234,50'); });

test('oferta vale até o último dia e some no seguinte', () => {
  const c = PRODUTOS.find((p) => p.id === 'chaleira');
  ok.equal(L.emOferta(c, '2026-12-20'), true); ok.equal(L.emOferta(c, '2026-12-21'), false);
  ok.equal(L.precoHoje(c, '2026-12-21'), null);
  ok.equal(L.ofertas(PRODUTOS, '2026-12-18').length, 6); ok.equal(L.ofertas(PRODUTOS, '2026-12-21').length, 0);
});

test('prazo em palavras', () => {
  ok.equal(L.prazo('2026-12-20', '2026-12-18').texto, 'Até domingo');
  ok.equal(L.prazo('2026-12-20', '2026-12-19').texto, 'Até amanhã');
  ok.deepEqual(L.prazo('2026-12-20', '2026-12-20'), { texto: 'Último dia', urgente: true });
  ok.equal(L.prazo('2026-12-20', '2026-12-21'), null);
  ok.equal(L.prazo('2026-12-30', '2026-12-18').texto, 'Até 30/12');
});

test('depois da promoção o conceito volta para o dia dele', () => {
  ok.equal(L.diaDoSite('2026-12-19', PRODUTOS, DIA_DO_CONCEITO), '2026-12-19');
  ok.equal(L.diaDoSite('2027-01-10', PRODUTOS, DIA_DO_CONCEITO), DIA_DO_CONCEITO);
});

test('horário no fuso da loja, com os dias especiais', () => {
  ok.equal(L.status({ data: '2026-12-18', hora: 18.2 }, LOJA).texto, 'Aberta até 18h30');
  ok.equal(L.status({ data: '2026-12-22', hora: 18.2 }, LOJA).texto, 'Abre amanhã às 9h');
  ok.equal(L.status({ data: '2026-12-26', hora: 9.2 }, LOJA).texto, 'Abre hoje às 9h30');
  ok.equal(L.agora(new Date('2026-12-19T01:00:00Z'), LOJA.fuso).data, '2026-12-18');
});

test('preço fictício: todo exemplo tem, sempre marcado, nunca no lugar do preço do post', () => {
  for (const p of PRODUTOS) { ok.ok(p.preco > 0, p.id + ' sem preço'); ok.equal(!!p.ficticio, p.id in FICTICIOS, p.id); if (p.exemplo) ok.ok(p.ficticio, p.id); }
  for (const id in FICTICIOS) ok.ok(PRODUTOS.some((p) => p.id === id), id);
  const r = L.resumo({ 'coz-frigideira': 2, chaleira: 1 }, PRODUTOS, '2026-12-18'); ok.equal(r.ficticios, 1); ok.match(L.mensagem(r), /preço fictício/);
  ok.doesNotMatch(L.mensagem(L.resumo({ chaleira: 1 }, PRODUTOS, '2026-12-18')), /fictício/); ok.match(ler('scripts/main.js'), /p\.ficticio \? '<small class="ficticio">preço fictício/);
});

test('todo produto tem descrição curta e própria, sem nota de origem na ficha', () => {
  for (const p of PRODUTOS) ok.ok(p.desc?.length >= 25 && p.desc.length <= 110, `${p.id}: ${p.desc?.length}`);
  ok.equal(new Set(PRODUTOS.map((p) => p.desc)).size, PRODUTOS.length);
  ok.doesNotMatch(ler('scripts/main.js'), /Visto no post|Produto de exemplo/); ok.match(ler('index.html'), /podem não existir na loja/);
});

test('lista soma, tira e separa o que não tem preço', () => {
  const semMixer = PRODUTOS.map((p) => (p.id === 'mixer' ? { ...p, preco: undefined } : p));
  let l = L.muda({}, 'chaleira', 1); l = L.muda(l, 'chaleira', 1); l = L.muda(l, 'mixer', 1);
  const r = L.resumo(l, semMixer, '2026-12-18'); ok.equal(r.total, 49.98); ok.equal(r.qtd, 3); ok.equal(r.semPreco, 1);
  const m = L.mensagem(r); ok.match(m, /2x Chaleira elétrica/); ok.match(m, /Mixer.*ver preço/); ok.match(m, /itens sem preço/);
  ok.deepEqual(L.muda(L.muda({}, 'copos', 1), 'copos', -1), {});
  ok.deepEqual(L.limpa({ chaleira: 2, nada: 1, copos: -3 }, PRODUTOS), { chaleira: 2 });
});

test('preço de cada peça e economia, só com dado do post', () => {
  const p = (id) => PRODUTOS.find((x) => x.id === id), d = '2026-12-18';
  ok.equal(L.cada(p('copos'), d), 1.33); ok.equal(L.cada(p('chaleira'), d), null); ok.equal(L.cada(p('copos'), '2026-12-21'), null);
  ok.equal(L.economia(p('potes'), d), 30); ok.equal(L.economia(p('copos'), d), 0); ok.equal(L.economia(p('potes'), '2026-12-21'), 0);
  ok.equal(L.resumo({ potes: 2, copos: 1 }, PRODUTOS, d).economia, 60);
  for (const x of PRODUTOS.filter((q) => q.un || q.de)) ok.ok(x.post && x.preco, x.id);
});

test('busca: acento, plural, apelido, erro, frase e filtros', () => {
  const ix = L.indice(PRODUTOS, APELIDOS), d = '2026-12-18', b = (t, f = {}) => L.busca(ix, t, f, d), ids = (t, f) => b(t, f).itens.map((p) => p.id);
  ok.equal(ids('arvore')[0].startsWith('nat-arvore'), true); ok.deepEqual(ids('Árvore'), ids('arvore'));
  ok.deepEqual(new Set(ids('caneca')), new Set(['canecas', 'nat-caneca-natalina'])); ok.deepEqual(ids('canecas'), ids('caneca'));
  for (const id of ['coz-cafeteira-italiana', 'coz-xicaras-de-cafe', 'garrafa-cafe']) ok.ok(ids('café').includes(id), id);
  const dog = b('cachorro').itens; ok.ok(dog.length > 15); ok.ok(dog.every((p) => p.setor === 'pet' && !/gato/i.test(p.nome)));
  ok.ok(ids('gato').includes('pet-toca-para-gato'));
  ok.equal(ids('frigidera')[0], 'coz-frigideira'); ok.equal(ids('parafuzadeira')[0], 'parafusadeira');
  ok.equal(ids('quero uma chaleira pra minha cozinha')[0], 'chaleira');
  ok.deepEqual(b('caneca xyzw').sobra, ['xyzw']); ok.ok(ids('caneca xyzw').includes('canecas')); ok.equal(ids('geladeira').length, 0);
  ok.equal(ids('', { oferta: true }).length, 6); ok.ok(b('', { max: 20 }).itens.every((p) => p.preco <= 20));
  ok.ok(b('', { setor: 'natal' }).itens.length >= 40); ok.deepEqual(ids('caneca', { setor: 'natal' }), ['nat-caneca-natalina']);
  ok.equal(L.busca(ix, '', { oferta: true }, '2026-12-21').itens.length, 0);
  for (const id of PRESENTES) ok.ok(PRODUTOS.some((p) => p.id === id), id);
});

test('tipos do corredor, ordem e filtro por tipo', () => {
  const d = '2026-12-18', coz = L.doSetor(PRODUTOS, 'cozinha', d), ix = L.indice(PRODUTOS, APELIDOS);
  for (const s of SETORES) { const t = L.tipos(L.doSetor(PRODUTOS, s.id, d)); ok.ok(t.length >= 5 && t.every((x) => x.n >= 3), s.id + JSON.stringify(t)); }
  ok.equal(L.tipos(coz).reduce((s, t) => s + t.n, 0), coz.length);
  const tipo = (id) => PRODUTOS.find((p) => p.id === id).tipo;
  ok.deepEqual(['chaleira', 'queijeira', 'cas-cortina-de-box', 'nat-saia-de-arvore', 'pet-tapete-comedouro', 'fer-serra-tico-tico', 'fer-arco-de-serra'].map(tipo), ['Eletros', 'Mesa', 'Banheiro', 'Enfeites', 'Comida e água', 'Elétricas', 'Corte']);
  const m = L.ordena(coz, 'menor', d); const v = m.map((p) => L.precoHoje(p, d)); ok.deepEqual(v, [...v].sort((a, b) => a - b)); ok.equal(L.precoHoje(L.ordena([{ nome: 'a' }, ...coz], 'menor', d).at(-1), d), null); ok.equal(L.precoHoje(L.ordena(coz, 'maior', d)[0], d), v.at(-1)); ok.equal(L.ordena(coz, 'az', d)[1].nome, 'Assadeira');
  ok.ok(L.busca(ix, '', { setor: 'cozinha', tipo: 'Mesa' }, d).itens.every((p) => p.tipo === 'Mesa'));
});

test('com catálogo da loja: usa os produtos dela e não volta para o dia do conceito', () => {
  const fonte = `const CATALOGO = { setores: [{ id: 'cozinha', nome: 'Cozinha' }, { id: 'papelaria', nome: 'Papelaria' }], produtos: [{ id: 'x1', nome: 'Caderno', det: '', setor: 'papelaria', tipo: 'Outros', preco: 5 }] };` + ler('scripts/dados.js');
  const m = { exports: {} }; new Function('module', fonte)(m); const R = m.exports;
  ok.equal(R.PRODUTOS.length, 1); ok.deepEqual(R.SETORES.map((s) => s.cena), ['cozinha', 'casa']); ok.equal(R.DIA_DO_CONCEITO, null);
  ok.equal(L.diaDoSite('2027-03-01', R.PRODUTOS, R.DIA_DO_CONCEITO), '2027-03-01');
  ok.equal(L.busca(L.indice(R.PRODUTOS, R.APELIDOS), 'caderno', {}, '2027-03-01').itens.length, 1);
});

test('link compartilhado: imagem existe e diz que é conceito', () => {
  const h = ler('index.html'), v = (p) => h.match(new RegExp(`property="og:${p}" content="([^"]+)"`))[1];
  ok.match(v('title'), /conceito/i); ok.match(v('description'), /não é o site oficial/i);
  ok.ok(fs.existsSync(path.join(raiz, v('image').replace('https://marcosdevweb.com.br/projetos/do-estoque/', '')))); ok.equal(L.diaMes('2026-12-18'), '18/12');
});

test('completa enquanto digita: corredor e nome do produto', () => {
  const ix = L.indice(PRODUTOS, APELIDOS), s = (t) => L.sugestoes(ix, SETORES, t, '2026-12-18'), nomes = (t) => s(t).lista.map((x) => x.nome);
  ok.deepEqual([s('coz').lista[0].nome, s('coz').resto], ['Cozinha', 'inha']);
  ok.equal(s('arv').lista[0].nome, 'Árvore de Natal'); ok.equal(s('arv').resto, 'ore de Natal');
  ok.equal(s('cachorro').lista[0].nome, 'Pet'); ok.equal(s('cachorro').resto, '');
  ok.ok(nomes('can').some((n) => /anec/.test(n))); ok.equal(nomes('c').length, 5); ok.deepEqual(nomes('geladeira'), []); ok.deepEqual(nomes('  '), []);
});

test('dados: setor válido, id único, imagem e procedência', () => {
  ok.equal(new Set(PRODUTOS.map((p) => p.id)).size, PRODUTOS.length);
  for (const p of PRODUTOS) {
    ok.ok(SETORES.some((s) => s.id === p.setor), p.id); ok.ok(p.post || p.exemplo, p.id + ' sem procedência');
    ok.ok(fs.existsSync(path.join(raiz, `assets/images/produtos/${p.id}.webp`)), p.id + ' sem imagem'); ok.ok(fs.existsSync(path.join(raiz, `assets/images/produtos/mini/${p.id}.webp`)), p.id + ' sem miniatura');
  }
  for (const s of SETORES) { ok.ok(L.doSetor(PRODUTOS, s.id, DIA_DO_CONCEITO).length >= 40, s.id + ' com menos de 40'); ok.ok(fs.existsSync(path.join(raiz, `assets/images/cenario/corredor-${s.id}.webp`)), s.id); }
});

test('continua conceito: noindex, aviso, sem WhatsApp da loja e sem citar concorrente', () => {
  const h = ler('index.html'); ok.match(h, /noindex/); ok.match(h, /não é o site oficial/i); ok.equal(LOJA.whatsapp, '');
  ok.doesNotMatch(h + ler('scripts/dados.js') + ler('scripts/main.js'), /shopee|shopp/i);
  for (const [, f] of h.matchAll(/(?:src|srcset|href)="((?:assets|styles|scripts)\/[^"]+)"/g)) ok.ok(fs.existsSync(path.join(raiz, f)), f);
});
