# Casa Tradição Goulart: O telhado abre (conceito)

## Finalidade e estado
Conceito de site da Marcos Dev para a Casa Tradição Goulart (Águas Claras, Viamão), no processo "Nem Pediu, Levou". Não é o site oficial, não foi pedido nem aprovado pela Casa e está com `noindex`. Construído em 20/12/2026 e revisado no mesmo dia com as três mudanças aprovadas por Marcos (sugestões do Codex). Só local: **aguarda a aprovação de Marcos e não foi publicado.**

URL prevista: `https://marcosdevweb.com.br/projetos/casa-tradicao-goulart/`

## Direção
- Uma maquete da Casa ao anoitecer, com acabamento de filme de animação. O telhado de madeira se abre como um livro e a pessoa monta o evento dentro do salão.
- Abre de perto, na porta: pergolado com varal de lâmpadas, vidro aceso, loja colonial atrás do vidro, lustre de ferro, um gaúcho de cuia, uma moça chegando, uma senhora no banco e o cachorro caramelo. A câmera chega pela estrada e, ao abrir o telhado, sobe num arco até enquadrar o salão.
- Gente com personalidade: dez figuras com cabelos, roupas, chapéus, bombacha, óculos e poses diferentes, sentadas ou em pé conforme a ocasião, algumas com cuia ou taça. Ninguém é retrato de pessoa real.
- Mesas com toalha xadrez, louça, pão e flores; na mesa do café, cuca de uva, pães, chimarrão, sonhos, bolo, cuca de doce de leite e geleias. É ilustração do que a Casa faz, não cardápio nem pacote incluso.
- A página de eventos atual da Casa mostra fotos e contato. Aqui o pedido já sai com ocasião, quantidade, coffee break e data.
- Cores observadas no lugar: ocre, verde-limão por dentro, cortina verde, madeira, telha; vermelho do site e do logo.

