# Claude Code · Missão Contraturno

Implemente e teste localmente a prévia interativa do Espaço Kids Viamão. Trabalhe somente em `projetos/espaco-kids-viamao/`. Preserve os demais trabalhos da árvore. Entregue a experiência funcionando e atualize o README. Sem commit, publicação, contato externo ou cadastro.

Leia o [README](README.md), as instruções da raiz, [binding](../../.kora/binding.md), [padrão de prévia](../../.kora/context/client-preview-app-pattern.md), [DR-0019](../../.kora/decisions/DR-0019-marca-que-ganha-vida.md) e [referência de estrutura](../otica-de-olho/README.md). Aplique `C:\KORA\skills\develop-software-with-verifiable-ai.md`. O resumo factual do README basta para implementar sem consultar contas ou arquivos privados.

## A cena que precisa funcionar

Uma mãe entra pelo celular. O filho estuda pela manhã. Ela escolhe “De manhã” e vê “Vamos explorar a tarde”. Toca no planeta Movimento e o foguete pousa perto de uma roda de capoeira. Ela marca capoeira, visita Sabores e escolhe perguntar sobre o almoço. Em “Minha missão” vê as duas escolhas e uma pergunta pronta para combinar uma visita. Ela pode alterar tudo antes de abrir o WhatsApp.

Marcos escolheu a viagem por cinco planetas com seleção do turno e dos interesses. Os detalhes visuais e textos abaixo são propostas de execução. Priorize a compreensão da família em cada ajuste.

## 1 · A decolagem

No topo, exibir “Prévia conceitual independente · Marcos Dev”, nome do espaço e cidade. Identificar a ilustração como conceitual. Título sugerido **Missão Contraturno**. Apoio “Oficinas, brincadeiras e ajuda com os temas para crianças de 4 a 12 anos em Viamão.”

Pergunta **Em que turno a criança estuda?** Botões “De manhã” e “À tarde”. Link “Explorar sem escolher”. Em 320 × 568, pergunta e dois botões devem aparecer antes da rolagem. Reduzir a ilustração primeiro. Sem tela de carregamento ou introdução obrigatória.

| Escola | Texto no mapa | Cena |
| --- | --- | --- |
| De manhã | Vamos explorar a tarde | Horizonte dourado, nuvens de luz quente |
| À tarde | Vamos explorar a manhã | Azul claro, sol baixo e brilho suave |
| Sem escolha | Explore o contraturno | Céu azul profundo com estrelas |

Exibir o resumo “Escola de manhã · Contraturno à tarde” ou equivalente e “Trocar turno”. A mudança preserva interesses e atualiza a mensagem. Nunca inferir quais oficinas ocorrem naquele turno.

## 2 · Um mapa que a família consegue usar

Compor uma única ilustração navegável. Um caminho pontilhado liga mundos em zigue-zague, com nome legível junto de cada botão. Em telas largas, distribuir a órbita ao lado do resumo. No celular, permitir rolagem vertical natural. Oferecer “Ver em lista” com as mesmas ações e o mesmo estado. Evitar carrossel obrigatório, controles de jogo e grade de cartões iguais.

| Planeta e desenho | Texto ao abrir | Interesses selecionáveis |
| --- | --- | --- |
| Movimento · fitas em órbita e berimbau | “Dançar, acompanhar o ritmo ou entrar na roda? Conheça as oficinas de movimento.” | Balé, Ritmos, Capoeira |
| Sabores · panela com nuvens de vapor | “Na oficina de culinária, a cozinha vira lugar de descoberta. O Espaço também divulga alimentação completa e acompanhamento nutricional.” | Oficina de culinária, Refeições, Nutricionista |
| Conhecimento · livro com páginas em forma de asas | “Tem tema de casa? A equipe oferece ajuda com as tarefas escolares.” | Ajuda com os temas |
| Diversão · bola saltando entre crateras | “Brincar com outras crianças também faz parte do contraturno.” | Recreação |
| Acolhimento · duas pequenas luas de mãos dadas | “O Espaço Kids se apresenta como inclusivo. Converse com a equipe sobre a chegada e a adaptação à rotina.” | Como funciona o acolhimento |

Cada toque abre detalhes e permite marcar ou desmarcar opções reais com caixas de seleção. “Continuar explorando” e “Ver minha missão” sempre disponíveis. Visitar um planeta não seleciona interesses. Mostrar marca de seleção e contagem por planeta, além da cor. Uma escolha já basta para revisar. Deixar a visita acessível mesmo sem escolhas.

### Direção de arte

Criar ilustrações autorais em SVG local com volume de brinquedo 3D, luz superior esquerda, sombra de contato, reflexos suaves e silhuetas diferentes. Foguete de corpo marfim, aletas vermelhas, janela azul e propulsão curta. Astronauta de visor espelhado acena na abertura e reaparece segurando a lista na revisão. Planetas em camadas, com objetos atravessando a borda. Usar o mesmo foguete da abertura no mapa.

