/** Recebe o diagnóstico da Sigma e o guarda na planilha vinculada. */
const CAMPOS = Object.freeze([
  ['nome', 120], ['cargo', 100], ['email', 200], ['telefone', 40],
  ['publicos', 1500], ['regioes', 600], ['dados_contato', 1000],
  ['volume', 120], ['fontes', 1200], ['canais', 600], ['aprovacao', 100],
  ['materiais', 1200], ['respostas', 1200], ['lembretes', 600],
  ['crm', 1200], ['usuarios', 120], ['clientes_antigos', 300],
  ['prioridade', 1200], ['prazo', 160], ['investimento', 200], ['observacoes', 1500]
]);

function doGet() {
  return HtmlService.createHtmlOutput(pagina_('Este endereço recebe apenas o formulário de diagnóstico.', false));
}

function doPost(e) {
  try {
    const p = e && e.parameter ? e.parameter : {};
    if (p.website) return HtmlService.createHtmlOutput(pagina_('Respostas recebidas.', true));
    if (p.origem !== 'sigma-prospeccao-v1') throw new Error('Origem inválida');
    const valores = CAMPOS.map(([nome, limite]) => textoSeguro_(p[nome], limite));
    const dados = Object.fromEntries(CAMPOS.map(([campo], i) => [campo, valores[i]]));
    if (!dados.nome || !dados.publicos || !dados.prioridade || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.email)) {
      throw new Error('Campos obrigatórios inválidos');
    }
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const planilha = SpreadsheetApp.getActiveSpreadsheet();
      if (!planilha) throw new Error('Planilha indisponível');
      const aba = planilha.getSheetByName('Respostas') || planilha.insertSheet('Respostas');
      if (aba.getLastRow() === 0) aba.appendRow(['recebido_em'].concat(CAMPOS.map(([nome]) => nome)));
      aba.appendRow([new Date()].concat(valores));
      SpreadsheetApp.flush();
    } finally {
      lock.releaseLock();
    }
    return HtmlService.createHtmlOutput(pagina_('Obrigado! Suas respostas foram recebidas. O Marcos vai analisá-las e entrar em contato para conversar sobre a proposta.', true));
  } catch (erro) {
    console.error(erro);
    return HtmlService.createHtmlOutput(pagina_('Não foi possível salvar suas respostas. Volte ao formulário, confira os campos e tente novamente. Se continuar, avise o Marcos diretamente.', false));
  }
}

function textoSeguro_(valor, limite) {
  const texto = String(valor == null ? '' : valor).trim();
  if (texto.length > limite) throw new Error('Campo acima do limite');
  // Impede que conteúdo enviado por terceiros vire fórmula executável na planilha.
  return /^[\s]*[=+\-@]/.test(texto) ? "'" + texto : texto;
}

function pagina_(mensagem, sucesso) {
  const cor = sucesso ? '#087f76' : '#b53939';
  return '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Diagnóstico de prospecção | Marcos Dev</title></head><body style="margin:0;background:#f8fafc;color:#0b1f3a;font:16px/1.6 system-ui,sans-serif"><main style="max-width:560px;margin:8vh auto;padding:30px;background:white;border:1px solid #dce5ef;border-radius:18px"><p style="color:' + cor + ';font-weight:700">Marcos Dev · Sigma</p><h1 style="font-size:1.8rem;line-height:1.2">' + mensagem + '</h1><p>Se precisar, fale diretamente com o Marcos.</p><a href="https://marcosdevweb.com.br/projetos/sigma-prospeccao/" style="color:#2563eb;font-weight:700">Voltar à página</a></main></body></html>';
}
