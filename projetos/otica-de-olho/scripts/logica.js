// Regras puras da prévia da Ótica D'Olho. Sem DOM: testadas em tests/logica.test.js.
(function (raiz, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.OticaDeOlho = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const FUSO = 'America/Sao_Paulo';
  const WHATSAPP = '5551998667380';
  const MINUTOS_PREPARO = 60;

  // Horário publicado no Instagram: Seg–Sex 9h às 18h30 · Sáb 9h às 17h.
  const HORARIOS = { 0: null, 1: [540, 1110], 2: [540, 1110], 3: [540, 1110], 4: [540, 1110], 5: [540, 1110], 6: [540, 1020] };
  const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const DIA_SEMANA = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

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

  function proximaAbertura(dia, min) {
    const hoje = HORARIOS[dia];
    if (hoje && min < hoje[0]) return { quando: 'hoje', dia, abre: hoje[0] };
    for (let i = 1; i <= 7; i += 1) {
      const d = (dia + i) % 7;
      if (HORARIOS[d]) return { quando: i === 1 ? 'amanhã' : DIAS[d], dia: d, abre: HORARIOS[d][0] };
    }
    return null;
  }

  function statusLoja(data = new Date()) {
    const { dia, min } = horaLocal(data);
    const h = HORARIOS[dia];
    if (h && min >= h[0] && min < h[1]) {
      return { aberto: true, fecha: h[1], texto: `Aberto agora · até ${formatarHora(h[1])}` };
    }
    const p = proximaAbertura(dia, min);
    return { aberto: false, texto: `Fechado · abre ${p.quando} às ${formatarHora(p.abre)}`, proxima: p };
  }

  const arredonda5 = (min) => Math.ceil(min / 5) * 5;

  // "Chegando agora, pronto por volta de..." — sempre condicionado à grade de lentes disponível.
  function prontoAte(data = new Date()) {
    const { dia, min } = horaLocal(data);
    const h = HORARIOS[dia];
    if (h && min >= h[0] && min < h[1]) {
      const pronto = arredonda5(min + MINUTOS_PREPARO);
      if (pronto <= h[1]) {
        return { hoje: true, hora: formatarHora(pronto), chegarAte: formatarHora(h[1] - MINUTOS_PREPARO),
          texto: `Chegando agora com a receita, seu óculos pode ficar pronto por volta das ${formatarHora(pronto)}.` };
      }
      const p = proximaAbertura(dia, h[1]);
      return { hoje: false, hora: formatarHora(p.abre + MINUTOS_PREPARO),
        texto: `Hoje a loja fecha às ${formatarHora(h[1])}. Escolhendo agora, a retirada pode ficar para ${p.quando} a partir das ${formatarHora(p.abre + MINUTOS_PREPARO)}.` };
    }
    const p = proximaAbertura(dia, min);
    return { hoje: false, hora: formatarHora(p.abre + MINUTOS_PREPARO),
      texto: `Chegando ${p.quando} na abertura (${formatarHora(p.abre)}), seu óculos pode ficar pronto por volta das ${formatarHora(p.abre + MINUTOS_PREPARO)}.` };
  }

  // ---------- Assistente de lente ----------
  const PERFIS = {
    crianca: 'Criança ou adolescente',
    adulto: 'Adulto até 40 anos',
    '40mais': 'Mais de 40 anos',
  };
  const USOS = {
    telas: 'Fico muito no celular ou computador',
    sol: 'Passo bastante tempo no sol',
    dirigir: 'Dirijo, principalmente à noite',
    perto: 'Tenho dificuldade para ler de perto',
  };

  function recomendarLente({ perfil, usos = [] } = {}) {
    if (!PERFIS[perfil]) return null;
    const tem = (u) => usos.includes(u);
    let base;
    if (perfil === '40mais') {
      base = { id: 'multifocal', nome: 'Lente multifocal',
        texto: 'Um óculos só para enxergar longe, no meio e de perto, sem ficar tirando e colocando. A tecnologia da lente muda o conforto da adaptação, e a equipe explica as diferenças de cada opção.' };
    } else {
      base = { id: 'visao-simples', nome: 'Lente de visão simples',
        texto: 'Corrige um único foco, conforme a sua receita. É a lente do dia a dia, para longe ou para perto.' };
    }
    if (perfil === '40mais' && !tem('perto')) {
      base.texto = 'Depois dos 40, é comum a leitura de perto começar a cansar. Se a sua receita tem "adição", a multifocal resolve longe e perto num óculos só. Sem adição, a visão simples atende.';
    }
    if (perfil === 'adulto' && tem('perto')) {
      base = { id: 'visao-simples', nome: 'Lente de visão simples',
        texto: 'Se a dificuldade é só de perto, uma lente de visão simples para leitura costuma resolver. Vale confirmar no exame se é isso mesmo.' };
    }

    const tratamentos = [{ id: 'antirreflexo', nome: 'Antirreflexo',
      texto: tem('dirigir') ? 'Diminui o reflexo dos faróis e das luzes à noite.' : 'Deixa a lente mais limpa visualmente e diminui reflexos.' }];
    if (tem('telas')) tratamentos.push({ id: 'filtro-azul', nome: 'Filtro de luz azul', texto: 'Para quem passa horas em celular, computador, TV e tablet.' });
    if (tem('sol')) tratamentos.push({ id: 'fotossensivel', nome: 'Fotossensível', texto: 'Escurece no sol e volta a ficar clara em ambientes internos: dois óculos em um.' });

    const extra = perfil === 'crianca'
      ? { id: 'controle-miopia', nome: 'Controle da miopia',
        texto: 'Se a miopia da criança está aumentando, existem lentes feitas para desacelerar a progressão, como a Essilor Stellest. A indicação vem do oftalmologista.' }
      : null;

    const rapido = base.id === 'visao-simples';
    const prazo = rapido
      ? { rapido: true, texto: tem('sol')
        ? 'Visão simples pode ficar pronta em até 1 hora. Confirme se a fotossensível do seu grau está na grade de pronta entrega.'
        : 'Pode ficar pronto em até 1 hora, se a lente do seu grau estiver na grade disponível.' }
      : { rapido: false, texto: 'Multifocal é feita sob medida: a loja informa o prazo certinho.' };

    return { perfil, usos: usos.filter((u) => USOS[u]), base, tratamentos, extra, prazo };
  }

  // ---------- Leitor de receita ----------
  function lerNumero(valor) {
    if (valor === undefined || valor === null) return 0;
    const t = String(valor).trim().toLowerCase().replace(/\s+/g, '').replace(',', '.');
    if (t === '' || t === 'pl' || t === 'plano' || t === '0') return 0;
    if (!/^[+-]?\d{1,2}(\.\d{1,2})?$/.test(t)) return NaN;
    return Number(t);
  }

  function intensidade(valor) {
    const v = Math.abs(valor);
    if (v === 0) return null;
    if (v <= 3) return 'leve';
    if (v <= 6) return 'moderado';
    return 'alto';
  }

  function lerReceita({ od = {}, oe = {}, adicao } = {}) {
    const erros = [];
    const olhos = {};
    for (const [lado, nome, dados] of [['od', 'olho direito', od], ['oe', 'olho esquerdo', oe]]) {
      const esf = lerNumero(dados.esf);
      const cil = lerNumero(dados.cil);
      if (Number.isNaN(esf) || Math.abs(esf) > 20) erros.push(`Esférico do ${nome}: use um número como -1,25 ou +2,00.`);
      if (Number.isNaN(cil) || Math.abs(cil) > 8) erros.push(`Cilíndrico do ${nome}: use um número como -0,75.`);
      olhos[lado] = { nome, esf, cil };
    }
    const ad = lerNumero(adicao);
    if (Number.isNaN(ad) || ad < 0 || ad > 4) erros.push('Adição: use um número positivo, como +1,50.');
    if (erros.length) return { valido: false, erros, itens: [] };

    const vazio = ['od', 'oe'].every((l) => olhos[l].esf === 0 && olhos[l].cil === 0) && ad === 0;
    if (vazio) return { valido: false, erros: [], itens: [], vazio: true };

    const juntar = (lados) => lados.map((l) => olhos[l].nome).join(' e ');
    const onde = (filtro) => ['od', 'oe'].filter((l) => filtro(olhos[l]));
    const itens = [];

    const miopes = onde((o) => o.esf < 0);
    if (miopes.length) {
      const pior = Math.min(...miopes.map((l) => olhos[l].esf));
      itens.push({ id: 'miopia', titulo: 'Miopia', grau: intensidade(pior),
        texto: `Sinal negativo no esférico (${juntar(miopes)}): dificuldade para enxergar de longe, como placas e a TV.` });
    }
    const hiper = onde((o) => o.esf > 0);
    if (hiper.length) {
      const pior = Math.max(...hiper.map((l) => olhos[l].esf));
      itens.push({ id: 'hipermetropia', titulo: 'Hipermetropia', grau: intensidade(pior),
        texto: `Sinal positivo no esférico (${juntar(hiper)}): o olho faz mais esforço para focar, principalmente de perto.` });
    }
    const astig = onde((o) => o.cil !== 0);
    if (astig.length) {
      const pior = Math.max(...astig.map((l) => Math.abs(olhos[l].cil)));
      itens.push({ id: 'astigmatismo', titulo: 'Astigmatismo', grau: intensidade(pior),
        texto: `Há valor no cilíndrico (${juntar(astig)}): a imagem pode ficar distorcida ou "esticada". O eixo diz a direção dessa correção.` });
    }
    if (ad > 0) {
      itens.push({ id: 'presbiopia', titulo: 'Presbiopia (vista cansada)', grau: null,
        texto: 'A adição é o reforço para enxergar de perto. Com ela, dá para fazer óculos de leitura ou multifocal.' });
    }

    const maiorGrau = Math.max(...['od', 'oe'].map((l) => Math.max(Math.abs(olhos[l].esf), Math.abs(olhos[l].esf + olhos[l].cil))));
    const lenteFina = maiorGrau >= 4;
    return { valido: true, erros: [], itens, olhos, adicao: ad, lenteFina, multifocal: ad > 0 };
  }

  // ---------- Armação por formato de rosto ----------
  const ARMACOES = {
    retangular: 'Retangular',
    quadrada: 'Quadrada',
    redonda: 'Redonda',
    gatinho: 'Gatinho',
    aviador: 'Aviador',
    oval: 'Oval',
  };
  const ROSTOS = {
    oval: { nome: 'Oval', dica: 'Rosto equilibrado: quase tudo combina. Vale ousar no tamanho e na cor.', armacoes: ['quadrada', 'aviador', 'gatinho', 'retangular'] },
    redondo: { nome: 'Redondo', dica: 'Linhas retas e ângulos alongam o rosto e dão mais definição.', armacoes: ['retangular', 'quadrada', 'gatinho'] },
    quadrado: { nome: 'Quadrado', dica: 'Curvas suavizam o maxilar marcado.', armacoes: ['redonda', 'oval', 'aviador'] },
    coracao: { nome: 'Coração', dica: 'Testa mais larga que o queixo: armações leves e mais largas embaixo equilibram.', armacoes: ['aviador', 'redonda', 'oval'] },
  };

  // ---------- Catálogo de armações (MODELOS DE EXEMPLO gerados por IA, não são produtos da loja) ----------
  const PUBLICOS = { feminino: 'Feminino', masculino: 'Masculino', infantil: 'Infantil' };
  const FILTROS_ARMACAO = { todas: 'Todas', feminino: 'Feminino', masculino: 'Masculino', infantil: 'Infantil', sol: 'Óculos de sol' };
  const A = (id, nome, formato, publico, material, tipo = 'grau') => ({ id, nome, formato, publico, material, tipo });
  const UNI = ['feminino', 'masculino'];
  const CATALOGO_ARMACOES = [
    A('gatinho-vinho', 'Gatinho vinho', 'gatinho', ['feminino'], 'Acetato vinho translúcido'),
    A('redonda-dourada', 'Redonda dourada', 'redonda', UNI, 'Metal fino dourado'),
    A('oval-rose', 'Oval rosé', 'oval', ['feminino'], 'Acetato rosé translúcido'),
    A('quadrada-nude', 'Quadrada nude', 'quadrada', ['feminino'], 'Acetato nude'),
    A('retangular-preta', 'Retangular preta', 'retangular', ['masculino'], 'Acetato preto fosco'),
    A('quadrada-tartaruga', 'Quadrada tartaruga', 'quadrada', ['masculino'], 'Acetato tartaruga'),
    A('aviador-grafite', 'Aviador grafite', 'aviador', ['masculino'], 'Metal grafite, ponte dupla'),
    A('retangular-meio-aro', 'Meio aro azul-marinho', 'retangular', ['masculino'], 'Metal com fio de nylon'),
    A('redonda-cristal', 'Redonda cristal', 'redonda', UNI, 'Acetato transparente'),
    A('quadrada-verde', 'Quadrada verde-petróleo', 'quadrada', UNI, 'Acetato verde-petróleo'),
    A('oval-prateada', 'Oval prateada', 'oval', UNI, 'Metal fino prateado'),
    A('infantil-azul', 'Infantil flexível azul', 'retangular', ['infantil'], 'Material flexível e resistente'),
    A('infantil-rosa', 'Infantil redonda rosa', 'redonda', ['infantil'], 'Acetato rosa-claro'),
    A('sol-aviador', 'Sol aviador dourado', 'aviador', UNI, 'Metal dourado, lente verde', 'sol'),
    A('sol-gatinho', 'Sol gatinho preto', 'gatinho', ['feminino'], 'Acetato preto, lente degradê', 'sol'),
    A('sol-quadrada', 'Sol quadrada tartaruga', 'quadrada', UNI, 'Acetato tartaruga, lente marrom', 'sol'),
  ];
  const armacaoPorId = (id) => CATALOGO_ARMACOES.find((a) => a.id === id) || null;
  function rotuloPublico(a) {
    if (a.publico.includes('infantil')) return 'Infantil';
    return a.publico.length > 1 ? 'Unissex' : PUBLICOS[a.publico[0]];
  }
  // Rostos com que o formato da armação combina (mesma regra do provador).
  function rostosDoFormato(formato) {
    return Object.keys(ROSTOS).filter((r) => ROSTOS[r].armacoes.includes(formato));
  }
  // filtro: todas | feminino | masculino | infantil | sol. rosto: chave de ROSTOS (opcional).
  function filtrarArmacoes({ filtro = 'todas', rosto = '' } = {}) {
    return CATALOGO_ARMACOES.filter((a) => {
      if (filtro === 'sol' && a.tipo !== 'sol') return false;
      if (PUBLICOS[filtro] && !a.publico.includes(filtro)) return false;
      if (ROSTOS[rosto] && !ROSTOS[rosto].armacoes.includes(a.formato)) return false;
      return true;
    });
  }
  function mensagemModeloArmacao(id) {
    const a = armacaoPorId(id);
    if (!a) return "Olá, Ótica D'Olho! Quero ver armações na loja.";
    return `Olá, Ótica D'Olho! Vi no site um modelo ${a.tipo === 'sol' ? 'de óculos de sol' : 'de armação'} parecido com "${a.nome}" (${ARMACOES[a.formato].toLowerCase()}, ${a.material.toLowerCase()}). Vocês têm algo assim? Pode me mandar fotos e valores?`;
  }

  // ---------- WhatsApp ----------
  function linkWhatsApp(texto) {
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
  }

  function mensagemLente(rec) {
    if (!rec) return 'Olá, Ótica D\'Olho! Quero ajuda para escolher minhas lentes.';
    const trat = rec.tratamentos.map((t) => t.nome.toLowerCase()).join(', ');
    return [
      'Olá, Ótica D\'Olho! Fiz o teste de lente no site.',
      `Perfil: ${PERFIS[rec.perfil]}.`,
      rec.usos.length ? `Rotina: ${rec.usos.map((u) => USOS[u].toLowerCase()).join('; ')}.` : null,
      `Sugestão: ${rec.base.nome.toLowerCase()} com ${trat}.`,
      'Podem me passar um orçamento?',
    ].filter(Boolean).join('\n');
  }

  function mensagemReceita(res) {
    if (!res || !res.valido) return 'Olá, Ótica D\'Olho! Quero um orçamento de óculos com a minha receita.';
    const fmt = (n) => (n > 0 ? `+${n.toFixed(2)}` : n.toFixed(2)).replace('.', ',');
    const linha = (o) => `${o.nome}: esf ${fmt(o.esf)} / cil ${fmt(o.cil)}`;
    return [
      'Olá, Ótica D\'Olho! Quero um orçamento com a minha receita:',
      linha(res.olhos.od),
      linha(res.olhos.oe),
      res.adicao ? `Adição: ${fmt(res.adicao)}` : null,
      'Fica pronto em 1 hora?',
    ].filter(Boolean).join('\n');
  }

  function mensagemArmacao(rosto, armacao) {
    const r = ROSTOS[rosto];
    const a = ARMACOES[armacao];
    if (!r || !a) return 'Olá, Ótica D\'Olho! Quero ver armações na loja.';
    return `Olá, Ótica D'Olho! Meu rosto é ${r.nome.toLowerCase()} e gostei das armações estilo ${a.toLowerCase()}. Quais modelos vocês têm?`;
  }

  return {
    FUSO, WHATSAPP, HORARIOS, PERFIS, USOS, ARMACOES, ROSTOS,
    PUBLICOS, FILTROS_ARMACAO, CATALOGO_ARMACOES, armacaoPorId, rotuloPublico, rostosDoFormato, filtrarArmacoes, mensagemModeloArmacao,
    horaLocal, formatarHora, statusLoja, prontoAte,
    recomendarLente, lerNumero, lerReceita,
    linkWhatsApp, mensagemLente, mensagemReceita, mensagemArmacao,
  };
});
