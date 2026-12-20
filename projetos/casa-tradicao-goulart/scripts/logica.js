// Regras puras, sem tela. Testes em tests/logica.test.js

// Área útil do salão da maquete, em metros. Ilustrativa: não é a planta da Casa.
export const SALAO = { x0: -9, x1: 9, z0: -5.5, z1: 5.5, mesaCafe: -4.1 };
export const MINIMO = 10;

const centro = (i, total, passo) => (i - (total - 1) / 2) * passo;
// reparte n pessoas em k mesas, com diferença de no máximo uma
export const reparte = (n, k) => Array.from({ length: k }, (_, i) => Math.floor(n / k) + (i < n % k ? 1 : 0));

// pontos de uma grade, do meio para fora: com pouca gente as mesas ficam juntas no centro
function grade(cols, lins, px, pz, cx, cz) {
  const g = [];
  for (let i = 0; i < cols; i++) for (let j = 0; j < lins; j++) g.push({ x: cx + centro(i, cols, px), z: cz + centro(j, lins, pz) });
  return g.sort((a, b) => Math.hypot(a.x - cx, (a.z - cz) * 1.3) - Math.hypot(b.x - cx, (b.z - cz) * 1.3) || a.x - b.x || a.z - b.z);
}

function emRoda(mesas, n, raio, giro) {
  const lugares = [];
  reparte(n, mesas.length).forEach((q, m) => {
    for (let i = 0; i < q; i++) {
      const a = giro + (i / q) * Math.PI * 2;
      lugares.push({ x: mesas[m].x + Math.cos(a) * raio, z: mesas[m].z + Math.sin(a) * raio, r: Math.PI / 2 - a + Math.PI });
    }
  });
  return lugares;
}

// Devolve mesas e lugares para n pessoas. r é para onde a pessoa olha (0 = +z).
export function montagem(forma, n) {
  const frente = -Math.PI / 2; // o telão fica na ponta -x
  if (forma === 'auditorio') {
    const lugares = [];
    for (let i = 0; i < n; i++) {
      const fila = Math.floor(i / 8), c = i % 8;
      lugares.push({ x: -5.4 + fila * 1.08, z: 0.65 + centro(c, 8, 0.92) + (c < 4 ? -0.45 : 0.45), r: frente });
    }
    return { tipo: null, mesas: [], lugares, cadeiras: true };
  }
  if (forma === 'trabalho') {
    const mesas = [], lugares = [], k = Math.ceil(n / 5);
    reparte(n, k).forEach((q, m) => {
      const x = -5.6 + Math.floor(m / 2) * 1.42, z = 0.65 + (m % 2 ? 2.2 : -2.2);
      mesas.push({ x, z });
      for (let i = 0; i < q; i++) lugares.push({ x: x + 0.66, z: z + centro(i, q, 0.78), r: frente });
    });
    return { tipo: 'reta', mesas, lugares, cadeiras: true };
  }
  if (forma === 'bistro') {
    const mesas = grade(7, 4, 2.1, 2.25, 1.1, 0.75).slice(0, Math.ceil(n / 4));
    return { tipo: 'alta', mesas, lugares: emRoda(mesas, n, 0.74, Math.PI / 4), cadeiras: false };
  }
  const mesas = grade(5, 3, 3, 2.85, 1.4, 0.62).slice(0, Math.ceil(n / 8));
  return { tipo: 'redonda', mesas, lugares: emRoda(mesas, n, 1.2, Math.PI / 8), cadeiras: true };
}

export const limita = (n, max) => Math.min(max, Math.max(MINIMO, Math.round(Number(n) || MINIMO)));

const dois = (n) => String(n).padStart(2, '0');
export const isoLocal = (d) => `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
export function dataValida(iso, hoje) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return false;
  const [a, m, d] = iso.split('-').map(Number), t = new Date(a, m - 1, d);
  return t.getMonth() === m - 1 && t.getDate() === d && iso >= isoLocal(hoje);
}
const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
export function dataPorExtenso(iso) {
  const [a, m, d] = iso.split('-').map(Number);
  return `${DIAS[new Date(a, m - 1, d).getDay()]}, ${dois(d)}/${dois(m)}/${a}`;
}

export function quando(p) {
  const turno = { manha: 'de manhã', tarde: 'à tarde', noite: 'à noite' }[p.periodo];
  return p.data ? `${dataPorExtenso(p.data)}, ${turno}` : `data a combinar, ${turno}`;
}
export const convidados = (p, cap) => (p.acima ? `mais de ${cap} (vejam se é possível)` : `cerca de ${p.pessoas}`);

export function mensagem(p, ocasiao, casa) {
  return [
    `Oi! Montei um evento no site da ${casa.nome} e queria um orçamento.`,
    '',
    `Ocasião: ${ocasiao.nome}`,
    `Convidados: ${convidados(p, casa.capacidade)}`,
    `Coffee break: ${p.cafe ? 'sim, me contem as opções' : 'não preciso'}`,
    `Quando: ${quando(p)}`,
    '',
    'Essa data está livre? Se tiver outra forma melhor de montar, me digam.',
  ].join('\n').replace('Essa data está livre? Se', p.data ? 'Essa data está livre? Se' : 'Se');
}
export const linkWhats = (numero, texto) => (/^\d{12,13}$/.test(numero) ? `https://wa.me/${numero}?text=${encodeURIComponent(texto)}` : '');

// Horário geral divulgado pela Casa (página de contato, 20/12/2026): todos os dias, das 7h30 às 21h.
// Conta no horário de Brasília, seja qual for o fuso do aparelho.
export const HORARIO = { abre: 7 * 60 + 30, fecha: 21 * 60 };
export function horaDeBrasilia(agora) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(agora).map((x) => [x.type, x.value]));
  return Number(p.hour) * 60 + Number(p.minute);
}
const hm = (m) => `${Math.floor(m / 60)}h${m % 60 ? dois(m % 60) : ''}`;
export function situacao(agora, h = HORARIO) {
  const m = horaDeBrasilia(agora);
  if (m >= h.abre && m < h.fecha) return { aberto: true, texto: 'Aberto agora', detalhe: `Fecha às ${hm(h.fecha)}` };
  return { aberto: false, texto: 'Fechado agora', detalhe: `Abre ${m < h.abre ? 'hoje' : 'amanhã'} às ${hm(h.abre)}` };
}
