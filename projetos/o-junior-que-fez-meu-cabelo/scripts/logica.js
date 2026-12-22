// Regras puras da prévia (sem DOM). Testadas em tests/logica.test.js com node --test.

// Cores do provador. tons = [sombra, meio, luz] em RGB. 'chocolate' é o cabelo original.
export const CORES = [
  { id: 'chocolate', nome: 'Chocolate', tons: null, amostra: '#493027' },
  { id: 'mel', nome: 'Mel', tons: [[46, 24, 8], [176, 112, 46], [246, 214, 150]], amostra: '#B0702E' },
  { id: 'cobre', nome: 'Cobre', tons: [[52, 14, 4], [184, 74, 28], [252, 178, 116]], amostra: '#B84A1C' },
  { id: 'vermelho', nome: 'Vermelho intenso', tons: [[44, 2, 8], [168, 16, 30], [252, 120, 110]], amostra: '#A8101E' },
  { id: 'loiro', nome: 'Loiro', tons: [[78, 58, 32], [208, 176, 120], [255, 244, 212]], amostra: '#D0B078' },
  { id: 'magenta', nome: 'Magenta', tons: [[40, 2, 22], [196, 38, 120], [255, 160, 210]], amostra: '#C42678' },
  { id: 'violeta', nome: 'Violeta', tons: [[22, 8, 40], [104, 52, 170], [214, 180, 255]], amostra: '#6834AA' },
];
export const cor = (id) => CORES.find((c) => c.id === id) || CORES[0];

// Tabela de 256 tons que leva o brilho do cabelo original para a cor escolhida,
// preservando sombras e reflexos (luz baixa -> sombra, luz alta -> reflexo).
export function tabelaDeCor(id) {
  const c = cor(id); const t = new Uint8ClampedArray(256 * 3);
  if (!c.tons) { for (let i = 0; i < 256; i++) t.set([i, i, i], i * 3); return t; }
  const [s, m, l] = c.tons;
  for (let i = 0; i < 256; i++) {
    const x = Math.pow(i / 255, 0.85);
    const [a, b, k] = x < 0.45 ? [s, m, x / 0.45] : [m, l, (x - 0.45) / 0.55];
    const e = k * k * (3 - 2 * k);
    const fundo = Math.min(1, x / 0.12); // quase preto continua quase preto
    for (let j = 0; j < 3; j++) t[i * 3 + j] = (a[j] + (b[j] - a[j]) * e) * fundo;
  }
  return t;
}

// Distância percorrendo só o cabelo (grade reduzida), a partir do ponto em que a gota encostou.
// mascara: Uint8Array w*h (1 = cabelo). Devolve Float32Array com Infinity fora do cabelo.
export function distanciaNoCabelo(mascara, w, h, x0, y0) {
  const d = new Float32Array(w * h).fill(Infinity);
  // procura o pixel de cabelo mais perto do toque
  let ini = -1, melhor = Infinity;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (mascara[y * w + x]) {
    const q = (x - x0) ** 2 + (y - y0) ** 2; if (q < melhor) { melhor = q; ini = y * w + x; }
  }
  if (ini < 0) return d;
  // Dijkstra simples com fila por baldes (passos 1 e 1,4)
  d[ini] = 0; let fila = [ini], prox = [], nivel = 0; const passos = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.4], [-1, 1, 1.4], [1, -1, 1.4], [-1, -1, 1.4]];
  const baldes = new Map([[0, fila]]);
  while (baldes.size) {
    const k = Math.min(...baldes.keys()); const b = baldes.get(k); baldes.delete(k);
    for (const i of b) {
      const x = i % w, y = (i - x) / w;
      if (Math.round(d[i] * 5) !== k) continue;
      for (const [dx, dy, p] of passos) {
        const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const j = ny * w + nx; if (!mascara[j]) continue;
        const nd = d[i] + p; if (nd < d[j]) { d[j] = nd; const kk = Math.round(nd * 5); if (!baldes.has(kk)) baldes.set(kk, []); baldes.get(kk).push(j); }
      }
    }
  }
  void prox; void nivel;
  return d;
}

