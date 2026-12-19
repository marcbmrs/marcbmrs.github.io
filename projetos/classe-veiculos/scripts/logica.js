// Regras puras, sem tela. Testes em tests/logica.test.js
const Logica = {
  milhar: (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.'),
  reais: (n) => 'R$ ' + Logica.milhar(n),
  hora: (h) => { const m = Math.round((h % 1) * 60); return Math.floor(h) + 'h' + (m ? String(m).padStart(2, '0') : ''); },
  anos: (c) => (c.ano === c.modelo ? c.ano : `${c.ano}/${c.modelo}`),
  titulo: (c) => `${c.marca} ${c.nome}`,

  // dia e hora no fuso da loja, não no de quem visita
  agora(data, fuso) {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: fuso, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(data).map((x) => [x.type, x.value]));
    return { dia: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), hora: Number(p.hour) + Number(p.minute) / 60 };
  },
  status(t, semana) {
    const h = semana[t.dia];
    if (h && t.hora >= h[0] && t.hora < h[1]) return { aberta: true, texto: `Aberta até ${Logica.hora(h[1])}` };
    if (h && t.hora < h[0]) return { aberta: false, texto: `Abre hoje às ${Logica.hora(h[0])}` };
    for (let n = 1; n <= 7; n++) {
      const d = (t.dia + n) % 7;
      if (semana[d]) return { aberta: false, texto: `Abre ${n === 1 ? 'amanhã' : ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'][d]} às ${Logica.hora(semana[d][0])}` };
    }
    return { aberta: false, texto: 'Fechada' };
  },

  // carros do portão, do mais barato para o mais caro
  doPortao: (estoque, id) => estoque.filter((c) => c.portoes.includes(id)).sort((a, b) => a.preco - b.preco),
  daVitrine: (estoque, ids) => ids.map((id) => estoque.find((c) => c.id === id)).filter(Boolean),
  // quem fica em cada vaga: [frente, esquerda, direita]
  vagas: (lista, i) => [0, 1, 2].slice(0, Math.min(3, lista.length)).map((n) => lista[(i + n) % lista.length]),
  anda: (i, passo, total) => (((i + passo) % total) + total) % total,

  semAcento: (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(),
  busca(estoque, texto, teto) {
    const partes = Logica.semAcento(texto || '').split(/\s+/).filter(Boolean);
    return estoque
      .filter((c) => (!teto || c.preco <= teto) && partes.every((p) => Logica.semAcento([c.marca, c.nome, c.versao, c.cor, c.ano, c.modelo, c.cambio, c.combustivel].join(' ')).includes(p)))
      .sort((a, b) => a.preco - b.preco);
  },

  // Giro: 0 = frente para quem olha, 90 = perfil indo para a direita, negativo = espelhado.
  // Só existem quatro lados desenhados; entre eles a largura é esticada até o próximo.
  LADOS: [['frente', 0], ['quarto', 45], ['perfil', 90], ['tras', 135]],
  pose(giro, lados) {
    const a = Math.min(135, Math.abs(giro)); const i = Math.min(3, Math.round(a / 45)); const nome = Logica.LADOS[i][0];
    const j = Math.min(2, Math.floor(a / 45)); const f = a / 45 - j;
    const larg = lados[Logica.LADOS[j][0]][2] * (1 - f) + lados[Logica.LADOS[j + 1][0]][2] * f;
    return { lado: nome, espelha: giro < 0 && i > 0, estica: larg / lados[nome][2], larg };
  },
  // Os desenhos que aparecem num giro e a força de cada um. Perto da troca os dois ficam juntos,
  // sempre com um deles inteiro, para o carro nunca ficar transparente.
  camadas(giro, lados) {
    const a = Math.min(135, Math.abs(giro)); const { larg } = Logica.pose(giro, lados); const j = Math.min(2, Math.floor(a / 45));
    const t = Logica.suave(j * 45 + 18, j * 45 + 27, a);
    return [[j, Math.min(1, 2 * (1 - t))], [j + 1, Math.min(1, 2 * t)]].filter(([, f]) => f > 0)
      .map(([i, forca]) => { const lado = Logica.LADOS[i][0]; return { lado, forca, espelha: giro < 0 && i > 0, estica: larg / lados[lado][2] }; });
  },
  suave: (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); },
  mistura: (a, b, t) => a + (b - a) * t,
  curva: (p0, p1, p2, t) => (1 - t) * (1 - t) * p0 + 2 * (1 - t) * t * p1 + t * t * p2,
  // valores em instantes: [[0, a], [0.4, b], [1, c]]. Passa pelos pontos sem parar no meio e sem passar do valor
  chaves(k, t) {
    const n = k.length - 1; if (t <= k[0][0]) return k[0][1]; if (t >= k[n][0]) return k[n][1];
    const i = k.findIndex((p) => t <= p[0]); const rampa = (q) => (k[q][1] - k[q - 1][1]) / (k[q][0] - k[q - 1][0]);
    const inclina = (q) => { if (q === 0 || q === n) return 0; const r = rampa(q); const s = rampa(q + 1); return r * s > 0 ? 2 * r * s / (r + s) : 0; };
    const h = k[i][0] - k[i - 1][0]; const u = (t - k[i - 1][0]) / h; const w = 1 - u;
    return k[i - 1][1] * (1 + 2 * u) * w * w + h * inclina(i - 1) * u * w * w + k[i][1] * u * u * (3 - 2 * u) - h * inclina(i) * u * u * w;
  },
  ppm: (cena, y) => cena.k * Math.max(1, y - cena.hor),
  // Ninguém para espelhado, senão o nome na grade (FIAT, BYD) fica ao contrário.
  // onde cada carro para. livre: até que altura da imagem o painel deixa ver
  lugares(cena, livre) {
    const y = Math.min(cena.frente[1], Math.max(cena.frente[0], livre)); const yf = cena.hor + (y - cena.hor) * cena.fundo;
    return [{ x: cena.centro, y, giro: 45 }, { x: cena.centro - cena.abre, y: yf, giro: 45 }, { x: cena.centro + cena.abre, y: yf, giro: 0 }];
  },

  troca(t) {
    if (!t || !t.modelo || !t.modelo.trim()) return '';
    return `Tenho para a troca: ${[t.modelo.trim(), t.ano && t.ano.trim(), t.km && `${Logica.milhar(Number(String(t.km).replace(/\D/g, '')) || 0)} km`].filter(Boolean).join(', ')}.`;
  },
  mensagem(carro, t) {
    const l = ['Oi! Vi no site da Classe.'];
    if (carro) l.push(`Quero saber do ${Logica.titulo(carro)} ${carro.versao}, ${Logica.anos(carro)}, ${Logica.milhar(carro.km)} km, ${Logica.reais(carro.preco)}. Ainda está na loja?`);
    const tr = Logica.troca(t); if (tr) l.push(tr + (carro ? '' : ' Podem avaliar?'));
    if (!carro && !tr) l.push('Estou procurando um carro. Podem me ajudar?');
    return l.join('\n');
  },
  link: (zap, texto) => `https://wa.me/${zap || ''}?text=${encodeURIComponent(texto)}`,
};

if (typeof module !== 'undefined') module.exports = { Logica };
