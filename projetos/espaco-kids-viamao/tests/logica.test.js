// Rodar na pasta do projeto: node --test tests/*.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../scripts/logica.js');

const com = (turno, ...ids) => ids.reduce((e, id) => L.marcarInteresse(e, id, true), L.definirTurno(L.criarEstado(), turno));
const textoDoLink = (link) => decodeURIComponent(link.slice(link.indexOf('?text=') + 6));

test('o contraturno é o inverso do turno da escola', () => {
  assert.equal(L.TURNOS.manha.mapa, 'Vamos explorar a tarde');
  assert.equal(L.TURNOS.tarde.mapa, 'Vamos explorar a manhã');
  assert.equal(L.resumoTurno('manha'), 'Escola de manhã · Contraturno à tarde');
  assert.equal(L.resumoTurno('tarde'), 'Escola à tarde · Contraturno de manhã');
});

test('sem turno escolhido, o mapa convida a explorar e o céu fica estrelado', () => {
  assert.equal(L.cenaDoTurno(null).mapa, 'Explore o contraturno');
  assert.equal(L.cenaDoTurno(null).ceu, 'noite');
  assert.equal(L.cenaDoTurno('manha').ceu, 'dourado');
  assert.equal(L.cenaDoTurno('tarde').ceu, 'claro');
  assert.match(L.resumoTurno(null), /não escolhido/);
});

test('trocar o turno preserva os interesses e muda a mensagem', () => {
  const antes = com('manha', 'capoeira', 'refeicoes');
  const depois = L.definirTurno(antes, 'tarde');
  assert.deepEqual(depois.interesses, ['capoeira', 'refeicoes']);
  assert.equal(depois.turno, 'tarde');
  assert.match(L.montarMensagem(depois), /contraturno de manhã/);
  assert.deepEqual(antes.interesses, ['capoeira', 'refeicoes'], 'o estado anterior não é alterado');
  assert.equal(L.definirTurno(depois, null).turno, null, 'é possível voltar a explorar sem turno');
  assert.equal(L.definirTurno(depois, 'noite').turno, 'tarde', 'turno desconhecido é ignorado');
});

test('cada interesse aparece uma vez só', () => {
  let e = com(null, 'capoeira', 'capoeira');
  assert.deepEqual(e.interesses, ['capoeira']);
  e = L.alternarInteresse(e, 'capoeira');
  assert.deepEqual(e.interesses, []);
  e = L.alternarInteresse(L.alternarInteresse(e, 'bale'), 'inventado');
  assert.deepEqual(e.interesses, ['bale']);
});

test('remover tira só o item escolhido e reiniciar limpa tudo', () => {
  const e = com('manha', 'bale', 'temas', 'recreacao');
  assert.deepEqual(L.removerInteresse(e, 'temas').interesses, ['bale', 'recreacao']);
  assert.equal(L.removerInteresse(e, 'temas').turno, 'manha');
  assert.deepEqual(L.reiniciar(), { turno: null, interesses: [] });
});

test('a contagem por planeta conta só as opções daquele planeta', () => {
  const e = com(null, 'bale', 'capoeira', 'refeicoes');
  assert.equal(L.contagemPorPlaneta(e, 'movimento'), 2);
  assert.equal(L.contagemPorPlaneta(e, 'sabores'), 1);
  assert.equal(L.contagemPorPlaneta(e, 'diversao'), 0);
  assert.equal(L.rotuloContagem(1), '1 escolhido');
  assert.equal(L.rotuloContagem(2), '2 escolhidos');
  assert.equal(L.rotuloContagem(0), '');
});

test('a cena do guia gera a mensagem esperada', () => {
  const e = com('manha', 'capoeira', 'refeicoes');
  assert.equal(L.montarMensagem(e),
    'Oi! Procuro contraturno à tarde. Tenho interesse em capoeira e queria saber como funciona o almoço. Podemos combinar uma visita?');
});

test('mensagem natural com zero, um ou vários itens', () => {
  assert.equal(L.montarMensagem(L.criarEstado()), L.MENSAGEM_VAZIA);
  assert.equal(L.montarMensagem(com('tarde')), 'Oi! Procuro contraturno de manhã. Podemos combinar uma visita?');
  assert.equal(L.montarMensagem(com(null, 'temas')),
    'Oi! Estou conhecendo o contraturno do Espaço Kids Viamão. Tenho interesse em ajuda com os temas. Podemos combinar uma visita?');
  assert.equal(L.montarMensagem(com('manha', 'acolhimento')),
    'Oi! Procuro contraturno à tarde. Queria saber como funciona o acolhimento. Podemos combinar uma visita?');
  assert.equal(L.montarMensagem(com('tarde', 'recreacao', 'bale', 'culinaria', 'nutricionista', 'acolhimento')),
    'Oi! Procuro contraturno de manhã. Tenho interesse em balé, oficina de culinária e recreação e queria saber como é o acompanhamento nutricional e como funciona o acolhimento. Podemos combinar uma visita?');
});

