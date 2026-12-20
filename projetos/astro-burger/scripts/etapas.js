// Etapas da sacola: pagamento (astros em volta do total) e entrega (quem viaja até quem).
// O endereço fica só na tela e na mensagem do WhatsApp; nada é guardado.
const Etapas = (() => {
  const $ = (s) => document.querySelector(s);
  const todos = (s) => [...document.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gaveta = $('#sacola');
  const dados = { quando: 'online', pagamento: '', bandeira: '', troco: '', modo: '', endereco: { cep: '', cidade: '', rua: '', numero: '', bairro: '', complemento: '' } };
  let itens = []; let total = 0; let passo = 1;

  const TEXTOS = {
    1: { titulo: 'Tua sacola', botao: 'Escolher o pagamento' },
    2: { titulo: 'Qual astro paga a conta?', botao: 'Escolher a entrega' },
    3: { titulo: 'O lanche vai ou tu vem?' },
  };

  /* ---------- pagamento ---------- */
  // cor clara, cor do corpo, sombra, relevo do astro e símbolo da forma de pagamento
  const CARTAO = 'M4 7.500h16v10H4ZM4 11h16M7 14.500h3';
  const ASTROS = {
    pix: ['#a9f0e2', '#2fae9b', '#0d4f4a', '<path d="M2 24q18 8 60-2M4 42q26 8 56-2"/>', 'M12 3.500 20.500 12 12 20.500 3.500 12ZM8 8l4 4 4-4M8 16l4-4 4 4'],
    credito: ['#ffe2a0', '#e8912a', '#7a3208', '<path d="M2 22h60M0 33h64M4 44h56"/>', CARTAO, true],
    vale: ['#d8eca0', '#83a63a', '#33480f', '<path d="M8 18q12-8 20 2t-8 12-14 2M40 46q10-10 20-4"/>', 'M8 3.500v17M5 3.500v5a3 3 0 0 0 6 0v-5M17 20.500v-17c-3 1.500-3.500 5-3.500 9H17'],
    dinheiro: ['#fff8e4', '#dcc59c', '#75593a', '<circle cx="17" cy="20" r="5"/><circle cx="48" cy="45" r="6"/><circle cx="47" cy="16" r="2.500"/><circle cx="18" cy="47" r="3"/>', 'M3 7h18v10H3ZM12 9.700a2.300 2.300 0 1 0 .01 0M6 10v4M18 10v4'],
    'credito-online': ['#d9c8ff', '#8a63c9', '#2f1a5c', '<path d="M2 22h60M0 33h64M4 44h56"/>', CARTAO, true],
    debito: ['#ffb59a', '#cf4630', '#5c1210', '<path d="M0 28q16-9 32 0t32-2M6 46q22-7 52 0"/>', CARTAO],
  };
  const desenhoAstro = (id) => {
    const [claro, corpo, sombra, relevo, simbolo, anel] = ASTROS[id];
    const arco = (d) => (anel ? `<path d="${d}" fill="none" stroke="#ffdc8a" stroke-width="4.500" stroke-linecap="round" transform="rotate(-18 32 32)"/>` : '');
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="g-${id}" cx=".34" cy=".28" r=".85"><stop stop-color="${claro}"/><stop offset=".5" stop-color="${corpo}"/><stop offset="1" stop-color="${sombra}"/></radialGradient><clipPath id="c-${id}"><circle cx="32" cy="32" r="27"/></clipPath></defs>
      ${arco('M-5 32A37 10 0 0 1 69 32')}<circle cx="32" cy="32" r="27" fill="url(#g-${id})"/><g clip-path="url(#c-${id})" fill="none" stroke="${sombra}" stroke-width="5" opacity=".25">${relevo}</g>${arco('M-5 32A37 10 0 0 0 69 32')}
      <path d="${simbolo}" transform="translate(15.500 15.500) scale(1.375)" fill="none" stroke="#1a0509" stroke-width="1.900" stroke-linejoin="round" stroke-linecap="round"/><circle class="volta" cx="32" cy="32" r="32" pathLength="100" transform="rotate(-90 32 32)"/></svg>`;
  };
  const grupo = (q) => PAGAMENTOS.filter((p) => p.quando === q);
  $('#sistema').insertAdjacentHTML('beforeend', PAGAMENTOS.map((p) => `<label class="astro" data-quando="${p.quando}" style="--i:${grupo(p.quando).indexOf(p)};--p:${360 / grupo(p.quando).length}deg"><input type="radio" name="pagamento" value="${p.id}">${desenhoAstro(p.id)}<span>${p.nome}</span></label>`).join(''));
  $('#bandeiras').insertAdjacentHTML('beforeend', PAGAMENTOS.find((p) => p.bandeiras).bandeiras.map((b) => `<label><input type="radio" name="bandeira" value="${b}"><span>${b}</span></label>`).join(''));
  let giro = 0;
  function escolherAstro(id) {
    dados.pagamento = id;
    const g = grupo(dados.quando); const alvo = id ? -g.findIndex((p) => p.id === id) * 360 / g.length : 0;
    giro = alvo + Math.round((giro - alvo) / 360) * 360; // pelo caminho mais curto
    $('#sistema').style.setProperty('--giro', `${giro}deg`);
    $('#bandeiras').hidden = id !== 'vale'; $('#campo-troco').hidden = id !== 'dinheiro';
    const extra = id === 'vale' ? $('#bandeiras') : id === 'dinheiro' ? $('#campo-troco') : null;
    if (extra) extra.scrollIntoView({ block: 'nearest', behavior: calmo ? 'auto' : 'smooth' });
  }

  function escolherQuando(q) {
    dados.quando = q;
    todos('.astro').forEach((a) => { const fora = a.dataset.quando !== q; a.classList.toggle('fora', fora); const r = a.querySelector('input'); r.disabled = fora; r.checked = false; });
    escolherAstro(''); observar();
  }

  /* ---------- entrega: cena da viagem ---------- */
  const IDA = { a: [78, 36], m: [196, -62], b: [322, 94] };
  const ponto = (k) => [0, 1].map((e) => (1 - k) ** 2 * IDA.a[e] + 2 * k * (1 - k) * IDA.m[e] + k * k * IDA.b[e]);
  const cena = $('#viagem');
  cena.innerHTML = `<defs><radialGradient id="terra" cx=".4" cy=".1" r=".95"><stop stop-color="#e0703a"/><stop offset=".55" stop-color="#8f1820"/><stop offset="1" stop-color="#3a0a12"/></radialGradient><radialGradient id="luz"><stop stop-color="#ffcf5a" stop-opacity=".65"/><stop offset="1" stop-color="#ffb520" stop-opacity="0"/></radialGradient><clipPath id="chao"><rect x="-20" y="0" width="440" height="140"/></clipPath></defs>
    <circle class="alvo aqui" cx="78" cy="84" r="66" fill="url(#luz)"/><circle class="alvo casa" cx="322" cy="84" r="66" fill="url(#luz)"/>
    <path class="trilho" d="M${IDA.a} Q${IDA.m} ${IDA.b}"/>
    <g clip-path="url(#chao)"><circle cx="78" cy="176" r="72" fill="url(#terra)"/><circle cx="322" cy="176" r="72" fill="url(#terra)"/></g>
    <image href="assets/images/logo-astro-burger.webp" x="44" y="42" width="68" height="67"/>
    <path d="M292 80 322 54l30 26v28h-60Z" fill="#fff3dc"/><path d="M286 84 322 52l36 32" fill="none" stroke="#ffc629" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M314 108V90h16v18Z" fill="#6b1219"/><path d="M299 86h9v9h-9ZM336 86h9v9h-9Z" fill="#ffb520"/>
    <g id="cauda"></g><image id="viajante" width="62" height="62" x="-31" y="-31"/>
    <g id="pessoa"><path d="M0 20C-11 6-15 0-15-7a15 15 0 0 1 30 0C15 0 11 6 0 20Z" fill="#ffc629"/><circle cy="-7" r="6" fill="#2a070d"/></g>
    <text x="78" y="162">Astro Burger</text><text x="322" y="162">Tua casa</text>`;
  const CAUDA = 16;
  $('#cauda').innerHTML = Array.from({ length: CAUDA }, (_, i) => `<circle r="${(13 * (1 - i / CAUDA)).toFixed(1)}" fill="${i < 4 ? '#ffd678' : i < 9 ? '#ff9a30' : '#d4481c'}" opacity="${(0.6 * (1 - i / CAUDA)).toFixed(2)}"/>`).join('');
  let inicio = 0; let vivo = false;
  function posicionar(p) {
    const volta = dados.modo === 'retirada'; // na retirada, quem viaja é a pessoa, no sentido contrário
    const k = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2; const lugar = (q) => ponto(volta ? 1 - q : q);
    const [x, y] = lugar(k);
    $('#pessoa').style.display = volta ? '' : 'none'; $('#viajante').style.display = volta ? 'none' : '';
    (volta ? $('#pessoa') : $('#viajante')).setAttribute('transform', `translate(${x} ${y}) scale(${(volta ? 0.8 : 0.62) + 0.38 * Math.sin(Math.PI * k)})`);
    const forca = Math.sin(Math.PI * k);
    [...$('#cauda').children].forEach((c, i) => { const [cx, cy] = lugar(Math.max(k - i * 0.022 * forca, 0)); c.setAttribute('cx', cx); c.setAttribute('cy', cy); });
    $('#cauda').style.opacity = forca;
  }
  function quadro(t) {
    if (!gaveta.open || passo !== 3 || !dados.modo) { vivo = false; return; }
    posicionar(Math.min((Math.max(t - inicio, 0) % 3600) / 2100, 1)); requestAnimationFrame(quadro);
  }
  function viajar() {
    cena.dataset.modo = dados.modo;
    if (calmo || !dados.modo) { posicionar(dados.modo ? 0.5 : 0); return; }
    inicio = performance.now(); if (!vivo) { vivo = true; requestAnimationFrame(quadro); }
  }
  function escolherModo(m) { dados.modo = m; $('#pouso').hidden = m !== 'entrega'; $('#retira').hidden = m !== 'retirada'; viajar(); observar(); }

  /* ---------- CEP: preenche rua e bairro pela ViaCEP; sem resposta, a pessoa escreve ---------- */
  const PERTO = ['Viamão', 'Porto Alegre', 'Alvorada']; let buscado = '';
  async function buscarCep(campo) {
    const n = campo.value.replace(/\D/g, '').slice(0, 8); campo.value = n.length > 5 ? `${n.slice(0, 5)}-${n.slice(5)}` : n; dados.endereco.cep = campo.value;
    const diz = $('#cep-diz'); const caixa = campo.closest('.cep'); const cep = Logica.lerCep(n);
    if (!cep) { buscado = ''; dados.endereco.cidade = ''; diz.textContent = ''; caixa.classList.remove('buscando'); return; }
    if (cep === buscado) return; buscado = cep; caixa.classList.add('buscando'); diz.textContent = 'Procurando a tua rua';
    const pare = new AbortController(); const tempo = setTimeout(() => pare.abort(), 7000); let r = null;
    try { r = await (await fetch(`https://viacep.com.br/ws/${cep}/json/`, { signal: pare.signal })).json(); } catch { /* sem internet ou serviço fora */ }
    clearTimeout(tempo); if (cep !== buscado) return; caixa.classList.remove('buscando');
    if (!r || r.erro) { dados.endereco.cidade = ''; if (r) dados.endereco.cep = ''; diz.textContent = r ? 'Não achei esse CEP. Escreve a rua e o bairro.' : 'A busca não respondeu. Escreve a rua e o bairro.'; ligar(); return; }
    dados.endereco.cidade = r.localidade || '';
    [['rua', r.logradouro], ['bairro', r.bairro]].forEach(([c, v]) => { if (v) { $(`#${c}`).value = v; dados.endereco[c] = v; } });
    diz.textContent = PERTO.includes(r.localidade) ? `Achei: ${r.localidade}. Confere e põe o número.` : `${r.localidade} pode ficar longe. Confirma a entrega na conversa.`;
    avisar(null); ligar(); if (document.activeElement === campo) (r.logradouro ? $('#numero') : $('#rua')).focus();
  }

  /* ---------- andamento ---------- */
  function observar() {
    $('#sacola-obs').textContent = passo === 2 ? (dados.quando === 'online' ? 'Tu paga na conversa do WhatsApp, ao fechar o pedido.' : 'Tu paga quando receber o lanche ou na retirada.')
      : passo === 3 && dados.modo === 'entrega' ? 'Mais a entrega, a partir de R$ 5,00.' : '';
  }
  function avisar(falta) {
    todos('#sacola [aria-invalid]').forEach((x) => x.removeAttribute('aria-invalid'));
    $('#falta').textContent = falta ? falta.texto : '';
    if (!falta) return;
    const campo = gaveta.querySelector(`[data-campo="${falta.campo}"]`);
    if (campo) campo.setAttribute('aria-invalid', 'true');
    (campo || gaveta.querySelector(`[name="${falta.campo}"]`)).focus();
  }
  function ligar() { $('#enviar').href = Logica.linkWhatsapp(WHATSAPP, Logica.textoPedido(itens, dados, PAGAMENTOS)); }
  function mexeu() { if ($('#falta').textContent) avisar(null); ligar(); }
  function ir(n) {
    const sentido = n < passo ? -1 : 1; const trocou = n !== passo; passo = n; gaveta.dataset.passo = n;
    const t = TEXTOS[n]; $('#sacola-titulo').textContent = t.titulo;
    todos('#sacola [data-etapa]').forEach((e) => { e.hidden = Number(e.dataset.etapa) !== n; });
    todos('#rumo li').forEach((li, i) => { li.className = i + 1 < n ? 'feito' : i + 1 === n ? 'agora' : ''; if (i + 1 === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
    $('#voltar-etapa').hidden = n === 1; $('#avancar').hidden = n === 3; $('#enviar').hidden = n !== 3; if (t.botao) $('#avancar').textContent = t.botao;
    avisar(null); observar(); ligar(); if (n === 3) viajar();
    if (!gaveta.open || !trocou) return;
    const painel = gaveta.querySelector(`[data-etapa="${n}"]`); painel.scrollTop = 0; $('#sacola-titulo').focus({ preventScroll: true });
    if (calmo) return;
    painel.animate([{ opacity: 0, transform: `translateX(${sentido * 46}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
    // os astros entram em órbita
    if (n === 2) $('#sistema').animate([{ '--giro': `${giro + 130}deg` }, { '--giro': `${giro}deg` }], { duration: 1100, easing: 'cubic-bezier(.16,1,.3,1)' });
  }

  $('#avancar').addEventListener('click', () => {
    const falta = passo === 2 ? Logica.faltaPagamento(dados, total) : null;
    if (falta) avisar(falta); else ir(passo + 1);
  });
  $('#voltar-etapa').addEventListener('click', () => ir(passo - 1));
  $('#enviar').addEventListener('click', (e) => { const falta = Logica.faltaEntrega(dados); avisar(falta); if (falta) e.preventDefault(); else ligar(); });
  gaveta.addEventListener('change', (e) => {
    const { name, value } = e.target;
    if (name === 'quando') escolherQuando(value); else if (name === 'pagamento') escolherAstro(value); else if (name === 'bandeira') dados.bandeira = value; else if (name === 'modo') escolherModo(value); else return;
    mexeu();
  });
  gaveta.addEventListener('input', (e) => {
    const c = e.target.dataset.campo; if (!c) return;
    if (c === 'troco') dados.troco = e.target.value; else dados.endereco[c] = e.target.value;
    if (c === 'cep') buscarCep(e.target);
    mexeu();
  });

  function mudou(l, valor) {
    itens = l; total = valor;
    $('#sol-total').textContent = Logica.preco(valor);
    const lanche = l.find((i) => CAMADAS[i.id]) || l[0]; if (lanche) $('#viajante').setAttribute('href', lanche.foto);
    ligar();
  }
  escolherQuando('online'); ir(1);
  return { ir, mudou };
})();
