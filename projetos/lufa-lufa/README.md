# Lufa-Lufa · Sempre cabe mais um

Site interativo da Marcos Dev, da linha **Marca que Ganha Vida** ([DR-0019](../../.kora/decisions/DR-0019-marca-que-ganha-vida.md)). Conceito independente de fã, sem vínculo oficial com a HBO ou a Warner Bros. e sem logos oficiais.

- **Estado em 25/12/2026:** duas versões convivem.
  - **Prévia pública (primeira versão):** publicada com `noindex, nofollow`, a pedido de Marcos, para ele testar no celular (commit `a19ede0` na `main`, só esta pasta). É o que está em `https://marcosdevweb.com.br/projetos/lufa-lufa/`. Fora do sitemap. Sem divulgação, envio ou Reel.
  - **Versão local (segunda rodada, “imersão”):** implementada e testada pelo Claude Code a partir do segundo briefing de Marcos e do Codex. **Não foi publicada, não tem commit e não foi enviada a ninguém.** Aguarda a avaliação de Marcos. Tudo o que este README descreve a partir de “Segunda rodada” só existe na pasta local.
- **Prévia local:** `node tests/servidor.js 8795` e abrir `http://127.0.0.1:8795/`. O servidor do repositório (`python -m http.server 8765` na raiz) também serve em `http://127.0.0.1:8765/projetos/lufa-lufa/`.

## Ideia

A pessoa entra pelo barril, encontra um lugar guardado para ela e depois guarda um lugar para alguém.

1. **Entrada.** Barril fechado em tela cheia, aro com brilho discreto. O texugo é um botão real. O clipe da passagem toca uma vez, só depois do toque. Nos últimos 0,4 s uma luz quente cobre a passagem e a sala aparece por baixo. Há “Entrar sem animação” e “Pular”. Na visita seguinte a pessoa entra direto na sala e pode rever a entrada pelo Sobre.
2. **Sala.** A cena é a interface: bilhete na mesa, mural, cozinha e o texugo da lareira são tocáveis. Vídeo em loop, sem som, com o pôster por baixo até o vídeo estar pronto.
3. **História.** Bilhete “Guardei teu lugar.” → “Sentar à mesa” → recado novo no mural → “Guardar um lugar” → a luz aquece, aparece um segundo lugar com caneca e prato e as frases “Quando tu chegou, alguém guardou teu lugar. Agora foi a tua vez.” e “Na Lufa-Lufa, sempre cabe mais um.”
4. **Mural.** Sete recados fictícios, filtro por pedidos de ajuda e favoritos, “Conta comigo” nos pedidos.
5. **Cozinha.** Livro com cinco humores e cinco receitas autorais. Cada uma tem ingredientes, preparo, salvar e servir à mesa. O prato servido aparece na mesa, à direita do bilhete.
6. **Retorno.** No mesmo dia: “Obrigado por guardar meu lugar.” No dia seguinte: “Obrigado por ontem. Hoje eu guardei teu lugar.” Depois: “Que bom que tu voltou. Guardei teu lugar.” Calendário local do aparelho.
7. **Sobre.** “Quem criou este lugar?”, Marcos Dev, explicação do serviço, contato oficial, aviso de conceito de fã, som, cena parada, rever a entrada e recomeçar com confirmação.

Ficam de fora, sem botão vazio: estufa, quiz e livro histórico. Avatar e narração pertencem ao Reel.

## Segunda rodada: imersão (local, 25/12/2026)

A sala continua sendo a interface e tudo da primeira versão foi mantido, inclusive o progresso de quem já visitou (a chave do `localStorage` e a versão do estado não mudaram; campos novos nascem vazios).

