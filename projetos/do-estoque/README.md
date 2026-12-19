# Do Estoque Atacado: abre o estoque (conceito)

## Finalidade e estado

Conceito de site, não oficial, feito pela Marcos Dev para a Do Estoque Atacado, loja de utilidades e bazar em Esteio/RS. Direção escolhida por Marcos em 18/12/2026: **o galpão**. Publicado em 19/12/2026 como demonstração da Marcos Dev, a pedido de Marcos. Não foi encomendado pela loja. Tem `noindex` e aviso de conceito.

URL pública: https://marcosdevweb.com.br/projetos/do-estoque/

## Direção de comunicação

- Dor que resolve: o cliente não tem um lugar para ver as ofertas de hoje, o preço e até quando valem.
- Visual: preto, dourado e branco da marca. Neon só na prateleira de ofertas.
- Animação de assinatura: o portão de aço com a logo sobe e o neon acende.

## O que a página faz

- **Portão**: arrastar para cima ou tocar em "Abrir o estoque". Aparece uma vez por sessão; o rodapé tem "Fechar o portão e abrir de novo".
- **Ofertas de hoje**: seis produtos na prateleira de neon, com preço e prazo. Passou do dia (`ate`), o produto sai sozinho; "Ver as ofertas vencendo", no rodapé, mostra isso. Com mais de seis ofertas, aparece "Ver as N ofertas".
- **Informações de atacado**: regras no topo (sem CNPJ, sem compra mínima, até 2x sem juros); preço de cada peça nos kits (`un`); economia na ficha e na lista, só onde o post mostrou o preço antigo (`de`); "Ir até a loja" fixo no topo, com horário de hoje, rota e pagamento; "Pra revender?" leva o lojista ao canal dele.
- **Corredores**: tocar numa placa faz a página andar até o corredor, virar e mostrar os produtos do setor. Tocar na tela pula a caminhada. Links diretos: `#corredor-cozinha`, `#corredor-decoracao`, `#corredor-casa`, `#corredor-natal`, `#corredor-pet`, `#corredor-ferramentas`.
- **Dentro do corredor**: tipos de produto (Mesa, Panelas e forno...) e ordem por preço ou nome.
- **Ver os N produtos**: o catálogo inteiro na mesma tela da busca, com os mesmos filtros.
- **O que tu procura?**: a busca do conceito, no lugar de um filtro comum. Enquanto a pessoa digita, a palavra se completa em cinza (Tab ou seta para a direita aceita) e aparecem corredores e produtos; a prateleira muda junto. Ao tocar em "Trazer", numa sugestão ou numa etiqueta, a empilhadeira larga o palete com o resultado (1,9 s; não bloqueia, qualquer toque encerra). Aceita falta de acento, plural, apelido ("cachorro", "café") e pequeno erro de digitação. A plaquinha no produto leva até ele no corredor. Sem resultado, o palete volta vazio e oferece a mensagem pronta.
- **Etiquetas (filtros)**: Em oferta, Até R$ 10, 20 ou 50 (só itens com preço), Pra presente e os corredores; com um corredor ligado, aparecem os tipos dele. Somam entre si; um corredor, um tipo e uma faixa de preço por vez.
- **Minha caixa**: tocar no + faz a caixa subir e o produto cair dentro. Ela soma os preços e a economia e fica guardada no aparelho. "Fechar a caixa" fecha as abas, passa a fita e cola a etiqueta com o total; aí aparece "Enviar no WhatsApp", sem destinatário (`LOJA.whatsapp` vazio de propósito).
- `?data=2026-12-20` simula outro dia. Depois de 20/12/2026 o conceito volta sozinho para 18/12, para não ficar vazio (`DIA_DO_CONCEITO`), e avisa: "Exemplo com as ofertas de 18/12". O neon deixa de dizer "de hoje" e os prazos mostram a data.

## Arquivos principais

- `scripts/dados.js`: loja, horários, setores e produtos. Para trocar preço ou validade, mexer só aqui.
- Na busca, `APELIDOS` (outros jeitos de pedir) e `PRESENTES` (escolha da Marcos Dev) também ficam em `scripts/dados.js`.
- `scripts/logica.js`: regras puras. Testes: `node --test tests/logica.test.js` e `python tests/test_importar.py`.
- `ferramentas/importar.py` e `ferramentas/modelo-catalogo.csv`: entrada do catálogo da loja.
- `scripts/main.js`, `styles/main.css`, `index.html`: a tela.

