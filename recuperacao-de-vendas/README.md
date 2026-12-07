# Recuperação de Vendas — página de distribuição

Página do site oficial para onde aponta o link "Recuperação de Vendas" da bio do @marcosdevrs. Ela apresenta a ferramenta gratuita **Recupera Vendas** (protótipo e MVP em `projetos/recupera-vendas/`), mostra o vídeo do passo a passo e entrega o link para a pessoa fazer a própria cópia da planilha.

## Estado

Página criada em 07/12/2026 e ainda **não publicada**. Ela tem `noindex` e não está no `sitemap.xml`.

O visual segue a prévia mostrada no fim dos 10 Reels de teste: título "Recuperação de Vendas", vídeo do passo a passo e o botão "Quero a ferramenta grátis".

## Antes de publicar

1. **Link da cópia:**
   - Compartilhe a planilha-modelo como "Qualquer pessoa com o link: Leitor".
   - Coloque o link terminado em `/copy` em `data-link-copia`, no `<body>` do `index.html`.
   - Só um link `https://docs.google.com/spreadsheets/d/<id>/copy` é aceito. Enquanto o campo estiver vazio, o botão fica desativado, com um aviso.
2. **Vídeo:**
   - Grave o vídeo seguindo `projetos/recupera-vendas/docs/roteiro-video-instalacao.md`.
   - Suba no YouTube como "Não listado" ou "Público".
   - Coloque o ID de 11 caracteres em `data-video-youtube`.
   - O YouTube (`youtube-nocookie.com`) só carrega depois que a pessoa toca para assistir.
   - Se o vídeo for publicado, avaliar a menção ao YouTube na política de privacidade.
3. **Indexação:** decidir se a página entra no Google. Se entrar, trocar `noindex,follow` por `index,follow` e incluir a URL no `sitemap.xml`.
4. Conferir no celular e no computador.

## Arquivos

- `index.html`: página com os textos. A ordem é:
  - título;
  - vídeo;
  - como funciona;
  - do que você precisa (inclui o aviso "O Google não verificou este app");
  - pegar a cópia;
  - dúvidas;
  - contato.
- `styles/main.css`: complementa `../styles/main.css`, que traz o cabeçalho, os botões e o rodapé do site.
- `scripts/main.js`: ativa o botão da cópia e o vídeo quando estiverem configurados.
- Imagem: `../assets/images/recupera-vendas-painel-{390w,780w}.{avif,webp}`. É a tela do protótipo, com dados fictícios. A original fica em `C:\MarcosDev-Originais\marcos-dev\images\recuperacao-de-vendas\`.

## Movimento e interação

Pensado primeiro para o celular e sem bibliotecas: só CSS e cerca de 7 KB de JS. A página inteira pesa cerca de 112 KB, sem contar as fontes do Google.

- **Topo:** os textos entram em sequência. O celular flutua e mostra três avisos em ciclo: e-mail das 8h, mensagem pronta e venda fechada.
- **Simulador "Experimente aqui":**
  - "Retomar contato" digita a mensagem do protótipo;
  - depois vêm os botões "Enviei a mensagem" (próximo lembrete em 3 dias) e "Fechou negócio";
  - usa dados fictícios, com aviso no próprio cartão.
- **Ao rolar a página:**
  - os blocos aparecem conforme a pessoa rola (`IntersectionObserver`);
  - no celular, os passos ficam numa linha do tempo que se preenche durante a rolagem (`animation-timeline`, quando o navegador suporta);
  - as perguntas abrem com transição (`::details-content`, quando o navegador suporta).
- **Barra fixa (só no celular):** "Quero grátis" aparece depois do topo. Ela some na seção de pegar a cópia e enquanto o aviso de cookies estiver aberto.
- **Movimento reduzido:** com `prefers-reduced-motion`, tudo fica parado e visível. O teste fica em `tests/recuperacao-de-vendas.test.js`.

## Cuidados com o texto

- Não afirma resultado, cliente nem vendas recuperadas.
- Os fatos da página vêm do código e da instalação conferida em 06/12/2026:
  - o 1º lembrete vem 2 dias depois;
  - o e-mail chega por volta das 8h, só nos dias com retorno;
  - os prazos e as mensagens mudam em Ajustes;
  - o menu não aparece no app Planilhas do celular.
- **Nome:** o link e a página usam "Recuperação de Vendas" (o assunto). A ferramenta continua se chamando "Recupera Vendas" (o produto).

URL pública esperada: https://marcosdevweb.com.br/recuperacao-de-vendas/
