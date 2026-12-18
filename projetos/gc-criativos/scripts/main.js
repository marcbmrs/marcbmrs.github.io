// Tela da porta da geladeira. As contas ficam em logica.js; aqui só estado e desenho.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const novo = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const img = (src, cls) => { const i = novo('img', cls); i.src = src; i.alt = ''; i.draggable = false; return i; };
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EX = ['cachorro', 'gato', 'praia', 'bolo', 'flores', 'casal', 'viagem'].map((n) => `assets/images/fotos/${n}.webp`);
  const BEBE = [1, 2, 3, 4].map((n) => `assets/images/fotos/bebe-${n}.webp`);
  const KIT_FOTOS = { bebe: BEBE, pet: [EX[0], EX[1]], viagem: [EX[2], EX[6], EX[4]] };
  const CORES = ['#fff8f3', '#f6d9df', '#dcebf5', '#e9e2c9'];
  const AJ = () => ({ z: 1, x: 50, y: 50 });
  const E = {
    fotos: EX.slice(0, 6).map((src) => ({ src, exemplo: true, ...AJ() })), produto: 'ima', kit: 'bebe', frase: 'Mais café, por favor', cor: CORES[0], modo: 'fotos', qFrase: 1,
    festa: { tipo: 'aniversario', pessoas: 30, familia: false, data: '' }, empresa: { obj: 'cliente', qtd: 25, logo: false, aj: { z: 1, x: 50, y: 50 } }, pedido: {}, nome: '',
  };
  const plural = (id, q) => `${q} ${q === 1 ? PRODUTOS[id].um : PRODUTOS[id].varios}`;
  const toca = () => navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive && navigator.vibrate(8);

  // ---------- ímã com foto: a foto fica por baixo e a peça gerada entra por cima, multiplicando
  // posição e tamanho que a pessoa escolheu para a imagem dela
  function aplica(im, a) { if (!a) return; im.style.objectPosition = `${a.x}% ${a.y}%`; im.style.transformOrigin = `${a.x}% ${a.y}%`; im.style.transform = `scale(${a.z})`; }
  function ima(src, peca = 'ima', aj) {
    const b = novo('span', `peca peca-${peca}`), f = novo('span', 'face'), i = img(src); aplica(i, aj); f.append(i); b.append(f, img(`assets/images/ui/${peca === 'ima' ? 'ima-branco' : peca}.webp`, 'casca')); return b;
  }

  const MODOS = { fotos: 'Minhas fotos', kit: 'Um kit pronto', frase: 'Uma frase' };
  const qMim = () => (E.modo === 'fotos' ? E.fotos.length : E.modo === 'kit' ? KITS[E.kit].qtd : E.qFrase);
  const fotoMim = () => (E.modo === 'kit' ? KIT_FOTOS[E.kit][0] : E.fotos[0].src);
  function desenhaModos() {
    const c = $('#modos'); c.textContent = '';
    Object.entries(MODOS).forEach(([id, n]) => { const b = novo('button', '', n); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', id === E.modo); b.addEventListener('click', () => { E.modo = id; if (id === 'kit') desenhaTira(true); tudo(); }); c.append(b); });
    ['fotos', 'kit', 'frase'].forEach((m) => { $('#painel-' + m).hidden = m !== E.modo; });
  }
  // vitrine: o que a loja faz, de relance
  [['ima', 'Foto ímã', EX[0]], ['chaveiro', 'Chaveiro', EX[1]], ['botton', 'Botton', EX[4]], ['imaCartao', 'Lembrancinha', null]].forEach(([id, nome, f]) => {
    const li = novo('li'), p = PRODUTOS[id], menor = Math.min(...p.faixas.map((x) => x[1]));
    li.append(f ? ima(f, id) : img('assets/images/ui/lembrancinha.webp', 'solta'), novo('b', '', nome), novo('span', '', `desde ${window.Logica.reais(menor)}${p.ficticio ? '*' : ''}`)); $('#lista-vitrine').append(li);
  });
  $('#lista-vitrine').after(novo('p', 'miudo', '* preço de exemplo, só para o conceito.'));

  // ---------- 1. grade de fotos
  const grade = $('#grade'), arquivos = $('#arquivos');
  function desenhaGrade(chegando) {
    grade.textContent = '';
    E.fotos.slice(0, 12).forEach((f, i) => {
      const b = novo('button', 'ima-botao'); b.type = 'button'; b.style.setProperty('--giro', `${((i * 37) % 9) - 4}deg`); b.style.setProperty('--i', i);
      b.setAttribute('aria-label', f.exemplo ? `Foto de exemplo ${i + 1}` : `Tua foto ${i + 1}`); b.append(ima(f.src, 'ima', f));
      if (chegando === true || chegando === i) b.classList.add('chega');
      b.addEventListener('click', () => { if (b.dataset.arrastou) return delete b.dataset.arrastou; if (!f.exemplo) return abreAjuste(f, false, () => { desenhaGrade(); tudo(); }, (src) => { f.src = src; }); b.classList.remove('pula'); void b.offsetWidth; b.classList.add('pula'); toca(); });
      arrasta(b); grade.append(b);
    });
    if (E.fotos.length > 12) grade.append(novo('span', 'mais', `+${E.fotos.length - 12}`));
    const s = novo('button', 'escolher'); s.type = 'button'; s.append(novo('b', '', '+'), novo('span', '', 'Escolher foto')); s.addEventListener('click', () => arquivos.click()); grade.append(s);
    $('#aviso-fotos').textContent = E.fotos.some((f) => f.exemplo) ? 'As fotos daqui são de exemplo. A tua foto fica só no teu celular: o site não envia nem guarda imagem.' : 'Toca na tua foto para ajustar o tamanho e a posição. Ela fica só no teu celular: o site não envia nem guarda imagem.';
  }
  // com mouse dá para arrastar o ímã pela porta; no toque a rolagem segue livre
  function arrasta(b) {
    let x0, y0, dx = 0, dy = 0, ox = 0, oy = 0;
    b.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; x0 = e.clientX; y0 = e.clientY; b.setPointerCapture(e.pointerId); b.classList.add('solto'); });
    b.addEventListener('pointermove', (e) => { if (x0 == null) return; dx = e.clientX - x0; dy = e.clientY - y0; if (Math.abs(dx) + Math.abs(dy) > 6) b.dataset.arrastou = 1; b.style.translate = `${ox + dx}px ${oy + dy}px`; });
    const fim = () => { if (x0 == null) return; x0 = null; ox += dx; oy += dy; dx = dy = 0; b.classList.remove('solto'); };
    b.addEventListener('pointerup', fim); b.addEventListener('pointercancel', fim);
  }
  arquivos.addEventListener('change', () => {
    for (const a of arquivos.files) { if (!a.type.startsWith('image/')) continue; const f = { src: URL.createObjectURL(a), exemplo: false, ...AJ() }, i = E.fotos.findIndex((x) => x.exemplo); if (i >= 0) E.fotos[i] = f; else if (E.fotos.length < 60) E.fotos.push(f); }
    const uma = arquivos.files.length === 1 && E.fotos.filter((x) => !x.exemplo).pop(); arquivos.value = ''; desenhaGrade(true); tudo(); if (uma) abreAjuste(uma, false, () => { desenhaGrade(); tudo(); }, (src) => { uma.src = src; });
  });
  function mudaFotos(d) {
    if (d > 0 && E.fotos.length < 60) { E.fotos.push({ src: EX[E.fotos.length % EX.length], exemplo: true, ...AJ() }); desenhaGrade(E.fotos.length - 1); }
    if (d < 0 && E.fotos.length > 1) { E.fotos.pop(); desenhaGrade(); }
    tudo();
  }

  // ---------- 2. prensa
  const ORDEM = ['ima', 'chaveiro', 'botton'];
  function desenhaProdutos() {
    const c = $('#produtos'); c.textContent = '';
    ORDEM.forEach((id) => { const b = novo('button', '', PRODUTOS[id].nome.split(' com ')[0].replace(' 5 x 5 cm', '').replace(' quadrado', '')); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', id === E.produto); b.addEventListener('click', () => trocaProduto(id)); c.append(b); });
    const s = $('#saida'); s.textContent = ''; if (E.modo === 'frase') { const f = novo('div', 'ima ima-frase'); f.style.setProperty('--fundo', E.cor); f.append(novo('span', '', E.frase.trim() || 'Tua frase aqui')); s.append(f); } else { const p = ima(fotoMim(), E.produto, E.modo === 'fotos' ? E.fotos[0] : null); p.classList.add('sai'); s.append(p); }
    s.append(novo('p', 'mao', PRODUTOS[E.produto].nome));
  }
  function trocaProduto(id) {
    E.produto = id; const p = $('#prensar'); p.classList.add('baixa'); toca(); setTimeout(() => p.classList.remove('baixa'), calmo ? 0 : 420); tudo();
  }
  $('#prensar').addEventListener('click', () => trocaProduto(ORDEM[(ORDEM.indexOf(E.produto) + 1) % 3]));

  // ---------- 3. kits
  function desenhaKits() {
    const c = $('#lista-kits'); c.textContent = '';
    Object.entries(KITS).forEach(([id, k]) => { const b = novo('button', '', k.nome); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', id === E.kit); b.addEventListener('click', () => { E.kit = id; desenhaTira(true); tudo(); }); c.append(b); });
    $('#kit-ideia').textContent = KITS[E.kit].ideia;
  }
  function desenhaTira(anima) {
    const t = $('#tira'), k = KITS[E.kit], fs = KIT_FOTOS[E.kit]; t.textContent = ''; t.dataset.kit = E.kit;
    for (let i = 0; i < k.qtd; i++) { const m = ima(fs[i % fs.length]); m.style.setProperty('--i', i); if (E.kit === 'bebe') m.append(novo('span', 'mes-n', i + 1)); t.append(m); }
    if (anima) { t.classList.remove('visto'); void t.offsetWidth; t.classList.add('visto'); }
  }

  // ---------- 4. frase
  function desenhaFrase() {
    $('#frase-vista').textContent = E.frase.trim() || 'Tua frase aqui'; $('#ima-frase').style.setProperty('--fundo', E.cor);
    $$('#cores button').forEach((b) => b.setAttribute('aria-checked', b.dataset.cor === E.cor));
  }
  CORES.forEach((c, i) => { const b = novo('button'); b.type = 'button'; b.dataset.cor = c; b.style.background = c; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', ['Creme', 'Rosa', 'Azul', 'Areia'][i]); b.addEventListener('click', () => { E.cor = c; tudo(); }); $('#cores').append(b); });
  $('#frase-campo').addEventListener('input', (e) => { E.frase = e.target.value; tudo(); });

  // ---------- 5. festas
  const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  $('#data-festa').min = hoje();
  function desenhaFesta() {
    const c = $('#lista-festas'); c.textContent = '';
    Object.entries(FESTAS).forEach(([id, f]) => { const b = novo('button', '', f.nome); b.type = 'button'; b.setAttribute('aria-pressed', id === E.festa.tipo); b.addEventListener('click', () => { E.festa.tipo = id; tudo(); toca(); }); c.append(b); });
    const r = L.festa(E.festa.tipo, E.festa.pessoas, E.festa.familia), p = PRODUTOS[r.id];
    $('#q-pessoas').textContent = `${r.pessoas} pessoas`; $$('#modo-festa button').forEach((b) => b.setAttribute('aria-pressed', (b.dataset.familia === '1') === E.festa.familia)); $('#nota-familia').hidden = !E.festa.familia;
    $('#festa-ideia').textContent = r.ideia; $('#festa-total').textContent = L.reais(r.total);
    $('#festa-conta').textContent = `${plural(r.id, r.qtd)} a ${L.reais(r.unidade)}. Dá ${L.reais(r.porPessoa)} por pessoa.`;
    $('#festa-fonte').textContent = p.ficticio ? 'Preço de exemplo.' : 'Preço do catálogo de Natal de 2026 da loja.';
    const z = L.prazo(E.festa.data, hoje()), fala = { tranquilo: 'Dá tempo com folga.', apertado: 'Dá tempo, mas pede hoje.', curto: 'Está em cima: confirma o prazo com a Gabi antes.' };
    $('#prazo').textContent = z ? (z.dias < 0 ? 'Essa data já passou.' : `Faltam ${z.dias} dias. ${fala[z.situacao]} (prazo de exemplo)`) : '';
    const m = $('#monte'), n = Math.min(r.qtd, 18), peca = r.id === 'imaCartao' ? 'lembrancinha' : r.id;
    if (m.dataset.chave !== peca + n) { m.dataset.chave = peca + n; m.textContent = ''; for (let i = 0; i < n; i++) { const x = img(`assets/images/ui/${peca}.webp`); x.style.setProperty('--i', i); m.append(x); } if (r.qtd > n) m.append(novo('span', 'mais', `+${r.qtd - n}`)); }
    return r;
  }
    $$('#modo-festa button').forEach((b) => b.addEventListener('click', () => { E.festa.familia = b.dataset.familia === '1'; tudo(); }));
  $('#data-festa').addEventListener('change', (e) => { E.festa.data = e.target.value; tudo(); });

  // ---------- 6. empresas
  function desenhaEmpresa() {
    const c = $('#lista-empresas'); c.textContent = '';
    Object.entries(EMPRESAS).forEach(([id, f]) => { const b = novo('button', '', f.nome); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', id === E.empresa.obj); b.addEventListener('click', () => { E.empresa.obj = id; E.empresa.qtd = L.limita(EMPRESAS[id].produto, E.empresa.qtd); tudo(); }); c.append(b); });
    const r = L.empresa(E.empresa.obj, E.empresa.qtd), p = PRODUTOS[r.id], q = $('#qtds-empresa'); q.textContent = '';
    [10, 25, 50, 100].forEach((n) => { const b = novo('button', '', n); b.type = 'button'; b.setAttribute('aria-pressed', n === r.qtd); b.addEventListener('click', () => { E.empresa.qtd = n; tudo(); }); q.append(b); });
    const tb = $('#faixas tbody'); tb.textContent = ''; p.faixas.forEach(([n, v]) => { const tr = novo('tr'); if (L.unidade(r.id, r.qtd) === v) tr.className = 'aqui'; tr.append(novo('td', '', `a partir de ${n}`), novo('td', '', `${L.reais(v)} cada`)); tb.append(tr); });
    $('#emp-ideia').textContent = r.ideia; $('#emp-total').textContent = L.reais(r.total); $('#emp-conta').textContent = `${plural(r.id, r.qtd)} a ${L.reais(r.unidade)}`;
    $('#emp-fonte').textContent = p.ficticio ? 'Preço de exemplo.' : 'Preço do catálogo de Natal de 2026 da loja.';
    $('#calendario').style.setProperty('--pilha', Math.min(8, Math.round(r.qtd / 12)));
    return r;
  }
  const ajLogo = () => abreAjuste(Object.assign(E.empresa.aj, { src: $('#logo-vista').src }), true, () => aplica($('#logo-vista'), E.empresa.aj), () => $('#arquivo-logo').click());
  $('#por-logo').addEventListener('click', () => (E.empresa.logo ? ajLogo() : $('#arquivo-logo').click()));
  $('#arquivo-logo').addEventListener('change', (e) => { const a = e.target.files[0]; e.target.value = ''; if (!a || !a.type.startsWith('image/')) return; const v = $('#logo-vista'); v.src = URL.createObjectURL(a); v.hidden = false; $('#por-logo').setAttribute('aria-label', 'Ajustar ou trocar a logo'); $('#por-logo').classList.add('tem'); E.empresa.logo = true; Object.assign(E.empresa.aj, AJ()); aplica(v, E.empresa.aj); tudo(); if ($('#ajuste').open) $('#ajuste').close(); ajLogo(); });

  // ---------- ajustar imagem enviada: arrastar para posicionar, barra para o tamanho
  const ajuste = $('#ajuste'), quadro = $('#quadro'), zoom = $('#zoom'); let alvo = null, aoMudar = null, aoTrocar = null, trocaFoto = null;
  function abreAjuste(a, logo, mudou, trocar) {
    alvo = a; aoMudar = mudou; aoTrocar = logo ? trocar : () => { trocaFoto = trocar; $('#arquivo-troca').click(); };
    quadro.classList.toggle('logo', logo); zoom.min = logo ? 0.4 : 1; zoom.value = a.z; $('#ajuste-img').src = a.src; aplica($('#ajuste-img'), a); $('#t-ajuste').textContent = logo ? 'Ajusta a logo' : 'Ajusta a foto';
    if (!ajuste.open) ajuste.showModal();
  }
  const troca = Object.assign(novo('input'), { type: 'file', accept: 'image/*', hidden: true, id: 'arquivo-troca' }); document.body.append(troca);
  troca.addEventListener('change', () => { const a = troca.files[0]; troca.value = ''; if (!a || !a.type.startsWith('image/') || !alvo) return; alvo.src = URL.createObjectURL(a); Object.assign(alvo, AJ()); trocaFoto && trocaFoto(alvo.src); zoom.value = 1; $('#ajuste-img').src = alvo.src; aplica($('#ajuste-img'), alvo); });
  zoom.addEventListener('input', () => { alvo.z = +zoom.value; aplica($('#ajuste-img'), alvo); });
  let px = null, py = null;
  quadro.addEventListener('pointerdown', (e) => { px = e.clientX; py = e.clientY; quadro.setPointerCapture(e.pointerId); });
  quadro.addEventListener('pointermove', (e) => { if (px == null) return; const r = quadro.getBoundingClientRect(), lim = (v) => Math.max(0, Math.min(100, v)); alvo.x = lim(alvo.x - ((e.clientX - px) / r.width) * 100); alvo.y = lim(alvo.y - ((e.clientY - py) / r.height) * 100); px = e.clientX; py = e.clientY; aplica($('#ajuste-img'), alvo); });
  ['pointerup', 'pointercancel'].forEach((t) => quadro.addEventListener(t, () => { px = null; }));
  quadro.addEventListener('keydown', (e) => { const d = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[e.key]; if (!d) return; e.preventDefault(); alvo.x = Math.max(0, Math.min(100, alvo.x + d[0])); alvo.y = Math.max(0, Math.min(100, alvo.y + d[1])); aplica($('#ajuste-img'), alvo); });
  $('#ajuste-ok').addEventListener('click', () => ajuste.close());
  $('#ajuste-trocar').addEventListener('click', () => aoTrocar && aoTrocar());
  ajuste.addEventListener('close', () => aoMudar && aoMudar());
  $('.dias').append(...Array.from({ length: 28 }, () => novo('i')));

  // ---------- 7. como funciona
  PASSOS.forEach((p) => $('#passos').append(novo('li', '', p)));

  // ---------- contadores − +
  $$('.conta').forEach((c) => { const [menos, mais] = $$('button', c); const vai = (d) => { toca(); if (c.dataset.para === 'fotos') { if (E.modo === 'fotos') mudaFotos(d); else if (E.modo === 'frase') { E.qFrase = Math.max(1, Math.min(60, E.qFrase + d)); tudo(); } } else { E.festa.pessoas = Math.max(5, Math.min(300, E.festa.pessoas + d * 5)); tudo(); } }; menos.addEventListener('click', () => vai(-1)); mais.addEventListener('click', () => vai(1)); });

  // ---------- pedido
  const br = (s) => s.split('-').reverse().join('/');
  function item(slot) {
    if (slot === 'mim') { const meus = E.fotos.filter((f) => !f.exemplo).length, nota = E.modo === 'kit' ? `kit ${KITS[E.kit].nome}` : E.modo === 'frase' ? `com a frase “${(E.frase.trim() || 'a combinar').slice(0, 36)}”` : meus ? `${meus} com fotos minhas` : 'fotos eu mando por aqui'; return { id: E.produto, qtd: qMim(), nota }; }
    if (slot === 'festa') { const r = L.festa(E.festa.tipo, E.festa.pessoas, E.festa.familia); return { id: r.id, qtd: r.qtd, nota: `${FESTAS[r.tipo].nome.toLowerCase()} para ${r.pessoas} pessoas${E.festa.data ? ', dia ' + br(E.festa.data) : ''}` }; }
    const r = L.empresa(E.empresa.obj, E.empresa.qtd); return { id: r.id, qtd: r.qtd, nota: `${EMPRESAS[r.objetivo].nome.toLowerCase()}${E.empresa.logo ? ', com a nossa logo' : ''}` };
  }
  const itens = () => Object.values(E.pedido);
  function desenhaPedido() {
    Object.keys(E.pedido).forEach((s) => { E.pedido[s] = item(s); }); // o que já foi anotado acompanha as mudanças
    const ul = $('#linhas'), lista = itens(); ul.textContent = '';
    Object.entries(E.pedido).forEach(([s, i]) => { const li = novo('li'), x = novo('button', 'tirar', '×'); x.type = 'button'; x.setAttribute('aria-label', `Tirar ${PRODUTOS[i.id].nome} do pedido`); x.addEventListener('click', () => { delete E.pedido[s]; tudo(); });
      li.append(novo('span', 'q', `${i.qtd}x`), novo('span', 'n', PRODUTOS[i.id].nome), novo('b', '', L.reais(L.linha(i.id, i.qtd).total)), x, novo('small', '', i.nota)); ul.append(li); });
    const t = L.total(lista), tem = lista.length > 0; $('#vazio').hidden = tem; $('#soma').hidden = !tem; $('#total').textContent = L.reais(t); $('#tem-exemplo').hidden = !tem || !L.temFicticio(lista); $('#enviar').disabled = !tem;
    $('#aba-texto').textContent = tem ? `Meu pedido (${lista.length})` : 'Meu pedido'; $('#aba-total').textContent = tem ? L.reais(t) : ''; $('#aba').classList.toggle('vazia', !tem);
    $$('.anotar').forEach((b) => { const on = b.dataset.slot in E.pedido; b.classList.toggle('feito', on); b.textContent = on ? 'Anotado. Tirar do pedido' : 'Anotar no pedido'; b.setAttribute('aria-pressed', on); });
  }
  $$('.anotar').forEach((b) => b.addEventListener('click', () => { const s = b.dataset.slot; if (s in E.pedido) delete E.pedido[s]; else { E.pedido[s] = item(s); toca(); const a = $('#aba'); a.classList.remove('pisca'); void a.offsetWidth; a.classList.add('pisca'); } tudo(); }));
  $('#nome').addEventListener('input', (e) => { E.nome = e.target.value; });

  const pedido = $('#pedido'), largo = matchMedia('(min-width: 1080px)');
  function ajeita() { if (largo.matches) { if (pedido.open) pedido.close(); pedido.show(); document.activeElement && document.activeElement.blur(); } else if (pedido.open && !pedido.matches(':modal')) pedido.close(); }
  largo.addEventListener('change', ajeita); ajeita();
  $('#aba').addEventListener('click', () => { if (!pedido.open) pedido.showModal(); });
  $('#fechar-pedido').addEventListener('click', () => pedido.close());
  pedido.addEventListener('click', (e) => { if (e.target === pedido && pedido.matches(':modal')) pedido.close(); });
  pedido.addEventListener('cancel', (e) => { if (largo.matches) e.preventDefault(); });

  const conversa = $('#conversa');
  $('#enviar').addEventListener('click', () => {
    const f = $('#folha'); f.classList.add('destaca');
    setTimeout(() => { f.classList.remove('destaca'); $('#bolha').textContent = L.texto(itens(), E.nome); $('#abrir-zap').href = L.link(itens(), E.nome); if (pedido.matches(':modal')) pedido.close(); conversa.showModal(); }, calmo ? 0 : 520);
  });
  $('#fechar-conversa').addEventListener('click', () => conversa.close());
  conversa.addEventListener('click', (e) => { if (e.target === conversa) conversa.close(); });


  // ---------- tudo de novo depois de cada mudança
  function tudo() {
    const q = qMim(), u = L.unidade(E.produto, q), px = L.proxima(E.produto, q);
    $$('#etiqueta .conta button').forEach((b) => { b.style.visibility = E.modo === 'kit' ? 'hidden' : ''; });
    $('#q-fotos').textContent = plural(E.produto, q); $('#p-fotos').textContent = L.reais(u); $('#t-fotos').textContent = L.reais(u * q);
    $('#d-fotos').textContent = px ? `Leva mais ${px.faltam} e cada um sai por ${L.reais(px.preco)}.` : 'Já está no menor preço.';
    desenhaModos(); desenhaProdutos(); desenhaKits(); desenhaFrase(); desenhaFesta(); desenhaEmpresa(); desenhaPedido();
  }
  const L = window.Logica;
  desenhaGrade(true); desenhaTira(); tudo();

  // entra em cena quando aparece na tela
  const olho = new IntersectionObserver((v) => v.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('visto'); olho.unobserve(x.target); } }), { threshold: 0.25 });
  $$('section, .tira, .grade, .etiqueta').forEach((s) => olho.observe(s));
  // abertura: só na primeira visita da sessão; dá para pular
  const raizDoc = document.documentElement, fimAbertura = () => { raizDoc.classList.remove('abrindo'); sessionStorage.setItem('gc-abriu', '1'); };
  if (raizDoc.classList.contains('abrindo')) { $('#pular-abertura').addEventListener('click', fimAbertura); setTimeout(fimAbertura, 2900); }
  $$('#lista-vitrine li').forEach((li, i) => li.style.setProperty('--i', i));
  window.__estado = E; // para conferir no navegador
})();
