# Recheadinhos — conceito "O xis por dentro + Mata-mata"

Site conceito da Marcos Dev para o Recheadinhos (xis, Petrópolis, Porto Alegre), feito no processo "Nem Pediu, Levou". É uma **demonstração independente**: não é o site oficial, tem `noindex` e mostra esse aviso no topo e no rodapé.

## Estado

- **Publicado como conceito em 22/12/2026, a pedido de Marcos ("publica como conceito pra eu ver no celular").** Em https://marcosdevweb.com.br/projetos/recheadinhos/ com `noindex`. A casa não foi contatada.
- Ficha do cliente e registro: [`.kora/context/cliente-recheadinhos.md`](../../.kora/context/cliente-recheadinhos.md).
- URL: https://marcosdevweb.com.br/projetos/recheadinhos/

## A ideia

A casa avisa no cardápio que não corta o lanche ao meio. O site mostra cada xis aberto ("Aberto ao meio, só aqui."). Para quem não consegue escolher, o botão "Tá na dúvida? Escolhe teu campeão!" abre um mata-mata entre os 9 xis, ligado à vitória da casa no voto popular do FeXISval.

## O que a página faz

- **Abertura (só deste site):** uma página de HQ se monta em cerca de 2,7 s. Três quadros com fotos reais entram com "SLURP!", "ESTICA!" e "HUMMM!", o carimbo do logo cai com "TUM!" e "Recheado de verdade", e tudo sai voando para revelar o site. Aparece uma vez por visita. Um toque ou o botão "Pular" corta a abertura. Ela não aparece com "reduzir movimento" nem em link com `#`.
- **O xis aberto:** a foto real do xis cortado aparece direto, com uma onomatopeia no estilo da embalagem e um efeito leve em alguns sabores. Há fiapos e vapor no Carne de Panela, milho pulando na Salada, chiado no Coração, farelo de bacon no Queijo Coalho e no Bacon com Carne, e folhas no Vegetariano. Não há molho escorrendo: saiu a pedido de Marcos.
- **Ingredientes anotados à mão:** em vez de pontos para tocar, cada ingrediente ganha uma etiqueta de HQ do lado oposto da foto. Uma seta desenhada leva a etiqueta até um círculo amarelo em volta do ingrediente, e as etiquetas aparecem uma a uma. O botão "Ver a foto limpa" esconde as anotações. A lista completa, tirada da descrição oficial da Brendi, fica no card abaixo.
- **Trocar de sabor:** a pessoa arrasta a própria foto para o lado, e ela encaixa no próximo xis, como num álbum. Embaixo da foto ficam as setas, as bolinhas que mostram em qual dos 9 está e a dica "Arrasta o xis pro lado". Na primeira visita, a foto dá um empurrãozinho para mostrar que dá para arrastar. O trilho de miniaturas continua para pular direto a um sabor.
- **Pedir:** cada sabor leva direto à página do produto na Brendi.
- **Mata-mata:** sorteio, repescagem, quartas, semifinal e final (8 duelos), telas de classificados, campeão com confete, "Pedir o \<campeão\>", "Jogar de novo" e "Compartilhar minha chave". Este último gera uma imagem de 1080x1350 e usa o compartilhamento do celular; no computador, baixa a imagem.
- **Horário:** "Aberto até 23h30" ou "Fechado · abre ... às 18h", no fuso de São Paulo, de terça a domingo, das 18h às 23h30, com a semana e o dia de hoje marcado.
- **A casa:** card do FeXISval com link da GZH, endereço e Instagram.
- **Acessibilidade:** Esc fecha o jogo e o foco é visível. A vibração só acontece depois de um toque. Com "reduzir movimento", não há abertura, partículas nem animação das etiquetas.

## Arquivos

