// Regras puras. Script clássico para a prévia abrir com dois cliques no index.html.
(function (raiz) {
  const FAIXAS = [
    { id: 'corte', nome: 'Corte', cor: 'vermelho' },
    { id: 'barba', nome: 'Barba', cor: 'creme' },
    { id: 'tattoo', nome: 'Tattoo', cor: 'azul' },
    { id: 'ceva', nome: 'Ceva', cor: 'vermelho' },
    { id: 'casa', nome: 'A Casa', cor: 'creme' },
    { id: 'marcar', nome: 'Marcar', cor: 'azul' },
  ];
  const N = FAIXAS.length;
  const indice = (pos) => ((Math.round(pos) % N) + N) % N;
  const faixaEm = (pos) => FAIXAS[indice(pos)];
  // Posição mais perto de "pos" em que a faixa pedida fica de frente. O poste gira sem fim.
  function maisPerto(pos, id) {
    const k = FAIXAS.findIndex((f) => f.id === id);
    return k < 0 ? Math.round(pos) : k + N * Math.round((pos - k) / N);
  }
  const lista = (v) => (v.length < 2 ? v.join('') : `${v.slice(0, -1).join(', ')} e ${v.at(-1)}`);

  /* Horário do perfil do Google, lido em 30/12/2026. Minutos do dia, 0 = domingo. */
  const HORARIO = { 2: [540, 1170], 3: [540, 1170], 4: [540, 1170], 5: [540, 1170], 6: [540, 1080] };
  // 31/12 está fechado no calendário da Haus. 01/01 é feriado, a confirmar.
  const FECHADO = ['2026-12-31', '2027-01-01'];
  const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  // Data e hora em Viamão, qualquer que seja o fuso do aparelho.
  function emViamao(agora) {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(agora).map((x) => [x.type, x.value]));
    return { dia: Date.UTC(p.year, p.month - 1, p.day), minuto: p.hour * 60 + Number(p.minute) };
  }
  const expediente = (dia) => { const d = new Date(dia); return FECHADO.includes(d.toISOString().slice(0, 10)) ? null : HORARIO[d.getUTCDay()] || null; };
  const hora = (m) => `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}`;
  const DIA = 864e5;
  function situacao(agora) {
    const { dia, minuto } = emViamao(agora), hoje = expediente(dia);
    if (hoje && minuto >= hoje[0] && minuto < hoje[1]) return { aberto: true, texto: `Aberto até ${hora(hoje[1])}` };
    if (hoje && minuto < hoje[0]) return { aberto: false, texto: `Abre hoje às ${hora(hoje[0])}` };
    let d = dia + DIA; while (!expediente(d)) d += DIA;
    return { aberto: false, texto: `Fechado. Abre ${d === dia + DIA ? 'amanhã' : DIAS[new Date(d).getUTCDay()]} às ${hora(expediente(d)[0])}` };
  }
  // Próximos dias em que a casa abre. Hoje só entra se faltar mais de uma hora para fechar.
  function proximosDias(agora, quantos = 4) {
    const { dia, minuto } = emViamao(agora), saida = [];
    for (let d = dia; saida.length < quantos; d += DIA) {
      const ex = expediente(d); if (!ex) continue;
      const hoje = d === dia; if (hoje && minuto > ex[1] - 60) continue;
      const data = new Date(d), s = data.getUTCDay(), n = data.getUTCDate(), nome = DIAS[s];
      saida.push({
        rotulo: hoje ? 'Hoje' : d === dia + DIA ? 'Amanhã' : `${nome[0].toUpperCase()}${nome.slice(1, 3)} ${n}`,
        valor: hoje ? 'hoje' : d === dia + DIA ? 'amanhã' : `${s === 6 ? 'no' : 'na'} ${nome}, dia ${n},`,
        semManha: hoje && minuto >= 660, semTarde: hoje && minuto >= 1020,
      });
    }
    return saida;
  }
  function mensagem({ itens = [], com = '', dia = '', turno = '', tattoo = '', ceva = false } = {}) {
    const partes = ['Oi, Haus!'];
    partes.push(`Quero marcar ${itens.length ? lista(itens) : 'um horário'}${com ? ` ${com}` : ''}.`);
    if (tattoo) partes.push(`Também quero conversar sobre ${tattoo}.`);
    const quando = [dia, turno].filter(Boolean).join(' ').replace(/,$/, '');
    partes.push(`Tem vaga ${quando || 'nos próximos dias'}?`);
    if (ceva) partes.push('E deixa uma ceva gelando.');
    return partes.join(' ');
  }

  // Geometria, com a largura da faixa valendo 1. PASSO é o que faz a palavra de cada faixa cair no meio da frente.
  const ANGULO = (17 * Math.PI) / 180, RAIO = 1.35;
  const PASSO = 1 / (Math.sin(ANGULO) * Math.cos(ANGULO));
  // Faixa que está num ponto da frente do poste (x, y em larguras de faixa, y para cima).
  function faixaNoPonto(x, y, pos) {
    if (Math.abs(x) >= RAIO) return null;
    const a = RAIO * Math.asin(x / RAIO);
    return Math.round(pos + a * Math.sin(ANGULO) - y * Math.cos(ANGULO));
  }
  // Ajuste de nitidez. Recebe a duração média de cada bloco de quadros e devolve a nitidez a usar.
  // Só mantém a redução se ela acelerou: celular em economia trava em 30 quadros e não ganha nada ficando borrado.
  function criarNitidez() {
    let atual = 1, anterior = null, fim = false;
    return (media) => {
      if (fim) return atual;
      if (anterior !== null && media > anterior * .88) { atual = Math.min(1, atual + .2); fim = true; return atual; }
      if (media <= 24 || atual <= .61) { fim = atual <= .61; anterior = null; return atual; }
      anterior = media; atual = Math.round((atual - .2) * 10) / 10; return atual;
    };
  }
  // Metade do lobo da marca, redesenhada a partir do Instagram. A outra metade é o espelho.
  const LOBO = 'M-57 3L-43 28L-22 37L-37 42L-8 76V138L-14 144L-8 162L-26 152L-33 112L-48 118L-69 85L-63 55Z';
  const api = { FAIXAS, indice, faixaEm, maisPerto, lista, situacao, proximosDias, mensagem, ANGULO, RAIO, PASSO, faixaNoPonto, criarNitidez, LOBO };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.Poste = api;
})(globalThis);
