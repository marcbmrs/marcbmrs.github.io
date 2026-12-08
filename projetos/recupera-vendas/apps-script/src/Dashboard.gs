/* Recupera Vendas — dados que a interface recebe (google.script.run).
   Indicadores e prioridades são calculados no navegador com o mesmo Cadencia.gs. */

/** Tudo o que a tela precisa, em JSON simples (sem objetos Date). */
function estadoParaCliente_() {
  return {
    demo: false,
    hoje: hojeIso_(),
    config: lerConfig_(),
    modelos: lerModelos_(),
    orcamentos: lerOrcamentos_(),
    contatos: lerContatos_()
  };
}

function rvCarregar() {
  return estadoParaCliente_();
}

/** Resumo para uso no servidor (e-mail e testes). */
function resumoDoDia_() {
  const hoje = hojeIso_();
  const lista = lerOrcamentos_();
  return {
    hoje: hoje,
    indicadores: Cadencia.indicadores(lista, hoje),
    prioridades: Cadencia.devidos(lista, hoje),
    revisar: Cadencia.paraRevisar(lista)
  };
}
