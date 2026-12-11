# Diagnóstico de prospecção — Sigma

Formulário de descoberta para preparar escopo e orçamento de uma ferramenta de prospecção. A página é pública, mas não deve ser indexada. As respostas são enviadas a uma planilha privada por um Web App do Google Apps Script; não são gravadas no repositório.

## Estado

Publicado em 11/12/2026. A autorização do proprietário foi concluída. Um envio pela página pública e outro envio anônimo apareceram na aba `Respostas` da planilha privada. Após a validação, as duas linhas de teste foram removidas; a aba ficou apenas com o cabeçalho. A primeira linha foi congelada e a aba vazia criada por padrão foi ocultada.

URL pública: `https://marcosdevweb.com.br/projetos/sigma-prospeccao/`.

## Arquivos

- `index.html`, `styles/main.css`, `scripts/main.js`: formulário público.
- `apps-script/Code.gs` e `apps-script/appsscript.json`: recebimento e armazenamento das respostas.
- `tests/formulario.test.js`: verificação de campos e contrato de envio.

O endpoint público do Apps Script está em `scripts/config.js`, que contém apenas a URL pública de implantação. Não colocar credenciais ou dados recebidos no Git. A planilha privada é `Sigma - Diagnostico de prospeccao` na conta do proprietário, com fuso `America/Sao_Paulo`.
