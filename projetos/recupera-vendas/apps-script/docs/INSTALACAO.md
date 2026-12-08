# Recupera Vendas — instalação

Este roteiro tem duas partes:

1. A preparação da **planilha-modelo**, feita uma vez só por Marcos.
2. O tutorial para o **empresário**, que faz a própria cópia.

Ele serve também para o teste de instalação cronometrado do plano aprovado em 06/12/2026.

> Telas, nomes de botões e avisos do Google mudam com o tempo. Este passo a passo foi conferido numa conta real em 06/12/2026. Revise de novo antes de distribuir, se tiver passado muito tempo.

---

## Parte A — Preparar a planilha-modelo (Marcos, uma vez)

Escolha um dos caminhos:

**Caminho 1 — colar no editor (sem instalar nada no computador)**

1. Crie uma planilha nova no Google Planilhas com o nome "Recupera Vendas".
2. Vá em **Extensões > Apps Script**.
3. No editor, crie um arquivo para cada item de `apps-script/src/` e cole o conteúdo:
   - os `.gs` são arquivos de script (Arquivos > + > Script), com o nome sem a extensão;
   - os `.html` são arquivos HTML (Arquivos > + > HTML), também sem a extensão.
4. Para colar o manifesto:
   - em **Configurações do projeto**, marque "Mostrar o arquivo de manifesto appsscript.json";
   - cole o conteúdo de `src/appsscript.json`.
5. Salve.

**Caminho 2 — clasp (linha de comando)**

```powershell
npm install -g @google/clasp
```

```powershell
clasp login
```

