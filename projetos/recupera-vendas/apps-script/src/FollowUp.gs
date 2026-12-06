/* Recupera Vendas — ações de acompanhamento.
   Só o dono muda a situação de um orçamento. Nenhuma rotina automática marca recusa ou perda. */

/**
 * acao: enviei | fechou | recusou | arquivar | prazo | reabrir
 * extra: { observacao, dias } (opcional)
 */
function rvAcao(id, acao, extra) {
  if (Cadencia.ACOES.indexOf(acao) < 0) throw new Error('Ação desconhecida: ' + acao);
  return comTrava_(function () {
    const hoje = hojeIso_();
    const idContato = Cadencia.proximoId(lerContatos_().map(function (c) { return c.id; }), 'CON', 4);
    const r = Cadencia.aplicarAcao(buscarOrcamento_(id), acao, hoje, lerConfig_(), idContato, extra || {});
    gravarOrcamento_(r.orcamento);
    gravarContato_(r.contato);
    return { estado: estadoParaCliente_(), orcamento: r.orcamento };
  });
}
