// Rodar na pasta do projeto: node --test tests/logica.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../scripts/logica.js');
const D = require('../scripts/dados.js');
const A = require('../scripts/faca-arte.js');

test('filtros separam as facas sem perder nenhuma', () => {
  assert.equal(L.filtrar(D.facas, 'todas').length, D.facas.length);
  const somaCategorias = ['campo', 'grosa', 'adaga', 'pequena'].reduce((s, c) => s + L.filtrar(D.facas, c).length, 0);
  assert.equal(somaCategorias, D.facas.length);
  assert.ok(L.filtrar(D.facas, 'disponiveis').every((f) => !f.vendida));
  assert.ok(L.filtrar(D.facas, 'grosa').every((f) => f.aco === 'grosa'));
});

test('cada faca do catálogo tem foto otimizada e post de origem', () => {
  for (const f of D.facas) {
    for (const ext of ['avif', 'webp']) {
      for (const w of [480, 680]) {
        const arq = path.join(__dirname, '..', 'assets', 'images', `${f.img}-${w}w.${ext}`);
        assert.ok(fs.existsSync(arq), 'falta ' + arq);
      }
    }
    assert.match(f.post, /^https:\/\/www\.instagram\.com\/lidafarroupilha\/p\//);
    assert.ok(f.preco > 0 && f.polegadas >= 4);
  }
  for (const p of D.daForja) assert.ok(fs.existsSync(path.join(__dirname, '..', 'assets', 'images', `${p.img}-720w.webp`)), p.img);
});

test('WhatsApp: número E.164 leva o texto; sem número cai no perfil e pede para copiar', () => {
  const msg = 'Bah, quero uma faca & bainha';
  const comNumero = L.linkWhatsApp({ whatsappNumero: '5551999998888', whatsappPerfil: 'x' }, msg);
  assert.equal(comNumero.href, 'https://wa.me/5551999998888?text=' + encodeURIComponent(msg));
  assert.equal(comNumero.copiar, false);
  for (const ruim of ['', '+55 51 99999-8888', '51999998888']) {
    const r = L.linkWhatsApp({ whatsappNumero: ruim, whatsappPerfil: D.contato.whatsappPerfil }, msg);
    assert.equal(r.href, D.contato.whatsappPerfil);
    assert.equal(r.copiar, true);
  }
});

test('mensagem do montador traz as escolhas, limita tamanho e ignora observação vazia', () => {
  const m = L.mensagemMontador({ lamina: 'chimango', polegadas: 30, aco: 'grosa', cabo: 'missioneira', bainha: true, obs: '   ' }, D.montador);
  assert.match(m, /Língua de chimango/);
  assert.match(m, /Tamanho: 12"/);
  assert.match(m, /Lâmina de grosa/);
  assert.match(m, /Cruz Missioneira/);
  assert.match(m, /Bainha de couro: sim/);
  assert.doesNotMatch(m, /Observação/);
  const comObs = L.mensagemMontador({ lamina: 'x', polegadas: 7.3, aco: 'x', cabo: 'x', bainha: false, obs: 'para  presente\n' }, D.montador);
  assert.match(comObs, /Tradicional campeira/); // opção desconhecida volta para a primeira
  assert.match(comObs, /7,5"/);
  assert.match(comObs, /Observação: para presente/);
});

test('mensagem de peça vendida pergunta por uma parecida, sem prometer cópia exata', () => {
  const vendida = D.facas.find((f) => f.vendida);
  const m = L.mensagemFaca(vendida, D.materiais);
  assert.match(m, /já foi vendida/);
  assert.match(m, /parecida\?/);
  assert.match(m, /Aço carbono/);
  assert.doesNotMatch(m, /igual/i);
  const livre = D.facas.find((f) => !f.vendida);
  assert.match(L.mensagemFaca(livre, D.materiais), /ainda está disponível\?/);
});


test('desenho da faca: todo modelo, aço e cabo gera SVG válido, e o tamanho muda a lâmina', () => {
  for (const lamina of A.PERFIS) for (const aco of A.ACOS) for (const cabo of A.CABOS) {
    const svg = A.desenhar({ lamina, aco, cabo, polegadas: 8, bainha: true }, 't');
    assert.match(svg, /^<svg[\s\S]*<\/svg>$/);
    assert.doesNotMatch(svg, /NaN|undefined/);
  }
  assert.ok(A.comprimento(12) > A.comprimento(4));
  assert.ok(A.comprimento(12) < 640, 'lâmina de 12" cabe no desenho');
  assert.doesNotMatch(A.desenhar({ lamina: 'adaga', aco: 'inox', cabo: 'osso', polegadas: 6, bainha: false }, 't'), /f-bainha/);
});

test('toda faca tem descrição, material conhecido e benefícios', () => {
  for (const f of D.facas) {
    assert.ok(f.descricao && f.descricao.length > 30, f.id);
    assert.ok(D.materiais.aco[f.aco], 'aço desconhecido em ' + f.id);
    assert.ok(f.cabo === null || D.materiais.cabo[f.cabo], 'cabo desconhecido em ' + f.id);
    const b = L.beneficios(f, D.materiais);
    assert.ok(b.length >= 2, f.id);
    assert.equal(new Set(b).size, b.length);
  }
  const perolado = D.facas.find((f) => f.id === 'faca-cabo-perolado');
  assert.deepEqual(L.beneficios(perolado, D.materiais, 2), D.materiais.aco.inox.beneficios);
  const abridor = D.facas.find((f) => f.id === 'faca-osso-torcido-abridor');
  assert.ok(L.beneficios(abridor, D.materiais).some((b) => /Abridor/.test(b)));
});

test('uso indicado acompanha o tamanho', () => {
  assert.match(L.uso({ categoria: 'pequena', polegadas: 4 }), /Carnear/);
  assert.match(L.uso({ categoria: 'pequena', polegadas: 6 }), /cintura/);
  assert.match(L.uso({ categoria: 'campo', polegadas: 9 }), /Churrasco/);
  assert.match(L.uso({ categoria: 'campo', polegadas: 10 }), /caça/);
  assert.match(L.uso({ categoria: 'adaga', polegadas: 10 }), /coleção/);
});

test('ordenar por preço não perde facas e desempata com disponíveis primeiro', () => {
  const menor = L.ordenar(D.facas, 'menor');
  assert.equal(menor.length, D.facas.length);
  for (let i = 1; i < menor.length; i++) assert.ok(menor[i - 1].preco <= menor[i].preco);
  const maior = L.ordenar(D.facas, 'maior');
  assert.equal(maior[0].preco, Math.max(...D.facas.map((f) => f.preco)));
  const de220 = menor.filter((f) => f.preco === 220);
  assert.ok(de220.findIndex((f) => f.vendida) > de220.findLastIndex((f) => !f.vendida));
  assert.deepEqual(L.ordenar(D.facas, 'destaque').map((f) => f.id), D.facas.map((f) => f.id));
});

test('lista de separadas: alterna, ignora id inválido e gera mensagem', () => {
  const ids = D.facas.map((f) => f.id);
  let l = L.alternar([], 'faca-skinner', ids);
  l = L.alternar(l, 'faca-lacador', ids);
  l = L.alternar(l, 'nao-existe', ids);
  assert.deepEqual(l, ['faca-skinner', 'faca-lacador']);
  assert.deepEqual(L.alternar(l, 'faca-skinner', ids), ['faca-lacador']);
  assert.deepEqual(L.alternar(['velho', 'faca-skinner'], 'x', ids), ['faca-skinner']);
  const msg = L.mensagemLista(l.map((id) => D.facas.find((f) => f.id === id)), D.materiais);
  assert.match(msg, /Faca Skinner \(Aço carbono, 4"\) - ref\. R\$ 130/);
  assert.match(msg, /Faca Laçador .* vendida, quero conversar sobre uma parecida/);
  assert.doesNotMatch(msg, /igual/i);
  assert.equal(L.mensagemLista([], D.materiais), '');
});

const raiz = path.join(__dirname, '..');
const ler = (rel) => fs.readFileSync(path.join(raiz, rel), 'utf8');

test('textos não prometem cópia exata, garantia ou disponibilidade sem confirmação', () => {
  const textos = ['index.html', 'scripts/main.js', 'scripts/dados.js', 'scripts/logica.js'].map(ler).join('\n');
  for (const proibido of [/uma igual/i, /faz igual/i, /garant/i, /pronta entrega/i, /em estoque/i]) {
    assert.doesNotMatch(textos, proibido, 'texto proibido: ' + proibido);
  }
  assert.match(ler('index.html'), /sujeitos a confirmação/);
});

test('todo arquivo local citado no HTML existe e o logo tem derivados otimizados', () => {
  const html = ler('index.html');
  const refs = new Set();
  for (const m of html.matchAll(/(?:src|href|srcset|imagesrcset)="([^"]+)"/g)) {
    if (/^https?:/.test(m[1])) continue;
    for (const parte of m[1].split(',')) {
      const url = parte.trim().split(/\s+/)[0];
      if (url && !/^(https?:|#|mailto:)/.test(url)) refs.add(url);
    }
  }
  assert.ok(refs.size > 10);
  for (const r of refs) assert.ok(fs.existsSync(path.join(raiz, r)), 'falta ' + r);
  for (const w of [128, 320, 640]) for (const ext of ['avif', 'webp']) {
    assert.ok(fs.existsSync(path.join(raiz, 'assets', 'images', `logo-lida-farroupilha-${w}w.${ext}`)), `logo ${w}w.${ext}`);
  }
  assert.ok(fs.existsSync(path.join(raiz, 'assets', 'icons', 'favicon-lf-48.png')));
});

test('nenhum JPEG original entra no projeto', () => {
  const achados = [];
  const andar = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) andar(p);
      else if (/\.jpe?g$/i.test(e.name) && e.name !== 'og-lida-farroupilha.jpg') achados.push(p); // a prévia de link precisa de JPEG
    }
  };
  andar(raiz);
  assert.deepEqual(achados, []);
});

test('WhatsApp: sem número inventado; o fallback explica que a mensagem deve ser colada', () => {
  assert.ok(D.contato.whatsappNumero === '' || /^55\d{10,11}$/.test(D.contato.whatsappNumero));
  const html = ler('index.html');
  const links = Array.from(html.matchAll(/https:\/\/wa\.me\/[^"\s]*/g)).map((m) => m[0]);
  assert.ok(links.length > 0);
  for (const l of links) assert.ok(l === D.contato.whatsappPerfil || /^https:\/\/wa\.me\/55\d{10,11}(\?|$)/.test(l), 'link fora do padrão: ' + l);
  assert.match(html, /data-whats-folha/);
  assert.match(html, /não preenche o texto sozinho/);
  assert.match(html, /cola[r]? e envia/);
});

test('montador: todo aço tem ficha para explicar a escolha, e todo cabo tem dica', () => {
  for (const a of D.montador.aco) {
    assert.ok(a.resumo && a.escolhaSe, a.id);
    for (const k of ['afiar', 'umidade', 'visual']) assert.ok(a.ficha && a.ficha[k], a.id + ' sem ' + k);
  }
  for (const c of D.montador.cabo) assert.ok(c.dica, c.id);
  assert.match(ler('scripts/main.js'), /Características gerais do material/);
});

test('presente: cada uso tem facas que combinam e uma base válida para o montador', () => {
  const ids = (g) => D.montador[g].map((o) => o.id);
  for (const o of D.presente.objetivos) {
    assert.ok(L.sugerirPresente(D.facas, o.id, null).lista.length > 0, 'nenhuma faca para ' + o.id);
    assert.ok(ids('lamina').includes(o.base.lamina) && ids('aco').includes(o.base.aco) && ids('cabo').includes(o.base.cabo), o.id);
    assert.ok(o.base.polegadas >= D.montador.polegadas.min && o.base.polegadas <= D.montador.polegadas.max, o.id);
  }
  for (const p of D.presente.perfis) assert.ok(!p.objetivo || D.presente.objetivos.some((o) => o.id === p.objetivo), p.id);
});

test('presente: respeita a faixa, põe disponíveis primeiro e avisa quando nada cabe', () => {
  const ate170 = D.presente.faixas.find((f) => f.id === 'ate170');
  const r = L.sugerirPresente(D.facas, 'churrasco', ate170);
  assert.equal(r.foraDaFaixa, false);
  assert.ok(r.lista.every((f) => f.preco <= 170 && L.combina(f, 'churrasco')));
  const todas = L.sugerirPresente(D.facas, 'lida', null).lista;
  assert.ok(todas.findIndex((f) => f.vendida) > todas.findLastIndex((f) => !f.vendida), 'disponíveis antes das vendidas');
  assert.ok(L.sugerirPresente(D.facas, 'cintura', null).lista.every((f) => f.polegadas <= 6.5));
  const nada = L.sugerirPresente(D.facas, 'colecao', { max: 100 });
  assert.equal(nada.foraDaFaixa, true);
  assert.ok(nada.lista.length > 0);
  assert.equal(L.contarPresente(D.facas, 'colecao', { max: 100 }), 0);
});

test('presente: mensagem diz para quem, uso e faixa, sem prometer cópia exata', () => {
  const [pai] = D.presente.perfis;
  const churrasco = D.presente.objetivos.find((o) => o.id === 'churrasco');
  const faixa = D.presente.faixas.find((f) => f.id === 'ate230');
  const vendida = D.facas.find((f) => f.vendida);
  const m = L.mensagemPresente(vendida, pai, churrasco, faixa, D.materiais);
  assert.match(m, /^Bah, estou procurando uma faca de presente para meu pai ou avô, para churrasco, até R\$ 230\. Vi a /);
  assert.match(m, /parecida\?/);
  assert.doesNotMatch(m, /igual/i);
  const livre = D.presente.faixas.find((f) => f.id === 'livre');
  assert.doesNotMatch(L.mensagemPresente(null, pai, churrasco, livre, D.materiais), /até R\$/);
});

test('presente: cartão tem botão real para abrir o assistente e fotos decorativas', () => {
  const html = ler('index.html');
  const cartao = html.slice(html.indexOf('data-presente-cartao'), html.indexOf('id="presente-quem"'));
  assert.match(cartao, /<button type="button"[^>]*data-presente-comecar/);
  assert.match(cartao, /class="presente-leque" aria-hidden="true"/);
  assert.equal((cartao.match(/class="leque-foto/g) || []).length, 3);
});

test('prévia de link (Open Graph) aponta para a imagem do projeto, em 1200 x 630', () => {
  const html = ler('index.html');
  const img = html.match(/property="og:image" content="([^"]+)"/);
  assert.ok(img, 'falta og:image');
  assert.match(img[1], /^https:\/\/marcosdevweb\.com\.br\/projetos\/lida-farroupilha\/assets\/images\/og-lida-farroupilha\.jpg$/);
  assert.ok(fs.existsSync(path.join(raiz, 'assets', 'images', 'og-lida-farroupilha.jpg')));
  assert.match(html, /og:image:width" content="1200"/);
  assert.match(html, /og:image:height" content="630"/);
  assert.match(html, /property="og:url" content="https:\/\/marcosdevweb\.com\.br\/projetos\/lida-farroupilha\/"/);
});

test('logo do contato não tem altura fixa (a imagem cresce e cobria o título no celular)', () => {
  const css = ler('styles/main.css');
  for (const m of css.matchAll(/\.contato-emblema\s*\{([^}]*)\}/g)) {
    assert.doesNotMatch(m[1], /(^|;|\s)height:\s*\d/, 'altura fixa em .contato-emblema: ' + m[1]);
  }
});

test('vídeos sob encomenda: arquivo só quando existe, leve e com capa; sem vídeo, o cartão leva ao post', () => {
  for (const p of D.daForja) {
    assert.equal(typeof p.video, 'string', p.nome);
    if (!p.video) continue;
    assert.match(p.video, /^[a-z0-9-]+$/, 'nome de arquivo fora do padrão: ' + p.video);
    const arq = path.join(raiz, 'assets', 'media', p.video + '.mp4');
    assert.ok(fs.existsSync(arq), 'falta ' + arq);
    assert.ok(fs.statSync(arq).size < 8 * 1024 * 1024, 'vídeo pesado demais: ' + p.video);
  }
  const main = ler('scripts/main.js');
  assert.match(main, /p\.video\s*\?/);
  assert.match(main, /href="\$\{p\.url\}" target="_blank"/);
  const html = ler('index.html');
  assert.match(html, /data-video-folha/);
  assert.match(html, /<video controls playsinline loop muted preload="none"/);
});