1. **Câmera.** Tocar no bilhete ou no mural aproxima a câmera do ponto real da cena (0,29 s) antes de abrir o painel, e ela volta ao fechar. Tocar no arco conduz até ele e passa para dentro da cozinha. Doca, Explorar, teclado e links diretos chegam ao mesmo lugar sem a aproximação. Com movimento reduzido o conteúdo abre direto. Voltar do navegador, girar o aparelho ou tocar várias vezes não deixam a câmera presa.
2. **Guardar um lugar.** Registra uma vez, fecha o mural, suspende o vídeo ambiente, esconde rótulos, aviso e barra e toca o clipe aprovado uma única vez, sem zoom nem efeito extra. O sino acompanha a aparição da segunda caneca quando o som está ligado. No fim, a câmera recua do último quadro até a sala, onde o segundo lugar já está posto na mesma posição, escala e cor do clipe. Só então vêm as duas frases, em duas etapas, acima da mesa, com “Continuar na sala”. Há “Pular”. Falha, travamento, reprodução bloqueada, pulo, cena parada e movimento reduzido caem numa composição estática com o mesmo desfecho. Recarregar nunca repete a cena.
3. **À noite**, a mesma cena: a câmera enquadra a mesa, o clipe diurno recebe a cor da sala noturna por uma camada local e as trocas são cobertas por um brilho da lareira. Termina de volta à noite, sem mexer na preferência de iluminação.
4. **Cozinha.** Deixou de ser um painel: é um cômodo em tela cheia, com ambiente animado, “Voltar à sala” sempre à mão e o livro aberto na bancada como ação principal (“Abrir livro de receitas”). O livro abre com aproximação e é lido em páginas HTML: índice com os cinco humores e uma página por receita, com Anterior, Próxima, setas, PageUp/PageDown e deslizar. Servir volta à mesa com o prato e o segundo lugar. Voltar do navegador fecha o livro antes de sair da cozinha. À noite a cozinha escurece a janela e esquenta forno, velas e bancada por tratamento local.
5. **Dia e noite.** Preferência (Automático, Dia, Noite) é uma coisa; cenário exibido é outra. No automático vale o horário local do aparelho: dia das 06:00 (inclusive) às 18:00 (exclusive), definido em `scripts/dados.js`. Sem geolocalização nem fuso fixo. A cena certa já vem no primeiro quadro e só os arquivos do período são baixados. A janela circular é um botão: alterna para o oposto, salva como escolha manual e oferece “Voltar ao automático”. Em Explorar há “Iluminação da sala”. A próxima virada é agendada e reconferida ao voltar à aba. Se a pessoa estiver na cozinha, num painel ou na cena da caneca, a troca espera a volta à sala. A troca dissolve sobre a cena anterior, sem tela preta.
6. **Segredos e diário.** Oito descobertas, cada uma contada uma vez: janela, lareira (brilho e som de fogo, só com o som ligado), texugo (bilhete escondido, com o caminho para o Sobre), caneca (fio de vapor, alvo separado do bilhete), poltrona, samambaia, forno e o pote dourado da cozinha, que libera uma receita secreta autoral (página 7 do livro, pode ser salva e servida). O “Diário de descobertas” mostra o progresso, sem pontuação.

Decisões desta rodada:

- Só as versões de exibição aprovadas (“celular”) dos clipes entraram, copiadas sem recompressão. Os brutos, o áudio da mesa, GIFs, folhas de quadros e o vídeo combinado ficaram fora do site.
- O vapor contínuo da segunda caneca, que existia na primeira versão, saiu. Agora só há o fio de vapor ao tocar a caneca.
- O segundo lugar passou a ser recortado do último quadro do próprio clipe da mesa (caneca e pires), para a passagem do clipe à sala não mudar de desenho.
- O ingrediente secreto é o pote da prateleira, porque o pote de mel da bancada fica cortado na borda direita do quadro.
- Dois toques seguidos em “Voltar à sala” recuavam duas vezes no histórico e saíam do site. Foi corrigido no roteador (um recuo por vez) e coberto por teste.

## Arquivos principais

| Arquivo | Papel |
|---|---|
| `index.html` | Entrada, sala, cozinha, doca e as folhas em `<dialog>` |
| `styles/main.css` | Visual: madeira, latão, creme, mostarda e verde |
| `scripts/dados.js` | Posições dos objetos e câmeras nas cenas, horários de dia e noite, recados, humores, receitas, descobertas, textos e contato |
| `scripts/logica.js` | Regras puras: enquadramento do palco, estado, calendário, período do dia, livro, descobertas, persistência |
| `scripts/main.js` | Interações: entrada, câmera, rotas, dia e noite, cena da mesa, cozinha, livro, segredos |
| `scripts/som.js` | Som da lareira e efeitos sintetizados no aparelho (Web Audio), desligado de início. Nenhum arquivo de áudio |
| `scripts/inicio.js` | Antes da primeira pintura: pula a entrada para quem já entrou e escolhe dia ou noite |
| `tests/` | Testes de lógica e dados (`node --test`), fluxo no Chrome e servidor local |

