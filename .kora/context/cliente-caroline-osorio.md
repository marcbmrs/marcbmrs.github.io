# Caroline Osório Doceria Artesanal (conceito, Viamão)

Segundo negócio da série de Reels do Formato 2. Ideia escolhida por Marcos em 13/12/2026: **a loja em miniatura**, uma casinha de boneca com o urso de guia. Código: `projetos/caroline-osorio/`. Originais: `C:\MarcosDev-Originais\caroline-osorio\`.

## Fatos (lidos em 13/12/2026)
- Av. Sen. Salgado Filho, 8145, Jardim Krahe, Viamão. Todos os dias, 10h às 20h. Google: 4,7 com 393 avaliações, sem site cadastrado.
- WhatsApp da loja (pronta entrega) e do ateliê (encomendas) são números diferentes: ver https://bio.site/lojacarolineosorio.
- Preços e produtos: https://app.cardapioweb.com/costaosoriocomerciodevolosedoces. História: Jornal do Comércio, GE2, outubro de 2026.
- Slogan: "Doce em todos os sentidos". Loja com cheiro de baunilha.
- Loja real (fotos do Google): letreiro marrom com moldura de flores, vitrines de vidro, cadeiras rosa, cerejeira, cozinha de brinquedo no espaço kids, formas e colheres penduradas na parede.
- Prêmio: Melhor Bolo e Melhor Doce de Viamão, Revista Sabores do Sul 2026 (post da loja com os troféus, Instagram). Apareceu no Masbah!, do SBT RS, em 14/11/2026.
- Brunch aos sábados e domingos. Encomendas de Natal até 21/12. Tom da marca: gaúcho e bem-humorado ("Mas bah, tchê").

## Comportamento previsto
- Abertura: caixa rosa fechada com laço; o laço solta, os lados caem e a loja se monta de dentro para fora.
- Urso: guia; olha para onde a pessoa toca, aponta, reage ao doce escolhido.
- Cantos: vitrine (Marta Rocha em camadas, fatias), mesa (bolo pizza), freezer (picolé que quebra com som), cozinha (cupcakes e a história), cerejeira (encomendas e eventos).
- Sacola: caixa rosa; o doce cai com peso, a tampa fecha, o laço aperta e o pedido vai para o WhatsApp.
- Produtos com foto real recortada; cenário em miniatura. Som só depois do toque e com botão de desligar. "Reduzir movimento" mostra tudo parado.

## Registro de atividades
- 13/12/2026: pesquisa e plano dos movimentos. Codex: não iniciar o visual sem a aprovação de Marcos; manter o aviso de conceito, não oficial; não publicar sem pedido dele.
- 13/12/2026: Marcos aprovou o plano e pediu para começar pela abertura e pela vitrine.
- 13/12/2026: abertura (caixa 3D que vira a loja) e vitrine com 9 doces reais, jeito próprio de cada doce, Marta Rocha em 7 camadas, caixinha e pedido no WhatsApp. Testes 7/7; conferido em 1440, 390 e 320 px. Codex: ler o README; imagens e `medidas.js` saem de `C:\MarcosDev-Originais\caroline-osorio\preparar.py`; faltam mesa, freezer, cozinha e cerejeira.
- 13/12/2026: quatro cantos prontos (mesa, freezer, cozinha, cerejeira) e movimentos reduzidos; botão "Mexe de novo" removido. Pedido de Marcos: não exagerar nas mexidas. Codex: um gesto curto por doce, sem repetição; itens `soLoja` não entram na caixinha; testes 9/9.
- 13/12/2026: pontos pulsando marcam as peças visitáveis e a vitrine ganhou a dica "Toca num doce". Pedido de Marcos: sinalizar o que é interativo. Codex: toda peça ou área tocável nova precisa de um sinal visível.
- 13/12/2026: história com 3 fotos do Instagram da loja e catálogo de encomendas em janela (abas, marcar itens, orçamento no WhatsApp do ateliê). Corrigido: `onclick` que devolvia `false` cancelava cliques dentro das janelas, inclusive o link do WhatsApp. Codex: em `dialog.onclick`, usar `if (...) fechar()`, nunca `cond && fechar()`; não pôr dados bancários do catálogo no site. Testes 11/11.
- 14/12/2026: Marcos achou as fotos dos produtos feias (cortadas ao meio, soltas no ar) e escolheu o estilo "foto de catálogo": doce inteiro em pratinho branco de borda dourada. Decidiu ampliar para o cardápio todo. Feito: inventário de 147 itens (`inventario.json`), cardápio completo no site (`scripts/cardapio.js`, gerado por `cardapio.py`) e 138 fotos sendo refeitas em lotes (`codex/lotes.sh`, conversão por `fotos.py`). Codex: novas fotos sempre nesse estilo, editando a foto real; `PRODUTOS` agora é o cardápio inteiro mais `DESTAQUES`.
- 14/12/2026: as 140 fotos de produto estão no estilo de catálogo; Combo Perfeito e café expresso refeitos sem marcas de terceiros (pedido de Marcos; ele manteve a caixa kraft). Testes 13/13. Codex: fotos novas entram como `codex/lote-NN/` e são convertidas por `fotos.py`; `lotes.sh` só enxerga os lotes que existem quando começa; nunca deixar marca de terceiros nas fotos.
- 14/12/2026: publicado em https://marcosdevweb.com.br/projetos/caroline-osorio/ a pedido de Marcos, para ele revisar no celular; `noindex`, WhatsApp reais da loja e do ateliê. Codex: não divulgar o link sem Marcos decidir; se a loja reclamar, tirar a página.
- 14/12/2026: voltar simplificado a pedido de Marcos: "Ver a loja", Esc ou toque no espaço vazio (palco ou cardápio) levam direto à loja; toque fora do doce fecha a ficha. Corrigido: o cardápio sobrescrevia `docesEl` e escondia doces da vitrine. Codex: a origem do doce vem de `elDe(id)`; não gravar botões do cardápio em `docesEl`.
- 14/12/2026: a pedido de Marcos, tocar na vitrine, na mesa ou no freezer abre direto o cardápio completo (doces, salgados, picolés); a visão aproximada da vitrine saiu do caminho. História e Festas seguem com painel próprio. Codex: mapa `ABRE` em `scripts/main.js`.
- 14/12/2026: sugestão de encomenda em Festas (pedido de Marcos): pessoas, tipo de festa e docinhos geram torta, docinhos e doces finos com preço "a partir de" do catálogo e mensagem pronta para o ateliê. Regra por pessoa (1 fatia, 4 docinhos, 2 doces finos) é hipótese de trabalho, avisada na tela. Codex: números em `SUGESTAO` (`scripts/dados.js`), regra em `Logica.sugestao`; testes 16/16.
- 14/12/2026: otimização para celular (pedido de Marcos): miniaturas de 320 px em `assets/images/mini/` para grade, vitrine e caixinha; cardápio em duas colunas com filtros que centralizam, deslize lateral entre categorias, quantidade no próprio cartão e barra "Ver a caixinha"; laço de animação parado quando a cena está coberta ou imóvel; arrasto da loja com embalo; sem paralaxe no toque. Codex: `fotos.py` gera as miniaturas; teste exige a miniatura de todo produto com foto; 16/16.
- 14/12/2026: Festas e sugestão redesenhadas (Marcos achou o painel feio e a sugestão simples demais): painel com trilho de cartões do ateliê (foto e "a partir de"), convite com o urso e selos; sugestão em três blocos numerados com régua de pessoas, cartões de tipo com ícone, chave de docinhos e resultado escuro com fotos, total e valor por pessoa. Codex: cartões em `ATELIE` (`scripts/dados.js`); testes 17/17.
- 14/12/2026: "Como tudo começou" redesenhado (pedido de Marcos): cinco capítulos em cartões deslizantes com foto, ano e título; faixa de anos que acompanha o cartão do centro; três números da casa (19 anos, 50 lugares, mais de 60 tipos de doces por dia). 2007 e 2019 não têm foto real: usam ilustração (cupcake do cardápio e a mesinha da miniatura). Valores em reais ganharam ponto de milhar. Codex: `HISTORIA` e `NUMEROS` em `scripts/dados.js`; testes 18/18.
- 14/12/2026: bolinhas ganharam rótulo (Doces, Salgados e cafés, Gelados, História, Festas) e aparecem junto com cada peça já na abertura, a pedido de Marcos. Codex: textos em `ROTULOS` (`scripts/main.js`); a bolinha só recebe toque depois que a loja termina de montar.
