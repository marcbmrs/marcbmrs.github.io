# DR-0013: Site institucional interativo

Date: 2026-11-30
Status: publicação autorizada pelo titular em 2026-12-01
Scope: página inicial oficial (`index.html`)

## Decisão

A página inicial demonstra o serviço em vez de só descrevê-lo: simulador com o nome e o ramo do visitante, comparação antes e depois, site separado em camadas que o visitante abre deslizando para o lado, trabalhos reais e teste rápido que leva à Primeira Impressão Digital.

## Limites

- HTML, CSS e JavaScript próprios, sem biblioteca. Animações em `transform`, `opacity` e `clip-path`; respeito a movimento reduzido; conteúdo legível sem JavaScript.
- Home usa `styles/home.css`, `scripts/home.js` e `scripts/home-logic.js`. Páginas de serviço seguem em `styles/main.css`.
- Exemplos fictícios são identificados como ilustrativos. O tempo exibido é medido no aparelho do visitante.
- Trabalhos exibidos: somente projetos já públicos. Originais das capturas em `C:\MarcosDev-Originais\marcos-dev\images\`.
- As quebras de linha do H1 são fixas para evitar deslocamento na troca da fonte.

## Demonstrações reais

A pedido do titular, o celular do topo passou a abrir seis sites completos (`projetos/modelos-de-sites/`) que assumem o nome e a cor do visitante, em miniatura e em tela cheia. Empresas e pessoas são fictícias; fotos geradas por IA. Nome e cor ficam no navegador. Evitar `filter` e `mix-blend-mode` em fotos grandes: travavam a rolagem; preparar o efeito na própria imagem.

Antes e depois: três telas de um site antigo e de um site novo da mesma marcenaria fictícia, uma por pergunta do visitante; o novo abre em tela cheia. Site por dentro: carrossel lateral (preferência do titular, em vez de rolagem longa), com as camadas acompanhando o dedo.

## Verificação

`node --test tests/home-logic.test.js projetos/modelos-de-sites/tests/modelo-logic.test.js` e revisão visual em 320, 390, 900 e 1440 px.
