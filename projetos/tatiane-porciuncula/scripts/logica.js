// Regras puras, sem tela.
(function (raiz) {
  const real = (v) => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }).replace(/\u00a0/g, ' ');
  function preco(c) {
    if (!c.preco) return 'Valor na avaliação';
    return c.parcelas ? `${real(c.preco)} ou ${c.parcelas}x de ${real(c.preco / c.parcelas)}` : real(c.preco);
  }
  const lista = (nomes) => (nomes.length < 2 ? nomes.join('') : `${nomes.slice(0, -1).join(', ')} e ${nomes.at(-1)}`);
  function mensagem(cuidados) {
    if (!cuidados.length) return 'Oi, Tatiane! Vi o espelho no site e quero marcar uma avaliação.';
    return `Oi, Tatiane! Vi o espelho no site e quero saber mais sobre: ${lista(cuidados.map((c) => c.nome.toLowerCase()))}. Como faço para marcar uma avaliação?`;
  }
  const link = (numero, texto) => `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
  // guarda só ids conhecidos, sem repetir
  const limpar = (ids, cuidados) => (Array.isArray(ids) ? cuidados.filter((c) => ids.includes(c.id)).map((c) => c.id) : []);
  const alternar = (ids, id) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
  const vizinho = (cuidados, id, passo) => cuidados[(cuidados.findIndex((c) => c.id === id) + passo + cuidados.length) % cuidados.length];
  // onde um ponto do desenho aparece no vidro quando o espelho aproxima (0 a 1)
  const naTela = (ponto, centro, zoom) => ponto.map((v, i) => (v - centro[i]) * zoom + 0.5);
  // de onde (0) até onde (1) a rolagem já levou um valor; funciona nos dois sentidos
  const fase = (v, de, ate) => (de === ate ? 1 : Math.min(Math.max((v - de) / (ate - de), 0), 1));
  const meio = (a, b, k, reto) => { const s = reto ? k : k * k * (3 - 2 * k); return a.map((v, i) => v + (b[i] - v) * s); };
  // põe o ponto [x, y] do desenho no centro do espelhinho, aproximado z vezes
  const lente = ([x, y, z]) => `translate(${((0.5 - x * z) * 100).toFixed(2)}%, ${((0.5 - y * z) * 100).toFixed(2)}%) scale(${z.toFixed(3)})`;
  const api = { fase, meio, lente, real, preco, lista, mensagem, link, limpar, alternar, vizinho, naTela };
  if (typeof module !== 'undefined') module.exports = api; else raiz.Logica = api;
})(this);
