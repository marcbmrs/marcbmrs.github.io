/* Regras puras da página: títulos, destaque, medidas da TV e mensagem. Sem DOM. */
(function (raiz) {
  const D = (typeof require !== 'undefined') ? require('./dados.js') : raiz.DADOS;

  const titulo = id => D.TITULOS.find(t => t.id === id) || null;
  const daFileira = cat => D.TITULOS.filter(t => t.cat === cat);

  // Anda no destaque do topo, dando a volta nas pontas.
  const girar = (i, n, dir) => ((i + (dir > 0 ? 1 : -1)) % n + n) % n;

  // Polegadas -> centímetros de uma tela 16:9 (largura e altura).
  function medidas(pol) {
    const d = pol * 2.54, k = Math.hypot(16, 9);
    return { largura: Math.round(d * 16 / k), altura: Math.round(d * 9 / k) };
  }
  // Largura da TV em relação ao sofá de referência (1 = mesma largura).
  const proporcao = pol => medidas(pol).largura / D.SOFA_CM;

  function mensagem({ origem, produto, aparelho, modelo, tamanho, categoria, tituloId, compatibilidade, gabriel, duvida } = {}) {
    if (duvida) return `Oi, Guri! Tenho uma dúvida: ${duvida}`;
    if (gabriel) return 'Oi, Gabriel! Pode me ajudar a escolher a melhor opção pra minha TV?';
    if (origem === 'produto') {
      const item = D.PRODUTOS.find(p => p.id === produto);
      return item
        ? `Oi, Guri! Tenho interesse no ${item.nome}. Vocês têm disponível? Qual é o valor hoje e como posso conferir se funciona na minha TV?`
        : 'Oi, Guri! Podem me ajudar a escolher entre o Aparelho Box e o Fire Stick pra minha TV?';
    }
    const ap = D.APARELHOS.find(a => a.id === aparelho);
    const mod = (modelo || '').trim().replace(/\s+/g, ' ').slice(0, 60);
    if (origem === 'tv' && D.TAMANHOS.includes(tamanho)) {
      return `Oi, Guri! Vi a TV de ${tamanho} polegadas no site e queria saber mais sobre ela. Vocês têm disponível?`;
    }
    if (origem === 'tv') return 'Oi, Guri! Quero comprar uma TV e preciso de ajuda pra escolher o tamanho. Quais modelos e valores vocês têm?';
    if (origem === 'canais') {
      const obra = titulo(tituloId);
      const alvo = ap ? ap.frase + (mod ? ' (' + mod + ')' : '') : '';
      const ajuda = aparelho === 'ajuda' ? ' Preciso de ajuda pra identificar meu aparelho.' : '';
      if (obra) return `Oi, Guri! Vocês têm “${obra.titulo}” disponível? Como faço pra ver esse título${alvo ? ' em ' + alvo : ''}?${ajuda}`;
      if (compatibilidade) return `Oi, Guri! Quero conferir se o serviço funciona${alvo ? ' em ' + alvo : ' na minha TV'}. Podem me orientar?${ajuda}`;
      const assunto = D.CATEGORIAS[categoria]?.frase || 'os streams, filmes e séries';
      const onde = ap ? ` em ${ap.frase}${mod ? ` (${mod})` : ''}` : '';
      return `Oi, Guri! Quero assistir ${assunto}${onde}. Como funciona a instalação e quais são os valores?${ajuda}`;
    }
    if (ap) {
      return `Oi, Guri! Tenho ${ap.frase}${mod ? ` (${mod})` : ''} e queria saber se o serviço funciona nela. Vocês me ajudam com a instalação?`;
    }
    const c = D.CATEGORIAS[categoria];
    if (c) return `Oi, Guri! Vi ${c.frase} no site e queria saber como funciona para assistir em casa. Vocês me ajudam com a instalação?`;
    return 'Oi, Guri! Vi o site e queria saber como funciona para assistir em casa. Vocês me ajudam com a instalação?';
  }

  function linkWhatsApp(numero, texto) {
    if (!/^55[1-9]\d9\d{8}$/.test(numero) || !texto.trim()) return null;
    return `https://wa.me/${numero}?text=${encodeURIComponent(texto.trim())}`;
  }

  function contextoContato(areas, centro, tamanhoVisivel) {
    if (tamanhoVisivel) return 'tv';
    return areas.find(area => area.top <= centro && centro < area.bottom)?.tipo || '';
  }

  // Rótulo do atalho verde do celular conforme a seção que está na tela.
  function rotuloContato(secao, polegadas) {
    if (secao === 'tv') return `TV ${polegadas}"`;
    return { canais: 'Streams', produto: 'Aparelhos', gabriel: 'Gabriel' }[secao] || 'WhatsApp';
  }

  const api = { contextoContato, rotuloContato, linkWhatsApp, titulo, daFileira, girar, medidas, proporcao, mensagem };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.LOGICA = api;
})(this);
