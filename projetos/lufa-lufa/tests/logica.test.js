const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../scripts/logica.js');
const D = require('../scripts/dados.js');

const dia = (a, m, d, h = 12) => new Date(a, m - 1, d, h, 0, 0);
function memoria(inicial = {}) {
  const m = new Map(Object.entries(inicial));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m };
}

test('palco: celular alto mantém mural e cozinha dentro da tela e não deixa faixa nas laterais', () => {
  const s = D.CENAS.sala;
  for (const [vw, vh] of [[320, 568], [360, 740], [390, 844], [412, 915], [390, 664]]) {
    const p = L.calcularPalco({ vw, vh, proporcao: s.proporcao, essencial: s.essencial, margens: { base: 64 } });
    assert.ok(Math.abs(p.largura / p.altura - 9 / 16) < 1e-9, 'proporção 9:16 preservada');
    assert.ok(p.sobraX < 0.5, `${vw}x${vh} sem faixa lateral`);
    for (const ponto of Object.values(s.pontos)) {
      const { x, y } = L.pontoNaJanela(p, ponto);
      assert.ok(x >= 24 && x <= vw - 24, `${vw}x${vh} ponto x=${x}`);
      assert.ok(y >= 56 && y <= vh - 64 - 20, `${vw}x${vh} ponto y=${y}`);
    }
  }
});

test('palco: no desktop e no tablet o quadro fica inteiro na largura, centralizado, com sobra nas laterais', () => {
  const s = D.CENAS.sala;
  for (const [vw, vh] of [[768, 1024], [900, 700], [1440, 900], [844, 390]]) {
    const p = L.calcularPalco({ vw, vh, proporcao: s.proporcao, essencial: s.essencial, margens: { base: 64 } });
    assert.ok(p.sobraX > 0, `${vw}x${vh} tem extensão ambiente`);
    assert.ok(Math.abs(p.esquerda - (vw - p.largura) / 2) < 1e-6, 'centralizado');
    const topoEss = p.topo + p.altura * s.essencial.y0;
    const baseEss = p.topo + p.altura * s.essencial.y1;
    assert.ok(topoEss >= -0.5 && baseEss <= vh - 64 + 0.5, `${vw}x${vh} janela e mesa visíveis`);
  }
});

test('palco: a entrada cobre a tela do celular e mantém o barril inteiro', () => {
  const e = D.CENAS.entrada;
  for (const [vw, vh] of [[320, 568], [390, 844], [768, 1024], [1440, 900]]) {
    const p = L.calcularPalco({ vw, vh, proporcao: e.proporcao, essencial: e.essencial });
    const raio = (e.aro.diametro * p.largura) / 2;
    const c = L.pontoNaJanela(p, e.aro);
    assert.ok(c.x - raio >= 0 && c.x + raio <= vw && c.y - raio >= 0 && c.y + raio <= vh, `${vw}x${vh} barril inteiro`);
    if (vw < 500) assert.ok(p.sobraX < 0.5 && p.sobraTopo < 0.5 && p.sobraBase < 0.5, 'cobre o celular');
  }
});

test('vídeo: escolhe 720 no celular comum e 1080 em tela densa ou grande', () => {
  assert.equal(L.escolherVideo(360, 2), 720);
  assert.equal(L.escolherVideo(415, 3), 1080);
  assert.equal(L.escolherVideo(475, 2), 720, 'entrada no celular comum fica leve');
  assert.equal(L.escolherVideo(603, 1), 720);
  assert.equal(L.escolherVideo(603, 2), 1080);
});

test('calendário local: virada do dia, mês, ano e horário tardio', () => {
  assert.equal(L.diaLocal(dia(2026, 12, 25, 23)), '2026-12-25');
  assert.equal(L.diaLocal(new Date(2026, 11, 26, 0, 0, 1)), '2026-12-26');
  assert.equal(L.diasEntre('2026-12-25', '2026-12-25'), 0);
  assert.equal(L.diasEntre('2026-12-31', '2027-01-01'), 1);
  assert.equal(L.diasEntre('2028-02-28', '2028-03-01'), 2);
  assert.equal(L.diasEntre('2026-12-25', '2026-12-24'), -1);
  assert.ok(L.diaValido('2028-02-29'));
  assert.ok(!L.diaValido('2027-02-29'));
  assert.ok(!L.diaValido('25/12/2026'));
});

