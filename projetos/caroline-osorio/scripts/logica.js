// Regras puras, sem tela. Testes em tests/logica.test.js
const Logica = {
  reais: (v) => { const [i, c] = v.toFixed(2).split('.'); return 'R$ ' + i.replace(/\B(?=(\d{3})+$)/g, '.') + ',' + c; },
  horaLocal(data, fuso) { const p = new Intl.DateTimeFormat('en-GB', { timeZone: fuso, hour: '2-digit', minute: '2-digit', hour12: false }).format(data).split(':').map(Number); return (p[0] % 24) + p[1] / 60; },
  aberta: (hora, loja) => hora >= loja.abre && hora < loja.fecha,
  status(hora, loja) { if (Logica.aberta(hora, loja)) return `Aberta até as ${loja.fecha}h`; return `Abre ${hora < loja.abre ? 'hoje' : 'amanhã'} às ${loja.abre}h`; },
  quantos: (caixa) => Object.values(caixa).reduce((a, b) => a + b, 0),
  total: (caixa, produtos) => produtos.reduce((s, p) => s + (caixa[p.id] || 0) * p.preco, 0),
  limpar(caixa, produtos) { const c = {}; for (const p of produtos) { if (p.soLoja) continue; const q = Math.floor(Number(caixa?.[p.id])); if (q > 0) c[p.id] = Math.min(q, 99); } return c; },
  texto(caixa, produtos) { const l = produtos.filter((p) => caixa[p.id]).map((p) => `${caixa[p.id]}x ${p.nome}${p.nota ? ` (${p.nota})` : ''}: ${Logica.reais(caixa[p.id] * p.preco)}`); return ['Oi! Montei minha caixinha:', '', ...l, '', `Total dos itens: ${Logica.reais(Logica.total(caixa, produtos))}`].join('\n'); },
  // o que encomendar para N pessoas. Devolve itens com preço "a partir de"; a loja confirma tudo.
  sugestao({ pessoas, tipo = 'aniversario', docinhos = true }, S) {
    const n = Math.max(1, Math.min(500, Math.round(Number(pessoas) || 0))); const itens = []; const cabe = (m, q) => Math.ceil(q / m) * m;
    if (tipo === 'escola' && n <= 15) itens.push({ foto: 'torta-duo-brigadeiros-15-fatias', nome: 'Kit Festinha na Escola', detalhe: n <= 8 ? 'Torta de brigadeiro e docinhos, para 8 pessoas' : 'Torta de brigadeiro e docinhos, para 15 pessoas', preco: n <= 8 ? 140 : 260 });
    else {
      if (n <= 8) itens.push({ foto: 'mini-torta-duo-brigadeiros-8-fatias', nome: 'Mini torta', detalhe: '8 fatias, pronta na loja', preco: 80 });
      else { const t = S.tortas.find((x) => x[0] >= n) || S.tortas.at(-1); itens.push({ foto: 'torta-marta-rocha-15-fatias', nome: `${t[2]}, ${t[0]} fatias`, detalhe: n > t[0] ? `Uma fatia por pessoa. Para ${n} pessoas, o ateliê combina mais de um bolo` : 'Uma fatia por pessoa, sabor tradicional', preco: t[1] }); }
      if (docinhos) { const q = Math.max(25, cabe(25, n * S.docinhosPorPessoa)); itens.push({ foto: 'caixinha-25-docinhos-especiais-variados', nome: `${q} docinhos tradicionais`, detalhe: `${S.docinhosPorPessoa} por pessoa, em até ${q / 25} ${q > 25 ? 'sabores' : 'sabor'}`, preco: q * S.cento / 100 }); }
      if (tipo === 'casamento') { const q = Math.max(20, cabe(20, n * S.finosPorPessoa)); itens.push({ foto: 'macaron-5-unidades', nome: `${q} doces finos`, detalhe: `${S.finosPorPessoa} por pessoa, para a mesa`, preco: q * S.fino }); }
      if (tipo === 'empresa') itens.push({ foto: 'caixinha-15-brigs', nome: 'Caixa degustação', detalhe: '35 doces variados, para a mesa do café', preco: 159 });
    }
    const total = itens.reduce((s, i) => s + i.preco, 0); return { pessoas: n, itens, total, porPessoa: total / n };
  },
  textoSugestao: (s, tipoNome) => [`Oi! Fiz uma simulação no site para ${tipoNome.toLowerCase()}, ${s.pessoas} pessoas:`, '', ...s.itens.map((i) => `- ${i.nome}`), '', `Estimativa: a partir de ${Logica.reais(s.total)}`, 'A festa é no dia:'].join('\n'),
  textoAtelie: (itens = []) => itens.length ? ['Oi! Vi o catálogo no site e quero um orçamento:', '', ...itens.map((t) => '- ' + t), '', 'A festa é no dia:'].join('\n') : 'Oi! Vi o site e quero saber sobre encomendas para uma festa.',
  linkAtelie: (loja, itens) => `https://wa.me/${loja.atelie}?text=${encodeURIComponent(Logica.textoAtelie(itens))}`,
  link: (caixa, produtos, loja) => `https://wa.me/${loja.whatsapp}?text=${encodeURIComponent(Logica.texto(caixa, produtos))}`,
};
if (typeof module !== 'undefined') module.exports = Logica;
