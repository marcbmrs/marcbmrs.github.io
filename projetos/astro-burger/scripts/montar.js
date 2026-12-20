// Tela "Monta o teu lanche": carne, ponto, extras por elemento, troca de queijo e porção.
// Cada extra escolhido entra em órbita em volta do lanche.
const Montar = (() => {
  const $ = (s) => document.querySelector(s);
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tela = $('#montar'); const corpo = $('#montar-corpo'); const cena = $('#montar-cena'); const M = MONTAGEM;
  const extra = (id) => `assets/images/extras/${id}.webp`;
  const porcao = (id) => `assets/images/acompanhamentos/${id}.webp`;
  const valor = (v) => (v ? `+ ${Logica.preco(v)}` : 'Sem custo');
  const sinal = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  let signo = null; let op = null; let responder = null; let editando = false; let grupo = 'fogo';

  /* ---------- opções ---------- */
  // o ponto aparece como um corte da carne: quanto mais rosado, mais mal passado
  const miolo = { mal: [10.5, '#e0485c'], ao: [7, '#d4606a'], bem: [0, '#000'] };
  const corte = (id) => `<svg class="corte" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#7b4326"/><circle cx="16" cy="16" r="14" fill="none" stroke="#3c1c10" stroke-width="2.500"/><circle cx="16" cy="16" r="${miolo[id][0]}" fill="${miolo[id][1]}"/></svg>`;
  const opcao = (nome, id, marcado, miolo_) => `<label><input type="radio" name="${nome}" value="${id}"${marcado ? ' checked' : ''}><span>${miolo_}</span></label>`;

  function desenhar() {
    const queijo = M.queijoDe[signo.id] || 'cheddar';
    $('#montar-titulo').textContent = `Monta o teu ${signo.burger}`;
    corpo.innerHTML = `
      <fieldset class="escolhas tres"><legend>Qual carne?</legend>${M.carnes.map((c) => opcao('carne', c.id, op.carne === c.id, `<img src="${extra(c.id)}" alt="" width="72" height="40">${c.nome}${c.preco ? `<small>${valor(c.preco)}</small>` : ''}`)).join('')}</fieldset>
      <fieldset class="escolhas tres" id="montar-ponto"><legend>Qual o ponto da carne?</legend>${M.pontos.map((p) => opcao('ponto', p.id, op.ponto === p.id, `${corte(p.id)}${p.nome}`)).join('')}</fieldset>
      <section class="turbina" aria-labelledby="turbina-t"><h3 id="turbina-t">Quer algo a mais?</h3><p>Até ${M.maxExtras} extras. Cada um entra na órbita do teu lanche.</p>
        <div class="casas">${M.extras.map((g) => `<button type="button" class="${g.grupo}" data-grupo="${g.grupo}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ELEMENTOS.find((e) => e.id === g.grupo).traco}"/></svg>${g.nome}<b></b></button>`).join('')}</div>
        ${M.extras.map((g) => `<ul class="extras" data-lista="${g.grupo}">${g.itens.map((x) => `<li data-extra="${x.id}"><img src="${extra(x.id)}" alt="" width="64" height="44"><p>${x.nome}<small>+ ${Logica.preco(x.preco)}</small></p><div class="passos"><button type="button" data-tira aria-label="Tirar ${x.nome}">${sinal('M5 12h14')}</button><span></span><button type="button" data-poe aria-label="Colocar ${x.nome}">${sinal('M5 12h14M12 5v14')}</button></div></li>`).join('')}</ul>`).join('')}</section>
      <fieldset class="escolhas tres"><legend>Trocar o ${queijo}?</legend>${opcao('queijo', '', !op.queijo, 'Não trocar')}${M.trocas[queijo].map((t) => opcao('queijo', t.id, op.queijo === t.id, `${t.nome}<small>${valor(t.preco)}</small>`)).join('')}</fieldset>
      <fieldset class="escolhas tres"><legend>Vai uma porção junto?</legend>${M.porcoes.map((p) => opcao('porcao', p.id, op.porcao === p.id, `<img src="${porcao(p.id)}" alt="" width="72" height="72">${p.nome}<small>${valor(p.preco)}</small>`)).join('')}<div class="sem">${opcao('porcao', '', !op.porcao, 'Não quero porção')}</div></fieldset>`;
    $('#montar-lanche').src = CAMADAS[signo.id].foto;
    atualizar();
  }
  const soma = () => Object.values(op.extras).reduce((s, n) => s + n, 0);
  function atualizar() {
    const cheio = soma() >= M.maxExtras;
    $('#montar-ponto').hidden = op.carne !== 'costela'; // frango e vegetariano vão sempre bem passados
    corpo.querySelectorAll('[data-extra]').forEach((li) => {
      const n = op.extras[li.dataset.extra] || 0; li.classList.toggle('tem', n > 0);
      li.querySelector('.passos span').textContent = n || ''; li.querySelector('[data-tira]').hidden = !n; li.querySelector('[data-poe]').disabled = cheio;
    });
    corpo.querySelectorAll('[data-grupo]').forEach((b) => {
      const n = M.extras.find((g) => g.grupo === b.dataset.grupo).itens.reduce((s, x) => s + (op.extras[x.id] || 0), 0);
      b.setAttribute('aria-pressed', b.dataset.grupo === grupo); b.querySelector('b').textContent = n || '';
    });
    corpo.querySelectorAll('[data-lista]').forEach((u) => { u.hidden = u.dataset.lista !== grupo; });
    const total = Logica.unitario(signo, op, M);
    $('#montar-pronto').textContent = editando ? `Salvar por ${Logica.preco(total)}` : `Pôr na sacola por ${Logica.preco(total)}`;
    orbitar();
  }

  /* ---------- órbita ---------- */
  let luas = []; let vivo = false; let giro = 0; let antes = 0;
  function orbitar() {
    const quer = Object.entries(op.extras).flatMap(([id, n]) => Array.from({ length: n }, (_, i) => [`${id}-${i}`, extra(id), 58]));
    if (op.porcao) quer.push([`porcao-${op.porcao}`, porcao(op.porcao), 74]);
    luas = luas.filter((l) => { const fica = quer.some(([k]) => k === l.k); if (!fica) l.el.remove(); return fica; });
    quer.forEach(([k, src, larg]) => {
      if (luas.some((l) => l.k === k)) return;
      const el = new Image(); el.src = src; el.alt = ''; el.style.width = `${larg}px`; cena.append(el); luas.push({ k, el, a: null, nasce: performance.now() });
      if (!calmo && tela.open) $('#montar-lanche').animate([{ transform: 'none' }, { transform: 'scale(1.07,.93)' }, { transform: 'scale(.97,1.04)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
    });
    if (calmo) { luas.forEach((l) => { l.a = null; }); colocar(0); } else if (!vivo && tela.open) { vivo = true; antes = performance.now(); requestAnimationFrame(quadro); }
  }
  function colocar(dt, t = 0) {
    const rx = Math.min(cena.clientWidth / 2 - 42, 168); const ry = 44;
    luas.forEach((l, i) => {
      const alvo = (i / luas.length) * 6.283;
      l.a = l.a === null ? alvo : l.a + (alvo - l.a) * Math.min(dt / 300, 1); // as luas se afastam para caber mais uma
      const g = l.a + giro + 0.6; const fundo = Math.sin(g); const x = Math.cos(g) * rx; const y = fundo * ry;
      const k = t ? Math.min((t - l.nasce) / 520, 1) : 1; const salto = 1 + 1.3 * (1 - k) ** 3;
      l.el.style.transform = `translate(-50%,-50%) translate(${x}px,${y - x * 0.14}px) scale(${(0.82 + fundo * 0.18) * salto})`;
      l.el.style.zIndex = fundo > 0 ? 3 : 1; l.el.style.opacity = k;
    });
  }
  function quadro(t) {
    if (!tela.open || !luas.length) { vivo = false; return; }
    const dt = Math.min(t - antes, 50); antes = t; giro += dt * 0.00042; colocar(dt, t); requestAnimationFrame(quadro);
  }

  /* ---------- interação ---------- */
  corpo.addEventListener('change', (e) => { const { name, value } = e.target; op[name] = value; $('#montar-falta').textContent = ''; atualizar(); });
  corpo.addEventListener('click', (e) => {
    const g = e.target.closest('[data-grupo]'); if (g) { grupo = g.dataset.grupo; atualizar(); return; }
    const b = e.target.closest('[data-poe],[data-tira]'); if (!b) return;
    const { extra: id } = b.closest('li').dataset; const n = (op.extras[id] || 0) + ('poe' in b.dataset ? 1 : -1);
    if (n > 0) op.extras[id] = n; else delete op.extras[id];
    atualizar(); if (b.hidden || b.disabled) b.closest('li').querySelector('button:not([hidden]):not(:disabled)')?.focus();
  });
  $('#montar-pronto').addEventListener('click', () => {
    if (op.carne === 'costela' && !op.ponto) {
      $('#montar-falta').textContent = 'Escolhe o ponto da carne.';
      $('#montar-ponto').scrollIntoView({ block: 'center', behavior: calmo ? 'auto' : 'smooth' }); $('#montar-ponto input').focus({ preventScroll: true }); return;
    }
    const pronto = { ...op, ponto: op.carne === 'costela' ? op.ponto : 'bem' }; const r = responder; responder = null; tela.close(); r(pronto);
  });
  tela.addEventListener('click', (e) => { if (e.target === tela || e.target.closest('.x')) tela.close(); });
  tela.addEventListener('close', () => { if (responder) { responder(null); responder = null; } });

  // abre a tela e devolve as escolhas, ou null se a pessoa desistir
  function abrir(id, atual) {
    signo = SIGNOS.find((s) => s.id === id); editando = !!atual; grupo = 'fogo';
    op = atual ? { ...atual, extras: { ...atual.extras } } : { carne: 'costela', ponto: '', queijo: '', porcao: '', extras: {} };
    luas.forEach((l) => l.el.remove()); luas = []; $('#montar-falta').textContent = '';
    tela.showModal(); desenhar(); $('#montar-rola').scrollTop = 0;
    return new Promise((r) => { responder = r; });
  }
  return { abrir };
})();