### Um só sistema de coordenadas

Pôster, vídeo e botões ficam dentro do mesmo quadro 9:16 (`.palco`). `calcularPalco` decide o tamanho: o quadro cobre a tela quando isso não corta a área essencial da cena; quando cortaria, ele encolhe e a sobra vira extensão ambiente (o próprio pôster desfocado e escurecido, com as bordas da mídia esmaecidas). Os pontos usam porcentagens do quadro, então acompanham a mídia em qualquer recorte, orientação ou mudança das barras do navegador. O teste de navegador mede o desvio entre cada ponto e a mídia: 0,00 px nas cinco larguras.

O segundo lugar da mesa é uma camada própria (`mesa-segundo-lugar.webp`). Na primeira versão era um recorte da caneca do pôster com prato desenhado por código; na segunda é o recorte da caneca e do pires do último quadro do clipe da mesa, levado às coordenadas da sala (escala 1,19 medida pela mesa). A cadeira não foi movida. Os pratos servidos são SVG autorais. A sala de dia e a de noite têm o mesmo enquadramento, então usam os mesmos pontos.

## Mídia e originais

Fontes aprovadas por Marcos e pelo Codex, geradas na ElevenLabs (IA), copiadas sem alteração para a pasta privada de originais do projeto, fora do repositório (convenção do `AGENTS.md`). Os caminhos completos, os roteiros de preparação e as capturas estão descritos só nas notas privadas dessa pasta.

- Primeira versão: imagem da entrada, imagem da sala e os clipes da entrada e da sala.
- Segunda rodada: imagens da cozinha e da sala noturna e os clipes de exibição (“celular”) da mesa, da cozinha e da sala noturna. Os brutos correspondentes ficaram só na pasta privada: os da cozinha e da noite têm vapor em excesso e o da mesa tem áudio.
- Os pôsteres passaram pelo otimizador local de imagens (AVIF e WebP em 540, 900 e 1350 px).

Nenhuma imagem, vídeo ou áudio novo foi gerado e nenhum crédito foi consumido, em nenhuma das duas rodadas.

| Derivado no site | Tamanho |
|---|---|
| Pôsteres AVIF/WebP em 540, 900 e 1350 px | 45 a 235 KB (AVIF), 60 a 344 KB (WebP) |
| `entrada-barril-720.mp4` / `-1080.mp4` (H.264, faststart, sem áudio) | 1,04 MB / 2,02 MB (fonte: 6,5 MB) |
| `sala-comunal-720.mp4` / `-1080.mp4` | 222 KB / 436 KB (fonte: 779 KB) |
| `mesa-segundo-lugar.webp` | 10,5 KB |
| Segunda rodada: pôsteres da cozinha e da sala noturna | 27 a 122 KB (AVIF), 39 a 192 KB (WebP) |
| Segunda rodada: `sala-comunal-noite-720.mp4` (5 s, loop) | 420 KB |
| Segunda rodada: `cozinha-720.mp4` (5 s, loop) | 1,45 MB |
| Segunda rodada: `mesa-guardar-lugar-720.mp4` (5 s, toca uma vez) | 1,36 MB |
| `og-lufa-lufa.jpg` (1200 × 630) | 156 KB |

O 1080 só é usado quando o quadro exibido passa de 1000 px físicos. Os pôsteres foram esticados 0,4 % para 9:16, que é como os vídeos foram feitos, então não há salto entre pôster e primeiro quadro. Fontes Gloock, Figtree e EB Garamond são locais, copiadas de outros projetos do repositório.

## Verificações da primeira versão (25/12/2026, prévia pública)

Tudo abaixo rodou de fato neste computador. O navegador foi o **Chrome em emulação** (Playwright), não um aparelho físico.

