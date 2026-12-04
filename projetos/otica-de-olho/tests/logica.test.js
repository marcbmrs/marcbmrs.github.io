// Rodar na pasta do projeto: node --test tests/logica.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../scripts/logica.js');

const em = (s) => new Date(s + '-03:00');
const raiz = path.join(__dirname, '..');

test('status segue Seg–Sex 9h–18h30 e Sáb 9h–17h no fuso de Viamão', () => {
  assert.equal(L.statusLoja(em('2026-12-02T08:59:00')).texto, 'Fechado · abre hoje às 9h'); // quarta
  assert.equal(L.statusLoja(em('2026-12-02T09:00:00')).texto, 'Aberto agora · até 18h30');
  assert.equal(L.statusLoja(em('2026-12-02T18:30:00')).texto, 'Fechado · abre amanhã às 9h');
  assert.equal(L.statusLoja(em('2026-12-05T16:59:00')).texto, 'Aberto agora · até 17h'); // sábado
  assert.equal(L.statusLoja(em('2026-12-05T17:00:00')).texto, 'Fechado · abre segunda às 9h');
  assert.equal(L.statusLoja(em('2026-12-06T12:00:00')).texto, 'Fechado · abre amanhã às 9h'); // domingo
  assert.equal(L.statusLoja(new Date('2026-12-02T15:00:00Z')).aberto, true); // 12h em Viamão
});

test('"pronto por volta das" soma 1 hora, arredonda e respeita o fechamento', () => {
  const a = L.prontoAte(em('2026-12-02T14:32:00'));
  assert.equal(a.hoje, true);
  assert.equal(a.hora, '15h35');
  assert.equal(a.chegarAte, '17h30');
  assert.equal(L.prontoAte(em('2026-12-02T17:30:00')).hora, '18h30');
  const tarde = L.prontoAte(em('2026-12-02T17:40:00'));
  assert.equal(tarde.hoje, false);
  assert.match(tarde.texto, /amanhã a partir das 10h/);
  assert.match(L.prontoAte(em('2026-12-05T16:10:00')).texto, /segunda a partir das 10h/); // sábado depois das 16h
  assert.match(L.prontoAte(em('2026-12-06T10:00:00')).texto, /amanhã na abertura \(9h\).*10h/); // domingo
  assert.match(L.prontoAte(em('2026-12-02T07:00:00')).texto, /hoje na abertura/);
});

test('assistente de lente: base, tratamentos e prazo coerentes', () => {
  assert.equal(L.recomendarLente({ perfil: 'x' }), null);

  const jovem = L.recomendarLente({ perfil: 'adulto', usos: ['telas', 'dirigir'] });
  assert.equal(jovem.base.id, 'visao-simples');
  assert.deepEqual(jovem.tratamentos.map((t) => t.id), ['antirreflexo', 'filtro-azul']);
  assert.match(jovem.tratamentos[0].texto, /faróis/);
  assert.equal(jovem.prazo.rapido, true);

  const maduro = L.recomendarLente({ perfil: '40mais', usos: ['perto', 'sol'] });
  assert.equal(maduro.base.id, 'multifocal');
  assert.ok(maduro.tratamentos.some((t) => t.id === 'fotossensivel'));
  assert.equal(maduro.prazo.rapido, false);

  const crianca = L.recomendarLente({ perfil: 'crianca', usos: ['telas', 'inventado'] });
  assert.equal(crianca.extra.id, 'controle-miopia');
  assert.deepEqual(crianca.usos, ['telas']);

  assert.match(L.recomendarLente({ perfil: 'adulto', usos: ['sol'] }).prazo.texto, /fotossensível/);
});

test('leitor de receita aceita vírgula, sinal e "plano"', () => {
  assert.equal(L.lerNumero('-1,25'), -1.25);
  assert.equal(L.lerNumero('+2'), 2);
  assert.equal(L.lerNumero(' plano '), 0);
  assert.equal(L.lerNumero(''), 0);
  assert.ok(Number.isNaN(L.lerNumero('abc')));
});

