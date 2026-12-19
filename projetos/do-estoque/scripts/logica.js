// Regras puras, sem tela. Testes em tests/logica.test.js
const Logica = {
  reais: (v) => { const [i, c] = (Math.round(v * 100) / 100).toFixed(2).split('.'); return 'R$ ' + i.replace(/\B(?=(\d{3})+$)/g, '.') + ',' + c; },
  hora: (h) => Math.floor(h) + 'h' + (h % 1 ? String(Math.round((h % 1) * 60)).padStart(2, '0') : ''),

  // dia e hora no fuso da loja, não no de quem visita
  agora(data, fuso) {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: fuso, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(data).map((x) => [x.type, x.value]));
    return { data: `${p.year}-${p.month}-${p.day}`, hora: Number(p.hour) + Number(p.minute) / 60 };
  },
  somaDias(data, n) { const d = new Date(data + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); },
  diaDaSemana: (data) => new Date(data + 'T12:00:00Z').getUTCDay(),
  horarioDo: (loja, data) => loja.especiais[data] || loja.semana[Logica.diaDaSemana(data)],
  status(t, loja) {
    const h = Logica.horarioDo(loja, t.data);
    if (t.hora >= h[0] && t.hora < h[1]) return { aberta: true, texto: `Aberta até ${Logica.hora(h[1])}` };
    if (t.hora < h[0]) return { aberta: false, texto: `Abre hoje às ${Logica.hora(h[0])}` };
    return { aberta: false, texto: `Abre amanhã às ${Logica.hora(Logica.horarioDo(loja, Logica.somaDias(t.data, 1))[0])}` };
  },

  // oferta vale até o dia "ate", inclusive; depois some sozinha da prateleira
  emOferta: (p, hoje) => !!p.ate && hoje <= p.ate,
  ofertas: (produtos, hoje) => produtos.filter((p) => Logica.emOferta(p, hoje)),
  prazo(ate, hoje) {
    if (hoje > ate) return null;
    if (hoje === ate) return { texto: 'Último dia', urgente: true };
    if (Logica.somaDias(hoje, 1) === ate) return { texto: 'Até amanhã', urgente: false };
    if (Logica.somaDias(hoje, 6) >= ate) return { texto: 'Até ' + ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'][Logica.diaDaSemana(ate)], urgente: false };
    return { texto: `Até ${ate.slice(8)}/${ate.slice(5, 7)}`, urgente: false };
  },
  // o conceito não fica vazio quando a promoção real acabar: volta para o dia dele
  diaDoSite: (hoje, produtos, conceito) => (!conceito || Logica.ofertas(produtos, hoje).length ? hoje : conceito),
  doSetor: (produtos, setor, hoje) => produtos.filter((p) => p.setor === setor).sort((a, b) => Logica.emOferta(b, hoje) - Logica.emOferta(a, hoje)),
  diaMes: (data) => `${data.slice(8)}/${data.slice(5, 7)}`,
  // tipos que existem nesses produtos, na ordem em que aparecem
  tipos(produtos) { const m = new Map(); for (const p of produtos) m.set(p.tipo, (m.get(p.tipo) || 0) + 1); return [...m].map(([nome, n]) => ({ nome, n })); },
  // sem preço vai para o fim quando a ordem é por preço
  ordena(produtos, ordem, hoje) {
    if (ordem === 'az') return [...produtos].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    const v = (p) => Logica.precoHoje(p, hoje);
    if (ordem === 'menor') return [...produtos].sort((a, b) => (v(a) ?? Infinity) - (v(b) ?? Infinity) || 0);
    if (ordem === 'maior') return [...produtos].sort((a, b) => (v(b) ?? -1) - (v(a) ?? -1));
    return produtos;
  },
  // oferta vencida não mostra mais o valor
  precoHoje: (p, hoje) => (p.preco && (!p.ate || hoje <= p.ate) ? p.preco : null),

  // kit: quanto sai cada peça. economia: só quando o post mostrou o preço antigo
  cada(p, hoje) { const v = Logica.precoHoje(p, hoje); return v && p.un > 1 ? Math.round(v / p.un * 100) / 100 : null; },
  economia(p, hoje) { const v = Logica.precoHoje(p, hoje); return v && p.de > v ? Math.round((p.de - v) * 100) / 100 : 0; },

  // lista: { id: quantidade }
  muda(lista, id, n) { const l = { ...lista }; const q = Math.min(99, (l[id] || 0) + n); if (q > 0) l[id] = q; else delete l[id]; return l; },
  limpa(lista, produtos) { const ids = new Set(produtos.map((p) => p.id)); return Object.fromEntries(Object.entries(lista || {}).filter(([id, q]) => Number.isInteger(q) && q > 0 && q < 100 && ids.has(id))); },
  resumo(lista, produtos, hoje) {
    const itens = Object.entries(lista).map(([id, q]) => { const p = produtos.find((x) => x.id === id); const v = Logica.precoHoje(p, hoje); return { p, q, v, sub: v ? Math.round(v * q * 100) / 100 : null }; });
    return { itens, qtd: itens.reduce((s, i) => s + i.q, 0), total: Math.round(itens.reduce((s, i) => s + (i.sub || 0), 0) * 100) / 100, semPreco: itens.filter((i) => !i.v).length, ficticios: itens.filter((i) => i.v && i.p.ficticio).length, economia: Math.round(itens.reduce((s, i) => s + Logica.economia(i.p, hoje) * i.q, 0) * 100) / 100 };
  },
  mensagem(r) {
    const l = r.itens.map((i) => `• ${i.q}x ${i.p.nome}${i.p.det ? ` (${i.p.det})` : ''}${i.v ? ': ' + Logica.reais(i.sub) : ': ver preço'}`);
    return ['Oi! Montei minha lista no site:', '', ...l, '', `Total: ${Logica.reais(r.total)}${r.semPreco ? ' + itens sem preço' : ''}`, ...(r.ficticios ? ['(Site conceito: tem preço fictício nesta lista.)'] : []), 'Ainda tem tudo na loja?'].join('\n');
  },
  // ---------- busca: sem acento, aceita plural, apelido e erro de digitação ----------
  limpo: (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''),
  palavras: (s) => (Logica.limpo(s).match(/[a-z0-9]+/g) || []),
  radical: (w) => (w.length < 4 ? w : w.replace(/oes$|aes$/, 'ao').replace(/(r|z)es$/, '$1').replace(/s$/, '')),
  distancia(a, b) {
    let l = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(l[j] + 1, n[j - 1] + 1, l[j - 1] + (a[i - 1] !== b[j - 1])); l = n; }
    return l[b.length];
  },
  indice(produtos, apelidos) {
    const r = (s) => Logica.palavras(s).map(Logica.radical);
    return produtos.map((p) => {
      const t = Logica.limpo(`${p.setor} ${p.nome} ${p.det} ${p.tipo}`);
      return { p, nome: r(p.nome), resto: r(`${p.det} ${p.setor} ${p.tipo} ${apelidos.filter(([re]) => re.test(t)).map((a) => a[1]).join(' ')}`) };
    });
  },
  VAZIAS: new Set('a o as os um uma uns umas de do da dos das em no na pra pro para por com e ou que eu tu me meu minha quero queria preciso procuro tem algo coisa coisas produto produtos'.split(' ')),
  // devolve os produtos em ordem e as palavras que não deram em nada ("caneca roxa" ainda mostra canecas)
  busca(indice, texto, filtro, hoje) {
    let base = indice.filter(({ p }) => (!filtro.setor || p.setor === filtro.setor) && (!filtro.tipo || p.tipo === filtro.tipo) && (!filtro.oferta || Logica.emOferta(p, hoje))
      && (!filtro.max || (Logica.precoHoje(p, hoje) ?? Infinity) <= filtro.max) && (!filtro.presente || p.presente));
    const todas = Logica.palavras(texto), uteis = todas.filter((w) => !Logica.VAZIAS.has(w));
    const pedidas = uteis.length ? uteis : todas, sobra = []; // uma letra solta ainda é alguém começando a digitar
    let achou = base.map((i) => ({ i, pts: 0 })), serviu = 0;
    for (const w of pedidas) {
      const t = Logica.radical(w);
      const nota = (i, bate) => (i.nome.length && bate(i.nome[0]) ? 4 : i.nome.some(bate) ? 3 : i.resto.some(bate) ? 1 : 0);
      const tenta = (bate) => achou.map((a) => ({ i: a.i, n: nota(a.i, bate), pts: a.pts })).filter((a) => a.n).map((a) => ({ i: a.i, pts: a.pts + a.n }));
      let r = tenta((x) => x.startsWith(t) || (x.length > 4 && t.startsWith(x)));
      if (!r.length && t.length >= 5) { const max = t.length >= 8 ? 2 : 1; r = tenta((x) => x[0] === t[0] && x.length >= 4 && Math.min(Logica.distancia(t, x), Logica.distancia(t, x.slice(0, t.length))) <= max); }
      if (r.length) { achou = r; serviu++; } else sobra.push(w);
    }
    if (pedidas.length && !serviu) achou = [];
    const peso = ({ i, pts }) => pts * 10 + (Logica.emOferta(i.p, hoje) ? 2 : 0) + (i.p.exemplo ? 0 : 1);
    return { itens: achou.sort((a, b) => peso(b) - peso(a)).map((a) => a.i.p), sobra };
  },
  // enquanto digita: corredores e nomes de produto que combinam, mais o fim da palavra para completar
  sugestoes(indice, setores, texto, hoje, filtro = {}, max = 5) {
    const t = Logica.limpo(texto).trimStart(); if (!t.trim()) return { lista: [], resto: '' };
    const { itens, sobra } = Logica.busca(indice, texto, filtro, hoje);
    const comeca = (n) => Logica.limpo(n).startsWith(t), conta = (id) => itens.filter((p) => p.setor === id).length;
    // corredor entra pelo nome ou, se nenhum produto começa assim, quando quase tudo que combina mora nele ("cachorro" = Pet)
    const s = setores.filter((x) => comeca(x.nome) || (!sobra.length && itens.length >= 5 && !itens.some((p) => comeca(p.nome)) && conta(x.id) / itens.length >= 0.8)).slice(0, 2);
    const ps = sobra.length ? [] : [...itens.filter((p) => comeca(p.nome)), ...itens.filter((p) => !comeca(p.nome))];
    const lista = [...s.map((x) => ({ tipo: 'setor', id: x.id, nome: x.nome, n: indice.filter((i) => i.p.setor === x.id).length })), ...ps.map((p) => ({ tipo: 'produto', id: p.id, nome: p.nome, setor: p.setor }))].slice(0, max);
    const c = lista.find((x) => comeca(x.nome));
    return { lista, resto: c && texto === texto.trimStart() ? c.nome.slice(t.length) : '' };
  },
  link: (numero, texto) => `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`,
};
if (typeof module !== 'undefined') module.exports = Logica;
