const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const D = require('../scripts/dados.js');
const L = require('../scripts/logica.js');

const raiz = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(raiz, 'styles', 'main.css'), 'utf8');

test('recados: ids únicos, textos do briefing e os três temas pedidos', () => {
  const ids = D.RECADOS.map((r) => r.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(L.recadoPorId(D.RECADO_PRINCIPAL).texto, 'É meu primeiro dia. Ainda não conheço ninguém por aqui. Alguém pode almoçar comigo?');
  for (const id of ['parceiro-de-estudos', 'cachecol-encontrado', 'bolo-na-cozinha']) assert.ok(L.recadoPorId(id), id);
  for (const r of D.RECADOS) {
    assert.ok(D.ROTULO_TIPO[r.tipo], `tipo de ${r.id}`);
    assert.ok(['creme', 'mostarda', 'verde'].includes(r.papel));
    assert.ok(r.texto.length > 30 && r.assinatura);
  }
  assert.ok(D.RECADOS.filter((r) => r.tipo === 'pedido').length >= 3);
});

test('cozinha: cinco humores levam às cinco receitas, todas completas', () => {
  assert.equal(D.HUMORES.length, 5);
  assert.deepEqual(D.RECEITAS.map((r) => r.nome), ['Chá de mel e canela', 'Biscoitos do texugo', 'Torta de abóbora', 'Chocolate quente', 'Pão da amizade']);
  assert.equal(new Set(D.HUMORES.map((h) => h.receita)).size, 5);
  for (const h of D.HUMORES) assert.ok(L.receitaDoHumor(h.id), h.id);
  for (const r of D.RECEITAS) {
    assert.ok(r.ingredientes.length >= 5 && r.preparo.length >= 4 && r.tempo && r.rende && r.frase, r.id);
    assert.ok(html.includes(`data-servido="${r.id}"`), `desenho de ${r.id} na mesa`);
  }
});

test('textos fixos do briefing', () => {
  assert.equal(D.TEXTOS.bilheteChegada, 'Guardei teu lugar.');
  assert.equal(D.TEXTOS.sentar, 'Sentar à mesa');
  assert.equal(D.TEXTOS.guardar, 'Guardar um lugar');
  assert.equal(D.TEXTOS.voltarMural, 'Voltar ao mural');
  assert.equal(D.TEXTOS.viradaDois, 'Na Lufa-Lufa, sempre cabe mais um.');
  for (const t of ['Lufa-Lufa', 'Toque no texugo para entrar', 'Entrar sem animação', 'Explorar', 'Quem criou este lugar?', 'Marca que Ganha Vida', 'sem vínculo oficial com a HBO ou a Warner Bros.']) {
    assert.ok(html.includes(t), t);
  }
});

test('cena: pontos dentro do quadro e o servido não cobre o bilhete nem o segundo lugar', () => {
  const s = D.CENAS.sala;
  for (const p of Object.values(s.pontos)) assert.ok(p.x > 0 && p.x < 1 && p.y > 0 && p.y < 1);
  const bilhete = s.pontos.mesa;
  const meia = s.servido.largura / 2;
  assert.ok(s.servido.x - meia > bilhete.x + 0.012, 'servido à direita do bilhete');
  assert.ok(s.segundoLugar.x >= 0 && s.segundoLugar.x + s.segundoLugar.largura <= bilhete.x + 0.04, 'segundo lugar à esquerda do bilhete');
  for (const p of Object.values(D.CENAS.cozinha.pontos)) assert.ok(p.x > 0 && p.x < 1 && p.y > 0 && p.y < 1);
  const d = (a, b) => Math.hypot((a.x - b.x) * 9, (a.y - b.y) * 16);
  assert.ok(d(s.pontos.caneca, s.pontos.mesa) > 1.1, 'caneca e bilhete são alvos separados');
  for (const c of Object.values(s.camera)) assert.ok(c.escala > 1 && c.escala <= 2.6 && c.x > 0 && c.x < 1);
});

test('página: prévia noindex, sem recursos externos e com metadados de compartilhamento', () => {
  assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
  assert.match(html, /Content-Security-Policy/);
  assert.ok(!/<(script|link|img|source|video)[^>]+(src|href|srcset)="https?:/i.test(html), 'nenhum recurso de outro domínio');
  assert.ok(!/style="/.test(html), 'sem estilo em linha (CSP)');
  assert.ok(!/url\(['"]?https?:/i.test(css));
  assert.match(html, /og:image" content="https:\/\/marcosdevweb\.com\.br\/projetos\/lufa-lufa\/assets\/images\/og-lufa-lufa\.jpg"/);
  assert.match(html, /twitter:card" content="summary_large_image"/);
  assert.ok(!/autoplay/i.test(html), 'nenhum vídeo automático');
  assert.equal((html.match(/<video[^>]*muted[^>]*playsinline/g) || []).length, 4);
  assert.ok(!/<video[^>]*\ssrc=/.test(html), 'nenhum vídeo com fonte no HTML: cada cena pede o seu');
});

test('página: todo arquivo local citado existe e nenhum caminho privado aparece', () => {
  const citados = new Set();
  for (const m of html.matchAll(/(?:src|href)="((?:assets|styles|scripts)\/[^"#]+)"/g)) citados.add(m[1]);
  for (const m of html.matchAll(/srcset="([^"]+)"/g)) m[1].split(',').forEach((p) => citados.add(p.trim().split(/\s+/)[0]));
  for (const m of css.matchAll(/url\('\.\.\/([^')]+)'\)/g)) citados.add(m[1]);
  for (const q of [720, 1080]) for (const n of ['entrada-barril', 'sala-comunal']) citados.add(`assets/media/${n}-${q}.mp4`);
  for (const n of ['sala-comunal-noite', 'cozinha', 'mesa-guardar-lugar']) citados.add(`assets/media/${n}-720.mp4`);
  citados.add('assets/images/og-lufa-lufa.jpg');
  for (const c of citados) assert.ok(fs.existsSync(path.join(raiz, c)), c);
  for (const arq of ['index.html', 'styles/main.css', 'scripts/main.js', 'scripts/dados.js', 'scripts/logica.js', 'scripts/som.js', 'scripts/inicio.js']) {
    const txt = fs.readFileSync(path.join(raiz, arq), 'utf8');
    assert.ok(!/C:\\|\.codex|MarcosDev-Originais/i.test(txt), `${arq} sem caminho privado`);
  }
});

test('página: cada folha é um dialog rotulado e os alvos da doca existem', () => {
  for (const nome of ['mesa', 'mural', 'livro', 'diario', 'explorar', 'sobre']) {
    assert.match(html, new RegExp(`<dialog class="folha[^"]*" id="folha-${nome}" aria-labelledby="t-${nome}">`));
  }
  for (const nome of ['mesa', 'mural', 'cozinha', 'explorar', 'sobre', 'diario']) assert.ok(html.includes(`data-abrir="${nome}"`), nome);
  assert.match(html, /<section class="cena cena--cozinha" id="cozinha"[^>]* hidden>/, 'a cozinha é uma cena, não um painel');
  assert.ok(html.includes('data-abrir="pedidos"'));
});

test('segunda rodada: descobertas completas, segredos na página e mídias aprovadas no lugar', () => {
  const ids = D.DESCOBERTAS.map((d) => d.id);
  assert.equal(new Set(ids).size, 8);
  for (const d of D.DESCOBERTAS) {
    for (const c of ['onde', 'icone', 'objeto', 'nome', 'pista', 'mensagem']) assert.ok(d[c], `${d.id}.${c}`);
    assert.ok(html.includes(`id="${d.icone}"`), `ícone ${d.icone}`);
    assert.ok(html.includes(`data-segredo="${d.id}"`), `alvo de ${d.id}`);
    assert.ok(D.CENAS[d.onde].pontos[d.id], `ponto de ${d.id}`);
  }
  assert.ok(!/estufa|quiz/i.test(JSON.stringify(D.DESCOBERTAS)), 'estufa e quiz ficaram de fora');
  for (const p of ['auto', 'dia', 'noite']) assert.match(html, new RegExp(`<input type="radio" name="luz" value="${p}"`));
  assert.ok(html.includes('Automático segue o horário do teu aparelho'));
  assert.ok(html.includes('Iluminação da sala'));
  assert.match(html, /<button[^>]+id="janela"/, 'a janela é um botão');
  const mb = (n) => fs.statSync(path.join(raiz, 'assets', 'media', n)).size / 1048576;
  assert.ok(mb('mesa-guardar-lugar-720.mp4') < 1.6 && mb('cozinha-720.mp4') < 1.7 && mb('sala-comunal-noite-720.mp4') < 0.6);
  assert.ok(!fs.readdirSync(path.join(raiz, 'assets', 'media')).some((f) => /\.gif$|original|bruto|combinado/i.test(f)), 'só as versões de exibição');
});

