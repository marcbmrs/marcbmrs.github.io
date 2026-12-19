# Classe Veículos: salão com portões (conceito)

## Finalidade e estado
Conceito de site da Marcos Dev para a Classe Veículos, revenda de seminovos de Viamão (RS). Não é o site oficial, não foi encomendado pela loja e está com `noindex`. Construído e publicado como conceito em 19/12/2026, a pedido de Marcos.

URL: `https://marcosdevweb.com.br/projetos/classe-veiculos/`

## Direção
- Ideia de Marcos: o site é o salão da concessionária, com três portões de cada lado e três carros no meio.
- Cada portão é um filtro: Hatch, Sedan, SUV, Picape, Híbrido e Até 90 mil. Ao tocar, os carros do salão voltam para a garagem e os do portão saem andando.
- Visual: salão à noite, azul-marinho e linhas de luz azul. Logo redesenhado em SVG a partir do PNG pequeno do site; pedir o arquivo oficial se virar projeto.

## O que a página faz
- Abertura com as luzes acendendo (uma vez por visita).
- Portão, filtro, setas ou arrasto trocam os carros. Com mais de três, a fila gira.
- Tocar no carro aproxima a câmera e abre a ficha: fotos reais, "Girar" (quatro lados), dados, opcionais e troca.
- "Ver todos": busca e preço máximo, do mais barato ao mais caro.
- "Tenho interesse" monta a mensagem com o carro e a troca. `LOJA.whatsapp` está vazio: no conceito nada chega à loja.
- Links diretos: `#suv`, `#carro-2170`.
- Com movimento reduzido no aparelho, os carros trocam sem animação.
- Os carros do salão são pintados num `<canvas>` (`pinta()` em `scripts/main.js`), não em elementos da página: com elementos, o celular travava. Os primeiros carros de cada portão são baixados com a tela parada.

## Arquivos
- `scripts/estoque.js`: gerado, não editar à mão.
- `scripts/dados.js`: loja, ofertas, portões e medidas do salão. `scripts/logica.js`: regras puras. `scripts/main.js`: tela.
- Testes: `node --test tests/logica.test.js`

## Fontes e originais
- Originais e scripts em `C:\MarcosDev-Originais\classe-veiculos\`: `gerar_carros.py` (Codex), `preparar.py` (imagens e dados) e `borrar_placas.py` e `borrar_mao.py` (rodar nessa ordem depois de `preparar.py fotos`).
- Real, lido em 19/12/2026: 28 carros do site da loja e 2 do Instagram (Agile e Kwid), com preço, km, fotos e opcionais; endereço, horário e nota do Google.
- Feito com IA: o salão e os quatro lados de cada carro, a partir das fotos da loja. A página avisa.
- Exemplo nosso: os três carros em "Ofertas". Não são promoção da loja.
- O site da loja tinha 46 anúncios; o conceito usa 28 deles mais os 2 do Instagram. Fotos com documentos, pernas ou placa do próprio carro ficaram de fora; placas legíveis de outros carros foram borradas.