test('leitor de receita identifica cada condição e lente mais fina', () => {
  const r = L.lerReceita({ od: { esf: '-2,00', cil: '-0,75' }, oe: { esf: '-1,50', cil: '0' }, adicao: '' });
  assert.equal(r.valido, true);
  assert.deepEqual(r.itens.map((i) => i.id), ['miopia', 'astigmatismo']);
  assert.equal(r.itens[0].grau, 'leve');
  assert.match(r.itens[1].texto, /olho direito\)/);
  assert.equal(r.lenteFina, false);

  const alto = L.lerReceita({ od: { esf: '-3,50', cil: '-1,00' }, oe: { esf: '+1', cil: '' }, adicao: '+2,00' });
  assert.deepEqual(alto.itens.map((i) => i.id), ['miopia', 'hipermetropia', 'astigmatismo', 'presbiopia']);
  assert.equal(alto.lenteFina, true); // -3,50 + -1,00 = -4,50
  assert.equal(alto.multifocal, true);

  assert.equal(L.lerReceita({ od: { esf: '' }, oe: {} }).vazio, true);
  const erro = L.lerReceita({ od: { esf: '-25' }, oe: { cil: 'x' }, adicao: '-1' });
  assert.equal(erro.valido, false);
  assert.equal(erro.erros.length, 3);
});

test('armações sugeridas existem para todos os rostos', () => {
  for (const r of Object.values(L.ROSTOS)) {
    assert.ok(r.armacoes.length >= 3);
    for (const a of r.armacoes) assert.ok(L.ARMACOES[a], a);
  }
});

test('links de WhatsApp usam E.164 só com dígitos e mensagem codificada', () => {
  const link = L.linkWhatsApp('Olá & tchau');
  assert.match(link, /^https:\/\/wa\.me\/5551998667380\?text=/);
  assert.ok(link.includes('Ol%C3%A1%20%26%20tchau'));

  const rec = L.recomendarLente({ perfil: '40mais', usos: ['telas'] });
  assert.match(L.mensagemLente(rec), /multifocal com antirreflexo, filtro de luz azul/);
  const rx = L.lerReceita({ od: { esf: '-1,25' }, oe: { esf: '-1' }, adicao: '' });
  assert.match(L.mensagemReceita(rx), /olho direito: esf -1,25 \/ cil 0,00/);
  assert.match(L.mensagemArmacao('redondo', 'gatinho'), /rosto é redondo .*gatinho/);
});

