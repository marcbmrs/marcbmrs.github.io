import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../scripts/logica.js';

test('sem escolhas, a mensagem pede orientação simples', () => {
  assert.equal(L.montarMensagem(L.estadoInicial()), 'Oi, Júnior! Queria uma orientação sobre o meu cabelo. Podemos conversar sobre um horário?');
});

test('mensagem reflete exatamente o que foi guardado', () => {
  const e = { ...L.estadoInicial(), corGuardada: 'cobre', inspiracoes: ['camadas'], preservar: ['comprimento'], cuidados: ['cor'], fio: ['ponta'] };
  assert.equal(L.montarMensagem(e), 'Oi, Júnior! Gostei do tom cobre e da inspiração de camadas longas. Quero manter o comprimento. Também quero manter a cor por mais tempo. Fiquei com dúvida sobre o que fazer com as pontas duplas. Podemos conversar sobre um horário?');
});

test('cor experimentada mas não guardada não entra; chocolate original também não', () => {
  assert.doesNotMatch(L.montarMensagem({ ...L.estadoInicial(), corTeste: 'magenta' }), /magenta/i);
  assert.doesNotMatch(L.montarMensagem({ ...L.estadoInicial(), corGuardada: 'chocolate' }), /chocolate/i);
});

test('texto livre: acentos, quebras de linha e limite', () => {
  const e = { ...L.estadoInicial(), texto: '  Tenho   cabelo\ncacheado\r\ne fino ' };
  assert.equal(L.montarMensagem(e), 'Oi, Júnior! Tenho cabelo cacheado e fino. Podemos conversar sobre um horário?');
  assert.equal(L.limparTexto('á'.repeat(500)).length, L.LIMITE_TEXTO);
  const url = L.linkJunior(L.montarMensagem(e));
  assert.ok(url.startsWith('https://wa.me/5551993875271?text='));
  assert.ok(/^\d+$/.test(L.WHATSAPP_JUNIOR) && L.WHATSAPP_JUNIOR.startsWith('55'));
  assert.equal(decodeURIComponent(url.split('text=')[1]), L.montarMensagem(e));
  assert.match(url, /^https:\/\/wa\.me\/5551993875271\?text=/, 'vai direto para o número do Júnior');
});

test('não duplica: "ainda não sei" some quando há algo para mudar; sugestão vira frase própria', () => {
  const e = { ...L.estadoInicial(), mudar: ['cor', 'nao-sei', 'corte'], preservar: ['sugestao'] };
  assert.equal(L.montarMensagem(e), 'Oi, Júnior! Tenho vontade de mudar a cor e o corte. Quero ouvir a tua sugestão. Podemos conversar sobre um horário?');
});

test('cuidados: até três, alterna e resume', () => {
  let l = [];
  for (const id of ['brilho', 'frizz', 'quebra', 'cor']) l = L.alternarCuidado(l, id);
  assert.deepEqual(l, ['brilho', 'frizz', 'quebra']);
  l = L.alternarCuidado(l, 'frizz');
  assert.deepEqual(l, ['brilho', 'quebra']);
  assert.equal(L.resumoCuidados(l), 'Quero recuperar o brilho e diminuir a quebra.');
  assert.equal(L.resumoCuidados([]), '');
  assert.deepEqual(L.alternarCuidado([], 'inventado'), []);
});

test('escolhas e remoção', () => {
  const e = { ...L.estadoInicial(), corGuardada: 'mel', inspiracoes: ['chanel', 'camadas'], cuidados: ['frizz'] };
  assert.deepEqual(L.escolhas(e).map((x) => x.nome), ['Cor: Mel', 'Corte: Chanel de bico', 'Corte: Camadas longas', 'Cuidado: Frizz']);
  const r = L.remover(L.remover(e, 'inspiracoes', 'chanel'), 'corGuardada');
  assert.deepEqual(L.escolhas(r).map((x) => x.nome), ['Corte: Camadas longas', 'Cuidado: Frizz']);
  assert.deepEqual(L.escolhas(L.estadoInicial()), []);
});

test('guardar na sessão nunca leva o texto livre e lê dados ruins com segurança', () => {
  const e = { ...L.estadoInicial(), corGuardada: 'violeta', texto: 'segredo' };
  assert.equal('texto' in L.paraGuardar(e), false);
  const lido = L.lerGuardado(JSON.parse(JSON.stringify(L.paraGuardar(e))));
  assert.equal(lido.corGuardada, 'violeta'); assert.equal(lido.texto, '');
  assert.deepEqual(L.lerGuardado({ corGuardada: 'xxx', cuidados: ['brilho', 'frizz', 'quebra', 'cor'], inspiracoes: 'x' }), { ...L.estadoInicial(), cuidados: ['brilho', 'frizz', 'quebra'] });
  assert.deepEqual(L.lerGuardado(null), L.estadoInicial());
});

test('âncoras das ferramentas', () => {
  assert.equal(L.ferramentaDoHash('#cores'), 'cores');
  assert.equal(L.ferramentaDoHash('#cadeira'), 'cadeira');
  assert.equal(L.ferramentaDoHash('#nada'), null);
  assert.equal(L.ferramentaDoHash(''), null);
});

test('tabela de cor preserva o escuro e clareia os reflexos', () => {
  for (const c of L.CORES) {
    const t = L.tabelaDeCor(c.id);
    assert.equal(t.length, 768);
    const lum = (i) => t[i * 3] + t[i * 3 + 1] + t[i * 3 + 2];
    assert.ok(lum(2) < 40, `${c.id}: quase preto continua escuro`);
    assert.ok(lum(250) > lum(128) && lum(128) > lum(40), `${c.id}: mantém a ordem de brilho`);
  }
  const m = L.tabelaDeCor('magenta'); const i = 140 * 3;
  assert.ok(m[i] > m[i + 1] && m[i + 2] > m[i + 1], 'magenta no meio do tom');
});

test('distância percorre só o cabelo (contorna o vão do gancho)', () => {
  // U de cabelo: o caminho de uma ponta à outra precisa dar a volta por baixo
  const w = 7, h = 6, m = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) { m[y * w] = 1; m[y * w + 6] = 1; } for (let x = 0; x < w; x++) m[5 * w + x] = 1;
  const d = L.distanciaNoCabelo(m, w, h, 0, 0);
  assert.equal(d[0], 0);
  assert.ok(d[6] > 12, 'ponta oposta fica longe pelo caminho');
  assert.equal(d[3], Infinity, 'fora do cabelo não conta');
  assert.ok(d[5 * w + 3] < d[6]);
});
