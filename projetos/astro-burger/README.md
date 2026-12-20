# Astro Burger: conceito de site

**Finalidade:** conceito para a série de Reels "como ficaria esse negócio com um site" (Formato 2). Não é o site oficial.
**Estado:** publicado em 14/12/2026, a pedido de Marcos, com `noindex`. Conceito, sem acordo com a casa.
**URL pública:** https://marcosdevweb.com.br/projetos/astro-burger/

## O que faz
- Abertura: céu em rotação, roda do zodíaco acendendo signo a signo e o lanche surgindo como um eclipse.
- Roda dos signos: gira com o dedo, com toque no signo ou com as setas do teclado. Começa no signo do dia.
- "Ver o meu hambúrguer": os 12 lanches abrem em camadas e fecham de novo.
- Sacola (`scripts/sacola.js`): o lanche ou acompanhamento voa como cometa até a sacola. Os itens ficam guardados no navegador.
- Montar o lanche (`scripts/montar.js`, publicado em 20/12/2026): todo lanche passa pela tela de carne, ponto, até 10 extras (25 opções em quatro elementos), troca de queijo e porção. Cada extra entra em órbita. Dá para mudar depois, na sacola. Frango e vegetariano vão como bem passados.
- Opções e preços: `scripts/montagem.js`, copiados do cardápio público da Brendi em 20/12/2026, com o nome exato deles no campo `brendi`. Se eles mudarem preço ou item, mudar só ali. Batata sorriso como porção ficou fora porque estava em falta.
- Etapas do pedido (`scripts/etapas.js`, publicado em 20/12/2026): sacola, pagamento e entrega. Com itens na sacola, todo botão de WhatsApp passa antes por elas.
- Pagamento, como na Brendi: online (Pix e crédito) ou ao receber (crédito, débito, dinheiro com troco e vale-refeição Alelo ou Sodexo). O site só informa a escolha; não cobra nada.
- Entrega: o CEP é opcional e preenche rua, bairro e cidade pela ViaCEP (o CEP digitado é enviado a esse serviço). Se a busca falhar, a pessoa escreve. O endereço não é guardado.
- WhatsApp: `WHATSAPP` em `scripts/dados.js` é o número público da casa. O site só abre a conversa com o texto pronto; quem envia é a pessoa.
- Acompanhamentos: 8 itens reais do cardápio, com preço de 13/12/2026. As fotos são da casa, recortadas com IA (a parte de baixo da embalagem da batata palito foi completada). Originais e script: `C:\MarcosDev-Originais\astro-burger\acompanhamentos.py`.
- Computador (a partir de 900 px): roda inteira com o lanche no centro. Celular: arco da roda embaixo. Tablet: coluna central.
- Seções: os 12 lanches por elemento, entrega e retirada, avaliações e endereço. "Aberto/Abre" é calculado pelo horário.
- Animações das seções (`scripts/animacoes.js`): meteoros com a cor do elemento, lanches caindo, linha da entrega e 397 estrelas formando a nota. Com "reduzir movimento" ativado, a página fica parada e completa.
- Avaliações: janela com nota, distribuição, uma frase curta e link para o Google. Os números são fixos (13/12/2026); para atualizar sozinho, é preciso a API oficial do Google.
- `#direto` no endereço pula a abertura.

## Arquivos
- `scripts/dados.js`: signos, preços, ingredientes e constelações.
- `scripts/logica.js`: regras puras, testadas em `tests/logica.test.js` (`node --test tests/*.test.js`).
- `scripts/camadas.js`: gerado por `C:\MarcosDev-Originais\astro-burger\preparar.py`.
- `assets/images/extras/`: miniaturas dos recortes das camadas. `frango.webp` foi gerado por IA e `pimenta.webp` é o molho barbecue recolorido; trocar por foto real se a casa enviar.
- `scripts/etapas.js`: telas de pagamento e entrega. Ao mudar CSS ou JS com `?v=`, subir o número no `index.html`.
- `scripts/main.js`, `scripts/glifos.js`, `styles/main.css`.

## Fontes e o que é real
- Nomes, preços, ingredientes e fotos: cardápio público https://menu.brendi.com.br/o-astro-burger, lido em 13/12/2026.
- Fotos originais, pedidos ao Codex e relatórios: `C:\MarcosDev-Originais\astro-burger\`.
- Os recortes e as camadas são **edições por IA a partir das fotos reais**; partes escondidas na foto foram completadas. Menos fiel: Escorpiano.
- Logo: imagem oficial do cardápio público, com o fundo removido.
- Endereço, horário e entrega: cardápio público. Nota e avaliações: Google Maps, 13/12/2026 (388 de 397 com 5 estrelas).
- Texto "uma das mais bem avaliadas": não trocar por "a melhor avaliada". Em 13/12/2026 havia outro lugar em Viamão com 5,0 e 779 avaliações.
- As constelações são desenhos simplificados.

## Publicado: o que vigiar
- O WhatsApp é o número real da casa, por decisão de Marcos em 14/12/2026: quem monta a sacola manda pedido de verdade para eles. Se a casa pedir, trocar `WHATSAPP` em `scripts/dados.js` ou tirar a página do ar.
- Preços e itens foram conferidos em 20/12/2026 e não se atualizam sozinhos.
- O `noindex` só sai se a Astro Burger adotar o site, no domínio dela. Fotos e logo são deles: pedir o uso se o site for adotado.


