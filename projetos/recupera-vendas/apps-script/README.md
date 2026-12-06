# Recupera Vendas — MVP em Google Apps Script

Esta é a versão real do Recupera Vendas. É uma planilha Google com um script vinculado, e cada empresário usa a própria cópia, na própria conta. Não há servidor, banco de dados nem API paga.

- **Instalação e tutorial:** [docs/INSTALACAO.md](docs/INSTALACAO.md)
- **Arquitetura, escopos e limites:** [docs/ARQUITETURA.md](docs/ARQUITETURA.md)
- **Código:** [src/](src/). Os arquivos com "GERADO" no topo saem de `tools/montar.js` a partir do protótipo; não edite esses arquivos direto.

**Estado em 06/12/2026:**

- Construído e testado só com uma planilha simulada: `node --test tests/cadencia.test.js tests/apps-script.test.js`, na pasta do projeto.
- **Ainda não rodou numa conta Google real.** Falta o teste de instalação de Marcos: copiar a planilha, autorizar, ligar o gatilho e implantar o app da Web.
- Nada foi implantado nem publicado.

**O que o MVP faz:**

- cadastro, edição e exclusão de orçamentos;
- painel com indicadores e "Prioridades de hoje";
- cadência de acompanhamento com mensagem pronta em `wa.me`;
- "Para revisar" depois do último contato, sem nunca marcar o orçamento como perdido sozinho;
- ajustes de prazos e mensagens;
- resumo diário por e-mail;
- menu de instalação na planilha;
- barra lateral no computador e app da Web opcional no celular.
