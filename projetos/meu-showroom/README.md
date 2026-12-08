# Meu Showroom — demonstração da Vitrine Ótica

## Finalidade e estado

Prévia local da **Vitrine Ótica** do Meu Showroom, produto em construção da Marcos Dev. A vitrine de joias, a automação de importação e a gestão de mensalidades não fazem parte desta primeira implementação.

**Estado em 08/12/2026:** demonstração publicada para mostrar a lojistas, a pedido de Marcos, em `https://marcosdevweb.com.br/projetos/meu-showroom/` (o GitHub Pages deste repositório usa o domínio `marcosdevweb.com.br`). Não está ligada a uma ótica ou estoque real. O arquivo `index.html` usa `noindex, nofollow`.

O documento de oferta e regras de negócio está em [`../../briefing/vitrines-digitais-oticas-e-joias.md`](../../briefing/vitrines-digitais-oticas-e-joias.md). Esta prévia não substitui os planos nem as decisões comerciais desse documento.

## Experiência

Refeita pelo Claude Code em 08/12/2026, seguindo o padrão de prévia em formato de app (`.kora/context/client-preview-app-pattern.md`) e a mensagem central do briefing: **a vitrine é totalmente customizada para cada ótica**.

- **Seis identidades na mesma vitrine.** A barra de demonstração no topo troca a página entre seis lojas fictícias, uma por tema base do processo de criação. Além de fontes, cores e textos, cada tema muda o **layout e os detalhes**:
  - *Maison Íris* (Luxuosa): fundo escuro, imagem do destaque à esquerda, filetes finos, botões em caixa alta espaçada, filtros sublinhados e numerais grandes.
  - *Ótica Bem-Te-Vi* (Acolhedora): formas orgânicas atrás do destaque, cartões arredondados em tons diferentes que balançam ao passar o mouse e passos coloridos.
  - *Visto* (Moderna): bordas grossas, sombras chapadas que "afundam" ao tocar, fundo quadriculado no destaque e etiquetas em verde-limão.
  - *Óptica Monteverde* (Clássica): layout centralizado, serifas Cormorant e Lora, verde-escuro com dourado, molduras duplas e filtros em itálico.
  - *Ótica Carmim* (Vibrante): vermelho em tela cheia no destaque, títulos em Anton em caixa alta tipo cartaz, amarelo de contraste e códigos em etiqueta vermelha.
  - *Ótica Maré* (Fresca): turquesa-petróleo com amarelo-sol, círculo de sol e faixa turquesa atrás do destaque, cartões brancos com sombra e filtros em pílula. Paleta inspirada na de uma ótica real prospectada, mas com loja, nome e marca fictícios.
  O tema fica na URL (`?tema=luxuosa|acolhedora|moderna|classica|vibrante|fresca`) para mandar um link direto de cada versão.
