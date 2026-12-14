// Regras puras, sem tela. Testes em tests/logica.test.js
const Logica = {
  reais: (v) => 'R$ ' + v.toFixed(2).replace('.', ','),
  horaLocal(data, fuso) { const p = new Intl.DateTimeFormat('en-GB', { timeZone: fuso, hour: '2-digit', minute: '2-digit', hour12: false }).format(data).split(':').map(Number); return (p[0] % 24) + p[1] / 60; },
  aberta: (hora, loja) => hora >= loja.abre && hora < loja.fecha,
  status(hora, loja) { if (Logica.aberta(hora, loja)) return `Aberta até as ${loja.fecha}h`; return `Abre ${hora < loja.abre ? 'hoje' : 'amanhã'} às ${loja.abre}h`; },
  quantos: (caixa) => Object.values(caixa).reduce((a, b) => a + b, 0),
  total: (caixa, produtos) => produtos.reduce((s, p) => s + (caixa[p.id] || 0) * p.preco, 0),
  limpar(caixa, produtos) { const c = {}; for (const p of produtos) { if (p.soLoja) continue; const q = Math.floor(Number(caixa?.[p.id])); if (q > 0) c[p.id] = Math.min(q, 99); } return c; },
  texto(caixa, produtos) { const l = produtos.filter((p) => caixa[p.id]).map((p) => `${caixa[p.id]}x ${p.nome}${p.nota ? ` (${p.nota})` : ''}: ${Logica.reais(caixa[p.id] * p.preco)}`); return ['Oi! Montei minha caixinha:', '', ...l, '', `Total dos itens: ${Logica.reais(Logica.total(caixa, produtos))}`].join('\n'); },
  textoAtelie: (itens = []) => itens.length ? ['Oi! Vi o catálogo no site e quero um orçamento:', '', ...itens.map((t) => '- ' + t), '', 'A festa é no dia:'].join('\n') : 'Oi! Vi o site e quero saber sobre encomendas para uma festa.',
  linkAtelie: (loja, itens) => `https://wa.me/${loja.atelie}?text=${encodeURIComponent(Logica.textoAtelie(itens))}`,
  link: (caixa, produtos, loja) => `https://wa.me/${loja.whatsapp}?text=${encodeURIComponent(Logica.texto(caixa, produtos))}`,
};
if (typeof module !== 'undefined') module.exports = Logica;