test('index.html referencia apenas arquivos existentes e números E.164', () => {
  const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
  const refs = [...html.matchAll(/(?:src|href)="([^"#:]+?)"/g)].map((m) => m[1]).filter((r) => !r.startsWith('//'));
  for (const m of html.matchAll(/srcset="([^"]+)"/g)) refs.push(...m[1].split(',').map((s) => s.trim().split(' ')[0]));
  assert.ok(refs.length > 20);
  // Toda imagem declara dimensões para evitar salto de layout.
  for (const tag of html.match(/<img [^>]+>/g)) assert.match(tag, /width="\d+" height="\d+"/, tag);
  for (const r of refs) assert.ok(fs.existsSync(path.join(raiz, r)), `arquivo ausente: ${r}`);
  for (const m of html.matchAll(/wa\.me\/([^?"]+)/g)) assert.match(m[1], /^55\d{10,11}$/);
});

test('dados da loja (JSON-LD, og:image e WhatsApp) batem com a página', () => {
  const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
  const js = fs.readFileSync(path.join(raiz, 'scripts', 'main.js'), 'utf8');
  const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
  assert.equal(ld['@type'], 'Optician');
  assert.equal(ld.telephone.replace(/\D/g, ''), L.WHATSAPP);
  assert.equal(ld.address.postalCode, '94480-500');
  assert.equal(ld.aggregateRating, undefined); // nota do Google não vai nos dados estruturados da própria loja
  const og = html.match(/property="og:image" content="[^"]+\/(assets\/images\/[^"]+)"/)[1];
  assert.ok(fs.existsSync(path.join(raiz, og)), og);
  for (const m of html.matchAll(/data-whats="([^"]+)"/g)) assert.ok(js.includes(`data-whats="${m[1]}"`), `data-whats sem mensagem: ${m[1]}`);
});

test('todo atalho data-abrir tem uma folha correspondente e vice-versa', () => {
  const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
  const abrir = new Set([...html.matchAll(/data-abrir="([^"]+)"/g)].map((m) => m[1]));
  const folhas = new Set([...html.matchAll(/data-folha="([^"]+)"/g)].map((m) => m[1]));
  // A folha "armacao" abre pelos cartões do catálogo (data-ca-armacao), não por um botão data-abrir.
  const peloCatalogo = ['armacao'];
  assert.match(html, /data-ca-grade/);
  assert.deepEqual([...abrir, ...peloCatalogo].sort(), [...folhas].sort());
  const estilos = [...html.matchAll(/data-estilo="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(estilos.length >= 5);
  for (const e of estilos) assert.ok(L.ARMACOES[e], `estilo sem desenho: ${e}`);
});

test('catálogo de armações: filtros, rosto e mensagem', () => {
  const O = L;
  const ids = new Set();
  for (const a of O.CATALOGO_ARMACOES) {
    assert.ok(!ids.has(a.id), a.id); ids.add(a.id);
    assert.ok(O.ARMACOES[a.formato], a.id);
    assert.ok(a.publico.length && a.publico.every((p) => O.PUBLICOS[p]), a.id);
    assert.ok(['grau', 'sol'].includes(a.tipo), a.id);
  }
  assert.equal(O.filtrarArmacoes().length, O.CATALOGO_ARMACOES.length);
  assert.ok(O.filtrarArmacoes({ filtro: 'sol' }).every((a) => a.tipo === 'sol'));
  assert.ok(O.filtrarArmacoes({ filtro: 'infantil' }).every((a) => a.publico.includes('infantil')));
  // Todo rosto e todo filtro de público tem modelos para mostrar.
  for (const r of Object.keys(O.ROSTOS)) assert.ok(O.filtrarArmacoes({ rosto: r }).length >= 3, r);
  for (const f of Object.keys(O.FILTROS_ARMACAO)) assert.ok(O.filtrarArmacoes({ filtro: f }).length >= 2, f);
  // Rosto quadrado pede curvas: nada retangular ou quadrado.
  assert.ok(O.filtrarArmacoes({ rosto: 'quadrado' }).every((a) => !['retangular', 'quadrada'].includes(a.formato)));
  assert.deepEqual(O.rostosDoFormato('gatinho'), ['oval', 'redondo']);
  assert.equal(O.rotuloPublico(O.armacaoPorId('redonda-cristal')), 'Unissex');
  assert.equal(O.rotuloPublico(O.armacaoPorId('infantil-azul')), 'Infantil');
  assert.match(O.mensagemModeloArmacao('gatinho-vinho'), /"Gatinho vinho" \(gatinho, acetato vinho translúcido\)/);
  assert.doesNotMatch(O.mensagemModeloArmacao('gatinho-vinho'), /R\$/);
  assert.match(O.mensagemModeloArmacao('nada'), /armações na loja/);
});

test('toda armação do catálogo tem foto e a página tem as seções novas', () => {
  const raiz = path.join(__dirname, '..');
  for (const a of L.CATALOGO_ARMACOES) {
    for (const ext of ['avif', 'webp']) assert.ok(fs.existsSync(path.join(raiz, 'assets', 'images', 'armacoes', `${a.id}-480w.${ext}`)), `${a.id}.${ext}`);
  }
  const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
  assert.match(html, /data-folha="armacao"/);
  assert.match(html, /id="armacoes"/);
  assert.match(html, /href="joias\/#presente"/);
  assert.match(html, /href="joias\/#catalogo"/);
  // Fotos de joias usadas na chamada animada existem.
  for (const m of html.matchAll(/assets\/images\/joias\/([a-z-]+-480w\.(?:avif|webp))/g)) assert.ok(fs.existsSync(path.join(raiz, 'assets', 'images', 'joias', m[1])), m[1]);
});