## Se a loja fechar: como entra o catálogo dela

1. A loja preenche a planilha no formato de `ferramentas/modelo-catalogo.csv` (no Excel: salvar como CSV) e manda as fotos numa pasta. Obrigatórios: `codigo`, `nome`, `corredor`. A foto é achada pela coluna `foto` ou pelo nome do arquivo igual ao código.
2. Conferir sem gravar: `python ferramentas/importar.py planilha.csv --fotos PASTA --conferir`. O relatório mostra linha com erro, produto sem foto e sem preço.
3. Importar: o mesmo comando sem `--conferir`. Gera `scripts/catalogo.js` e as fotos em dois tamanhos. Linha com erro fica de fora; produto sem foto aparece com a caixa da marca; `disponivel` = `nao` tira do site.
4. Ligar: em `index.html`, incluir `<script src="scripts/catalogo.js"></script>` antes de `dados.js`. Os produtos do conceito deixam de aparecer.
5. Antes de publicar: preencher `LOJA.whatsapp`, confirmar horários, pagamento e compra mínima, trocar a logo pelo arquivo original, tirar os avisos de conceito, o `noindex` e os dois controles de demonstração do rodapé, e ajustar o teste "continua conceito".

Corredor novo na planilha vira placa sozinho e usa a foto do corredor Casa até ter uma própria. Testado no navegador com 5.000 produtos fictícios: a lista entra aos poucos, conforme a rolagem. Atualizar preço ou oferta é importar a planilha de novo e publicar; não há painel nem estoque em tempo real.

## Descrições

Cada produto tem uma descrição curta (`DESCRICOES` em `scripts/dados.js`; texto original em `C:\MarcosDev-Originais\doestoque\descricoes.txt`). Foi escrita pela Marcos Dev a partir da foto e do que o post informa, sem marca, potência ou garantia. No catálogo real, vem da coluna opcional `descricao`.

## Preços fictícios

Os 228 produtos sem preço nos posts (a lista está em `FICTICIOS`, em `scripts/dados.js`) usam um valor de mercado pesquisado em 19/12/2026, uns 10% mais baixo, só para mostrar como o site fica. Na prateleira, na ficha, na caixa e na mensagem aparece "preço fictício". O preço visto em post nunca é trocado, e nada disso entra com o catálogo real. Pesquisa com fontes: `C:\MarcosDev-Originais\doestoque\precos\` (150 vistos em busca ou equivalente, 78 estimados); para regravar, `aplica-precos.py`.

## Link compartilhado

`assets/images/compartilhar.jpg` (1200 x 630), feita por `C:\MarcosDev-Originais\doestoque\compartilhar.py`, com o portão, a logo e o aviso de conceito.

## Fontes e originais

- Produtos e preços: posts de `@doestoque` de 9 a 18/12/2026, lidos em 18/12/2026. O código de cada post fica em `dados.js`; a ficha não mostra a origem, só o rodapé, para não atrapalhar a experiência. Vários preços são de promoções que já passaram: reconferir antes de uso real.
- **São 254 produtos, de 40 a 45 por corredor, mas só 29 vieram dos posts.** Os outros 225 têm `exemplo: true`: levam preço fictício, com aviso. O rodapé diz que são exemplos. Todo o corredor Pet é de exemplo.
- Exemplos: a lista fica em `C:\MarcosDev-Originais\doestoque\codex\catalogo\catalogo.txt`. `montar.py` faz os pedidos ao Codex (folhas de 6 produtos) e `recortar.py` recorta as imagens e reescreve só o bloco de exemplos de `dados.js`. Depois, rodar `C:\MarcosDev-Originais\doestoque\minis.py` (miniaturas da prateleira).
- Horário e endereço: Google e destaque do Instagram. O horário de 18 a 20/12 vem do post "Liquida Natal".
- Logo: recortada da imagem do site atual da loja. Pedir o arquivo original antes de uso real.
- Imagens dos produtos e do galpão: geradas pelo Codex, ilustrativas, podem diferir do produto real.
- Originais e conversão: `C:\MarcosDev-Originais\doestoque\` (`codex/`, `images/`, `logo/`, `preparar.py`).
