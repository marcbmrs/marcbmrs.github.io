/* Recupera Vendas — cadastro, edição e exclusão de orçamentos. */

function buscarOrcamento_(id) {
  const o = lerOrcamentos_().filter(function (x) { return x.id === String(id); })[0];
  if (!o) throw new Error('Orçamento não encontrado. Ele pode ter sido excluído em outro aparelho.');
  return o;
}

/**
 * Cria (sem id) ou edita (com id) um orçamento.
 * Editar muda só cliente, telefone, descrição e valor; a cadência continua a mesma.
 */
function rvSalvarOrcamento(dados) {
  return comTrava_(function () {
    const hoje = hojeIso_();
    let o;
    try {
      if (dados && dados.id) {
        o = Cadencia.editarOrcamento(buscarOrcamento_(dados.id), {
          cliente: dados.cliente, telefone: dados.telefone, descricao: dados.descricao, valor: dados.valor
        }, hoje);
      } else {
        const ids = lerOrcamentos_().map(function (x) { return x.id; });
        o = Cadencia.criarOrcamento(dados || {}, hoje, lerConfig_(), Cadencia.proximoId(ids, 'ORC'));
      }
    } catch (e) {
      if (e.erros) throw erroValidacao_(e.erros);
      throw e;
    }
    gravarOrcamento_(o);
    return { estado: estadoParaCliente_(), orcamento: o };
  });
}

/** Exclui o orçamento e o histórico dele. */
function rvExcluirOrcamento(id) {
  return comTrava_(function () {
    buscarOrcamento_(id);
    apagarLinhas_('orcamentos', 0, id);
    apagarLinhas_('contatos', 1, id);
    return estadoParaCliente_();
  });
}
