# Sonserina · A terceira batida

Site interativo curto da Marcos Dev, da linha **Marca que Ganha Vida** ([DR-0019](../../.kora/decisions/DR-0019-marca-que-ganha-vida.md)). Conceito independente de fã, sem vínculo oficial com a HBO ou a Warner Bros. Feito para apoiar um Reel.

- **Estado em 31/12/2026:** publicado a pedido de Marcos. A página traz `noindex, nofollow`: só chega quem tem o link.
- **URL pública:** `https://marcosdevweb.com.br/projetos/sonserina/`
- **Prévia local:** `python -m http.server 8765` na raiz do repositório e abrir `http://127.0.0.1:8765/projetos/sonserina/`.

## Ideia

A parede de pedra bate um ritmo e a pessoa repete tocando na gema. São três rodadas. Na terceira, a última batida vem de dentro, a porta abre em vídeo e aparece a sala embaixo do lago.

- O jogo compara a proporção entre as batidas, então repetir mais rápido ou mais devagar também vale. Bater tudo igual não abre nenhuma rodada.
- Depois de dois erros aparece o desenho das pausas. Depois de três, “Entrar assim mesmo”.
- O vídeo da porta é a cena gerada em 26/12/2026 (ElevenLabs), recomprimida para 1 MB. Se falhar, travar ou for bloqueado, a sala abre do mesmo jeito.
- O roteiro do Reel de 26/12 fala em “tocar duas vezes no olho da serpente”. A mecânica mudou para o jogo de ritmo a pedido de Marcos, e o Reel aprovado em 31/12/2026 já usa o jogo novo.

## Arquivos

`scripts/jogo.js` guarda as regras puras, `scripts/main.js` a tela e `styles/casa.css` a identidade da casa. `scripts/base.js` e `styles/base.css` são iguais em Sonserina, Corvinal e Grifinória: uma mudança neles deve ir para as três. O som é sintetizado no aparelho e só começa depois de um toque. Nada é gravado nem enviado.

## Verificações (31/12/2026)

4 testes de lógica e 43 verificações de navegador, todos aprovados, no Chrome em emulação, em 320 × 568, 390 × 844, 768 × 1024, 900 × 700 e 1440 × 900, e também com movimento reduzido. Testes de lógica: `node --test tests/*.test.js`.

## Pendências

- Testar em celular físico: som, toque e compartilhar.
- Contraste dos textos sobre a imagem avaliado só visualmente.
- O painel “Quem criou este lugar?” só aponta para a Lufa-Lufa. Incluir Corvinal e Grifinória quando forem publicadas.
