(function () {
  const R = window.Racao, C = window.Catalogo, $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, html = document.documentElement, CHAVE = 'armazem-pet:v1';
  const hoje = () => R.agoraNaLoja().iso;
  const zero = () => ({ nome: '', kg: '15', gramas: '', aberto: hoje(), itens: [], filtro: 'adulto', ordem: '', auto: true, extras: [], entrega: 'entregar', fase: '', corpo: '', cuidados: [], bairro: '', urgente: false, ultimo: null });
  const e = { bicho: 'cao', ...zero() };
  // Lê o que ficou no aparelho, aceitando só valores conhecidos.
  try {
    const g = JSON.parse(localStorage.getItem(CHAVE));
    if (g && typeof g === 'object') {
      if (g.bicho === 'gato') e.bicho = 'gato';
      for (const k of ['nome', 'kg', 'gramas', 'aberto', 'filtro', 'ordem', 'fase', 'corpo', 'bairro']) if (typeof g[k] === 'string') e[k] = g[k].slice(0, 24);
      for (const k of ['extras', 'cuidados']) if (Array.isArray(g[k])) e[k] = g[k].filter((x) => typeof x === 'string').slice(0, 8);
      if (g.entrega === 'retirar') e.entrega = 'retirar';
      if (!R.GUIA.fase[e.fase]) e.fase = '';
      e.itens = R.conferirItens(C.PRODUTOS, g.itens);
      e.auto = g.auto === true;
      const u = g.ultimo && typeof g.ultimo === 'object' ? g.ultimo : {}, i = R.conferirItens(C.PRODUTOS, u.itens);
      if (i.length) e.ultimo = { itens: i, bicho: u.bicho === 'gato' ? 'gato' : 'cao', extras: Array.isArray(u.extras) ? u.extras.filter((x) => typeof x === 'string').slice(0, 8) : [], entrega: u.entrega === 'retirar' ? 'retirar' : 'entregar' };
    }
  } catch { /* sem armazenamento: segue sem lembrar */ }
  const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify({ ...e, nome: R.nomeLimpo(e.nome), pergunta: undefined, urgente: undefined })); } catch { /* idem */ } };

  // Movimento: só transform, opacity e clip-path. Com "reduzir movimento" ligado, nada disto roda.
  const SAI = 'cubic-bezier(.23,1,.32,1)', VAI = 'cubic-bezier(.77,0,.175,1)';
  const anima = (n, k, o) => n && !calmo && n.animate ? n.animate(k, { duration: 220, easing: SAI, ...o }) : null;
  const naTela = (n) => { const r = n.getBoundingClientRect(); return r.height > 0 && r.bottom > 0 && r.top < innerHeight; };
  const rolaNumero = (n, sobe) => anima(n, [{ transform: `translateY(${sobe ? 55 : -55}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }]);
  const surge = (n, delay = 0) => anima(n, [{ transform: 'translateY(8px) scale(.97)', opacity: 0 }, { transform: 'none', opacity: 1 }], { delay, fill: 'backwards' });
  let mudo = false;

  // Pote
  const cena = $('[data-cena]'), placar = $('[data-cena2]'), pista = $('[data-pista]');
  function por(caixa, tela, lugar, n) {
    let p = null; try { p = window.Pote.criar(tela, { n, calmo }); } catch (x) { console.warn('Pote 3D indisponível', x.message); }
    if (!p) caixa.classList.add('sem3d');
    tela.addEventListener('sem3d', () => caixa.classList.add('sem3d'));
    const medir = () => p && p.medir(lugar);
    new ResizeObserver(medir).observe(caixa); new ResizeObserver(medir).observe(lugar);
    let x0 = null, g0 = 0, g = 0;
    lugar.addEventListener('pointerdown', (v) => { x0 = v.clientX; g0 = g; lugar.setPointerCapture(v.pointerId); });
    lugar.addEventListener('pointermove', (v) => { if (x0 !== null && p) { g = g0 + (v.clientX - x0) / 90; p.girar(g); } });
    for (const t of ['pointerup', 'pointercancel']) lugar.addEventListener(t, () => { x0 = null; g = 0; if (p) p.girar(0); });
    return { p, medir, encher(v) { caixa.style.setProperty('--nivel', v); if (p) p.encher(v); } };
  }
  const grande = por(cena, $('[data-tela]'), $('[data-lugar]'), 620), pequeno = por(placar, $('[data-tela2]'), $('[data-lugar2]'), 380);
  new IntersectionObserver((v) => v.forEach((i) => { const q = i.target === cena ? grande : pequeno; if (q.p) q.p.ver(i.isIntersecting); })).observe(cena);
  new IntersectionObserver((v) => pequeno.p && pequeno.p.ver(v[v.length - 1].isIntersecting)).observe(placar);

  const abas = $('[data-abas]'), topo = $('.topo'), secoes = $$('main > section[id]');
  let chegando = [];
  function rolar() {
    // Vale também para o que ficou para trás num salto de menu: nada continua escondido.
    chegando = chegando.filter((n) => n.getBoundingClientRect().top > innerHeight || (n.classList.remove('chega'), false));
    const r = pista.getBoundingClientRect(), curso = r.height - innerHeight, x = curso > 0 ? Math.min(1, Math.max(0, -r.top / curso)) : 0;
    const nivel = Math.min(1, x / .82); grande.encher(nivel); cena.classList.toggle('cheio', nivel > .7);
    let onde = ''; for (const s of secoes) if (s.getBoundingClientRect().top <= innerHeight * .45) onde = s.id;
    if (onde !== rolar.onde) { rolar.onde = onde; $$('.abas a, .links a').forEach((a) => { if (a.hash === `#${onde}`) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }
    abas.classList.toggle('fora', r.bottom > innerHeight * .5); topo.classList.toggle('firme', r.bottom < innerHeight - 1);
  }
  addEventListener('scroll', rolar, { passive: true }); addEventListener('resize', rolar);
  $('[data-encher]').addEventListener('click', (v) => {
    if (cena.classList.contains('cheio')) return;
    v.preventDefault(); scrollTo({ top: pista.offsetTop + pista.offsetHeight - innerHeight, behavior: calmo ? 'auto' : 'smooth' });
  });

  // Fichas de escolha
  const botoes = (caixa, lista) => { caixa.innerHTML = ''; for (const [v, t] of lista) { const b = document.createElement('button'); b.type = 'button'; b.value = v; b.textContent = t; caixa.append(b); } };
  const marcar = (caixa, f) => $$('button', caixa).forEach((b) => b.setAttribute('aria-pressed', f(b)));
  const cT = $('[data-tamanhos]'), cQ = $('[data-quando]'), cE = $('[data-extras]'), ficha = $('[data-ficha]');
  const tamanhos = R.TAMANHOS.map((k) => [String(k), `${k} kg`]);
  botoes(cT, tamanhos);

  const erro = $('[data-erro]'), campos = { kg: ficha.elements.kg, gramas: ficha.elements.gramas, aberto: ficha.elements.aberto };
  let conta = null;
  // Guia: as respostas montam o que procurar no saco e entram no recado.
  const cF = $('[data-fase]'), cC = $('[data-corpo]'), cO = $('[data-olho]');
  botoes(cF, Object.entries(R.GUIA.fase)); botoes(cO, R.GUIA.cuidados.map((c) => [c, c]));
  function guiar() {
    const g = R.guia(e), lista = (caixa, itens) => { caixa.innerHTML = ''; for (const t of itens) { const p = document.createElement(caixa.dataset.item); p.textContent = t; caixa.append(p); } };
    marcar(cF, (b) => b.value === e.fase); marcar(cC, (b) => b.value === e.corpo); marcar(cO, (b) => e.cuidados.includes(b.value));
    const cS = $('[data-saco]'), saco = g.saco.length ? g.saco : ['Responde e eu mostro'];
    if (cS.dataset.tem !== saco.join('|')) {
      const primeira = !cS.dataset.tem; cS.dataset.tem = saco.join('|'); lista(cS, saco);
      if (!primeira && !mudo) { [...cS.children].forEach((n, k) => surge(n, k * 50)); anima(cS.parentNode, [{ transform: 'none' }, { transform: 'rotate(-1.6deg)' }, { transform: 'rotate(1.1deg)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); }
    }
    $('[data-guia]').classList.toggle('pronto-guia', g.pronto);
    $('[data-falta]').textContent = g.falta; lista($('[data-porques]'), g.dicas); $('[data-vet]').hidden = !g.veterinario;
    return g;
  }
  // Mede antes, muda, mede depois: o que sobrou no pedido desliza até o lugar novo em vez de pular.
  let deslizes = [];
  const lugares = (form) => new Map([...form.children, ...$$('[data-itens] li', form)].filter((n) => n.getClientRects().length).map((n) => [n.dataset.k || n, n.getBoundingClientRect().top]));
  function deslizar(form, antes) {
    deslizes.forEach((a) => a.cancel()); const depois = lugares(form), d = (k) => antes.has(k) && depois.has(k) ? antes.get(k) - depois.get(k) : 0, lista = $('[data-itens]', form); deslizes = [];
    const vai = (n, y) => { if (Math.abs(y) > 1) deslizes.push(anima(n, [{ transform: `translateY(${y}px)` }, { transform: 'none' }], { duration: 260 })); };
    [...form.children].forEach((n) => vai(n, d(n)));
    $$('li', lista).forEach((n) => { if (antes.has(n.dataset.k)) vai(n, d(n.dataset.k) - d(lista)); else surge(n); });
  }
  // O total do menu conta até o valor novo. Não fica em área lida em voz alta.
  let mostrado = 0, meta = 0;
  function contar(total) {
    const de = mostrado; if (total === meta) return; meta = total;
    if (calmo || !de || !total) { mostrado = total; return; }
    const t0 = performance.now(), passo = () => {
      if (meta !== total) return; const x = Math.min(1, (performance.now() - t0) / 480); mostrado = Math.round(de + (total - de) * (1 - (1 - x) ** 3));
      $$('[data-meu] b').forEach((b) => { b.textContent = R.reais(mostrado); }); if (x < 1) requestAnimationFrame(passo);
    }; requestAnimationFrame(passo);
  }
  function atualizar() {
    const form = $('[data-pedido]'), antes = !calmo && !mudo && naTela(form) ? lugares(form) : null;
    refazer(); if (antes) deslizar(form, antes);
  }
  function refazer() {
    const h = hoje(), falta = !e.gramas.trim(), ruim = R.conferir(e, h), vazio = ruim && !String(e[ruim.campo]).trim(), mostra = ruim && !(vazio && ruim.campo !== 'aberto');
    conta = R.calcular(e, h);
    erro.textContent = mostra ? ruim.texto : '';
    for (const k in campos) campos[k].setAttribute('aria-invalid', Boolean(mostra && ruim.campo === k));
    const nome = R.nomeLimpo(e.nome);
    const nD = $('[data-dias]'), vD = String(conta ? conta.restam : '?'); if (nD.textContent !== vD) { const sobe = +vD > (+nD.textContent || 0); nD.textContent = vD; if (naTela(nD)) rolaNumero(nD, sobe); }
    $('[data-frase]').textContent = !conta ? (falta ? 'Diz quanto vai no pote por dia.' : 'Agora diz o tamanho do pacote.') : conta.restam === 0 ? `Pela conta, a ração${nome ? ` de ${nome}` : ''} já acabou. Abriu outro pacote? Diz o dia.` : `${conta.restam === 1 ? 'dia' : 'dias'} de pote cheio${nome ? ` para ${nome}` : ''}. Vai até ${R.dataExtensa(conta.acaba, h)}.`;
    pequeno.encher(conta ? conta.nivel : 0); placar.classList.toggle('cheio', Boolean(conta && conta.restam > 5));
    $('[data-depois]').hidden = !conta; if (conta) { const ja = conta.pedir === h; $('[data-pedir]').textContent = ja ? 'hoje' : `até ${R.dataExtensa(conta.pedir, h)}`; $('[data-lembrar]').hidden = ja; }
    marcar(cT, (b) => R.numero(e.kg) === +b.value); marcar(cQ, (b) => e.aberto === R.somar(h, -b.dataset.atras));
    marcar(cE, (b) => e.extras.includes(b.value));
    const avisoE = e.extras.length ? `Vamos perguntar para a loja: ${R.emLista(e.extras)}. Você decide depois de ver o preço. Para tirar, toca de novo.` : ''; if ($('[data-extras-aviso]').textContent !== avisoE) $('[data-extras-aviso]').textContent = avisoE;
    const compra = R.pote(C.PRODUTOS, e.itens), texto = R.mensagem({ bicho: e.bicho, nome: e.nome, compra, exemplo: C.EXEMPLO, extras: e.extras, entrega: e.entrega, bairro: e.bairro, urgente: e.urgente, pergunta: e.pergunta, conta, perfil: guiar() });
    const nB = $('[data-balao]'); if (nB.textContent !== texto) { nB.textContent = texto; if (!mudo && naTela(nB)) anima(nB, [{ transform: 'scale(.98)' }, { transform: 'none' }]); } $('[data-zap]').href = R.link(texto);
    $('[data-guardado]').hidden = !(e.itens.length || e.fase || e.ultimo);
    const f = R.faseDoGuia(e), n = f ? R.prateleira(C.PRODUTOS, { bicho: e.bicho, filtro: f, corpo: e.corpo }).filter((p) => !p.outroPorte).length : 0;
    $('[data-ver]').textContent = n ? `Ver ${n === 1 ? 'a ração' : `as ${n} rações`} para ${R.FASES[e.bicho][f].toLowerCase()}` : 'Ver as rações';
    contar(compra.total);
    $$('[data-meu]').forEach((a) => { a.textContent = 'Meu pote'; a.classList.toggle('tem', compra.unidades > 0); if (compra.unidades) { const s = document.createElement('b'); s.textContent = compra.total ? R.reais(mostrado) : `${compra.unidades} a granel`; a.append(s); } });
    // Na abertura: continuar o que não foi enviado, repetir o último enviado ou ver as rações.
    const foto = (x) => JSON.stringify([x.itens.map((k) => [k.id, k.kg, k.q]), x.extras, x.entrega]), aberto = e.itens.length && (!e.ultimo || foto(e) !== foto(e.ultimo)), u = !aberto && e.ultimo ? R.pote(C.PRODUTOS, e.ultimo.itens).linhas[0] : null, ja = $('[data-pedir-ja]');
    ja.href = aberto ? '#pedido' : u ? '#recado' : '#racoes'; ja.dataset.modo = aberto ? 'continuar' : u ? 'repetir' : 'ver'; ja.textContent = aberto ? 'Continuar pedido' : u ? 'Pedir de novo' : 'Ver rações';
    const resto = aberto ? (compra.total ? R.reais(compra.total) : 'a granel') : u ? `${u.nome.split(' ')[0]}${u.kg ? `, ${R.kgTexto(u.kg)}` : ''}${e.ultimo.itens.length > 1 ? ` +${e.ultimo.itens.length - 1}` : ''}` : '';
    if (resto) ja.append(el('small', '', resto));
    $('[data-bairro]').hidden = e.entrega === 'retirar'; $('[data-urgente]').setAttribute('aria-pressed', e.urgente);
    itens(compra); quantidades();
  }

  // Prateleira: foto do saco, tamanhos, preço de etiqueta e o botão que põe no pote.
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x !== undefined) n.textContent = x; return n; };
  const cP = $('[data-prateleira]'), cL = $('[data-filtro]'), cI = $('[data-itens]'), escolhido = {}, fotos = {}, qtd = new Map();
  const doPote = (id, kg) => e.itens.find((i) => i.id === id && i.kg === kg);
  function mexer(id, kg, d) {
    const i = doPote(id, kg); if (i) i.q = Math.min(20, i.q + d); else if (d > 0) e.itens.push({ id, kg, q: 1 });
    e.itens = e.itens.filter((x) => x.q > 0); sugerir(); mudou();
  }
  function passos(caixa, id, kg, nome) {
    const q = (doPote(id, kg) || { q: 0 }).q, chave = `${id}|${kg}|${q}`, velha = caixa.dataset.chave || ''; if (velha === chave) return;
    const era = velha.startsWith(`${id}|${kg}|`) ? +velha.split('|')[2] : null, foco = caixa.contains(document.activeElement); caixa.dataset.chave = chave; caixa.innerHTML = '';
    if (!q) { const b = el('button', 'por', 'Pôr no pote'); b.type = 'button'; b.dataset.d = 1; b.setAttribute('aria-label', `Pôr ${nome} no pote`); caixa.append(b); } else {
      for (const [d, t, r] of [[-1, '−', 'Tirar'], [0, String(q)], [1, '+', 'Mais']]) { const b = el(d ? 'button' : 'output', '', t); if (d) { b.type = 'button'; b.dataset.d = d; b.setAttribute('aria-label', `${r} ${nome}`); } caixa.append(b); }
    }
    if (era !== null && naTela(caixa)) { if (era && q) rolaNumero(caixa.querySelector('output'), q > era); else [...caixa.children].forEach((n) => surge(n)); }
    caixa.classList.toggle('no-pote', q > 0); if (foco) (caixa.querySelector('[data-d="1"]') || caixa.firstChild).focus({ preventScroll: true });
  }
  function etiqueta(c, p) {
    const t = p.tamanhos.find((x) => x.kg === escolhido[p.id]), g = R.numero(e.gramas), dias = g >= 5 ? Math.floor(t.kg * 1000 / g) : 0;
    const nP = $('.preco b', c), vP = R.reais(t.centavos), foto = $('.nicho img', c); if (nP.textContent !== vP) { const sobe = t.centavos > +c.dataset.valor; if (nP.textContent) rolaNumero(nP, sobe); nP.textContent = vP; c.dataset.valor = t.centavos; }
    if (foto) foto.style.scale = (.76 + .24 * Math.sqrt(t.kg / p.tamanhos[p.tamanhos.length - 1].kg)).toFixed(3); $('.preco small', c).textContent = `${R.reais(Math.round(t.centavos / t.kg))} o kg${dias ? `, dura ${dias} dia${dias > 1 ? 's' : ''}` : ''}`;
    $$('.pesos button', c).forEach((b) => b.setAttribute('aria-pressed', +b.value === t.kg)); passos($('.passo', c), p.id, t.kg, `${p.marca} ${p.nome}, ${R.kgTexto(t.kg)}`);
  }
  function paraEle(l) {
    const p = $('[data-para-ele]'), g = R.guia(e), certo = g.pronto && R.faseDoGuia(e) === e.filtro, d = l.filter((x) => x.destaque).length, t = [];
    if (certo && d) t.push(`Para ${g.saco.join(', ').toLowerCase()}: ${d === 1 ? 'a marcada é do porte certo' : `as ${d} marcadas são do porte certo e têm o menor preço por kg`}.`);
    else if (certo) t.push(`Estas são para ${g.saco.join(' ').toLowerCase()}.`);
    if (certo && e.cuidados.includes('Acima do peso')) t.push('Pergunta para a loja pela versão light.');
    if (certo && e.cuidados.some((x) => x !== 'Acima do peso')) t.push('O cuidado que você marcou vai no recado.');
    p.textContent = t.join(' '); p.hidden = !t.length;
  }
  // O saco pousa na madeira quando a prateleira chega na tela.
  const assentar = (c, delay = 0, some = false) => { if (!c.classList.contains('granel')) anima($('.nicho', c).firstElementChild, [{ transform: 'translateY(-20px) rotate(-2.5deg)', opacity: some ? 0 : 1 }, { transform: 'translateY(0) rotate(0) scale(1.03,.97)', opacity: 1, offset: .65 }, { transform: 'none', opacity: 1 }], { duration: 420, delay, fill: 'backwards' }); };
  const chegada = calmo ? null : new IntersectionObserver((v) => v.filter((x) => x.isIntersecting).forEach((x, k) => { chegada.unobserve(x.target); assentar(x.target, k * 45); }), { threshold: .2 });
  function prateleira() {
    const viva = !calmo && !mudo && cP.children.length > 0 && naTela(cP), onde = new Map(viva ? $$('.saco', cP).map((c) => [c.dataset.id, c.getBoundingClientRect()]) : []); if (chegada) chegada.disconnect();
    const l = R.prateleira(C.PRODUTOS, e), guiado = R.faseDoGuia(e) === e.filtro; cP.innerHTML = ''; paraEle(l);
    // "Menor preço por kg" mostra em cada saco o tamanho que rende esse preço, e a etiqueta bate com a ordem.
    if (e.ordem === 'preco') l.forEach((p) => { escolhido[p.id] = p.tamanhos.reduce((a, t) => t.centavos / t.kg < a.centavos / a.kg ? t : a).kg; });
    for (const p of l) {
      const c = el('article', 'saco'), n = el('div', 'nicho'), i = fotos[p.id] || new Image(300, 400), f = el('div', 'etiqueta'), s = el('div', 'pesos'), v = el('p', 'preco');
      c.dataset.id = p.id; i.alt = ''; i.loading = 'lazy'; i.decoding = 'async'; i.draggable = false; i.onerror = () => { delete fotos[p.id]; i.replaceWith(el('b', '', p.marca)); };
      if (p.foto) { if (!fotos[p.id]) { fotos[p.id] = i; i.src = `assets/images/${p.foto}.webp`; } n.append(i); } else n.append(el('b', '', p.marca));
      const h = el('h3', '', p.marca); h.append(el('span', '', ` ${p.nome}`)); s.setAttribute('role', 'group'); s.setAttribute('aria-label', `Tamanho de ${p.marca}`);
      const noPote = e.itens.find((x) => x.id === p.id); if (noPote && !escolhido[p.id]) escolhido[p.id] = noPote.kg;
      if (guiado && p.destaque) n.append(el('span', 'selo', 'Porte certo'));
      if (!escolhido[p.id]) escolhido[p.id] = (p.bicho === 'cao' && p.fase !== 'filhote' ? p.tamanhos.find((t) => t.kg === 15) || p.tamanhos[p.tamanhos.length - 1] : p.tamanhos[0]).kg;
      p.tamanhos.forEach((t) => { const b = el('button', '', R.kgTexto(t.kg)); b.type = 'button'; b.value = t.kg; s.append(b); });
      v.append(el('b'), el('small')); f.append(h, el('p', 'porte', p.outroPorte ? `${p.para}. Confere o porte` : p.para), s, v, el('div', 'passo')); c.append(n, f); cP.append(c); etiqueta(c, p);
    }
    const c = el('article', 'saco granel'), n = el('div', 'nicho'), i = new Image(630, 560), f = el('div', 'etiqueta'), v = el('p', 'preco');
    c.dataset.id = 'granel'; i.alt = ''; i.loading = 'lazy'; i.src = 'assets/images/granel.webp'; n.append(i); v.append(el('b', '', 'Por quilo'), el('small', '', 'a loja passa o preço')); f.append(el('h3', '', 'A granel'), el('p', 'porte', 'Leva só o quanto precisa'), v, el('div', 'passo')); c.append(n, f); cP.append(c);
    passos($('.passo', c), 'granel', 0, 'ração a granel');
    let k = 0;
    if (chegada) $$('.saco', cP).forEach((x) => {
      if (!viva || !naTela(x)) { if (!mudo || !naTela(x)) chegada.observe(x); return; }
      const a = onde.get(x.dataset.id), b = x.getBoundingClientRect();
      if (!a || Math.abs(a.top - b.top) > innerHeight) { assentar(x, k++ * 45, true); return; } if (Math.abs(a.left - b.left) + Math.abs(a.top - b.top) <= 1) return;
      // A madeira fica parada: só o saco troca de lugar, e a etiqueta nova aparece.
      anima($('.nicho', x).firstElementChild, [{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }], { duration: 420, easing: VAI }); anima($('.etiqueta', x), [{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 120, fill: 'backwards' });
    });
    marcar(cL, (b) => b.value === e.filtro); $('[data-ordem]').setAttribute('aria-pressed', e.ordem === 'preco');
    $('[data-contagem]').textContent = `${l.length} rações para ${e.bicho === 'gato' ? 'gatos' : 'cães'} ${R.FASES[e.bicho][e.filtro].toLowerCase()}`;
  }
  function quantidades() { $$('.saco', cP).forEach((c) => { const p = C.PRODUTOS.find((x) => x.id === c.dataset.id); if (p) etiqueta(c, p); else passos($('.passo', c), 'granel', 0, 'ração a granel'); }); }
  function itens(compra) {
    const chave = document.activeElement && document.activeElement.closest('[data-itens] li') ? document.activeElement.closest('li').dataset.k : ''; cI.innerHTML = '';
    for (const l of compra.linhas) {
      const li = el('li'), i = new Image(300, 400), t = el('div'), p = el('div', 'passo'); li.dataset.k = `${l.id}|${l.kg}`; i.alt = ''; i.src = `assets/images/${l.foto || 'granel'}.webp`; i.onerror = () => { i.style.visibility = 'hidden'; };
      t.append(el('strong', '', l.nome), el('span', '', [l.fase, l.kg ? R.kgTexto(l.kg) : 'preço na loja'].filter(Boolean).join(', '))); passos(p, l.id, l.kg, l.nome); const ja = qtd.get(li.dataset.k), nQ = p.querySelector('output'), nS = el('b', '', l.cada ? R.reais(l.soma) : ''); if (ja && ja !== l.q) { rolaNumero(nQ, l.q > ja); rolaNumero(nS, l.q > ja); } li.append(i, t, p, nS); cI.append(li);
      if (chave === li.dataset.k) p.querySelector('[data-d="1"]').focus({ preventScroll: true });
    }
    qtd.clear(); compra.linhas.forEach((l) => qtd.set(`${l.id}|${l.kg}`, l.q));
    $('[data-vazio]').hidden = compra.unidades > 0; const T = $('[data-total]'), nT = el('b', '', R.reais(compra.total)), era = +T.dataset.valor || 0, nota = `${compra.total}|${compra.semPreco}`; if (T.dataset.nota === nota) return;
    T.dataset.nota = nota; T.dataset.valor = compra.total; T.hidden = !compra.total; T.textContent = 'Total da ração '; T.append(nT); if (era && compra.total && era !== compra.total) rolaNumero(nT, compra.total > era);
    if (compra.total) T.append(el('small', '', `${C.EXEMPLO ? 'Preço de exemplo. ' : ''}${compra.semPreco ? 'Sem a granel. ' : ''}Entrega a combinar.`));
  }
  // O saco voa até o pote.
  function voar(c) {
    const i = $('.nicho img', c), alvo = $$('[data-meu]').find((a) => a.getClientRects().length && getComputedStyle(a).visibility !== 'hidden'); if (!alvo) return;
    if (!calmo && i && i.animate) {
      const a = i.getBoundingClientRect(), b = alvo.getBoundingClientRect(), v = i.cloneNode(); v.className = 'voando'; v.style.scale = 'none'; Object.assign(v.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` }); document.body.append(v);
      const x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height / 2 - a.top - a.height / 2;
      v.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${x * .45}px,${Math.min(y * .3, 0) - 60}px) scale(.7) rotate(-8deg)`, opacity: 1, offset: .45 }, { transform: `translate(${x}px,${y}px) scale(.12) rotate(14deg)`, opacity: .6 }], { duration: 560, easing: 'cubic-bezier(.4,0,.5,1)' }).onfinish = () => { v.remove(); pular(alvo); };
      setTimeout(() => v.remove(), 900);
    }
  }
  const pular = (a) => a.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.09)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
  // Tamanho do pacote na conta: o que está no pote ou, para cachorro que não é filhote, 15 kg.
  function sugerir() { if (e.auto) { const i = e.itens.find((x) => x.kg); e.kg = i ? String(i.kg) : e.bicho === 'cao' && e.fase !== 'filhote' ? '15' : ''; campos.kg.value = !e.kg || R.TAMANHOS.includes(R.numero(e.kg)) ? '' : String(e.kg).replace('.', ','); } }
  function vestir() {
    html.dataset.bicho = e.bicho;
    if (e.bicho === 'gato') $$('img[data-src]').forEach((i) => { i.src = i.dataset.src; i.removeAttribute('data-src'); });
    $('meta[name=theme-color]').content = e.bicho === 'gato' ? '#FF8412' : '#5E0F96';
    $$('[data-bicho-botao]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.bichoBotao === e.bicho));
    for (const q of [grande, pequeno]) if (q.p) q.p.vestir(e.bicho, e.bicho === 'gato' ? '6a14a6' : 'ff7a00', e.bicho === 'gato' ? 'ffc629' : 'fff5e6');
    if (!R.FASES[e.bicho][e.filtro]) e.filtro = 'adulto';
    botoes(cL, Object.entries(R.FASES[e.bicho]));
    e.extras = e.extras.filter((x) => R.EXTRAS[e.bicho].includes(x));
    if (!R.GUIA.corpo[e.bicho][e.corpo]) e.corpo = '';
    $('[data-pergunta-corpo]').textContent = e.bicho === 'gato' ? 'É castrado?' : 'Que porte ele tem quando adulto?'; botoes(cC, Object.entries(R.GUIA.corpo[e.bicho]));
    sugerir(); prateleira(); botoes(cE, R.EXTRAS[e.bicho].map((m) => [m, m]));
  }
  const mudou = () => { salvar(); atualizar(); };
  const clique = (caixa, f) => caixa.addEventListener('click', (v) => { const b = v.target.closest('button'); if (b) { f(b); mudou(); } });
  // Trocar de bicho: a cor do outro mundo se espalha a partir do botão tocado. Pelo teclado, troca direto.
  function trocar(novo, v) {
    if (novo === e.bicho) return;
    const faz = () => { mudo = true; try { e.bicho = novo; vestir(); mudou(); rolar(); } finally { mudo = false; } };
    if (calmo || !v.detail || !document.startViewTransition) { faz(); return; }
    const r = v.currentTarget.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, raio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    html.classList.add('trocando'); const t = document.startViewTransition(faz);
    t.ready.then(() => html.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${raio}px at ${x}px ${y}px)`] }, { duration: 520, easing: VAI, pseudoElement: '::view-transition-new(root)' })).catch(() => { /* trocou sem o efeito */ });
    const fim = () => { if (trocar.ultima === t) html.classList.remove('trocando'); }; trocar.ultima = t; t.finished.then(fim, fim);
  }
  $$('[data-bicho-botao]').forEach((b) => b.addEventListener('click', (v) => trocar(b.dataset.bichoBotao, v)));
  const mudaKg = (v) => { e.kg = v; e.auto = false; };
  const filtrar = () => { const f = R.faseDoGuia(e); if (f) e.filtro = f; prateleira(); };
  clique(cT, (b) => { mudaKg(b.value); campos.kg.value = ''; });
  clique(cQ, (b) => { e.aberto = R.somar(hoje(), -b.dataset.atras); campos.aberto.value = e.aberto; });
  clique(cF, (b) => { e.fase = e.fase === b.value ? '' : b.value; sugerir(); filtrar(); }); clique(cO, () => prateleira()); clique(cC, (b) => { e.corpo = e.corpo === b.value ? '' : b.value; filtrar(); });
  clique(cO, (b) => { e.cuidados = e.cuidados.includes(b.value) ? e.cuidados.filter((x) => x !== b.value) : [...e.cuidados, b.value]; });
  clique(cL, (b) => { e.filtro = b.value; prateleira(); });
  $('[data-ordem]').addEventListener('click', () => { e.ordem = e.ordem ? '' : 'preco'; prateleira(); salvar(); });
  cP.addEventListener('click', (v) => {
    const b = v.target.closest('button'), c = v.target.closest('.saco'); if (!b || !c) return;
    const p = C.PRODUTOS.find((x) => x.id === c.dataset.id);
    if (b.closest('.pesos')) { escolhido[p.id] = +b.value; etiqueta(c, p); return; }
    if (+b.dataset.d > 0) voar(c); mexer(c.dataset.id, p ? escolhido[p.id] : 0, +b.dataset.d);
  });
  cI.addEventListener('click', (v) => { const b = v.target.closest('button'), l = v.target.closest('li'); if (b && l) { const [id, kg] = l.dataset.k.split('|'); mexer(id, +kg, +b.dataset.d); } });
  clique(cE, (b) => { e.extras = e.extras.includes(b.value) ? e.extras.filter((x) => x !== b.value) : [...e.extras, b.value]; });
  ficha.addEventListener('submit', (v) => v.preventDefault());
  ficha.elements.nome.addEventListener('input', (v) => { e.nome = v.target.value; mudou(); });
  campos.kg.addEventListener('input', (v) => { mudaKg(v.target.value); mudou(); });
  campos.gramas.addEventListener('input', (v) => { e.gramas = v.target.value; mudou(); });
  campos.aberto.addEventListener('change', (v) => { e.aberto = v.target.value; mudou(); });
  $$('[data-passo]').forEach((b) => b.addEventListener('click', () => { const n = R.numero(e.gramas); e.gramas = String(n ? Math.min(5000, Math.max(10, Math.round(n + +b.dataset.passo))) : e.bicho === 'gato' ? 50 : 200); campos.gramas.value = e.gramas; mudou(); }));
  $('[data-pedido]').addEventListener('change', (v) => { if (v.target.name === 'entrega') { e.entrega = v.target.value; mudou(); } });
  $('[data-pedido]').addEventListener('submit', (v) => v.preventDefault());
  $('[data-lembrar]').addEventListener('click', () => {
    if (!conta) return;
    const a = document.createElement('a'), u = URL.createObjectURL(new Blob([R.lembrete({ nome: e.nome, ...conta }, location.protocol === 'https:' ? `${location.origin}${location.pathname}#pedido` : '')], { type: 'text/calendar' }));
    a.href = u; a.download = 'pedir-racao.ics'; a.click();
    const b = $('[data-lembrar]'); b.textContent = 'Abre o arquivo para salvar'; setTimeout(() => { b.textContent = 'Me lembrar no dia'; }, 6000); setTimeout(() => URL.revokeObjectURL(u), 4000);
  });
  function preencher() { ficha.elements.nome.value = e.nome; campos.gramas.value = e.gramas; campos.aberto.max = hoje(); campos.aberto.value = e.aberto; campos.kg.value = R.TAMANHOS.includes(R.numero(e.kg)) ? '' : e.kg; }
  $('[data-zap]').addEventListener('click', () => { if (e.itens.length) { e.ultimo = { itens: e.itens.map((x) => ({ ...x })), bicho: e.bicho, extras: [...e.extras], entrega: e.entrega }; mudou(); } });
  $('[data-pedir-ja]').addEventListener('click', (v) => { if (v.currentTarget.dataset.modo !== 'repetir') return; v.preventDefault(); const u = e.ultimo; Object.assign(e, { itens: u.itens.map((x) => ({ ...x })), extras: [...u.extras], entrega: u.entrega }); if (e.bicho !== u.bicho) { e.bicho = u.bicho; vestir(); } entrega(); sugerir(); mudou(); const z = $('[data-zap]'), r = $('#recado'); if (z.getBoundingClientRect().bottom - r.getBoundingClientRect().top > innerHeight - 160) z.scrollIntoView({ block: 'end' }); else r.scrollIntoView(); });
  $('[data-perguntar]').addEventListener('click', () => { e.pergunta = true; atualizar(); });
  $('[data-urgente]').addEventListener('click', () => { e.urgente = !e.urgente; atualizar(); });
  const cB = $('[name=bairro]'); cB.addEventListener('input', () => { e.bairro = cB.value; mudou(); });
  const entrega = () => { $$('[name=entrega]').forEach((x) => { x.checked = x.value === e.entrega; }); cB.value = e.bairro; };
  $('[data-limpar=conta]').addEventListener('click', () => { Object.assign(e, { nome: '', gramas: '', aberto: hoje(), auto: true }); sugerir(); preencher(); mudou(); campos.gramas.focus(); });
  $('[data-limpar=tudo]').addEventListener('click', () => { Object.assign(e, zero()); vestir(); preencher(); entrega(); try { localStorage.removeItem(CHAVE); } catch { /* idem */ } atualizar(); $('[data-zap]').focus({ preventScroll: true }); });

  function relogio() { const s = R.situacaoLoja().texto, f = R.feriado(hoje()), d = f ? -1 : R.diaSemana(hoje()); const m = s.charAt(0).toLowerCase() + s.slice(1), a = R.situacaoLoja().aberta; $$('[data-agora]').forEach((x) => { x.textContent = x.dataset.agora ? (a ? s : `Fechada agora, ${m}`) : a ? s.replace('Aberta ', 'Aberta\n') : `Fechada\n${m}`; }); $$('[data-dia]').forEach((x) => x.classList.toggle('hoje', x.dataset.dia === 'feriado' ? f : x.dataset.dia === 'util' ? d > 0 && d < 6 : +x.dataset.dia === d)); }
  relogio(); setInterval(relogio, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { relogio(); atualizar(); } });
  $('[data-aviso]').hidden = !C.EXEMPLO;
  vestir(); preencher(); entrega(); atualizar(); rolar(); grande.medir(); pequeno.medir();
  // Títulos e fotos da loja entram uma vez, quando chegam na tela.
  if (!calmo) {
    chegando = $$('main h2, .loja picture, blockquote p').filter((n) => n.getBoundingClientRect().top > innerHeight); chegando.forEach((n) => n.classList.add('chega'));
  }
  document.fonts.ready.then(() => html.classList.add('pronto'));
  window.__potes = { grande: grande.p, pequeno: pequeno.p };
})();
