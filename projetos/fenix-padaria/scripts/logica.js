// Regras puras, sem tela. Testes em tests/logica.test.js
const Logica = {
  reais: (v) => { const [i, c] = v.toFixed(2).split('.'); return 'R$ ' + i.replace(/\B(?=(\d{3})+$)/g, '.') + ',' + c; },
  hora: (h) => Math.floor(h) + 'h' + (h % 1 ? String(Math.round((h % 1) * 60)).padStart(2, '0') : ''),
  agora(data, fuso) { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: fuso, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(data).map((x) => [x.type, x.value])); return { dia: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), hora: Number(p.hour) + Number(p.minute) / 60 }; },
  status({ dia, hora }, loja) { const [a, f] = loja.horarios[dia]; if (hora >= a && hora < f) return { aberta: true, texto: `Aberta até as ${Logica.hora(f)}` }; return { aberta: false, texto: hora < a ? `Abre hoje às ${Logica.hora(a)}` : `Abre amanhã às ${Logica.hora(loja.horarios[(dia + 1) % 7][0])}` }; },
  passo: (p) => (p.grupo === 'festa' ? 25 : 1),
  valor: (p, q) => (p.grupo === 'festa' ? p.preco * q / 100 : p.preco * q),
  limpar(sacola, produtos) { const s = {}; for (const p of produtos) { const n = Math.floor(Number(sacola?.[p.id]) / Logica.passo(p)) * Logica.passo(p); if (n > 0) s[p.id] = Math.min(n, p.grupo === 'festa' ? 1000 : 50); } return s; },
  festa(pessoas, F) {
    const n = Math.min(F.max, Math.max(F.min, Math.round((Number(pessoas) || F.min) / F.passo) * F.passo)); const kits = Math.floor(n / F.kit.pessoas), meias = n % F.kit.pessoas ? 1 : 0;
    return { pessoas: n, kits, meias, fritos: kits * F.kit.fritos + meias * F.meia.fritos, assados: kits * F.kit.assados + meias * F.meia.assados, fatias: n, preco: kits * F.kit.preco + meias * F.meia.preco, ficticio: meias > 0 };
  },
  buffet({ adultos, criancas }, B) { const a = Math.max(0, Math.min(40, adultos | 0)), c = Math.max(0, Math.min(40, criancas | 0)); return { adultos: a, criancas: c, total: B.preco * a + B.preco / 2 * c, reserva: a + c > B.semReserva }; },
  // comanda: { sacola, baguetes: [{recheios, meio}], festa: n | 0, buffet: {adultos, criancas} | null }
  linhas(c, D) {
    const l = [];
    for (const p of D.PRODUTOS) if (c.sacola[p.id]) l.push({ chave: 'p:' + p.id, qtd: c.sacola[p.id], nome: p.nome + (p.nota ? ` (${p.nota})` : ''), valor: Logica.valor(p, c.sacola[p.id]), ficticio: !!p.ficticio });
    c.baguetes.forEach((b, i) => l.push({ chave: 'b:' + i, qtd: 1, nome: `${b.meio ? 'Meio baguete' : 'Baguete'}: ${b.recheios.map((r) => D.BAGUETE.recheios.find((x) => x.id === r)?.nome.toLowerCase()).filter(Boolean).join(', ')}`, valor: b.meio ? D.BAGUETE.meio : D.BAGUETE.preco, ficticio: true }));
    if (c.festa) { const f = Logica.festa(c.festa, D.FESTA); l.push({ chave: 'festa', qtd: 1, nome: `Festa para ${f.pessoas}: torta de ${f.fatias} fatias, ${f.fritos} fritos e ${f.assados} assados`, valor: f.preco, ficticio: f.ficticio }); }
    if (c.buffet) { const b = Logica.buffet(c.buffet, D.BUFFET); if (b.adultos + b.criancas) l.push({ chave: 'buffet', qtd: 1, nome: `Buffet de Vó: ${b.adultos} ${b.adultos === 1 ? 'adulto' : 'adultos'}${b.criancas ? ` e ${b.criancas} ${b.criancas === 1 ? 'criança' : 'crianças'} até 7 anos` : ''}`, valor: b.total, ficticio: false }); }
    return l;
  },
  total: (linhas) => linhas.reduce((s, i) => s + i.valor, 0),
  texto: (linhas) => ['Oi! Montei meu pedido no site:', '', ...linhas.map((i) => `${i.qtd > 1 ? i.qtd + ' ' : ''}${i.nome}: ${Logica.reais(i.valor)}`), '', `Total: ${Logica.reais(Logica.total(linhas))}`, '', '(Demonstração de um conceito da Marcos Dev, com preços de exemplo.)'].join('\n'),
  // sem número de propósito: com preço de exemplo, o pedido não pode cair no WhatsApp da padaria
  link: (linhas) => 'https://wa.me/?text=' + encodeURIComponent(Logica.texto(linhas)),
};
if (typeof module !== 'undefined') module.exports = Logica;