1. No [painel do Apps Script](https://script.google.com/home/usersettings), ative a "API do Google Apps Script".
2. Crie a planilha e abra **Extensões > Apps Script**. Em **Configurações do projeto**, copie o **ID do script**.
3. Na pasta `projetos/recupera-vendas/apps-script/`, copie `.clasp.json.exemplo` para `.clasp.json` e cole o ID do script. O `.clasp.json` não vai para o repositório.
4. Envie os arquivos:

```powershell
clasp push --force
```

Atalho testado em 06/12/2026: `clasp create-script --type sheets --title "Recupera Vendas" --rootDir src` cria a planilha e o script de uma vez, sem os passos 2 e 3. **Ele sobrescreve `src/appsscript.json` com o manifesto padrão** (fuso de Nova York, sem os escopos). Restaure o arquivo antes do push (`git checkout`, ou uma cópia guardada antes). O `--force` confirma o envio do manifesto.

**Nos dois caminhos, termine assim:**

1. Recarregue a planilha. O menu **Recupera Vendas** leva cerca de 10 segundos para aparecer (conferido em 06/12/2026).
2. Abra o menu **Recupera Vendas > Instalar ou reparar** e autorize (veja a Parte B, passo 3).
3. Teste:
   - **Abrir o painel** mostra o app numa janela do tamanho de um celular (há também "Abrir na barra lateral");
   - cadastre um orçamento fictício e use **Enviar o resumo agora**.
4. Apague os dados de teste antes de gerar o link de cópia: basta excluir as linhas das abas Orçamentos e Histórico de contatos e manter os cabeçalhos. **Apague também o valor de `email_notificacao` na aba Configurações**, porque com o link público ele fica visível. Não rode "Instalar" de novo no modelo depois disso. Na cópia, o "Instalar" detecta que é outra pessoa e preenche o e-mail do novo dono.
5. Para gerar o link de cópia, troque o final `/edit…` do endereço da planilha por `/copy`. **Antes, compartilhe a planilha-modelo como "Qualquer pessoa com o link: Leitor".** Sem isso, quem abre o link vê "Você precisa ter acesso" e o botão "Solicitar acesso" (visto no teste de 06/12/2026). Para testar com uma conta só, basta compartilhar com ela como Leitor. Quem abre esse link vê o botão "Fazer uma cópia". Confirmado em 06/12/2026: a tela de cópia do Google avisa que "o arquivo do Apps Script anexado também vai ser copiado". Cada cópia leva o código do momento em que foi feita; correções posteriores não chegam às cópias já existentes.

---

## Parte B — Tutorial para o empresário (cerca de 5 minutos, no computador)

**1. Faça a sua cópia**

- Abra o link que você recebeu e toque em **Fazer uma cópia**.
- A cópia fica no seu Google Drive. Só você tem acesso, e a Marcos Dev não vê os seus dados.

**2. Abra o menu Recupera Vendas**

- Na sua cópia, espere uns 10 segundos até aparecer o menu **Recupera Vendas** na barra de cima, **logo depois de "Ajuda"** (Arquivo · Editar · … · Ajuda · **Recupera Vendas**). No teste de 06/12/2026, Marcos não achou o menu sem essa indicação: incluir um print com o menu destacado na página da ferramenta.
- Toque em **Instalar ou reparar**.

**3. Autorize (uma vez)**

O Google pergunta se o script pode acessar a planilha, enviar e-mail em seu nome e rodar sozinho uma vez por dia. Essas permissões servem para:

- ler e gravar **esta** planilha (e nenhuma outra);
- enviar o resumo diário **para você**;
- ligar o lembrete diário.

Como o script é seu (está na sua cópia), o Google pode mostrar o aviso "O Google não verificou este app". Para seguir:

- toque em **Avançado**;
- depois, toque em **Acessar Recupera Vendas (não seguro)**.

Textos conferidos em 06/12/2026: "O Google não verificou este app", depois "Avançado" e "Acessar Recupera Vendas (não seguro)". O "desenvolvedor" que aparece no aviso é o seu próprio e-mail, porque o script está na sua cópia.

**4. Pronto**

- Aparece a mensagem "Pronto! O Recupera Vendas está instalado".
- Use **Recupera Vendas > Abrir o painel** para cadastrar orçamentos.
- No primeiro acesso, o painel pede o nome da sua empresa em **Ajustes**. O resumo diário vai para o e-mail da conta que instalou.

Conferido em 06/12/2026 com uma cópia nova numa segunda conta Google. Depois de autorizar, a instalação levou cerca de 10 segundos. O "Pronto!" mostrou o e-mail da conta de teste, e não o de quem criou o modelo. O painel abriu vazio, com o aviso para preencher o nome da empresa.

**5. (Opcional) App no celular**

O menu **Recupera Vendas** não aparece no app Planilhas do celular (conferido em 06/12/2026). Para usar no celular:

1. Em **Extensões > Apps Script**, toque em **Implantar > Nova implantação**.
2. Em "Tipo", escolha **App da Web**.
3. Em "Executar como", deixe **Eu**. Em "Quem pode acessar", deixe **Somente eu**.
4. Toque em **Implantar** e copie o endereço que termina em `/exec`. O menu **Recupera Vendas > Endereço do app no celular** também mostra esse endereço.
5. Abra o endereço no celular, logado na mesma conta Google.
6. No menu do navegador, toque em **Adicionar à tela inicial**.

Conferido em 06/12/2026: implantado como "Somente eu", o endereço `/exec` abriu o painel no celular, logado na mesma conta, e o cadastro funcionou.

Sem o app no celular, você continua recebendo o resumo diário por e-mail com o botão do WhatsApp de cada cliente. Para registrar que enviou, use o painel da planilha no computador.

---

## O que a ferramenta faz e não faz

- **Lembretes por cliente:** avisa quando retomar o contato, nos dias 2, 5 e 10 se você fizer cada contato em dia. Os prazos mudam em Ajustes.
- **WhatsApp:** abre a conversa com a mensagem pronta. **Você** envia; nada sai sozinho pelo WhatsApp.
- **Resumo diário:** chega por volta das 8h, só nos dias com retorno ou revisão. Contas Gmail comuns podem enviar até 100 e-mails por dia; o resumo usa 1.
- **Situação dos orçamentos:** nunca marca um orçamento como perdido sozinho. Depois do último acompanhamento, ele vai para "Para revisar" e você decide.
- **Seus dados:** ficam só na sua planilha. Para parar, use **Desligar o resumo diário** ou apague a cópia.

## Problemas comuns

| Sintoma | O que fazer |
| --- | --- |
| O menu Recupera Vendas não aparece | Recarregue a página e espere alguns segundos. No celular, use o endereço do app (passo 5). |
| "A aba Orçamentos não existe" | Rode **Recupera Vendas > Instalar ou reparar**. |
| O resumo não chega | Confira o e-mail e a opção "Resumo diário" em Ajustes e rode **Instalar ou reparar**. Ele não é enviado nos dias sem retorno. |
| O app do celular pede login | Entre com a mesma conta Google dona da planilha. O acesso é "Somente eu". |