- `index.html`: estrutura, metadados (`noindex`, og, JSON-LD de restaurante, sem nota nem preço).
- `styles/main.css`: identidade (amarelo `#ffd21d`, vermelho `#e9422f`, marrom `#2b140b`, creme), retícula e sombras de HQ, celular primeiro e duas colunas a partir de 960 px.
- `scripts/dados.js`: dados da casa e os 9 xis (descrição oficial, link Brendi, efeito, pontos de ingrediente).
- `scripts/logica.js`: regras puras (horário, torneio, sorteio com semente, posição das etiquetas). Testadas.
- `scripts/main.js`: abertura, efeitos em canvas, etiquetas e setas desenhadas, trilho, jogo e imagem para compartilhar.
- `tests/logica.test.js`: testes automáticos.
- `assets/images/`: `corte/` (fotos abertas, 640 e 1080, AVIF e WebP), `mini/` (240), `marca/` (logo) e `compartilhar.jpg` (prévia do link, 1200x630). Cerca de 3,4 MB no total; cada tela carrega só o que usa.

## Fontes e originais

- Fotos e descrições: cardápio público da casa na Brendi, consultado em 22/12/2026. O acervo e o catálogo ficam fora do repositório, em `C:\MarcosDev-Originais\recheadinhos\pesquisa-2026-12-22\`.
- Preparação das imagens: `C:\MarcosDev-Originais\recheadinhos\site\` (`fontes.py`, `preparar.py`, `compartilhar.py`). Os arquivos de lá foram otimizados para o site com o otimizador local. Os originais não foram alterados.
- FeXISval: reportagem da GZH, citada como vitória da casa no voto popular, sem atribuir a um sabor.

## O que é real e o que é ilustrativo

- **Real:** fotos, nomes, descrições, endereço, horário, links da Brendi e o prêmio.
- **Ilustrativo:** as gotas, os fiapos, o milho e os outros efeitos são desenhados por cima das fotos, e a posição das etiquetas foi marcada à mão. O site avisa que o xis chega inteiro.
- **Bacon com Carne:** a casa só tem foto fechada, e o site mostra uma nota sobre isso.
- **Sem preços** (o valor fica na Brendi; há teste para isso) e **sem WhatsApp** (o número público tem dígitos fora do padrão).
- O primeiro sabor é o Cura TPM, o mais citado na reportagem. O Codex sugeriu começar pelo Carne de Panela; para trocar, basta mudar a ordem em `dados.js`.

## Verificação (22/12/2026)

- `node --test tests/logica.test.js`: 8 de 8 passando. Cobre os 9 xis com fotos e links, ausência de preço, horário no fuso, as 4 fases e os 8 duelos do torneio, os classificados, o sorteio, o texto do campeão, o corte e as metades.
- No navegador (servidor local, 320, 375, 390 e 1440 px): sem rolagem lateral. Testei o gesto de corte, o botão Cortar, "Fechar de novo", os sabores pelo trilho (efeitos conferidos em Cura TPM, Carne de Panela, Queijo Coalho, Salada e Frango), os pontos de ingrediente, o jogo inteiro até o campeão, Jogar de novo, Esc, a imagem para compartilhar (PNG gerado e conferido) e a ausência de erros no console da versão atual.
- Não testado em aparelho físico: vibração, compartilhamento nativo do celular e desempenho em celular fraco.

## Para ver localmente

Na pasta do repositório:

```powershell
python -m http.server 8147 --bind 127.0.0.1 --directory projetos/recheadinhos
```

Depois abra `http://localhost:8147/`.

## Antes de mostrar à casa

- Mandar o link à casa é decisão de Marcos.
- Confirmar o uso das fotos do cardápio e do logo (direitos de imagem).
- Conferir se a disponibilidade dos sabores mudou (a Calabresa estava indisponível e ficou de fora).

## Segunda versão (22/12/2026)

Pedido de Marcos: tirar o gesto de cortar, mostrar o xis já cortado, criar uma abertura só para este site e mostrar os ingredientes de outro jeito, sem os pontos para tocar.

- Feito: abertura em página de HQ, xis aberto direto e ingredientes com etiquetas, setas e círculos desenhados. O gesto, a faca, o pão fechado e as imagens dele (`marca/tampa-*`) saíram. A chamada virou "Aberto ao meio, só aqui." e a imagem de prévia do link foi refeita.
- Verificado: 8 de 8 testes passando, com um teste novo das etiquetas nos 9 xis (lado, dentro da foto e sem sobreposição). No navegador, em 390 e 1440 px: abertura, Pular, os 9 sabores com etiquetas, foto limpa e o jogo até o campeão. Console sem erros e sem rolagem lateral.
- **Publicada em 22/12/2026, a pedido de Marcos ("pode publicar pra eu ver no celular").**

