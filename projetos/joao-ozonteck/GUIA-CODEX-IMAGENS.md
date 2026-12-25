# Imagens do projeto João · Ozonteck: o que existe e o que falta

Antes de gerar qualquer coisa, leia `AGENTS.md`, `.kora/binding.md` e o `README.md` desta pasta. Trabalhe só em `C:\MarcosDev-Originais\joao-ozonteck\images\` e em `assets/images/` deste projeto. Não altere `index.html`, `styles/` nem `scripts/` (exceto os campos indicados abaixo). Não publique, não envie nada ao João e não use logo, embalagem ou foto oficial da Ozonteck sem autorização registrada.

## Como a cena funciona

Estúdio quase preto com luz verde-esmeralda. A caixa, a tampa e o interior são **modelos 3D** (`scripts/produtos3d.js`). Os produtos e os elementos aromáticos são **fotos com fundo transparente**, exibidas sempre de frente para a câmera e posicionadas em profundidade. Todas precisam da mesma câmera e da mesma luz para parecerem da mesma sessão.

| Item do briefing | Solução adotada | Arquivo |
|---|---|---|
| Caixa fechada, base, tampa, interior | modelo 3D vestido com texturas fotográficas geradas por IA (pedido em `images\c\pedido.md`) | `scripts/produtos3d.js` (`criarCaixa`, `vestirCaixa`), `assets/images/tex-*.webp` |
| Perfumes, cosméticos, capilares, cuidados pessoais, bem-estar, nutracêuticos | 17 fotos genéricas geradas por IA, sem texto; modelo 3D de reserva | `assets/images/prod-*.webp`, tabela `FOTOS_PRODUTO` em `scripts/produtos3d.js` |
| Elementos aromáticos | 10 fotos geradas por IA, fundo transparente | `assets/images/aroma-*-384w.webp` |
| Texturas e fundo de estúdio | ambiente de softboxes gerado por código | `scripts/cena.js` (`ambiente`) |
| Composição da equipe | rede 3D e monograma “J” | `scripts/cena.js`, `index.html` |
| Capa Open Graph | captura da cena 3D em 1200 × 630 | `assets/images/og-joao-ozonteck-v1.jpg` |

## Lote A (feito em 25/12/2026): elementos aromáticos

Pedido completo em `C:\MarcosDev-Originais\joao-ozonteck\images\a\pedido.md`. Para refazer ou acrescentar um elemento, manter as mesmas regras: 1024 × 1024, PNG com alfa real, objeto flutuando em três quartos, luz do alto à esquerda com recorte verde-água discreto à direita, sem texto, sem frasco, sem mãos. Depois:

1. Salvar o PNG em `C:\MarcosDev-Originais\joao-ozonteck\images\a\` com o nome `aroma-<tipo>-<variante>.png`.
2. Gerar `assets/images/<nome>-384w.webp` (384 px, com transparência). A cena usa a foto como textura, então basta esse formato e essa largura.
3. Incluir o nome em `IMAGENS_AROMA`, em `scripts/catalogo.js`, no tipo correspondente (`citrico`, `madeira`, `flor`, `baunilha`, `especiaria`, `ambar`, `gota`).

## Lote B (feito em 25/12/2026): fotos de produto

Pedidos completos em `C:\MarcosDev-Originais\joao-ozonteck\images\b1\pedido.md` e `b2\pedido.md` (regras comuns no topo de cada um). Para refazer ou acrescentar um produto:

1. Gerar com as mesmas regras: 1024 × 1024, PNG com alfa real, produto em pé, de frente, luz do alto à esquerda com recorte verde-água à direita, sem texto, sem marca, sem sombra.
2. Salvar o PNG em `images\b1\` ou `images\b2\` com o nome `prod-<tipo>-<variante>.png`.
3. Recortar rente ao produto (sem margem transparente) e gerar `assets/images/<nome>.webp` com o lado maior em 512 px (768 px no perfume principal).
4. Ligar o nome em `FOTOS_PRODUTO`, na chave `tipo|cor`, com a altura que o produto ocupa na cena.

Fotos reais do catálogo, se o João puder ceder, entram pelo mesmo caminho.

## Lote C (pendente, depende do João): foto dele

Só com foto enviada e autorizada por ele. Não gerar rosto por IA nem pessoa fictícia.

- Recorte quadrado, rosto centralizado, fundo neutro ou escurecido para combinar com o verde-escuro.
- Salvar o original em `C:\MarcosDev-Originais\joao-ozonteck\images\joao-original.<ext>` e gerar `assets/images/joao-320w.webp` e `joao-320w.avif` com o otimizador do `AGENTS.md`.
- Preencher `representante.foto` e `representante.fotoAlt` em `scripts/config.js`. O monograma some sozinho.

## Lote D (opcional, só se Marcos pedir): imagens de campanha por categoria

Se a prévia avançar e Marcos quiser fotos em composição pronta em algum ponto (cartões, anúncios, Reel), gerar uma imagem por categoria com o pedido abaixo. Não substituem a cena 3D sem pedido.

> Fotografia publicitária fotorrealista de perfumaria e cosméticos premium, estúdio escuro, fundo preto profundo com gradiente verde-esmeralda atrás do produto, pedestal preto brilhante com aro prateado, luz principal suave do alto à esquerda, recorte verde-água pela direita, reflexo sutil no pedestal, profundidade de campo curta. Produtos genéricos, sem texto, sem logotipo, sem marca, rótulos lisos em branco com faixa verde. Enquadramento vertical 4:5, 1600 × 2000, produto ocupando 60% da altura, espaço livre no terço superior. Sem pessoas, sem mãos, sem dinheiro, sem símbolos de luxo.

Trocar apenas o assunto em cada imagem:

1. `campanha-perfumaria`: um frasco de perfume retangular de vidro grosso com líquido âmbar e tampa preta, ladeado por dois frascos de bolso cilíndricos.
2. `campanha-cosmeticos`: um pote de creme rosa-claro com tampa prateada, um frasco conta-gotas de sérum e uma bisnaga.
3. `campanha-capilares`: dois frascos altos brancos de xampu e condicionador com faixa turquesa e um pote de máscara.
4. `campanha-pessoais`: um frasco com válvula pump prateada, uma bisnaga e um pote pequeno, tons branco e prata.
5. `campanha-bem-estar`: uma bisnaga e um frasco pump de hidratante corporal com faixa verde-clara e um pote.
6. `campanha-nutraceuticos`: dois potes brancos de suplemento com tampa verde e dourada e um frasco conta-gotas.

Salvar em `C:\MarcosDev-Originais\joao-ozonteck\images\d\`, otimizar em AVIF e WebP (640 e 1280 px) e registrar no README que são ilustrativas.

## Ao terminar qualquer lote

Conferir transparência real, ausência de texto e de halo branco, rodar os testes da pasta `tests/`, atualizar “Fontes e limites” no `README.md` e acrescentar uma linha no Registro de `.kora/context/cliente-joao-ozonteck.md`.
