/* Recupera Vendas — utilidades do servidor. */

/** Data de hoje (AAAA-MM-DD) no fuso do script. */
function hojeIso_() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
}

/** Converte o valor de uma célula de data para AAAA-MM-DD. */
function paraIso_(v) {
  if (Object.prototype.toString.call(v) === '[object Date]') {
    return isNaN(v.getTime()) ? '' : Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  }
  return String(v == null ? '' : v).trim();
}

/** Erro de validação que o navegador transforma de volta em mensagens por campo. */
function erroValidacao_(erros) {
  return new Error('VALIDACAO:' + JSON.stringify(erros));
}

/** Executa uma gravação com trava, para dois aparelhos não gravarem ao mesmo tempo. */
function comTrava_(fn) {
  const trava = LockService.getDocumentLock();
  trava.waitLock(20000);
  try {
    return fn();
  } finally {
    trava.releaseLock();
  }
}

function escHtml_(t) {
  return String(t == null ? '' : t)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/** Inclui um arquivo HTML do projeto dentro de outro (usado em Index.html). */
function include(nome) {
  return HtmlService.createHtmlOutputFromFile(nome).getContent();
}
