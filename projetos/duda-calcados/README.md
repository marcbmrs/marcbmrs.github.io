# Duda Calçados · conceito "A parede de caixas"

**Conceito independente da Marcos Dev. Não é o site oficial da loja.** A Duda Calçados não encomendou, não revisou e não aprovou esta página. Ela tem `noindex` e mostra o aviso na página, no palco da caixa e no rodapé.

- **Finalidade:** site conceito do processo "Nem Pediu, Levou" para a loja da Santa Isabel, em Viamão.
- **Estado:** **publicado como conceito em 22/12/2026**, por ordem de Marcos, depois de três rodadas na prévia local. `noindex`, aviso de conceito independente e WhatsApp desativado. A loja não foi contatada e não há vídeo.
- **URL pública:** https://marcosdevweb.com.br/projetos/duda-calcados/
- **Ficha e histórico:** `.kora/context/cliente-duda-calcados.md`.

## Como abrir

A página precisa de um servidor local, por causa das imagens AVIF/WebP e do `localStorage`.

```powershell
python -m http.server 8141 --directory C:\marcbmrs.github.io
```

Abrir `http://localhost:8141/projetos/duda-calcados/`. No Claude Code, a configuração `duda-8141` em `.claude/launch.json` faz o mesmo.

| Endereço | O que abre |
| --- | --- |
| `#caixa-sandalia-vizzano-dourada` (ou outro id de `scripts/dados.js`) | a caixa já fora da parede |
| `#balcao` | o balcão com os pares guardados |

## Direção (aprovada por Marcos em 22/12/2026)

Marcos escolheu "A parede de caixas", com os filtros por ocasião da ideia 2 e os vários pares com números independentes da ideia 3.

O site é o fundo da loja: um móvel de madeira escura com caixas de sapato e luz quente embaixo de cada prateleira. Na segunda versão todas as caixas levam a marca da Duda (reconstruída em texto) e usam três cores: preta, creme e kraft. Elas não repetem mais a caixa do fabricante que aparece na foto.

O percurso é um só:

1. **Parede.** Seis caixas têm etiqueta com miniatura do par. As outras são enfeite. O filtro por ocasião (Festa, Dia a dia, Verão) faz recuar as que não combinam.
2. **Puxar.** O toque tira a caixa da parede. A caixa 3D nasce exatamente em cima da caixa tocada, gira e pousa no balcão, com sombra.
3. **Abrir.** Arrastar a tampa para cima acompanha o dedo; soltar acima de 38% abre. Toque, Enter ou Espaço abrem de uma vez. A luz de dentro aparece já com a tampa levantando. O selo solta, as duas folhas de papel de seda abrem uma depois da outra e o calçado recortado sobe e fica flutuando sobre a caixa, com sombra. O recorte é uma ilustração gerada com IA, identificada na tela; o botão "Ver foto original" abre a foto real da publicação, ampliável.
4. **Número.** A pessoa escolhe o número e guarda no balcão. O mesmo modelo pode entrar mais de uma vez, cada um com seu número.
5. **Balcão.** Lista os pares, deixa trocar o número ou tirar cada um e monta uma mensagem só, com modelo, marca, número, link da publicação e a unidade Santa Isabel. "Copiar mensagem" funciona. "Abrir no WhatsApp" fica desativado e explica o motivo.

Não há preço, estoque, horário, telefone, nota do Google nem pagamento. A página diz mais de uma vez que quem confirma a disponibilidade é a loja.

## Arquivos