- `node --test tests/*.test.js`: **22 testes, 22 aprovados.** Cobrem enquadramento do palco em nove tamanhos, escolha do vídeo, calendário local (virada de dia, mês, ano e bissexto), as três mensagens de retorno, a sequência da história, mural, favoritos, receitas, persistência com `localStorage` ausente, bloqueado e cheio, leitura de dados corrompidos, contato, textos do briefing, arquivos citados e ausência de caminhos privados.
- `python tests/fluxo_navegador.py`: **320 verificações, 320 aprovadas**, em 320 × 568, 390 × 844, 768 × 1024, 900 × 700 e 1440 × 900. Em cada tamanho: entrada sem vídeo automático, toque triplo iniciando o clipe uma vez, luz quente nos últimos 0,4 s, alinhamento dos pontos, áreas de 48 px, bilhete, Esc e foco devolvido, voltar do navegador, links diretos, recado principal, segundo lugar, legenda, favoritos, pedidos de ajuda, receita salva e servida sem cobrir o bilhete, Sobre, foco preso no painel, cena parada, retorno no mesmo dia, um e cinco dias depois, rever a entrada e reinício com confirmação.
- Cenários à parte, em 390 × 844: emenda do loop (duas voltas sem pausa em 11,5 s), movimento reduzido (nenhum vídeo baixado, tudo funciona), vídeo da entrada com 404, vídeo travado sem resposta (segue para a sala em cerca de 3 s), reprodução bloqueada, vídeo da sala ausente (fica o pôster), “Entrar sem animação”, “Pular”, `localStorage` bloqueado, CSP ativa sem violações e navegação só por teclado em 1440 × 900.
- Transição conferida quadro a quadro contra a prévia aprovada: sem tela preta, sem pausa e sem repetição do barril.
- Peso até a entrada ficar pronta: 1,3 a 1,6 MB, já contando 1,04 MB do clipe da entrada pré-carregado em segundo plano. Sem o clipe (movimento reduzido ou economia de dados), cerca de 250 a 600 KB.
- Console e rede sem erros nas cinco larguras. Nenhum recurso de outro domínio.