// Inspirações de corte (simulações ilustrativas, não são trabalhos do Júnior).
export const INSPIRACOES = [
  { id: 'camadas', titulo: 'Camadas longas', desejo: 'manter', muda: 'O comprimento fica. As camadas tiram peso das pontas e o cabelo ganha balanço.' },
  { id: 'movimento', titulo: 'Ondas com movimento', desejo: 'movimento', muda: 'Um corte que aproveita a onda natural e deixa o volume solto, sem armar.' },
  { id: 'chanel', titulo: 'Chanel de bico', desejo: 'mudar', muda: 'Mudança grande: o cabelo sobe para a altura do queixo, com linha reta e leve.' },
];
export const DESEJOS = [
  { id: 'manter', nome: 'Manter o comprimento' },
  { id: 'movimento', nome: 'Ganhar movimento' },
  { id: 'mudar', nome: 'Mudar bastante' },
];

// Frasco de cuidados: até três objetivos.
export const CUIDADOS = [
  { id: 'brilho', nome: 'Brilho', frase: 'recuperar o brilho', tom: '#E8C27A' },
  { id: 'frizz', nome: 'Frizz', frase: 'controlar o frizz', tom: '#C9A0DC' },
  { id: 'ressecamento', nome: 'Ressecamento', frase: 'cuidar do ressecamento', tom: '#E59A5B' },
  { id: 'quebra', nome: 'Quebra', frase: 'diminuir a quebra', tom: '#D96C6C' },
  { id: 'cor', nome: 'Cuidado com a cor', frase: 'manter a cor por mais tempo', tom: '#C42678' },
];
export const MAX_CUIDADOS = 3;
export function alternarCuidado(lista, id) {
  if (lista.includes(id)) return lista.filter((x) => x !== id);
  if (lista.length >= MAX_CUIDADOS || !CUIDADOS.some((c) => c.id === id)) return lista;
  return [...lista, id];
}
const junta = (l) => (l.length <= 1 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]);
export function resumoCuidados(lista) {
  const f = lista.map((id) => CUIDADOS.find((c) => c.id === id)?.frase).filter(Boolean);
  return f.length ? `Quero ${junta(f)}.` : '';
}

// Microscópio: o que a pessoa marcou para perguntar.
export const PERGUNTAS_FIO = {
  cuticula: 'por que o cabelo perde o brilho',
  cortex: 'como a cor age dentro do fio',
  ponta: 'o que fazer com as pontas duplas',
};

// Perguntas da cadeira.
export const MUDAR = [{ id: 'cor', nome: 'Cor' }, { id: 'corte', nome: 'Corte' }, { id: 'cuidados', nome: 'Cuidados' }, { id: 'nao-sei', nome: 'Ainda não sei' }];
export const PRESERVAR = [{ id: 'comprimento', nome: 'Comprimento' }, { id: 'naturalidade', nome: 'Naturalidade' }, { id: 'praticidade', nome: 'Praticidade' }, { id: 'sugestao', nome: 'Quero ouvir uma sugestão' }];
export const LIMITE_TEXTO = 240;

export function estadoInicial() {
  return { corTeste: 'chocolate', corGuardada: null, inspiracoes: [], cuidados: [], fio: [], mudar: [], preservar: [], texto: '' };
}

// Lista do que a pessoa já guardou (para "Minhas escolhas" e para a cadeira).
export function escolhas(e) {
  const l = [];
  if (e.corGuardada && e.corGuardada !== 'chocolate') l.push({ tipo: 'corGuardada', id: e.corGuardada, nome: `Cor: ${cor(e.corGuardada).nome}` });
  for (const id of e.inspiracoes) { const i = INSPIRACOES.find((x) => x.id === id); if (i) l.push({ tipo: 'inspiracoes', id, nome: `Corte: ${i.titulo}` }); }
  for (const id of e.cuidados) { const c = CUIDADOS.find((x) => x.id === id); if (c) l.push({ tipo: 'cuidados', id, nome: `Cuidado: ${c.nome}` }); }
  for (const id of e.fio) if (PERGUNTAS_FIO[id]) l.push({ tipo: 'fio', id, nome: `Dúvida: ${PERGUNTAS_FIO[id]}` });
  return l;
}
export function remover(e, tipo, id) {
  if (tipo === 'corGuardada') return { ...e, corGuardada: null };
  return { ...e, [tipo]: (e[tipo] || []).filter((x) => x !== id) };
}

