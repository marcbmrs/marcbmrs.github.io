/* Recupera Vendas — entrada do app.
   - No computador: menu Recupera Vendas > Abrir o painel (barra lateral da planilha).
   - No celular: o app da Web (opcional), implantado pelo próprio dono com acesso "Somente eu". */

/** App da Web (celular). Só funciona depois de Implantar > Nova implantação. */
function doGet() {
  return paginaApp_()
    .setTitle('Recupera Vendas')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover');
}

/**
 * Janela flutuante do tamanho de um celular, por cima da planilha.
 * A barra lateral do Google tem largura fixa (~300 px) e deixava o app apertado (teste de 06/12/2026).
 */
function abrirPainel() {
  SpreadsheetApp.getUi().showModelessDialog(paginaApp_().setWidth(430).setHeight(680), 'Recupera Vendas');
}

/** Alternativa estreita: barra lateral da planilha. */
function abrirNaLateral() {
  SpreadsheetApp.getUi().showSidebar(paginaApp_().setTitle('Recupera Vendas'));
}

function paginaApp_() {
  return HtmlService.createTemplateFromFile('Index').evaluate();
}
