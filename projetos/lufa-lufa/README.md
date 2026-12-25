# Lufa-Lufa · Sempre cabe mais um

Site interativo da Marcos Dev, da linha **Marca que Ganha Vida** ([DR-0019](../../.kora/decisions/DR-0019-marca-que-ganha-vida.md)). Conceito independente de fã, sem vínculo oficial com a HBO ou a Warner Bros. e sem logos oficiais.

- **Estado em 25/12/2026:** primeira versão implementada e testada pelo Claude Code, a partir do briefing de Marcos e do Codex. **Publicada como prévia, com `noindex, nofollow`, a pedido de Marcos, para ele testar no celular** (só esta pasta, na `main`). Fora do sitemap. Sem divulgação, envio ou Reel.
- **URL da prévia:** `https://marcosdevweb.com.br/projetos/lufa-lufa/` (GitHub Pages).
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

Fica para a segunda etapa, sem botão vazio agora: estufa, quiz, livro histórico e diário. Avatar e narração pertencem ao Reel.

## Arquivos principais

| Arquivo | Papel |
|---|---|
| `index.html` | Entrada, sala, doca e as folhas em `<dialog>` |
| `styles/main.css` | Visual: madeira, latão, creme, mostarda e verde |
| `scripts/dados.js` | Posições dos objetos na cena, recados, humores, receitas, textos e contato |
| `scripts/logica.js` | Regras puras: enquadramento do palco, estado, calendário, persistência |
| `scripts/main.js` | Interações: entrada, transição, vídeo, folhas, história |
| `scripts/som.js` | Som da lareira e efeitos sintetizados no aparelho (Web Audio), desligado de início |
| `scripts/inicio.js` | Evita a entrada piscar para quem já entrou |
| `tests/` | Testes de lógica e dados (`node --test`), fluxo no Chrome e servidor local |

### Um só sistema de coordenadas

Pôster, vídeo e botões ficam dentro do mesmo quadro 9:16 (`.palco`). `calcularPalco` decide o tamanho: o quadro cobre a tela quando isso não corta a área essencial da cena; quando cortaria, ele encolhe e a sobra vira extensão ambiente (o próprio pôster desfocado e escurecido, com as bordas da mídia esmaecidas). Os pontos usam porcentagens do quadro, então acompanham a mídia em qualquer recorte, orientação ou mudança das barras do navegador. O teste de navegador mede o desvio entre cada ponto e a mídia: 0,00 px nas cinco larguras.

O segundo lugar da mesa é uma camada própria (`mesa-segundo-lugar.webp`): a caneca é um recorte da caneca da própria imagem aprovada e o prato foi desenhado por código, com sombra na direção da luz da cena. A cadeira não foi movida, porque não dava para isolá-la sem deformar o fundo. Os pratos servidos são SVG autorais.

## Mídia e originais

Fontes aprovadas por Marcos e pelo Codex, geradas na ElevenLabs (IA), copiadas sem alteração para fora do repositório:

- `C:\MarcosDev-Originais\lufa-lufa\images\`: `entrada-b.png` (Nano Banana 2) e `sala-a.png` (Seedream 5.5).
- `C:\MarcosDev-Originais\lufa-lufa\media\`: `entrada-vertical.mp4` (Kling 4.0), `sala-vertical.mp4` e `lufa-lufa.mp4` (só referência da transição).
- `C:\MarcosDev-Originais\lufa-lufa\preparar-midia.py` gera os derivados. Os pôsteres passaram pelo otimizador de `C:\MarcosOS\tools\image-optimizer`.

Nenhuma imagem ou vídeo novo foi gerado e nenhum crédito foi consumido nesta etapa.

| Derivado no site | Tamanho |
|---|---|
| Pôsteres AVIF/WebP em 540, 900 e 1350 px | 45 a 235 KB (AVIF), 60 a 344 KB (WebP) |
| `entrada-barril-720.mp4` / `-1080.mp4` (H.264, faststart, sem áudio) | 1,04 MB / 2,02 MB (fonte: 6,5 MB) |
| `sala-comunal-720.mp4` / `-1080.mp4` | 222 KB / 436 KB (fonte: 779 KB) |
| `mesa-segundo-lugar.webp` | 12 KB |
| `og-lufa-lufa.jpg` (1200 × 630) | 156 KB |

O 1080 só é usado quando o quadro exibido passa de 1000 px físicos. Os pôsteres foram esticados 0,4 % para 9:16, que é como os vídeos foram feitos, então não há salto entre pôster e primeiro quadro. Fontes Gloock, Figtree e EB Garamond são locais, copiadas de outros projetos do repositório.

## Verificações executadas em 25/12/2026

Tudo abaixo rodou de fato neste computador. O navegador foi o **Chrome em emulação** (Playwright), não um aparelho físico.

- `node --test tests/*.test.js`: **22 testes, 22 aprovados.** Cobrem enquadramento do palco em nove tamanhos, escolha do vídeo, calendário local (virada de dia, mês, ano e bissexto), as três mensagens de retorno, a sequência da história, mural, favoritos, receitas, persistência com `localStorage` ausente, bloqueado e cheio, leitura de dados corrompidos, contato, textos do briefing, arquivos citados e ausência de caminhos privados.
- `python tests/fluxo_navegador.py`: **320 verificações, 320 aprovadas**, em 320 × 568, 390 × 844, 768 × 1024, 900 × 700 e 1440 × 900. Em cada tamanho: entrada sem vídeo automático, toque triplo iniciando o clipe uma vez, luz quente nos últimos 0,4 s, alinhamento dos pontos, áreas de 48 px, bilhete, Esc e foco devolvido, voltar do navegador, links diretos, recado principal, segundo lugar, legenda, favoritos, pedidos de ajuda, receita salva e servida sem cobrir o bilhete, Sobre, foco preso no painel, cena parada, retorno no mesmo dia, um e cinco dias depois, rever a entrada e reinício com confirmação.
- Cenários à parte, em 390 × 844: emenda do loop (duas voltas sem pausa em 11,5 s), movimento reduzido (nenhum vídeo baixado, tudo funciona), vídeo da entrada com 404, vídeo travado sem resposta (segue para a sala em cerca de 3 s), reprodução bloqueada, vídeo da sala ausente (fica o pôster), “Entrar sem animação”, “Pular”, `localStorage` bloqueado, CSP ativa sem violações e navegação só por teclado em 1440 × 900.
- Transição conferida quadro a quadro contra a prévia aprovada: sem tela preta, sem pausa e sem repetição do barril.
- Peso até a entrada ficar pronta: 1,3 a 1,6 MB, já contando 1,04 MB do clipe da entrada pré-carregado em segundo plano. Sem o clipe (movimento reduzido ou economia de dados), cerca de 250 a 600 KB.
- Console e rede sem erros nas cinco larguras. Nenhum recurso de outro domínio.

Capturas em `C:\MarcosDev-Originais\lufa-lufa\capturas\` (fora do repositório).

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

Sem nota final: o critério de acessibilidade “contraste, zoom a 200 % e movimento reduzido” tem movimento reduzido testado, mas **zoom a 200 % e contraste dos rótulos sobre a cena não foram medidos**. Desempenho e segurança ficam em 3 no segundo critério porque só houve emulação e porque cabeçalhos reais dependem da hospedagem.

## Pendências e limites

- **Aparelho físico não testado.** Falta conferir em iPhone (Safari) e Android reais: início do clipe dentro do toque, barras do navegador, área segura, modo de economia de bateria do iOS (que pode bloquear vídeo) e som.
- Zoom a 200 % e contraste dos rótulos sobre a imagem ainda sem medição.
- Em celular deitado a cena fica numa coluna estreita. Funciona, mas não foi desenhada para isso.
- A arte Open Graph usa Georgia no título, porque o Gloock não pôde ser convertido aqui. O cartão só pode ser validado na URL publicada.
- “Conta comigo” e favoritos são locais. Não há outros usuários, e a página diz isso.
- A CSP está em `<meta>`. `frame-ancestors`, `nosniff` e HSTS dependem de cabeçalhos da hospedagem.
- Nomes de personagens e termos da obra foram evitados nos recados. Antes de publicar, vale uma leitura de Marcos sobre o uso do nome “Lufa-Lufa” num conceito de fã.
- Divulgar, compartilhar o link e gravar o Reel exigem pedido de Marcos. A página segue `noindex` e fora do sitemap.
