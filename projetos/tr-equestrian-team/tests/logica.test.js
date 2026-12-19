const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../scripts/logica.js');
const D = require('../scripts/dados.js');
const ler = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('no passeio o cavalo está sempre na tela e a paisagem nunca acaba', () => {
  for (const tela of [0.8, 1, 2.6, 3.6]) for (let p = -0.5; p <= 2.5; p += 0.05) {
    const { x, camera } = L.passeio(p, tela); assert.ok(camera >= 0 && camera + tela <= 4.1876); assert.ok(x - camera > 0.3 && x - camera < tela - 0.3, `${tela} ${p}`);
  }
  assert.equal(L.passeio(1, 1).x, 2144 / 1024); assert.equal(D.casa.length, 3);
});
test('de tarde o cavalo salta ao ar livre; de manhã e à noite ele não salta', () => {
  const x = (p) => L.passeio(p, 1).x; assert.equal(L.treino(x(0)), null); assert.equal(L.treino(x(2)), null);
  const alto = L.treino(x(1)); assert.equal(alto.pose, 5); assert.ok(alto.y > 0.05);
  for (const s of [1, -1]) for (let p = 0; p <= 2; p += 0.02) { const t = L.treino(x(p), s); if (t) assert.ok(t.y >= 0 && t.y <= alto.y && t.pose >= 0 && t.pose <= 7); }
  for (const f of ['index.html', 'scripts/dados.js', 'scripts/main.js']) assert.doesNotMatch(ler(f), /coberto|telhado|picadeiro/i, f);
});
test('mais de 10 anos aparece na abertura e no placar', () => {
  assert.match(ler('index.html').split('id="inicio"')[1].split('</section>')[0], /Mais de 10 anos de equipe/); assert.equal(D.conquistas[0].numero, '+10');
});
test('a aula leva só o que foi respondido', () => {
  const t = L.textoAula({ quem: 'Eu', nivel: null, quando: null });
  assert.match(t, /Quem vai montar: Eu/); assert.doesNotMatch(t, /null|undefined|Categoria/);
});
test('mensagens levam o que a pessoa escolheu e abrem no WhatsApp da equipe', () => {
  const t = L.textoPonei({ idade: 6, dia: 'Sábado', hora: D.ponei['Sábado'][0] });
  assert.match(t, /6 anos/); assert.match(t, /8h às 11h/);
  const url = L.link(D.whatsapp, t); assert.ok(url.startsWith('https://wa.me/5551991663566?text=')); assert.equal(decodeURIComponent(url.split('text=')[1]), t);
  assert.match(L.textoAula({ quem: 'Eu', nivel: 'Iniciante', quando: 'No fim de semana' }), /Categoria: Iniciante/);
});
test('toda mensagem de interesse diz a categoria, para a equipe separar as turmas', () => {
  for (const nivel of ['Clube do Pônei', 'Iniciante', ...D.aula.altura.map((a) => `Competição ${a}`)]) assert.ok(L.textoAula({ quem: 'Eu', nivel, quando: 'Sábado' }).includes(`Categoria: ${nivel}\n`), nivel);
  assert.deepEqual(D.aula.nivel, ['Clube do Pônei', 'Iniciante', 'Competição']); assert.deepEqual(D.aula.altura, ['0,60 m', '0,80 m', '0,90 m', '1,00 m', '1,10 m', '1,20 m', '1,30 m']);
  assert.match(L.textoPonei({ idade: 6, dia: 'Sábado', hora: '8h às 11h' }), /Categoria: Clube do Pônei/); assert.match(L.textoCasa(), /Categoria: Estabulagem/);
  assert.match(L.textoCompetir('Competição 0,60 m'), /Categoria: Competição 0,60 m\n/); for (const n of [null, 'Iniciante']) assert.match(L.textoCompetir(n), /Categoria: Competição\n/);
});
test('todo link de WhatsApp vai para o número da equipe e preço não entra no site', () => {
  for (const f of ['index.html', 'scripts/dados.js', 'scripts/logica.js', 'scripts/main.js']) { assert.doesNotMatch(ler(f), /R\$|99542/, f); }
  const zaps = [...ler('index.html').matchAll(/wa\.me\/(\d*)/g)]; assert.equal(zaps.length, 8); for (const [, n] of zaps) assert.equal(n, D.whatsapp);
});
test('site oficial: aparece no Google e não traz nenhum aviso de prévia', () => {
  assert.doesNotMatch(ler('index.html'), /noindex|conceito|prévia|site oficial|intelig[êe]ncia artificial|ilustrativ/i);
});
test('quem lê sem JavaScript encontra os fatos, iguais aos de dados.js', () => {
  const corpo = ler('index.html').split('<main>')[1];
  for (const c of D.casa) { assert.ok(corpo.includes(c.titulo), c.titulo); assert.ok(corpo.includes(c.texto), c.texto); }
  for (const c of D.conquistas) assert.ok(corpo.includes(`<p>${c.numero} `), c.rotulo);
  for (const h of Object.values(D.ponei).flat()) assert.ok(corpo.includes(h), h);
});
test('dados estruturados válidos e iguais aos contatos da página', () => {
  const h = ler('index.html'), equipe = JSON.parse(h.match(/ld\+json">(.*?)<\/script>/)[1])['@graph'][1];
  assert.equal(equipe.telephone.replace(/\D/g, ''), D.whatsapp); assert.equal(equipe.sameAs[0], D.instagram); assert.ok(h.includes(`mailto:${equipe.email}`));
  assert.ok(h.includes(equipe.address.postalCode)); assert.deepEqual(equipe.openingHoursSpecification.map((h) => [[].concat(h.dayOfWeek).length, h.opens, h.closes]), [[5, '08:00', '12:00'], [5, '14:00', '18:00'], [1, '08:00', '12:00']]);
  assert.ok(!JSON.stringify(equipe.openingHoursSpecification).includes('Monday')); for (const t of ['Terça a sábado: 8h às 12h e 14h às 18h', 'Domingo: 8h às 12h', 'Segunda: fechado']) assert.ok(h.includes(t), t);
  for (const u of [equipe.logo, equipe.image]) assert.ok(fs.existsSync(path.join(__dirname, '..', u.replace('https://trequestrianteam.com.br/', ''))), u);
});
test('Clube do Pônei: terça a sexta ou sábado, sem domingo', () => {
  assert.deepEqual(Object.keys(D.ponei), ['Terça a sexta', 'Sábado']); assert.deepEqual(D.aula.quandoPonei, Object.keys(D.ponei));
  for (const f of ['scripts/dados.js', 'scripts/main.js']) assert.doesNotMatch(ler(f).replace(/\/\/.*$/gm, ''), /domingo/i, f);
  assert.doesNotMatch(ler('index.html').split('id="ponei"')[1].split('</section>')[0], /domingo/i);
});
test('serviços para cavalos: lista completa e mensagens com a categoria certa', () => {
  const corpo = ler('index.html').split('<main>')[1];
  for (const s of ['Cocheira', 'Alimentação 3x ao dia', 'Feno ou alfafa, a combinar', 'Cama', 'Selaria', 'Profissional qualificado no trato e manejo dos animais']) assert.ok(corpo.includes(`<li>${s}</li>`), s);
  for (const s of ['Cavalo aposentado', 'Iniciação de cavalos novos']) { assert.ok(corpo.includes(`<h3>${s}</h3>`), s); assert.match(L.textoServico(s, 'x'), new RegExp(`\\nCategoria: ${s}\\n`)); assert.ok(ler('scripts/main.js').includes(`textoServico('${s}'`), s); }
});
test('só os endereços antigos levam ao domínio da equipe', () => {
  const js = ler('index.html').match(/<script>(if \(\/\(\^.*?)<\/script>/)[1];
  const vai = (hostname) => { let para = null; new Function('location', js)({ hostname, search: '?a=1', hash: '#ponei', replace: (u) => { para = u; } }); return para; };
  for (const h of ['marcosdevweb.com.br', 'www.marcosdevweb.com.br', 'marcbmrs.github.io']) assert.equal(vai(h), 'https://trequestrianteam.com.br/?a=1#ponei', h);
  for (const h of ['trequestrianteam.com.br', 'www.trequestrianteam.com.br', 'localhost']) assert.equal(vai(h), null, h);
});
test('toda imagem usada existe', () => {
  const usadas = [...(ler('index.html') + ler('styles/main.css')).matchAll(/images\/([\w-]+\.(?:webp|jpg))/g)].map((m) => m[1]).concat('roseta-mini.webp');
  for (const n of usadas) assert.ok(fs.existsSync(path.join(__dirname, '../assets/images', n)), 'imagem ' + n);
});
test('todo link do menu leva a uma seção', () => {
  const h = ler('index.html'); for (const [, id] of h.matchAll(/href="#([\w-]+)"/g)) assert.ok(h.includes(`id="${id}"`), id);
});
test('o cavalinho entra e sai por fora, salta no meio e acompanha a rolagem para cima', () => {
  for (const pista of [390, 780, 1800]) {
    const a = L.cavalinho(0, pista), m = L.cavalinho(0.5, pista), z = L.cavalinho(1, pista);
    assert.ok(a.x <= -200 && z.x >= pista + 200); assert.equal(m.x, pista / 2); assert.equal(m.pose, 5); assert.ok(m.y > 80);
  }
  for (let p = 0; p <= 1; p += 0.01) for (const s of [1, -1]) { const c = L.cavalinho(p, 1800, s); assert.ok(Number.isInteger(c.pose) && c.pose >= 0 && c.pose <= 7 && c.y >= 0); }
  const antes = 0.5 - 200 / 2200, depois = 0.5 + 200 / 2200;
  assert.equal(L.cavalinho(antes, 1800, 1).pose, 4); assert.equal(L.cavalinho(depois, 1800, 1).pose, 7); assert.equal(L.cavalinho(depois, 1800, -1).pose, 4);
});
test('o nome da placa entra limpo na mensagem, e sem nome ela continua certa', () => {
  assert.equal(L.textoEquipe('  Ana   Luíza '), 'Oi! Aqui é Ana Luíza. Conheci a equipe pelo site e quero fazer parte. Como começo?');
  for (const n of ['', '   ', '<>', undefined]) assert.equal(L.textoEquipe(n), 'Oi! Conheci a equipe pelo site e quero fazer parte. Como começo?');
  assert.equal(L.limpaNome("D'Ávila <b>1"), "D'Ávila b"); assert.ok(L.limpaNome('a'.repeat(40)).length <= 18);
});
test('cada botão de WhatsApp da página tem a sua mensagem ligada no código', () => {
  const js = ler('scripts/main.js'); for (const [, n] of ler('index.html').matchAll(/data-zap="([\w-]+)"/g)) assert.ok(js.includes(`zap('${n}'`), n);
  assert.match(L.textoCompetir(), /competir/);
});
