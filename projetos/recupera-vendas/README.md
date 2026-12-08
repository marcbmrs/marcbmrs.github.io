# Recupera Vendas — protótipo

Ferramenta gratuita da Marcos Dev para o pequeno empresário não esquecer orçamentos enviados. Ela lembra quando retomar o contato e deixa a mensagem pronta para o WhatsApp. A regra do projeto é: "o produto gratuito não é o negócio, é o marketing do negócio". Ele não deve virar SaaS nem consumir semanas.

## Finalidade e estado

- **Para que serve agora:**
  - protótipo mobile das 4 telas (Início, Cadastrar, Orçamentos e Ajustes);
  - gravação do Reels do @marcosdevrs, na linha de conteúdo "Automações".
- **Diferença do Anotado** (`projetos/anotado/`): o Anotado organiza o pedido que chega, do pedido até a entrega. O Recupera Vendas cuida do orçamento já enviado e sem resposta, do envio até o fechamento. Ele também não agenda horários (Marcar Hora), não lê o sistema da loja (MVB) e não tem nada de estudo (C de Certo).
- **Estado:** plano aprovado por Marcos em 06/12/2026; no mesmo dia foram construídos o protótipo e o MVP em Apps Script (`apps-script/`, ver o [README do MVP](apps-script/README.md)). Nada foi publicado nem implantado, e a página tem `noindex`.
- **Ainda não existe:**
  - o teste de instalação na conta Google de Marcos (o MVP só rodou numa planilha simulada);
  - a página de distribuição.

URL pública esperada, quando publicada: https://marcosdevweb.com.br/projetos/recupera-vendas/. O endereço marcbmrs.github.io redireciona para ela.

## Cadência (regras testadas em `tests/cadencia.test.js`)

- **Dia 0:** orçamento cadastrado.
- **Acompanhamentos:** o 1º vem 2 dias depois do envio, o 2º 3 dias depois do 1º contato e o último 5 dias depois do 2º. Com os contatos feitos em dia, isso cai nos dias 2, 5 e 10.
- **Prazos:** são configuráveis e contam a partir do contato **efetivamente registrado**, não da data prevista.
- **Registro de contato:** só vale quando o dono toca em "Enviei a mensagem". Abrir o link do WhatsApp não conta como contato.
- **Venda fechada ou recusa:** encerra os lembretes. Arquivar também.
- **Depois do último acompanhamento:** o orçamento vai para **"Para revisar"**. O dono decide se fechou, se o cliente recusou, se arquiva ou se tenta de novo em 7 dias. **Nada é marcado como perdido automaticamente**, nem com o passar do tempo.
- **Editar:** muda os dados do orçamento, mas não a cadência.
- **Conversão:** fechados ÷ (fechados + recusados + arquivados), mostrando essa base na tela.
- **Link `wa.me`:** usa o telefone em E.164 só com dígitos. Na demonstração, o link vai **sem número**, para não chamar ninguém de verdade.

## Limites declarados

- **Dados fictícios:** a Marcenaria Nó de Pinho, os clientes, os telefones e os valores são fictícios. A faixa "Demonstração · negócio e dados fictícios" fica sempre visível.
- **Sem envio de dados:** tudo fica só no navegador (`localStorage`). Não há servidor nem conta, e nenhum WhatsApp ou e-mail é enviado. O e-mail diário aparece apenas como prévia.
- **Controles exclusivos da demonstração** (ficam em Ajustes): "Avançar 1 dia", "Ver o e-mail de hoje" e "Recomeçar com os dados de exemplo".
- **Sem números inventados:** não afirma resultado, cliente real nem vendas recuperadas.

## Arquivos principais

- `index.html`: página única. No celular, mostra o app em tela cheia. No computador, mostra um texto explicativo ao lado do app, em moldura de celular.
- `styles/main.css`:
  - identidade Marcos Dev (navy `#0B1F3A`, azul `#2563EB`, verde-água `#14B8A6`, fundo `#F8FAFC`, Manrope e Inter);
  - respeita `prefers-reduced-motion`.
- `scripts/cadencia.js`: regras puras, sem DOM, no formato UMD. O mesmo arquivo vai ser usado no Apps Script (V8). Os campos seguem as colunas planejadas para a aba Orçamentos: `id, cliente, telefone, descricao, valor, data_cadastro, status, proximo_contato, ultimo_contato, total_tentativas, data_fechamento`.
- `scripts/main.js`: interface e folhas (diálogos). Não sabe onde os dados moram: chama o armazém.
- `scripts/armazem-local.js`: armazém do protótipo (`localStorage` com dados fictícios). No Apps Script, o mesmo contrato é atendido por `apps-script/src/Scripts.html`.
- `apps-script/`: MVP real (planilha + Apps Script). Os arquivos de interface e a cadência são gerados do protótipo por `apps-script/tools/montar.js`. Ver `apps-script/docs/ARQUITETURA.md`.
- `tests/apps-script.test.js`: 13 testes do backend Apps Script numa planilha simulada, cobrindo:
  - instalação idempotente e gatilho único;
  - cadastro, cadência e interrupção;
  - "nunca perdido";
  - e-mail com `wa.me` em E.164;
  - ajustes, edição e exclusão;
  - arquivos gerados atualizados.
- `tests/cadencia.test.js`: 17 testes da cadência, cobrindo:
  - prazos e recálculo;
  - interrupção dos lembretes;
  - "nunca perdido automaticamente";
  - prioridades e indicadores;
  - mensagens, `wa.me` e validação.
- `assets/icons/recupera-vendas-icone.svg`: ícone e favicon.

Imagens-fonte e capturas para o Reels: `C:\MarcosDev-Originais\recupera-vendas\images\` (fora do repositório).

## Como testar

```powershell
node --test tests/cadencia.test.js tests/apps-script.test.js
```

Depois de mudar `index.html`, `styles/main.css`, `scripts/main.js` ou `scripts/cadencia.js`, regenere os arquivos do Apps Script:

```powershell
node apps-script/tools/montar.js
```

Para ver a página localmente, sirva a raiz do repositório (por exemplo, `python -m http.server 8080`) e abra `http://localhost:8080/projetos/recupera-vendas/`.

## Próximos passos (plano aprovado em 06/12/2026)

1. **Teste de instalação na conta Google de Marcos** (feito por ele, cronometrado):
   - copiar a planilha;
   - autorizar o script;
   - ligar o gatilho diário;
   - implantar o web app.

   Esse teste decide se o app no celular entra no MVP ou se o MVP fica com menu na planilha e e-mail diário com links do WhatsApp.
2. **MVP em `apps-script/`:** feito em 06/12/2026 e testado só na planilha simulada. Depois do teste real, corrigir o que falhar e os trechos **[conferir no teste]** de `apps-script/docs/INSTALACAO.md`.
3. **Antes de divulgar:**
   - conferir o nome "Recupera Vendas" (INPI e concorrentes);
   - conferir se "Marcenaria Nó de Pinho" coincide com um negócio real;
   - definir quem envia o link a quem comentar RECUPERAR.

Limites do Apps Script conferidos na documentação oficial em 06/12/2026 (podem mudar sem aviso):

- 100 destinatários de e-mail por dia em conta gmail.com;
- 20 gatilhos por script;
- 90 minutos por dia de execução de gatilhos;
- gatilho diário roda dentro da hora escolhida.

A documentação não garante que copiar a planilha leve os gatilhos ou o web app.
