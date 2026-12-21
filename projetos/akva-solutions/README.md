# AKVA Solutions — conceito independente

**Estado:** conceito publicado em 21/12/2026 a pedido de Marcos ("publica como conceito pra eu ver no celular"), com `noindex` e aviso de prévia sem vendas reais, em https://marcosdevweb.com.br/projetos/akva-solutions/. Não é o site oficial da marca, não há contratação registrada e a marca não foi contatada por esta publicação. O guia de trabalho do Claude e as fotos não usadas ficaram só no computador de Marcos. **Para o Codex:** publicar ajustes só com novo pedido de Marcos; não enviar o link à marca por conta própria.

Conceito para apresentar um drop sob encomenda e mostrar como cada aprovação simulada alimenta o lote de produção. Sem integração externa.

## Versão 4 — abertura com a carga (21/12/2026)

Ideia de Marcos: uma linha de Cavalaria Hipomóvel em carga e os blindados atrás. Ele escolheu silhuetas entre três opções.

- Ao abrir, oito cavaleiros atravessam a tela, quatro blindados vêm atrás, a lança vermelha corta e revela o showroom dividido. Cerca de 3,4 s, uma vez por sessão (`sessionStorage` `akva-carga`), com botão "Pular abertura", toque em qualquer lugar ou Esc. Não roda com redução de movimento. "Rever abertura" no rodapé.
- As silhuetas (`silhueta-cavaleiro.webp`, `silhueta-blindado.webp`) foram recortadas das imagens geradas pelo Codex (bordado do boné e patch do blindado); fontes em `C:\MarcosDev-Originais\akva-solutions\images\silhuetas\`. São arte ilustrativa, não arte oficial da marca.
- Verificação: teste automático cobre aparecer, pular e não voltar ao recarregar; sequência conferida por capturas em 390 e 1366 px. Fluidez em celular real não verificada.

- Abra `index.html`. Layout em `styles/main.css`, catálogo e fluxo em `scripts/main.js`.
- Seis fotos selecionadas dos anexos, mais o recorte `blindado-arte` (380 e 760 px), e otimizadas em AVIF e WebP. Fontes em `C:\MarcosDev-Originais\akva-solutions\images`. A cópia independente `previa-akva.html` na pasta acima é um retrato da entrega e precisa ser atualizada se o site mudar.
- Marca gráfica provisória, preços, nomes e variações ilustrativos. Confirmar catálogo, licença das fotos, identidade e prazos antes de qualquer uso público.
- Sacola e lote ficam no navegador. O CSV agrupa por modelo e tamanho. Sem autenticação, dados pessoais, cobrança, cálculo de frete ou envio de pedidos. Mercado Pago apenas simulado.
- Com Playwright disponível no Node e Chrome instalado, executar `node tests/preview.cjs` nesta pasta. Aceita caminho absoluto do HTML independente como argumento. Testado nas duas versões em 320, 390 e 1366 px, incluindo filtro, tamanho obrigatório, quantidades, aprovação, recarga, agrupamento, CSV e limpeza. Revisão visual em 390 e 1366 px. Falta validação em aparelhos físicos.

