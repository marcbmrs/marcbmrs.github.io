/* Recupera Vendas — interface. As regras ficam em cadencia.js e os dados no armazém
   (armazem-local.js no protótipo; planilha Google via google.script.run no Apps Script). */
(function () {
  'use strict';
  const C = window.Cadencia;
  const A = window.RVArmazem;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const ao = (sel, ev, fn) => { const el = $(sel); if (el) el.addEventListener(ev, fn); };

  const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

  let dados = null; // { demo, hoje, config, modelos, orcamentos, contatos }
  let filtro = 'abertos';
  let ocupado = false;

  const hoje = () => dados.hoje;
  const porId = (id) => dados.orcamentos.find((o) => o.id === id);

  /* ---------- Utilidades ---------- */

  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function dataLonga(iso) {
    const [a, m, d] = iso.split('-').map(Number);
    return DIAS[new Date(a, m - 1, d).getDay()] + ', ' + d + ' de ' + MESES[m - 1];
  }
  function plural(n, um, varios) { return n + ' ' + (n === 1 ? um : varios); }
  function contatosFeitos(n) { return n ? plural(n, 'contato feito', 'contatos feitos') : 'nenhum contato ainda'; }
  function quando(iso) {
    const n = C.diasEntre(hoje(), iso);
    if (n === 0) return 'hoje';
    if (n === 1) return 'amanhã';
    if (n === -1) return 'ontem';
    return n > 0 ? 'em ' + n + ' dias (' + C.dataCurta(iso) + ')' : 'há ' + -n + ' dias';
  }
  function telefoneVisivel(t) { return String(t || '').replace(/^55(\d\d)(\d{4,5})(\d{4})$/, '($1) $2-$3'); }
  let temporizador;
  function avisar(texto, ms) {
    const el = $('#aviso');
    el.textContent = texto;
    el.classList.add('mostrar');
    clearTimeout(temporizador);
    temporizador = setTimeout(() => el.classList.remove('mostrar'), ms || 3200);
  }
  function falhou(e) {
    ocupar(false);
    avisar('Não foi possível concluir: ' + ((e && e.message) || 'tente de novo.'), 5000);
  }
  function ocupar(sim) {
    ocupado = sim;
    document.body.classList.toggle('ocupado', sim);
    document.body.setAttribute('aria-busy', String(sim));
  }
  // Mostra "Salvando…" só se o servidor demorar.
  function comEspera(promessa) {
    ocupar(true);
    const t = setTimeout(() => avisar('Salvando…', 10000), 450);
    return promessa.then((r) => { clearTimeout(t); ocupar(false); return r; }, (e) => { clearTimeout(t); throw e; });
  }

  /* ---------- Navegação ---------- */

  function ir(tela, opcoes = {}) {
    $$('.tela').forEach((s) => { s.hidden = s.dataset.tela !== tela; });
    $$('.abas button').forEach((b) => {
      if (b.dataset.ir === tela) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    if (tela === 'cadastrar' && !opcoes.manter) prepararFormulario(null);
    $('#conteudo').scrollTop = 0; window.scrollTo(0, 0);
    if (!opcoes.semFoco) $('#tela-' + tela + ' .titulo-tela').focus();
    render();
  }

  /* ---------- Render ---------- */

  function etiquetasDe(o) {
    const h = hoje();
    const s = C.situacao(o, h);
    const e = [];
    if (s === 'atrasado' || s === 'hoje') {
      e.push('<span class="etiqueta ' + s + '">' + plural(C.diasSemRetorno(o, h), 'dia', 'dias') + ' sem retorno</span>');
      e.push('<span class="etiqueta">' + esc(C.rotuloTentativa(o, dados.config)) + '</span>');
    } else if (s === 'aguardando') {
      e.push('<span class="etiqueta">Próximo retorno ' + esc(quando(o.proximo_contato)) + '</span>');
      e.push('<span class="etiqueta">' + contatosFeitos(o.total_tentativas) + '</span>');
    } else {
      e.push('<span class="etiqueta ' + s + '">' + esc(C.statusPorId(o.status).nome) + '</span>');
      if (o.status === 'fechado' && o.data_fechamento) e.push('<span class="etiqueta">em ' + C.dataCurta(o.data_fechamento) + '</span>');
      else e.push('<span class="etiqueta">' + contatosFeitos(o.total_tentativas) + '</span>');
    }
    return '<span class="etiquetas">' + e.join('') + '</span>';
  }
  // Dentro de botão não pode haver título nem parágrafo: usa spans.
  function topoCartao(o, emBotao) {
    const nome = emBotao ? '<span class="nome">' + esc(o.cliente) + '</span>' : '<h4 class="nome">' + esc(o.cliente) + '</h4>';
    return '<span class="cartao-topo"><span>' + nome + '<span class="servico">' + esc(o.descricao) +
      '</span></span><span class="preco">' + esc(C.moeda(o.valor).replace(/,00$/, '')) + '</span></span>';
  }

  function renderInicio() {
    const h = hoje();
    const ind = C.indicadores(dados.orcamentos, h);
    const hora = new Date().getHours();
    $('#tInicio').textContent = hora < 12 ? 'Bom dia!' : hora < 18 ? 'Boa tarde!' : 'Boa noite!';
    $('#hojeTexto').textContent = dados.config.nome_empresa + ' · ' + dataLonga(h);
    // Cópia recém-instalada: o nome da empresa ainda é o padrão e iria nas mensagens.
    let aviso = $('#avisoNome');
    const semNome = !dados.config.nome_empresa || dados.config.nome_empresa === C.CONFIG_PADRAO.nome_empresa;
    if (semNome && !aviso) {
      aviso = document.createElement('p');
      aviso.id = 'avisoNome';
      aviso.className = 'aviso-config';
      aviso.innerHTML = '<strong>Antes de começar:</strong> coloque o nome da sua empresa em <button type="button" class="link" data-ir="ajustes">Ajustes</button>. Ele aparece nas mensagens aos clientes.';
      $('#indicadores').before(aviso);
    }
    if (aviso) aviso.hidden = !semNome;
    const abertos = dados.orcamentos.filter((o) => C.ABERTOS.includes(o.status)).length;
    $('#indicadores').innerHTML = [
      ['destaque', 'Em negociação', C.moedaCurta(ind.emNegociacao), plural(abertos, 'orçamento', 'orçamentos')],
      [ind.retornosPendentes ? 'alerta' : '', 'Retornos pendentes', String(ind.retornosPendentes), ind.retornosPendentes ? 'para hoje' : 'tudo em dia'],
      ['ok', 'Vendas fechadas', C.moedaCurta(ind.vendasFechadas), plural(ind.fechados, 'venda', 'vendas')],
      ['', 'Conversão', ind.conversao == null ? '—' : ind.conversao + '%', ind.baseConversao ? 'de ' + plural(ind.baseConversao, 'decidido', 'decididos') : 'ainda sem decisões']
    ].map((i) => '<div class="indicador ' + i[0] + '"><p class="rotulo">' + i[1] + '</p><p class="valor">' + esc(i[2]) + '</p><p class="nota">' + esc(i[3]) + '</p></div>').join('');

    const dev = C.devidos(dados.orcamentos, h);
    $('#contPrioridades').textContent = dev.length;
    $('#listaPrioridades').innerHTML = dev.length ? dev.map((o) =>
      '<li class="cartao" data-id="' + esc(o.id) + '">' + topoCartao(o) + etiquetasDe(o) +
      '<button class="botao botao-principal botao-pequeno" type="button" data-retomar="' + esc(o.id) + '">Retomar contato</button></li>'
    ).join('') : '<li class="vazio"><strong>Tudo em dia por hoje.</strong>' +
      (dados.orcamentos.length ? 'Nenhum orçamento esperando retorno.' : 'Cadastre o primeiro orçamento enviado e a ferramenta lembra você de retomar.') + '</li>';

    const rev = C.paraRevisar(dados.orcamentos);
    $('#blocoRevisar').hidden = !rev.length;
    $('#contRevisar').textContent = rev.length;
    $('#listaRevisar').innerHTML = rev.map((o) =>
      '<li class="cartao" data-id="' + esc(o.id) + '">' + topoCartao(o) + etiquetasDe(o) +
      '<button class="botao botao-secundario botao-pequeno" type="button" data-revisar="' + esc(o.id) + '">Decidir o que fazer</button></li>'
    ).join('');
  }

  const FILTROS = [
    ['abertos', 'Em aberto', (o) => C.ABERTOS.includes(o.status)],
    ['fechado', 'Fechados', (o) => o.status === 'fechado'],
    ['recusado', 'Recusados', (o) => o.status === 'recusado'],
    ['arquivado', 'Arquivados', (o) => o.status === 'arquivado'],
    ['todos', 'Todos', () => true]
  ];
  function renderOrcamentos() {
    $('#filtros').innerHTML = FILTROS.map((f) =>
      '<button type="button" data-filtro="' + f[0] + '" aria-pressed="' + (filtro === f[0]) + '">' + f[1] + ' (' + dados.orcamentos.filter(f[2]).length + ')</button>'
    ).join('');
    const termo = $('#busca').value.trim().toLowerCase();
    const f = FILTROS.find((x) => x[0] === filtro)[2];
    const ordem = { negociacao: 0, revisar: 1, fechado: 2, recusado: 3, arquivado: 4 };
    const lista = dados.orcamentos
      .filter(f)
      .filter((o) => !termo || (o.cliente + ' ' + o.descricao).toLowerCase().includes(termo))
      .sort((a, b) => ordem[a.status] - ordem[b.status] || (a.proximo_contato || '9').localeCompare(b.proximo_contato || '9') || b.data_cadastro.localeCompare(a.data_cadastro));
    $('#listaOrcamentos').innerHTML = lista.length ? lista.map((o) =>
      '<li><button class="cartao-botao" type="button" data-detalhe="' + esc(o.id) + '">' + topoCartao(o, true) + etiquetasDe(o) + '</button></li>'
    ).join('') : '<li class="vazio"><strong>Nada por aqui.</strong>' + (termo ? 'Nenhum orçamento com esse nome.' : 'Nenhum orçamento nesta situação.') + '</li>';
  }

  function renderAjustes() {
    const f = $('#formAjustes');
    if (!f.contains(document.activeElement)) { // não apaga o que está sendo digitado
      f.nome_empresa.value = dados.config.nome_empresa;
      f.email_notificacao.value = dados.config.email_notificacao || '';
      f.notificacoes_ativas.checked = !!dados.config.notificacoes_ativas;
      dados.config.prazos.forEach((p, i) => { f['prazo' + i].value = p; });
      dados.modelos.forEach((m, i) => { f['modelo' + i].value = m; });
      dicaPrazos();
    }
    const dia = $('#diaSimulado');
    if (dia) dia.textContent = dataLonga(hoje()) + (dados.diasSimulados ? ' (+' + plural(dados.diasSimulados, 'dia', 'dias') + ')' : '');
  }
  function dicaPrazos() {
    const f = $('#formAjustes');
    const p = [0, 1, 2].map((i) => Number(f['prazo' + i].value) || 0);
    $('#dicaPrazos').textContent = p.every((n) => n > 0)
      ? 'Se você fizer cada contato em dia: dia ' + p[0] + ', dia ' + (p[0] + p[1]) + ' e dia ' + (p[0] + p[1] + p[2]) + ' depois do envio. Depois disso, o orçamento vai para revisão.'
      : '';
  }

  function render() {
    if (!dados) return;
    renderInicio();
    renderOrcamentos();
    renderAjustes();
    dicaCadencia();
  }
  function atualizar(novos) { dados = novos; render(); }

  /* ---------- Cadastro e edição ---------- */

  function prepararFormulario(o) {
    const f = $('#formOrcamento');
    f.reset();
    limparErros();
    f.id.value = o ? o.id : '';
    f.data_cadastro.max = hoje();
    if (o) {
      f.cliente.value = o.cliente;
      f.telefone.value = telefoneVisivel(o.telefone);
      f.descricao.value = o.descricao;
      f.valor.value = C.moeda(o.valor).replace('R$ ', '');
      f.data_cadastro.value = o.data_cadastro;
    } else {
      f.data_cadastro.value = hoje();
    }
    f.data_cadastro.disabled = !!o; // a data de envio define a cadência; não muda na edição
    $('#tCadastrar').textContent = o ? 'Editar orçamento' : 'Novo orçamento';
    $('#btnSalvar').textContent = o ? 'Salvar alterações' : 'Salvar orçamento';
    $('#btnExcluir').hidden = !o;
    $('#btnCancelarEdicao').hidden = !o;
    dicaCadencia();
  }
  function dicaCadencia() {
    const f = $('#formOrcamento');
    if (f.id.value) { $('#dicaCadencia').textContent = 'Editar não muda os lembretes já programados.'; return; }
    const prox = C.somarDias(f.data_cadastro.value || hoje(), dados.config.prazos[0]);
    $('#dicaCadencia').textContent = 'O 1º lembrete aparece ' + quando(prox) + (C.diasEntre(hoje(), prox) < 0 ? ', ou seja, já entra nas prioridades de hoje.' : '.');
  }
  function limparErros() {
    $$('#formOrcamento .erro').forEach((e) => { e.textContent = ''; });
    $$('#formOrcamento [aria-invalid]').forEach((e) => e.removeAttribute('aria-invalid'));
  }
  function mostrarErros(erros) {
    const mapa = { cliente: 'eCliente', telefone: 'eTelefone', descricao: 'eDescricao', valor: 'eValor', data_cadastro: 'eData' };
    let primeiro;
    Object.keys(erros).forEach((k) => {
      $('#' + mapa[k]).textContent = erros[k];
      const campo = $('#formOrcamento [name="' + k + '"]');
      campo.setAttribute('aria-invalid', 'true');
      primeiro = primeiro || campo;
    });
    if (primeiro) primeiro.focus();
  }

  ao('#formOrcamento', 'submit', (ev) => {
    ev.preventDefault();
    if (ocupado) return;
    const f = ev.target;
    limparErros();
    const editando = !!f.id.value;
    const enviado = { cliente: f.cliente.value, telefone: f.telefone.value, descricao: f.descricao.value, valor: f.valor.value };
    if (editando) enviado.id = f.id.value; else enviado.data_cadastro = f.data_cadastro.value || hoje();
    // Valida antes de ir ao servidor, para responder na hora.
    const erros = C.validar(Object.assign({ data_cadastro: hoje() }, editando ? porId(enviado.id) : {}, enviado), hoje());
    if (Object.keys(erros).length) return mostrarErros(erros);
    comEspera(A.salvarOrcamento(enviado)).then((r) => {
      atualizar(r.estado);
      if (editando) { avisar('Alterações salvas.'); ir('orcamentos', { semFoco: true }); }
      else { avisar('Orçamento salvo. 1º lembrete ' + quando(r.orcamento.proximo_contato) + '.'); ir('inicio', { semFoco: true }); }
    }).catch((e) => { if (e && e.erros) { ocupar(false); mostrarErros(e.erros); } else falhou(e); });
  });
  ao('#formOrcamento', 'input', (ev) => { if (ev.target.name === 'data_cadastro') dicaCadencia(); });
  ao('#btnCancelarEdicao', 'click', () => ir('orcamentos'));
  ao('#btnExcluir', 'click', () => {
    const o = porId($('#formOrcamento').id.value);
    if (!o || ocupado || !confirm('Excluir o orçamento de ' + o.cliente + '? O histórico de contatos dele também será apagado.')) return;
    comEspera(A.excluirOrcamento(o.id)).then((d) => { atualizar(d); avisar('Orçamento excluído.'); ir('orcamentos', { semFoco: true }); }).catch(falhou);
  });

  /* ---------- Folhas (diálogos) ---------- */

  const folha = $('#folha');
  let voltarFoco = null;
  function abrirFolha(titulo, html) {
    if (!folha.open) voltarFoco = document.activeElement;
    $('#folhaTitulo').textContent = titulo;
    $('#folhaCorpo').innerHTML = html;
    if (!folha.open) folha.showModal();
  }
  function fecharFolha() { if (folha.open) folha.close(); }
  folha.addEventListener('close', () => { if (voltarFoco && document.contains(voltarFoco)) voltarFoco.focus(); });
  folha.addEventListener('click', (ev) => { if (ev.target === folha || ev.target.closest('[data-fechar]')) fecharFolha(); });

  const botaoAcao = (acao, id, classe, texto) => '<button class="botao ' + classe + '" type="button" data-acao="' + acao + '" data-id="' + esc(id) + '">' + texto + '</button>';
  const numeroWhats = (o) => (dados.demo ? null : o.telefone);

  function abrirRetomar(id) {
    const o = porId(id);
    const texto = C.mensagem(o, dados.config, dados.modelos);
    abrirFolha('Retomar contato com ' + C.primeiroNome(o.cliente),
      '<p class="sub">' + esc(C.rotuloTentativa(o, dados.config)) + ' · ' + esc(o.descricao) + ' · ' + esc(C.moeda(o.valor)) + '</p>' +
      '<p class="passo">1. Confira a mensagem</p>' +
      '<div class="balao"><label class="sr" for="txtMensagem">Mensagem</label><textarea id="txtMensagem" rows="4">' + esc(texto) + '</textarea></div>' +
      '<p class="passo">2. Envie pelo WhatsApp</p>' +
      '<a class="botao botao-whats botao-largo" id="lnkWhats" href="' + esc(C.linkWhatsApp(numeroWhats(o), texto)) + '" target="_blank" rel="noopener">Abrir no WhatsApp</a>' +
      (dados.demo ? '<p class="nota-demo">Na demonstração, o WhatsApp abre sem número, para não chamar ninguém de verdade. Na ferramenta real, abre direto na conversa do cliente.</p>' : '') +
      '<p class="passo">3. Conte o que aconteceu</p>' +
      '<div class="acoes-folha">' + botaoAcao('enviei', o.id, 'botao-principal', 'Enviei a mensagem') +
      '<div class="duas">' + botaoAcao('fechou', o.id, 'botao-secundario', 'Fechou negócio') + botaoAcao('recusou', o.id, 'botao-secundario', 'Recusou') + '</div></div>');
    const txt = $('#txtMensagem');
    txt.addEventListener('input', () => { $('#lnkWhats').href = C.linkWhatsApp(numeroWhats(o), txt.value); });
  }

  function abrirRevisar(id) {
    const o = porId(id);
    abrirFolha('Decidir: ' + o.cliente,
      '<p class="sub">' + esc(o.descricao) + ' · ' + esc(C.moeda(o.valor)) + ' · ' + contatosFeitos(o.total_tentativas) +
      (o.ultimo_contato ? ', o último ' + esc(quando(o.ultimo_contato)) : '') + '.</p>' +
      '<p>Os acompanhamentos programados acabaram. Sem resposta não quer dizer que perdeu: escolha o que faz sentido.</p>' +
      '<div class="acoes-folha"><div class="duas">' + botaoAcao('fechou', o.id, 'botao-secundario', 'Fechou negócio') + botaoAcao('recusou', o.id, 'botao-secundario', 'Recusou') + '</div>' +
      botaoAcao('prazo', o.id, 'botao-principal', 'Tentar de novo em 7 dias') + botaoAcao('arquivar', o.id, 'botao-texto', 'Arquivar por enquanto') + '</div>');
  }

  function abrirDetalhe(id) {
    const o = porId(id);
    const hist = dados.contatos.filter((c) => c.orcamento_id === id).sort((a, b) => a.data_contato.localeCompare(b.data_contato));
    const s = C.situacao(o, hoje());
    let acoes = '';
    if (o.status === 'negociacao') acoes += botaoAcao('abrir-retomar', o.id, 'botao-principal', 'Retomar contato agora') +
      '<div class="duas">' + botaoAcao('fechou', o.id, 'botao-secundario', 'Fechou negócio') + botaoAcao('recusou', o.id, 'botao-secundario', 'Recusou') + '</div>';
    if (o.status === 'revisar') acoes += botaoAcao('abrir-revisar', o.id, 'botao-principal', 'Decidir o que fazer');
    if (!C.ABERTOS.includes(o.status)) acoes += botaoAcao('reabrir', o.id, 'botao-secundario', 'Reabrir negociação');
    acoes += botaoAcao('editar', o.id, 'botao-texto', 'Editar ou excluir');
    abrirFolha(o.cliente,
      '<p class="sub">' + esc(o.descricao) + '</p>' +
      '<dl class="detalhes"><dt>Valor</dt><dd>' + esc(C.moeda(o.valor)) + '</dd>' +
      '<dt>Situação</dt><dd>' + esc(C.statusPorId(o.status).nome) + '</dd>' +
      '<dt>Enviado em</dt><dd>' + C.dataCurta(o.data_cadastro) + '</dd>' +
      (o.proximo_contato ? '<dt>Próximo retorno</dt><dd>' + (s === 'atrasado' ? 'era ' + C.dataCurta(o.proximo_contato) + ', ' + quando(o.proximo_contato) : esc(quando(o.proximo_contato))) + '</dd>' : '') +
      '<dt>WhatsApp</dt><dd>' + esc(telefoneVisivel(o.telefone)) + (dados.demo ? ' <span class="suave">(fictício)</span>' : '') + '</dd></dl>' +
      '<p class="passo">Histórico</p><ol class="linha-tempo"><li>' + C.dataCurta(o.data_cadastro) + ' · orçamento enviado</li>' +
      hist.map((c) => '<li>' + C.dataCurta(c.data_contato) + ' · ' + esc(c.resultado) + (c.resultado === 'mensagem enviada' ? ' (' + c.tentativa + 'º contato)' : '') +
        (c.observacao ? ' — ' + esc(c.observacao) : '') + '</li>').join('') + '</ol>' +
      '<div class="acoes-folha">' + acoes + '</div>');
  }

  function abrirEmail() {
    if (ocupado) return;
    comEspera(A.previaEmail()).then((r) => {
      const para = dados.config.email_notificacao || '(sem e-mail configurado)';
      abrirFolha('E-mail de hoje',
        r ? '<p class="sub">Para: ' + esc(para) + '<br>Assunto: ' + esc(r.assunto) + '</p><pre class="email-previa">' + esc(r.corpo) + '</pre>' +
          '<p class="nota-demo">' + (dados.demo ? 'Prévia. Nesta demonstração nenhum e-mail é enviado.' : 'Prévia do que chega no resumo diário. No e-mail, cada cliente vem com o botão do WhatsApp.') + '</p>'
          : '<p>Hoje não há retornos nem revisões. Nesses dias, a ferramenta não envia e-mail.</p>');
    }).catch(falhou);
  }

  function animarSaida(id) {
    const el = document.querySelector('#listaPrioridades [data-id="' + CSS.escape(id) + '"], #listaRevisar [data-id="' + CSS.escape(id) + '"]');
    const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (el && !reduzir && !$('#tela-inicio').hidden) { el.classList.add('saindo'); return new Promise((r) => setTimeout(r, 330)); }
    return Promise.resolve();
  }

  const MENSAGENS = {
    enviei: (o) => (o.status === 'revisar' ? 'Último acompanhamento registrado. Ele vai para "Para revisar".' : 'Contato registrado. Próximo lembrete ' + quando(o.proximo_contato) + '.'),
    fechou: () => 'Venda fechada! Lembretes encerrados.',
    recusou: () => 'Recusa registrada. Lembretes encerrados.',
    arquivar: () => 'Orçamento arquivado.',
    prazo: (o) => 'Novo retorno ' + quando(o.proximo_contato) + '.',
    reabrir: (o) => 'Negociação reaberta com ' + C.primeiroNome(o.cliente) + '.'
  };

  function executar(acao, id) {
    if (acao === 'abrir-retomar') return abrirRetomar(id);
    if (acao === 'abrir-revisar') return abrirRevisar(id);
    if (acao === 'editar') { fecharFolha(); prepararFormulario(porId(id)); return ir('cadastrar', { manter: true }); }
    if (!MENSAGENS[acao] || ocupado) return;
    fecharFolha();
    const pedido = comEspera(A.acao(id, acao, acao === 'prazo' ? { dias: 7 } : {}));
    Promise.all([pedido, animarSaida(id)])
      .then(([r]) => { atualizar(r.estado); avisar(MENSAGENS[acao](r.orcamento)); })
      .catch((e) => { render(); falhou(e); });
  }

  /* ---------- Ajustes ---------- */

  ao('#formAjustes', 'input', (ev) => { if (/^prazo/.test(ev.target.name)) dicaPrazos(); });
  ao('#formAjustes', 'submit', (ev) => {
    ev.preventDefault();
    if (ocupado) return;
    const f = ev.target;
    const prazos = [0, 1, 2].map((i) => Math.round(Number(f['prazo' + i].value)));
    const erro = !f.nome_empresa.value.trim() ? 'Informe o nome da empresa.'
      : prazos.some((p) => !(p >= 1 && p <= 60)) ? 'Os prazos precisam ser de 1 a 60 dias.'
      : (f.email_notificacao.value && !f.email_notificacao.checkValidity()) ? 'Confira o e-mail.' : '';
    $('#eAjustes').textContent = erro;
    if (erro) return;
    const config = {
      nome_empresa: f.nome_empresa.value.trim(), email_notificacao: f.email_notificacao.value.trim(),
      notificacoes_ativas: f.notificacoes_ativas.checked, prazos
    };
    const modelos = [0, 1, 2].map((i) => f['modelo' + i].value.trim() || C.MODELOS_PADRAO[i]);
    document.activeElement.blur();
    comEspera(A.salvarAjustes(config, modelos)).then((d) => { atualizar(d); avisar('Ajustes salvos. Os próximos lembretes já usam os novos prazos.'); }).catch(falhou);
  });
  ao('#btnEmail', 'click', abrirEmail);
  ao('#btnEnviarResumo', 'click', () => {
    if (ocupado) return;
    comEspera(A.enviarResumoAgora()).then((msg) => avisar(msg, 5000)).catch(falhou);
  });
  ao('#btnAvancar', 'click', () => {
    if (ocupado) return;
    A.avancarDia().then((d) => { atualizar(d); avisar('Agora é ' + dataLonga(hoje()) + '.'); });
  });
  ao('#btnRecomecar', 'click', () => {
    if (ocupado || !confirm('Voltar aos orçamentos de exemplo? O que você cadastrou aqui será apagado.')) return;
    A.recomecar().then((d) => { atualizar(d); avisar('Demonstração recomeçada.'); });
  });

  /* ---------- Eventos gerais ---------- */

  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('button, a');
    if (!b || !dados) return;
    if (b.dataset.ir) { ev.preventDefault(); ir(b.dataset.ir); }
    else if (b.dataset.retomar) abrirRetomar(b.dataset.retomar);
    else if (b.dataset.revisar) abrirRevisar(b.dataset.revisar);
    else if (b.dataset.detalhe) abrirDetalhe(b.dataset.detalhe);
    else if (b.dataset.filtro) { filtro = b.dataset.filtro; renderOrcamentos(); }
    else if (b.dataset.acao) executar(b.dataset.acao, b.dataset.id);
  });
  ao('#busca', 'input', renderOrcamentos);
  if (A.aoMudarEmOutraAba) A.aoMudarEmOutraAba(() => A.carregar().then(atualizar));

  $$('.titulo-tela').forEach((t) => t.setAttribute('tabindex', '-1'));
  A.carregar().then((d) => {
    atualizar(d);
    const c = $('#carregando');
    if (c) c.hidden = true;
  }).catch((e) => {
    const c = $('#carregando');
    if (c) c.textContent = 'Não foi possível abrir a planilha: ' + ((e && e.message) || 'erro desconhecido') + '. Recarregue a página.';
  });
})();