test('retorno: mesmo dia, dia seguinte e depois', () => {
  let e = L.sentar(L.estadoInicial());
  assert.equal(L.mensagemDeRetorno(e, '2026-12-25'), null);
  e = L.guardarLugar(e, dia(2026, 12, 25, 23));
  assert.equal(L.mensagemDeRetorno(e, '2026-12-25'), 'Obrigado por guardar meu lugar.');
  assert.equal(L.mensagemDeRetorno(e, L.diaLocal(new Date(2026, 11, 26, 0, 5))), 'Obrigado por ontem. Hoje eu guardei teu lugar.');
  assert.equal(L.mensagemDeRetorno(e, '2026-12-27'), 'Que bom que tu voltou. Guardei teu lugar.');
  assert.equal(L.mensagemDeRetorno(e, '2027-03-01'), 'Que bom que tu voltou. Guardei teu lugar.');
  assert.equal(L.mensagemDeRetorno(e, '2026-12-20'), 'Obrigado por guardar meu lugar.', 'relógio atrasado não quebra');
});

test('bilhete da mesa acompanha a história', () => {
  let e = L.estadoInicial();
  let b = L.bilheteDaMesa(e, dia(2026, 12, 25));
  assert.deepEqual([b.fase, b.linhas[0], b.acao], ['chegada', 'Guardei teu lugar.', 'sentar']);
  e = L.sentar(e);
  b = L.bilheteDaMesa(e, dia(2026, 12, 25));
  assert.deepEqual([b.fase, b.acao], ['sentado', 'mural']);
  e = L.guardarLugar(e, dia(2026, 12, 25));
  b = L.bilheteDaMesa(e, dia(2026, 12, 25), { nestaVisita: true });
  assert.deepEqual(b.linhas, ['Quando tu chegou, alguém guardou teu lugar. Agora foi a tua vez.', 'Na Lufa-Lufa, sempre cabe mais um.']);
  b = L.bilheteDaMesa(e, dia(2026, 12, 26));
  assert.equal(b.fase, 'retorno');
  assert.equal(b.linhas[0], 'Obrigado por ontem. Hoje eu guardei teu lugar.');
});

test('só guarda lugar quem já sentou, e a data não muda ao repetir', () => {
  let e = L.estadoInicial();
  assert.equal(L.guardarLugar(e, dia(2026, 12, 25)).lugarGuardado, false);
  e = L.guardarLugar(L.sentar(e), dia(2026, 12, 25));
  assert.equal(e.lugarGuardadoEm, '2026-12-25');
  assert.equal(e.recadoLido, true);
  assert.equal(L.guardarLugar(e, dia(2026, 12, 30)).lugarGuardadoEm, '2026-12-25');
});

test('mural: o recado principal chega depois de sentar e some o aviso ao ser lido', () => {
  let e = L.estadoInicial();
  assert.ok(!L.recadosVisiveis(e, 'todos').some((r) => r.id === D.RECADO_PRINCIPAL));
  assert.equal(L.temRecadoNovo(e), false);
  assert.equal(L.lerRecado(e).recadoLido, false, 'não lê o que ainda não chegou');
  e = L.sentar(e);
  assert.ok(L.recadosVisiveis(e, 'todos').some((r) => r.id === D.RECADO_PRINCIPAL));
  assert.equal(L.temRecadoNovo(e), true);
  assert.equal(L.temRecadoNovo(L.lerRecado(e)), false);
  assert.ok(L.recadosVisiveis(e, 'pedidos').every((r) => r.tipo === 'pedido'));
});

