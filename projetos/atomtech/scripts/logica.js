// Regras puras da prévia ATOMTECH | Acenda seu projeto. Sem DOM: testadas em tests/logica.test.js.
(function (raiz, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.AtomLogica = api;
})(typeof self !== 'undefined' ? self : this, function () {
  // WhatsApp DESATIVADO na prévia: não há número de destino confirmado para o projeto.
  // Para ativar no site oficial: ativo true e número em E.164 só com dígitos (ex.: 5551999999999).
  const WHATSAPP = Object.freeze({ ativo: false, numero: '' });

  const LIMITES = Object.freeze({ local: 60, prazo: 60, observacao: 300, observou: 200, necessidade: 200, outro: 200 });
  const ORDEM = Object.freeze(['casa', 'comercio', 'industria']);

  const AMBIENTES = Object.freeze({
    casa: { id: 'casa', nome: 'Casa', posse: 'minha casa', em: 'Na casa', curto: 'casa' },
    comercio: { id: 'comercio', nome: 'Comércio', posse: 'meu comércio', em: 'No comércio', curto: 'comércio' },
    industria: { id: 'industria', nome: 'Indústria', posse: 'minha indústria', em: 'Na indústria', curto: 'indústria' },
  });

  // Catálogo conforme o cartão público da empresa (lido em 24/12/2026).
  const SERVICOS = Object.freeze({
    iluminacao: { id: 'iluminacao', nome: 'Projeto de iluminação', frase: 'projeto de iluminação', icone: 'lampada',
      explica: 'Luz planejada para valorizar e usar melhor cada espaço.' },
    seguranca: { id: 'seguranca', nome: 'Segurança eletrônica', frase: 'segurança eletrônica', icone: 'camera',
      explica: 'Fechadura digital, câmeras (CFTV) e porteiro eletrônico.' },
    automacao: { id: 'automacao', nome: 'Automação', frase: 'automação', icone: 'automacao',
      explica: 'Comandos e cenas integrados, com Alexa e Zigbee.' },
    manutencao: { id: 'manutencao', nome: 'Manutenção elétrica', frase: 'manutenção elétrica', icone: 'quadro',
      explica: 'Manutenção preventiva e corretiva da instalação.' },
    gerador: { id: 'gerador', nome: 'Grupo gerador', frase: 'grupo gerador', icone: 'gerador',
      explica: 'Instalação e manutenção de grupos geradores.' },
    maquinas: { id: 'maquinas', nome: 'Máquinas industriais', frase: 'máquinas industriais', icone: 'maquina',
      explica: 'Instalação, manutenção e assistência técnica.' },
    solar: { id: 'solar', nome: 'Energia solar', frase: 'avaliação de energia solar', icone: 'sol',
      explica: 'Instalação e manutenção de energia fotovoltaica.' },
  });
  const ORDEM_SERVICOS = Object.freeze(['iluminacao', 'seguranca', 'automacao', 'manutencao', 'gerador', 'maquinas', 'solar']);

  // Pontos tocáveis de cada maquete. O id é o do serviço correspondente.
  const PONTOS = Object.freeze({
    casa: [
      { id: 'iluminacao', rotulo: 'Iluminação', nome: 'Iluminação da sala', frase: 'iluminação da sala',
        explica: 'Luminárias no teto e luz que valoriza a parede da sala.' },
      { id: 'seguranca', rotulo: 'Segurança', nome: 'Segurança na entrada', frase: 'segurança na entrada (câmera e fechadura digital)',
        explica: 'Câmera e fechadura digital na porta de entrada.' },
      { id: 'solar', rotulo: 'Solar', nome: 'Energia solar no telhado', frase: 'avaliação de energia solar',
        explica: 'Peça uma avaliação para gerar energia no seu telhado.' },
      { id: 'automacao', rotulo: 'Automação', nome: 'Automação da casa', frase: 'automação da iluminação',
        explica: 'Um comando aciona uma cena de luz pronta.' },
    ],
    comercio: [
      { id: 'iluminacao', rotulo: 'Vitrine', nome: 'Iluminação da vitrine', frase: 'iluminação da vitrine',
        explica: 'Luz dirigida para destacar o que está na vitrine.' },
      { id: 'seguranca', rotulo: 'Segurança', nome: 'Segurança da loja', frase: 'segurança eletrônica da loja',
        explica: 'Câmeras e controle de acesso para a loja.' },
      { id: 'manutencao', rotulo: 'Revisão', nome: 'Revisão elétrica', frase: 'revisão elétrica',
        explica: 'Peça uma revisão preventiva da instalação da loja.' },
      { id: 'gerador', rotulo: 'Reserva', nome: 'Energia de reserva', frase: 'energia de reserva (gerador)',
        explica: 'Converse sobre um gerador para quando a rede faltar.' },
    ],
    industria: [
      { id: 'maquinas', rotulo: 'Máquinas', nome: 'Assistência em máquinas', frase: 'assistência em máquinas industriais',
        explica: 'Peça instalação, manutenção ou assistência técnica para as máquinas.' },
      { id: 'manutencao', rotulo: 'Preventiva', nome: 'Manutenção preventiva', frase: 'manutenção elétrica preventiva',
        explica: 'Peça a revisão programada de painéis e da rede elétrica.' },
      { id: 'gerador', rotulo: 'Gerador', nome: 'Grupo gerador', frase: 'grupo gerador',
        explica: 'Peça instalação ou manutenção do grupo gerador.' },
      { id: 'solar', rotulo: 'Solar', nome: 'Avaliação solar', frase: 'avaliação de energia solar',
        explica: 'Peça uma avaliação para gerar energia na cobertura do galpão.' },
    ],
  });

  const FAIXAS = Object.freeze([
    { id: 'ate-300', rotulo: 'Até R$ 300', texto: 'em até R$ 300' },
    { id: '300-500', rotulo: 'R$ 300 a R$ 500', texto: 'entre R$ 300 e R$ 500' },
    { id: '500-1000', rotulo: 'R$ 500 a R$ 1.000', texto: 'entre R$ 500 e R$ 1.000' },
    { id: 'acima-1000', rotulo: 'Acima de R$ 1.000', texto: 'acima de R$ 1.000' },
    { id: 'nao-sei', rotulo: 'Não sei agora', texto: '' },
  ]);
  const MODOS_SOLAR = Object.freeze([
    { id: 'instalar', rotulo: 'Instalar um sistema', frase: 'instalação de energia solar' },
    { id: 'manutencao', rotulo: 'Cuidar de um sistema que já existe', frase: 'manutenção de um sistema de energia solar' },
  ]);
  const MOMENTOS = Object.freeze([
    { id: 'planejando', rotulo: 'Estou planejando', texto: 'estou planejando' },
    { id: 'obra', rotulo: 'Obra em andamento', texto: 'obra em andamento' },
    { id: 'em-uso', rotulo: 'Imóvel pronto, em uso', texto: 'imóvel pronto, em uso' },
  ]);

  const copiar = (v) => JSON.parse(JSON.stringify(v));

  function limparTexto(valor, maximo) {
    const texto = String(valor == null ? '' : valor)
      .replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u2028-\u202F\uFEFF]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return Array.from(texto).slice(0, maximo || 200).join('').trim();
  }

  function estadoInicial() {
    return {
      ambiente: 'casa',
      selecoes: { casa: [], comercio: [], industria: [] },
      detalhes: { casa: {}, comercio: {}, industria: {} },
      outro: { ativo: false, texto: '' },
      contexto: { local: '', momento: '', prazo: '', observacao: '' },
      risco: false,
      historico: [],
    };
  }

  function comHistorico(estado) {
    const novo = copiar(estado);
    novo.historico.push({ selecoes: copiar(estado.selecoes), detalhes: copiar(estado.detalhes), outro: copiar(estado.outro), contexto: copiar(estado.contexto), risco: estado.risco });
    if (novo.historico.length > 30) novo.historico.shift();
    return novo;
  }

  const ambienteValido = (a) => ORDEM.includes(a);
  const servicoValido = (id) => Object.prototype.hasOwnProperty.call(SERVICOS, id);
  const tem = (estado, ambiente, id) => ambienteValido(ambiente) && estado.selecoes[ambiente].includes(id);

  function detalhePadrao(id) {
    if (id === 'solar') return { modo: '', faixa: '', necessidade: '' };
    if (id === 'manutencao') return { observou: '' };
    return null;
  }

  function adicionar(estado, ambiente, id) {
    if (!ambienteValido(ambiente) || !servicoValido(id) || tem(estado, ambiente, id)) return estado;
    const novo = comHistorico(estado);
    novo.selecoes[ambiente].push(id);
    const padrao = detalhePadrao(id);
    if (padrao) novo.detalhes[ambiente][id] = padrao;
    return novo;
  }

  function remover(estado, ambiente, id) {
    if (!tem(estado, ambiente, id)) return estado;
    const novo = comHistorico(estado);
    novo.selecoes[ambiente] = novo.selecoes[ambiente].filter((x) => x !== id);
    delete novo.detalhes[ambiente][id]; // remover solar ou manutenção apaga as respostas ligadas
    if (id === 'manutencao' && !ORDEM.some((a) => novo.selecoes[a].includes('manutencao'))) novo.risco = false;
    return novo;
  }

  function alternar(estado, ambiente, id) {
    return tem(estado, ambiente, id) ? remover(estado, ambiente, id) : adicionar(estado, ambiente, id);
  }

  function trocarAmbiente(estado, ambiente) {
    if (!ambienteValido(ambiente) || estado.ambiente === ambiente) return estado;
    const novo = copiar(estado);
    novo.ambiente = ambiente;
    return novo;
  }

  function definirDetalhe(estado, ambiente, id, campo, valor) {
    if (!tem(estado, ambiente, id)) return estado;
    const padrao = detalhePadrao(id);
    if (!padrao || !(campo in padrao)) return estado;
    let limpo;
    if (campo === 'modo') limpo = MODOS_SOLAR.some((m) => m.id === valor) ? valor : '';
    else if (campo === 'faixa') limpo = FAIXAS.some((f) => f.id === valor) ? valor : '';
    else limpo = limparTexto(valor, LIMITES[campo]);
    const novo = copiar(estado);
    novo.detalhes[ambiente][id] = Object.assign({}, padrao, novo.detalhes[ambiente][id], { [campo]: limpo });
    return novo;
  }

  function definirOutro(estado, ativo, texto) {
    const novo = ativo !== estado.outro.ativo ? comHistorico(estado) : copiar(estado);
    novo.outro = { ativo: !!ativo, texto: ativo ? limparTexto(texto, LIMITES.outro) : '' };
    return novo;
  }

  function definirContexto(estado, campo, valor) {
    if (!(campo in estado.contexto)) return estado;
    const novo = copiar(estado);
    if (campo === 'momento') novo.contexto.momento = MOMENTOS.some((m) => m.id === valor) ? valor : '';
    else novo.contexto[campo] = limparTexto(valor, LIMITES[campo]);
    return novo;
  }

  function definirRisco(estado, risco) {
    const novo = copiar(estado);
    novo.risco = !!risco;
    return novo;
  }

  function vazio(estado) {
    return !estado.outro.ativo && ORDEM.every((a) => estado.selecoes[a].length === 0);
  }

  // Limpar zera escolhas e respostas ligadas a elas. O contexto digitado também sai.
  function limpar(estado) {
    if (vazio(estado)) return estado;
    const novo = comHistorico(estado);
    const base = estadoInicial();
    novo.selecoes = base.selecoes;
    novo.detalhes = base.detalhes;
    novo.outro = base.outro;
    novo.contexto = base.contexto;
    novo.risco = false;
    return novo;
  }

  function desfazer(estado) {
    if (!estado.historico.length) return estado;
    const novo = copiar(estado);
    const anterior = novo.historico.pop();
    novo.selecoes = anterior.selecoes;
    novo.detalhes = anterior.detalhes;
    novo.outro = anterior.outro;
    novo.risco = anterior.risco;
    // o contexto só volta se tiver sido apagado (limpar); texto digitado depois não se perde
    if (anterior.contexto && Object.values(novo.contexto).every((v) => !v)) novo.contexto = anterior.contexto;
    return novo;
  }

  const podeDesfazer = (estado) => estado.historico.length > 0;

  function ponto(ambiente, id) {
    return (PONTOS[ambiente] || []).find((p) => p.id === id) || null;
  }

  function nomeItem(ambiente, id) {
    const p = ponto(ambiente, id);
    return p ? p.nome : SERVICOS[id].nome;
  }

  function fraseItem(estado, ambiente, id) {
    if (id === 'solar') {
      const d = estado.detalhes[ambiente].solar || {};
      const modo = MODOS_SOLAR.find((m) => m.id === d.modo);
      return modo ? modo.frase : SERVICOS.solar.frase;
    }
    const p = ponto(ambiente, id);
    return p ? p.frase : SERVICOS[id].frase;
  }

  // Lista única usada pela cena, pela lista acessível, pelo contador e pelo resumo.
  function itens(estado) {
    const lista = [];
    ORDEM.forEach((ambiente) => {
      Array.from(new Set(estado.selecoes[ambiente])).forEach((id) => {
        if (!servicoValido(id)) return;
        lista.push({ ambiente, id, nome: nomeItem(ambiente, id), frase: fraseItem(estado, ambiente, id), ambienteNome: AMBIENTES[ambiente].nome });
      });
    });
    return lista;
  }

  const contar = (estado) => itens(estado).length + (estado.outro.ativo ? 1 : 0);
  const contarAmbiente = (estado, ambiente) => new Set(estado.selecoes[ambiente]).size;

  function listar(partes) {
    const unicas = Array.from(new Set(partes.filter(Boolean)));
    if (unicas.length <= 1) return unicas.join('');
    return unicas.slice(0, -1).join(', ') + ' e ' + unicas[unicas.length - 1];
  }

  const pontuar = (texto) => (/[.!?…]$/.test(texto) ? texto : texto + '.');

  function montarMensagem(estado) {
    if (vazio(estado) || estado.risco) return '';
    const grupos = ORDEM
      .map((ambiente) => ({ ambiente, frases: itens(estado).filter((i) => i.ambiente === ambiente).map((i) => i.frase) }))
      .filter((g) => g.frases.length);
    const partes = ['Olá, ATOMTECH!'];

    if (!grupos.length) partes.push('Quero solicitar uma avaliação.');
    else partes.push('Quero solicitar uma avaliação para ' + listar(grupos.map((g) => AMBIENTES[g.ambiente].posse)) + '.');

    if (grupos.length === 1) partes.push('Tenho interesse em ' + listar(grupos[0].frases) + '.');
    else grupos.forEach((g) => partes.push(AMBIENTES[g.ambiente].em + ', tenho interesse em ' + listar(g.frases) + '.'));

    if (estado.outro.ativo) {
      const outro = limparTexto(estado.outro.texto, LIMITES.outro);
      partes.push(outro ? (grupos.length ? 'Também preciso de: ' : 'Preciso de: ') + pontuar(outro) : 'Tenho um pedido diferente para explicar na conversa.');
    }

    const local = limparTexto(estado.contexto.local, LIMITES.local);
    if (local) partes.push('Local: ' + pontuar(local));

    const variosAmbientes = grupos.length > 1;
    const marca = (ambiente) => (variosAmbientes ? ' (' + AMBIENTES[ambiente].curto + ')' : '');

    grupos.forEach((g) => {
      const d = estado.detalhes[g.ambiente].solar;
      if (!d || !estado.selecoes[g.ambiente].includes('solar') || d.modo === 'manutencao') return;
      const faixa = FAIXAS.find((f) => f.id === d.faixa);
      if (faixa && faixa.texto) partes.push('Minha conta' + marca(g.ambiente) + ' fica ' + faixa.texto + ' por mês.');
    });
    grupos.forEach((g) => {
      const d = estado.detalhes[g.ambiente].manutencao;
      const texto = d && estado.selecoes[g.ambiente].includes('manutencao') ? limparTexto(d.observou, LIMITES.observou) : '';
      if (texto) partes.push('O que observei' + marca(g.ambiente) + ': ' + pontuar(texto));
    });
    grupos.forEach((g) => {
      const d = estado.detalhes[g.ambiente].solar;
      const texto = d && estado.selecoes[g.ambiente].includes('solar') && d.modo === 'manutencao' ? limparTexto(d.necessidade, LIMITES.necessidade) : '';
      if (texto) partes.push('Sobre o sistema solar' + marca(g.ambiente) + ': ' + pontuar(texto));
    });

    const momento = MOMENTOS.find((m) => m.id === estado.contexto.momento);
    if (momento) partes.push('Momento: ' + momento.texto + '.');
    const prazo = limparTexto(estado.contexto.prazo, LIMITES.prazo);
    if (prazo) partes.push('Prazo desejado: ' + pontuar(prazo));
    const observacao = limparTexto(estado.contexto.observacao, LIMITES.observacao);
    if (observacao) partes.push('Observação: ' + pontuar(observacao));

    partes.push('Podemos conversar sobre uma visita?');
    return partes.join(' ');
  }

  // Só gera link com configuração ativa, número E.164 só com dígitos e mensagem não vazia.
  function linkWhatsApp(config, mensagem) {
    if (!config || config.ativo !== true) return null;
    if (typeof config.numero !== 'string' || !/^[1-9]\d{9,14}$/.test(config.numero)) return null;
    const texto = String(mensagem || '').trim();
    if (!texto) return null;
    return 'https://wa.me/' + config.numero + '?text=' + encodeURIComponent(texto);
  }

  // Trilha de circuito: sai do símbolo da marca, corre pela borda da cena e entra até o ponto.
  // Devolve vértices em coordenadas do viewBox. É desenho, não esquema de fiação.
  function rotaTrilha(alvo, opcoes) {
    const o = Object.assign({ largura: 720, altura: 560, margem: 14, origem: [34, 34], faixa: 0, folga: 30 }, opcoes);
    const m = o.margem + o.faixa * 6;
    const x = Math.max(m + 20, Math.min(o.largura - m - 20, alvo[0]));
    const y = Math.max(m + 20, Math.min(o.altura - m - 20, alvo[1]));
    const [ox, oy] = o.origem;
    const candidatos = [
      { lado: 'topo', custo: y, pontos: [[ox, m], [x, m], [x, y - o.folga]] },
      { lado: 'esquerda', custo: x, pontos: [[m, oy], [m, y], [x - o.folga, y]] },
      { lado: 'direita', custo: o.largura - x, pontos: [[ox, m], [o.largura - m, m], [o.largura - m, y], [x + o.folga, y]] },
      { lado: 'base', custo: o.altura - y, pontos: [[m, oy], [m, o.altura - m], [x, o.altura - m], [x, y + o.folga]] },
    ];
    const melhor = candidatos.reduce((a, b) => (b.custo < a.custo ? b : a));
    return { lado: melhor.lado, pontos: [[ox, oy]].concat(melhor.pontos) };
  }

  // Caminho SVG com cantos chanfrados, no jeito de trilha de placa.
  function caminhoTrilha(pontos, chanfro) {
    const c = chanfro == null ? 9 : chanfro;
    const n = (v) => Math.round(v * 10) / 10;
    let d = 'M' + n(pontos[0][0]) + ' ' + n(pontos[0][1]);
    for (let i = 1; i < pontos.length; i += 1) {
      const [px, py] = pontos[i];
      const prox = pontos[i + 1];
      if (!prox) { d += ' L' + n(px) + ' ' + n(py); break; }
      const [ax, ay] = pontos[i - 1];
      const d1 = Math.hypot(px - ax, py - ay) || 1;
      const d2 = Math.hypot(prox[0] - px, prox[1] - py) || 1;
      const k = Math.min(c, d1 / 2, d2 / 2);
      d += ' L' + n(px - ((px - ax) / d1) * k) + ' ' + n(py - ((py - ay) / d1) * k);
      d += ' L' + n(px + ((prox[0] - px) / d2) * k) + ' ' + n(py + ((prox[1] - py) / d2) * k);
    }
    return d;
  }

  return {
    WHATSAPP, LIMITES, ORDEM, AMBIENTES, SERVICOS, ORDEM_SERVICOS, PONTOS, FAIXAS, MODOS_SOLAR, MOMENTOS,
    limparTexto, estadoInicial, tem, adicionar, remover, alternar, trocarAmbiente,
    definirDetalhe, definirOutro, definirContexto, definirRisco,
    vazio, limpar, desfazer, podeDesfazer, ponto, nomeItem, fraseItem, itens, contar, contarAmbiente,
    listar, montarMensagem, linkWhatsApp, rotaTrilha, caminhoTrilha,
  };
});
