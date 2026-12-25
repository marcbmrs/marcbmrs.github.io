# Guia de imagens — Cia Só Split

Todas as imagens desta prévia são **ilustrativas**, geradas por IA pelo Codex CLI em 25/12/2026. Nenhuma é foto de serviço do Jackson, e a página diz isso em cada uma. Quando as fotos reais chegarem, elas entram no lugar e os selos saem.

## O que existe

| Nome | Uso | Observação |
|---|---|---|
| `hero-sala` | primeira tela | parede livre nos 42% da esquerda, para o título; aparelho a 69% × 22% |
| `perto-varanda` | foto principal de “De perto” | mostra aparelho interno, canaleta, unidade externa e dreno na mesma cena |
| `detalhe-acabamento`, `detalhe-tubulacao`, `detalhe-externa`, `detalhe-drenagem` | closes dos quatro pontos | cortados em 16:10 pelo CSS |
| `servico-instalacao`, `servico-manutencao` | seção de serviços | fundo azul-escuro, para a seção escura |
| `ambiente-quarto`, `ambiente-sala`, `ambiente-home-office` | galeria | |
| `og-cia-so-split-v1.jpg` | arte de compartilhamento 1200 × 630 | fonte em `C:\MarcosDev-Originais\cia-so-split\images\og\og.html` |

