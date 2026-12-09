# Meu Showroom — demonstração para joias e semijoias

## Finalidade e estado

Demonstração do **Meu Showroom** para lojistas de joias e semijoias, com duas lojas fictícias na mesma base:

- **Orvalho Semijoias** (`index.html`): marfim, verde-oliva e dourado, com tom editorial.
- **Cora Acessórios** (`cora.html`): coral, ameixa e lilás, com tom jovem.

As duas lojas compartilham o mesmo acervo, as mesmas fotos e as mesmas regras. Muda só a vitrine. A faixa "Ver outra loja", no topo, alterna entre elas.

**Estado em 09/12/2026:** publicada a pedido de Marcos em https://marcosdevweb.com.br/projetos/meu-showroom-joias/ (a Cora fica em `cora.html`). As páginas usam `noindex, nofollow`. As marcas, as peças e os preços são fictícios. Não há número de WhatsApp configurado: o botão mostra a mensagem pronta, sem abrir conversa. Não há login, banco de dados, pagamento, reserva nem pedido. A seleção e a simulação de cadastro ficam só no navegador de quem visita.

A página `../meu-showroom/` continua sendo a demonstração antiga para óticas e não foi alterada.

## Origem

Esta pasta é uma cópia de `demo/` do repositório `meu-showroom` (C:\meu-showroom), commit `d5123ff`. A única diferença está nos caminhos da marca, que apontam para `marca/` dentro desta pasta, em vez de `../marca/`. A fonte de verdade é o repositório `meu-showroom`. Para atualizar, copie a `demo/` de novo e refaça esse ajuste de caminhos.

## Experiência

- Início, lista de peças com busca e filtros, página de cada peça com galeria e "Combina com".
- Assistente de presentes com 4 perguntas e até 3 sugestões em caixas de presente que abrem, cada uma com o motivo da escolha.
- Seleção com total atualizado e mensagem pronta para o WhatsApp da lojista, onde continuam o atendimento e a negociação.
- Simulação de cadastro pelo rodapé, em "Para quem apresenta".