## O que a página faz
- "Abrir o telhado" leva a quatro passos: ocasião, pessoas, coffee break, quando. O salão muda a cada escolha.
- A ocasião se escolhe em cartões com miniatura 3D: palestra com telão e púlpito, workshop com caderno e notebook, premiação com troféu, coquetel com taças, festa com bolo. São botões de rádio por baixo: setas do teclado e leitor de tela funcionam.
- Cada boneco é uma pessoa, de 10 a 100. "Mais de 100" vira pergunta no pedido, nunca promessa.
- Manhã, tarde e noite mudam a luz. A data é opcional e não aceita dia passado.
- Resumo editável e mensagem pronta. Desde 20/12/2026, por pedido de Marcos, `CASA.whatsapp` tem o mesmo WhatsApp do site oficial e o botão "Mandar no WhatsApp" abre a conversa com a mensagem escrita. Nada é enviado sem a pessoa tocar em enviar. Atenção: quem testar o conceito fala com a Casa de verdade. Não fazer testes com envio.
- Abaixo da maquete, "Um dia na Casa" (`scripts/dia.js`): o dia passa das 7h30 à noite, uma cena por hora. Quando cada cena entra na tela, tudo anda até o lugar numa animação única e suave (cerca de 2,6 s, sem depender da rolagem; pedido de Marcos em 20/12/2026): o forno solta a fornada e a cuca cai na tábua (padaria), os potes rolam para a prateleira e mostram o nome ao toque (loja colonial), os espetos entram na brasa e o Angus chega na tábua (restaurante e carnes nobres), o bolo se monta em camadas com morangos (confeitaria) e o varal acende sobre o salão, com botão de volta ao montador. Relógio, céu, sol, nuvens, lua e estrelas seguem a hora. Cada peça usa `data-t="de até"` e as variáveis `--dx`, `--dy`, `--dr` no CSS. A foto real de cada setor entra como polaroide.
- Desde 20/12/2026 as peças das cenas são as camadas realistas do Codex (reconstruções por IA a partir das fotos do site oficial, não o catálogo). Origem em `C:\MarcosDev-Originais\casa-tradicao-goulart\images\camadas\`; `ferramentas\camadas.py` recorta cada peça no lugar da montagem (base 1620 × 1080), assa sombra ou brilho no próprio arquivo (nada de `filter` animado) e gera `assets/images/dia/*.webp` (37 arquivos, 1,5 MB no total, carregados por cena). Cada cena é um palco 3:2 (`.quadro`, unidades `cqw`) com bancada de madeira e toalha xadrez de ponta a ponta. Movimentos: forno e churrasqueira sobem, fogo cresce e tremula, assadeira entra com os pães crus que douram, a cuca cai e assenta, os potes caem na prateleira um a um, o melado escorre, os espetos entram pelos lados e chiam, a tábua do Angus desliza, as camadas do bolo pousam, a cobertura escorre, os morangos caem e as lâmpadas acendem da esquerda para a direita. Curvas: suave (entra e sai devagar) e "volta" (passa um pouco do ponto e assenta). A nota da seção avisa que as peças são feitas com IA.
- Desempenho: celular simulado com CPU 4× mais lenta e tela 3×, mediana de 60 quadros por segundo em todas as cenas, com poucos quadros lentos na entrada.
- A plaquinha de madeira mostra "Aberto agora" ou "Fechado agora" pelo horário de Brasília (todos os dias, das 7h30 às 21h, `situacao()` em `logica.js`, com teste) e tem botão de rota para o Google Maps, buscando pelo nome.
- Com movimento reduzido, as cenas aparecem montadas, uma embaixo da outra.
- Arrastar gira a maquete. Sem 3D no aparelho, entram imagens prontas. Com movimento reduzido, tudo muda sem animação.

## Arquivos
- `scripts/dados.js`: fatos e opções. `scripts/logica.js`: montagens, datas e mensagem (puro). `scripts/maquete.js`: a maquete em Three.js. `scripts/main.js`: tela.
- `scripts/vendor/`: Three.js 0.170.0, licença MIT, guardado aqui para não depender de outro site.
- Testes: `node --test tests/logica.test.js`

## Fontes e originais
- Fatos lidos em 20/12/2026 no site oficial: até 100 pessoas, configuração flexível, estrutura independente, tipos de evento, desde 1991, setores da Casa.
- A maquete não usa foto, logo nem textura da Casa: tudo nela foi modelado. A disposição das mesas e do prédio é ilustrativa, não planta. A placa redonda é inspirada no logo, não é o logo.
- Fotos reais só nas polaroides do "Um dia na Casa", por decisão de Marcos em 20/12/2026: cinco fotos do site oficial (`setor-*-640w`, AVIF e WebP), sem rostos, sem marcas de terceiros em destaque e nenhuma das que mostram “Casa Perdigão”. Originais em `C:\MarcosDev-Originais\casa-tradicao-goulart\images\setores\`. A página avisa que as fotos são do site oficial.
- Em `C:\MarcosDev-Originais\casa-tradicao-goulart\`: `images/maquete/` (imagens geradas da maquete) e `ferramentas/` (gerar imagens e testar no navegador; o endereço local fica em `BASE`, no `cdp.mjs`).
- `assets/images/cartao-*.webp` são as miniaturas dos cartões, geradas por `maquete.vitrine()`; `casa-entrada.webp` é a imagem da porta para aparelhos sem 3D.

## Verificações (20/12/2026)
- "Um dia na Casa": cenas fotografadas em 3 pontos da rolagem em 390 e 1440 px, mais 320 px, celular deitado e movimento reduzido; sem erro no console e sem rolagem lateral. 9 testes de regra (incluindo aberto/fechado).
- Revisão: percurso completo em 390 e 1440 px sem erro no console, incluindo os cinco cartões carregados, troca de cartão pelo teclado e cartões cabendo no painel; casos 320, 900, celular deitado, movimento reduzido e sem 3D passando.
- Peso: só se desenha quem está no salão. Com 100 convidados sentados a cena tem perto de 900 mil triângulos; com a porta, uns 60 mil.
- 8 testes de regra passando, incluindo lugar para cada pessoa de 10 a 100 em todas as montagens.
- Percurso completo automatizado no Chrome em 390 e 1440 px; casos 320, 900, celular deitado, movimento reduzido e sem 3D.

## Pendências
- Não testado em celular de verdade, nem medida a fluidez em aparelho simples. Festa com 100 pessoas é o caso mais pesado.
- A cópia automática do pedido não pôde ser confirmada no teste (o navegador de teste bloqueia a área de transferência); a alternativa, selecionar o texto, funcionou.
- Confirmar com a Casa: coffee break e serviços inclusos, horários do salão, antecedência, km e uso de fotos e logo.

## Continuidade para agentes
20/12/2026 — Marcos autorizou as três alterações da revisão visual. Claude Code deve executar localmente o escopo na ficha e apresentar a nova prévia na parada 3. Publicação pendente.

Revisão visual do Codex em 20/12/2026 — Chrome local a 390 × 844 (emulação) e 1366 × 768. Abertura, ocasião, convidados e coffee break, sem erros de console nos trechos testados. Capturas privadas em `ferramentas/rev-codex-*.jpg` na pasta de originais. Comparação com `images/eventos-e-coffee-break-01.jpg`. Sugestões em avaliação na ficha. Sem mudanças de interface ou publicação.

Contexto e registro: [cliente-casa-tradicao-goulart.md](../../.kora/context/cliente-casa-tradicao-goulart.md). Índice geral: [.kora/trabalho/README.md](../../.kora/trabalho/README.md).
