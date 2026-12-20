// Regras puras, sem tela.
(function (raiz) {
  const PASSO = 30;

  function indicePorData(signos, data) {
    const valor = (data.getMonth() + 1) * 100 + data.getDate();
    let achado = -1;
    let maior = -1;
    signos.forEach((s, i) => {
      const v = s.inicio[0] * 100 + s.inicio[1];
      if (v <= valor && v > maior) { maior = v; achado = i; }
    });
    // antes do primeiro início do ano (Aquário) ainda é o signo que começou em dezembro
    return achado >= 0 ? achado : signos.findIndex((s) => s.inicio[0] === 12);
  }

  const modulo = (n, m) => ((n % m) + m) % m;
  // girar a roda para a esquerda (ângulo negativo) avança o signo
  const indicePorAngulo = (angulo, total = 12) => modulo(Math.round(-angulo / PASSO), total);
  const encaixar = (angulo) => Math.round(angulo / PASSO) * PASSO;

  // ângulo de destino mais próximo do atual que deixa o signo no topo
  function anguloPara(indice, anguloAtual) {
    const base = -indice * PASSO;
    return base + Math.round((anguloAtual - base) / 360) * 360;
  }

  const preco = (v) => 'R$ ' + v.toFixed(2).replace('.', ',');

  // sacola: itens = [{ nome, preco, qtd }]. Soma em centavos para não errar no arredondamento
  const total = (itens) => itens.reduce((s, i) => s + Math.round(i.preco * 100) * i.qtd, 0) / 100;
  // o que foi escolhido em um lanche: [{ rotulo, nome, qtd, valor }]. Estoura se a escolha não existir no cardápio
  function escolhas(signo, op, M) {
    const acha = (lista, id) => { const x = lista.find((i) => i.id === id); if (!x) throw new Error(`Opção desconhecida: ${id}`); return x; };
    const linha = (rotulo, x, qtd = 1) => ({ rotulo, nome: x.nome, brendi: x.brendi || x.nome, qtd, valor: Math.round((x.preco || 0) * 100) * qtd / 100 });
    const r = [linha('Carne', acha(M.carnes, op.carne)), linha('Ponto', acha(M.pontos, op.ponto || 'ao'))];
    if (op.queijo) r.push(linha('Troca', acha(M.trocas[M.queijoDe[signo.id] || 'cheddar'], op.queijo)));
    r.push(op.porcao ? linha('Porção', acha(M.porcoes, op.porcao)) : { rotulo: 'Porção', nome: '', brendi: 'Não quero porção', qtd: 1, valor: 0 });
    const todos = M.extras.flatMap((g) => g.itens);
    Object.entries(op.extras).forEach(([id, n]) => r.push(linha('Extra', acha(todos, id), n)));
    return r;
  }
  const unitario = (signo, op, M) => (Math.round(signo.preco * 100) + escolhas(signo, op, M).reduce((t, x) => t + Math.round(x.valor * 100), 0)) / 100;
  const mesmaEscolha = (a, b) => { const k = (o) => (o ? JSON.stringify([o.carne, o.ponto, o.queijo, o.porcao, Object.entries(o.extras).sort()]) : ''); return k(a) === k(b); };

  // "94495-570" vira "94495570"; incompleto vira null
  const lerCep = (t) => { const n = String(t).replace(/\D/g, ''); return n.length === 8 ? n : null; };

  // "100", "100,00" e "R$ 1.000,50" viram número; o que não for valor vira null
  function lerValor(texto) {
    const t = String(texto).replace(/[R$\s]/gi, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
    return /^\d+(\.\d{1,2})?$/.test(t) && Number(t) > 0 ? Number(t) : null;
  }
  // confere uma etapa; devolve { campo, texto } do primeiro problema, ou null
  function faltaPagamento(e, valor) {
    if (!e.pagamento) return { campo: 'pagamento', texto: 'Toca em um dos astros para escolher.' };
    if (e.pagamento === 'vale' && !e.bandeira) return { campo: 'bandeira', texto: 'Escolhe a bandeira do teu vale.' };
    if (e.pagamento === 'dinheiro' && e.troco.trim()) {
      const t = lerValor(e.troco);
      if (t === null) return { campo: 'troco', texto: 'Escreve só o valor, como 100,00.' };
      if (t < valor) return { campo: 'troco', texto: `O valor precisa cobrir os itens: ${preco(valor)}.` };
    }
    return null;
  }
  function faltaEntrega(e) {
    if (!e.modo) return { campo: 'modo', texto: 'Escolhe entrega ou retirada.' };
    if (e.modo === 'retirada') return null;
    const nomes = { rua: 'Falta a rua.', numero: 'Falta o número.', bairro: 'Falta o bairro.' };
    const campo = Object.keys(nomes).find((c) => !e.endereco[c].trim());
    return campo ? { campo, texto: nomes[campo] } : null;
  }
  // e = { pagamento, bandeira, troco, modo, endereco }. Uma informação por linha, para a Brendi ler
  function textoPedido(itens, e = {}, formas = []) {
    if (!itens.length) return 'Oi! Quero fazer um pedido.';
    const linhas = itens.flatMap((i) => {
      const d = i.escolhas || [];
      return [`${i.qtd}x ${i.nome}: ${preco(total([i]))}${d.length && i.qtd > 1 ? ` (${preco(i.preco)} cada)` : ''}`,
        ...d.map((x) => `${x.rotulo}: ${x.qtd > 1 ? `${x.qtd}x ` : ''}${x.brendi}${x.valor ? ` (+${preco(x.valor)})` : ''}`), ...(d.length ? [''] : [])];
    });
    if (linhas[linhas.length - 1] === '') linhas.pop();
    const fim = [`Total dos itens: ${preco(total(itens))}`];
    const forma = formas.find((f) => f.id === e.pagamento);
    const onde = forma && (forma.quando === 'online' ? 'online' : e.modo === 'retirada' ? 'na retirada' : 'na entrega');
    if (forma) fim.push(`Forma de pagamento: ${forma.brendi || forma.nome}${forma.bandeiras && e.bandeira ? ` ${e.bandeira}` : ''} ${onde}`);
    if (e.pagamento === 'dinheiro') {
      const troco = lerValor(e.troco);
      fim.push(troco ? `Troco para: ${preco(troco)}` : 'Não preciso de troco.');
    }
    if (e.modo === 'retirada') fim.push('Vou retirar no local.');
    if (e.modo === 'entrega') {
      const a = e.endereco; fim.push('É para entrega.', `Endereço: ${a.rua.trim()}, ${a.numero.trim()}, bairro ${a.bairro.trim()}${a.cidade ? `, ${a.cidade}` : ''}`);
      if (a.complemento.trim()) fim.push(`Complemento: ${a.complemento.trim()}`);
      if (lerCep(a.cep)) fim.push(`CEP: ${lerCep(a.cep).replace(/(\d{5})/, '$1-')}`);
    }
    return ['Oi! Quero fazer este pedido:', '', ...linhas, '', ...fim].join('\n');
  }
  const linkWhatsapp = (numero, texto) => `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;

  // "22/11 a 21/12": do início do signo até a véspera do seguinte
  function periodo(signos, i) {
    const dois = (n) => String(n).padStart(2, '0');
    const [m, d] = signos[i].inicio; const [pm, pd] = signos[(i + 1) % signos.length].inicio;
    return `${dois(d)}/${dois(m)} a ${dois(pd - 1)}/${dois(pm)}`;
  }

  // funcionamento: { dias: [1..6], abre: minutos, fecha: minutos }
  const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const hora = (min) => `${Math.floor(min / 60)}h${min % 60 ? String(min % 60).padStart(2, '0') : ''}`;
  function situacao(f, data) {
    const dia = data.getDay(); const min = data.getHours() * 60 + data.getMinutes();
    if (f.dias.includes(dia) && min >= f.abre && min < f.fecha) return { aberto: true, texto: `Aberto até as ${hora(f.fecha)}` };
    for (let k = 0; k <= 7; k++) {
      const d = (dia + k) % 7;
      if (!f.dias.includes(d) || (k === 0 && min >= f.abre)) continue;
      return { aberto: false, texto: `Abre ${k === 0 ? 'hoje' : k === 1 ? 'amanhã' : DIAS[d]} às ${hora(f.abre)}` };
    }
    return { aberto: false, texto: 'Fechado' };
  }

  const api = { periodo, situacao, PASSO, indicePorData, indicePorAngulo, encaixar, anguloPara, preco, total, escolhas, unitario, mesmaEscolha, lerCep, lerValor, faltaPagamento, faltaEntrega, textoPedido, linkWhatsapp };
  if (typeof module !== 'undefined') module.exports = api; else raiz.Logica = api;
})(this);
