// Regras puras do subsite de joias da Ótica D'Olho (navegador: window.JoiasDOlho; Node: module.exports).
// ATENÇÃO: o catálogo abaixo é de EXEMPLO (peças e valores fictícios) até a loja mandar fotos e preços reais.
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.JoiasDOlho = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  const WHATSAPP = '5551998667380';

  const METAIS = {
    dourado: { nome: 'Dourado', cor: '#d9a93f' },
    prateado: { nome: 'Prateado', cor: '#c3cad3' },
    rose: { nome: 'Rosé', cor: '#dca08c' },
  };

  const TIPOS = {
    brinco: { nome: 'Brincos', um: 'brinco' },
    colar: { nome: 'Colares', um: 'colar' },
    pulseira: { nome: 'Pulseiras', um: 'pulseira' },
    anel: { nome: 'Anéis', um: 'anel' },
    conjunto: { nome: 'Conjuntos', um: 'conjunto' },
  };

  const ESTILOS = {
    delicado: { nome: 'Delicado', desc: 'Peças finas, pequenas, para usar todo dia', icone: 'estilo-delicado' },
    classico: { nome: 'Clássico', desc: 'Elegante sem chamar atenção demais', icone: 'estilo-classico' },
    marcante: { nome: 'Marcante', desc: 'Gosta de peça que aparece de longe', icone: 'estilo-marcante' },
  };

  const PERFIS = {
    amor: { nome: 'Meu amor', icone: 'para-amor' },
    mae: { nome: 'Mãe', icone: 'para-mae' },
    amiga: { nome: 'Amiga', icone: 'para-amiga' },
    filha: { nome: 'Filha ou menina', icone: 'para-filha' },
    avo: { nome: 'Avó', icone: 'para-avo' },
    ele: { nome: 'Para ele', icone: 'para-ele' },
  };

  // A pergunta é sobre a impressão desejada, não "quanto gastar" (mesmo padrão do Lumertz).
  const IMPRESSOES = {
    carinho: { nome: 'Um carinho', desc: 'Lembrança delicada e certeira', faixa: [0, 110] },
    surpreender: { nome: 'Surpreender', desc: 'Daqueles que fazem abrir um sorriso', faixa: [110, 220] },
    inesquecivel: { nome: 'Inesquecível', desc: 'Para guardar para sempre', faixa: [220, Infinity] },
  };
  const ORDEM = ['carinho', 'surpreender', 'inesquecivel'];

  const F = ['amor', 'mae', 'amiga', 'avo'];
  // desenho = chave do SVG em joias.js; pedra = cor da pedra (ou null).
  const CATALOGO = [
    { id: 'brinco-ponto-luz', nome: 'Brinco ponto de luz', tipo: 'brinco', estilo: 'delicado', preco: 59, perfis: [...F, 'filha'], desenho: 'ponto', pedra: '#ffffff', texto: 'Uma pedrinha que brilha na medida. Combina com tudo e não erra nunca.' },
    { id: 'brinco-estrela-infantil', nome: 'Brinco estrelinha', tipo: 'brinco', estilo: 'delicado', preco: 49, perfis: ['filha'], desenho: 'estrela', pedra: null, texto: 'Pequeno e leve, com tarraxa segura para os pequenos.' },
    { id: 'brinco-argola-fina', nome: 'Argola fina lisa', tipo: 'brinco', estilo: 'classico', preco: 79, perfis: [...F, 'filha'], desenho: 'argola', pedra: null, texto: 'A argola que vai do trabalho ao jantar.' },
    { id: 'brinco-gota-azul', extras: ['detalhe', 'caixa'], nome: 'Brinco gota azul', tipo: 'brinco', estilo: 'classico', preco: 109, perfis: ['amor', 'mae', 'avo'], desenho: 'gota', pedra: '#3f7fd8', texto: 'Gota com pedra azul, elegante para ocasiões especiais.' },
    { id: 'brinco-argola-larga', nome: 'Argola larga', tipo: 'brinco', estilo: 'marcante', preco: 129, perfis: ['amor', 'amiga'], desenho: 'argolaLarga', pedra: null, texto: 'Volume e brilho para quem gosta de ser notada.' },
    { id: 'colar-coracao', extras: ['caixa'], nome: 'Colar coração vazado', tipo: 'colar', estilo: 'delicado', preco: 89, perfis: ['amor', 'filha', 'amiga'], desenho: 'coracao', pedra: null, texto: 'Corrente fina com coração vazado. Presente com recado.' },
    { id: 'colar-inicial', nome: 'Colar com inicial', tipo: 'colar', estilo: 'delicado', preco: 99, perfis: [...F, 'filha'], desenho: 'inicial', pedra: null, letra: true, texto: 'Escolha a letra: a inicial dela, de um filho ou de alguém especial.' },
    { id: 'colar-ponto-luz', extras: ['detalhe', 'caixa'], nome: 'Gargantilha ponto de luz', tipo: 'colar', estilo: 'classico', preco: 119, perfis: F, desenho: 'pingente', pedra: '#ffffff', texto: 'O clássico que toda caixinha de joias precisa ter.' },
    { id: 'colar-medalha', nome: 'Colar medalha', tipo: 'colar', estilo: 'marcante', preco: 169, perfis: ['amor', 'amiga', 'mae'], desenho: 'medalha', pedra: null, texto: 'Medalha com relevo que vira o centro do visual.' },
    { id: 'pulseira-berloques', nome: 'Pulseira com berloques', tipo: 'pulseira', estilo: 'delicado', preco: 139, perfis: ['filha', 'amiga', 'amor'], desenho: 'berloques', pedra: '#e86a92', texto: 'Dá para ir completando com novos berloques a cada data.' },
    { id: 'pulseira-elos', nome: 'Pulseira de elos', tipo: 'pulseira', estilo: 'classico', preco: 149, perfis: ['mae', 'avo', 'amor'], desenho: 'elos', pedra: null, texto: 'Elos polidos, fecho firme, para usar todo dia.' },
    { id: 'pulseira-riviera', extras: ['detalhe', 'caixa'], nome: 'Pulseira riviera', tipo: 'pulseira', estilo: 'marcante', preco: 249, perfis: ['amor', 'mae'], desenho: 'riviera', pedra: '#ffffff', texto: 'Uma fileira de pedras que brilha em cada movimento.' },
    { id: 'anel-trio-fino', nome: 'Trio de anéis finos', tipo: 'anel', estilo: 'delicado', preco: 69, perfis: ['amiga', 'filha', 'amor'], desenho: 'trio', pedra: null, tamanho: true, texto: 'Três aros finos para usar juntos ou separados.' },
    { id: 'anel-solitario', extras: ['detalhe', 'caixa'], nome: 'Anel solitário', tipo: 'anel', estilo: 'classico', preco: 159, perfis: ['amor', 'mae'], desenho: 'solitario', pedra: '#ffffff', tamanho: true, texto: 'Um ponto de luz no dedo. Clássico de pedido e de presente.' },
    { id: 'anel-aparador', nome: 'Anel aparador cravejado', tipo: 'anel', estilo: 'marcante', preco: 199, perfis: ['amor', 'mae', 'avo'], desenho: 'aparador', pedra: '#ffffff', tamanho: true, texto: 'Cravejado em toda a volta, para quem ama brilho.' },
    { id: 'conjunto-coracao', nome: 'Conjunto coração', tipo: 'conjunto', estilo: 'delicado', preco: 139, perfis: ['amor', 'filha', 'amiga'], desenho: 'conjuntoCoracao', pedra: null, texto: 'Colar e brinco de coração, já combinados na caixinha.' },
    { id: 'conjunto-ponto-luz', nome: 'Conjunto ponto de luz', tipo: 'conjunto', estilo: 'classico', preco: 169, perfis: F, desenho: 'conjuntoPonto', pedra: '#ffffff', texto: 'Gargantilha e brinco ponto de luz. O presente que não tem erro.' },
    { id: 'conjunto-gota-festa', extras: ['detalhe', 'caixa'], nome: 'Conjunto gota festa', tipo: 'conjunto', estilo: 'marcante', preco: 299, perfis: ['amor', 'mae'], desenho: 'conjuntoGota', pedra: '#3f7fd8', texto: 'Colar e brinco gota para casamento, formatura e jantar especial.' },
    { id: 'ele-anel-liso', nome: 'Anel masculino liso', tipo: 'anel', estilo: 'classico', preco: 159, perfis: ['ele'], desenho: 'anelLiso', pedra: null, tamanho: true, masculino: true, texto: 'Aro reto e confortável, acabamento escovado.' },
    { id: 'ele-pulseira', nome: 'Pulseira masculina', tipo: 'pulseira', estilo: 'classico', preco: 179, perfis: ['ele'], desenho: 'elosGrossos', pedra: null, masculino: true, texto: 'Elos firmes e discretos, para o dia a dia.' },
    { id: 'ele-corrente', nome: 'Corrente grumet', tipo: 'colar', estilo: 'marcante', preco: 229, perfis: ['ele'], desenho: 'corrente', pedra: null, masculino: true, texto: 'Corrente de elos achatados, presença sem exagero.' },
  ];
  const porId = (id) => CATALOGO.find((p) => p.id === id) || null;

  function formatarPreco(v) {
    return 'R$ ' + Math.round(v).toLocaleString('pt-BR');
  }

  function filtrar(f) {
    const o = f || {};
    return CATALOGO.filter((p) => {
      if (o.tipo === 'ele' && !p.masculino) return false;
      if (o.tipo && o.tipo !== 'todos' && o.tipo !== 'ele' && p.tipo !== o.tipo) return false;
      if (o.estilo && p.estilo !== o.estilo) return false;
      const faixa = FAIXAS_PRECO[o.faixa];
      if (faixa && !(p.preco > faixa.min && p.preco <= faixa.max)) return false;
      return true;
    });
  }

  // Catálogo: faixas de preço (valores de exemplo) e ordenação.
  const FAIXAS_PRECO = {
    'ate-100': { nome: 'Até R$ 100', min: 0, max: 100 },
    '100-200': { nome: 'R$ 100 a 200', min: 100, max: 200 },
    'acima-200': { nome: 'Acima de R$ 200', min: 200, max: Infinity },
  };
  const ORDENS = { destaques: 'Destaques', 'menor-preco': 'Menor preço', 'maior-preco': 'Maior preço' };
  function ordenar(lista, modo) {
    const l = [...lista];
    if (modo === 'menor-preco') l.sort((a, b) => a.preco - b.preco);
    else if (modo === 'maior-preco') l.sort((a, b) => b.preco - a.preco);
    return l;
  }
  // Quantas peças há em cada categoria do catálogo (inclui "Para ele").
  function contarCategorias() {
    const c = {};
    for (const k of Object.keys(TIPOS)) c[k] = CATALOGO.filter((p) => p.tipo === k).length;
    c.ele = CATALOGO.filter((p) => p.masculino).length;
    return c;
  }

  // Assistente: para quem → estilo → impressão. Devolve sugestão, opção em conta e upgrade.
  function sugerir(escolha) {
    const e = escolha || {};
    if (!PERFIS[e.para]) return null;
    const estilo = ESTILOS[e.estilo] ? e.estilo : 'classico';
    const k = Math.max(0, ORDEM.indexOf(e.impressao));
    const pool = CATALOGO.filter((p) => p.perfis.includes(e.para));
    // Pontuação: mesmo estilo vale mais; conjunto e brinco/colar (não exigem tamanho) ganham um pouco.
    const nota = (p) => (p.estilo === estilo ? 3 : 0) + (p.tamanho ? 0 : 0.5) + (p.tipo === 'conjunto' ? 0.3 : 0);
    const naFaixa = (i, evitar) => {
      const [a, b] = IMPRESSOES[ORDEM[i]].faixa;
      const alvo = Number.isFinite(b) ? a + (b - a) * 0.7 : a + 60;
      return pool
        .filter((p) => p.preco > a && p.preco <= b && !evitar.includes(p.id))
        .sort((x, y) => nota(y) - nota(x) || Math.abs(x.preco - alvo) - Math.abs(y.preco - alvo))[0] || null;
    };
    const usados = [];
    const pegar = (ordem) => {
      for (const i of ordem) { const r = naFaixa(i, usados); if (r) { usados.push(r.id); return r; } }
      return null;
    };
    const recomendado = pegar([k, k + 1, k - 1, k + 2, k - 2].filter((i) => i >= 0 && i <= 2));
    if (!recomendado) return null;
    const maisCaras = pool.filter((p) => p.preco > recomendado.preco && !usados.includes(p.id))
      .sort((x, y) => nota(y) - nota(x) || x.preco - y.preco);
    const inesquecivel = maisCaras[0] || null;
    if (inesquecivel) usados.push(inesquecivel.id);
    const emConta = pool.filter((p) => p.preco < recomendado.preco && !usados.includes(p.id))
      .sort((x, y) => nota(y) - nota(x) || y.preco - x.preco)[0] || null;
    return {
      para: e.para, estilo, impressao: ORDEM[k],
      recomendado, emConta, inesquecivel,
      diferenca: inesquecivel ? inesquecivel.preco - recomendado.preco : 0,
      combina: combinarCom(recomendado),
      dica: recomendado.tamanho ? 'Anel precisa de tamanho: use o medidor de aro ou peça um anel dela emprestado.' : 'Brinco, colar e pulseira não precisam de tamanho: menos risco de troca.',
    };
  }

  // "Complete o conjunto": brinco pede colar do mesmo estilo e vice-versa.
  function combinarCom(p) {
    if (!p || p.tipo === 'conjunto') return null;
    const par = { brinco: 'colar', colar: 'brinco', pulseira: 'brinco', anel: 'brinco' }[p.tipo];
    const cands = CATALOGO.filter((o) => o.tipo === par && o.id !== p.id && !!o.masculino === !!p.masculino);
    if (!cands.length) return null;
    return cands.sort((a, b) => (b.estilo === p.estilo) - (a.estilo === p.estilo) || a.preco - b.preco)[0];
  }

  // Aro brasileiro: na tabela mais usada, aro = circunferência interna (mm) − 40.
  function aroPorCircunferencia(mm) {
    const c = Number(String(mm).replace(',', '.'));
    if (!Number.isFinite(c) || c < 44 || c > 80) return null;
    return Math.round(c - 40);
  }
  function aroPorDiametro(mm) {
    const d = Number(String(mm).replace(',', '.'));
    if (!Number.isFinite(d) || d < 14 || d > 25) return null;
    return aroPorCircunferencia(Math.PI * d);
  }

  // Combinar com a cor da armação.
  const ARMACOES_COR = {
    dourada: { nome: 'Dourada', metal: 'dourado', texto: 'Armação dourada pede joia dourada: o rosto fica com um tom só, quente e elegante.' },
    prateada: { nome: 'Prateada', metal: 'prateado', texto: 'Armação prateada ou de metal claro conversa com prata e brilho branco.' },
    preta: { nome: 'Preta', metal: 'prateado', texto: 'Preto aceita tudo. Prateado deixa o visual mais moderno; dourado, mais sofisticado.', livre: true },
    tartaruga: { nome: 'Tartaruga', metal: 'dourado', texto: 'O marrom tartaruga é quente: dourado e rosé combinam muito.' },
    transparente: { nome: 'Transparente ou nude', metal: 'rose', texto: 'Armação clara deixa o rosé aparecer sem pesar.' },
    colorida: { nome: 'Colorida', metal: 'prateado', texto: 'Com armação colorida, deixe a joia discreta: prateado e peças pequenas.' },
  };
  function combinarArmacao(cor) {
    const a = ARMACOES_COR[cor];
    if (!a) return null;
    const pecas = CATALOGO.filter((p) => !p.masculino && p.perfis.some((x) => x !== 'filha') && (cor === 'colorida' ? p.estilo === 'delicado' : p.tipo === 'brinco' || p.tipo === 'conjunto')).slice(0, 4);
    return { ...a, metalNome: METAIS[a.metal].nome, pecas };
  }

  // Seleção ("sacola" sem pagamento): o pedido vai para o WhatsApp para a loja mandar fotos e valores reais.
  const chave = (i) => [i.id, i.metal, i.aro || '', i.letra || ''].join('|');
  function adicionar(lista, item) {
    const p = porId(item.id);
    if (!p) return lista;
    const novo = { id: p.id, metal: METAIS[item.metal] ? item.metal : 'dourado', aro: p.tamanho ? item.aro || null : null, letra: p.letra ? String(item.letra || '').toUpperCase().replace(/[^A-ZÀ-Ú]/g, '').slice(0, 1) || null : null };
    if (lista.some((i) => chave(i) === chave(novo))) return lista;
    return [...lista, novo];
  }
  function remover(lista, indice) { return lista.filter((_, i) => i !== indice); }
  function totalEstimado(lista) { return lista.reduce((s, i) => s + (porId(i.id) || { preco: 0 }).preco, 0); }

  function descreverItem(i) {
    const p = porId(i.id);
    const det = [METAIS[i.metal].nome.toLowerCase()];
    if (i.letra) det.push(`letra ${i.letra}`);
    if (p.tamanho) det.push(i.aro ? `aro ${i.aro}` : 'aro a confirmar');
    return `${p.nome} (${det.join(', ')})`;
  }

  // Fotos da peça no metal escolhido: a principal e as extras (galeria que passa com o dedo).
  function fotosDaPeca(id, metal) {
    const p = porId(id);
    if (!p) return [];
    const m = METAIS[metal] ? metal : 'dourado';
    return [`${p.id}-${m}`, ...(p.extras || []).map((x) => `${p.id}-${m}-${x}`)];
  }

  // Pedido de compra de uma peça (a loja confirma disponibilidade, pagamento e retirada).
  function mensagemPeca(item) {
    const i = adicionar([], item)[0];
    if (!i) return "Olá, Ótica D'Olho! Vi as joias no site e quero comprar uma peça.";
    const p = porId(i.id);
    return [
      "Olá, Ótica D'Olho! Quero comprar esta joia que vi no site:",
      `• ${descreverItem(i)} · ${formatarPreco(p.preco)}`,
      'Ainda tem disponível? Como faço o pagamento e a retirada?',
    ].join('\n');
  }

  function mensagemSelecao(lista, extras) {
    const x = extras || {};
    const linhas = [lista.length > 1 ? "Olá, Ótica D'Olho! Quero comprar estas joias que separei no site:" : "Olá, Ótica D'Olho! Quero comprar esta joia que separei no site:"];
    lista.forEach((i) => linhas.push(`• ${descreverItem(i)} · ${formatarPreco((porId(i.id) || { preco: 0 }).preco)}`));
    if (lista.length > 1) linhas.push(`Total: ${formatarPreco(totalEstimado(lista))}`);
    if (x.para && PERFIS[x.para]) linhas.push(`É presente para: ${PERFIS[x.para].nome.toLowerCase()}.`);
    if (x.embrulho) linhas.push('Quero embalagem para presente.');
    const msg = String(x.cartao || '').trim().slice(0, 200);
    if (msg) linhas.push(`Mensagem para o cartão: "${msg}"`);
    linhas.push('Podem confirmar a disponibilidade e como faço o pagamento?');
    return linhas.join('\n');
  }

  function linkWhatsApp(texto) {
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
  }

  return {
    WHATSAPP, METAIS, TIPOS, ESTILOS, PERFIS, IMPRESSOES, CATALOGO, ARMACOES_COR,
    FAIXAS_PRECO, ORDENS, porId, formatarPreco, filtrar, ordenar, contarCategorias, sugerir, combinarCom, aroPorCircunferencia, aroPorDiametro,
    combinarArmacao, adicionar, remover, totalEstimado, descreverItem, fotosDaPeca, mensagemPeca, mensagemSelecao, linkWhatsApp,
  };
});
