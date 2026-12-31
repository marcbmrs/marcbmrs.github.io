// Regras puras da Armazém Pet: duração do pacote, dia de pedir, horário da loja e mensagem. Sem DOM.
(function (raiz, fabrica) {
  const m = fabrica();
  if (typeof module !== 'undefined' && module.exports) module.exports = m; else raiz.Racao = m;
})(typeof self !== 'undefined' ? self : this, function () {
  const WHATS = '5555996227644';
  const DIA = 864e5;
  const SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  // Minutos desde a meia-noite, por dia da semana. Fonte: bio do Instagram, 30/12/2026.
  const UTIL = [[480, 720], [780, 1110]];
  const HORARIOS = [[], UTIL, UTIL, UTIL, UTIL, UTIL, [[480, 720]]];
  const TAMANHOS = [1, 5, 7, 10, 15, 20];
  const EXTRAS = {
    cao: ['Petiscos', 'Sachês', 'Brinquedos', 'Caminha', 'Roupinha', 'Coleira'],
    gato: ['Petiscos', 'Sachês', 'Areia', 'Arranhador', 'Brinquedos', 'Caminha'],
  };

  // Guia: respostas viram as palavras que o cliente procura no saco. Fontes no README.
  const GUIA = {
    fase: { filhote: 'Filhote', adulto: 'Adulto', idoso: 'Idoso' },
    corpo: { cao: { pequeno: 'Pequeno, até 10 kg', medio: 'Médio, 11 a 25 kg', grande: 'Grande, mais de 25 kg' }, gato: { castrado: 'Sim', inteiro: 'Não' } },
    cuidados: ['Barriga sensível', 'Coceira', 'Acima do peso', 'Come pouco'],
  };
  const PORTE = { pequeno: 'pequeno', medio: 'médio', grande: 'grande' };
  const CRESCE = { pequeno: 'perto dos 10 meses', medio: 'perto de 1 ano', grande: 'entre 1 ano e meio e 2 anos' };
  function guia({ bicho, fase, corpo, cuidados = [] }) {
    const gato = bicho === 'gato', f = GUIA.fase[fase] ? fase : '', c = GUIA.corpo[gato ? 'gato' : 'cao'][corpo] ? corpo : '';
    const saco = [], dicas = [], eu = [];
    if (f) {
      saco.push(`${gato ? 'Gatos' : 'Cães'} ${f === 'filhote' ? 'filhotes' : f === 'adulto' ? 'adultos' : 'idosos'}`); eu.push(f);
      if (f === 'filhote') dicas.push(`Filhote gasta mais e está crescendo. Passa para a ração de adulto ${gato ? 'perto de 1 ano' : c ? CRESCE[c] : 'quando para de crescer'}.`);
      if (f === 'adulto') dicas.push('Ração de adulto mantém o peso e a energia. A porção certa está na tabela do pacote.');
      if (f === 'idoso') dicas.push(gato ? 'No saco pode vir escrito “sênior” ou uma idade, como “7+” ou “12+”.' : 'No saco pode vir escrito “sênior” ou uma idade. Cão grande envelhece mais cedo que cão pequeno.');
    }
    if (c && !gato) { saco.push(`Porte ${PORTE[c]}`); eu.push(`de porte ${PORTE[c]}`); }
    if (c === 'castrado') {
      eu.push('castrado');
      if (f === 'filhote') dicas.push('Mesmo castrado, filhote segue na ração de filhote. O veterinário diz a hora de mudar.');
      else { saco.push('Castrados'); dicas.push('Depois da castração o gato gasta menos energia e pode engordar. A ração de castrado costuma ter menos calorias.'); }
    }
    const olho = cuidados.filter((x) => GUIA.cuidados.includes(x));
    if (olho.includes('Acima do peso') && f !== 'filhote') dicas.push('Para o peso, procura “light” ou “controle de peso” no saco, com o aval do veterinário.');
    const falta = f && !c ? (gato ? 'Falta dizer se é castrado.' : 'Falta dizer o porte.') : c && !f ? 'Falta dizer a fase.' : '';
    return { pronto: Boolean(f && c), falta, saco, dicas, veterinario: olho.length > 0, eu: eu.length ? `Sou ${eu.join(', ')}.` : '', olho: olho.length ? `Fica de olho: ${olho.join(', ').toLowerCase()}.` : '' };
  }

  // Prateleira e pote (carrinho). O catálogo vem de catalogo.js; dinheiro circula em centavos.
  const FASES = { cao: { adulto: 'Adultos', filhote: 'Filhotes', idoso: 'Idosos' }, gato: { adulto: 'Adultos', castrado: 'Castrados', filhote: 'Filhotes', idoso: 'Idosos' } };
  const reais = (c) => `R$\u00a0${Math.floor(c / 100).toString().replace(/\B(?=(\d{3})+$)/g, '.')},${String(c % 100).padStart(2, '0')}`;
  const faseDoGuia = ({ bicho, fase, corpo }) => bicho === 'gato' && corpo === 'castrado' && fase !== 'filhote' && fase !== 'idoso' ? 'castrado' : fase;
  function prateleira(produtos, { bicho, filtro, ordem, corpo }) {
    const l = produtos.filter((p) => p.bicho === bicho && p.fase === filtro), menorKg = (p) => Math.min(...p.tamanhos.map((t) => t.centavos / t.kg));
    // Com o porte respondido: até 3 do porte certo, do menor preço por kg, na frente; outro porte por último.
    const lado = (p) => !PORTE[corpo] || !p.porte ? 1 : p.porte.includes(corpo) ? 0 : 2;
    const certos = l.filter((p) => lado(p) === 0).sort((a, b) => menorKg(a) - menorKg(b)).slice(0, 3);
    return l.map((p) => ({ ...p, outroPorte: lado(p) === 2, destaque: certos.includes(p) })).sort((a, b) => ordem === 'preco' ? menorKg(a) - menorKg(b) : b.destaque - a.destaque || (a.destaque ? menorKg(a) - menorKg(b) : lado(a) - lado(b)));
  }
  // Só entram no pote itens que existem no catálogo, de 1 a 20 unidades.
  function conferirItens(produtos, itens) {
    const vistos = new Set();
    return (Array.isArray(itens) ? itens : []).filter((i) => {
      if (!i || vistos.has(`${i.id}|${i.kg}`) || !Number.isInteger(i.q) || i.q < 1 || i.q > 20) return false;
      vistos.add(`${i.id}|${i.kg}`); return i.id === 'granel' ? i.kg === 0 : produtos.some((p) => p.id === i.id && p.tamanhos.some((t) => t.kg === i.kg));
    }).map(({ id, kg, q }) => ({ id, kg, q })).slice(0, 20);
  }
  function pote(produtos, itens) {
    const linhas = itens.map((i) => {
      const p = produtos.find((x) => x.id === i.id), t = p && p.tamanhos.find((x) => x.kg === i.kg);
      return { ...i, nome: p ? `${p.marca} ${p.nome}` : 'Ração a granel', sabor: p ? p.para.charAt(0).toLowerCase() + p.para.slice(1) : '', fase: p ? FASES[p.bicho][p.fase].toLowerCase() : '', foto: p ? p.foto : 'granel', cada: t ? t.centavos : 0, soma: t ? t.centavos * i.q : 0 };
    });
    return { linhas, unidades: linhas.reduce((a, l) => a + l.q, 0), total: linhas.reduce((a, l) => a + l.soma, 0), semPreco: linhas.some((l) => !l.cada) };
  }

  // Datas circulam como "AAAA-MM-DD"; a conta é feita em UTC para o fuso do aparelho não mudar o dia.
  const paraMs = (iso) => Date.parse(`${iso}T00:00:00Z`);
  const paraIso = (ms) => new Date(ms).toISOString().slice(0, 10);
  const somar = (iso, dias) => paraIso(paraMs(iso) + dias * DIA);
  const diferenca = (a, b) => Math.round((paraMs(b) - paraMs(a)) / DIA);
  const diaSemana = (iso) => new Date(paraMs(iso)).getUTCDay();
  const dataValida = (iso) => /^\d{4}-\d{2}-\d{2}$/.test(iso) && !Number.isNaN(paraMs(iso)) && paraIso(paraMs(iso)) === iso;

  function agoraNaLoja(data = new Date()) {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(data).map((x) => [x.type, x.value]));
    return { iso: `${p.year}-${p.month}-${p.day}`, minuto: +p.hour * 60 + +p.minute };
  }
  const numero = (v) => { const n = typeof v === 'number' ? v : parseFloat(String(v ?? '').trim().replace(',', '.')); return Number.isFinite(n) ? n : NaN; };

  function conferir({ kg, gramas, aberto }, hoje) {
    const k = numero(kg), g = numero(gramas);
    if (!(g >= 5 && g <= 5000)) return { campo: 'gramas', texto: 'Diz quantos gramas vão por dia, de 5 a 5000.' };
    if (!(k >= 0.1 && k <= 60)) return { campo: 'kg', texto: 'Diz o tamanho do pacote, de 0,1 a 60 kg.' };
    if (!dataValida(aberto)) return { campo: 'aberto', texto: 'Escolhe o dia em que o pacote foi aberto.' };
    if (diferenca(aberto, hoje) < 0) return { campo: 'aberto', texto: 'Esse dia ainda não chegou.' };
    if (diferenca(aberto, hoje) > 730) return { campo: 'aberto', texto: 'Esse pacote é antigo demais para a conta.' };
    if (k * 1000 < g) return { campo: 'gramas', texto: 'Essa porção é maior que o pacote inteiro.' };
    return null;
  }

  // Feriados nacionais e o do Rio Grande do Sul. O horário da loja nesses dias não é conhecido: a página pede para confirmar.
  const FIXOS = ['01-01', '04-21', '05-01', '09-07', '09-20', '10-12', '11-02', '11-15', '11-20', '12-25'];
  function pascoa(ano) {
    const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, d = b >> 2, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - (c % 4)) % 7;
    const n = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
    return `${ano}-${String(Math.floor(n / 31)).padStart(2, '0')}-${String((n % 31) + 1).padStart(2, '0')}`;
  }
  const feriado = (iso) => FIXOS.includes(iso.slice(5)) || iso === somar(pascoa(+iso.slice(0, 4)), -2);
  const abreEm = (iso) => HORARIOS[diaSemana(iso)].length > 0 && !feriado(iso);
  // Dois dias de folga antes de acabar, sempre num dia em que a loja abre e nunca no passado.
  function diaDePedir(acaba, hoje) {
    let d = somar(acaba, -2);
    while (!abreEm(d)) d = somar(d, -1);
    if (diferenca(hoje, d) >= 0) return d;
    d = hoje;
    while (!abreEm(d)) d = somar(d, 1);
    return d;
  }

  function calcular(dados, hoje) {
    if (conferir(dados, hoje)) return null;
    const total = Math.floor((numero(dados.kg) * 1000 + 1e-6) / numero(dados.gramas));
    const restam = Math.max(0, total - diferenca(dados.aberto, hoje));
    const acaba = somar(dados.aberto, total - 1); // último dia com porção inteira
    return { total, restam, nivel: restam / total, acaba, passou: Math.max(0, diferenca(acaba, hoje)), pedir: diaDePedir(acaba, hoje) };
  }

  function dataExtensa(iso, hoje) {
    if (hoje) { const d = diferenca(hoje, iso); if (d === 0) return 'hoje'; if (d === 1) return 'amanhã'; }
    const [a, m, d] = iso.split('-').map(Number);
    const outroAno = hoje && +hoje.slice(0, 4) !== a && diferenca(hoje, iso) > 180;
    return `${SEMANA[diaSemana(iso)]}, ${d === 1 ? '1º' : d} de ${MESES[m - 1]}${outroAno ? ` de ${a}` : ''}`;
  }

  const hora = (m) => `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}`;
  function situacaoLoja(data = new Date()) {
    const { iso, minuto } = agoraNaLoja(data);
    if (feriado(iso)) return { aberta: false, texto: 'Hoje é feriado' };
    const turno = HORARIOS[diaSemana(iso)].find(([a, f]) => minuto >= a && minuto < f);
    if (turno) return { aberta: true, texto: `Aberta até ${hora(turno[1])}` };
    for (let i = 0; i < 8; i++) {
      const d = somar(iso, i), t = HORARIOS[diaSemana(d)].find(([a]) => i > 0 || a > minuto);
      if (t && feriado(d)) return { aberta: false, texto: i === 1 ? 'Amanhã é feriado' : `Feriado na ${SEMANA[diaSemana(d)]}` };
      if (t) return { aberta: false, texto: `Abre ${i === 0 ? '' : i === 1 ? 'amanhã ' : `${SEMANA[diaSemana(d)]} `}às ${hora(t[0])}` };
    }
    return { aberta: false, texto: 'Fechada' };
  }

  const nomeLimpo = (n) => String(n || '').replace(/[\u0000-\u001f\u007f*_~`<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24);
  const kgTexto = (k) => `${String(numero(k)).replace('.', ',')} kg`;

  const emLista = (l) => { const m = l.map((x) => x.toLowerCase()); return m.length > 1 ? `${m.slice(0, -1).join(', ')} e ${m[m.length - 1]}` : m.join(''); };
  function mensagem({ bicho, nome, compra, exemplo, extras = [], entrega, bairro, urgente, pergunta, conta, perfil }) {
    const n = nomeLimpo(nome), bichoNome = bicho === 'gato' ? 'gato' : 'cachorro', linhas = compra ? compra.linhas : [];
    const l = [n ? `Oi, Armazém Pet! Quem fala é ${n}, ${bichoNome} da casa.` : `Oi, Armazém Pet! Quem fala é o ${bichoNome} da casa.`];
    if (conta && conta.passou <= 7) l.push(conta.restam > 0 ? `Pela conta, minha ração vai até ${dataExtensa(conta.acaba)}.` : 'Pela conta, minha ração já acabou. É urgente!');
    if (perfil && (perfil.eu || perfil.olho)) l.push([perfil.eu, perfil.olho].filter(Boolean).join(' '));
    l.push('', 'Quero pedir:');
    if (!linhas.length) l.push('- Ração (me ajuda a escolher)');
    linhas.forEach((i) => l.push(`- ${i.q}x ${i.nome}${i.sabor ? ` (${i.sabor})` : ''}${i.fase ? `, ${i.fase}` : ''}${i.kg ? `, ${kgTexto(i.kg)}` : ''}${i.cada ? `: ${reais(i.soma)}` : ''}`));
    if (compra && compra.total) l.push('', `Total da ração: ${reais(compra.total)}${compra.semPreco ? ', sem a granel' : ''}${exemplo ? ' (preço de exemplo)' : ''}`);
    if (extras.length) l.push('', `Também quero ver: ${emLista(extras)}. Quais tem e quanto custa?`);
    if (pergunta && linhas.length) l.push('', 'Antes, me ajuda a ver se é a ração certa?');
    const b = nomeLimpo(bairro);
    l.push('', `${urgente ? 'Preciso até amanhã. ' : ''}${entrega === 'retirar' ? 'Meu humano busca na loja. Como dá para pagar?' : `É para entregar em casa${b ? `, no bairro ${b}` : ''}. Me passa a taxa, o prazo e como dá para pagar?`}`);
    return l.join('\n');
  }
  const link = (texto) => `https://wa.me/${WHATS}?text=${encodeURIComponent(texto)}`;

  // Lembrete para a agenda do celular, às 9h do dia de pedir (12h UTC, horário de Brasília).
  function lembrete({ nome, pedir, acaba }, url) {
    const n = nomeLimpo(nome) || 'do pet', dia = pedir.replace(/-/g, '');
    const esc = (t) => t.replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Armazem Pet//Racao//PT', 'BEGIN:VEVENT', `UID:racao-${dia}-${acaba.replace(/-/g, '')}@armazempet`, `DTSTAMP:${dia}T000000Z`, `DTSTART:${dia}T120000Z`, `DTEND:${dia}T121500Z`,
      `SUMMARY:${esc(`Pedir a ração ${nomeLimpo(nome) ? `de ${n}` : n}`)}`, `DESCRIPTION:${esc(`Pela conta, acaba em ${dataExtensa(acaba)}.${url ? ` Pedir: ${url}` : ''}`)}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Ração', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
  }

  return { WHATS, TAMANHOS, EXTRAS, GUIA, FASES, HORARIOS, guia, faseDoGuia, prateleira, conferirItens, pote, reais, feriado, numero, somar, diferenca, diaSemana, agoraNaLoja, conferir, calcular, diaDePedir, dataExtensa, situacaoLoja, nomeLimpo, kgTexto, emLista, mensagem, link, lembrete };
});