| Caminho | Papel |
| --- | --- |
| `index.html` | estrutura, metadados, JSON-LD (`ShoeStore`, só nome, endereço e Instagram), palco e balcão em `<dialog>` |
| `styles/main.css` | parede, caixa 3D em camadas, tampa, papel de seda, foto, ficha, balcão, telas baixas e movimento reduzido |
| `scripts/dados.js` | loja, ocasiões e os seis pares (sem telefone) |
| `scripts/logica.js` | regras puras: filtro, grade de números, balcão, mensagem, link de WhatsApp, persistência |
| `scripts/main.js` | tela: parede, voo da caixa, arrasto da tampa, números, balcão, foco, rotas por endereço |
| `tests/logica.test.js` | 10 testes das regras |
| `scripts/som.js` | efeitos sonoros opcionais, sintetizados no navegador, desligados por padrão |
| `tests/som.test.js` | 3 testes: som desligado por padrão, efeitos após ligar, navegador sem áudio |
| `tests/dados-estruturados.test.js` | 15 testes (seis da terceira rodada), entre eles: noindex e avisos, JSON-LD, ausência de WhatsApp, telefone e preço, fontes e fotos, regressão do filtro, recortes e identificação da ilustração |
| `assets/images/revelacao/` | seis calçados recortados (ilustrações com IA) e quatro texturas de ambiente, em 360w e 720w, AVIF e WebP |
| `assets/images/pares/` | seis fotos em 160w, 480w e 900w, AVIF e WebP |
| `assets/images/compartilhar.jpg` | 1200×630, captura da primeira tela com o aviso de conceito |
| `assets/icons/favicon.svg` | caixa com tampa |

### Como a caixa 3D funciona

A caixa é feita de CSS, com as texturas de papelão e seda por cima, em cinco camadas que recebem a mesma transformação (`--cam`): tampa, fundo, papel de seda de trás, frente e papel de seda da frente. O calçado fica entre o fundo e a frente. Assim a ordem das camadas decide quem cobre quem, sem depender de como cada navegador ordena planos 3D que se cruzam. A tampa passa para trás quando fica de pé (`tampa-atras`). As medidas da caixa estão em `em`, então ela escala pelo `font-size` da cena.

## Fontes e originais

Lido em 22/12/2026.