- **Assinatura visual:** a armação do topo entra "em foco", de borrada para nítida, com uma lente que se abre. Repete a cada troca de identidade e respeita `prefers-reduced-motion`.
- **Celular primeiro:** barra de abas fixa embaixo no formato da do Instagram: ícones com o nome pequeno embaixo, fundo liso, linha fina em cima e ícone e nome da tela aberta mais grossos. Ordem: Armações, Escolher, Orçamento (no meio), Favoritos e Conversar. A aba Orçamento fica em destaque, numa pílula na cor do botão do tema, que pulsa algumas vezes ao abrir a página.
- **Movimento de app nativo:** toque com resposta (o botão encolhe e volta com mola), aba que dá um pulinho ao ser escolhida, coração que bate e solta partículas ao guardar, contador de favoritos que salta, aviso rápido ("Guardado nos favoritos", "Mensagem copiada") acima da barra, cards e blocos que entram em cascata ao rolar, fotos que aparecem suaves com brilho enquanto carregam, folhas que sobem com o conteúdo em cascata e descem ao fechar (também ao arrastar e com Esc), passos do orçamento que deslizam para o lado certo e troca de tema com transição de tela onde o navegador suporta. Com "reduzir movimento" ligado no aparelho, tudo isso some. A primeira tela mostra a promessa e os dois botões principais em 320 × 568 nos seis temas.
- **Folhas que sobem de baixo** (`<dialog>` com `showModal()`), que fecham pela pega, tocando fora ou com Esc. No desktop viram janelas. Âncoras diretas: `#escolher`, `#favoritos`, `#whatsapp`.
- **Assistente "Me ajude a escolher":** para quem → como vai usar → impressão desejada, com até três sugestões. Criança só recebe modelos infantis.
- **Preço em cada armação:** card, ficha, favoritos e mensagens mostram o preço da armação (sem lentes). Em promoção, o preço novo vem com o antigo riscado e um selo de desconto (`-20%`). A ficha avisa que as lentes entram no orçamento, conforme a receita. Os preços da demonstração são ilustrativos.
- **Filtrar e ordenar:** botão abaixo da busca abre uma folha com ordem (destaques, menor preço, maior preço) e grupos de filtro: Ofertas, Para quem, Preço (faixas), Formato, Cor (com amostra), Tamanho, Material e Aro. Dentro de um grupo as opções somam; entre grupos valem juntas. Cada opção mostra quantos modelos traria, e as que não trariam nenhum ficam apagadas. Os filtros escolhidos aparecem como pílulas removíveis ao lado do botão. Um grupo só aparece se o catálogo da loja tiver variedade nele (Marca aparece quando a loja mandar marca).
- **Catálogo:** atalhos por categoria com contagem, filtros com contagem, busca, favoritos com coração guardados no aparelho, 20 armações fictícias (10 de grau, 6 de sol e 4 infantis). A ficha de cada uma tem galeria com 4 fotos (frente, três-quartos, lateral e detalhe; troca por miniatura ou deslizando no celular), medidas (lente, ponte, haste e tamanho), ficha técnica (material, formato, aro, cor, lentes e público) e sugestões "Combina com". As especificações são de exemplo e servem para o lojista ver o que a ficha dele pode mostrar.
- **Pedir orçamento** (botão principal da ficha de cada armação e aba Orçamento da barra; o atalho "Sua receita" e o endereço `#receita` abrem direto no passo da receita, e `#orcamento` abre do começo): fluxo em 3 passos opcionais. (1) **Lente**: para quem é o óculos e como é a rotina, e a vitrine sugere visão simples ou multifocal e os tratamentos (antirreflexo, filtro de luz azul, fotossensível; controle de miopia para crianças). A lógica foi adaptada da prévia da Ótica D'Olho, sem prazo, marca de lente ou nome da loja. (2) **Receita**: o leitor em palavras simples; se a receita tem adição, a sugestão de lente passa para multifocal. (3) **Resumo**: armação, lente e receita com "Editar", e o botão "Pedir orçamento no WhatsApp". Cada passo pode ser pulado, e "Prefere falar direto?" manda um pedido sem preencher nada. Nada é guardado no aparelho.
- **Para o lojista:** a seção de venda mostra "O que vem na sua vitrine" como 8 benefícios ("Seu cliente escolhe antes de chamar. Você só responde."), cada um com uma animação curta do recurso funcionando: fotos que se revezam, mensagem chegando, receita preenchida, medidas contando, perguntas do assistente, favoritos somando, cores e fontes de lojas diferentes e atualização. As animações começam quando a seção aparece e ficam paradas para quem pede menos movimento no aparelho.
- **Mensagem pronta:** a consulta de um modelo, dos favoritos ou das sugestões do assistente monta uma única mensagem. Como não há ótica vinculada, a demonstração mostra a conversa e permite copiar o texto, sem enviar nada.
- **Venda do produto:** seção "A mesma vitrine. Seis lojas. Seis caras.", na identidade Meu Showroom (Boutique), com amostras clicáveis dos seis temas e o WhatsApp público da Marcos Dev.
- **Assinatura "por Marcos Dev"** discreta no rodapé (decisão 10 do briefing).

As lojas Maison Íris, Ótica Bem-Te-Vi, Visto e Óptica Monteverde são fictícias e estão marcadas como tal na página.

## Arquivos principais

