// Regras puras da prévia da Rublesque Climatização. Sem DOM: testadas em tests/logica.test.js.
// Valores em centavos para não errar conta com vírgula.
(function (raiz, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.Rublesque = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const FUSO = 'America/Sao_Paulo';

  // Único WhatsApp do Ricardo no site, definido por Marcos em 07/12/2026.
  const WHATSAPP = '5551996016834';

  // Preço de cada serviço DEPOIS da oferta. O Ricardo cobrava R$ 179 até 07/12/2026;
  // a página só mostra R$ 249 como preço futuro ("a partir de 21/12"), nunca como "de",
  // porque nunca foi praticado. ⚠ Só publicar se ele realmente for cobrar R$ 249 depois.
  const SERVICOS = {
    higienizacao: { nome: 'Higienização de split', centavos: 24900 },
    instalacao: { nome: 'Instalação de split', centavos: 79790 },
  };

  // Oferta pedida por Marcos em 07/12/2026. Vale até o fim do dia 20/12 no horário de Brasília.
  const PROMO = {
    nome: 'Black Friday Natalina',
    servico: 'higienizacao',
    centavos: 17900,
    ultimoDia: '2026-12-20',
    fim: Date.parse('2026-12-20T23:59:59.999-03:00'),
  };

  const SINAIS = {
    cheiro: 'Cheiro de mofo ou de guardado',
    gela: 'Está gelando menos',
    pinga: 'Está pingando',
    alergia: 'Tem gente com rinite ou alergia em casa',
    tempo: 'Faz mais de um ano que não limpa',
  };

  const QTD_MIN = 1;
  const QTD_MAX = 6;

  function formatarReais(centavos) {
    const c = Math.round(centavos);
    const inteiro = c % 100 === 0;
    return 'R$ ' + (c / 100).toLocaleString('pt-BR', {
      minimumFractionDigits: inteiro ? 0 : 2,
      maximumFractionDigits: inteiro ? 0 : 2,
    });
  }

  // Data do calendário em Porto Alegre, no formato AAAA-MM-DD.
  function diaLocal(data) {
    return new Intl.DateTimeFormat('en-CA', { timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit' }).format(data);
  }

  function promoAtiva(data = new Date()) {
    return data.getTime() <= PROMO.fim;
  }

  // Texto de prazo da oferta, sempre a partir da data real (nada de contador inventado).
  function prazoPromo(data = new Date()) {
    if (!promoAtiva(data)) return null;
    const dias = Math.round((Date.parse(PROMO.ultimoDia) - Date.parse(diaLocal(data))) / 86400000);
    if (dias <= 0) return { dias: 0, texto: 'Último dia da oferta' };
    if (dias === 1) return { dias, texto: 'A oferta termina amanhã' };
    return { dias, texto: `Faltam ${dias} dias para acabar` };
  }

  // Contador até o fim da oferta (23h59min59s de 20/12 em Brasília). null quando acabou.
  function tempoRestante(data = new Date()) {
    const ms = PROMO.fim - data.getTime();
    if (ms < 0) return null;
    const total = Math.floor(ms / 1000);
    return {
      dias: Math.floor(total / 86400),
      horas: Math.floor((total % 86400) / 3600),
      minutos: Math.floor((total % 3600) / 60),
      segundos: total % 60,
    };
  }

  function precoServico(servico, data = new Date()) {
    const s = SERVICOS[servico];
    if (!s) return null;
    if (servico === PROMO.servico && promoAtiva(data)) {
      return { centavos: PROMO.centavos, depoisCentavos: s.centavos, promo: true };
    }
    return { centavos: s.centavos, depoisCentavos: null, promo: false };
  }

  function limitarQuantidade(n) {
    const v = Math.floor(Number(n));
    if (!Number.isFinite(v)) return QTD_MIN;
    return Math.min(QTD_MAX, Math.max(QTD_MIN, v));
  }

  function limparTexto(t, max = 60) {
    return String(t || '').replace(/\s+/g, ' ').trim().slice(0, max);
  }

  // Monta o resumo do assistente e a mensagem pronta para o WhatsApp.
  function montarOrcamento({ servico, quantidade = 1, sinais = [], bairro = '', data = new Date() } = {}) {
    const s = SERVICOS[servico];
    if (!s) return null;
    const preco = precoServico(servico, data);
    const qtd = limitarQuantidade(quantidade);
    const sinaisValidos = servico === 'higienizacao' ? [...new Set(sinais)].filter((k) => SINAIS[k]) : [];
    const local = limparTexto(bairro);
    const total = preco.centavos * qtd;

    const plural = qtd > 1;
    const qual = servico === 'higienizacao'
      ? `${qtd} ${plural ? 'aparelhos' : 'aparelho'}`
      : `${qtd} ${plural ? 'aparelhos para instalar' : 'aparelho para instalar'}`;

    const linhas = [
      'Oi, Ricardo! Vi o site da Rublesque Climatização.',
      `Quero orçamento de ${s.nome.toLowerCase()}: ${qual}.`,
    ];
    if (preco.promo) linhas.push(`Quero aproveitar a ${PROMO.nome} (${formatarReais(preco.centavos)}).`);
    if (sinaisValidos.length) {
      linhas.push(`O que eu noto: ${sinaisValidos.map((k) => SINAIS[k].toLowerCase()).join('; ')}.`);
    }
    linhas.push(local ? `Bairro: ${local}, Porto Alegre.` : 'Sou de Porto Alegre.');
    linhas.push('Qual o melhor dia pra ti?');

    return {
      servico,
      nome: s.nome,
      quantidade: qtd,
      promo: preco.promo,
      total,
      totalTexto: formatarReais(total),
      depoisTotalTexto: preco.promo ? formatarReais(preco.depoisCentavos * qtd) : null,
      detalhe: `${qtd} × ${formatarReais(preco.centavos)}`,
      sinais: sinaisValidos,
      mensagem: linhas.join('\n'),
    };
  }

  function linkWhats(texto) {
    const base = `https://wa.me/${WHATSAPP}`;
    return texto ? `${base}?text=${encodeURIComponent(texto)}` : base;
  }

  return {
    WHATSAPP, SERVICOS, PROMO, SINAIS, QTD_MIN, QTD_MAX,
    formatarReais, promoAtiva, prazoPromo, tempoRestante, precoServico, limitarQuantidade, montarOrcamento, linkWhats,
  };
});
