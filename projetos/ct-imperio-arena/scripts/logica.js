// Regras puras do conceito "A arena" da CT Império Fitness. Sem DOM: testadas em tests/logica.test.js.
(function (raiz, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.Arena = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const FUSO = 'America/Sao_Paulo';
  // Número pintado na fachada (vídeo do tour). O site atual usa 555196474166, sem o 9: confirmar com a academia.
  const WHATSAPP = '5551996474166';

  // Horário do site atual (atualizado em 21/08/2026): Seg a Sex 6h às 23h · Sáb 9h às 16h · Feriados 9h às 14h.
  const HORARIOS = { 0: null, 1: [360, 1380], 2: [360, 1380], 3: [360, 1380], 4: [360, 1380], 5: [360, 1380], 6: [540, 960] };
  const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const DIA_SEMANA = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  // Planos e preços do site atual (21/08/2026). Conferir com a academia antes de mostrar.
  const PLANOS = {
    bronze: {
      nome: 'Bronze',
      inclui: ['Musculação livre', 'App do aluno', 'Troca de treino', '1ª avaliação física gratuita'],
      precos: { mensal: { parcelas: 1, valor: 129.9 } },
    },
    silver: {
      nome: 'Silver',
      inclui: ['Musculação livre', 'Trancamento de matrícula', 'App do aluno', 'Troca de treino', '1ª avaliação física gratuita'],
      precos: { semestral: { parcelas: 6, valor: 104.9 }, anual: { parcelas: 12, valor: 89.9 } },
    },
    gold: {
      nome: 'Gold',
      inclui: ['Musculação livre', 'Aulas coletivas', 'Trancamento de matrícula', 'App do aluno', 'Troca de treino', '2 avaliações físicas gratuitas'],
      precos: { mensal: { parcelas: 1, valor: 139.9 }, semestral: { parcelas: 6, valor: 124.9 }, anual: { parcelas: 12, valor: 109.9 } },
    },
  };
  const PERIODOS = { mensal: 'Mensal', semestral: 'Semestral', anual: 'Anual' };

  const OBJETIVOS = {
    emagrecer: { nome: 'Emagrecer', frase: 'perder peso com constância' },
    massa: { nome: 'Ganhar massa', frase: 'ganhar massa muscular' },
    condicionamento: { nome: 'Condicionamento', frase: 'ter mais fôlego e disposição' },
    saude: { nome: 'Saúde e qualidade de vida', frase: 'cuidar da saúde' },
  };
  const TURNOS = {
    manha: { nome: 'Manhã', faixa: [360, 720] },
    tarde: { nome: 'Tarde', faixa: [720, 1080] },
    noite: { nome: 'Noite', faixa: [1080, 1380] },
  };

  function horaLocal(data) {
    const partes = new Intl.DateTimeFormat('en-US', {
      timeZone: FUSO, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(data);
    const pega = (t) => partes.find((p) => p.type === t).value;
    return { dia: DIA_SEMANA[pega('weekday')], min: Number(pega('hour')) * 60 + Number(pega('minute')) };
  }

  function formatarHora(min) {
    const h = Math.floor(min / 60);
    const m = min % 60;
    return m ? `${h}h${String(m).padStart(2, '0')}` : `${h}h`;
  }

  function statusAcademia(data) {
    const { dia, min } = horaLocal(data);
    const hoje = HORARIOS[dia];
    if (hoje && min >= hoje[0] && min < hoje[1]) {
      return { aberto: true, texto: `Aberto agora · até ${formatarHora(hoje[1])}` };
    }
    if (hoje && min < hoje[0]) return { aberto: false, texto: `Fechado · abre hoje às ${formatarHora(hoje[0])}` };
    for (let i = 1; i <= 7; i++) {
      const d = (dia + i) % 7;
      if (HORARIOS[d]) {
        const quando = i === 1 ? 'amanhã' : DIAS[d];
        return { aberto: false, texto: `Fechado · abre ${quando} às ${formatarHora(HORARIOS[d][0])}` };
      }
    }
    return { aberto: false, texto: 'Fechado' };
  }

  function moeda(v) {
    return 'R$ ' + v.toFixed(2).replace('.', ',');
  }

  function oferta(plano, periodo) {
    const p = PLANOS[plano];
    const preco = p && p.precos[periodo];
    if (!preco) return null;
    const texto = preco.parcelas > 1 ? `${preco.parcelas}x ${moeda(preco.valor)}` : `${moeda(preco.valor)} por mês`;
    return { plano, periodo, nome: p.nome, rotulo: `${p.nome} ${PERIODOS[periodo].toLowerCase()}`, porMes: preco.valor, texto, inclui: p.inclui };
  }

  // Resultado em três níveis: principal, mais em conta e para ir além.
  function recomendar({ coletivas, compromisso }) {
    if (compromisso === 'wellhub') return { wellhub: true };
    if (!PERIODOS[compromisso]) return null;
    let principal;
    let emConta = null;
    let alem = null;
    if (coletivas) {
      principal = oferta('gold', compromisso);
      emConta = compromisso === 'mensal' ? oferta('bronze', 'mensal') : oferta('silver', compromisso);
    } else if (compromisso === 'mensal') {
      principal = oferta('bronze', 'mensal');
      alem = oferta('gold', 'mensal');
    } else {
      principal = oferta('silver', compromisso);
      if (compromisso === 'semestral') emConta = oferta('silver', 'anual');
      alem = oferta('gold', compromisso);
    }
    const diferenca = (a, b) => (a && b ? Math.round((a.porMes - b.porMes) * 100) / 100 : null);
    if (emConta) emConta.economia = diferenca(principal, emConta);
    if (alem) alem.acrescimo = diferenca(alem, principal);
    return { principal, emConta, alem };
  }

  // Confere se o turno escolhido existe no dia escolhido.
  function turnoNoDia(dia, turno) {
    const h = HORARIOS[dia];
    const t = TURNOS[turno];
    if (!t) return { ok: false, texto: 'Escolha um turno.' };
    if (!h) return { ok: false, texto: `A academia não abre no ${DIAS[dia]}.` };
    const ini = Math.max(h[0], t.faixa[0]);
    const fim = Math.min(h[1], t.faixa[1]);
    if (ini >= fim) {
      return { ok: false, texto: `No ${DIAS[dia]} a academia funciona das ${formatarHora(h[0])} às ${formatarHora(h[1])}.` };
    }
    return { ok: true, texto: `${DIAS[dia][0].toUpperCase() + DIAS[dia].slice(1)}, ${t.nome.toLowerCase()}: aberto das ${formatarHora(ini)} às ${formatarHora(fim)}.` };
  }

  function linkWhatsApp(texto) {
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
  }

  function mensagemAula({ nome, objetivo, coletivas, compromisso, dia, turno }) {
    const linhas = ['Olá, CT Império! Quero agendar uma aula experimental.'];
    if (nome && nome.trim()) linhas.push(`Nome: ${nome.trim()}`);
    if (OBJETIVOS[objetivo]) linhas.push(`Objetivo: ${OBJETIVOS[objetivo].nome}`);
    if (HORARIOS[dia] !== undefined && TURNOS[turno]) linhas.push(`Melhor dia: ${DIAS[dia]}, de ${TURNOS[turno].nome.toLowerCase()}`);
    if (coletivas !== undefined) linhas.push(`Aulas coletivas: ${coletivas ? 'tenho interesse' : 'só musculação'}`);
    const r = recomendar({ coletivas, compromisso });
    if (r && r.wellhub) linhas.push('Uso Wellhub (Gympass).');
    else if (r && r.principal) linhas.push(`Plano que me interessou: ${r.principal.rotulo} (${r.principal.texto})`);
    return linhas.join('\n');
  }

  function mensagemPlano(plano, periodo) {
    const o = oferta(plano, periodo);
    if (!o) return 'Olá, CT Império! Quero saber mais sobre os planos.';
    return `Olá, CT Império! Quero saber mais sobre o plano ${o.rotulo} (${o.texto}).`;
  }

  return {
    FUSO, WHATSAPP, HORARIOS, DIAS, PLANOS, PERIODOS, OBJETIVOS, TURNOS,
    horaLocal, formatarHora, statusAcademia, moeda, oferta, recomendar, turnoNoDia,
    linkWhatsApp, mensagemAula, mensagemPlano,
  };
});
