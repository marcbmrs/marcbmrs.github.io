// Regras puras da sala comunal: enquadramento do palco, estado, calendário e persistência.
// Sem DOM: testadas em tests/logica.test.js.
(function (raiz, fabrica) {
  const dados = typeof module === 'object' && module.exports ? require('./dados.js') : raiz.LufaLufaDados;
  const api = fabrica(dados);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.LufaLufa = api;
})(typeof self !== 'undefined' ? self : this, function (D) {
  const CHAVE = 'lufa-lufa:v1';
  const VERSAO = 1;

  /* ---------- Palco: um só sistema de coordenadas para mídia e botões ---------- */

  const limitar = (v, min, max) => Math.min(Math.max(v, min), max);

  // Devolve a caixa do quadro (em px da janela). O quadro cobre a janela quando isso
  // não corta a área essencial; senão encolhe até ela caber e sobra espaço para a extensão ambiente.
  function calcularPalco({ vw, vh, proporcao = 9 / 16, essencial, margens = {} }) {
    const e = essencial || { x0: 0, x1: 1, y0: 0, y1: 1 };
    const topo = margens.topo || 0;
    const base = margens.base || 0;
    const alturaUtil = Math.max(vh - topo - base, 1);
    const larguraCobre = Math.max(vw, vh * proporcao);
    const larguraSegura = Math.min(vw / (e.x1 - e.x0), (alturaUtil * proporcao) / (e.y1 - e.y0));
    const largura = Math.min(larguraCobre, larguraSegura);
    const altura = largura / proporcao;
    const cx = (e.x0 + e.x1) / 2;
    const cy = (e.y0 + e.y1) / 2;
    const esquerda = largura >= vw ? limitar(vw / 2 - largura * cx, vw - largura, 0) : (vw - largura) / 2;
    const alvoTopo = topo + alturaUtil / 2 - altura * cy;
    // A base pode subir até o topo da doca, que cobre a sobra.
    const topoPalco = limitar(alvoTopo, Math.min(0, vh - base - altura), Math.max(0, vh - altura));
    return {
      largura, altura, esquerda, topo: topoPalco,
      sobraX: Math.max(0, vw - largura),
      sobraTopo: Math.max(0, topoPalco),
      sobraBase: Math.max(0, vh - (topoPalco + altura)),
    };
  }

  // Converte um ponto do quadro (fração) em px da janela.
  function pontoNaJanela(palco, ponto) {
    return { x: palco.esquerda + palco.largura * ponto.x, y: palco.topo + palco.altura * ponto.y };
  }

  // Escolhe o vídeo pela largura real exibida (px físicos).
  function escolherVideo(larguraPalco, dpr) {
    return larguraPalco * (dpr || 1) > 1000 ? 1080 : 720;
  }

  /* ---------- Calendário local ---------- */

  function diaLocal(data) {
    const d = data instanceof Date ? data : new Date(data);
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }

  function diaValido(texto) {
    if (typeof texto !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
    const [a, m, d] = texto.split('-').map(Number);
    const t = new Date(Date.UTC(a, m - 1, d));
    return t.getUTCFullYear() === a && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
  }

  // Diferença em dias de calendário, sem depender de fuso nem de horário de verão.
  function diasEntre(de, ate) {
    const n = (t) => { const [a, m, d] = t.split('-').map(Number); return Date.UTC(a, m - 1, d); };
    return Math.round((n(ate) - n(de)) / 86400000);
  }

  /* ---------- Estado ---------- */

  function estadoInicial() {
    return {
      v: VERSAO,
      primeiraVisita: null,
      ultimaVisita: null,
      visitas: 0,
      entrou: false,
      sentou: false,
      recadoLido: false,
      lugarGuardado: false,
      lugarGuardadoEm: null,
      favoritos: [],
      ajudas: [],
      receitasSalvas: [],
      receitaServida: null,
      descobertas: [],
      prefs: { som: false, cenaParada: false, luz: 'auto' },
    };
  }

  const idsRecados = () => D.RECADOS.map((r) => r.id);
  const idsReceitas = () => D.RECEITAS.map((r) => r.id);
  const idsDescobertas = () => D.DESCOBERTAS.map((d) => d.id);
  // A receita escondida só vale para quem achou o ingrediente.
  const receitasLiberadas = (descobertas) => (descobertas.includes('mel') ? [...idsReceitas(), D.RECEITA_SECRETA.id] : idsReceitas());
  const listaLimpa = (lista, validos) => (Array.isArray(lista) ? [...new Set(lista.filter((i) => validos.includes(i)))] : []);

  // Aceita qualquer coisa lida do aparelho e devolve um estado coerente.
  function normalizar(bruto) {
    const ini = estadoInicial();
    if (!bruto || typeof bruto !== 'object' || bruto.v !== VERSAO) return ini;
    const e = { ...ini };
    e.primeiraVisita = diaValido(bruto.primeiraVisita) ? bruto.primeiraVisita : null;
    e.ultimaVisita = diaValido(bruto.ultimaVisita) ? bruto.ultimaVisita : null;
    e.visitas = Number.isInteger(bruto.visitas) && bruto.visitas > 0 ? bruto.visitas : 0;
    e.entrou = bruto.entrou === true;
    e.sentou = bruto.sentou === true;
    e.lugarGuardado = e.sentou && bruto.lugarGuardado === true && diaValido(bruto.lugarGuardadoEm);
    e.lugarGuardadoEm = e.lugarGuardado ? bruto.lugarGuardadoEm : null;
    e.recadoLido = e.sentou && (bruto.recadoLido === true || e.lugarGuardado);
    e.favoritos = listaLimpa(bruto.favoritos, idsRecados());
    e.ajudas = listaLimpa(bruto.ajudas, idsRecados().filter((id) => recadoPorId(id).tipo === 'pedido' && id !== D.RECADO_PRINCIPAL));
    // Estados gravados pela primeira versão não têm descobertas nem iluminação: valem os padrões.
    e.descobertas = listaLimpa(bruto.descobertas, idsDescobertas());
    const liberadas = receitasLiberadas(e.descobertas);
    e.receitasSalvas = listaLimpa(bruto.receitasSalvas, liberadas);
    e.receitaServida = liberadas.includes(bruto.receitaServida) ? bruto.receitaServida : null;
    const p = bruto.prefs && typeof bruto.prefs === 'object' ? bruto.prefs : {};
    e.prefs = { som: p.som === true, cenaParada: p.cenaParada === true, luz: D.LUZ.preferencias.includes(p.luz) ? p.luz : 'auto' };
    return e;
  }

  function registrarVisita(estado, agora) {
    const hoje = diaLocal(agora);
    return { ...estado, primeiraVisita: estado.primeiraVisita || hoje, ultimaVisita: hoje, visitas: estado.visitas + 1 };
  }

  const marcarEntrada = (estado) => ({ ...estado, entrou: true });
  const sentar = (estado) => ({ ...estado, sentou: true });
  const lerRecado = (estado) => (estado.sentou ? { ...estado, recadoLido: true } : estado);

  // Só dá para guardar um lugar depois de ter sentado no próprio. A data não muda se repetir.
  function guardarLugar(estado, agora) {
    if (!estado.sentou || estado.lugarGuardado) return estado;
    return { ...estado, recadoLido: true, lugarGuardado: true, lugarGuardadoEm: diaLocal(agora) };
  }

  function alternar(lista, id) {
    return lista.includes(id) ? lista.filter((i) => i !== id) : [...lista, id];
  }

  function alternarFavorito(estado, id) {
    if (!recadoPorId(id)) return estado;
    return { ...estado, favoritos: alternar(estado.favoritos, id) };
  }

  function alternarAjuda(estado, id) {
    const r = recadoPorId(id);
    if (!r || r.tipo !== 'pedido' || id === D.RECADO_PRINCIPAL) return estado;
    return { ...estado, ajudas: alternar(estado.ajudas, id) };
  }

  function alternarReceitaSalva(estado, id) {
    if (!receitasLiberadas(estado.descobertas).includes(id)) return estado;
    return { ...estado, receitasSalvas: alternar(estado.receitasSalvas, id) };
  }

  function servirReceita(estado, id) {
    if (id !== null && !receitasLiberadas(estado.descobertas).includes(id)) return estado;
    return { ...estado, receitaServida: id };
  }

  function definirPreferencia(estado, nome, valor) {
    if (nome !== 'som' && nome !== 'cenaParada') return estado;
    return { ...estado, prefs: { ...estado.prefs, [nome]: valor === true } };
  }

  /* ---------- Mural e cozinha ---------- */

  function recadoPorId(id) { return D.RECADOS.find((r) => r.id === id) || null; }
  function receitaPorId(id) {
    if (id === D.RECEITA_SECRETA.id) return D.RECEITA_SECRETA;
    return D.RECEITAS.find((r) => r.id === id) || null;
  }
  // Livro de receitas: as cinco de sempre e, para quem achou o ingrediente, a página escondida.
  function receitasDoLivro(estado) {
    return receitasLiberadas(estado.descobertas).map(receitaPorId);
  }
  // Página 0 é o índice (“Como tu tá hoje?”); as demais são receitas.
  function paginasDoLivro(estado) {
    return ['indice', ...receitasLiberadas(estado.descobertas)];
  }
  function paginaDaReceita(estado, id) {
    const i = paginasDoLivro(estado).indexOf(id);
    return i > 0 ? i : 0;
  }
  function receitaDoHumor(id) {
    const h = D.HUMORES.find((x) => x.id === id);
    return h ? receitaPorId(h.receita) : null;
  }

  // O recado principal só chega ao mural depois que a pessoa senta à mesa.
  function recadosVisiveis(estado, filtro) {
    const base = D.RECADOS.filter((r) => r.id !== D.RECADO_PRINCIPAL || estado.sentou);
    if (filtro === 'pedidos') return base.filter((r) => r.tipo === 'pedido');
    if (filtro === 'favoritos') return base.filter((r) => estado.favoritos.includes(r.id));
    return base;
  }

  const temRecadoNovo = (estado) => estado.sentou && !estado.recadoLido;

  /* ---------- Dia e noite ---------- */

  const minutosDoDia = (data) => data.getHours() * 60 + data.getMinutes();

  // Período pelo relógio local do aparelho. Sem fuso fixo e sem localização.
  function periodoDaHora(data) {
    const m = minutosDoDia(data);
    return m >= D.LUZ.dia && m < D.LUZ.noite ? 'dia' : 'noite';
  }

  // A preferência salva (auto, dia, noite) é uma coisa; o cenário exibido é outra.
  function cenarioDaLuz(preferencia, data) {
    return preferencia === 'dia' || preferencia === 'noite' ? preferencia : periodoDaHora(data);
  }

  // Milissegundos até a próxima virada (06:00 ou 18:00 locais).
  function msAteVirada(data) {
    const m = minutosDoDia(data);
    const alvo = new Date(data.getTime());
    alvo.setSeconds(0, 0);
    if (m < D.LUZ.dia) alvo.setHours(0, D.LUZ.dia);
    else if (m < D.LUZ.noite) alvo.setHours(0, D.LUZ.noite);
    else { alvo.setDate(alvo.getDate() + 1); alvo.setHours(0, D.LUZ.dia); }
    return Math.max(0, alvo.getTime() - data.getTime());
  }

  function definirLuz(estado, preferencia) {
    if (!D.LUZ.preferencias.includes(preferencia)) return estado;
    return { ...estado, prefs: { ...estado.prefs, luz: preferencia } };
  }

  // Toque na janela: vai para o período oposto ao exibido e vira escolha manual.
  function alternarLuz(estado, data) {
    return definirLuz(estado, cenarioDaLuz(estado.prefs.luz, data) === 'dia' ? 'noite' : 'dia');
  }

  /* ---------- Descobertas ---------- */

  function descobertaPorId(id) { return D.DESCOBERTAS.find((d) => d.id === id) || null; }

  // Cada descoberta conta uma vez só. Devolve o estado e se foi a primeira vez.
  function descobrir(estado, id) {
    if (!descobertaPorId(id) || estado.descobertas.includes(id)) return { estado, nova: false };
    return { estado: { ...estado, descobertas: [...estado.descobertas, id] }, nova: true };
  }

  function progressoDescobertas(estado) {
    return { achadas: estado.descobertas.length, total: D.DESCOBERTAS.length };
  }

  /* ---------- Bilhete da mesa ---------- */

  function mensagemDeRetorno(estado, hoje) {
    if (!estado.lugarGuardado || !estado.lugarGuardadoEm) return null;
    const dias = diasEntre(estado.lugarGuardadoEm, hoje);
    if (dias <= 0) return D.TEXTOS.retornoMesmoDia;
    if (dias === 1) return D.TEXTOS.retornoDiaSeguinte;
    return D.TEXTOS.retornoDepois;
  }

  // nestaVisita: o lugar foi guardado agora, sem a pessoa ter saído e voltado.
  function bilheteDaMesa(estado, agora, { nestaVisita = false } = {}) {
    if (!estado.sentou) return { fase: 'chegada', linhas: [D.TEXTOS.bilheteChegada], acao: 'sentar' };
    if (!estado.lugarGuardado) {
      return { fase: 'sentado', linhas: ['Teu lugar é este. A caneca ainda tá quente.', 'Chegou um recado novo no mural.'], acao: 'mural' };
    }
    if (nestaVisita) return { fase: 'virada', linhas: [D.TEXTOS.viradaUm, D.TEXTOS.viradaDois], acao: null };
    return { fase: 'retorno', linhas: [mensagemDeRetorno(estado, diaLocal(agora)), D.TEXTOS.viradaDois], acao: null };
  }

  /* ---------- Persistência com alternativa em memória ---------- */

  function criarArmazem(storage) {
    let memoria = null;
    let persistente = false;
    try {
      if (storage) {
        const teste = `${CHAVE}:teste`;
        storage.setItem(teste, '1');
        storage.removeItem(teste);
        persistente = true;
      }
    } catch (_) { persistente = false; }
    return {
      get persistente() { return persistente; },
      ler() {
        if (persistente) {
          try { return normalizar(JSON.parse(storage.getItem(CHAVE))); } catch (_) { /* cai para a memória */ }
        }
        return normalizar(memoria);
      },
      gravar(estado) {
        memoria = JSON.parse(JSON.stringify(estado));
        if (!persistente) return false;
        try { storage.setItem(CHAVE, JSON.stringify(estado)); return true; } catch (_) { persistente = false; return false; }
      },
      limpar() {
        memoria = null;
        if (!persistente) return;
        try { storage.removeItem(CHAVE); } catch (_) { persistente = false; }
      },
    };
  }

  function linkContato() {
    return `https://wa.me/${D.CONTATO.whatsapp}?text=${encodeURIComponent(D.CONTATO.mensagem)}`;
  }

  return {
    CHAVE, VERSAO,
    calcularPalco, pontoNaJanela, escolherVideo,
    diaLocal, diaValido, diasEntre,
    estadoInicial, normalizar, registrarVisita, marcarEntrada, sentar, lerRecado, guardarLugar,
    alternarFavorito, alternarAjuda, alternarReceitaSalva, servirReceita, definirPreferencia,
    recadoPorId, receitaPorId, receitaDoHumor, receitasDoLivro, paginasDoLivro, paginaDaReceita, recadosVisiveis, temRecadoNovo,
    periodoDaHora, cenarioDaLuz, msAteVirada, definirLuz, alternarLuz,
    descobertaPorId, descobrir, progressoDescobertas,
    mensagemDeRetorno, bilheteDaMesa, criarArmazem, linkContato,
  };
});