Cada foto existe em `-768w` e `-1280w`, em `.avif` e `.webp`. Originais PNG de 1536 × 1024 em `C:\MarcosDev-Originais\cia-so-split\images\a\` e `b\`, fora do repositório, junto com o pedido (`pedido.md`), o registro (`log.txt`) e o relatório de posições (`relatorio.md`).

## Como trocar por fotos reais

1. Salvar a foto original, na horizontal, em `C:\MarcosDev-Originais\cia-so-split\images\reais\`, com o mesmo nome da imagem que ela substitui (por exemplo `perto-varanda.jpg`). Proporção 3:2 evita cortes.
2. Gerar os derivados:

   ```powershell
   node C:\MarcosOS\tools\image-optimizer\optimize-images.mjs --input "C:\MarcosDev-Originais\cia-so-split\images\reais" --output "C:\marcbmrs.github.io\projetos\cia-so-split\assets\images" --widths 768,1280 --write
   ```

   O otimizador só cria larguras menores que a do original: a foto precisa ter mais de 1280 px de largura.
3. No `index.html`:
   - **Foto principal de “De perto”:** ajustar `--x` e `--y` (em % da largura e da altura) nos quatro botões `.ponto` e, com os mesmos valores, nos quatro `<article class="detalhe">`. Um teste confere se batem.
   - **Primeira tela:** ajustar em `<div class="cena">` os atributos `data-aparelho` (x, y, largura, altura do aparelho), `data-saida` (a fresta por onde sai o ar) e `data-visor` (canto direito do visor), todos em fração da imagem, de 0 a 1.
   - Reescrever os textos alternativos e as legendas para descrever o trabalho real.
4. Tirar o selo “Imagem ilustrativa” só das imagens que forem fotos reais autorizadas, e ajustar a frase do rodapé e o teste de honestidade em `tests/pagina.test.js`.
5. Rodar `node --test tests/logica.test.js tests/pagina.test.js tests/navegador.test.js`.

Antes de publicar foto de cliente: autorização dele, sem rosto, sem placa, sem número de casa, e com os metadados removidos (o otimizador não copia EXIF).

## Fotos reais a pedir ao Jackson

Para até três trabalhos, com ao menos uma instalação nova:

1. Ambiente pronto, na horizontal, com luz natural, aparelho inteiro no quadro.
2. Close da tubulação ou da canaleta.
3. Close do dreno.
4. Close da unidade externa e do suporte.

Junto: bairro, tipo de serviço e autorização do cliente. Para a primeira tela, a melhor foto é a de frente, com parede livre de um dos lados.

## Pedidos usados (para gerar de novo ou variar)

Execução, em cada pasta de pedido:

```powershell
Get-Content pedido.md -Raw -Encoding utf8 | codex exec --sandbox workspace-write --skip-git-repo-check - *> log.txt
```

### Regras comuns

> REGRAS COMUNS (obrigatorias):
> - Use a ferramenta de geracao de imagens (image_generation). Fotografia fotorrealista de interiores, no padrao de catalogo premium de climatizacao e de revista de arquitetura: nitidez alta, materiais reais, luz natural suave de janela, cores fieis, sem aparencia de render 3D nem de ilustracao.
> - Todas as imagens em 1536x1024 (paisagem), PNG opaco.
> - Paleta do conjunto: paredes branco-quente lisas, piso de madeira clara, tecidos em cinza-prata, detalhes em azul intenso (#1553d8 aproximado) e azul-claro, metais e objetos em grafite. Casa brasileira contemporanea, elegante e aconchegante, arrumada, sem excesso de objetos.
> - O ar-condicionado e sempre um split hi-wall branco, moderno, de linhas simples, SEM logotipo, SEM marca, SEM adesivos, SEM texto. E o mesmo modelo em todas as imagens.
> - Sem pessoas de corpo inteiro e sem rostos. Sem texto, letras, numeros, logotipos ou marca dagua em nenhum lugar da imagem (nem em livros, quadros, telas ou embalagens).
> - Sem neve, gelo, fumaca, vapor ou efeitos de ar visiveis. Aparelhos desligados, com a aleta fechada, salvo indicacao contraria.
> - Instalacao impecavel: aparelho nivelado, rente a parede, sem fios nem tubos aparentes dentro de casa, salvo indicacao contraria.
> - Salve cada arquivo NESTA pasta de trabalho com exatamente o nome indicado. Confira dimensoes e refaca a imagem que fugir da composicao pedida. Nao crie outros arquivos alem das imagens e de um relatorio curto (relatorio.md) dizendo, para cada imagem, onde ficou o aparelho (posicao aproximada em % da largura e da altura). Nao altere nada fora desta pasta.

### Primeira tela e detalhes


1. hero-sala.png - Sala de estar contemporanea fotografada de frente (camera perpendicular a parede, na altura dos olhos, lente 35 mm, linhas verticais retas). COMPOSICAO OBRIGATORIA: os 42% da ESQUERDA da imagem mostram apenas parede branca-quente lisa e vazia, do teto ao rodape, sem quadro, sem movel, sem luminaria, sem janela (esse espaco recebera um titulo por cima). O split fica na parede no alto, com o centro a cerca de 68% da largura e 20% da altura da imagem, ocupando cerca de 22% da largura, inteiro e bem visivel, com pelo menos 8% de parede livre acima dele. Abaixo dele, um sofa de tres lugares em tecido cinza-prata com duas almofadas azul intenso e uma azul-clara; ao lado esquerdo do sofa (por volta de 47% da largura) uma luminaria de piso fina, grafite, acesa em luz quente fraca; a direita uma planta de folhas verdes em vaso branco e, na borda direita, parte de uma janela alta com cortina de voil branco por onde entra luz do dia. Piso de madeira clara ocupando os 15% de baixo, com um tapete claro. Parede entre o split e o sofa limpa e vazia.

2. perto-varanda.png - UMA fotografia que mostra uma instalacao completa de split vista da varanda de um apartamento, de frente, luz do dia suave. A ESQUERDA (cerca de 45% da largura): porta de vidro de correr aberta, por onde se ve a sala, com o split interno instalado no alto da parede do fundo, bem visivel. A DIREITA: a parede branca externa da varanda com a unidade externa (condensadora branca, com grade circular do ventilador de frente para a camera, sem marca) apoiada em um suporte metalico tipo mao-francesa preso a parede, com calcos de borracha pretos sob os pes, centro da condensadora por volta de 72% da largura e 58% da altura. Da parede, acima da condensadora, sai uma canaleta branca reta e bem alinhada (acabamento da tubulacao) que desce na vertical ate a lateral da condensadora. Uma mangueira de dreno fina, branca, presa com abracadeiras, desce junto a parede com caimento ate um ralo no piso de porcelanato cinza-claro, perto de 60% da largura e 90% da altura. Tudo limpo, alinhado e organizado. Nada de fios soltos.

3. detalhe-acabamento.png - Close fotografico (lente 85 mm, pouca profundidade de campo) da lateral e da parte de baixo de um split interno branco instalado em parede branca-quente: aparelho perfeitamente nivelado e rente a parede, sem frestas, sem fios, sem tubos a vista. Luz natural lateral suave revelando o encontro limpo entre aparelho e parede.

4. detalhe-tubulacao.png - Close fotografico de uma canaleta branca de acabamento de tubulacao de ar-condicionado em parede externa branca: trecho reto, perfeitamente alinhado, com uma curva de 90 graus bem encaixada e o ponto em que a tubulacao atravessa a parede vedado com acabamento limpo. Em uma pequena abertura da canaleta aparecem dois tubos com isolamento termico preto, organizados lado a lado.

5. detalhe-externa.png - Close fotografico dos pes de uma condensadora branca de ar-condicionado apoiada em suporte metalico tipo mao-francesa pintado de branco ou cinza, preso a parede branca com parafusos: calcos de borracha pretos antivibracao entre o pe do aparelho e o suporte, parafusos bem apertados, tudo nivelado e limpo.

6. detalhe-drenagem.png - Close fotografico de uma mangueira de dreno de ar-condicionado, branca e fina, presa a parede branca com abracadeiras, descendo com caimento continuo ate um ralo quadrado de inox no piso de porcelanato cinza-claro de uma varanda. Uma unica gota na ponta da mangueira. Limpo e organizado.

### Ambientes e serviços


1. ambiente-quarto.png - Quarto de casal contemporaneo fotografado de frente: cama com cabeceira estofada azul-marinho, roupa de cama branca com manta azul intenso, duas mesas de cabeceira de madeira clara com pendentes grafite, janela com cortina de voil a esquerda. O split esta na parede no alto, bem visivel, centro por volta de 60% da largura e 18% da altura.

2. ambiente-sala.png - Sala de estar integrada a sala de jantar, fotografada em leve angulo (cerca de 20 graus): sofa cinza-prata com almofadas azuis, mesa de jantar de madeira clara com cadeiras grafite ao fundo, estante baixa, planta, luz do dia. O split esta no alto da parede principal, bem visivel no terco superior da imagem.

3. ambiente-home-office.png - Home office contemporaneo fotografado de frente: mesa de madeira clara com monitor desligado (tela escura, sem nada escrito), cadeira grafite, prateleiras com livros de lombada lisa sem texto e um vaso, planta, janela com cortina a direita. O split esta na parede no alto, bem visivel, centro por volta de 45% da largura e 18% da altura.

4. servico-instalacao.png - Fotografia de servico em andamento: duas maos com luvas de trabalho cinza segurando um nivel de bolha de aluminio apoiado sobre um split interno branco recem-fixado na parede branca, conferindo o nivelamento. Enquadramento fechado no aparelho e nas maos, sem rosto. Ao fundo, desfocada, uma escada de aluminio. Fundo predominantemente escuro azul-marinho ou em penumbra para dar contraste, com o aparelho bem iluminado.

5. servico-manutencao.png - Fotografia de servico em andamento: duas maos com luvas de trabalho cinza retirando o filtro de tela de um split interno branco com a tampa frontal erguida, instalado em parede branca. Enquadramento fechado no aparelho e nas maos, sem rosto. Filtro limpo, em tela fina. Fundo predominantemente escuro azul-marinho ou em penumbra para dar contraste, com o aparelho bem iluminado.

## Imagens que ainda valeria gerar ou fotografar

- **Versão vertical da primeira tela** (1024 × 1536), com o aparelho no terço de cima e o sofá embaixo, para o celular mostrar mais do ambiente sem ampliar a foto horizontal.
- **Segunda instalação para “De perto”**, por exemplo unidade externa no piso ou em laje, para alternar entre dois trabalhos.
- **Retrato ou foto de trabalho do Jackson**, autorizada, para a seção de contato. Não gerar por IA: pessoa real só com foto real.