test('favoritos, ajudas e receitas alternam e recusam ids desconhecidos', () => {
  let e = L.estadoInicial();
  e = L.alternarFavorito(e, 'cachecol-encontrado');
  assert.deepEqual(L.recadosVisiveis(e, 'favoritos').map((r) => r.id), ['cachecol-encontrado']);
  e = L.alternarFavorito(e, 'cachecol-encontrado');
  assert.deepEqual(e.favoritos, []);
  assert.equal(L.alternarFavorito(e, 'nao-existe'), e);
  assert.equal(L.alternarAjuda(e, 'cachecol-encontrado'), e, 'achado não é pedido');
  assert.equal(L.alternarAjuda(e, D.RECADO_PRINCIPAL), e, 'o principal tem ação própria');
  assert.deepEqual(L.alternarAjuda(e, 'samambaias').ajudas, ['samambaias']);
  e = L.alternarReceitaSalva(e, 'pao-da-amizade');
  assert.deepEqual(e.receitasSalvas, ['pao-da-amizade']);
  assert.equal(L.servirReceita(e, 'veneno'), e);
  e = L.servirReceita(e, 'chocolate-quente');
  assert.equal(e.receitaServida, 'chocolate-quente');
  assert.equal(L.servirReceita(e, null).receitaServida, null);
});

test('funções de estado não alteram o objeto recebido', () => {
  const e = Object.freeze({ ...L.estadoInicial(), favoritos: Object.freeze([]), descobertas: Object.freeze([]), prefs: Object.freeze({ som: false, cenaParada: false, luz: 'auto' }) });
  L.alternarFavorito(e, 'samambaias');
  L.definirPreferencia(e, 'som', true);
  L.registrarVisita(e, dia(2026, 12, 25));
  assert.deepEqual(e.favoritos, []);
  assert.equal(L.definirPreferencia(e, 'inexistente', true), e);
});

test('persistência: grava, relê e limpa', () => {
  const s = memoria();
  const a = L.criarArmazem(s);
  assert.equal(a.persistente, true);
  let e = L.registrarVisita(a.ler(), dia(2026, 12, 25));
  e = L.servirReceita(L.guardarLugar(L.sentar(L.marcarEntrada(e)), dia(2026, 12, 25)), 'torta-de-abobora');
  e = L.definirPreferencia(e, 'cenaParada', true);
  assert.equal(a.gravar(e), true);
  const relido = L.criarArmazem(s).ler();
  assert.deepEqual(relido, e);
  const amanha = L.registrarVisita(relido, dia(2026, 12, 26));
  assert.deepEqual([amanha.visitas, amanha.primeiraVisita, amanha.ultimaVisita], [2, '2026-12-25', '2026-12-26']);
  a.limpar();
  assert.deepEqual(L.criarArmazem(s).ler(), L.estadoInicial());
});

test('persistência: sem localStorage, bloqueado ou cheio, segue em memória', () => {
  const semNada = L.criarArmazem(null);
  assert.equal(semNada.persistente, false);
  const e = L.sentar(L.estadoInicial());
  assert.equal(semNada.gravar(e), false);
  assert.equal(semNada.ler().sentou, true);

  const bloqueado = L.criarArmazem({ getItem() { throw new Error('negado'); }, setItem() { throw new Error('negado'); }, removeItem() {} });
  assert.equal(bloqueado.persistente, false);
  bloqueado.gravar(e);
  assert.equal(bloqueado.ler().sentou, true);

  let cheio = false;
  const s = memoria();
  const quota = { ...s, setItem(k, v) { if (cheio) throw new Error('quota'); s.setItem(k, v); } };
  const a = L.criarArmazem(quota);
  cheio = true;
  assert.equal(a.gravar(e), false);
  assert.equal(a.ler().sentou, true, 'continua valendo nesta visita');
  a.limpar();
  assert.equal(a.ler().sentou, false);
});

