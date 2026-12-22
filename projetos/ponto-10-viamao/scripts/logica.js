// Regras puras, sem tela. Testes em tests/logica.test.js
const Logica = {
  reais: (v) => { const [i, c] = (Math.round(v * 100) / 100).toFixed(2).split('.'); return 'R$ ' + i.replace(/\B(?=(\d{3})+$)/g, '.') + ',' + c; },
  hora: (h) => Math.floor(h) + 'h' + (h % 1 ? String(Math.round((h % 1) * 60)).padStart(2, '0') : ''),

  // "P ao GG", "G1 ao G3", "4 ao 8", "24/25 ao 32/33", "Único" viram a lista de botões de tamanho
  tamanhos(texto) {
    const t = String(texto).trim();
    if (/^único$/i.test(t)) return ['Único'];
    const [a, b] = t.split(/\s+ao\s+/i);
    if (!b) return [t];
    const letras = ['PP', 'P', 'M', 'G', 'GG', 'XG'];
    if (letras.includes(a) && letras.includes(b)) return letras.slice(letras.indexOf(a), letras.indexOf(b) + 1);
    if (/^G\d$/.test(a) && /^G\d$/.test(b)) { const r = []; for (let n = +a[1]; n <= +b[1]; n++) r.push('G' + n); return r; }
    if (a.includes('/')) { const r = []; for (let n = +a.split('/')[0]; n <= +b.split('/')[0]; n += 2) r.push(`${n}/${n + 1}`); return r; }
    const x = +a, y = +b; if (Number.isNaN(x) || Number.isNaN(y)) return [t];
    const passo = x >= 4 && (y - x) % 2 === 0 ? 2 : 1; const r = [];
    for (let n = x; n <= y; n += passo) r.push(String(n));
    return r;
  },

  // dia e hora no fuso da loja, não no de quem visita
  agora(data, fuso) {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: fuso, year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(data).map((x) => [x.type, x.value]));
    return { data: `${p.year}-${p.month}-${p.day}`, dia: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), hora: Number(p.hour) + Number(p.minute) / 60 };
  },
  proximoDia(data, n = 1) { const d = new Date(data + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); },
  // horário de um dia: [abre, fecha] ou null (fechado). Datas especiais vencem a semana normal
  horarioDo(loja, data, dia) { return data in (loja.especiais || {}) ? loja.especiais[data] : loja.semana[dia]; },
  status(t, loja) {
    const h = Logica.horarioDo(loja, t.data, t.dia);
    if (h && t.hora >= h[0] && t.hora < h[1]) return { aberta: true, texto: `Aberta até as ${Logica.hora(h[1])}` };
    if (h && t.hora < h[0]) return { aberta: false, texto: `Abre hoje às ${Logica.hora(h[0])}` };
    for (let n = 1; n <= 7; n++) {
      const d = Logica.proximoDia(t.data, n), w = (t.dia + n) % 7, p = Logica.horarioDo(loja, d, w);
      if (p) return { aberta: false, texto: `Abre ${n === 1 ? 'amanhã' : ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'][w]} às ${Logica.hora(p[0])}` };
    }
    return { aberta: false, texto: 'Fechada' };
  },

  // promoção vale de "inicio" a "fim" (datas da loja, inclusive)
  promoAtiva: (promo, data) => !!promo && data >= promo.inicio && data <= promo.fim,
  cupom(total, passo) { const c = Math.floor(Math.round(total * 100) / (passo * 100)); return { cupons: c, falta: Math.round((passo * (c + 1) - total) * 100) / 100 }; },

  // look: { cima, baixo, inteira, pes } com ids; peça inteira tira cima e baixo, e o contrário
  vestir(look, peca) {
    const l = { ...look };
    if (l[peca.slot] === peca.id) { delete l[peca.slot]; return l; }
    if (peca.slot === 'inteira') { delete l.cima; delete l.baixo; }
    if (peca.slot === 'cima' || peca.slot === 'baixo') delete l.inteira;
    l[peca.slot] = peca.id; return l;
  },
  resumoLook(look, pecas, sacola) {
    const ps = Logica.pecasDoLook(look, pecas);
    const novas = ps.filter(p => !sacola.some(i => i.id === p.id));
    const soma = lista => lista.reduce((v,p) => v + p.preco, 0);
    const adicional = soma(novas);
    return { novas, adicional, total: soma(ps), previsto: adicional + Logica.total(Logica.linhas(sacola,pecas)) };
  },
  combinar(pecas, para, limite) {
    const disponiveis = pecas.filter(p => Logica.doPublico(p,para) && p.preco <= limite);
    const tipo = slot => disponiveis.filter(p => p.slot === slot);
    const bases = tipo('inteira').map(p => [p]);
    for (const a of tipo('cima')) for (const b of tipo('baixo')) {
      if (a.publico.some(x=>b.publico.includes(x)) && Logica.tamanhos(a.tamanhos).some(t=>Logica.serve(b,t))) bases.push([a,b]);
    }
    const candidatos = [];
    for (const base of bases) {
      candidatos.push(base);
      for (const sapato of tipo('pes')) {
        if (base.every(p => p.publico.some(x=>sapato.publico.includes(x)))) candidatos.push([...base,sapato]);
      }
    }
    const soma = ps => ps.reduce((v,p)=>v+p.preco,0);
    let opcoes = candidatos.filter(ps=>soma(ps)<=limite);
    if (!opcoes.length) opcoes = disponiveis.filter(p=>p.slot !== 'pes').map(p=>[p]);
    return opcoes.sort((a,b)=>b.length-a.length || soma(b)-soma(a))
      .map(ps=>Object.fromEntries(ps.map(p=>[p.slot,p.id])));
  },
  validarSalvos(itens, pecas) {
    const validos = [];
    if (!Array.isArray(itens)) return validos;
    for (const item of itens) {
      if (!item?.look || !['mulher','homem','crianca'].includes(item.para)) continue;
      const ps = Logica.pecasDoLook(item.look,pecas);
      if (!ps.length || ps.length !== Object.keys(item.look).length ||
          ps.some(p=>item.look[p.slot]!==p.id || !Logica.doPublico(p,item.para)) ||
          (item.look.inteira && (item.look.cima || item.look.baixo))) continue;
      const look = Object.fromEntries(ps.map(p=>[p.slot,p.id]));
      if (!validos.some(i=>i.para===item.para && JSON.stringify(i.look)===JSON.stringify(look)))
        validos.push({para:item.para,look});
    }
    return validos;
  },
  // setas e deslizar no espelho: a próxima peça da lista, dando a volta
  vizinha(lista, atual, passo) {
    if (!lista.length) return null;
    const i = lista.findIndex((p) => p.id === atual);
    if (i < 0) return lista[passo > 0 ? 0 : lista.length - 1].id;
    return lista[(i + passo + lista.length) % lista.length].id;
  },
  semTamanho: (sacola) => sacola.filter((i) => !i.tam).length,
  pecasDoLook: (look, pecas) => ['inteira', 'cima', 'baixo', 'pes'].map((s) => pecas.find((p) => p.id === look[s])).filter(Boolean),
  doPublico: (p, para) => (para === 'crianca' ? p.publico.some((x) => ['menina', 'menino', 'bebe'].includes(x)) : p.publico.includes(para)),

  // sacola: [{ id, tam, qtd }]
  limpar(sacola, pecas) {
    const r = [];
    for (const i of Array.isArray(sacola) ? sacola : []) {
      const p = pecas.find((x) => x.id === i?.id); const q = Math.floor(Number(i?.qtd));
      if (!p || !(q > 0)) continue;
      const tam = Logica.tamanhos(p.tamanhos).includes(i.tam) ? i.tam : '';
      const j = r.find((x) => x.id === p.id && x.tam === tam);
      if (j) j.qtd = Math.min(j.qtd + q, 20); else r.push({ id: p.id, tam, qtd: Math.min(q, 20) });
    }
    return r;
  },
  // soma (ou tira, com qtd negativa) uma peça num tamanho; some da lista ao chegar a zero
  por(sacola, id, tam, qtd = 1) { const s = sacola.map((x) => ({ ...x })); const j = s.find((x) => x.id === id && x.tam === tam); if (j) j.qtd = Math.max(0, Math.min(20, j.qtd + qtd)); else if (qtd > 0) s.push({ id, tam, qtd: Math.min(qtd, 20) }); return s.filter((x) => x.qtd > 0); },
  linhas: (sacola, pecas) => sacola.map((i) => { const p = pecas.find((x) => x.id === i.id); return p && { ...i, nome: p.nome, preco: p.preco, valor: p.preco * i.qtd }; }).filter(Boolean),
  total: (linhas) => Math.round(linhas.reduce((s, l) => s + l.valor, 0) * 100) / 100,
  texto(linhas, loja, promo, presentes = []) {
    const t = Logica.total(linhas);
    return [
      `Oi! Montei minha sacola no site e queria reservar na loja ${loja.nome}:`, '',
      ...linhas.map((l) => `${l.qtd}x ${l.nome}${l.tam ? ` (tam. ${l.tam})` : ' (tamanho a combinar)'}: ${Logica.reais(l.valor)}`), '',
      `Total: ${Logica.reais(t)}`,
      ...(promo && Logica.cupom(t, promo.passo).cupons ? [`Pelo ${promo.nome}, isso dá ${Logica.cupom(t, promo.passo).cupons} ${Logica.cupom(t, promo.passo).cupons > 1 ? 'cupons' : 'cupom'} para o sorteio.`] : []),
      ...(presentes.length ? ['', `É para presente: ${presentes.map((p) => `${p.nome} (${p.pecas})`).join('; ')}. Vocês embrulham?`] : []),
      '', 'Vocês têm essas peças? Preços que vi no Instagram de vocês.',
    ].join('\n');
  },
  link: (numero, texto) => `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`,

  // presente: tamanhos que existem para aquele público e se a peça serve
  tamanhosDoPublico(pecas, para) {
    const v = []; for (const p of pecas) if (p.publico.includes(para) && p.slot !== 'pes') for (const t of Logica.tamanhos(p.tamanhos)) if (t !== 'Único' && !v.includes(t)) v.push(t);
    return [...v.filter((t) => /^\d+$/.test(t)).sort((a, b) => a - b), ...v.filter((t) => !/^\d+$/.test(t))];
  },
  serve: (p, tam) => !tam || Logica.tamanhos(p.tamanhos).includes(tam) || Logica.tamanhos(p.tamanhos).includes('Único'),
  // presente: principal (a peça mais completa até o teto), mais em conta e um combo para impressionar
  presente(pecas, para, teto) {
    const ok = pecas.filter((p) => p.publico.includes(para) && p.preco <= teto).sort((a, b) => b.preco - a.preco || a.id.localeCompare(b.id));
    if (!ok.length) return null;
    const roupa = ok.filter((p) => p.slot !== 'pes');
    const principal = roupa[0] || ok[0];
    const conta = [...ok].reverse().find((p) => p.id !== principal.id) || null;
    let combo = null;
    const pares = [['cima', 'baixo'], ['inteira', 'pes'], ['cima', 'pes']];
    for (const [a, b] of pares) for (const x of ok.filter((p) => p.slot === a)) for (const y of ok.filter((p) => p.slot === b)) {
      const s = x.preco + y.preco; if (s <= teto && (!combo || s > combo.total)) combo = { pecas: [x, y], total: s };
    }
    return { principal, conta, combo };
  },
};
if (typeof module !== 'undefined') module.exports = Logica;
