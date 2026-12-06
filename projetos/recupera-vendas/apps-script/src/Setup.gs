/* Recupera Vendas — instalação: menu, abas, configurações iniciais e gatilho do resumo diário.
   Copiar a planilha não liga o gatilho: cada pessoa roda "Instalar ou reparar" uma vez na própria conta. */

const FUNCAO_RESUMO = 'enviarResumoDiario';
const HORA_RESUMO = 8; // o Google escolhe um horário dentro desta hora (8h–9h)

/** Gatilho simples: monta o menu sempre que a planilha abre. Não pede autorização. */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Recupera Vendas')
    .addItem('Abrir o painel', 'abrirPainel')
    .addItem('Abrir na barra lateral', 'abrirNaLateral')
    .addItem('Instalar ou reparar', 'menuInstalar')
    .addSeparator()
    .addItem('Enviar o resumo de hoje agora', 'menuEnviarResumo')
    .addItem('Endereço do app no celular', 'menuEnderecoApp')
    .addItem('Desligar o resumo diário', 'menuDesligarResumo')
    .addToUi();
}

/**
 * Cria o que faltar (abas, configurações, mensagens) e liga o resumo diário.
 * Pode ser rodado de novo sem duplicar nada nem apagar dados.
 */
function instalar() {
  return comTrava_(function () {
    const criadas = [];
    if (criarAba_('orcamentos', ['B', 'C', 'D', 'F', 'G', 'H', 'I', 'K'], { E: '"R$" #,##0.00' })) criadas.push(ABAS.orcamentos);
    if (criarAba_('contatos', ['A', 'B', 'C', 'E', 'F'], {})) criadas.push(ABAS.contatos);
    if (criarAba_('config', ['A', 'B', 'C'], {})) criadas.push(ABAS.config);
    if (criarAba_('modelos', ['B', 'C'], {})) criadas.push(ABAS.modelos);

    // Numa cópia nova, o ID do script muda: o e-mail que veio do modelo é de outra pessoa.
    const atual = lerMapaConfig_();
    const idScript = ScriptApp.getScriptId();
    if (atual.id_instalacao !== idScript) {
      // O nome da empresa também é do modelo: volta ao padrão e o app pede o nome em Ajustes.
      atual.email_notificacao = '';
      atual.nome_empresa = '';
      gravarObjeto_('config', { chave: 'email_notificacao', valor: '', descricao: DESCRICAO_CONFIG.email_notificacao });
      gravarObjeto_('config', { chave: 'nome_empresa', valor: '', descricao: DESCRICAO_CONFIG.nome_empresa });
      gravarObjeto_('config', { chave: 'id_instalacao', valor: idScript, descricao: DESCRICAO_CONFIG.id_instalacao });
    }

    // Completa só as configurações e mensagens que ainda não existem.
    const padrao = Object.assign({}, Cadencia.CONFIG_PADRAO, { email_notificacao: emailDoDono_() });
    const mapa = configParaMapa_(padrao);
    Object.keys(mapa).forEach(function (k) {
      if (atual[k] === undefined || atual[k] === '') {
        gravarObjeto_('config', { chave: k, valor: mapa[k], descricao: DESCRICAO_CONFIG[k] || '' });
      }
    });
    removerAbaVaziaPadrao_();
    Object.keys(LARGURAS).forEach(function (chave) {
      const aba = aba_(chave);
      LARGURAS[chave].forEach(function (px, i) { aba.setColumnWidth(i + 1, px); });
    });
    const temModelos = lerLinhas_('modelos').length > 0;
    if (!temModelos) gravarModelos_(Cadencia.MODELOS_PADRAO);

    const cfg = lerConfig_();
    if (cfg.notificacoes_ativas) ligarResumo_(); else desligarResumo_();

    return {
      abasCriadas: criadas,
      resumoLigado: cfg.notificacoes_ativas,
      email: cfg.email_notificacao
    };
  });
}

// Larguras em pixels, na ordem das colunas, para o texto não ficar cortado.
const LARGURAS = {
  orcamentos: [80, 180, 130, 240, 110, 110, 100, 120, 120, 120, 120],
  contatos: [90, 90, 110, 80, 260, 180],
  config: [170, 230, 420],
  modelos: [80, 170, 560]
};

