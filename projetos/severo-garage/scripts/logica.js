/* Severo Garage V6 · dados e regras puras (sem DOM).
   Receitas ilustrativas. Medidas em fração da largura da pilha (L = 1).
   larg   largura da peça · achat  achatamento vertical (corrige o ângulo da imagem)
   sobe   quanto a pilha cresce com a peça · afunda  quanto a peça desce sobre a de baixo
   abre   distância própria até a peça de cima quando a máquina está aberta */
(function (raiz) {
  const INGREDIENTES = {
    base: { nome: 'Pão com molho', arq: 'base-478w', w: 478, h: 224, larg: 1, achat: 0.9, sobe: 0.2, afunda: 0, abre: 0.33 },
    barbecue: { nome: 'Barbecue', arq: 'barbecue-502w', w: 502, h: 173, larg: 0.9, achat: 0.8, sobe: 0.02, afunda: 0.42, abre: 0.25 },
    carne: { nome: 'Carne', arq: 'carne-477w', w: 477, h: 234, larg: 0.98, achat: 0.88, sobe: 0.19, afunda: 0.1, abre: 0.36 },
    cheddar: { nome: 'Cheddar', arq: 'cheddar-485w', w: 485, h: 244, larg: 1, achat: 0.86, sobe: 0.035, afunda: 0.5, abre: 0.3 },
    queijo: { nome: 'Queijo', arq: 'queijo-500w', w: 500, h: 147, larg: 1, achat: 0.95, sobe: 0.03, afunda: 0.5, abre: 0.24 },
    'cebola-caramelizada': { nome: 'Cebola caramelizada', arq: 'cebola-caramelizada-483w', w: 483, h: 236, larg: 0.9, achat: 0.78, sobe: 0.09, afunda: 0.28, abre: 0.3 },
    bacon: { nome: 'Bacon', arq: 'bacon-490w', w: 490, h: 236, larg: 1.02, achat: 0.6, sobe: 0.05, afunda: 0.3, abre: 0.24 },
    'geleia-bacon': { nome: 'Geleia de bacon', arq: 'geleia-bacon-506w', w: 506, h: 175, larg: 0.88, achat: 0.85, sobe: 0.05, afunda: 0.4, abre: 0.25 },
    'cebola-roxa': { nome: 'Cebola roxa', arq: 'cebola-roxa-501w', w: 501, h: 164, larg: 0.9, achat: 0.9, sobe: 0.06, afunda: 0.3, abre: 0.25 },
    crispy: { nome: 'Cebola crocante', arq: 'crispy-512w', w: 512, h: 190, larg: 0.94, achat: 0.9, sobe: 0.08, afunda: 0.3, abre: 0.27 },
    coroa: { nome: 'Tampa de brioche', arq: 'coroa-481w', w: 481, h: 251, larg: 1, achat: 0.84, sobe: 0.4, afunda: 0.16, abre: 0 }
  };

  /* Da base ao topo. */
  const MODELOS = [
    { id: 'opalao', nome: 'Opalão', partes: ['base', 'carne', 'cheddar', 'cebola-caramelizada', 'bacon', 'coroa'],
      desc: 'Pão com molho, carne, cheddar, cebola caramelizada e bacon.' },
    { id: 'fuca', nome: 'Fuca', partes: ['base', 'carne', 'queijo', 'coroa'],
      desc: 'O clássico simples. Pão com molho, carne e queijo.' },
    { id: 'dojao', nome: 'Dojão', partes: ['base', 'barbecue', 'carne', 'queijo', 'geleia-bacon', 'cebola-roxa', 'crispy', 'coroa'],
      desc: 'Uma carne, barbecue, queijo, geleia de bacon, cebola roxa e cebola crocante.' }
  ];

  const FOMES = ['Só uma voltinha', 'Fome de estrada', 'Tanque vazio'];
  const GOSTOS = [
    { id: 'simples', nome: 'O básico', dica: 'Carne e queijo', peca: 'queijo' },
    { id: 'agridoce', nome: 'Agridoce', dica: 'Cebola caramelizada', peca: 'cebola-caramelizada' },
    { id: 'defumado', nome: 'Defumado', dica: 'Bacon e barbecue', peca: 'bacon' },
    { id: 'crocante', nome: 'Crocante', dica: 'Cebola crocante', peca: 'crispy' }
  ];
  /* Destinos conferidos em 27/12/2026 (páginas abertas uma a uma; as lojas estavam fora do horário).
     tipo 'pedido': página de pedido da própria loja. tipo 'entrega': cidade atendida por outra loja.
     Ficaram de fora, por falta de confirmação de loja aberta: Iguatemi, Barra Shopping e Padre Chagas.
     A posição de cada garagem no mapa fica em rota.js. */
  const TAKEAT = 'https://pedido.takeat.app/severogarage';
  const GARAGENS = [
    { id: 'santa-maria', nome: 'Santa Maria', tipo: 'pedido', lojas: [{ nome: 'Santa Maria', dica: 'Patronato', url: TAKEAT + 'santamaria' }] },
    { id: 'santa-cruz', nome: 'Santa Cruz do Sul', tipo: 'pedido', lojas: [{ nome: 'Santa Cruz do Sul', dica: 'Centro', url: TAKEAT + 'santacruz' }] },
    { id: 'arroio-do-meio', nome: 'Arroio do Meio', tipo: 'entrega', lojas: [{ nome: 'Arroio do Meio', dica: 'aiqfome', url: 'https://aiqfome.com/RS/arroio-do-meio/severo-garage-arroio-do-meio' }] },
    { id: 'lajeado', nome: 'Lajeado', tipo: 'pedido', lojas: [{ nome: 'Lajeado', dica: 'São Cristóvão', url: TAKEAT + 'lajeado' }] },
    { id: 'porto-alegre', nome: 'Porto Alegre', tipo: 'pedido', lojas: [
      { nome: 'Venâncio', dica: 'Santana', url: TAKEAT + 'venancio' },
      { nome: 'PUCRS', dica: 'Partenon', url: TAKEAT + 'puc' },
      { nome: 'Bourbon Assis Brasil', dica: 'Av. Assis Brasil, 164', url: TAKEAT },
      { nome: 'Boulevard Assis Brasil', dica: 'Av. Assis Brasil, 4320', url: TAKEAT + 'boulevard' },
      { nome: 'Country', dica: 'só retirada', url: TAKEAT + 'country' }] },
    { id: 'pelotas', nome: 'Pelotas', tipo: 'pedido', lojas: [{ nome: 'Pelotas', dica: 'Centro', url: 'https://pelotas.severogarage.com.br/menu' }] }
  ];

  const modelo = id => MODELOS.find(m => m.id === id);
  const ciclo = (i, n) => ((i % n) + n) % n;

  /* Posição de cada peça, fechada (y0) e aberta (y1), medida da base para cima. */
  function empilhar(id) {
    const m = modelo(id);
    let nivel = 0, aberto = 0;
    const camadas = m.partes.map((chave, i) => {
      const g = INGREDIENTES[chave];
      const alt = g.h / g.w * g.larg * g.achat;
      const y0 = Math.max(0, nivel - g.afunda * alt);
      const y1 = aberto;
      nivel += g.sobe;
      aberto += g.abre;
      return { chave, nome: g.nome, arq: g.arq, w: g.w, h: g.h, larg: g.larg, achat: g.achat, alt, y0, y1, i };
    });
    const topo = camadas[camadas.length - 1];
    return { id, camadas, alturaFechada: topo.y0 + topo.alt, alturaAberta: topo.y1 + topo.alt };
  }

  /* fome 1 a 3 · gosto: id de GOSTOS. Devolve o modelo e o motivo, sem prometer cardápio. */
  function recomendar(fome, gosto) {
    const f = Math.min(3, Math.max(1, Math.round(fome) || 2));
    let id = 'opalao', porque = 'Carne, cheddar e bacon, com a cebola caramelizada pra fechar.';
    if (gosto === 'simples') { id = 'fuca'; porque = 'Carne e queijo no pão com molho. Nesta versão não vai bacon nem cebola.'; }
    else if (gosto === 'agridoce') { porque = 'A cebola caramelizada dá o toque agridoce em cima do cheddar.'; }
    else if (gosto === 'crocante') { id = 'dojao'; porque = 'Cebola crocante por cima da cebola roxa, com barbecue e geleia de bacon.'; }
    else if (gosto === 'defumado' && f === 3) { id = 'dojao'; porque = 'Tanque vazio pede a pilha mais alta: barbecue, geleia de bacon e duas cebolas.'; }
    else if (gosto === 'defumado') { porque = 'Bacon de verdade em cima da cebola caramelizada e do cheddar.'; }
    const extra = f === 3 && id !== 'dojao' ? 'Com essa fome, vale olhar os acompanhamentos no cardápio da loja.' : '';
    return { id, nome: modelo(id).nome, porque, extra, fome: FOMES[f - 1], gosto: (GOSTOS.find(g => g.id === gosto) || {}).nome || '' };
  }

  /* O que a pessoa vê quando o portão abre. A escolha feita aqui não viaja junto: só orienta o que procurar lá. */
  function destino(garagemId, modeloId) {
    const g = GARAGENS.find(x => x.id === garagemId);
    if (!g) return null;
    const m = modeloId ? modelo(modeloId) : null, varias = g.lojas.length > 1;
    const procura = m ? ` Lá, procura por ${m.nome} no cardápio.` : '';
    const texto = g.tipo === 'entrega'
      ? `Aqui não tem loja. Quem entrega em ${g.nome} é a garagem de Lajeado, pelo aiqfome, e o cardápio de lá pode ser diferente.` + (m ? ` Vê se o ${m.nome} aparece.` : '')
      : varias ? `${g.nome} tem mais de uma garagem. Escolhe a tua e pede direto com ela.` + procura
        : 'Pedido online direto com a loja, fora desta prévia.' + procura;
    return {
      titulo: g.nome, tipo: g.tipo, texto,
      rotulo: g.tipo === 'entrega' ? 'Entrega pela loja vizinha' : varias ? `${g.lojas.length} garagens` : 'Pedido online',
      links: g.lojas.map(l => ({ rotulo: varias ? l.nome : (g.tipo === 'entrega' ? 'Ver a entrega em ' : 'Abrir o pedido de ') + l.nome, dica: l.dica, url: l.url })),
      aviso: 'Nada do que tu escolheu aqui é enviado. Preço, horário e disponibilidade são com a loja.'
    };
  }

  const api = { INGREDIENTES, MODELOS, FOMES, GOSTOS, GARAGENS, modelo, ciclo, empilhar, recomendar, destino };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Garagem = api;
})(typeof window !== 'undefined' ? window : globalThis);
