# Modelos de sites

Sete sites de demonstração completos. Seis aparecem dentro do celular da página inicial da Marcos Dev; a marcenaria é o "depois" da seção Antes e depois. Cada um assume o nome e a cor que o visitante escolher.

**Estado:** publicação autorizada pelo titular em 2026-12-01.

**URL esperada:** https://marcosdevweb.com.br/projetos/modelos-de-sites/ (espelho: https://marcbmrs.github.io/projetos/modelos-de-sites/)

## Modelos

| Pasta | O que funciona |
| --- | --- |
| `restaurante/` | Cardápio com filtro, pedido, reserva e aviso de aberto/fechado |
| `barbearia/` | Escolha de serviço, profissional, dia e hora; clube |
| `saude/` | Orientação inicial, agendamento e dúvidas |
| `reformas/` | Antes e depois, pedido de orçamento em etapas |
| `advocacia/` | Áreas de atuação e relato guiado (sem captação ou promessa) |
| `loja/` | Vitrine com filtro, tamanhos, favoritos e sacola |
| `marcenaria/` | Ambientes com filtro, troca de acabamento e orçamento em três toques |

## Como funciona

- Nome e cor viajam no fragmento da URL (`#nome=Cantina&cor=2563EB`), que não é enviado ao servidor.
- Dentro da home, a página recebe mudanças ao vivo por `postMessage` da mesma origem.
- `scripts/modelo-logic.js`: regras puras (cor legível, iniciais, sacola, horários). Também usado pela home.
- `scripts/modelo.js`: comportamento comum. `saude.js` e `reformas.js`: partes específicas.
- `styles/base.css` e um CSS por ramo. As cores derivam de `--c` com contraste calculado.
- As páginas são estáticas: editar o `index.html` de cada pasta diretamente.
- Nenhum formulário envia dados. O fim do fluxo é uma conversa simulada, identificada como simulação.

## Conteúdo e imagens

Empresas, endereços, preços e pessoas são fictícios. As fotos foram geradas por IA (Codex). Originais em `C:\MarcosDev-Originais\modelos-de-sites\images\`; aqui ficam só os derivados AVIF e WebP. As páginas têm `noindex`. O site antigo fictício da comparação está em `C:\MarcosDev-Originais\modelos-de-sites\marcenaria-antes.html`; a home usa capturas (`assets/images/comparar-*`), três telas empilhadas por imagem. Ao mudar o visual da marcenaria, refazer as capturas.

## Testes

`node --test projetos/modelos-de-sites/tests/modelo-logic.test.js`
