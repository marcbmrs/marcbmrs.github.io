// Interações da prévia ATOMTECH. Um único estado (logica.js) atualiza cena, lista, contador e resumo.
// Nada é gravado no aparelho nem enviado: as escolhas vivem só na memória desta aba.
(function () {
  'use strict';
  const L = window.AtomLogica, Cenas = window.AtomCenas;
  if (!L || !Cenas) return;

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const SVGNS = 'http://www.w3.org/2000/svg';
  const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const IDS = Object.keys(L.SERVICOS);
  const ROTAS = { '#servicos': { id: 'folha-servicos' }, '#solar': { id: 'folha-solar' }, '#pedido': { id: 'folha-pedido', passo: 1 }, '#whatsapp': { id: 'folha-pedido', passo: 3 } };
  const PASSOS = ['Conferir', 'Contexto', 'Revisar e copiar'];
  const LUGAR = { casa: 'na casa', comercio: 'no comércio', industria: 'na indústria' };

  let estado = L.estadoInicial();
  const ui = { antes: false, foco: false, passo: 1, nova: null, vista: null };
  const cenas = {};
  let toastTimer = 0;

  function icone(nome, classe) {
    const s = document.createElementNS(SVGNS, 'svg');
    s.setAttribute('class', 'ic' + (classe ? ' ' + classe : ''));
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('focusable', 'false');
    const u = document.createElementNS(SVGNS, 'use');
    u.setAttribute('href', '#i-' + nome);
    s.appendChild(u);
    return s;
  }

  function el(tag, attrs, filhos) {
    const e = document.createElement(tag);
    Object.keys(attrs || {}).forEach((k) => {
      if (k === 'class') e.className = attrs[k];
      else if (k === 'text') e.textContent = attrs[k];
      else e.setAttribute(k, attrs[k]);
    });
    (filhos || []).forEach((f) => e.append(f));
    return e;
  }

  // Refaz um trecho da tela sem perder o foco de quem navega por teclado.
  function comFoco(fn) {
    const ativo = document.activeElement;
    const chave = ativo && ativo.dataset ? ativo.dataset.foco : null;
    fn();
    if (!chave) return;
    const novo = document.querySelector('[data-foco="' + chave + '"]');
    if (novo && novo !== document.activeElement) novo.focus({ preventScroll: true });
  }

  const flexao = (nome) => (/^Máquinas/.test(nome) ? 'as' : /^(Grupo|Projeto|Outro)/.test(nome) ? 'o' : 'a');
  const vibrar = () => { if (navigator.vibrate && !reduzido.matches && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) { try { navigator.vibrate(12); } catch (e) { /* sem vibração */ } } };
  const ir = (hash) => { if (location.hash === hash) rota(); else location.hash = hash; };

  // ------------------------------------------------------------ cena e pontos
  function montarCena(amb) {
    if (cenas[amb]) return cenas[amb];
    const dados = Cenas.render(amb, { prefixo: 'p' });
    const quadro = el('div', { class: 'cena-quadro', 'data-ambiente': amb });
    quadro.innerHTML = dados.svg; // SVG gerado pelo próprio projeto, sem texto do visitante
    $('#cenas').append(quadro);
    const grupo = el('div', { class: 'pontos-grupo', 'data-ambiente': amb });
    L.PONTOS[amb].forEach((p) => {
      const b = el('button', { type: 'button', class: 'ponto', 'aria-pressed': 'false', 'aria-label': p.nome, 'data-id': p.id, 'data-foco': 'ponto-' + amb + '-' + p.id });
      b.style.left = dados.pontos[p.id][0] + '%';
      b.style.top = dados.pontos[p.id][1] + '%';
      b.append(
        el('span', { class: 'ponto-icone' }, [icone(L.SERVICOS[p.id].icone), el('span', { class: 'ponto-marca' }, [icone('check')])]),
        el('span', { class: 'ponto-rotulo', text: p.rotulo })
      );
      b.addEventListener('click', () => alternarItem(amb, p.id));
      grupo.append(b);
    });
    $('#pontos').append(grupo);
    cenas[amb] = { quadro, svg: quadro.firstElementChild, grupo, dados };
    return cenas[amb];
  }

  function classesCena(amb) {
    const c = ['cena', 'cena-' + amb];
    if (ui.antes) return c.join(' ');
    IDS.forEach((id) => { if (L.tem(estado, amb, id)) c.push('on-' + id); });
    if (L.tem(estado, amb, 'solar') || ui.foco) c.push('dia');
    if (ui.foco) c.push('foco-telhado');
    return c.join(' ');
  }

  function desenharTrilhas() {
    const amb = estado.ambiente;
    const alvos = cenas[amb].dados.alvos;
    let h = '';
    estado.selecoes[amb].filter((id) => alvos[id]).forEach((id, i) => {
      const r = L.rotaTrilha(alvos[id], { faixa: i, folga: 0 });
      const fim = r.pontos[r.pontos.length - 1];
      h += '<path class="trilha' + (ui.nova === amb + ':' + id ? ' nova' : '') + '" pathLength="1" d="' + L.caminhoTrilha(r.pontos) + '"/>'
        + '<circle class="trilha-no" cx="' + fim[0] + '" cy="' + fim[1] + '" r="4"/>';
    });
    h += '<g class="trilha-origem"><circle cx="34" cy="34" r="20"/><use href="#i-marca" x="17" y="16" width="34" height="34"/></g>';
    $('#trilhas').innerHTML = h;
  }

  // ------------------------------------------------------------ listas
  function botaoItem(amb, id, prefixo, generico) {
    const s = L.SERVICOS[id];
    const p = L.ponto(amb, id);
    const b = el('button', { type: 'button', class: 'item-ponto', 'aria-pressed': String(L.tem(estado, amb, id)), 'data-foco': prefixo + amb + '-' + id });
    b.append(
      el('span', { class: 'item-ic' }, [icone(s.icone)]),
      el('span', {}, [el('strong', { text: generico ? s.nome : L.nomeItem(amb, id) }), el('small', { text: generico || !p ? s.explica : p.explica })]),
      el('span', { class: 'item-estado' }, [icone('mais', 'ic-mais'), icone('check', 'ic-check')])
    );
    b.addEventListener('click', () => alternarItem(amb, id));
    return el('li', {}, [b]);
  }

  function renderLista() {
    const amb = estado.ambiente;
    const lista = $('#lista-pontos');
    lista.textContent = '';
    const dosPontos = L.PONTOS[amb].map((p) => p.id);
    dosPontos.concat(estado.selecoes[amb].filter((id) => !dosPontos.includes(id))).forEach((id) => lista.append(botaoItem(amb, id, 'lista-', false)));
    $('#lista-titulo').textContent = 'O que mudar ' + LUGAR[amb];
    const n = L.contarAmbiente(estado, amb);
    $('#lista-conta').textContent = n === 0 ? 'Nada escolhido ainda' : n === 1 ? '1 item escolhido' : n + ' itens escolhidos';
  }

  function renderResumo() {
    const caixa = $('#resumo'), grupos = $('#resumo-grupos');
    grupos.textContent = '';
    caixa.hidden = L.vazio(estado);
    L.ORDEM.forEach((amb) => {
      const nomes = L.itens(estado).filter((i) => i.ambiente === amb).map((i) => i.nome);
      if (nomes.length) grupos.append(el('div', { class: 'resumo-grupo' }, [el('dt', { text: L.AMBIENTES[amb].nome }), el('dd', { text: nomes.join(' · ') })]));
    });
    if (estado.outro.ativo) grupos.append(el('div', { class: 'resumo-grupo' }, [el('dt', { text: 'Outro' }), el('dd', { text: estado.outro.texto || 'Pedido para explicar na conversa' })]));
  }

  // ------------------------------------------------------------ chips (rádios)
  function chips(container, nome, opcoes, aoMudar, permiteVazio) {
    container.textContent = '';
    opcoes.forEach((o) => {
      const input = el('input', { type: 'radio', name: nome, value: o.id, 'data-foco': nome + '-' + o.id });
      input.addEventListener('change', () => aoMudar(o.id));
      if (permiteVazio) input.addEventListener('click', () => { if (input.dataset.marcado === '1') { input.checked = false; aoMudar(''); } });
      container.append(el('label', { class: 'chip' }, [input, el('span', { text: o.rotulo })]));
    });
  }
  function marcarChips(container, valor) {
    $$('input', container).forEach((i) => { i.checked = i.value === valor; i.dataset.marcado = i.checked ? '1' : '0'; });
  }
  const definirSeLivre = (campo, valor) => { if (document.activeElement !== campo && campo.value !== valor) campo.value = valor; };

  // ------------------------------------------------------------ manutenção e emergência
  function alertaEmergencia() {
    const caixa = el('div', {});
    const titulo = el('strong', {}, [icone('alerta')]);
    titulo.append('Isso é emergência, não orçamento.');
    const sair = el('button', { type: 'button', class: 'link-botao', text: 'Já estou em segurança, continuar o pedido', 'data-foco': 'emergencia-sair' });
    sair.addEventListener('click', () => { estado = L.definirRisco(estado, false); atualizar(); });
    caixa.append(
      titulo,
      el('p', { text: 'Afaste-se do local e não toque em nada da instalação. Ligue agora para os Bombeiros no 193. Não espere resposta por mensagem.' }),
      el('a', { class: 'botao', href: 'tel:193', text: 'Ligar 193' }),
      sair
    );
    return Array.from(caixa.childNodes);
  }

  function blocoManutencao(amb, prefixo) {
    const d = estado.detalhes[amb].manutencao || { observou: '' };
    const id = prefixo + '-observou-' + amb;
    const area = el('textarea', { id, rows: '2', maxlength: String(L.LIMITES.observou), placeholder: 'Ex.: o disjuntor desarma quando ligo o chuveiro', 'data-foco': id });
    area.value = d.observou;
    area.addEventListener('input', () => { estado = L.definirDetalhe(estado, amb, 'manutencao', 'observou', area.value); });
    const caixa = el('input', { type: 'checkbox', 'data-foco': prefixo + '-risco-' + amb });
    caixa.checked = estado.risco;
    caixa.addEventListener('change', () => { estado = L.definirRisco(estado, caixa.checked); atualizar(); });
    const bloco = el('div', { class: 'campo' }, [
      el('label', { for: id }, ['O que você observou? ', el('span', { class: 'opcional', text: 'opcional' })]),
      area,
      el('p', { class: 'nota', text: 'Conte só o que você viu ou percebeu. Não abra o quadro nem mexa na instalação.' }),
      el('label', { class: 'checagem' }, [caixa, el('span', { text: 'Está acontecendo agora: cheiro de queimado, fumaça, faísca, choque ou fio exposto' })]),
    ]);
    if (estado.risco && prefixo === 'srv') bloco.append(el('div', { class: 'emergencia', role: 'alert' }, alertaEmergencia()));
    return bloco;
  }

  // ------------------------------------------------------------ folha Serviços
  function renderServicos() {
    const amb = estado.ambiente;
    marcarChips($('#servicos-ambiente'), amb);
    const lista = $('#servicos-lista');
    lista.textContent = '';
    L.ORDEM_SERVICOS.forEach((id) => lista.append(botaoItem(amb, id, 'srv-', true)));
    const outro = el('button', { type: 'button', class: 'item-ponto', 'aria-pressed': String(estado.outro.ativo), 'data-foco': 'srv-outro' });
    outro.append(
      el('span', { class: 'item-ic' }, [icone('outro')]),
      el('span', {}, [el('strong', { text: 'Outro pedido' }), el('small', { text: 'Não achou na lista? Escreva com as suas palavras.' })]),
      el('span', { class: 'item-estado' }, [icone('mais', 'ic-mais'), icone('check', 'ic-check')])
    );
    outro.addEventListener('click', () => {
      estado = L.definirOutro(estado, !estado.outro.ativo, '');
      atualizar();
      vibrar();
      if (estado.outro.ativo) $('#outro-texto').focus();
    });
    lista.append(el('li', {}, [outro]));
    $('#outro-bloco').hidden = !estado.outro.ativo;
    definirSeLivre($('#outro-texto'), estado.outro.texto);
    const manut = $('#servicos-manutencao');
    manut.textContent = '';
    if (L.tem(estado, amb, 'manutencao')) manut.append(blocoManutencao(amb, 'srv'));
  }

  // ------------------------------------------------------------ folha Solar
  function sincronizarSolar() {
    const amb = estado.ambiente;
    const ligado = L.tem(estado, amb, 'solar');
    const d = estado.detalhes[amb].solar || { modo: '', faixa: '', necessidade: '' };
    $('#solar-quero').setAttribute('aria-pressed', String(ligado));
    $('#solar-quero-nota').textContent = ligado
      ? 'No pedido (' + L.AMBIENTES[amb].nome + '). Toque para remover e apagar as respostas.'
      : 'Toque para colocar os painéis na maquete e no pedido.';
    $('#solar-perguntas').hidden = !ligado;
    marcarChips($('#solar-modo'), d.modo);
    marcarChips($('#solar-imovel'), amb);
    marcarChips($('#solar-faixa'), d.faixa);
    $('#solar-faixa-campo').hidden = d.modo !== 'instalar';
    $('#solar-necessidade-campo').hidden = d.modo !== 'manutencao';
    definirSeLivre($('#solar-necessidade'), d.necessidade);
    definirSeLivre($('#solar-local'), estado.contexto.local);
    if (!$('#folha-solar').open) return;
    const vista = $('#solar-vista');
    if (ui.vista !== amb) {
      const dados = Cenas.render(amb, { prefixo: 'v', viewBox: cenas[amb].dados.telhado, encaixe: 'xMidYMid slice' });
      vista.innerHTML = dados.svg; // SVG gerado pelo próprio projeto
      ui.vista = amb;
      // força um quadro no estado inicial para a transição de tarde para dia acontecer
      void vista.firstElementChild.getBoundingClientRect();
    }
    const svg = vista.firstElementChild;
    requestAnimationFrame(() => svg.setAttribute('class', 'cena cena-' + amb + ' dia ' + (ligado ? 'on-solar' : 'foco-telhado')));
  }

  // ------------------------------------------------------------ folha Pedido
  function detalheSolar(amb) {
    const d = estado.detalhes[amb].solar || {};
    const partes = [];
    const modo = L.MODOS_SOLAR.find((m) => m.id === d.modo);
    if (modo) partes.push(modo.rotulo);
    const faixa = L.FAIXAS.find((f) => f.id === d.faixa);
    if (d.modo === 'instalar' && faixa) partes.push(faixa.texto ? 'Conta ' + faixa.texto : 'Conta: não sei agora');
    if (d.modo === 'manutencao' && d.necessidade) partes.push(d.necessidade);
    return partes.length ? partes.join(' · ') : 'Faltam 2 ou 3 respostas rápidas (opcional).';
  }

  function renderItens() {
    const caixa = $('#pedido-itens');
    caixa.textContent = '';
    if (L.vazio(estado)) {
      const maquete = el('button', { type: 'button', class: 'botao contorno', text: 'Escolher na maquete' });
      maquete.addEventListener('click', () => $('#folha-pedido').close());
      caixa.append(el('div', { class: 'vazio' }, [
        el('strong', { text: 'Seu pedido ainda está vazio' }),
        el('p', { text: 'Toque num ponto da maquete ou marque o serviço na lista. A mensagem aparece aqui, pronta para copiar.' }),
        el('div', { class: 'linha-botoes' }, [maquete, el('a', { class: 'botao principal', href: '#servicos', text: 'Ver lista de serviços' })]),
      ]));
      return;
    }
    L.ORDEM.forEach((amb) => {
      const lista = L.itens(estado).filter((i) => i.ambiente === amb);
      if (!lista.length) return;
      const grupo = el('div', { class: 'pedido-grupo' }, [el('h4', { text: L.AMBIENTES[amb].nome })]);
      lista.forEach((i) => {
        const remover = el('button', { type: 'button', class: 'remover', 'aria-label': 'Remover ' + i.nome + ' (' + i.ambienteNome + ')', 'data-foco': 'rem-' + amb + '-' + i.id }, [icone('lixeira')]);
        remover.addEventListener('click', () => alternarItem(amb, i.id));
        const texto = el('div', {}, [el('strong', { text: i.nome })]);
        const linha = el('div', { class: 'pedido-item' }, [icone(L.SERVICOS[i.id].icone), texto, remover]);
        if (i.id === 'solar') {
          texto.append(el('small', { text: detalheSolar(amb) }));
          const editar = el('button', { type: 'button', class: 'link-botao', text: 'Responder ou editar perguntas do solar', 'data-foco': 'edit-solar-' + amb });
          editar.addEventListener('click', () => { estado = L.trocarAmbiente(estado, amb); ir('#solar'); });
          linha.append(el('div', { class: 'extra' }, [editar]));
        }
        if (i.id === 'manutencao') linha.append(el('div', { class: 'extra' }, [blocoManutencao(amb, 'ped')]));
        grupo.append(linha);
      });
      caixa.append(grupo);
    });
    if (estado.outro.ativo) {
      const remover = el('button', { type: 'button', class: 'remover', 'aria-label': 'Remover outro pedido', 'data-foco': 'rem-outro' }, [icone('lixeira')]);
      remover.addEventListener('click', () => { estado = L.definirOutro(estado, false, ''); atualizar(); });
      const campo = el('input', { type: 'text', id: 'pedido-outro', maxlength: String(L.LIMITES.outro), autocomplete: 'off', placeholder: 'Conte em poucas palavras o que você precisa', 'aria-label': 'Descrição do outro pedido', 'data-foco': 'pedido-outro' });
      campo.value = estado.outro.texto;
      campo.addEventListener('input', () => { estado = L.definirOutro(estado, true, campo.value); definirSeLivre($('#outro-texto'), estado.outro.texto); renderResumo(); });
      caixa.append(el('div', { class: 'pedido-grupo' }, [el('h4', { text: 'Outro pedido' }),
        el('div', { class: 'pedido-item' }, [icone('outro'), el('div', {}, [el('strong', { text: 'Pedido com as suas palavras' })]), remover, el('div', { class: 'extra' }, [campo])])]));
    }
  }

  function renderPedido() {
    const bloqueado = L.vazio(estado) || estado.risco;
    if (bloqueado) ui.passo = 1;
    $$('#folha-pedido .passo').forEach((s) => { s.hidden = Number(s.dataset.passo) !== ui.passo; });
    $('#passos-texto').textContent = 'Passo ' + ui.passo + ' de 3 · ' + PASSOS[ui.passo - 1];
    $('#passos-barra').style.width = (ui.passo / 3) * 100 + '%';
    const emerg = $('#pedido-emergencia');
    emerg.hidden = !estado.risco;
    if (estado.risco && !emerg.childNodes.length) alertaEmergencia().forEach((n) => emerg.append(n));
    if (!estado.risco) emerg.textContent = '';

    if (ui.passo === 1) renderItens();
    if (ui.passo === 2) {
      definirSeLivre($('#ctx-local'), estado.contexto.local);
      definirSeLivre($('#ctx-prazo'), estado.contexto.prazo);
      definirSeLivre($('#ctx-observacao'), estado.contexto.observacao);
      marcarChips($('#ctx-momento'), estado.contexto.momento);
      $('#ctx-observacao-conta').textContent = Array.from($('#ctx-observacao').value).length + '/' + L.LIMITES.observacao;
    }
    if (ui.passo === 3) {
      const mensagem = L.montarMensagem(estado);
      $('#mensagem').value = mensagem;
      const link = L.linkWhatsApp(L.WHATSAPP, mensagem); // null enquanto a configuração estiver desativada
      const a = $('#link-whatsapp');
      a.hidden = !link;
      if (link) a.href = link; else a.removeAttribute('href');
    }
    const voltar = $('#pedido-voltar'), avancar = $('#pedido-avancar');
    voltar.textContent = ui.passo === 1 ? 'Fechar' : 'Voltar';
    avancar.textContent = '';
    if (ui.passo === 3) avancar.append(icone('copiar'), 'Copiar mensagem');
    else avancar.append(ui.passo === 1 ? 'Continuar' : 'Revisar mensagem');
    avancar.disabled = bloqueado;
  }

  function irPasso(n, focar) {
    ui.passo = Math.max(1, Math.min(3, n));
    $('#copia-status').textContent = '';
    renderPedido();
    $('#pedido-corpo').scrollTop = 0;
    if (focar) { const h = $('#p' + ui.passo); if (h) h.focus({ preventScroll: true }); }
  }

  async function copiarMensagem() {
    const area = $('#mensagem'), status = $('#copia-status');
    const texto = area.value;
    if (!texto) return;
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(texto); ok = true; }
    } catch (e) { ok = false; }
    if (!ok) {
      try { area.focus(); area.select(); ok = document.execCommand('copy'); } catch (e) { ok = false; }
    }
    if (ok) {
      status.textContent = 'Mensagem copiada. Nesta demonstração nada é enviado.';
      vibrar();
    } else {
      area.focus();
      area.select();
      status.textContent = 'Não deu para copiar sozinho. O texto está selecionado: toque e segure nele e escolha Copiar.';
    }
  }

  // ------------------------------------------------------------ atualização geral
  function atualizar() {
    const amb = estado.ambiente;
    montarCena(amb);
    $$('.abas [role="tab"]').forEach((aba) => {
      const a = aba.dataset.ambiente, on = a === amb, n = L.contarAmbiente(estado, a);
      aba.setAttribute('aria-selected', String(on));
      aba.tabIndex = on ? 0 : -1;
      let conta = $('.aba-conta', aba);
      if (!n && conta) conta.remove();
      if (n) {
        if (!conta) { conta = el('span', { class: 'aba-conta' }); aba.append(conta); }
        conta.textContent = '';
        conta.append(el('span', { 'aria-hidden': 'true', text: String(n) }), el('span', { class: 'sr', text: n === 1 ? ', 1 item' : ', ' + n + ' itens' }));
      }
    });
    $('#palco').setAttribute('aria-labelledby', 'aba-' + amb);
    $('#palco').classList.toggle('antes', ui.antes);
    Object.keys(cenas).forEach((a) => {
      cenas[a].quadro.classList.toggle('ativa', a === amb);
      cenas[a].grupo.classList.toggle('ativa', a === amb);
      $$('.ponto', cenas[a].grupo).forEach((b) => b.setAttribute('aria-pressed', String(L.tem(estado, a, b.dataset.id))));
    });
    cenas[amb].svg.setAttribute('class', classesCena(amb));

    desenharTrilhas();

    comFoco(() => {
      renderLista();
      renderResumo();
      if ($('#folha-servicos').open) renderServicos();
      if ($('#folha-pedido').open) renderPedido();
    });
    sincronizarSolar();

    const total = L.contar(estado);
    $$('[data-contador]').forEach((c) => { c.textContent = String(total); c.hidden = total === 0; });
    $('.barra-central').setAttribute('aria-label', total ? 'Meu pedido, ' + total + (total === 1 ? ' item' : ' itens') : 'Meu pedido, vazio');
    const temAqui = L.contarAmbiente(estado, amb) > 0;
    $('.antes-depois').hidden = !temAqui;
    if (!temAqui) ui.antes = false;
    $('#ver-antes').setAttribute('aria-pressed', String(ui.antes));
    $('#ver-projeto').setAttribute('aria-pressed', String(!ui.antes));
    $('#desfazer').disabled = !L.podeDesfazer(estado);
    $('#limpar').disabled = L.vazio(estado);
  }

  function anunciar(texto, acao) {
    const toast = $('#toast'), botao = $('#toast-acao');
    clearTimeout(toastTimer);
    toast.hidden = false;
    $('#toast-texto').textContent = '';
    setTimeout(() => { $('#toast-texto').textContent = texto; }, 30);
    botao.hidden = !acao;
    if (acao) { botao.textContent = acao.rotulo; botao.onclick = () => { toast.hidden = true; acao.fazer(); }; }
    toastTimer = setTimeout(() => { if (!toast.contains(document.activeElement)) toast.hidden = true; }, 5200);
  }

  function desfazer() {
    if (!L.podeDesfazer(estado)) return;
    estado = L.desfazer(estado);
    atualizar();
    anunciar('Última alteração desfeita');
  }

  function alternarItem(amb, id) {
    const tinha = L.tem(estado, amb, id);
    estado = L.alternar(estado, amb, id);
    ui.antes = false;
    ui.nova = tinha ? null : amb + ':' + id;
    atualizar();
    ui.nova = null;
    vibrar();
    const nome = L.nomeItem(amb, id), fim = flexao(nome);
    const aberta = $('dialog.folha[open]');
    if (tinha) anunciar(nome + ' removid' + fim, { rotulo: 'Desfazer', fazer: desfazer });
    else if (id === 'solar' && !aberta) anunciar(nome + ' adicionad' + fim, { rotulo: 'Detalhar', fazer: () => ir('#solar') });
    else if (id === 'manutencao' && !aberta) anunciar(nome + ' adicionad' + fim, { rotulo: 'Contar mais', fazer: () => ir('#pedido') });
    else anunciar(nome + ' adicionad' + fim, { rotulo: 'Desfazer', fazer: desfazer });
  }

  function trocarAmbiente(amb) {
    if (estado.ambiente === amb) return;
    document.getElementById('toast').hidden = true;
    estado = L.trocarAmbiente(estado, amb);
    ui.antes = false;
    atualizar();
  }

  // ------------------------------------------------------------ folhas, hash e voltar
  let indice = 0;
  const fechadasPorRota = new Set();
  try { history.replaceState({ i: 0 }, '', location.href); } catch (e) { /* file:// */ }

  function preparar(id) {
    if (id === 'folha-servicos') renderServicos();
    if (id === 'folha-solar') { ui.foco = true; ui.vista = null; }
    if (id === 'folha-pedido') renderPedido();
  }

  function rota() {
    const alvo = ROTAS[location.hash];
    $$('dialog.folha[open]').forEach((d) => { if (!alvo || d.id !== alvo.id) { fechadasPorRota.add(d.id); d.close(); } });
    if (!alvo) return;
    const d = $('#' + alvo.id);
    if (alvo.passo) ui.passo = alvo.passo;
    preparar(alvo.id);
    if (!d.open) {
      d.showModal();
      document.documentElement.classList.add('com-folha');
      $('.folha-corpo', d).scrollTop = 0;
    }
    atualizar();
  }

  window.addEventListener('hashchange', () => {
    if (history.state && typeof history.state.i === 'number') indice = history.state.i;
    else { indice += 1; try { history.replaceState({ i: indice }, '', location.href); } catch (e) { /* sem histórico */ } }
    rota();
  });

  $$('dialog.folha').forEach((d) => {
    d.addEventListener('close', () => {
      const caixa = $('.folha-caixa', d);
      caixa.style.transform = '';
      if (!$('dialog.folha[open]')) document.documentElement.classList.remove('com-folha');
      if (d.id === 'folha-solar') { ui.foco = false; atualizar(); }
      if (fechadasPorRota.delete(d.id)) return;
      const alvo = ROTAS[location.hash];
      if (!alvo || alvo.id !== d.id) return;
      // fechou por botão, Esc, fundo ou arrasto: sai da âncora sem deixar histórico preso
      if (indice > 0) history.back();
      else { try { history.replaceState({ i: 0 }, '', location.pathname + location.search); } catch (e) { location.hash = ''; } }
    });
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    $('.folha-corpo', d).addEventListener('focusin', (e) => {
      if (e.target.matches('input[type="text"], textarea:not([readonly])')) setTimeout(() => e.target.scrollIntoView({ block: 'center', behavior: reduzido.matches ? 'auto' : 'smooth' }), 280);
    });
    // arrastar a alça para baixo fecha
    const alca = $('.folha-alca', d), caixa = $('.folha-caixa', d);
    let y0 = null, dy = 0;
    alca.addEventListener('pointerdown', (e) => { y0 = e.clientY; dy = 0; try { alca.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } caixa.style.transition = 'none'; });
    alca.addEventListener('pointermove', (e) => { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); caixa.style.transform = 'translateY(' + dy + 'px)'; });
    const soltar = () => {
      if (y0 === null) return;
      y0 = null;
      caixa.style.transition = reduzido.matches ? 'none' : 'transform .2s ease';
      if (dy > 80) d.close(); else caixa.style.transform = '';
    };
    alca.addEventListener('pointerup', soltar);
    alca.addEventListener('pointercancel', soltar);
    alca.addEventListener('click', () => { if (dy < 8 && d.open) d.close(); });
  });
  $$('[data-fechar]:not(.folha-alca)').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));

  // teclado virtual: mantém a folha acima dele onde o navegador não redimensiona a página
  if (window.visualViewport) {
    const ajustar = () => {
      const vv = window.visualViewport;
      const teclado = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      document.documentElement.style.setProperty('--teclado', (teclado > 80 ? teclado : 0) + 'px');
    };
    window.visualViewport.addEventListener('resize', ajustar);
    window.visualViewport.addEventListener('scroll', ajustar);
  }

  // ------------------------------------------------------------ eventos fixos
  const abas = $$('.abas [role="tab"]');
  abas.forEach((aba, i) => {
    aba.addEventListener('click', () => trocarAmbiente(aba.dataset.ambiente));
    aba.addEventListener('keydown', (e) => {
      const mapa = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: abas.length - 1 };
      if (!(e.key in mapa)) return;
      e.preventDefault();
      const alvo = abas[(mapa[e.key] + abas.length) % abas.length];
      trocarAmbiente(alvo.dataset.ambiente);
      alvo.focus();
    });
  });
  $('#ver-antes').addEventListener('click', () => { ui.antes = true; atualizar(); anunciar('Mostrando como estava antes. Suas escolhas continuam guardadas.'); });
  $('#ver-projeto').addEventListener('click', () => { ui.antes = false; atualizar(); });
  $('#desfazer').addEventListener('click', desfazer);
  $('#limpar').addEventListener('click', () => { estado = L.limpar(estado); ui.antes = false; atualizar(); anunciar('Pedido limpo', { rotulo: 'Desfazer', fazer: desfazer }); });

  const ambientes = L.ORDEM.map((a) => ({ id: a, rotulo: L.AMBIENTES[a].nome }));
  chips($('#servicos-ambiente'), 'srv-ambiente', ambientes, trocarAmbiente);
  chips($('#solar-imovel'), 'solar-imovel', ambientes, trocarAmbiente);
  chips($('#solar-modo'), 'solar-modo', L.MODOS_SOLAR, (v) => { estado = L.definirDetalhe(estado, estado.ambiente, 'solar', 'modo', v); atualizar(); });
  chips($('#solar-faixa'), 'solar-faixa', L.FAIXAS, (v) => { estado = L.definirDetalhe(estado, estado.ambiente, 'solar', 'faixa', v); atualizar(); }, true);
  chips($('#ctx-momento'), 'ctx-momento', L.MOMENTOS, (v) => { estado = L.definirContexto(estado, 'momento', v); marcarChips($('#ctx-momento'), estado.contexto.momento); }, true);

  $('#solar-quero').addEventListener('click', () => alternarItem(estado.ambiente, 'solar'));
  $('#solar-necessidade').addEventListener('input', (e) => { estado = L.definirDetalhe(estado, estado.ambiente, 'solar', 'necessidade', e.target.value); });
  $('#solar-local').addEventListener('input', (e) => { estado = L.definirContexto(estado, 'local', e.target.value); });
  $('#outro-texto').addEventListener('input', (e) => { estado = L.definirOutro(estado, true, e.target.value); renderResumo(); });
  $('#ctx-local').addEventListener('input', (e) => { estado = L.definirContexto(estado, 'local', e.target.value); });
  $('#ctx-prazo').addEventListener('input', (e) => { estado = L.definirContexto(estado, 'prazo', e.target.value); });
  $('#ctx-observacao').addEventListener('input', (e) => {
    estado = L.definirContexto(estado, 'observacao', e.target.value);
    $('#ctx-observacao-conta').textContent = Array.from(e.target.value).length + '/' + L.LIMITES.observacao;
  });
  $('#pedido-voltar').addEventListener('click', () => { if (ui.passo === 1) $('#folha-pedido').close(); else irPasso(ui.passo - 1, true); });
  $('#pedido-avancar').addEventListener('click', () => { if (ui.passo === 3) copiarMensagem(); else irPasso(ui.passo + 1, true); });
  $('#mensagem').addEventListener('focus', (e) => e.target.select());

  // ------------------------------------------------------------ comparação Antes / Com iluminação
  const comparador = $('#comparador');
  const montarComparador = () => {
    if (comparador.dataset.pronto) return;
    comparador.dataset.pronto = '1';
    $('#comp-antes').innerHTML = Cenas.render('casa', { prefixo: 'ca' }).svg;
    $('#comp-depois').innerHTML = Cenas.render('casa', { prefixo: 'cb', classes: 'on-iluminacao' }).svg;
    $$('svg', comparador).forEach((s) => s.setAttribute('aria-hidden', 'true'));
  };
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entradas) => { if (entradas.some((x) => x.isIntersecting)) { montarComparador(); obs.disconnect(); } }, { rootMargin: '300px' });
    obs.observe(comparador);
  } else montarComparador();
  $('#comp-range').addEventListener('input', (e) => comparador.style.setProperty('--corte', e.target.value + '%'));

  atualizar();
  rota();
})();
