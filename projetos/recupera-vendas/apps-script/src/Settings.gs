/* Recupera Vendas — ajustes feitos pela tela. */

function validarAjustes_(config, modelos) {
  const erros = [];
  if (!config || !String(config.nome_empresa || '').trim()) erros.push('Informe o nome da empresa.');
  const prazos = (config && config.prazos) || [];
  if (prazos.length !== 3 || prazos.some(function (p) { return !(Math.round(Number(p)) >= 1 && Math.round(Number(p)) <= 60); })) {
    erros.push('Os prazos precisam ser de 1 a 60 dias.');
  }
  const email = String((config && config.email_notificacao) || '').trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) erros.push('Confira o e-mail.');
  if (!Array.isArray(modelos) || modelos.length !== 3) erros.push('São três mensagens de acompanhamento.');
  if (erros.length) throw new Error(erros.join(' '));
}

/** Grava empresa, e-mail, prazos, resumo diário e mensagens; recalcula os próximos lembretes. */
function rvSalvarAjustes(config, modelos) {
  validarAjustes_(config, modelos);
  return comTrava_(function () {
    const atual = lerConfig_();
    const novo = Object.assign({}, atual, {
      nome_empresa: String(config.nome_empresa).trim(),
      email_notificacao: String(config.email_notificacao || '').trim(),
      notificacoes_ativas: !!config.notificacoes_ativas,
      prazos: config.prazos.map(function (p) { return Math.round(Number(p)); })
    });
    gravarConfig_(novo);
    gravarModelos_(modelos.map(function (m, i) { return String(m || '').trim() || Cadencia.MODELOS_PADRAO[i]; }));

    lerOrcamentos_().forEach(function (o) {
      const r = Cadencia.recalcularProximo(o, novo);
      if (r.proximo_contato !== o.proximo_contato) gravarOrcamento_(r);
    });

    if (novo.notificacoes_ativas && !resumoEstaLigado_()) ligarResumo_();
    if (!novo.notificacoes_ativas && resumoEstaLigado_()) desligarResumo_();
    return estadoParaCliente_();
  });
}
