// Rodar na pasta do projeto: node --test tests/logica.test.js tests/dados-estruturados.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../scripts/logica.js');

const em = (s) => new Date(s + '-03:00');
const raiz = path.join(__dirname, '..');

test('status segue seg–sáb 9h–20h no fuso de Porto Alegre', () => {
  assert.equal(L.statusClinica(em('2026-12-08T08:59:00')).texto, 'Fechado · abre hoje às 9h'); // terça
  assert.equal(L.statusClinica(em('2026-12-08T09:00:00')).aberto, true);
  assert.equal(L.statusClinica(em('2026-12-08T19:59:00')).texto, 'Aberto agora · até 20h');
  assert.equal(L.statusClinica(em('2026-12-08T20:00:00')).texto, 'Fechado · abre amanhã às 9h');
  assert.equal(L.statusClinica(em('2026-12-12T20:30:00')).texto, 'Fechado · abre segunda às 9h'); // sábado à noite
  assert.equal(L.statusClinica(em('2026-12-13T12:00:00')).texto, 'Fechado · abre amanhã às 9h'); // domingo
  // Visitante em outro fuso continua vendo o horário de Porto Alegre.
  assert.equal(L.statusClinica(new Date('2026-12-08T12:30:00Z')).aberto, true);
});

test('semana começa na segunda e marca o dia de hoje', () => {
  const s = L.semana(em('2026-12-13T10:00:00')); // domingo
  assert.equal(s.length, 7);
  assert.equal(s[0].dia, 'Seg');
  assert.equal(s[0].horas, '9h às 20h');
  assert.deepEqual(s.filter((d) => d.hoje).map((d) => d.dia), ['Dom']);
  assert.equal(s[6].horas, 'Fechado');
});

test('toda região do assistente aponta para procedimentos que existem', () => {
  const ids = new Set(L.PROCEDIMENTOS.map((p) => p.id));
  L.REGIOES.forEach((r) => {
    if (r.procedimento) assert.ok(ids.has(r.procedimento), r.id);
    r.combina.forEach((c) => assert.ok(ids.has(c), r.id + ' → ' + c));
    assert.ok(!r.combina.includes(r.procedimento), 'não sugere o mesmo procedimento como complemento');
  });
});

test('resultado organiza a avaliação e leva as escolhas para a mensagem', () => {
  const r = L.resultadoAvaliacao('labios', 'natural', 'primeira');
  assert.equal(r.titulo, 'Preenchimento labial');
  assert.deepEqual(r.combina.map((p) => p.id), ['mento']);
  assert.match(r.mensagem, /Sobre: lábios/);
  assert.match(r.mensagem, /quero algo bem natural/);
  assert.match(r.mensagem, /É a minha primeira vez/);
  assert.match(r.dicas[0], /sem compromisso/);

  const n = L.resultadoAvaliacao('nao-sei', 'opiniao', 'ja-fiz');
  assert.equal(n.principal, null);
  assert.equal(n.titulo, 'Uma avaliação completa do rosto');
  assert.match(n.mensagem, /ainda não sei qual procedimento/);
  assert.match(n.dicas[1], /não precisa chegar sabendo/);

  assert.equal(L.resultadoAvaliacao('labios', 'x', 'primeira'), null);
});

test('resultado nunca promete resultado nem fala em preço', () => {
  L.REGIOES.forEach((r) => L.OBJETIVOS.forEach((o) => L.EXPERIENCIAS.forEach((e) => {
    const t = JSON.stringify(L.resultadoAvaliacao(r.id, o.id, e.id));
    assert.doesNotMatch(t, /garant|R\$|promo|antes e depois/i);
  })));
});

test('links de WhatsApp usam E.164 só com dígitos e levam a mensagem', () => {
  assert.match(L.CLINICA.whatsapp, /^55\d{10,11}$/);
  const link = L.linkWhatsApp(L.mensagemProcedimento('fios'));
  assert.ok(link.startsWith('https://wa.me/5551993275560?text='));
  assert.match(decodeURIComponent(link.split('text=')[1]), /fios de sustentação/);
  assert.match(decodeURIComponent(L.linkWhatsApp().split('text=')[1]), /agendar uma avaliação/);
  assert.match(L.mensagemCurso('only-lips'), /Only Lips/);
  assert.match(L.mensagemProcedimento('inexistente'), /agendar uma avaliação/);
});

test('arquivos referenciados no index.html existem', () => {
  const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
  const refs = [...html.matchAll(/(?:src|href)="((?:assets|styles|scripts)\/[^"#?]+)"/g)].map((m) => m[1]);
  assert.ok(refs.length > 3);
  refs.forEach((r) => assert.ok(fs.existsSync(path.join(raiz, r)), 'falta ' + r));
});

test('a página não traz antes e depois nem promessa de resultado', () => {
  const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
  assert.doesNotMatch(html, /antes e depois|garantid|resultado garantido/i);
  assert.match(html, /CRO\/RS 21044/);
});
