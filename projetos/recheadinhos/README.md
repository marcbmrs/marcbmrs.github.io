# Recheadinhos — conceito "O Corte + Mata-mata"

Site conceito da Marcos Dev para o Recheadinhos (xis, Petrópolis, Porto Alegre), feito no processo "Nem Pediu, Levou". É uma **demonstração independente**: não é o site oficial, tem `noindex` e mostra esse aviso no topo e no rodapé.

## Estado

- **Publicado como conceito em 22/12/2026, a pedido de Marcos ("publica como conceito pra eu ver no celular").** Em https://marcosdevweb.com.br/projetos/recheadinhos/ com `noindex`. A casa não foi contatada.
- Ficha do cliente e registro: [`.kora/context/cliente-recheadinhos.md`](../../.kora/context/cliente-recheadinhos.md).
- URL: https://marcosdevweb.com.br/projetos/recheadinhos/

## A ideia

A casa avisa no cardápio que não corta o lanche ao meio. O site corta por ela: a pessoa passa o dedo no pão e vê o recheio de verdade. Para quem não consegue escolher, o botão "Tá na dúvida? Escolhe teu campeão!" abre um mata-mata entre os 9 xis. A ideia vem da vitória da casa no voto popular do FeXISval.

## O que a página faz

- **O Corte (primeira tela):** um pão real fechado. O dedo, o mouse ou o botão "Cortar" corta o pão no ângulo do gesto. As duas metades se afastam e a foto real do xis cortado aparece a partir do ponto do corte.
- **Efeito próprio de cada sabor:** Nutella e morango escorrendo (Cura TPM), mel (Queijo Coalho e Vegetariano), fiapos e vapor (Carne de Panela), queijo esticando entre as metades (Frango e Cheddar), milho pulando (Salada), chiado da chapa (Coração) e farelo de bacon. Cada um tem uma onomatopeia no estilo da embalagem.
- **Ingredientes:** pontos clicáveis na foto aberta e a lista tirada da descrição oficial da Brendi.
- **Navegação:** trilho com os 9 sabores, logo abaixo do xis, e setas.
- **Pedir:** cada sabor leva direto à página do produto na Brendi. Não é preciso cortar nem jogar para pedir.
- **Mata-mata:** sorteio, repescagem, quartas, semifinal e final (8 duelos). Telas de classificados, campeão com confete, botão "Pedir o \<campeão\>", "Jogar de novo" com novo sorteio e "Compartilhar minha chave", que gera uma imagem de 1080x1350 e usa o compartilhamento do celular (no computador, baixa a imagem).
- **Horário:** "Aberto até 23h30" ou "Fechado · abre ... às 18h", no fuso de São Paulo, de terça a domingo, das 18h às 23h30. Mostra a semana com o dia de hoje marcado.
- **A casa:** card do FeXISval com link para a reportagem da GZH, o endereço e o Instagram.
- **Acessibilidade:** botão "Cortar" para teclado, Esc fecha o jogo e o foco é visível. Com "reduzir movimento" ligado, não há partículas e a revelação é instantânea.

## Arquivos

- `index.html`: estrutura, metadados (`noindex`, og, JSON-LD de restaurante, sem nota nem preço).
- `styles/main.css`: identidade (amarelo `#ffd21d`, vermelho `#e9422f`, marrom `#2b140b`, creme), retícula e sombras de HQ, celular primeiro e duas colunas a partir de 960 px.
- `scripts/dados.js`: dados da casa e os 9 xis (descrição oficial, link Brendi, efeito, pontos de ingrediente).
- `scripts/logica.js`: regras puras (horário, torneio, sorteio com semente, validação do corte e metades). Testadas.
- `scripts/main.js`: interações (gesto, efeitos em canvas, trilho, jogo e imagem para compartilhar).
- `tests/logica.test.js`: testes automáticos.
- `assets/images/`: `corte/` (fotos abertas, 640 e 1080, AVIF e WebP), `mini/` (240), `marca/` (logo e o pão recortado) e `compartilhar.jpg` (prévia do link, 1200x630). Cerca de 3,4 MB no total; cada tela carrega só o que usa.

## Fontes e originais

- Fotos e descrições: cardápio público da casa na Brendi, consultado em 22/12/2026. O acervo e o catálogo ficam fora do repositório, em `C:\MarcosDev-Originais\recheadinhos\pesquisa-2026-12-22\`.
- Preparação das imagens: `C:\MarcosDev-Originais\recheadinhos\site\` (`fontes.py`, `preparar.py`, `compartilhar.py`). Os arquivos de lá foram otimizados para o site com o otimizador local. Os originais não foram alterados.
- FeXISval: reportagem da GZH, citada como vitória da casa no voto popular, sem atribuir a um sabor.

## O que é real e o que é ilustrativo

- **Real:** fotos, nomes, descrições, endereço, horário, links da Brendi e o prêmio.
- **Ilustrativo:** o pão fechado é o mesmo para todos os sabores (recorte da foto do Bacon com Carne). As gotas, os fiapos, o milho e os outros efeitos são desenhados. O site avisa que o xis chega inteiro.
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
