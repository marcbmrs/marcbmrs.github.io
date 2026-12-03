/* Regras puras, sem DOM. Testadas em tests/logica.test.js */
(function (raiz, fabrica) {
  const l = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = l;
  else raiz.LidaLogica = l;
})(typeof self !== 'undefined' ? self : this, function () {
  const preco = (v) => 'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 });

  // 7.8 -> 7,8"  /  8 -> 8"
  const polegadas = (p) => String(p).replace('.', ',') + '"';

  function filtrar(facas, filtro) {
    if (!filtro || filtro === 'todas') return facas.slice();
    if (filtro === 'disponiveis') return facas.filter((f) => !f.vendida);
    return facas.filter((f) => f.categoria === filtro);
  }

  function limitar(valor, min, max, padrao) {
    const n = Math.round(Number(valor) * 2) / 2;
    if (!Number.isFinite(n)) return padrao;
    return Math.min(max, Math.max(min, n));
  }

  const rotuloDe = (lista, id) => (lista.find((o) => o.id === id) || lista[0]).rotulo;

  // Ordem da vitrine: "destaque" mantém a do catálogo (disponíveis primeiro).
  function ordenar(facas, modo) {
    const l = facas.slice();
    if (modo === 'menor') l.sort((a, b) => a.preco - b.preco || Number(a.vendida) - Number(b.vendida));
    if (modo === 'maior') l.sort((a, b) => b.preco - a.preco || Number(a.vendida) - Number(b.vendida));
    return l;
  }

  const rotuloAco = (faca, materiais) => (materiais.aco[faca.aco] || { rotulo: faca.aco }).rotulo;

  // Para que a faca serve, pelo tamanho e pelo tipo.
  function uso(faca) {
    if (faca.categoria === 'adaga') return 'Tradição e coleção';
    if (faca.polegadas <= 4.5) return 'Carnear, esfolar e serviço de precisão';
    if (faca.polegadas <= 6.5) return 'Mesa, churrasco e uso diário na cintura';
    if (faca.polegadas <= 9.5) return 'Churrasco e lida campeira';
    return 'Lida pesada, caça e coleção';
  }

  // Benefícios em ordem: aço, cabo, extras. Até "max" itens, sem repetir.
  function beneficios(faca, materiais, max) {
    const aco = materiais.aco[faca.aco];
    const lista = [].concat(aco ? aco.beneficios : []);
    if (faca.cabo && materiais.cabo[faca.cabo]) lista.push(materiais.cabo[faca.cabo]);
    (faca.extras || []).forEach((e) => {
      if (/bainha/i.test(e)) lista.push(e + ': proteção para levar na cintura');
      else if (/abridor/i.test(e)) lista.push('Abridor de garrafas na própria lâmina');
    });
    return Array.from(new Set(lista)).slice(0, max || lista.length);
  }

  // Lista de separadas: ids válidos, sem repetir, na ordem em que foram separados.
  function alternar(lista, id, validos) {
    const l = lista.filter((x) => validos.includes(x));
    const i = l.indexOf(id);
    if (i >= 0) l.splice(i, 1); else if (validos.includes(id)) l.push(id);
    return l;
  }

  function mensagemLista(facas, materiais) {
    if (!facas.length) return '';
    const linhas = ['Bah, separei essas facas no site da Lida Farroupilha:'];
    facas.forEach((f) => linhas.push(`- ${f.nome} (${rotuloAco(f, materiais)}, ${polegadas(f.polegadas)}) ${f.vendida ? '- vendida, quero conversar sobre uma parecida' : '- ref. ' + preco(f.preco)}`));
    linhas.push('Pode me passar valor e prazo?');
    return linhas.join('\n');
  }

  function sobreAPeca(faca, materiais) {
    return `vi a ${faca.nome} (${rotuloAco(faca, materiais)}, ${polegadas(faca.polegadas)}) no site.` + (faca.vendida
      ? ' Sei que já foi vendida: dá para fazer uma parecida?'
      : ' Ela ainda está disponível? Qual o valor atual?');
  }

  const mensagemFaca = (faca, materiais) => 'Bah, ' + sobreAPeca(faca, materiais);

  /* ---------- Presente: para quem, para quê e quanto ---------- */
  const COMBINA = {
    churrasco: (f) => f.categoria !== 'adaga' && f.polegadas >= 7 && f.polegadas <= 9.5,
    lida: (f) => (f.categoria === 'campo' || f.categoria === 'grosa') && f.polegadas >= 8,
    cintura: (f) => f.polegadas <= 6.5,
    caca: (f) => f.categoria !== 'adaga' && (f.polegadas <= 4.5 || f.polegadas >= 10),
    colecao: (f) => f.categoria === 'adaga' || f.categoria === 'grosa' || f.cabo === 'zamak' || f.cabo === 'missioneira'
  };
  const combina = (faca, objetivo) => Boolean(COMBINA[objetivo] && COMBINA[objetivo](faca));
  const naFaixa = (faca, faixa) => !faixa || !faixa.max || faca.preco <= faixa.max;

  // Facas do catálogo que servem para o uso, dentro da faixa: disponíveis primeiro,
  // depois a mais marcante (maior preço) dentro do que a pessoa quer gastar.
  // Sem nada na faixa, mostra as do mesmo uso e avisa (foraDaFaixa).
  function sugerirPresente(facas, objetivo, faixa) {
    const doUso = facas.filter((f) => combina(f, objetivo));
    let lista = doUso.filter((f) => naFaixa(f, faixa));
    const foraDaFaixa = !lista.length && doUso.length > 0;
    if (foraDaFaixa) lista = doUso.slice().sort((a, b) => Number(a.vendida) - Number(b.vendida) || a.preco - b.preco);
    else lista.sort((a, b) => Number(a.vendida) - Number(b.vendida) || b.preco - a.preco);
    return { lista, foraDaFaixa };
  }

  const contarPresente = (facas, objetivo, faixa) => facas.filter((f) => combina(f, objetivo) && naFaixa(f, faixa)).length;

  function mensagemPresente(faca, perfil, objetivo, faixa, materiais) {
    const pedido = 'Bah, estou procurando uma faca ' + perfil.msg + ', ' + objetivo.msg + (faixa && faixa.max ? ', até ' + preco(faixa.max) : '') + '.';
    return faca ? pedido + ' V' + sobreAPeca(faca, materiais).slice(1) : pedido + ' Pode me ajudar a escolher?';
  }

  function mensagemMontador(e, m) {
    const linhas = [
      'Bah, montei uma faca no site da Lida Farroupilha:',
      '- Lâmina: ' + rotuloDe(m.lamina, e.lamina),
      '- Tamanho: ' + polegadas(limitar(e.polegadas, m.polegadas.min, m.polegadas.max, m.polegadas.padrao)),
      '- Aço: ' + rotuloDe(m.aco, e.aco),
      '- Cabo: ' + rotuloDe(m.cabo, e.cabo),
      '- Bainha de couro: ' + (e.bainha ? 'sim' : 'não')
    ];
    const obs = String(e.obs || '').replace(/\s+/g, ' ').trim().slice(0, 280);
    if (obs) linhas.push('- Observação: ' + obs);
    linhas.push('Pode me passar valor e prazo?');
    return linhas.join('\n');
  }

  // Número em E.164 só com dígitos. Sem número válido, cai no link do perfil e
  // avisa que a mensagem precisa ser colada (o link de QR não aceita texto).
  function linkWhatsApp(contato, mensagem) {
    const num = String(contato.whatsappNumero || '');
    if (/^55\d{10,11}$/.test(num)) {
      return { href: 'https://wa.me/' + num + '?text=' + encodeURIComponent(mensagem), copiar: false };
    }
    return { href: contato.whatsappPerfil, copiar: Boolean(mensagem) };
  }


  return { preco, polegadas, filtrar, ordenar, limitar, rotuloAco, uso, beneficios, alternar, mensagemLista, mensagemFaca, mensagemMontador, linkWhatsApp, combina, sugerirPresente, contarPresente, mensagemPresente };
});