## Terceira versão (22/12/2026, local)

Pedido de Marcos: tirar o molho escorrendo e melhorar a passagem de um xis para outro.

- Feito: sem gotas escorrendo (a Nutella, o mel e o queijo derretido não pingam mais). As fotos viraram um carrossel que se arrasta com o dedo e encaixa em cada sabor. As setas e as bolinhas ficaram embaixo da foto, para não tampar as etiquetas, e as setas repetidas do trilho saíram.
- Verificado: testes 8/8. No navegador, em 390 e 1440 px: arrastar até o 3º sabor troca nome, card, etiquetas e bolinhas. A seta e as miniaturas levam a foto ao sabor certo. Sem rolagem lateral e sem erros novos no console. O arraste com o dedo de verdade precisa ser conferido no celular.
- **Publicada em 22/12/2026**, junto com o pedido pelo WhatsApp.

## Pedido pelo WhatsApp (22/12/2026, local)

Pedido de Marcos: montar o pedido no site e mandar pronto para o WhatsApp da casa, onde a IA da Brendi fecha a compra, como no Astro Burger.

Na Brendi da casa, em 22/12/2026:

- Os xis não têm opções para escolher, só um campo "Observações".
- Formas de entrega: entrega com taxa de R$ 10 a R$ 14, conforme a distância, ou retirada no local, pronta em 15 a 20 min. Não há pedido mínimo.
- Formas de pagamento: só online, por Pix ou cartão de crédito (Visa, Mastercard, Elo), além de Apple Pay e Google Pay. Dinheiro, cartão na entrega e vale estão desligados.
- Fechamentos: 24 e 25/12 e de 31/12 a 03/01.

O que foi feito:

- **Jornada.** Botões "Quero o [sabor]" e "Pedir meu campeão", mais a aba e o topo "Meu pedido", abrem a sacola. Nela dá para mudar a quantidade, escrever uma observação por xis, adicionar outros xis e bebidas (Sprite e Calabresa em falta ficaram de fora). Depois vêm entrega ou retirada, com busca do CEP pelo ViaCEP, o nome, o pagamento (Pix ou cartão online) e a mensagem pronta.
- **Mensagem.** Segue o formato que a Brendi já leu certo no Astro Burger: uma informação por linha e nomes iguais aos do cardápio dela. Nada fica guardado.
- **Preços.** Valores atuais da Brendi; o rodapé diz que a casa confirma na conversa. Com a casa fechada, um aviso diz que dá para montar agora e mandar quando abrir. Os fechamentos de fim de ano entraram no horário.
- **Arquivos.** `scripts/pedido.js` (novo), mais `dados.js`, `logica.js`, `main.js`, `index.html` e `styles/main.css`.

Verificação:

- 13 de 13 testes passando: mensagem de entrega e de retirada, campos obrigatórios, pagamento só online, link `wa.me` e fechamentos.
- No navegador, em 375 e 1440 px: sacola, observação, bebidas, CEP preenchendo rua e bairro, avisos de campo faltando, mensagem final e o botão do campeão. Console sem erros e sem rolagem lateral.

Pendente:

- **WhatsApp da casa.** O Linktree aponta para `wa.me/555122953715905`, que tem um dígito a mais. Enquanto Marcos não confirmar o número, o botão final aparece como "WhatsApp da casa a confirmar". Para ligar, basta preencher `WHATSAPP` em `scripts/dados.js`.
- **Leitura pela IA.** Não foi testado se a IA da Brendi desta casa lê a mensagem. Marcos faz o teste real; não mandar mensagem à casa.
- **Publicada em 22/12/2026**, a pedido de Marcos ("pode publicar pra eu ver no celular"), junto com a terceira versão.

## Compartilhamento em 22/12/2026

Open Graph e Twitter Card usam assets/images/og-mata-mata.jpg (1200 × 630), com as fotos de Carne de Panela e Cura TPM do projeto e identificação de conceito independente. O envio pelo WhatsApp continua desativado.
