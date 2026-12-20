// Regras puras, sem tela. Testes em tests/logica.test.js
const Logica = {
  milhar: (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.'),
  reais: (n) => 'R$ ' + Logica.milhar(n),
  titulo: (c) => `${c.marca} ${c.nome}`,
  anos: (c) => { const [a, b] = c.ano.split('/'); return a === b ? a : c.ano; },
  // km zerado no site da loja é campo não preenchido, não carro zero
  km: (c) => (c.km ? `${Logica.milhar(c.km)} km` : 'km a confirmar'),
  // o que a ficha mostra; o texto técnico do anúncio vale mais que o campo, e o que falta não aparece
  especificacoes(c) {
    const e = { Rodagem: Logica.km(c), Ano: Logica.anos(c), Motor: c.motor, Câmbio: c.cambio, Combustível: c.combustivel, Cor: c.cor, Portas: c.portas || '' };
    if (c.tipo === 'carro') { e.Câmbio = e.Câmbio || 'a confirmar'; e.Combustível = e.Combustível || 'a confirmar'; }
    return Object.entries({ ...e, ...c.tecnica }).filter(([, v]) => v);
  },
  resumo: (c) => [Logica.km(c), c.cambio, c.combustivel].filter(Boolean).join(' · '),
  naFaixa: (c, f) => !f || (c.preco >= f.de && c.preco < f.ate),
  semAcento: (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(),
  filtra(estoque, { texto = '', tipo = '', faixa = null } = {}) {
    const partes = Logica.semAcento(texto).split(/\s+/).filter(Boolean);
    return estoque.filter((c) => (!tipo || c.tipo === tipo) && Logica.naFaixa(c, faixa)
      && partes.every((p) => Logica.semAcento([c.marca, c.nome, c.versao, c.ano, c.cambio, c.combustivel, c.tipo].join(' ')).includes(p)));
  },
  // quem aparece no mirante: só quem tem imagem; sem faixa, começa pelos da abertura
  mirante(estoque, faixa, abertura) {
    const l = estoque.filter((c) => c.mirante && Logica.naFaixa(c, faixa));
    if (faixa) return l;
    const pos = (c) => { const i = abertura.indexOf(c.id); return i < 0 ? abertura.length : i; };
    return [...l].sort((a, b) => pos(a) - pos(b) || a.preco - b.preco);
  },
  anda: (i, passo, total) => (((i + passo) % total) + total) % total,
  hora: (h) => Math.floor(h) + 'h' + (h % 1 ? String(Math.round((h % 1) * 60)).padStart(2, '0') : ''),
  // dia e hora no fuso da loja, não no de quem visita
  agora(data, fuso) {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: fuso, year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(data).map((x) => [x.type, x.value]));
    return { dia: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), hora: Number(p.hour) + Number(p.minute) / 60, data: `${p.year}-${p.month}-${p.day}` };
  },
  status(t, semana, ultimoDia) {
    const h = semana[t.dia];
    if (ultimoDia && t.data && (t.data > ultimoDia || (t.data === ultimoDia && (!h || t.hora >= h[1])))) return { aberta: false, texto: 'Em férias: confirma a volta' };
    if (h && t.hora >= h[0] && t.hora < h[1]) return { aberta: true, texto: `Aberta até ${Logica.hora(h[1])}` };
    if (h && t.hora < h[0]) return { aberta: false, texto: `Abre hoje às ${Logica.hora(h[0])}` };
    for (let n = 1; n <= 7; n++) {
      const d = (t.dia + n) % 7;
      if (semana[d]) return { aberta: false, texto: `Abre ${n === 1 ? 'amanhã' : ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'][d]} às ${Logica.hora(semana[d][0])}` };
    }
    return { aberta: false, texto: 'Fechada' };
  },
  campanha: (hoje, ate) => (hoje <= ate ? `Campanha da loja até ${Number(ate.slice(8))}/${ate.slice(5, 7)}.` : 'Campanha de dezembro de 2026. A loja confirma o que está valendo.'),
  mensagem(c, troca, brinde) {
    const l = ["Oi! Vi no site da D'Kar."];
    if (c) l.push(`Tenho interesse: ${Logica.titulo(c)}${c.versao ? ' ' + c.versao : ''}, ${Logica.anos(c)}, ${Logica.km(c)}, ${Logica.reais(c.preco)}. Ainda está na loja?`);
    const t = (troca || '').trim();
    if (t) l.push(`Tenho para a troca: ${t}.`);
    if (brinde) l.push(`Quero negociar com: ${brinde}.`);
    if (!c && !t && !brinde) l.push('Estou procurando um veículo. Podem me ajudar?');
    return l.join('\n');
  },
  link: (zap, texto) => `https://wa.me/${zap || ''}?text=${encodeURIComponent(texto)}`,
};
if (typeof module !== 'undefined') module.exports = { Logica };
