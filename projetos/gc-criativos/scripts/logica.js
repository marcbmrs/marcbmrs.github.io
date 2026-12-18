// Regras puras do site (sem tela), testadas em tests/logica.test.js
(function (raiz) {
  const D = typeof module !== 'undefined' ? require('./dados.js') : { LOJA, PRODUTOS, FESTAS, EMPRESAS, KITS, PRAZO, PESSOAS_POR_FAMILIA };
  const reais = (v) => 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const minimo = (id) => D.PRODUTOS[id].faixas[0][0];
  const limita = (id, q) => Math.max(minimo(id), Math.min(500, Math.round(q) || 0));
  // preço por unidade na faixa em que a quantidade cai
  function unidade(id, q) { let p = D.PRODUTOS[id].faixas[0][1]; for (const [n, v] of D.PRODUTOS[id].faixas) if (q >= n) p = v; return p; }
  // próxima faixa mais barata: quantas faltam e quanto passa a custar cada uma
  function proxima(id, q) { const f = D.PRODUTOS[id].faixas.find(([n]) => n > q); return f ? { faltam: f[0] - q, preco: f[1] } : null; }
  const linha = (id, q) => ({ id, qtd: q, unidade: unidade(id, q), total: +(unidade(id, q) * q).toFixed(2) });
  function festa(tipo, pessoas, porFamilia) {
    const f = D.FESTAS[tipo]; pessoas = Math.max(1, Math.round(pessoas) || 1);
    const q = limita(f.produto, porFamilia ? Math.ceil(pessoas / D.PESSOAS_POR_FAMILIA) : pessoas), l = linha(f.produto, q);
    return { ...l, tipo, pessoas, porFamilia: !!porFamilia, ideia: f.ideia, porPessoa: +(l.total / pessoas).toFixed(2) };
  }
  function empresa(objetivo, q) { const e = D.EMPRESAS[objetivo]; return { ...linha(e.produto, limita(e.produto, q)), objetivo, ideia: e.ideia }; }
  // dias inteiros entre hoje e a festa, e se dá tempo (prazos de exemplo)
  function prazo(dataFesta, hoje) {
    const dia = (s) => { const [a, m, d] = String(s).slice(0, 10).split('-').map(Number); return Date.UTC(a, m - 1, d); };
    const dias = Math.round((dia(dataFesta) - dia(hoje)) / 864e5); if (!Number.isFinite(dias)) return null;
    return { dias, situacao: dias >= D.PRAZO.folga ? 'tranquilo' : dias >= D.PRAZO.minimo ? 'apertado' : 'curto' };
  }
  // pedido: lista de { id, qtd, nota }
  const total = (itens) => +itens.reduce((s, i) => s + linha(i.id, i.qtd).total, 0).toFixed(2);
  const quantos = (itens) => itens.reduce((s, i) => s + i.qtd, 0);
  const temFicticio = (itens) => itens.some((i) => D.PRODUTOS[i.id].ficticio);
  function texto(itens, nome) {
    const l = itens.map((i) => { const p = D.PRODUTOS[i.id], x = linha(i.id, i.qtd); return `${i.qtd}x ${p.nome}${i.nota ? ' (' + i.nota + ')' : ''}: ${reais(x.total)}`; });
    return `Oi! Montei meu pedido no site${nome ? ', aqui é ' + nome.trim() : ''}:\n\n${l.join('\n')}\n\nTotal: ${reais(total(itens))}\n\nJá te mando as fotos por aqui.`;
  }
  const link = (itens, nome) => `https://wa.me/${D.LOJA.whatsapp}?text=${encodeURIComponent(texto(itens, nome))}`;
  const api = { reais, minimo, limita, unidade, proxima, linha, festa, empresa, prazo, total, quantos, temFicticio, texto, link };
  if (typeof module !== 'undefined') module.exports = api; else raiz.Logica = api;
})(typeof window !== 'undefined' ? window : globalThis);
