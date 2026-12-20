# D'Kar Veículos: O mirante (conceito)

## Finalidade e estado
Conceito de site da Marcos Dev para a D'Kar Veículos, revenda de seminovos de Porto Alegre. Não é o site oficial, não foi encomendado pela loja e está com `noindex`. Construído em 20/12/2026 a pedido de Marcos. **Publicado como conceito em 20/12/2026, a pedido de Marcos, para ele ver no celular.**

URL: `https://marcosdevweb.com.br/projetos/dkar-veiculos/`

## Direção
- Cada carro parado num mirante do Morro da Cruz, de onde vieram o Derik e a Karol, com Porto Alegre acesa embaixo e a cruz do morro ao fundo.
- O carro é o centro da tela; a história aparece no cenário e em quatro placas, sem detalhes de saúde e sem rosto.
- A página vai da noite ao amanhecer. Cores da loja: preto azulado, dourado e branco.

## O que a página faz
- Abertura: a câmera sobe o morro e as luzes acendem (uma vez por visita).
- Arrastar, setas na tela ou do teclado trocam o veículo: ele sai rodando e o próximo entra e pisca o farol.
- Faixas de preço: as luzes da cidade sobem e o mirante passa a mostrar só aquela faixa.
- Brindes: carro no mirante com o porta-malas aberto. Tocar num brinde (na imagem ou no botão) põe o nome dele em todas as mensagens, e a mesma escolha aparece na ficha. Lista e data em `BRINDES` e `CAMPANHA` (`scripts/dados.js`), tiradas do cartaz da loja de 11/12/2026. O texto diz sempre que varia conforme a negociação; não usar "ganhe" nem "concorra".
- Depois de 22/12/2026 (`LOJA.ultimoDia`) o horário vira "Em férias: confirma a volta" e a campanha deixa de aparecer como valendo.
- Estoque com os 70 veículos que têm foto: busca, carro ou moto, faixa de preço.
- Tocar no carro do mirante (ou em "Fotos e ficha") abre a ficha: todas as fotos reais, motor, câmbio, cor, portas, documentação, itens, campo de troca e mensagem pronta. `LOJA.whatsapp` está vazio: no conceito nada chega à loja.
- História com o Reel da loja incorporado pelo Instagram (`DhEMfY9yEsD`). Depende de o post seguir público; o Instagram carrega junto o próprio rastreamento. No vídeo aparecem os donos, e ele é deles.
- Link direto: `#v-5928433`. Com movimento reduzido no aparelho, troca sem animação.

## Arquivos
- `scripts/estoque.js`: gerado, não editar à mão. `scripts/dados.js`: loja, faixas e ordem de abertura. `scripts/logica.js`: regras puras. `scripts/main.js`: tela.
- Testes: `node --test tests/logica.test.js`

## Fontes e originais
- Em `C:\MarcosDev-Originais\dkar-veiculos\`: `estoque/estoque.json` e `estoque/fotos/` (73 anúncios, 576 fotos, lidos em 20/12/2026), `ferramentas/gerar.py` (imagens no Codex), `fichas.py` (fichas técnicas passadas a limpo e cores corrigidas), `preparar.py` (recorte, sombra, reflexo, fotos e dados), `pular-fotos.json`. O `ferramentas/baixar.py` leu os dados, mas travou nas fotos; elas vieram com `curl -K estoque/fotos.cfg`.
- Real: preço, km, ano, itens, fotos da ficha, endereço e horário.
- Feito com IA: cidade, muro, piso, cruz e os 31 veículos do mirante, a partir da primeira foto de cada um. A página avisa. A cruz é parecida com a real, não idêntica.
- Fora: 3 anúncios sem foto (EcoSport 2021, Focus 2017, Gol 2015) e 2 fotos (placa verdadeira na Toro, pessoa atrás do Fusca).

## Dados a confirmar
Dado que o anúncio não deixa claro aparece como "a confirmar" ou fica de fora. A lista está nos originais, em `anuncios-a-confirmar.md`.

## Pendências
- Não testado em celular de verdade.
- Preços e estoque são de 20/12/2026; reler antes de mostrar à loja.

## Continuidade para agentes
Contexto e registro: [cliente-dkar-veiculos.md](../../.kora/context/cliente-dkar-veiculos.md). Índice geral: [.kora/trabalho/README.md](../../.kora/trabalho/README.md).
