# AKVA Solutions — conceito independente

**Estado:** conceito publicado em 21/12/2026 a pedido de Marcos ("publica como conceito pra eu ver no celular"), com `noindex` e aviso de prévia sem vendas reais, em https://marcosdevweb.com.br/projetos/akva-solutions/. Não é o site oficial da marca, não há contratação registrada e a marca não foi contatada por esta publicação. O guia de trabalho do Claude e as fotos não usadas ficaram só no computador de Marcos. **Para o Codex:** publicar ajustes só com novo pedido de Marcos; não enviar o link à marca por conta própria.

Conceito para apresentar um drop sob encomenda e mostrar como cada aprovação simulada alimenta o lote de produção. Sem integração externa.

## Versão 4 — abertura com a carga (21/12/2026)

Ideia de Marcos: uma linha de Cavalaria Hipomóvel em carga e os blindados atrás. Ele escolheu silhuetas entre três opções.

- Ao abrir, oito cavaleiros atravessam a tela, quatro blindados vêm atrás, a lança vermelha corta e revela o showroom dividido. Cerca de 3,4 s, uma vez por sessão (`sessionStorage` `akva-carga`), com botão "Pular abertura", toque em qualquer lugar ou Esc. Não roda com redução de movimento. "Rever abertura" no rodapé.
- As silhuetas (`silhueta-cavaleiro.webp`, `silhueta-blindado.webp`) foram recortadas das imagens geradas pelo Codex (bordado do boné e patch do blindado); fontes em `C:\MarcosDev-Originais\akva-solutions\images\silhuetas\`. São arte ilustrativa, não arte oficial da marca.
- Verificação: teste automático cobre aparecer, pular e não voltar ao recarregar; sequência conferida por capturas em 390 e 1366 px. Fluidez em celular real não verificada.

## Versão 3 — mais produtos e galeria (21/12/2026)

Pedido de Marcos: mais produtos e mais fotos de cada um, com selo pequeno de produto inventado. As 20 imagens foram geradas pelo Codex; originais PNG fora do repositório, em `C:\MarcosDev-Originais\akva-solutions\images\gerados\`, e derivados AVIF e WebP de 480 e 800 px aqui.

- **Quatro produtos inventados** (índices 4 a 7 em `products`): Camiseta Mecanizada, Patch Mecanizada, Boné Cavalaria e Moletom Hipomóvel, cada um com três fotos. Levam o selo "Produto inventado" no cartão e na galeria. Nomes, artes e preços não são da marca.
- **Fotos extras dos quatro produtos reais:** geradas a partir das fotos reais e marcadas com o selo "Imagem ilustrativa". As fotos reais continuam primeiro e sem selo.
- **Galeria** com miniaturas na ficha de cada peça. Filtro "Bonés"; boné e patch têm tamanho único.
- **Para o Codex:** produto novo entra só no fim de `products`, com `lineOf` e as fotos em `views`; imagem gerada sempre com selo (`1` ilustrativa, `2` inventado). Antes de tratar como catálogo, trocar o que for inventado pelo que a marca confirmar.

## Versão 2 — showroom Hipomóvel × Mecanizada (21/12/2026)

Pedido de Marcos: experiência premium e interativa que una as duas Cavalarias, no conceito Marca que Ganha Vida, preservando o que já funcionava.

- **Abertura dividida.** A tela se parte em Hipomóvel (cavaleiro em campo) e Mecanizada (arte do blindado), separadas por uma lança vermelha. Dois botões escolhem o lado; a lança também pode ser arrastada ou movida pelo teclado. Cada lado leva à sua peça: Camiseta Hipomóvel ou Long Range. A sacola não muda ao alternar.
- **Arte em uso.** Na Hipomóvel, a abertura e a ficha alternam entre "A cavalo" e a estampa nas costas. O patch compara bolsa e colete. A Long Range usa um recorte só da estampa (`blindado-arte`).
- **Coleção.** Cada peça mostra a linha; a escolhida vem primeiro. A associação de peças às linhas é hipótese editorial (`lineOf` em `scripts/main.js`).
- **Encomenda explicada** na ficha, no pagamento e na seção "Do pedido ao lote".
- **Painel.** Depois da aprovação simulada, "Ver produção" abre o lote com a peça recém-entrada marcada ("+1 agora").
- **Preservado:** estado `akva-demo-v1`, ordem e chaves dos produtos, filtros, tamanho obrigatório, quantidades, pagamento simulado, CSV, limpeza, `noindex` e aviso de prévia.
- **Verificação em 21/12/2026:** `node tests/preview.cjs` passou em 320, 390 e 1366 px. Cobre linhas, peça aberta por cada uma, sacola preservada, troca de fotos, lança pelo teclado, selos, galeria, tamanho único, exclusão do último item, painel e CSV.
- **Não verificado:** aparelho físico, leitor de tela, Safari e Firefox. As fotos reais têm 800 px e perdem nitidez em telas grandes.
- **Para o Codex:** não recriar a abertura nem reordenar `products`. O empacotador da cópia independente fica em `C:\MarcosDev-Originais\akva-solutions\` e corta de `function picture` até o comentário `// fim-picture`.

