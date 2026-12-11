// Rodar na pasta do projeto: node --test tests/*.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../scripts/logica.js');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const em = (s) => new Date(s + '-03:00'); // horário de Porto Alegre
const NA_PROMO = em('2026-12-07T10:00:00');
const DEPOIS = em('2026-12-21T00:00:00');

test('número do WhatsApp em E.164 só com dígitos, com 55 e DDD 51', () => {
  assert.match(L.WHATSAPP, /^5551\d{9}$/);
  assert.equal(L.linkWhats(), `https://wa.me/${L.WHATSAPP}`);
});

test('todo link wa.me do HTML usa o único número de logica.js', () => {
  assert.equal(L.WHATSAPP, '5551996016834');
  const links = [...html.matchAll(/https:\/\/wa\.me\/(\d+)/g)].map((m) => m[1]);
  assert.ok(links.length >= 3);
  for (const n of links) assert.equal(n, L.WHATSAPP);
  assert.doesNotMatch(html, /98648/); // número antigo do perfil não pode voltar
});

test('reais com centavos só quando há centavos', () => {
  assert.equal(L.formatarReais(17990), 'R$ 179,90');
  assert.equal(L.formatarReais(17900), 'R$ 179');
  assert.equal(L.formatarReais(80000), 'R$ 800');
  assert.equal(L.formatarReais(79790), 'R$ 797,90');
  assert.equal(L.formatarReais(107940), 'R$ 1.079,40');
});

test('preços e nome da oferta no HTML batem com logica.js', () => {
  assert.ok(html.includes(L.formatarReais(L.PROMO.centavos)));
  assert.ok(html.includes(L.formatarReais(L.SERVICOS.higienizacao.centavos)));
  assert.ok(html.includes(L.formatarReais(L.SERVICOS.instalacao.centavos)));
  assert.ok(html.includes(L.PROMO.nome));
  assert.match(html, /20\/12/);
});

test('oferta vale até o fim de 20/12 no horário de Brasília', () => {
  assert.equal(L.promoAtiva(em('2026-12-20T23:59:00')), true);
  assert.equal(L.promoAtiva(DEPOIS), false);
  assert.equal(L.promoAtiva(new Date('2026-12-21T02:59:00Z')), true); // ainda 20/12, 23h59 em POA
  assert.equal(L.promoAtiva(new Date('2026-12-21T03:00:00Z')), false);
});

test('prazo da oferta conta dias do calendário', () => {
  assert.equal(L.prazoPromo(NA_PROMO).texto, 'Faltam 13 dias para acabar');
  assert.equal(L.prazoPromo(em('2026-12-19T23:00:00')).texto, 'A oferta termina amanhã');
  assert.equal(L.prazoPromo(em('2026-12-20T08:00:00')).texto, 'Último dia da oferta');
  assert.equal(L.prazoPromo(DEPOIS), null);
});

test('contador da oferta: dias, horas, minutos e segundos até 20/12 23h59min59s', () => {
  assert.deepEqual(L.tempoRestante(em('2026-12-07T10:00:00')), { dias: 13, horas: 13, minutos: 59, segundos: 59 });
  assert.deepEqual(L.tempoRestante(em('2026-12-20T23:59:59')), { dias: 0, horas: 0, minutos: 0, segundos: 0 });
  assert.deepEqual(L.tempoRestante(em('2026-12-20T23:00:00')), { dias: 0, horas: 0, minutos: 59, segundos: 59 });
  assert.equal(L.tempoRestante(DEPOIS), null);
});

test('preço da higienização: R$ 179 até 20/12 e R$ 249 a partir de 21/12; instalação não muda', () => {
  assert.deepEqual(L.precoServico('higienizacao', NA_PROMO), { centavos: 17900, depoisCentavos: 24900, promo: true });
  assert.deepEqual(L.precoServico('higienizacao', DEPOIS), { centavos: 24900, depoisCentavos: null, promo: false });
  assert.equal(L.precoServico('instalacao', NA_PROMO).promo, false);
  assert.equal(L.precoServico('instalacao', NA_PROMO).centavos, 79790);
});

test('higienização na oferta multiplica por aparelho e leva sinais e oferta na mensagem', () => {
  const o = L.montarOrcamento({ servico: 'higienizacao', quantidade: 3, sinais: ['cheiro', 'pinga', 'cheiro', 'inventado'], bairro: '  Menino   Deus ', data: NA_PROMO });
  assert.equal(o.total, 53700);
  assert.equal(o.totalTexto, 'R$ 537');
  assert.equal(o.depoisTotalTexto, 'R$ 747');
  assert.equal(o.detalhe, '3 × R$ 179');
  assert.deepEqual(o.sinais, ['cheiro', 'pinga']);
  assert.match(o.mensagem, /higienização de split: 3 aparelhos\./);
  assert.match(o.mensagem, /Black Friday Natalina \(R\$ 179\)/);
  assert.match(o.mensagem, /cheiro de mofo ou de guardado; está pingando/);
  assert.match(o.mensagem, /Bairro: Menino Deus, Porto Alegre\./);
});