- **Endereço:** Av. Liberdade, 1572, Santa Isabel, Viamão, conforme o [Google Maps](https://www.google.com/maps/place/?q=place_id:ChIJBf3G8M-dGZURPoUpd8zeIMU).
- **Fotos:** publicações de [@dudacalcadosrs](https://www.instagram.com/dudacalcadosrs/). O link de cada uma está em `scripts/dados.js` e no índice privado `C:\MarcosDev-Originais\duda-calcados\images\fontes-2026-12-22.csv`. Só entraram as seis fotos marcadas como vitrine. As três com prefixo `referencia-` mostram partes de pessoas e ficaram fora, assim como a imagem de perfil.
- **Originais e capturas:** `C:\MarcosDev-Originais\duda-calcados\` (`images\`, `capturas\` e o relatório `otimizacao-pares-2026-12-22.json`), fora do repositório.

O que é real e o que é escolha da Marcos Dev:

| Item | Origem |
| --- | --- |
| Fotos dos pares (etiquetas, balcão e "Ver foto original") | reais, das publicações da loja, sem alteração além do redimensionamento |
| Calçado recortado na abertura da caixa | **ilustração gerada com IA** pelo Codex a partir de cada foto. Há diferenças em tiras, acabamentos e inscrições, e parte do chinelo foi reconstruída. A página avisa e não descreve esses detalhes como confirmados |
| Papelão, madeira, papel de seda e ambiente ao fundo | texturas e cenário fictício gerados com IA. Não são fotos da loja |
| Caixas com a marca "Duda", selo e papel de seda com a marca | ilustração da Marcos Dev. A loja não tem, que se saiba, embalagem assim |
| Marcas (Vizzano, Beira Rio, Ecko Unltd.) | lidas no próprio produto ou na caixa da foto |
| Numeração 34 ao 39 da sandália dourada | informada na publicação de 21/12 |
| Numeração dos outros cinco pares | **não informada**. A faixa oferecida (33 ao 40, ou 34 ao 44 nos tênis) é só para a pessoa perguntar, e a página avisa |
| Nomes e descrições dos pares | descritivos, escritos pela Marcos Dev a partir da foto. Não são nomes de modelo |
| Ocasiões do filtro | classificação editorial da Marcos Dev |
| Marca "Duda Calçados" no topo | reconstruída em texto, com fonte parecida. O arquivo oficial deve ser pedido à loja |
| Caixas de enfeite, móvel e balcão | ilustração em CSS com as texturas acima |

## Verificações de 22/12/2026

- `node --test tests/logica.test.js tests/dados-estruturados.test.js`: 16 de 16 passando.
- Navegador (Chromium), em 375×812, 320×568 e 1280×800: parede, filtro por ocasião (Festa deixa três caixas à frente), puxar a caixa, abrir por toque e por arrasto, escolher número, guardar dois pares do mesmo modelo com números 37 e 39 mais um terceiro modelo, trocar e remover no balcão, mensagem e cópia.
- A caixa 3D nasce exatamente sobre a caixa da parede (posição e tamanho medidos, diferença de 0 px).
- Teclado: Enter na caixa abre o palco com foco na tampa, Enter abre a tampa, Esc devolve a caixa e o foco volta para a caixa da parede.
- Sem erros no console.

## Revisão local do Codex em 22/12/2026

Os 16 testes passaram. Chrome com recursos locais e fontes externas bloqueadas, em 390×844, 320×568 e 1280×800. Com movimento reduzido em 390×844, o balcão reuniu a dourada 37 e a prateada 38 na mesma mensagem. Sem envio.

O filtro Festa desativa três caixas, mas elas permanecem claras. Em `styles/main.css`, a animação `chama` de `.caixa--par` mantém o estado final com `both`. Testar `backwards` apenas nessa regra restaurou o escurecimento em 390×844. Ajuste aplicado apenas na sessão de teste. Sugestões para revisão de Marcos incluem destacar a marca na tampa, ampliar o produto na revelação e encurtar o cabeçalho. O site permanece na parada 3.

## Imagens para a segunda versão

Em 22/12/2026, Marcos autorizou preparar a segunda versão. Codex gerou imagens com IA a partir das seis fotos selecionadas e criou quatro elementos de cenário. Pacote pronto para integração local pelo Claude Code. A primeira versão continua intacta.

- Fontes privadas em `C:\MarcosDev-Originais\duda-calcados\images\revelacao\`. Cada PNG de produto corresponde ao JPG de mesmo nome na pasta acima. As fotos e as publicações vinculadas em `scripts/dados.js` continuam sendo a referência.
- Derivados em `assets/images/revelacao/<id>-360w.avif` e `-720w.avif`, com WebP equivalente. Usar o id de cada par de `scripts/dados.js`. Conferidos os 40 arquivos, as larguras e a presença de transparência nas 24 versões de calçados. Prévia dos dez AVIF de 720 px revisada sobre fundo escuro no Chrome.
- Ao abrir a caixa, mostrar o calçado isolado com `object-fit: contain`, sem moldura, e sombra sob o produto. O tênis cinza está vertical e pode girar no plano da tela para ficar com a sola embaixo. Carregar só o modelo selecionado. Oferecer “Ver foto original” com a foto real ampliável. Preservar fotos reais nas etiquetas e no balcão.
- Identificar a revelação como “Imagem ilustrativa gerada com IA”. Há diferenças nas tiras, acabamentos e inscrições. Parte da sola e da ponta do chinelo estava oculta ou cortada e foi reconstruída. Evitar apresentar esses detalhes como características confirmadas.
- Para ambientação, usar `papelao` sobre a cor da caixa, `madeira` nas prateleiras e `seda` nas abas internas. Aplicar a marca em camada separada na tampa e no papel. O `fundo` é um cenário fictício com prateleiras, opcional para a abertura. Evitar duplicar a estante da parede.
- Conferir o filtro descrito acima, toque, arrasto, teclado, movimento reduzido, troca entre ilustração e foto, dois números independentes e mensagem local. Atualizar a ficha e parar na revisão de Marcos.

## Segunda versão, implementada em 22/12/2026

Pedido de Marcos: caixas mais realistas com a marca, prateleiras de madeira e luz ambiente, abertura cinematográfica com papel de seda, calçado recortado flutuando com acesso à foto original, cabeçalho compacto, correção do filtro e balcão refinado, preservando o que já funcionava.

- **Caixas.** Textura de papelão sob a cor, marca na aba e no tampo da tampa, forro cru por dentro. Cores preta, creme e kraft.
- **Móvel.** Fundo, montantes e tábuas em madeira, fita de luz quente embaixo de cada prateleira e luz ambiente no alto da página.
- **Abertura.** Ambiente fictício desfocado ao fundo, tampo de madeira em perspectiva sob a caixa, luz que cresce com a tampa, selo, papel de seda com a marca em dois tempos, poeira de luz e raios lentos atrás do calçado.
- **Calçado.** Recorte com `object-fit: contain`, sem moldura, sombra própria e sombra sobre a caixa que encolhe quando ele sobe. Só o modelo aberto é carregado. O tênis preto vinha em pé: os quatro derivados foram refeitos deitados (giro de 90° a partir do PNG do Codex), sem alterar a fonte.
- **Foto original.** Botão com miniatura da foto real ao lado do calçado. Abre a foto da publicação em tela cheia; tocar amplia e dá para arrastar.
- **Cabeçalho.** Aviso e topo somam cerca de 65 px (antes, 86 px) e o título ficou menor. No celular de 375×812 aparecem três prateleiras e meia na primeira tela.
- **Filtro.** Causa confirmada: a animação de entrada `chama` usava `both` e segurava `filter: none`. Trocada por `backwards`; a caixa fora da ocasião agora escurece (brilho 0,3), encolhe e perde a sombra. Há teste de regressão.
- **Balcão.** Tampo de madeira no alto da folha, pares numerados, seletor de número em pílula, prévia da mensagem em balão e ações fixas no pé.

### Verificações da segunda versão

- `node --test tests/logica.test.js tests/dados-estruturados.test.js`: 19 de 19 passando.
- Navegador (Chromium) em 375×812, 320×568 e 1280×800: parede, filtro Festa (três caixas à frente, três com `brightness(0.3)` medido), puxar, abrir por toque e por arrasto parcial, os seis recortes em pé e deitados, "Ver foto original" com ampliação, dois números (40 e 42) do mesmo modelo, balcão, mensagem.
- Teclado: Enter abre o palco com foco na tampa, Enter abre, Esc devolve a caixa e o foco volta para a caixa da parede. Com a foto original aberta, fechar devolve ao palco.
- Sem erros no console.
- **Não conferido nesta rodada:** aparelho real (iPhone e Android) e movimento reduzido com a preferência ligada. As regras de movimento reduzido cobrem as animações novas, mas só foram lidas, não vistas.

### Revisão da segunda versão pelo Codex em 22/12/2026

Os 19 testes passaram. No Chrome com arquivos locais e fontes externas bloqueadas, foram revistas telas de 390×844, 320×568 e 1280×800. Os seis modelos abriram em 320×568 com movimento reduzido emulado e a tecla Esc devolveu o foco à parede. Em 390×844, o filtro Festa destacou três opções. A mensagem reuniu dourada 37 e prateada 38. Após trocar a primeira para 35 e remover a segunda, restou apenas a dourada 35. A foto original da dourada abriu. Nenhum envio.

Sugestões para revisão de Marcos, sem alteração na interface ou aprovação de publicação.

- Em `index.html` e `styles/main.css`, reservar espaço para `#ver-original` fora da silhueta. A miniatura cobre o calcanhar do chinelo em 390×844 e parte do tênis preto em 320×568.
- Em `scripts/main.js` e `styles/main.css`, guardar o chinelo 37 em 390×844. O botão volta a pedir o número, a confirmação fica abaixo da tela e o acesso ao balcão aparece parcialmente. Exibir o número guardado e a ação de ver o balcão na posição do botão usado. Preservar a opção de adicionar outro número.
- Em `styles/main.css`, avaliar luz difusa no lugar dos raios marcados e disposição em duas colunas para o desktop. Preservar a estante, a abertura e a identificação da ilustração.

## Terceira rodada de polimento, implementada em 22/12/2026

Pedido de Marcos: "Implemente todas as sete melhorias registradas", mantendo a estrutura, a identidade, as funções, as imagens e as animações. O [escopo](../../.kora/context/cliente-duda-calcados.md#terceira-rodada-de-polimento) está na ficha. Nada foi refeito: o HTML ganhou poucos elementos, o CSS novo fica num bloco só no fim de `styles/main.css` e o som é um arquivo à parte.

1. **Celular.** "Ver foto original" virou uma pílula numa faixa de 40 px acima do calçado, ao lado de "Ilustração gerada com IA", e não cobre mais nenhum modelo. Ao guardar, o botão dá lugar a "✓ Número 37 guardado no balcão", com "Continuar escolhendo" e "Ver meu balcão (n)" logo abaixo. Tocar em outro número traz o botão de volta para guardar mais um do mesmo modelo.
2. **Revelação.** Os raios marcados saíram. Entrou uma luz dourada difusa que respira devagar, seis partículas pequenas e lentas, sombra em duas camadas e flutuação mais curta (6 px).
3. **Toque no calçado.** O recorte inclina até 11° para os lados e 8° para cima e para baixo, seguindo o dedo ou o mouse, e volta sozinho. Arrastar só inclina; tocar sem arrastar abre a foto real no visualizador que já existia. A área usa `touch-action: pan-y`, então a página rola normalmente, e é um botão alcançável por teclado. Não há giro nem ângulo novo.
4. **Primeira tela.** Título "O teu próximo par / está aqui dentro." e apoio "Puxa uma caixa e descobre." Miniaturas das etiquetas maiores. A primeira caixa disponível tem relevo, contorno dourado, um reflexo que passa três vezes e a pista "Toca", que somem depois da primeira caixa aberta.
5. **Pares guardados.** A caixa do modelo ganha um selo dourado e a etiqueta, um contorno. O nome acessível da caixa passa a dizer, por exemplo, "Guardado no balcão: números 37 e 39". Atualiza ao adicionar, trocar número, remover, esvaziar e recarregar.
6. **Desktop.** A partir de 1000 px, só com CSS: apresentação e filtros à esquerda (fixos ao rolar) e estante à direita; na caixa aberta, calçado à esquerda e ficha à direita. Abaixo disso nada muda.
7. **Som.** Botão no cabeçalho e no palco, desligado ao abrir a página. Quatro efeitos discretos (caixa deslizando, tampa, papel de seda, confirmação) feitos na hora pelo navegador em `scripts/som.js`. Não há arquivo de áudio, então não há licença de terceiros envolvida. Nada toca sem a pessoa ligar, e a escolha não fica salva.

### Verificações da terceira rodada

- `node --test tests/logica.test.js tests/dados-estruturados.test.js tests/som.test.js`: 31 de 31 passando (os 19 anteriores e 12 novos: selo, confirmação, som desligado por padrão, título, faixa da foto original, desktop).
- Navegador (Chromium emulado) em 390×844, com o som ligado: os seis modelos abriram; em todos a caixa nasceu sobre a da parede com 0 px de diferença, "Ver foto original" ficou acima do calçado, o botão de guardar ficou na tela sem rolar e o foco voltou para a caixa certa.
- Chinelo, 390×844: guardar o 37 mostrou a confirmação e os dois botões sem rolar; guardar o 39 em seguida funcionou; a caixa passou a dizer "números 37 e 39".
- Selo: continuou depois de recarregar; remover o 37 deixou "número 39"; trocar para 35 atualizou; remover o último tirou o selo.
- Calçado: arrasto inclinou (8,8° e 3,2° medidos) e não abriu a foto; toque abriu a foto real; fechar devolveu o foco.
- Filtro Festa: três caixas à frente, três escurecidas.
- 320×568: sem rolagem lateral, pílulas sem se encostar. Depois de guardar, a página rola sozinha até a confirmação, porque a ficha não cabe inteira nessa altura.
- 1280×800: duas colunas na parede e na caixa aberta, foco no nome do par ao abrir.
- Sem erros no console.
- **Não conferido:** o som pelo ouvido (não há como escutar aqui; só foi verificado que toca sem erro e que começa desligado), movimento reduzido com a preferência ligada, toque real e aparelho real.

### Revisão da terceira rodada pelo Codex em 22/12/2026

31 testes passaram. Chrome local com fontes externas bloqueadas. Em 390×844, o chinelo 37 mostrou confirmação, ambas as ações e selo ao retornar. Em 320×568 com movimento reduzido emulado, os seis modelos abriram sem sobreposição da foto original. Conferidos também a foto do tênis preto, os números 38 e 39 e a mensagem local. Em 1280×800, estante e abertura em duas colunas. Controle de som ativado sem avaliar a qualidade do áudio.

Ajustes opcionais observados, sem mudança no site ou aprovação de publicação. Em 320 px, a faixa de filtros ocupa 364 px e exige deslizar para ler Verão inteiro. Em 1280 px com fonte alternativa, o título deixa “par” sozinho na linha. Em `scripts/logica.js`, considerar agrupar números por modelo para evitar repetir o link na consulta.

## Ajustes antes de publicar e publicação em 22/12/2026

Marcos aprovou a terceira versão e pediu os três ajustes apontados pelo Codex antes de publicar.

1. **Mensagem agrupada.** Cada modelo aparece uma vez, com todos os números ("números 40 e 42") e o link da publicação uma vez só.
2. **Filtros em 320 px.** Os quatro botões se ajustam à largura e cabem na tela sem deslizar.
3. **Título no desktop.** Cada linha fica inteira, inclusive com a fonte reserva; a coluna da esquerda ficou um pouco mais larga.

`node --test tests/logica.test.js tests/dados-estruturados.test.js tests/som.test.js`: 33 de 33. A publicação levou só esta pasta e uma linha em `projetos/README.md`. A conferência da versão online está registrada na ficha do cliente.

## Depois da publicação: ajustes de 22/12/2026

A caixa abrindo sozinha e a abertura da tampa foram publicadas em 22/12/2026, por ordem de Marcos. A galeria ainda não existe.

- **A caixa abre sozinha.** Pedido de Marcos. Ela pousa no balcão e abre cerca de 1,1 s depois do toque na parede. Tocar ou arrastar antes abre na hora. `node --test tests/*.test.js`: 34 de 34. Conferido no navegador em 390×844: abriu sem nenhum toque na tampa e não reabriu depois de devolvida à parede.
- **Galeria de quatro imagens por modelo.** Pedida ao Codex na ficha do cliente. Falta receber as imagens.
- **Abertura da tampa.** Escolhida por Marcos. A tampa preta com a marca em texto levanta e mostra a estante em 2,6 s. Toda em CSS (`.entrada` no fim de `styles/main.css`): some sozinha mesmo sem JavaScript. Uma vez por visita (`sessionStorage`), um toque pula, não aparece com movimento reduzido nem em link direto com `#`. `node --test tests/*.test.js`: 35 de 35. Conferida em 390×844 e 1280×800 por quadros parados; falta ver o ritmo em aparelho real.

## Pendências e limites

- **Não testado em iPhone nem em Android real.** A revisão foi feita com o celular emulado no Chromium. A caixa 3D e o arrasto merecem uma conferida no aparelho antes de gravar o vídeo.
- **Movimento reduzido** conferido por emulação no Chrome pelo Codex na segunda e na terceira versão. Falta conferir no aparelho.
- **Som não escutado.** Os quatro efeitos precisam ser ouvidos por Marcos no celular antes de qualquer gravação.
- **WhatsApp da unidade Santa Isabel não confirmado.** Enquanto `LOJA.whatsapp` for `null`, a página só copia a mensagem. Com o número em E.164, o botão passa a abrir `wa.me`.
- **Poucos pares e sem numeração** em cinco deles. Se o conceito avançar, pedir à loja fotos, modelos e grades.
- **As fotos são da marca, não da unidade.** Aparecer na parede não indica que o par existe na Santa Isabel.
- **Publicação só com ordem de Marcos para este site.**
