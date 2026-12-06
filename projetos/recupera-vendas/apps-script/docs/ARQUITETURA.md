# Recupera Vendas — arquitetura

## Princípios

- **Sem servidor, banco de dados nem API paga.** Cada empresário tem uma cópia da planilha com o script, na própria conta Google. A Marcos Dev não guarda dados de ninguém.
- **Uma regra, um lugar.** A cadência mora em `scripts/cadencia.js`. O mesmo arquivo roda:
  - no protótipo;
  - no servidor do Apps Script (`Cadencia.gs`);
  - no navegador do app (`CadenciaCliente.html`).
- **O dono decide a situação.** Nenhuma rotina automática marca recusa ou perda. Depois do último acompanhamento, o orçamento vai para "Para revisar".

## Peças

```text
Planilha (cópia do empresário)
├── Orçamentos            id, cliente, telefone, descricao, valor, data_cadastro, status,
│                         proximo_contato, ultimo_contato, total_tentativas, data_fechamento
├── Histórico de contatos id, orcamento_id, data_contato, tentativa, observacao, resultado
├── Configurações         chave | valor | descricao  (nome_empresa, email_notificacao,
│                         prazo_1..3, notificacoes_ativas, max_tentativas)
├── Modelos de mensagens  tentativa | nome | mensagem  ({nome} {empresa} {servico} {valor})
└── Apps Script vinculado
    ├── Code.gs           doGet (app da Web), abrirPainel (janela 430×680), abrirNaLateral
    ├── Setup.gs          onOpen (menu), instalar(), gatilho diário
    ├── Database.gs       leitura e gravação por cabeçalho, tipos por aba
    ├── Orcamentos.gs     rvSalvarOrcamento, rvExcluirOrcamento
    ├── FollowUp.gs       rvAcao (enviei, fechou, recusou, arquivar, prazo, reabrir)
    ├── Dashboard.gs      rvCarregar (estado para a tela)
    ├── Settings.gs       rvSalvarAjustes (valida, recalcula e liga ou desliga o gatilho)
    ├── Notifications.gs  enviarResumoDiario (gatilho), rvPreviaEmail, rvEnviarResumoAgora
    ├── Utils.gs          datas, trava, include()
    ├── Cadencia.gs        ← gerado de scripts/cadencia.js
    ├── Index.html         ← gerado do bloco do app em index.html
    ├── Styles.html        ← gerado de styles/main.css
    ├── CadenciaCliente.html ← gerado de scripts/cadencia.js
    ├── Interface.html     ← gerado de scripts/main.js
    └── Scripts.html      armazém: google.script.run em promessas
```

A tela (`main.js`) não sabe onde os dados moram. Ela chama um **armazém** com o mesmo contrato nos dois casos:

| Armazém | Onde | Dados |
| --- | --- | --- |
| `scripts/armazem-local.js` | protótipo | `localStorage`, com dados fictícios |
| `src/Scripts.html` | Apps Script | planilha, via `google.script.run` |

Contrato do armazém: `carregar`, `salvarOrcamento`, `excluirOrcamento`, `acao`, `salvarAjustes`, `previaEmail`. Também há dois extras:

- `enviarResumoAgora`, só no app real;
- `avancarDia` e `recomecar`, só na demonstração.

Cada gravação no servidor devolve o estado completo, e a tela redesenha a partir dele.

## Gerar os arquivos do Apps Script

O protótipo é a fonte. Depois de mudar `index.html`, `styles/main.css`, `scripts/main.js` ou `scripts/cadencia.js`, rode:

```powershell
node apps-script/tools/montar.js
```

Marcadores em `index.html`:

- `<!-- demo -->…<!-- /demo -->`: aparece só no protótipo.
- `<!--app … app-->`: aparece só no app real.

Os testes falham se os arquivos gerados estiverem desatualizados.

## Decisões e limites

- **Escopos mínimos** (`appsscript.json`):
  - `spreadsheets.currentonly`: só esta planilha;
  - `script.container.ui`: menu, janela e barra lateral;
  - `script.scriptapp`: gatilho;
  - `script.send_mail`: resumo para o próprio dono;
  - `userinfo.email`: preencher o e-mail na instalação.
- **App da Web:** "executar como: eu" e "acesso: somente eu". O dono precisa implantar sozinho, porque a documentação oficial não garante que a cópia leve a implantação.
- **Gatilho diário:** roda na conta de quem o criou, por isso cada cópia precisa de "Instalar ou reparar". Ele roda às 8h, numa hora que o Google escolhe entre 8h e 9h.
- **Cotas de conta gmail.com** (documentação oficial, 06/12/2026, sujeitas a mudança):
  - 100 destinatários de e-mail por dia;
  - 20 gatilhos por script;
  - 90 minutos por dia de execução de gatilhos;
  - 6 minutos por execução.
- **Telefone e datas** são gravados como texto, para não perder dígitos nem virar data automática. A leitura aceita mesmo assim `Date` e número vindos da planilha.
- **Gravações concorrentes** usam `LockService` (trava do documento).
- **Fora do MVP:** IA, API oficial do WhatsApp, vários usuários, PDF e integrações.

## Testes

```powershell
node --test tests/cadencia.test.js tests/apps-script.test.js
```

- `tests/cadencia.test.js`: regras puras da cadência.
- `tests/apps-script.test.js`: os `.gs` rodando numa planilha simulada em memória. Cobre:
  - instalação idempotente;
  - cadastro, cadência e interrupção;
  - "nunca perdido";
  - e-mail com `wa.me` em E.164;
  - ajustes e exclusão.

A simulação **não** cobre autorização, cota real, gatilho de verdade, implantação nem comportamento da barra lateral. Isso é o teste de instalação na conta real ([INSTALACAO.md](INSTALACAO.md)).