const minus = (s) => s.charAt(0).toLowerCase() + s.slice(1);
export function limparTexto(t) {
  return String(t || '').replace(/\s+/g, ' ').trim().slice(0, LIMITE_TEXTO);
}

// Mensagem em linguagem natural. Omite o que está vazio e não repete assuntos.
export function montarMensagem(e) {
  const gostei = [];
  if (e.corGuardada && e.corGuardada !== 'chocolate') gostei.push('do tom ' + minus(cor(e.corGuardada).nome));
  const cortes = e.inspiracoes.map((id) => INSPIRACOES.find((x) => x.id === id)).filter(Boolean);
  if (cortes.length) gostei.push((cortes.length === 1 ? 'da inspiração de ' : 'das inspirações de ') + junta(cortes.map((c) => minus(c.titulo))));
  const frases = [];
  if (gostei.length) frases.push(`Gostei ${junta(gostei)}.`);
  const mudar = e.mudar.filter((x) => x !== 'nao-sei' && MUDAR.some((m) => m.id === x));
  if (mudar.length) frases.push(`Tenho vontade de mudar ${junta(mudar.map((m) => (({ cor: 'a cor', corte: 'o corte', cuidados: 'os cuidados' })[m])))}.`);
  else if (e.mudar.includes('nao-sei')) frases.push('Ainda não sei bem o que mudar.');
  const pres = e.preservar.filter((x) => x !== 'sugestao').map((id) => PRESERVAR.find((p) => p.id === id)?.nome).filter(Boolean);
  if (pres.length) frases.push(`Quero manter ${junta(pres.map((p) => (p === 'Comprimento' ? 'o comprimento' : p === 'Naturalidade' ? 'a naturalidade' : 'a praticidade')))}.`);
  if (e.preservar.includes('sugestao')) frases.push('Quero ouvir a tua sugestão.');
  const cuid = resumoCuidados(e.cuidados);
  if (cuid) frases.push(cuid.replace(/^Quero /, 'Também quero '));
  const fio = e.fio.map((id) => PERGUNTAS_FIO[id]).filter(Boolean);
  if (fio.length) frases.push(`Fiquei com dúvida sobre ${junta(fio)}.`);
  const t = limparTexto(e.texto); if (t) frases.push(/[.!?]$/.test(t) ? t : t + '.');
  if (!frases.length) return 'Oi, Júnior! Queria uma orientação sobre o meu cabelo. Podemos conversar sobre um horário?';
  return `Oi, Júnior! ${frases.join(' ')} Podemos conversar sobre um horário?`;
}

// WhatsApp do Júnior (número público da bio do Instagram; uso autorizado por Marcos em 22/12/2026).
export const WHATSAPP_JUNIOR = '5551993875271';
export const linkJunior = (texto) => `https://wa.me/${WHATSAPP_JUNIOR}?text=` + encodeURIComponent(texto);

export const FERRAMENTAS = ['cortes', 'cores', 'fio', 'cuidados', 'junior', 'inspiracoes', 'cadeira', 'escolhas', 'opcoes'];
export const ferramentaDoHash = (h) => { const n = String(h || '').replace(/^#/, ''); return FERRAMENTAS.includes(n) ? n : null; };

// O que pode ficar guardado na sessão (o texto livre nunca é guardado).
export function paraGuardar(e) { const { texto, ...resto } = e; void texto; return resto; }
export function lerGuardado(obj) {
  const b = estadoInicial(); if (!obj || typeof obj !== 'object') return b;
  const lista = (v, ok) => (Array.isArray(v) ? v.filter(ok) : []);
  return {
    ...b,
    corTeste: CORES.some((c) => c.id === obj.corTeste) ? obj.corTeste : 'chocolate',
    corGuardada: CORES.some((c) => c.id === obj.corGuardada) ? obj.corGuardada : null,
    inspiracoes: lista(obj.inspiracoes, (x) => INSPIRACOES.some((i) => i.id === x)),
    cuidados: lista(obj.cuidados, (x) => CUIDADOS.some((i) => i.id === x)).slice(0, MAX_CUIDADOS),
    fio: lista(obj.fio, (x) => x in PERGUNTAS_FIO),
    mudar: lista(obj.mudar, (x) => MUDAR.some((i) => i.id === x)),
    preservar: lista(obj.preservar, (x) => PRESERVAR.some((i) => i.id === x)),
  };
}