Capturas na pasta privada de originais do projeto, em `capturas\` (fora do repositório).

## Verificações da segunda rodada (25/12/2026, versão local)

Rodaram de fato neste computador, no **Chrome em emulação** (Playwright), com o relógio da página simulado. Não houve aparelho físico.

- `node --test tests/*.test.js`: **29 testes, 29 aprovados.** Aos 22 anteriores somam-se: limites de dia e noite (05:59, 06:00, 17:59, 18:00, meia-noite), preferência contra cenário exibido, tempo até a próxima virada, leitura do estado da primeira versão, descobertas contadas uma vez, receita secreta (só o ingrediente libera, salva e serve) e presença das mídias aprovadas, sem brutos.
- `python tests/fluxo_navegador.py`: **642 verificações, 642 aprovadas.**
- Fluxo completo em 320 × 568, 390 × 844, 768 × 1024, 900 × 700 e 1440 × 900: tudo da primeira versão, mais câmera (aproxima e solta), carga antecipada do clipe da mesa com o pedido aberto, três toques em “Guardar um lugar” gravando e tocando uma vez, o que some e o que fica durante a cena, posição do segundo lugar contra o último quadro (desvio abaixo de 1,2 px), frases sem cobrir a mesa, foco em “Continuar na sala”, alvos separados de caneca e bilhete, os oito segredos e a repetição sem recontagem, bilhete do texugo sem abrir o Sobre no mesmo toque, cozinha em tela cheia, livro (folhear por botão e teclado, voltar do navegador fechando o livro antes de sair), receita secreta, janela, seletor, diário, cozinha noturna, links diretos `#cozinha`, `#livro` e `#diario` e reinício apagando também descobertas e iluminação.
- Dia e noite: primeiro quadro certo e nenhum arquivo do outro período baixado às 05:59, 06:00, 17:59, 18:00 e 00:00; escolha manual persistente depois de recarregar e na manhã seguinte; volta ao automático; virada às 18:00 com a sala aberta, dissolvendo sem tela preta; aba oculta atravessando a virada; hora mudando durante a cena da caneca, dentro da cozinha e com painel aberto (a troca espera a volta à sala).
- Cena da mesa: completa de dia e à noite; clipe com 404, travado e com reprodução bloqueada; “Pular” de dia e à noite; cena parada; movimento reduzido (nenhum vídeo baixado, pôsteres trocam). Todos chegam ao mesmo desfecho.
- Robustez: estado salvo pela primeira versão, `localStorage` bloqueado, rotação com painel aberto, voltar no meio da passagem para a cozinha, toques em sequência, avançar e voltar no histórico, ambientes sem vídeo (ficam os pôsteres), zoom de 200 % (195 px de largura útil), CSP ativa sem violações e teclado do começo ao fim.
- A passagem do barril em 320 × 568, onde houve atraso intermitente: o primeiro quadro do clipe saiu em menos de 650 ms do toque em todas as execuções desta rodada. Em emulação não reproduzi o atraso; segue pendente de conferência em aparelho.
- Peso até a entrada ficar pronta, sem compressão: 1,36 a 1,70 MB (1,04 MB é o clipe da entrada adiantado). Cerca de 60 KB a mais que na primeira versão, de código. Nenhum vídeo novo é baixado na entrada.
- Tráfego por cena no celular (390 × 844), só quando a cena é pedida: cena da mesa 1,36 MB; cozinha 1,6 MB (clipe e pôsteres); sala noturna 0,53 MB (clipe e pôsteres).

Capturas, saída completa dos testes e uma gravação curta da interação em celular emulado (não é o Reel) estão na pasta privada de originais do projeto, em `capturas\v2\`.

### Ficha de reavaliação ([qualidade-site](../../.kora/evals/qualidade-site.md)), etapa: conceito local

Referências: Ótica D’Olho (navegação por doca e folhas) e Lida Farroupilha (seleção guardada no aparelho). Diferença própria: a cena é a interface.

| Área | Peso | C1 | C2 | Nota |
|---|---:|---:|---:|---:|
| Mobile | 25 | 5 | 5 | 25 |
| Atendimento (a história, ponta a ponta) | 20 | 5 | 5 | 20 |
| Clareza e marca | 15 | 5 | 5 | 15 |
| Acessibilidade | 10 | 5 | ? | ? |
| Desempenho | 10 | 5 | 3 | 8 |
| Segurança | 10 | 5 | 3 | 8 |
| Busca e compartilhamento | 10 | 5 | 5 | 10 |

Sem nota final (ficha feita na primeira versão): o critério de acessibilidade “contraste, zoom a 200 % e movimento reduzido” tem movimento reduzido e, desde a segunda rodada, zoom a 200 % testados, mas **o contraste dos rótulos sobre a cena não foi medido**. Desempenho e segurança ficam em 3 no segundo critério porque só houve emulação e porque cabeçalhos reais dependem da hospedagem.

## Pendências e limites

- **Aparelho físico não testado.** Falta conferir em iPhone (Safari) e Android reais: início do clipe dentro do toque, barras do navegador, área segura, modo de economia de bateria do iOS (que pode bloquear vídeo) e som.
- Contraste dos rótulos sobre a imagem ainda sem medição. O zoom a 200 % foi testado em emulação de largura, não com o zoom real do navegador do celular.
- **A segunda rodada está só na pasta local.** Publicar, fazer commit ou atualizar a prévia pública depende de pedido de Marcos.
- A cor noturna do clipe da mesa e da cozinha é um tratamento local por camadas sobre mídia diurna. Funciona como ambientação, mas não é uma filmagem noturna: vale o olhar de Marcos.
- A cozinha custa 1,45 MB de clipe na primeira visita a ela. Se pesar em rede móvel, dá para recomprimir, o que nesta rodada foi evitado para não mexer no material aprovado.
- Os segredos são discretos de propósito (um brilho pequeno de tempos em tempos). Se Marcos quiser que sejam mais fáceis de achar, é um ajuste de CSS.
- O som de fogo e o de vapor são sintetizados e só foram ouvidos em emulação.
- Em celular deitado a cena fica numa coluna estreita. Funciona, mas não foi desenhada para isso.
- A arte Open Graph usa Georgia no título, porque o Gloock não pôde ser convertido aqui. O cartão só pode ser validado na URL publicada.
- “Conta comigo” e favoritos são locais. Não há outros usuários, e a página diz isso.
- A CSP está em `<meta>`. `frame-ancestors`, `nosniff` e HSTS dependem de cabeçalhos da hospedagem.
- Nomes de personagens e termos da obra foram evitados nos recados. Antes de publicar, vale uma leitura de Marcos sobre o uso do nome “Lufa-Lufa” num conceito de fã.
- Divulgar, compartilhar o link e gravar o Reel exigem pedido de Marcos. A página segue `noindex` e fora do sitemap.