/** Apaga a aba que vem na planilha nova ("Página1"/"Sheet1"), se estiver vazia. */
function removerAbaVaziaPadrao_() {
  const ss = planilha_();
  ['Página1', 'Sheet1', 'Planilha1'].forEach(function (nome) {
    const aba = ss.getSheetByName(nome);
    if (aba && aba.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(aba);
  });
}

/** Cria a aba com cabeçalho e formatos, se ainda não existir. Devolve true se criou. */
function criarAba_(chave, colunasTexto, outrosFormatos) {
  const ss = planilha_();
  if (ss.getSheetByName(ABAS[chave])) return false;
  const aba = ss.insertSheet(ABAS[chave]);
  const cols = COLUNAS[chave];
  aba.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold').setBackground('#0B1F3A').setFontColor('#FFFFFF');
  aba.setFrozenRows(1);
  const linhas = aba.getMaxRows() - 1;
  // Telefone e datas como texto: evita perder dígitos e a conversão automática de datas.
  colunasTexto.forEach(function (letra) {
    aba.getRange(2, letraParaNumero_(letra), linhas, 1).setNumberFormat('@');
  });
  Object.keys(outrosFormatos).forEach(function (letra) {
    aba.getRange(2, letraParaNumero_(letra), linhas, 1).setNumberFormat(outrosFormatos[letra]);
  });
  return true;
}

function letraParaNumero_(letra) {
  return letra.toUpperCase().charCodeAt(0) - 64;
}

function emailDoDono_() {
  try {
    return Session.getEffectiveUser().getEmail() || '';
  } catch (e) {
    return '';
  }
}

/** Mantém exatamente um gatilho diário do resumo. */
function ligarResumo_() {
  desligarResumo_();
  ScriptApp.newTrigger(FUNCAO_RESUMO).timeBased().everyDays(1).atHour(HORA_RESUMO).create();
}

function desligarResumo_() {
  ScriptApp.getProjectTriggers().forEach(function (g) {
    if (g.getHandlerFunction() === FUNCAO_RESUMO) ScriptApp.deleteTrigger(g);
  });
}

function resumoEstaLigado_() {
  return ScriptApp.getProjectTriggers().some(function (g) { return g.getHandlerFunction() === FUNCAO_RESUMO; });
}

/* ---------- Itens do menu ---------- */

function menuInstalar() {
  const r = instalar();
  const linhas = ['Pronto! O Recupera Vendas está instalado nesta planilha.', ''];
  if (r.abasCriadas.length) linhas.push('Abas criadas: ' + r.abasCriadas.join(', ') + '.');
  linhas.push(r.resumoLigado
    ? 'Resumo diário ligado: chega por volta das ' + HORA_RESUMO + 'h em ' + (r.email || '(configure o e-mail na aba Configurações)') + ', só nos dias com retorno.'
    : 'Resumo diário desligado (notificacoes_ativas = não).');
  linhas.push('', 'Próximo passo: menu Recupera Vendas > Abrir o painel.');
  SpreadsheetApp.getUi().alert(linhas.join('\n'));
}

function menuEnviarResumo() {
  SpreadsheetApp.getUi().alert(rvEnviarResumoAgora());
}

function menuEnderecoApp() {
  const url = ScriptApp.getService().getUrl();
  SpreadsheetApp.getUi().alert(url
    ? 'Abra este endereço no celular e adicione à tela inicial:\n\n' + url
    : 'O app do celular ainda não foi ativado. Siga a parte "App no celular" do tutorial: Extensões > Apps Script > Implantar > Nova implantação > App da Web, com acesso "Somente eu".');
}

function menuDesligarResumo() {
  comTrava_(function () {
    const cfg = lerConfig_();
    cfg.notificacoes_ativas = false;
    gravarConfig_(cfg);
    desligarResumo_();
  });
  SpreadsheetApp.getUi().alert('Resumo diário desligado. Para ligar de novo, ative em Ajustes ou rode "Instalar ou reparar" com notificacoes_ativas = sim.');
}