test('o rascunho segue as escolhas até a família editar', () => {
  const g1 = L.montarMensagem(com('manha', 'capoeira'));
  const g2 = L.montarMensagem(com('manha', 'capoeira', 'bale'));
  let r = L.criarRascunho(g1);
  r = L.sincronizarRascunho(r, g2);
  assert.equal(r.texto, g2);
  assert.equal(L.rascunhoDesatualizado(r, g2), false);

  r = L.editarRascunho(r, g2 + ' Somos de Viamão.', g2);
  assert.equal(r.editado, true);
  r = L.sincronizarRascunho(r, g1);
  assert.equal(r.texto, g2 + ' Somos de Viamão.', 'texto editado não é substituído sozinho');
  assert.equal(L.rascunhoDesatualizado(r, g1), true, 'oferece atualizar quando a seleção muda');

  r = L.manterRascunho(r, g1);
  assert.equal(L.rascunhoDesatualizado(r, g1), false, 'manter o texto esconde o aviso até a próxima mudança');
  assert.equal(L.rascunhoDesatualizado(r, g2), true);

  assert.equal(L.editarRascunho(r, g1, g1).editado, false, 'voltar ao texto gerado deixa de contar como edição');
});

test('link do WhatsApp sem telefone devolve exatamente a mensagem revisada', () => {
  const textos = [
    L.montarMensagem(com('manha', 'capoeira', 'refeicoes')),
    'Oi! Ação, coração & café? 100% #contraturno\nLinha nova: à tarde, ç, ã, é.',
  ];
  for (const t of textos) {
    const link = L.linkWhatsApp(t);
    assert.ok(link.startsWith('https://wa.me/?text='), 'sem número no endereço');
    assert.equal(new URL(link).pathname, '/');
    assert.equal(new URL(link).searchParams.get('text'), t);
    assert.equal(textoDoLink(link), t, 'codificado uma vez só');
  }
});

test('mensagem vazia bloqueia o link', () => {
  assert.equal(L.linkWhatsApp(''), null);
  assert.equal(L.linkWhatsApp('   \n '), null);
  assert.equal(L.mensagemValida('Oi'), true);
});

test('os dados têm ids únicos e só as atividades da fonte', () => {
  const ids = L.INTERESSES.map((i) => i.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(L.PLANETAS.length, 5);
  const nomes = L.INTERESSES.map((i) => i.nome.toLowerCase()).join(' ');
  for (const fora of ['inglês', 'violão', 'kickboxing', 'transporte', 'terapia']) assert.ok(!nomes.includes(fora), fora);
});

test('a comemoração acontece uma vez por conjunto de escolhas', () => {
  let e = L.criarEstado();
  // sem interesses: não comemora e acolhe quem quer só conhecer
  let r = L.entrarNaRevisao(null, e);
  assert.equal(r.comemorar, false);
  assert.equal(L.textoDaRevisao(e), L.TEXTO_SO_CONHECER);

  e = L.marcarInteresse(L.marcarInteresse(e, 'capoeira', true), 'refeicoes', true);
  r = L.entrarNaRevisao(r.chave, e);
  assert.equal(r.comemorar, true);
  assert.equal(L.textoDaRevisao(e), 'Missão cumprida! Agora é só revisar sua mensagem.');

  // voltar sem mudanças, trocar o turno ou marcar na outra ordem não repete
  assert.equal(L.entrarNaRevisao(r.chave, e).comemorar, false);
  assert.equal(L.entrarNaRevisao(r.chave, L.definirTurno(e, 'tarde')).comemorar, false);
  const outraOrdem = L.marcarInteresse(L.marcarInteresse(L.criarEstado(), 'refeicoes', true), 'capoeira', true);
  assert.equal(L.entrarNaRevisao(r.chave, outraOrdem).comemorar, false);

  // mudar o conjunto comemora de novo
  const mais = L.marcarInteresse(e, 'bale', true);
  const r2 = L.entrarNaRevisao(r.chave, mais);
  assert.equal(r2.comemorar, true);

  // remover tudo não apaga a lembrança; recomeçar (chave nula) libera a próxima
  assert.equal(L.entrarNaRevisao(r2.chave, L.reiniciar()).comemorar, false);
  assert.equal(L.entrarNaRevisao(null, mais).comemorar, true);
});