test('normalizar descarta lixo, versões antigas e estados impossíveis', () => {
  assert.deepEqual(L.normalizar(null), L.estadoInicial());
  assert.deepEqual(L.normalizar('texto'), L.estadoInicial());
  assert.deepEqual(L.normalizar({ v: 0, sentou: true }), L.estadoInicial());
  const s = memoria({ [L.CHAVE]: '{quebrado' });
  assert.deepEqual(L.criarArmazem(s).ler(), L.estadoInicial());
  const e = L.normalizar({
    v: 1, sentou: false, lugarGuardado: true, lugarGuardadoEm: '2026-12-25', recadoLido: true,
    favoritos: ['samambaias', 'samambaias', '<script>', 7], ajudas: ['cachecol-encontrado', 'saudade-de-casa'],
    receitasSalvas: 'tudo', receitaServida: 'x', visitas: -3, primeiraVisita: '2026-13-40', prefs: { som: 'sim', cenaParada: true },
  });
  assert.equal(e.lugarGuardado, false, 'não há lugar guardado sem ter sentado');
  assert.equal(e.recadoLido, false);
  assert.deepEqual(e.favoritos, ['samambaias']);
  assert.deepEqual(e.ajudas, ['saudade-de-casa']);
  assert.deepEqual(e.receitasSalvas, []);
  assert.equal(e.receitaServida, null);
  assert.equal(e.visitas, 0);
  assert.equal(e.primeiraVisita, null);
  assert.deepEqual(e.prefs, { som: false, cenaParada: true, luz: 'auto' });
  assert.equal(L.normalizar({ v: 1, sentou: true, lugarGuardado: true, lugarGuardadoEm: 'ontem' }).lugarGuardado, false);
});

test('contato: WhatsApp oficial em E.164 com mensagem codificada', () => {
  const link = L.linkContato();
  assert.match(link, /^https:\/\/wa\.me\/55\d{10,11}\?text=/);
  assert.equal(decodeURIComponent(link.split('text=')[1]), D.CONTATO.mensagem);
});

// ---------- segunda rodada ----------
const hora = (h, m = 0, seg = 0) => new Date(2026, 11, 25, h, m, seg);

test('dia e noite: 06:00 inclusive até 18:00 exclusive, no horário local', () => {
  assert.equal(L.periodoDaHora(hora(5, 59, 59)), 'noite');
  assert.equal(L.periodoDaHora(hora(6, 0)), 'dia');
  assert.equal(L.periodoDaHora(hora(17, 59, 59)), 'dia');
  assert.equal(L.periodoDaHora(hora(18, 0)), 'noite');
  assert.equal(L.periodoDaHora(hora(0, 0)), 'noite');
  assert.equal(L.periodoDaHora(hora(12, 0)), 'dia');
  assert.deepEqual([D.LUZ.dia, D.LUZ.noite], [360, 1080], 'horários ficam em dados.js, em minutos');
});

test('preferência de luz é uma coisa, cenário exibido é outra', () => {
  assert.equal(L.cenarioDaLuz('auto', hora(23)), 'noite');
  assert.equal(L.cenarioDaLuz('dia', hora(23)), 'dia');
  assert.equal(L.cenarioDaLuz('noite', hora(10)), 'noite');
  assert.equal(L.cenarioDaLuz('qualquer', hora(10)), 'dia');
  let e = L.estadoInicial();
  assert.equal(e.prefs.luz, 'auto');
  e = L.alternarLuz(e, hora(10));
  assert.equal(e.prefs.luz, 'noite', 'de dia, a janela leva à noite e fica manual');
  e = L.alternarLuz(e, hora(10));
  assert.equal(e.prefs.luz, 'dia');
  assert.equal(L.definirLuz(e, 'auto').prefs.luz, 'auto');
  assert.equal(L.definirLuz(e, 'madrugada'), e, 'recusa valor desconhecido');
  assert.equal(L.definirPreferencia(e, 'luz', true), e, 'luz não é chave de liga e desliga');
});

