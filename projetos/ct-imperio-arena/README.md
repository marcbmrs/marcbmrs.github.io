# CT Império Fitness: conceito "A arena"

## Finalidade e estado

Proposta de nova versão do site da CT Império Fitness (Viamão), cliente que já tem site feito pela Marcos Dev (`../ct-imperio/`). Conceito escolhido por Marcos em 21/12/2026 entre três ideias ("A arena", "O mapa do império", "A forja").

Estado: **só local**, não publicado e não mostrado à academia. O site atual em `../ct-imperio/` não foi alterado. Página com `noindex` e faixa "Prévia de proposta · Marcos Dev".

## Direção

- Ideia central: a pessoa entra na arena. O portão de grade amarela, desenhado a partir da fachada real, se abre e revela o capacete do emblema.
- Âncoras reais: emblema, preto e amarelo da fachada, frase da própria academia "Estrutura de império. Foco de espartano.", equipamentos das marcas mostradas no site atual.
- Promessa central (pedido de Marcos em 21/12/2026): "Atendimento humanizado. Equipamentos de última geração.", frase que a academia já usa no site atual. É o título da abertura e vira a seção "Os dois pilares da arena": I. atendimento (avaliação física, treino no app, professor no salão, trecho real de avaliação) e II. equipamentos (foto Hammer Strength e marcas). "Estrutura de império · Foco de espartano" ficou como selo.
- Troca de seção (21/12/2026): antes de cada seção uma barra de supino é montada (eixo abre, anilhas encaixam, a barra sobe uma vez) com a carga subindo de 20 a 120 kg; o título sobe como uma repetição; e uma barra dourada no topo mostra a carga = quanto da página já foi rolado. Tudo desliga com movimento reduzido.
- Ação principal: o desafio de 4 respostas (objetivo, aulas coletivas, tempo de plano, dia e turno), que indica o plano e abre a mensagem da aula experimental no WhatsApp.

## O que a página faz

- Status aberto/fechado no fuso de Viamão e o dia de hoje destacado nos horários.
- Desafio em folha (`<dialog>`), com resultado em três níveis: plano indicado, mais em conta e para ir além. Avisa quando o turno não existe no dia (ex.: sábado à noite).
- Fotos da academia em trilho com ampliação, tour em vídeo, marcas dos equipamentos.
- Planos com troca Mensal/Semestral/Anual; o plano que não existe no período vai para o fim.
- Avaliações do Google (nota, total e três trechos sem alteração, com nome e inicial).
- Barra de abas no celular com o desafio no botão central. Link direto: `#desafio`.

## Arquivos

- `index.html`, `styles/main.css`, `scripts/main.js` (interações), `scripts/logica.js` (regras: horários, planos, recomendação, mensagens).
- `tests/logica.test.js` e `tests/dados-estruturados.test.js`. Rodar: `node --test tests/logica.test.js tests/dados-estruturados.test.js` (10 testes passando em 21/12/2026).
- `assets/images/`: derivados AVIF/WebP. `assets/media/tour-ct-imperio.mp4`: cópia do vídeo do site atual.

## Fontes e originais

- Planos, preços, horários, endereço, avaliações e marcas: site atual da academia (`../ct-imperio/index.html`, última alteração de planos em 21/08/2026). **Conferir com a academia antes de mostrar como definitivo.**
- WhatsApp: (51) 99647-4166, lido na faixa da fachada no vídeo do tour. O site atual usa `555196474166`, **sem o 9**; o link de lá provavelmente não funciona. Confirmar com a academia.
- Fotos: quadros do vídeo do tour (`C:\MarcosDev-Originais\ct-imperio\media\video-tour-original.mp4`), escolhidos sem aluno em primeiro plano. Fontes e PNGs em `C:\MarcosDev-Originais\ct-imperio-arena\images\`.
- Fachada ilustrada e emblema: originais do projeto atual.
- Nota do Google (5,0, 66 avaliações): copiada do site atual, não conferida no Google em 21/12/2026.
