// Regras puras da prévia Missão Contraturno (Espaço Kids Viamão).
// Sem DOM: o mapa, a lista e o resumo leem estes dados. Testes em tests/logica.test.js.
(function (raiz, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.MissaoContraturno = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Turno em que a criança estuda. O contraturno é sempre o inverso.
  // Não dizemos quais oficinas acontecem em cada turno: isso é confirmado com a equipe.
  const TURNOS = {
    manha: {
      id: 'manha',
      botao: 'De manhã',
      escola: 'Escola de manhã',
      contraturno: 'Contraturno à tarde',
      frase: 'à tarde',
      mapa: 'Vamos explorar a tarde',
      ceu: 'dourado',
    },
    tarde: {
      id: 'tarde',
      botao: 'À tarde',
      escola: 'Escola à tarde',
      contraturno: 'Contraturno de manhã',
      frase: 'de manhã',
      mapa: 'Vamos explorar a manhã',
      ceu: 'claro',
    },
  };
  const SEM_TURNO = { id: null, mapa: 'Explore o contraturno', ceu: 'noite' };

  // tipo "atividade" entra em "Tenho interesse em ..."; tipo "pergunta" entra em "queria saber ...".
  const PLANETAS = [
    {
      id: 'movimento',
      nome: 'Movimento',
      desenho: 'Fitas em órbita e berimbau',
      texto: 'Dançar, acompanhar o ritmo ou entrar na roda? Conheça as oficinas de movimento.',
      interesses: [
        { id: 'bale', nome: 'Balé', tipo: 'atividade', frase: 'balé' },
        { id: 'ritmos', nome: 'Ritmos', tipo: 'atividade', frase: 'ritmos' },
        { id: 'capoeira', nome: 'Capoeira', tipo: 'atividade', frase: 'capoeira' },
      ],
    },
    {
      id: 'sabores',
      nome: 'Sabores',
      desenho: 'Panela com nuvens de vapor',
      texto: 'Na oficina de culinária, a cozinha vira lugar de descoberta. O Espaço também divulga alimentação completa e acompanhamento nutricional.',
      interesses: [
        { id: 'culinaria', nome: 'Oficina de culinária', tipo: 'atividade', frase: 'oficina de culinária' },
        { id: 'refeicoes', nome: 'Refeições', dica: 'Perguntar como funciona o almoço', tipo: 'pergunta', frase: 'como funciona o almoço' },
        { id: 'nutricionista', nome: 'Nutricionista', dica: 'Perguntar sobre o acompanhamento nutricional', tipo: 'pergunta', frase: 'como é o acompanhamento nutricional' },
      ],
    },
    {
      id: 'conhecimento',
      nome: 'Conhecimento',
      desenho: 'Livro com páginas em forma de asas',
      texto: 'Tem tema de casa? A equipe oferece ajuda com as tarefas escolares.',
      interesses: [
        { id: 'temas', nome: 'Ajuda com os temas', tipo: 'atividade', frase: 'ajuda com os temas' },
      ],
    },
    {
      id: 'diversao',
      nome: 'Diversão',
      desenho: 'Bola saltando entre crateras',
      texto: 'Brincar com outras crianças também faz parte do contraturno.',
      interesses: [
        { id: 'recreacao', nome: 'Recreação', tipo: 'atividade', frase: 'recreação' },
      ],
    },
    {
      id: 'acolhimento',
      nome: 'Acolhimento',
      desenho: 'Duas pequenas luas de mãos dadas',
      texto: 'O Espaço Kids se apresenta como inclusivo. Converse com a equipe sobre a chegada e a adaptação à rotina.',
      interesses: [
        { id: 'acolhimento', nome: 'Como funciona o acolhimento', tipo: 'pergunta', frase: 'como funciona o acolhimento' },
      ],
    },
  ];

  const INTERESSES = [];
  PLANETAS.forEach((p) => p.interesses.forEach((i) => INTERESSES.push(Object.assign({ planeta: p.id }, i))));
  const ORDEM = INTERESSES.map((i) => i.id);

  const MENSAGEM_VAZIA = 'Oi! Gostaria de conhecer o Espaço Kids Viamão. Podemos combinar uma visita?';

  function planetaPorId(id) {
    return PLANETAS.find((p) => p.id === id) || null;
  }
  function interessePorId(id) {
    return INTERESSES.find((i) => i.id === id) || null;
  }
  function turnoPorId(id) {
    return TURNOS[id] || null;
  }
  function cenaDoTurno(id) {
    return TURNOS[id] || SEM_TURNO;
  }

  // ---- Estado (sempre devolve um objeto novo) ----
  function criarEstado() {
    return { turno: null, interesses: [] };
  }
  function ordenar(ids) {
    return ids.filter((id, i) => ORDEM.includes(id) && ids.indexOf(id) === i)
      .sort((a, b) => ORDEM.indexOf(a) - ORDEM.indexOf(b));
  }
  function definirTurno(estado, turno) {
    const t = turno === null || turno === undefined ? null : (TURNOS[turno] ? turno : estado.turno);
    return { turno: t, interesses: estado.interesses.slice() };
  }
  function marcarInteresse(estado, id, marcado) {
    if (!interessePorId(id)) return { turno: estado.turno, interesses: estado.interesses.slice() };
    const resto = estado.interesses.filter((x) => x !== id);
    return { turno: estado.turno, interesses: ordenar(marcado ? resto.concat(id) : resto) };
  }
  function alternarInteresse(estado, id) {
    return marcarInteresse(estado, id, !estado.interesses.includes(id));
  }
  function removerInteresse(estado, id) {
    return marcarInteresse(estado, id, false);
  }
  function reiniciar() {
    return criarEstado();
  }
  function contagemPorPlaneta(estado, planetaId) {
    const p = planetaPorId(planetaId);
    if (!p) return 0;
    return p.interesses.filter((i) => estado.interesses.includes(i.id)).length;
  }

  // ---- Textos ----
  function resumoTurno(turno) {
    const t = TURNOS[turno];
    return t ? `${t.escola} · ${t.contraturno}` : 'Turno da escola ainda não escolhido';
  }
  function rotuloContagem(n) {
    if (!n) return '';
    return n === 1 ? '1 escolhido' : `${n} escolhidos`;
  }
  function juntar(lista) {
    if (lista.length <= 1) return lista.join('');
    return `${lista.slice(0, -1).join(', ')} e ${lista[lista.length - 1]}`;
  }

  function montarMensagem(estado) {
    const t = TURNOS[estado.turno];
    const itens = ordenar(estado.interesses).map(interessePorId);
    const atividades = itens.filter((i) => i.tipo === 'atividade').map((i) => i.frase);
    const perguntas = itens.filter((i) => i.tipo === 'pergunta').map((i) => i.frase);
    if (!t && !itens.length) return MENSAGEM_VAZIA;

    const partes = ['Oi!'];
    partes.push(t ? `Procuro contraturno ${t.frase}.` : 'Estou conhecendo o contraturno do Espaço Kids Viamão.');
    if (atividades.length && perguntas.length) {
      partes.push(`Tenho interesse em ${juntar(atividades)} e queria saber ${juntar(perguntas)}.`);
    } else if (atividades.length) {
      partes.push(`Tenho interesse em ${juntar(atividades)}.`);
    } else if (perguntas.length) {
      partes.push(`Queria saber ${juntar(perguntas)}.`);
    }
    partes.push('Podemos combinar uma visita?');
    return partes.join(' ');
  }

  // ---- Rascunho da mensagem (fica só na memória da página) ----
  // texto: o que está na caixa; editado: a família mudou o texto; base: mensagem gerada quando editou.
  function criarRascunho(gerada) {
    return { texto: gerada, editado: false, base: gerada };
  }
  function sincronizarRascunho(r, gerada) {
    return r.editado ? Object.assign({}, r) : criarRascunho(gerada);
  }
  function editarRascunho(r, texto, gerada) {
    if (texto === gerada) return criarRascunho(gerada);
    return { texto, editado: true, base: r.editado ? r.base : gerada };
  }
  function rascunhoDesatualizado(r, gerada) {
    return r.editado && r.base !== gerada;
  }
  function manterRascunho(r, gerada) {
    return { texto: r.texto, editado: r.editado, base: gerada };
  }

  function mensagemValida(texto) {
    return typeof texto === 'string' && texto.trim().length > 0;
  }
  // Demonstração: sem destinatário. A família escolhe o contato no WhatsApp.
  function linkWhatsApp(texto) {
    if (!mensagemValida(texto)) return null;
    return 'https://wa.me/?text=' + encodeURIComponent(texto);
  }

  // ---- Comemoração da missão ----
  // Uma vez por conjunto de escolhas: a chave muda só quando os interesses mudam.
  const TEXTO_MISSAO_CUMPRIDA = 'Missão cumprida! Agora é só revisar sua mensagem.';
  const TEXTO_SO_CONHECER = 'Quer só conhecer o espaço? Tudo bem: a mensagem já pede uma visita.';
  function chaveCelebracao(estado) {
    const itens = ordenar(estado.interesses);
    return itens.length ? itens.join('+') : null;
  }
  // Ao entrar na revisão: devolve se comemora e a chave que passa a valer.
  function entrarNaRevisao(jaComemorada, estado) {
    const chave = chaveCelebracao(estado);
    return { comemorar: chave !== null && chave !== jaComemorada, chave: chave === null ? jaComemorada : chave };
  }
  function textoDaRevisao(estado) {
    return estado.interesses.length ? TEXTO_MISSAO_CUMPRIDA : TEXTO_SO_CONHECER;
  }

  return {
    TURNOS, SEM_TURNO, PLANETAS, INTERESSES, MENSAGEM_VAZIA,
    planetaPorId, interessePorId, turnoPorId, cenaDoTurno,
    criarEstado, definirTurno, marcarInteresse, alternarInteresse, removerInteresse, reiniciar, contagemPorPlaneta,
    resumoTurno, rotuloContagem, montarMensagem,
    criarRascunho, sincronizarRascunho, editarRascunho, rascunhoDesatualizado, manterRascunho,
    mensagemValida, linkWhatsApp,
    TEXTO_MISSAO_CUMPRIDA, TEXTO_SO_CONHECER, chaveCelebracao, entrarNaRevisao, textoDaRevisao,
  };
});