test('próxima virada: tempo exato até 06:00 ou 18:00', () => {
  assert.equal(L.msAteVirada(hora(17, 59, 30)), 30000);
  assert.equal(L.msAteVirada(hora(5, 59, 0)), 60000);
  assert.equal(L.msAteVirada(hora(6, 0, 0)), 12 * 3600000);
  assert.equal(L.msAteVirada(hora(18, 0, 0)), 12 * 3600000);
  assert.equal(L.msAteVirada(hora(23, 0, 0)), 7 * 3600000);
  assert.equal(L.msAteVirada(hora(0, 0, 0)), 6 * 3600000);
});

test('estado da primeira versão é lido sem perder o progresso', () => {
  const antigo = { v: 1, entrou: true, sentou: true, lugarGuardado: true, lugarGuardadoEm: '2026-12-24', recadoLido: true, favoritos: ['samambaias'], ajudas: [],
    receitasSalvas: ['pao-da-amizade'], receitaServida: 'pao-da-amizade', visitas: 3, primeiraVisita: '2026-12-20', prefs: { som: true, cenaParada: false } };
  const e = L.normalizar(antigo);
  assert.equal(e.lugarGuardado, true);
  assert.equal(e.lugarGuardadoEm, '2026-12-24');
  assert.equal(e.receitaServida, 'pao-da-amizade');
  assert.deepEqual(e.favoritos, ['samambaias']);
  assert.deepEqual(e.descobertas, []);
  assert.deepEqual(e.prefs, { som: true, cenaParada: false, luz: 'auto' });
  assert.equal(L.normalizar({ ...antigo, prefs: { luz: 'noite' } }).prefs.luz, 'noite');
  assert.equal(L.normalizar({ ...antigo, prefs: { luz: 'eclipse' } }).prefs.luz, 'auto');
  assert.deepEqual(L.normalizar({ ...antigo, descobertas: ['mel', 'mel', 'dragão', 4] }).descobertas, ['mel']);
});

test('descobertas: cada uma conta uma vez e o progresso não tem pontuação', () => {
  let e = L.estadoInicial();
  assert.equal(D.DESCOBERTAS.length, 8);
  let r = L.descobrir(e, 'lareira');
  assert.equal(r.nova, true);
  e = r.estado;
  r = L.descobrir(e, 'lareira');
  assert.equal(r.nova, false);
  assert.equal(r.estado, e);
  assert.equal(L.descobrir(e, 'estufa').nova, false, 'o que ficou de fora não entra');
  const p = L.progressoDescobertas(e);
  assert.equal(p.achadas, 1);
  assert.equal(p.total, 8);
});

test('receita secreta: só o ingrediente dourado libera, salva e serve', () => {
  let e = L.estadoInicial();
  const id = D.RECEITA_SECRETA.id;
  assert.equal(L.paginasDoLivro(e).length, 6, 'índice e cinco receitas');
  assert.equal(L.servirReceita(e, id), e);
  assert.equal(L.alternarReceitaSalva(e, id), e);
  assert.equal(L.paginaDaReceita(e, id), 0, 'página desconhecida cai no índice');
  assert.equal(L.normalizar({ v: 1, receitaServida: id, receitasSalvas: [id] }).receitaServida, null, 'sem a descoberta, não há receita secreta salva');
  e = L.descobrir(e, 'mel').estado;
  assert.deepEqual(L.paginasDoLivro(e).slice(0, 2), ['indice', D.RECEITAS[0].id]);
  assert.equal(L.paginasDoLivro(e).length, 7);
  assert.equal(L.paginaDaReceita(e, id), 6);
  assert.equal(L.receitasDoLivro(e).at(-1).nome, D.RECEITA_SECRETA.nome);
  e = L.servirReceita(L.alternarReceitaSalva(e, id), id);
  assert.equal(e.receitaServida, id);
  assert.deepEqual(L.normalizar(JSON.parse(JSON.stringify(e))).receitasSalvas, [id]);
  for (const c of ['nome', 'frase', 'tempo', 'rende']) assert.ok(D.RECEITA_SECRETA[c], c);
  assert.ok(D.RECEITA_SECRETA.ingredientes.length >= 4 && D.RECEITA_SECRETA.preparo.length >= 3);
});

