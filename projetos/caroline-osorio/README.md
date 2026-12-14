# Caroline Osório Doceria: a loja em miniatura

**Finalidade:** conceito para a série de Reels "como ficaria esse negócio com um site" (Formato 2). Não é o site oficial.
**Estado:** publicado em 14/12/2026 para Marcos revisar no celular, com `noindex`. Conceito, sem acordo com a loja.
**URL pública:** https://marcosdevweb.com.br/projetos/caroline-osorio/

## O que faz
- **Abertura:** uma caixa de presente rosa em 3D. Puxando (ou tocando) o laço, a tampa voa, os lados caem e viram a loja; as peças chegam uma a uma e o urso acena.
- **Loja:** dá para andar de um lado ao outro arrastando ou com as setas. Tocar numa peça faz ela balançar e o urso comentar.
- **Vitrine:** o vidro abre e a câmera se aproxima. Nove doces reais, três por prateleira.
- **Cada doce tem um jeito** (`scripts/jeitos.js`), discreto: a torta balança, o pudim treme, o brigadeiro rola, o macaron dá um pulinho, o brownie solta farelo, o bombom estala.
- **Marta Rocha:** abre em sete camadas com nome e fecha de novo.
- **Caixinha:** o doce cai na caixa rosa, o laço fecha e ela voa para o botão do topo. O pedido vai escrito para o WhatsApp da loja; quem envia é a pessoa.
- **Urso:** segue o toque com a cabeça, acena, comemora e dorme (parado por um tempo ou com a loja fechada).
- **Som:** feito pelo navegador (`scripts/som.js`), só depois do primeiro toque, com botão para desligar.
- `#direto` no endereço pula a abertura. `?hora=22` simula o horário (para testar a loja fechada).
- Com "reduzir movimento" ativado, a loja já aparece montada e nada se mexe.

## Os cantos
Tocar numa peça (ou nos botões de baixo) leva a câmera até ela e abre um painel.
- **Mesa:** "Para comer aqui": Bolo Pizza (uma fatia sai), Café pra Dois e Croissant Banoffe. Os dois últimos são servidos só na loja (`soLoja`) e não entram na caixinha.
- **Freezer:** três picolés recheados; uma mordida mostra o recheio.
- **Cozinha:** a história, de 2007 a 2026, com três fotos do Instagram da loja (produção, loja nova e prêmio). São fotos recentes; não achei fotos antigas.
- **Cerejeira:** festas e encomendas. "Ver o catálogo" abre uma janela com o catálogo do ateliê por abas (`CATALOGO` em `scripts/dados.js`): a pessoa marca os itens e o pedido de orçamento vai escrito para o WhatsApp do ateliê.

Movimento: cada doce faz um gesto curto ao chegar e para. Não há botão para repetir (pedido de Marcos em 13/12/2026).

## Arquivos
- `scripts/dados.js`: loja, doces, preços e camadas. `scripts/logica.js`: regras puras, testadas em `tests/logica.test.js` (`node --test`).
- `scripts/main.js`: cena 3D, câmera, urso, ficha e caixinha. `styles/main.css`.
- `assets/images/medidas.js` e os `.webp`: gerados por `C:\MarcosDev-Originais\caroline-osorio\preparar.py`. Não editar à mão.

## Fontes e o que é real
- Nomes, descrições e preços: cardápio público https://app.cardapioweb.com/costaosoriocomerciodevolosedoces, lido em 13/12/2026.
- Endereço e horário: Google Maps (nota 4,7 com 393 avaliações em 13/12/2026) e Instagram @lojacarolineosorio. WhatsApp da loja: https://bio.site/lojacarolineosorio.
- Mesa: destaque "Cardápio Loja" do Instagram (Café pra Dois R$ 89, Croissant Banoffe R$ 48), visto em 13/12/2026. História: Jornal do Comércio (GE2), outubro de 2026.
- Catálogo: PDF público "Catálogo 2026.2" do ateliê (link na bio), lido em 13/12/2026. Resumido: nem todos os tamanhos e sabores estão no site. Dados bancários do PDF ficaram de fora de propósito.
- Prêmio Sabores do Sul 2026: post da própria loja no Instagram.
- **Doces:** recortes feitos por IA a partir das fotos reais do cardápio. As camadas da Marta Rocha foram separadas por IA; a ordem segue a descrição da casa.
- **Loja em miniatura e urso:** criados por IA, inspirados nas fotos públicas da loja. Não são fotos do lugar.
- **Logo:** imagem oficial do cardápio público, recortada.
- Fotos originais e pedidos ao gerador: `C:\MarcosDev-Originais\caroline-osorio\`.

## Antes de publicar
- Trocar o WhatsApp por um número de teste se a página for aberta sem a loja saber.
- Pedir à Caroline o uso das fotos e do logo, e conferir os preços de novo.
- O `noindex` só sai se a loja adotar o site, no domínio dela.
