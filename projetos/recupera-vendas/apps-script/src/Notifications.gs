/* Recupera Vendas — resumo diário por e-mail.
   Conta gmail.com: até 100 destinatários por dia (cota oficial conferida em 06/12/2026; pode mudar).
   O resumo usa 1 por dia e só sai quando há retorno ou revisão. Nunca altera orçamentos. */

/** Chamado pelo gatilho diário criado em instalar(). */
function enviarResumoDiario() {
  const cfg = lerConfig_();
  if (!cfg.notificacoes_ativas || !cfg.email_notificacao) return 'desligado';
  return enviarResumo_(cfg) ? 'enviado' : 'nada para hoje';
}

/** Monta e envia. Devolve true se enviou. */
function enviarResumo_(cfg) {
  const hoje = hojeIso_();
  const lista = lerOrcamentos_();
  const resumo = Cadencia.resumoEmail(lista, hoje, cfg);
  if (!resumo) return false;
  if (MailApp.getRemainingDailyQuota() < 1) throw new Error('A cota diária de e-mails do Google acabou. O resumo volta amanhã.');
  MailApp.sendEmail({
    to: cfg.email_notificacao,
    subject: resumo.assunto,
    body: resumo.corpo + '\n\n' + rodapeTexto_(),
    htmlBody: emailHtml_(resumo, hoje, cfg, lerModelos_()),
    name: 'Recupera Vendas'
  });
  return true;
}

/** Para a tela: texto do resumo de hoje, sem enviar. */
function rvPreviaEmail() {
  return Cadencia.resumoEmail(lerOrcamentos_(), hojeIso_(), lerConfig_());
}

/** Botão "Enviar o resumo agora" (tela e menu). Devolve uma frase para mostrar ao dono. */
function rvEnviarResumoAgora() {
  const cfg = lerConfig_();
  if (!cfg.email_notificacao) return 'Configure o e-mail do resumo em Ajustes primeiro.';
  return enviarResumo_(cfg)
    ? 'Resumo enviado para ' + cfg.email_notificacao + '.'
    : 'Hoje não há retornos nem revisões, então nenhum e-mail foi enviado.';
}

function urlApp_() {
  try {
    return ScriptApp.getService().getUrl() || '';
  } catch (e) {
    return '';
  }
}

function rodapeTexto_() {
  return 'Recupera Vendas · Uma ferramenta Marcos Dev. Seus dados ficam só na sua planilha.';
}

function emailHtml_(resumo, hoje, cfg, modelos) {
  const azul = '#2563EB';
  const url = urlApp_();
  const cartao = function (o, comWhats) {
    const texto = Cadencia.mensagem(o, cfg, modelos);
    return '<tr><td style="padding:12px 14px;border:1px solid #E2E8F0;border-radius:12px;background:#fff">' +
      '<strong style="font-size:16px;color:#0F172A">' + escHtml_(o.cliente) + '</strong> · ' + escHtml_(Cadencia.moeda(o.valor)) +
      '<br><span style="color:#475569;font-size:14px">' + escHtml_(o.descricao) + ' · ' +
      (comWhats ? Cadencia.diasSemRetorno(o, hoje) + ' dias sem retorno · ' + escHtml_(Cadencia.rotuloTentativa(o, cfg)) : 'para revisar') + '</span>' +
      (comWhats ? '<br><a href="' + escHtml_(Cadencia.linkWhatsApp(o.telefone, texto)) + '" style="display:inline-block;margin-top:8px;background:#128C4A;color:#fff;text-decoration:none;font-weight:600;padding:8px 14px;border-radius:10px">Abrir no WhatsApp</a>' : '') +
      '</td></tr><tr><td style="height:8px"></td></tr>';
  };
  return '<div style="font-family:Inter,Arial,sans-serif;background:#F8FAFC;padding:16px;color:#0F172A">' +
    '<p style="margin:0 0 4px;font-size:13px;color:#475569">Recupera Vendas · ' + escHtml_(cfg.nome_empresa) + '</p>' +
    '<h1 style="margin:0 0 12px;font-size:20px">Retomar contato hoje: ' + resumo.itens.length + '</h1>' +
    '<table role="presentation" style="width:100%;max-width:520px;border-collapse:separate">' +
    resumo.itens.map(function (o) { return cartao(o, true); }).join('') +
    (resumo.revisar.length ? '<tr><td><h2 style="font-size:16px;margin:12px 0 8px">Para revisar: ' + resumo.revisar.length + '</h2>' +
      '<p style="margin:0 0 8px;color:#475569;font-size:14px">Os acompanhamentos acabaram. Decida se fechou, recusou, arquiva ou tenta de novo.</p></td></tr>' +
      resumo.revisar.map(function (o) { return cartao(o, false); }).join('') : '') +
    '</table>' +
    '<p style="font-size:14px;color:#475569">Depois de enviar a mensagem, toque em <strong>Enviei a mensagem</strong> no app' +
    (url ? ' (<a href="' + escHtml_(url) + '" style="color:' + azul + '">abrir o app</a>)' : ' ou no painel da planilha') +
    ' para a ferramenta programar o próximo lembrete.</p>' +
    '<p style="font-size:12px;color:#64748B;margin-top:16px">' + escHtml_(rodapeTexto_()) + '</p></div>';
}
