# Astro Burger (prospecção, Viamão)

Hamburgueria com lanches inspirados nos 12 signos. Conceito de site feito para a série de Reels do Formato 2.

- Projeto: `projetos/astro-burger/` (ver o README). Originais: `C:\MarcosDev-Originais\astro-burger\`.
- Decisões de Marcos em 13/12/2026: direção "roda dos signos"; usar os lanches reais deles, o mais fiel possível; abertura com astrologia; fazer sem pedir autorização antes e marcar o negócio ao postar. Segundo Marcos, os donos são tranquilos.
- Eles já têm cardápio online na Brendi. O site não o substitui: o botão "Pedir" leva para lá.

## Registro de atividades
- 13/12/2026: protótipo local com abertura, roda e camadas do Sagitariano. Codex: ler o README antes de editar; não alterar `scripts/camadas.js` à mão (é gerado por `preparar.py`); não publicar sem pedido de Marcos.
- 13/12/2026: camadas dos 12 lanches, versão própria para computador, seções, avaliações do Google, SEO local e animações. Marcos quer computador e celular com a mesma força, porque o Reel mostra os dois juntos. Codex: encaixe das camadas em `C:\MarcosDev-Originais\astro-burger\encaixar.py` e `preparar.py`; manter "uma das mais bem avaliadas", nunca "a melhor".
- 13/12/2026: sacola com animação de cometa, pedido pronto pelo WhatsApp e 8 acompanhamentos reais. Pedido de Marcos, para donos de hamburgueria verem que o site pode levar ao WhatsApp. Codex: regras em `scripts/logica.js` (`total`, `textoPedido`), tela em `scripts/sacola.js`; se mudar preço ou item, mexer só em `scripts/dados.js`.
- 13/12/2026: Reel do Formato 2 montado (40,7 s), com capa e legenda, aguardando aprovação e postagem por Marcos. Codex: entrega em `C:\MarcosDev-Originais\conteudos\astro-burger\entrega\`; para mudar texto, tempo ou som, editar `gerar.mjs` nessa pasta e renderizar `reel/`; não gerar a narração de novo sem Marcos aprovar texto e custo; manter o aviso de que é conceito.
- 13/12/2026: no Reel, a roleta foi para o lado de Marcos, na altura do olhar, a pedido dele. Há duas versões: `reel-astro-burger.mp4` (sem música, para usar a do Instagram) e `reel-astro-burger-com-musica.mp4` (trilha original). Codex: a trilha e a mistura saem de `trilha.py`, depois de renderizar `trabalho/bruto.mp4`; não embutir música comercial no arquivo.
- 13/12/2026: Marcos informou que postou o Reel.
- 13/12/2026: Story narrado (51 s) explicando o site inteiro, para Marcos postar mencionando a casa. Narração nova: 334 créditos, texto aprovado por ele. Codex: arquivos em `C:\MarcosDev-Originais\conteudos\astro-burger-story\` (`gerar.mjs`, `entrega/`); cenas novas do gravador em `conteudos/astro-burger/trabalho/telas.mjs` (elementos, entrega, avalia, fim); não gerar narração de novo sem aprovação.
- 14/12/2026: site publicado em https://marcosdevweb.com.br/projetos/astro-burger/ a pedido de Marcos, com o WhatsApp real da casa (decisão dele) e `noindex`. Codex: se a casa reclamar, trocar o número em `scripts/dados.js` ou tirar a página; não remover o aviso de conceito.
