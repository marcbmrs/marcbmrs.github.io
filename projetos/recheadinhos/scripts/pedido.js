/* Pedido pelo WhatsApp: sacola → entrega ou retirada → pagamento → mensagem pronta.
   A mensagem segue o formato que a IA da Brendi já leu certo no Astro Burger (uma informação por linha).
   Nada é guardado: endereço e nome ficam só na tela e na mensagem. */
(function () {
  'use strict';
  const { CASA, XIS, BEBIDAS, PAGAMENTOS, WHATSAPP } = window.DADOS;
  const L = window.Logica;
  const $ = (s, r = document) => r.querySelector(s);
  const img = (pasta, id, w) => `assets/images/${pasta}/${id}-${w}w`;
  const dlg = $('#pedido');
  const ETAPAS = ['p-sacola', 'p-receber', 'p-pagar', 'p-enviar'];

  let itens = []; let etapa = 0;
  const e = { modo: null, nome: '', pagamento: null, endereco: { cep: '', rua: '', numero: '', complemento: '', bairro: '', referencia: '', cidade: CASA.cidade } };

  const xisPorId = Object.fromEntries(XIS.map((x) => [x.id, x]));
  const bebidaPorId = Object.fromEntries(BEBIDAS.map((b) => [b.id, b]));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function adicionar(id, tipo = 'xis') {
    const ja = itens.find((i) => i.id === id);
    if (ja) ja.qtd++;
    else if (tipo === 'xis') { const x = xisPorId[id]; itens.push({ tipo, id, nome: `Xis ${x.nome}`, preco: x.preco, qtd: 1, obs: '' }); }
    else { const b = bebidaPorId[id]; itens.push({ tipo, id, nome: b.nome, preco: b.preco, qtd: 1 }); }
    atualiza();
  }
  function muda(id, d) {
    const i = itens.find((x) => x.id === id); if (!i) return;
    i.qtd += d; if (i.qtd <= 0) itens = itens.filter((x) => x !== i);
    atualiza();
  }

  /* ---------- Sacola ---------- */
  function desenhaItens() {
    $('#p-vazio').hidden = itens.length > 0;
    $('#p-itens').innerHTML = itens.map((i) => {
      const foto = i.tipo === 'xis'
        ? `<img src="${img('mini', i.id, 240)}.webp" width="240" height="240" alt="">`
        : `<span class="p-lata" aria-hidden="true">${/2L/i.test(i.nome) ? '2L' : /600/.test(i.nome) ? '600' : 'lata'}</span>`;
      return `<li class="p-item" data-id="${i.id}">
        ${foto}
        <div class="p-item-info"><strong>${esc(i.nome)}</strong><span>${L.preco(i.preco * i.qtd)}</span>
          ${i.tipo === 'xis' ? `<label class="p-obs"><span class="sr">Observação do ${esc(i.nome)}</span><input data-obs="${i.id}" value="${esc(i.obs)}" placeholder="Observação (ex.: sem tomate)" maxlength="80"></label>` : ''}
        </div>
        <div class="p-qtd" role="group" aria-label="Quantidade de ${esc(i.nome)}">
          <button type="button" data-menos="${i.id}" aria-label="${i.qtd === 1 ? 'Tirar' : 'Menos um'} ${esc(i.nome)}">${i.qtd === 1 ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/></svg>' : '−'}</button>
          <output>${i.qtd}</output>
          <button type="button" data-mais="${i.id}" aria-label="Mais um ${esc(i.nome)}">+</button>
        </div>
      </li>`;
    }).join('');
  }
  $('#p-mais').innerHTML = XIS.map((x) => `<li><button type="button" data-add-xis="${x.id}"><img src="${img('mini', x.id, 240)}.webp" width="240" height="240" alt="" loading="lazy"><span>${x.nome}</span><small>${L.preco(x.preco)}</small><b aria-hidden="true">+</b></button></li>`).join('');
  $('#p-bebidas').innerHTML = BEBIDAS.map((b) => `<li><button type="button" data-add-bebida="${b.id}" aria-label="Adicionar ${b.nome}">${b.curto}<small>${L.preco(b.preco)}</small></button></li>`).join('');

  dlg.addEventListener('click', (ev) => {
    const t = ev.target.closest('button'); if (!t) { if (ev.target === dlg && innerWidth >= 960) fechar(); return; }
    if (t.dataset.menos) muda(t.dataset.menos, -1);
    else if (t.dataset.mais) muda(t.dataset.mais, 1);
    else if (t.dataset.addXis) { adicionar(t.dataset.addXis); avisa(`Xis ${xisPorId[t.dataset.addXis].nome} na sacola`); }
    else if (t.dataset.addBebida) { adicionar(t.dataset.addBebida, 'bebida'); avisa(`${bebidaPorId[t.dataset.addBebida].curto} na sacola`); }
    else if (t.dataset.modo) { e.modo = t.dataset.modo; desenhaReceber(); erro(''); }
    else if (t.dataset.pagamento) { e.pagamento = t.dataset.pagamento; desenhaPagar(); erro(''); }
  });
  dlg.addEventListener('input', (ev) => {
    const t = ev.target;
    if (t.dataset.obs) { const i = itens.find((x) => x.id === t.dataset.obs); if (i) i.obs = t.value; return; }
    const campo = t.id && t.id.startsWith('f-') ? t.id.slice(2) : null; if (!campo) return;
    if (campo === 'nome') e.nome = t.value; else e.endereco[campo] = t.value;
    if (campo === 'cep') buscaCep(t);
    erro('');
  });

  /* ---------- Entrega ou retirada ---------- */
  function desenhaReceber() {
    dlg.querySelectorAll('[data-modo]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.modo === e.modo)));
    $('#p-endereco').hidden = e.modo !== 'entrega';
    $('#p-nome').hidden = !e.modo;
  }
  let pare = null;
  async function buscaCep(input) {
    const v = input.value.replace(/\D/g, '').slice(0, 8);
    input.value = v.length > 5 ? `${v.slice(0, 5)}-${v.slice(5)}` : v; e.endereco.cep = input.value;
    const st = $('#p-cep-status'); const cep = L.lerCep(v);
    if (!cep) { st.textContent = ''; return; }
    if (pare) pare.abort(); pare = new AbortController();
    st.textContent = 'Buscando o endereço...';
    let r = null;
    try { r = await (await fetch(`https://viacep.com.br/ws/${cep}/json/`, { signal: pare.signal })).json(); } catch (err) { if (err.name === 'AbortError') return; }
    if (!r || r.erro) { st.textContent = 'Não achei esse CEP. Pode escrever o endereço à mão.'; return; }
    const poe = (id, val) => { if (val) { $(`#f-${id}`).value = val; e.endereco[id] = val; } };
    poe('rua', r.logradouro); poe('bairro', r.bairro); e.endereco.cidade = r.localidade || CASA.cidade;
    st.textContent = `${r.localidade}/${r.uf}. Agora o número.`;
    if (r.localidade && r.localidade !== CASA.cidade) st.textContent += ' A casa entrega em Porto Alegre; confirma na conversa.';
    $('#f-numero').focus();
  }

  /* ---------- Pagamento ---------- */
  $('#p-pagamentos').innerHTML = PAGAMENTOS.map((f) => `<button class="p-opcao" type="button" role="radio" aria-checked="false" data-pagamento="${f.id}"><strong>${f.nome}</strong><small>${f.det}</small></button>`).join('');
  function desenhaPagar() { dlg.querySelectorAll('[data-pagamento]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.pagamento === e.pagamento))); }

  /* ---------- Etapas ---------- */
  function erro(t) { $('#p-erro').textContent = t; }
  function vai(n) {
    etapa = n;
    ETAPAS.forEach((id, k) => { $(`#${id}`).hidden = k !== n; });
    $('#passos').querySelectorAll('li').forEach((li, k) => { li.classList.toggle('feito', k < n); li.classList.toggle('agora', k === n); if (k === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
    $('#pedido-voltar').style.visibility = n ? 'visible' : 'hidden';
    $('#pedido-titulo').textContent = ['Teu pedido', 'Como tu quer receber?', 'Como vai pagar?', 'Tudo certo?'][n];
    const ultimo = n === 3;
    $('#p-seguir').hidden = ultimo; $('#p-whats').hidden = !ultimo;
    if (ultimo) {
      const texto = L.textoPedido(itens, e, PAGAMENTOS);
      $('#p-mensagem').textContent = texto;
      const w = $('#p-whats');
      if (WHATSAPP) { w.href = L.linkWhatsapp(WHATSAPP, texto); w.removeAttribute('aria-disabled'); w.textContent = 'Enviar no WhatsApp'; }
      else { w.removeAttribute('href'); w.setAttribute('aria-disabled', 'true'); w.textContent = 'WhatsApp da casa a confirmar'; }
    }
    erro('');
    $('.pedido-corpo').scrollTop = 0;
  }
  $('#p-seguir').addEventListener('click', () => {
    if (etapa === 0 && !itens.length) return erro('Coloca pelo menos um xis na sacola.');
    if (etapa === 1) { const f = L.faltaEntrega(e); if (f) { erro(f.texto); const el = $(`#f-${f.campo}`); if (el) el.focus(); return; } }
    if (etapa === 2) { const f = L.faltaPagamento(e, PAGAMENTOS); if (f) return erro(f.texto); }
    vai(etapa + 1);
  });
  $('#pedido-voltar').addEventListener('click', () => { if (etapa) vai(etapa - 1); });
  $('#pedido-fechar').addEventListener('click', fechar);
  dlg.addEventListener('close', () => { if (location.hash === '#pedido') history.replaceState(null, '', location.pathname + location.search); });

  function atualiza() {
    if (dlg.open) desenhaItens();
    const n = L.contar(itens);
    $('#p-qtd').textContent = `${n} ${n === 1 ? 'item' : 'itens'}`;
    $('#p-total').textContent = L.preco(L.total(itens));
    document.querySelectorAll('[data-contador]').forEach((c) => { c.hidden = !n; c.textContent = n; });
    if (!itens.length && etapa) vai(0);
  }
  function aviso() {
    const s = L.situacao(CASA, new Date()); const a = $('#p-aviso');
    a.hidden = s.aberto; a.textContent = s.aberto ? '' : `${s.texto}. Tu pode montar o pedido agora e mandar quando a casa abrir.`;
  }
  function abrir() {
    desenhaItens(); aviso(); vai(0);
    if (!dlg.open) dlg.showModal();
  }
  function fechar() { dlg.close(); }

  let tAvisinho = 0;
  function avisa(t) { const a = $('#avisinho'); a.textContent = t; a.classList.add('mostra'); clearTimeout(tAvisinho); tAvisinho = setTimeout(() => a.classList.remove('mostra'), 1800); }

  document.querySelectorAll('[data-abre-pedido]').forEach((b) => b.addEventListener('click', abrir));
  atualiza();

  window.Pedido = { adicionar: (id) => { adicionar(id); abrir(); }, abrir };
})();
