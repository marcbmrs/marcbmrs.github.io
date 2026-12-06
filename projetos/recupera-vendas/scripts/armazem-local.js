/* Recupera Vendas — armazém do protótipo: dados fictícios no localStorage do navegador.
   No Apps Script, o mesmo contrato é atendido pela planilha (ver apps-script/src/Scripts.html). */
(function () {
  'use strict';
  const C = window.Cadencia;
  const CHAVE = 'recupera-vendas-demo-v1';
  let s;

  function hojeReal() { return C.isoLocal(new Date()); }
  function hoje() { return C.somarDias(hojeReal(), s.diasSimulados || 0); }

  function inicial() {
    const { orcamentos, contatos } = C.orcamentosFicticios(hojeReal());
    return {
      config: Object.assign({}, C.CONFIG_PADRAO, { nome_empresa: C.NEGOCIO_FICTICIO, email_notificacao: 'contato@exemplo.com' }),
      modelos: C.MODELOS_PADRAO.slice(), orcamentos, contatos, diasSimulados: 0
    };
  }
  function carregarLocal() {
    try {
      const x = JSON.parse(localStorage.getItem(CHAVE));
      if (x && Array.isArray(x.orcamentos)) return x;
    } catch (e) { /* recomeça */ }
    return inicial();
  }
  function gravar() {
    try { localStorage.setItem(CHAVE, JSON.stringify(s)); } catch (e) { /* modo privado: segue só na memória */ }
  }
  function visao() {
    return {
      demo: true, hoje: hoje(), diasSimulados: s.diasSimulados || 0,
      config: s.config, modelos: s.modelos, orcamentos: s.orcamentos, contatos: s.contatos
    };
  }
  const porId = (id) => s.orcamentos.find((o) => o.id === id);
  const idContato = () => C.proximoId(s.contatos.map((c) => c.id), 'CON', 4);
  // Simula a ida e volta ao servidor: devolve sempre uma cópia.
  const responder = (x) => Promise.resolve(JSON.parse(JSON.stringify(x)));

  s = carregarLocal();

  window.RVArmazem = {
    carregar() { s = carregarLocal(); return responder(visao()); },
    salvarOrcamento(dados) {
      try {
        let o;
        if (dados.id) {
          o = C.editarOrcamento(porId(dados.id), dados, hoje());
          s.orcamentos = s.orcamentos.map((x) => (x.id === o.id ? o : x));
        } else {
          o = C.criarOrcamento(dados, hoje(), s.config, C.proximoId(s.orcamentos.map((x) => x.id), 'ORC'));
          s.orcamentos.push(o);
        }
        gravar();
        return responder({ estado: visao(), orcamento: o });
      } catch (e) { return Promise.reject(e); }
    },
    excluirOrcamento(id) {
      s.orcamentos = s.orcamentos.filter((o) => o.id !== id);
      s.contatos = s.contatos.filter((c) => c.orcamento_id !== id);
      gravar();
      return responder(visao());
    },
    acao(id, acao, extra) {
      try {
        const r = C.aplicarAcao(porId(id), acao, hoje(), s.config, idContato(), extra);
        s.orcamentos = s.orcamentos.map((o) => (o.id === id ? r.orcamento : o));
        s.contatos.push(r.contato);
        gravar();
        return responder({ estado: visao(), orcamento: r.orcamento });
      } catch (e) { return Promise.reject(e); }
    },
    salvarAjustes(config, modelos) {
      s.config = Object.assign({}, s.config, config);
      s.modelos = modelos;
      s.orcamentos = s.orcamentos.map((o) => C.recalcularProximo(o, s.config));
      gravar();
      return responder(visao());
    },
    previaEmail() { return responder(C.resumoEmail(s.orcamentos, hoje(), s.config)); },
    // Só na demonstração:
    avancarDia() { s.diasSimulados = (s.diasSimulados || 0) + 1; gravar(); return responder(visao()); },
    recomecar() { s = inicial(); gravar(); return responder(visao()); },
    aoMudarEmOutraAba(fn) { window.addEventListener('storage', (ev) => { if (ev.key === CHAVE) fn(); }); }
  };
})();