Paleta proposta, sem valor de manual oficial — céu #101A55, azul #2557C8, amarelo #FFDA4E, coral #F66051, verde #37C79B, papel #FFF9EC. Texto escuro sobre amarelo e fundos claros. Títulos arredondados e corpo simples, com fontes locais disponíveis e alternativas do sistema. Usar o nome em texto até receber o logo. Sem emojis como ícones, fotos de crianças, personagens licenciados, logotipo inventado ou imagens do Instagram copiadas.

Animação principal de 450–650 ms. Ao escolher destino, o foguete inclina, percorre um arco curto e pousa. O painel abre sem depender do término do voo. Um novo toque cancela o voo anterior. Recalcular posições após redimensionar. Animar transform e opacidade. Em movimento reduzido, posicionar diretamente e manter a confirmação textual. Nenhum som automático.

## 3 · Minha missão e visita

Barra inferior com Início, Planetas, Minha missão (central), Espaço e WhatsApp. A última abre a revisão. Em “Espaço”, explicar o turno inverso, atividades planejadas e recreação. Informar segunda a sexta, das 7h às 19h como horário divulgado. Evitar status ao vivo sem calendário confirmado. Incluir “As oficinas e os horários por turno precisam ser confirmados com a equipe.”

Revisão com turno, interesses removíveis, voltar ao mapa, recomeçar e mensagem editável. Mostrar a versão gerada ao entrar. Se a família já editou, preservar o texto e oferecer “Atualizar com minhas escolhas” quando a seleção mudar. Antes de substituir um rascunho manual, pedir confirmação. Não armazenar o texto após recarregar.

> Oi! Procuro contraturno à tarde. Tenho interesse em capoeira e queria saber como funciona o almoço. Podemos combinar uma visita?

Usar frases naturais também para zero ou várias escolhas. Sem turno ou interesses, “Oi! Gostaria de conhecer o Espaço Kids Viamão. Podemos combinar uma visita?”. Oferecer “Copiar mensagem” com alternativa de seleção manual. Para a demonstração usar `https://wa.me/?text=` com texto codificado uma vez, sem destinatário. Avisar “Você escolhe o contato no WhatsApp”. Abrir somente por ação explícita. Bloquear texto vazio. Sem envio automático, número real, formulário infantil, rastreamento ou persistência de dados pessoais.

## 4 · Construção e entrega

- HTML, CSS e JS estáticos. `index.html`, `styles/main.css`, `scripts/main.js`, `scripts/logica.js`, `assets/images/*.svg` e `tests/*.test.js`. Caminhos relativos. Regras puras testáveis sem DOM. Compartilhar a mesma fonte de dados entre mapa, lista e resumo.
- Definir idioma pt-BR, título, descrição, viewport, `noindex,nofollow` e identificação de prévia. Sem link para uma publicação presumida. Incluir resumo textual útil mesmo sem JavaScript.
- Usar botões semânticos, alvos de 48 px, foco visível e rótulos de texto. Reservar espaço para barra fixa e área segura. SVG decorativo fora da árvore acessível. Anunciar mudança do resumo sem repetir a página.
- Detalhes em `dialog.showModal()` com título e botão de fechar. Folha inferior no celular e janela central a partir de 960 px. Suportar Escape, arrasto da pega e toque fora. No evento close limpar bloqueio de rolagem, foco e fragmento. Links diretos como `#movimento` e `#missao` devem funcionar. Fechar e recarregar não pode reabrir a folha.
- Confirmar com a equipe antes de uma versão oficial o logo, contato, grade por idade e turno, vagas, refeições, deslocamento, acolhimento e visitas. Essas pendências não bloqueiam a prévia. Omitir preços, transporte, terapias, avaliações e garantias sem fonte.

### Critérios de aceite

1. Execute `node --test tests/*.test.js` dentro do projeto. Cubra inversão e ausência de turno, troca com preservação, seleção única por interesse, remoção, reinício, mensagens com zero/um/vários itens, acentos, texto editado e URL sem telefone. Teste que decodificar o parâmetro devolve exatamente a mensagem revisada.
2. Sirva localmente e faça o percurso inicial em 320 × 568, 390 × 844, 900 × 1024 e 1440 × 900. Verifique sobreposição, rolagem lateral, botões, mapa, lista, teclado, foco, movimento reduzido, carregamento dos SVGs e console.
3. Teste troca rápida de planeta, fechar por cada método, voltar do navegador, recarregar após fechar e abrir diretamente por âncora. Confira que voltar da edição preserva o rascunho. Inspecione o link sem enviar mensagem.
4. Registre no README resultados reais, limitações e caminhos das evidências. Guarde capturas de abertura, mapa, detalhe e revisão fora do repositório, em `C:\MarcosDev-Originais\espaco-kids-viamao\revisao\`. Informe como abrir a prévia local. Não publique.