test('depois da oferta a mensagem não cita a promoção', () => {
  const o = L.montarOrcamento({ servico: 'higienizacao', data: DEPOIS });
  assert.equal(o.totalTexto, 'R$ 249');
  assert.equal(o.depoisTotalTexto, null);
  assert.doesNotMatch(o.mensagem, /Black Friday/);
});

test('instalação ignora sinais e usa singular', () => {
  const o = L.montarOrcamento({ servico: 'instalacao', quantidade: 1, sinais: ['cheiro'], data: NA_PROMO });
  assert.equal(o.total, 79790);
  assert.equal(o.totalTexto, 'R$ 797,90');
  assert.deepEqual(o.sinais, []);
  assert.match(o.mensagem, /1 aparelho para instalar\./);
  assert.doesNotMatch(o.mensagem, /O que eu noto|Black Friday/);
  assert.match(o.mensagem, /Sou de Porto Alegre\./);
});

test('quantidade fica entre 1 e 6 e serviço inválido não gera orçamento', () => {
  assert.equal(L.limitarQuantidade(0), 1);
  assert.equal(L.limitarQuantidade(99), 6);
  assert.equal(L.limitarQuantidade('abc'), 1);
  assert.equal(L.montarOrcamento({ servico: 'x' }), null);
  assert.equal(L.montarOrcamento({ servico: 'higienizacao', quantidade: 40 }).quantidade, 6);
});

test('link do WhatsApp codifica a mensagem com quebras de linha', () => {
  const o = L.montarOrcamento({ servico: 'higienizacao', bairro: 'Cidade Baixa', data: NA_PROMO });
  const url = L.linkWhats(o.mensagem);
  assert.ok(url.startsWith(`https://wa.me/${L.WHATSAPP}?text=`));
  assert.equal(decodeURIComponent(url.split('?text=')[1]), o.mensagem);
  assert.match(url, /%0A/);
});

test('toda foto ampliável tem versão de 960 px e texto alternativo', () => {
  const fotos = [...html.matchAll(/<img [^>]*data-ampliar[^>]*>/g)].map((m) => m[0]);
  assert.ok(fotos.length >= 10);
  for (const tag of fotos) {
    const src = tag.match(/src="([^"]+-480w\.webp)"/)[1];
    const alt = tag.match(/alt="([^"]*)"/)[1];
    assert.ok(alt.length > 10, `alt vazio em ${src}`);
    const base = (tag.match(/data-grande="([^"]+)"/) || [])[1] || src.replace('-480w.webp', '-960w');
    for (const ext of ['webp', 'avif']) {
      const grande = `${base}.${ext}`;
      assert.ok(fs.existsSync(path.join(__dirname, '..', grande)), `falta ${grande}`);
    }
  }
});

test('nenhum preço riscado: R$ 249 nunca foi cobrado, então não pode aparecer como "de"', () => {
  assert.doesNotMatch(html, /<s[ >]|<del[ >]|line-through/);
  assert.doesNotMatch(html, /[Dd]e R\$ ?249/);
});

test('versão publicada: indexável, canonical no subdomínio e sem faixa de prévia', () => {
  assert.match(html, /<meta name="robots" content="index, follow">/);
  assert.match(html, /<link rel="canonical" href="https:\/\/rublesque\.marcosdevweb\.com\.br\/">/);
  assert.doesNotMatch(html, /Prévia|prévia|faixa-previa/);
  for (const m of html.matchAll(/(?:og:url|og:image)" content="([^"]+)"/g)) {
    assert.ok(m[1].startsWith('https://rublesque.marcosdevweb.com.br/'), m[1]);
  }
});

test('higienização diz o que é limpo e a dúvida "Pra que serve" existe', () => {
  const limpeza = html.match(/<p[^>]*data-limpeza[^>]*>([\s\S]*?)<\/p>/);
  assert.ok(limpeza, 'falta a linha "O que é limpo"');
  for (const parte of ['filtros', 'serpentina', 'turbina', 'bandeja de drenagem', 'evaporadora']) {
    assert.match(limpeza[1], new RegExp(parte));
  }
  assert.match(html, /<summary>Pra que serve higienizar\?<\/summary>/);
});