- 21/12/2026: a capa do Moletom AKVA passou a ser a imagem ilustrativa da peça estendida, com selo, a pedido de Marcos; a foto real segue na galeria como "No corpo".
## Versão 5 — três melhorias de design (21/12/2026)

Pedidas por Marcos a partir de uma lista de sete sugestões do Claude (ele escolheu 1, 2 e 5).

- **Lança balançando.** Enquanto ninguém escolhe um lado, a divisão oscila devagar entre os dois (classe `balanca`); para no primeiro toque, arraste ou escolha, e não roda com redução de movimento.
- **Lado Mecanizada.** O fundo passou a ser a Camiseta Mecanizada em uso (produto inventado, com selo na lateral). A estampa Long Range virou a segunda vista do lado. O botão acompanha a vista: "Em uso" abre a Camiseta Mecanizada e "Long Range" abre a Long Range.
- **Comprar sem rolar.** Na ficha do celular, preço e "Adicionar à sacola" ficam fixos no rodapé.
- Verificação: `node tests/preview.cjs` em 320, 390 e 1366 px, cobrindo a oscilação, as duas vistas da Mecanizada e o botão visível sem rolar.

## Versão 6 — coleção, galeria, sacola e painel (21/12/2026)

Sugestões 3, 4, 6 e 7 da lista do Claude, pedidas por Marcos.

- **Coleção:** Camiseta Hipomóvel e Long Range ficam em destaque, maiores. Cada cartão tem uma segunda foto, que aparece com o mouse ou o foco; nos destaques ela alterna sozinha em telas de toque.
- **Galeria:** as fotos da ficha arrastam para o lado, as miniaturas acompanham, e um toque na foto amplia o ponto tocado. Trocar de foto não apaga mais o tamanho escolhido.
- **Sacola, pagamento e painel** mostram a miniatura de cada peça.
- **Painel:** resumo do lote por linha (Hipomóvel e Mecanizada), acima da lista por modelo e tamanho. O CSV não mudou.
- Verificação: `node tests/preview.cjs` em 320, 390 e 1366 px, cobrindo destaques, arraste e ampliação, tamanho preservado, miniaturas e soma por linha. O gesto de arrastar com o dedo foi simulado pela rolagem; não testado em aparelho físico.

- **Imagem de compartilhamento (21/12/2026):** `assets/images/capa-compartilhamento.jpg` (1200x630) e as marcações de compartilhamento no `index.html`, para o link mostrar capa no WhatsApp. Marcos escolheu a opção C (foto real da Camiseta Hipomóvel com três peças); as três opções e o HTML de origem ficam em `C:\MarcosDev-Originais\akva-solutions\images\compartilhamento\`. A página continua `noindex`.

- Abra `index.html`. Layout em `styles/main.css`, catálogo e fluxo em `scripts/main.js`.
- Seis fotos selecionadas dos anexos, mais o recorte `blindado-arte` (380 e 760 px), e otimizadas em AVIF e WebP. Fontes em `C:\MarcosDev-Originais\akva-solutions\images`. A cópia independente `previa-akva.html` na pasta acima é um retrato da entrega e precisa ser atualizada se o site mudar.
- Marca gráfica provisória, preços, nomes e variações ilustrativos. Confirmar catálogo, licença das fotos, identidade e prazos antes de qualquer uso público.
- Sacola e lote ficam no navegador. O CSV agrupa por modelo e tamanho. Sem autenticação, dados pessoais, cobrança, cálculo de frete ou envio de pedidos. Mercado Pago apenas simulado.
- Com Playwright disponível no Node e Chrome instalado, executar `node tests/preview.cjs` nesta pasta. Aceita caminho absoluto do HTML independente como argumento. Testado nas duas versões em 320, 390 e 1366 px, incluindo filtro, tamanho obrigatório, quantidades, aprovação, recarga, agrupamento, CSV e limpeza. Revisão visual em 390 e 1366 px. Falta validação em aparelhos físicos.