- `index.html`: estrutura e conteúdo da demonstração.
- `styles/main.css`: visual e responsividade.
- `scripts/catalogo.mjs`: itens fictícios e regras puras (filtro, contagem, assistente, combina com, favoritos, mensagens).
- `scripts/temas.mjs`: as seis lojas fictícias e seus textos.
- `scripts/cadastro.mjs`: **estrutura de cadastro** das armações (campos, listas fechadas, validação e planilha modelo). É o que pedimos ao lojista e o que alimenta os filtros.
- `scripts/filtros.mjs`: grupos de filtro, faixas de preço, contagem por opção e ordenação.
- `scripts/main.js`: interação do catálogo e do diálogo.
- `tests/catalogo.test.mjs`: 12 testes das regras puras, dos temas, da ficha técnica e da existência de todas as fotos.
- `scripts/receita.mjs` e `scripts/orcamento.mjs`, com `tests/receita.test.mjs` e `tests/orcamento.test.mjs`: leitor de receita, sugestão de lente e mensagem do orçamento.
- `tests/cadastro-filtros.test.mjs`: as 20 armações passam na validação de cadastro, preço e promoção, filtros, contagens e ordenação.
- `assets/images/`: 80 fotos ilustrativas (20 armações × 4 vistas) em AVIF/WebP, em 480 e 960 px, exceto as 8 fotos de frente antigas, só em 480 px.
- `assets/icons/`: logos oficiais selecionados por Marcos em 08/12/2026 (proposta C e diferenciação 03 para Óculos/Joias), incluindo SVGs, monograma e favicon em PNG. Os mestres e a orientação de uso estão em `C:\MarcosDev-Originais\meu-showroom\logo-oficial\`. Na demonstração, o favicon e o ícone de tela inicial usam o monograma, e a seção de venda usa o logo horizontal escuro. As lojas fictícias seguem com os próprios nomes.

## Mídia e proveniência

As oito imagens de armações foram **geradas como ilustrações de produto** para a prévia `projetos/otica-de-olho/` e copiadas em 08/12/2026 do diretório `assets/images/armacoes/`. Não são fotos nem produtos da Ótica D'Olho. Os arquivos otimizados foram preservados; não houve nova compressão. A origem está registrada no README da prévia anterior. As 12 armações novas e as vistas extras das 20 foram geradas pelo Codex em 08/12/2026; os PNG originais, `armacoes.json` e `revisar.html` ficam em `C:\MarcosDev-Originais\meu-showroom\images\armacoes\`, fora do repositório público.

Os nomes, códigos, características e preços da vitrine são exemplos inventados para demonstrar a interface. Não há disponibilidade nem marca atribuídas às armações.

## Cadastro das armações de cada loja

Quando uma ótica fechar, pedimos as armações nesta estrutura (definida em `scripts/cadastro.mjs`). A planilha modelo para mandar ao lojista é gerada a partir dela e fica fora do repositório, em `C:\MarcosDev-Originais\meu-showroom\cadastro\modelo-cadastro-armacoes.csv` (ponto e vírgula, abre direto no Excel em português; linhas 2 a 4 dizem o que é obrigatório, as opções e um exemplo).

| Campo | Obrigatório | Valores |
| --- | --- | --- |
| Código | sim | referência da loja |
| Nome na vitrine | sim | livre (formato + cor funciona bem) |
| Categoria | sim | Grau, Sol, Infantil |
| Para quem | sim | Feminino, Masculino, Unissex |
| Marca | não | livre; só aparece como filtro se a loja mandar |
| Preço (R$) | sim | preço normal da armação, sem lentes |
| Preço promocional (R$) | não | menor que o preço |
| Formato | sim | Redondo, Oval, Quadrado, Retangular, Gatinho, Aviador, Hexagonal, Esportivo, Máscara |
| Material | sim | Acetato, Metal, Titânio, TR90, Policarbonato, Acetato e metal |
| Aro | sim | Fechado, Meio aro, Fio de metal, Sem aro |
| Cor (como a loja chama) | sim | livre: "Preto fosco", "Rosé translúcido" |
| Cor no filtro | sim | Preto, Tartaruga, Dourado, Prata, Transparente, Vermelho, Rosa, Azul, Verde, Marrom, Cinza |
| Estilo | sim | Leve, Clássico, Marcante, Colorido (usado no "Me ajude a escolher") |
| Medidas | sim | lente-ponte-haste em mm, como gravado na haste |
| Cor da lente | só sol | livre |
| Faixa de idade | só infantil | livre, ex.: 5 a 8 anos |
| Detalhes | não | livre, separados por ponto e vírgula |
| Destaque | não | Sim ou Não |

As listas fechadas são de propósito: mantêm o filtro limpo ("Preto fosco" e "Preto brilhante" caem em Preto), enquanto o campo livre guarda o nome que a loja usa. O tamanho (P, M, G) sai da largura da lente e não precisa ser pedido. Se uma loja precisar de um valor novo numa lista (outro formato, por exemplo), ele entra em `cadastro.mjs` para todas as lojas. `validarArmacao()` aponta o que está faltando ou fora da lista antes de publicar.

## Validar localmente

```powershell
node --test projetos/meu-showroom/tests/catalogo.test.mjs projetos/meu-showroom/tests/receita.test.mjs projetos/meu-showroom/tests/orcamento.test.mjs projetos/meu-showroom/tests/cadastro-filtros.test.mjs
python -m http.server 8098
```

Abrir `http://localhost:8098/projetos/meu-showroom/`. Conferir os seis temas, celular (inclusive 320 × 568), desktop, teclado, filtros, ordem por preço, busca, favoritos, assistente, ficha e cópia da mensagem. A publicação depende de pedido explícito do titular.
