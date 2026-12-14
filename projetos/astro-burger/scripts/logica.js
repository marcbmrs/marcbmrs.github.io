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
  function textoPedido(itens, modo) {
    if (!itens.length) return 'Oi! Quero fazer um pedido.';
    const linhas = itens.map((i) => `${i.qtd}x ${i.nome}: ${preco(total([i]))}`);
    const fim = modo === 'retirada' ? ['Vou retirar no local.'] : ['É para entrega.', 'Meu endereço: '];
    return ['Oi! Quero fazer este pedido:', '', ...linhas, '', `Total dos itens: ${preco(total(itens))}`, ...fim].join('\n');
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

  const api = { periodo, situacao, PASSO, indicePorData, indicePorAngulo, encaixar, anguloPara, preco, total, textoPedido, linkWhatsapp };
  if (typeof module !== 'undefined') module.exports = api; else raiz.Logica = api;
})(this);
