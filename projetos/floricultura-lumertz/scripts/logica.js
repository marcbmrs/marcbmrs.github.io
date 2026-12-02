/* Regras puras, sem DOM. Testadas em tests/logica.test.js */
(function (raiz, fabrica) {
  const l = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = l;
  else raiz.LumertzLogica = l;
})(typeof self !== 'undefined' ? self : this, function () {
  const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

  // Dados públicos do site lumertz.net (rodapé, FAQ e política), coletados em 02/12/2026.
  const LOJAS = [
    {
      id: 'poa', cidade: 'Porto Alegre', bairro: 'Teresópolis', endereco: 'Av. Teresópolis, 2946',
      fixo: '(51) 3339-1486', celular: '(51) 99910-4278', whatsapp: '5551999104278', desde: 1994
    },
    {
      id: 'alvorada', cidade: 'Alvorada', bairro: 'Bela Vista', endereco: 'Av. Pres. Getúlio Vargas, 1770',
      fixo: '(51) 3483-1881', celular: '(51) 99726-5472', whatsapp: '5551997265472', desde: 2004
    },
    {
      id: 'viamao', cidade: 'Viamão', bairro: 'Jardim Krahe', endereco: 'Rodovia Tapir Rocha, 9013',
      fixo: '', celular: '(51) 99489-1722', whatsapp: '5551994891722', desde: 2026
    }
  ];

  // Seg–Sáb, 9h às 19h. Domingo e feriado fechado.
  const HORARIO = [null, [540, 1140], [540, 1140], [540, 1140], [540, 1140], [540, 1140], [540, 1140]];

  // Política de entrega: turnos de segunda a sábado.
  const TURNOS = [
    { id: 'manha', nome: 'Manhã', faixa: '9h às 12h', fim: 720 },
    { id: 'comeco-tarde', nome: 'Começo da tarde', faixa: '12h às 15h', fim: 900 },
    { id: 'fim-tarde', nome: 'Fim da tarde', faixa: '15h às 18h', fim: 1080 }
  ];

  const hora = (m) => Math.floor(m / 60) + 'h' + (m % 60 ? String(m % 60).padStart(2, '0') : '');

  // Sempre no fuso da loja, não no do aparelho de quem visita.
  function agoraNaLoja(data) {
    const p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(data).forEach((x) => { p[x.type] = x.value; });
    return { dia: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), min: Number(p.hour) * 60 + Number(p.minute) };
  }

  function statusLoja(data) {
    const { dia, min } = agoraNaLoja(data);
    const hoje = HORARIO[dia];
    if (hoje && min >= hoje[0] && min < hoje[1]) return { aberto: true, texto: 'Aberto agora · até ' + hora(hoje[1]) };
    if (hoje && min < hoje[0]) return { aberto: false, texto: 'Fechado · abre hoje às ' + hora(hoje[0]) };
    for (let i = 1; i <= 7; i++) {
      const d = (dia + i) % 7;
      if (HORARIO[d]) return { aberto: false, texto: 'Fechado · abre ' + (i === 1 ? 'amanhã' : DIAS[d]) + ' às ' + hora(HORARIO[d][0]) };
    }
    return { aberto: false, texto: 'Fechado' };
  }

  // Turnos de hoje que ainda não terminaram. Margem de 1h para montar e sair para entrega.
  // Feriados não são conhecidos aqui: a confirmação final é sempre da loja.
  function turnosDeHoje(data, margem) {
    const { dia, min } = agoraNaLoja(data);
    if (!HORARIO[dia]) return [];
    const m = margem == null ? 60 : margem;
    return TURNOS.filter((t) => min + m <= t.fim - 60);
  }

  function resumoEntrega(data) {
    const t = turnosDeHoje(data);
    if (t.length) return { hoje: true, texto: 'Ainda dá para entregar hoje · ' + t[0].nome.toLowerCase() + ' (' + t[0].faixa + ')' };
    const { dia } = agoraNaLoja(data);
    const amanha = (dia + 1) % 7;
    if (HORARIO[amanha]) return { hoje: false, texto: 'Peça agora para entregar amanhã a partir das 9h' };
    return { hoje: false, texto: 'Peça agora para entregar ' + DIAS[(dia + 2) % 7] + ' a partir das 9h' };
  }

  // Opções do campo "Quando?" na sacola: turnos que restam hoje e os do próximo dia de entrega.
  function opcoesQuando(data) {
    const { dia } = agoraNaLoja(data);
    const hoje = turnosDeHoje(data).map((t) => 'Hoje · ' + t.nome + ' (' + t.faixa + ')');
    let i = 1;
    while (!HORARIO[(dia + i) % 7] && i < 7) i++;
    const rotulo = i === 1 ? 'Amanhã' : DIAS[(dia + i) % 7].replace(/^./, (c) => c.toUpperCase());
    const prox = TURNOS.map((t) => rotulo + ' · ' + t.nome + ' (' + t.faixa + ')');
    return hoje.concat(prox, ['Outra data (combino pelo WhatsApp)']);
  }

  const semAcento = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  const preco = (v) => 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  // Mesmo parcelamento do site original: até 2x sem juros.
  const parcela = (v) => '2x de ' + preco(Math.round((v / 2) * 100) / 100);
  const desconto = (p) => (p.de && p.de > p.p ? Math.round((1 - p.p / p.de) * 100) : 0);

  const FAIXAS = {
    ate150: (v) => v <= 150,
    '150a250': (v) => v > 150 && v <= 250,
    acima250: (v) => v > 250
  };

  // Ocasiões são sugestões montadas a partir das categorias reais do catálogo.
  const OCASIOES = {
    amor: ['rosas-vermelhas', 'box-de-flores'],
    aniversario: ['rosas-coloridas', 'girassois', 'kits', 'campo', 'rosas-amarelas'],
    mae: ['rosa-cor-de-rosa', 'orquideas', 'lirio-rosa', 'cestas', 'astromelias'],
    agradecer: ['girassois', 'campo', 'orquideas', 'mimos'],
    luto: ['coroas-de-flores', 'rosas-brancas'],
    casamento: ['noivas']
  };

  function filtrar(itens, f) {
    const o = f || {};
    const termos = semAcento(o.busca).split(/\s+/).filter(Boolean);
    let r = itens.filter((p) => {
      if (o.categoria && o.categoria !== 'todos' && !(o.categoria === 'ofertas' ? desconto(p) > 0 : p.c.includes(o.categoria))) return false;
      if (o.ocasiao && OCASIOES[o.ocasiao] && !p.c.some((c) => OCASIOES[o.ocasiao].includes(c))) return false;
      if (o.faixa && FAIXAS[o.faixa] && !FAIXAS[o.faixa](p.p)) return false;
      if (termos.length) {
        const alvo = semAcento(p.n + ' ' + p.d);
        if (!termos.every((t) => alvo.includes(t))) return false;
      }
      return true;
    });
    if (o.ordem === 'menor') r = r.slice().sort((a, b) => a.p - b.p);
    else if (o.ordem === 'maior') r = r.slice().sort((a, b) => b.p - a.p);
    else if (o.ordem === 'ofertas') r = r.slice().sort((a, b) => desconto(b) - desconto(a));
    return r;
  }

  function contarPorCategoria(itens) {
    const c = { todos: itens.length, ofertas: 0 };
    itens.forEach((p) => {
      if (desconto(p)) c.ofertas++;
      p.c.forEach((s) => { c[s] = (c[s] || 0) + 1; });
    });
    return c;
  }

  const lojaPorId = (id) => LOJAS.find((l) => l.id === id) || LOJAS[0];

  // wa.me exige número em E.164 só com dígitos.
  function linkWhatsApp(numero, texto) {
    const n = String(numero).replace(/\D/g, '');
    return 'https://wa.me/' + n + (texto ? '?text=' + encodeURIComponent(texto) : '');
  }

  const totalSacola = (s) => s.reduce((a, i) => a + i.p * i.q, 0);

  function mensagemPedido(sacola, d) {
    const dados = d || {};
    const linhas = ['Olá, Floricultura Lumertz! 🌹 Quero fazer um pedido:', ''];
    sacola.forEach((i) => linhas.push('• ' + i.q + 'x ' + i.n + ' (' + preco(i.p) + ')'));
    linhas.push('', 'Total dos produtos: ' + preco(totalSacola(sacola)));
    const loja = lojaPorId(dados.loja);
    linhas.push('Entrega em: ' + loja.cidade + (dados.bairro ? ' – ' + dados.bairro.trim() : ''));
    if (dados.quando) linhas.push('Quando: ' + dados.quando);
    if (dados.cartao && dados.cartao.trim()) linhas.push('', 'Mensagem do cartão: "' + dados.cartao.trim() + '"');
    linhas.push('', 'Pode me confirmar disponibilidade e frete?');
    return linhas.join('\n');
  }

  function mensagemProduto(p) {
    return 'Olá, Floricultura Lumertz! 🌹 Tenho interesse no "' + p.n + '" (' + preco(p.p) + '). Ainda está disponível?';
  }

  // O site original repete "(Entregue Somente Mediante Compra de Flores Junto)" no nome dos complementos.
  const nomeCurto = (n) => String(n).replace(/\s*\((?:Entregue|Somente)[^)]*\)\s*/i, '').trim();
  const ehComplemento = (p) => p.c.includes('complementos');

  function adicionar(sacola, p, q) {
    const s = sacola.map((i) => ({ ...i }));
    const ja = s.find((i) => i.id === p.id);
    if (ja) ja.q = Math.min(ja.q + (q || 1), 20);
    else s.push({ id: p.id, n: nomeCurto(p.n), p: p.p, i: p.i, q: Math.min(q || 1, 20), x: ehComplemento(p) ? 1 : 0 });
    return s;
  }

  function mudarQtd(sacola, id, delta) {
    return sacola.map((i) => (i.id === id ? { ...i, q: Math.min(i.q + delta, 20) } : i)).filter((i) => i.q > 0);
  }

  /* ---------- Assistente "Presente ideal" ----------
     Perfis e momentos são sugestões montadas a partir das categorias reais do catálogo.
     "nomes" reforça produtos feitos para aquele caso (ex.: Kit Maternidade, Box Formatura). */
  const PERFIS = {
    amor: { nome: 'Meu amor', emoji: '❤️', cats: ['rosas-vermelhas', 'box-de-flores', 'kits', 'rosas-coloridas'] },
    mae: { nome: 'Mãe', emoji: '🌷', cats: ['rosa-cor-de-rosa', 'orquideas', 'lirio-rosa', 'cestas', 'astromelias', 'campo', 'rosas-coloridas'] },
    amiga: { nome: 'Amiga ou amigo', emoji: '🌻', cats: ['girassois', 'campo', 'rosas-coloridas', 'rosas-amarelas', 'astromelias', 'mimos', 'kits'] },
    familia: { nome: 'Alguém da família', emoji: '🏡', cats: ['girassois', 'campo', 'orquideas', 'cestas', 'rosas-coloridas', 'astromelias'] },
    trabalho: { nome: 'Colega ou chefe', emoji: '💼', cats: ['orquideas', 'girassois', 'campo', 'mimos', 'arranjos-de-flores'] },
    bebe: { nome: 'Bebê que chegou', emoji: '👶', cats: ['rosa-cor-de-rosa', 'orquideas', 'mimos'], nomes: /maternidade|menin/i, direto: true },
    formatura: { nome: 'Formatura', emoji: '🎓', cats: ['girassois', 'box-de-flores'], nomes: /formatura/i, direto: true },
    luto: { nome: 'Homenagem', emoji: '🕊️', cats: ['coroas-de-flores', 'rosas-brancas'], nomes: /branc/i, direto: true, so: true }
  };
  const MOMENTOS = {
    aniversario: { nome: 'Aniversário', emoji: '🎂', boost: ['kits', 'rosas-coloridas', 'girassois', 'box-de-flores'] },
    desculpas: { nome: 'Pedir desculpas', emoji: '🙏', boost: ['rosas-vermelhas', 'box-de-flores'] },
    saudade: { nome: 'Só para lembrar que ama', emoji: '💌', boost: ['campo', 'mimos', 'girassois', 'rosas-vermelhas'] },
    agradecer: { nome: 'Agradecer', emoji: '🤝', boost: ['orquideas', 'girassois', 'cestas'] },
    comemorar: { nome: 'Comemorar uma conquista', emoji: '🥂', boost: ['box-de-flores', 'kits', 'girassois'] },
    melhoras: { nome: 'Desejar melhoras', emoji: '🌤️', boost: ['girassois', 'campo', 'orquideas', 'cestas'] }
  };
  // A pergunta é sobre a impressão desejada, não sobre "quanto gastar".
  const IMPRESSOES = {
    carinho: { nome: 'Um carinho', desc: 'Delicado e certeiro', faixa: [0, 170] },
    surpreender: { nome: 'Surpreender', desc: 'Daqueles que fazem sorrir na hora', faixa: [170, 320] },
    inesquecivel: { nome: 'Inesquecível', desc: 'Para guardar na memória', faixa: [320, 650] }
  };
  const ORDEM_IMPRESSAO = ['carinho', 'surpreender', 'inesquecivel'];
  const FORA_DO_ASSISTENTE = ['complementos', 'assinatura', 'noivas'];

  function poolPresente(itens, escolha) {
    const perfil = PERFIS[escolha.para];
    if (!perfil) return [];
    const momento = MOMENTOS[escolha.momento];
    return itens
      .filter((p) => p.e !== 0 && !p.c.some((c) => FORA_DO_ASSISTENTE.includes(c)))
      .filter((p) => escolha.para === 'luto' || !p.c.includes('coroas-de-flores'))
      // Produtos feitos para um caso só aparecem naquele caso.
      .filter((p) => escolha.para === 'bebe' || !/maternidade/i.test(p.n))
      .filter((p) => escolha.para === 'formatura' || !/formatura/i.test(p.n))
      .filter((p) => escolha.para !== 'luto' || !/ferrero|urso|pel[uú]cia|bal[aã]o|vermelh|colorid/i.test(p.n))
      .map((p) => {
        // A primeira categoria do perfil é a mais típica e vale o dobro.
        let s = p.c.reduce((a, c) => a + (c === perfil.cats[0] ? 2 : perfil.cats.includes(c) ? 1 : 0), 0);
        if (perfil.nomes && perfil.nomes.test(p.n)) s += 3;
        if (!s) return null;
        if (momento) s += p.c.filter((c) => momento.boost.includes(c)).length * 0.5;
        return { p, s };
      })
      .filter(Boolean)
      .sort((a, b) => b.s - a.s || b.p.p - a.p.p);
  }

  // Melhor pontuação dentro da faixa; no empate, o preço mais perto de 75% da faixa.
  function melhorNaFaixa(pool, faixa, evitar) {
    const alvo = faixa[0] + (faixa[1] - faixa[0]) * 0.75;
    const dentro = pool.filter((x) => x.p.p > faixa[0] && x.p.p <= faixa[1] && !evitar.includes(x.p.id));
    if (!dentro.length) return null;
    dentro.sort((a, b) => b.s - a.s || Math.abs(a.p.p - alvo) - Math.abs(b.p.p - alvo));
    return dentro[0].p;
  }

  function montarTrio(itens, escolha) {
    const pool = poolPresente(itens, escolha);
    if (!pool.length) return { recomendado: null, essencial: null, inesquecivel: null, total: 0, todos: [] };
    const k = Math.max(0, ORDEM_IMPRESSAO.indexOf(escolha.impressao));
    const usados = [];
    const pegar = (ordem, minimo, maximo) => {
      const lista = pool.filter((x) => x.p.p > (minimo || 0) && x.p.p < (maximo || Infinity));
      for (const i of ordem) {
        const f = IMPRESSOES[ORDEM_IMPRESSAO[i]].faixa;
        // Acima de R$ 650 só entra se não houver nada entre 320 e 650.
        const r = melhorNaFaixa(lista, f, usados) || (i === 2 ? melhorNaFaixa(lista, [f[0], Infinity], usados) : null);
        if (r) { usados.push(r.id); return r; }
      }
      return null;
    };
    const perto = (i) => [i, i + 1, i - 1, i + 2, i - 2].filter((x) => x >= 0 && x <= 2);
    const recomendado = pegar(perto(k));
    const base = recomendado ? recomendado.p : 0;
    // Upgrade: um degrau acima (ou mais caro no mesmo degrau, se já estiver no topo).
    const inesquecivel = pegar([k + 1, k + 2, k].filter((i) => i <= 2), base);
    const essencial = pegar([k - 1, k, k - 2].filter((i) => i >= 0), 0, base);
    return { recomendado, essencial, inesquecivel, total: pool.length, todos: pool.map((x) => x.p) };
  }

  // Mesmo formato e mesma flor, um pouco mais generoso: a sugestão de "versão maior".
  const FORMATOS = ['buques-de-flores', 'arranjos-de-flores', 'box-de-flores', 'cestas', 'kits'];
  function versaoMaior(itens, p) {
    if (ehComplemento(p)) return null;
    const formato = p.c.filter((c) => FORMATOS.includes(c));
    const flores = p.c.filter((c) => !FORMATOS.includes(c) && !['ofertas', 'mimos', 'orquideas'].includes(c));
    if (!formato.length || !flores.length) return null;
    const cands = itens.filter((o) => o.id !== p.id && o.e !== 0 && !o.var &&
      o.p >= p.p * 1.1 && o.p <= p.p * 1.8 &&
      o.c.some((c) => formato.includes(c)) && o.c.some((c) => flores.includes(c)));
    cands.sort((a, b) => a.p - b.p);
    return cands[0] || null;
  }

  // Complementos (só vão junto com flores), na ordem que mais combina com a escolha.
  function complementosPara(itens, escolha, sacola) {
    const e = escolha || {};
    const ja = (sacola || []).map((i) => i.id);
    const prefer = [];
    if (e.para === 'mae') prefer.push(/dia das m[aã]es pequeno/i);
    if (e.momento === 'aniversario') prefer.push(/anivers[aá]rio/i, /bal[aã]o/i);
    if (e.para === 'amor') prefer.push(/cart[aã]o de amor/i, /eu te amo/i, /vinho casillero 750/i);
    if (e.momento === 'comemorar' || e.para === 'formatura') prefer.push(/freixenet/i);
    prefer.push(/ferrero rocher 8/i, /urso pequeno/i, /sacola de presente/i);
    const lista = itens.filter((p) => ehComplemento(p) && p.e !== 0 && !ja.includes(p.id) &&
      !(e.para !== 'mae' && /dia das m[aã]es/i.test(p.n)) && !(e.para === 'luto' && !/cart|sacola/i.test(p.n)));
    const peso = (p) => { const i = prefer.findIndex((r) => r.test(p.n)); return i < 0 ? 99 : i; };
    return lista.sort((a, b) => peso(a) - peso(b) || a.p - b.p);
  }

  return {
    DIAS, LOJAS, HORARIO, TURNOS, OCASIOES, PERFIS, MOMENTOS, IMPRESSOES, hora, statusLoja, turnosDeHoje, resumoEntrega,
    opcoesQuando, semAcento, preco, parcela, desconto, filtrar, contarPorCategoria, lojaPorId, linkWhatsApp, totalSacola,
    mensagemPedido, mensagemProduto, adicionar, mudarQtd, nomeCurto, ehComplemento, poolPresente, montarTrio,
    versaoMaior, complementosPara
  };
});
