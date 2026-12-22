# Espaço Kids Viamão · Missão Contraturno

## Finalidade e estado

Prévia independente para ajudar famílias a conhecer o contraturno e preparar uma conversa sobre visita. Em 22/12/2026 Marcos escolheu a ideia da viagem espacial. **Em 22/12/2026 a prévia foi implementada e testada localmente pelo Claude Code, e no mesmo dia recebeu uma rodada de refinamento** (céu, pouso, proporções, textos e comemoração; ver abaixo). Publicada como conceito (noindex) em 22/12/2026, a pedido de Marcos ("publica como conceito pra eu ver no celular"). Sem aprovação da instituição e sem contato com ela.

URL do conceito: https://marcosdevweb.com.br/projetos/espaco-kids-viamao/

## Direção de comunicação

Explicar o que a criança pode fazer no turno inverso ao da escola. Foguete, astronauta e planetas vêm da linguagem visual usada pela marca. Os adultos precisam entender rapidamente o serviço, a faixa etária e o próximo passo.

## O que a página faz

0. **Abertura (2,7 s).** Contagem 3, 2, 1 com o foguete tremendo na base, decolagem com fumaça e riscos de velocidade, e a página aparece. Um toque, Esc, Enter ou "Pular abertura" encerram na hora. Não aparece em links diretos (`#movimento`, `#missao`) nem com movimento reduzido. Se o JavaScript falhar, ela some sozinha pelo CSS.
1. **Decolagem.** Faixa "Prévia conceitual independente · Marcos Dev", nome em texto (sem logo), astronauta acenando e foguete sobre uma plataforma, com nebulosa, estrelas de tamanhos variados e um anel orbital fino atrás da dupla. Selo "Ilustração conceitual", título **Missão Contraturno**, "Enquanto você trabalha, seu filho descobre um universo de possibilidades.", "Contraturno escolar em Viamão para crianças de 4 a 12 anos." e "Segunda a sexta, das 7h às 19h.". Depois, a pergunta **Em que turno a criança estuda?** com "De manhã", "À tarde" e "Explorar sem escolher". Em 320 × 568 a pergunta e os dois botões aparecem inteiros acima da barra. Ao escolher, o foguete da abertura decola, a página desce até o mapa e o foguete do mapa chega do alto.
2. **Céu conforme o turno.** Escola de manhã: céu dourado, "Vamos explorar a tarde". Escola à tarde: azul claro com sol baixo, "Vamos explorar a manhã". Sem escolha: noite estrelada, "Explore o contraturno". O resumo ("Escola de manhã · Contraturno à tarde") e "Trocar turno" ficam no mapa e na revisão; trocar mantém os interesses e muda a mensagem.
3. **Mapa.** Uma ilustração navegável com caminho pontilhado em zigue-zague: coluna no celular, "W" a partir de 720 px e painel fixo ao lado a partir de 960 px. Cada planeta tem o nome legível e, quando há escolhas, um selo verde com marca e número ("2 escolhidos"). "Ver em lista" mostra os mesmos planetas com as mesmas caixas e o mesmo estado.
4. **Voo e pouso, um foguete por vez.** A folha abre na hora do toque e já aceita interação.
   - **Celular e tablet:** a folha cobriria o mapa, então a chegada acontece no cabeçalho dela. O foguete entra por cima do título, desce em arco (560 ms) e pousa em pé na miniatura do planeta, com leve amassada e poeira. O foguete do mapa espera escondido no destino e aparece pousado quando a folha fecha.
   - **Computador com o mapa à vista:** a janela encosta do lado oposto ao planeta e o foguete do mapa voa à vista, em arco de 450 a 650 ms, até pousar ao lado do desenho.
   - "O foguete pousou em …" pulsa só quando o pouso termina.
   - Trocar de planeta, fechar ou redimensionar cancela os voos pendentes.
   - Com movimento reduzido, tudo aparece direto no estado final.
5. **Folha do planeta.** `dialog.showModal()` com título e botão Fechar: folha que sobe no celular; a partir de 960 px, janela lateral (com o mapa à vista) ou central (vista em lista ou planeta fora da tela). Fecha por Esc, botão, toque fora, arrasto da pega e botão Voltar do navegador. Caixas de seleção reais; visitar não marca nada. "Continuar explorando", "Ver minha missão" e "Próximo planeta: …".
6. **Minha missão.** Ao entrar com ao menos um interesse, o astronauta dá um pulinho com seis estrelas e aparece "Missão cumprida! Agora é só revisar sua mensagem.". A comemoração acontece uma vez por conjunto de escolhas. Digitar, rolar, voltar sem mudanças ou trocar mapa e lista não repetem; "Recomeçar" zera. Sem interesses: "Quer só conhecer o espaço? Tudo bem: a mensagem já pede uma visita.". Com movimento reduzido, só a confirmação, sem pulo. Depois vêm turno, interesses com botão de remover, "Voltar ao mapa", "Recomeçar" (pede um segundo toque) e a mensagem editável. Se a família editou o texto e depois mudou as escolhas, o texto fica e aparece "Atualizar com minhas escolhas", que pede confirmação antes de trocar. "Copiar mensagem" (com seleção manual se a cópia falhar) e "Abrir no WhatsApp" em `https://wa.me/?text=`, sem número, com o aviso "Você escolhe o contato no WhatsApp". Texto vazio bloqueia o link. Nada fica guardado ao recarregar.
7. **Espaço.** Turno inverso, recreação, oficinas, atividades planejadas, ajuda com os temas, 4 a 12 anos, horário divulgado (segunda a sexta, 7h às 19h), inclusivo e "As oficinas e os horários por turno precisam ser confirmados com a equipe."
8. **Barra inferior.** Início, Planetas, Minha missão (botão central com contador), Espaço e WhatsApp (leva à mensagem na revisão).

Links diretos: `#movimento`, `#sabores`, `#conhecimento`, `#diversao`, `#acolhimento` abrem a folha; `#missao` e `#espaco` levam às seções. Fechar limpa o endereço, então recarregar não reabre a folha.

Mensagem da cena do guia: "Oi! Procuro contraturno à tarde. Tenho interesse em capoeira e queria saber como funciona o almoço. Podemos combinar uma visita?"

## Arquivos

- [Guia de implementação para Claude Code](GUIA-CLAUDE.md): roteiro, arte, interações, limites e critérios.
- `index.html`: página única. Traz a lista de planetas em HTML puro, que funciona sem JavaScript.
- `styles/main.css`: visual, céus, mapa, folha e telas maiores.
- `scripts/logica.js`: dados dos planetas, turnos, estado, mensagens, rascunho e link. Sem DOM; é a única fonte para mapa, lista, folha e revisão.
- `scripts/main.js`: montagem do mapa, voo do foguete, folha, rotas por fragmento, revisão e barra.
- `tests/logica.test.js` e `tests/pagina.test.js`: 18 testes de regra e de página (`node --test tests/*.test.js`).
- `tests/navegador.mjs`: 58 verificações (inclui a abertura) em Chrome sem janela (toque, teclado, movimento reduzido e quatro tamanhos). Também salva capturas, inclusive do meio do voo.
- `assets/images/`: foguete, astronauta (acenando e com a lista) e os cinco planetas, em AVIF e WebP de 640 px com fundo transparente.
- `assets/fonts/nunito-sans.woff2` e `nunito-sans-OFL.txt`: Nunito Sans (licença OFL). Títulos usam a fonte arredondada do sistema quando existe (iPhone) e Nunito Sans nas demais.
- `assets/icons/favicon.svg`.

## Decisões desta implementação

- **Ilustrações geradas pelo Codex, não em SVG.** O guia pedia SVG local; Marcos pediu em 22/12/2026 que o Codex gerasse as ilustrações. Foram feitas com a geração de imagem do Codex, em estilo de brinquedo 3D com a paleta do guia, sem texto, logotipo, criança realista ou personagem conhecido. Os ícones da interface seguem em SVG desenhado no código.
- Opção "Refeições" com a dica "Perguntar como funciona o almoço", para a mensagem sair igual à cena do guia. "Nutricionista" e "Como funciona o acolhimento" entram na mensagem como pergunta; as demais como interesse.
- "Próximo planeta" foi acrescentado na folha para a família seguir a viagem sem voltar ao mapa.
- Sem preços, transporte, terapias, avaliações, vagas, grade por turno ou garantias.

## Como abrir a prévia local

```powershell
python -m http.server 8097 --bind 127.0.0.1 --directory C:\marcbmrs.github.io\projetos\espaco-kids-viamao
```

Depois abrir http://127.0.0.1:8097/. No Claude Code existe a configuração `espaco-kids-8097` em `.claude/launch.json`.

Testes, dentro da pasta do projeto (o de navegador precisa do servidor acima na porta 8097 e do Chrome instalado):

```powershell
node --test tests/logica.test.js tests/pagina.test.js
```

```powershell
node tests/navegador.mjs C:\MarcosDev-Originais\espaco-kids-viamao\revisao\refinamento
```

## Verificações de 22/12/2026

- `node --test tests/*.test.js`: 17 de 17 passando. Cobrem inversão e ausência de turno, troca com preservação, interesse único, remoção, reinício, contagem por planeta, mensagens com zero, um e vários itens, acentos, texto editado, aviso de atualizar, link sem telefone e decodificação idêntica à mensagem, lista sem JavaScript igual aos dados, imagens existentes e ausência de armazenamento e rastreamento.
- No navegador do Claude Code, servido localmente:
  - percurso da cena do guia em 390 × 844 (De manhã → Movimento → Capoeira → Sabores → Refeições → Minha missão): mensagem e link conferidos; o parâmetro decodificado é idêntico ao texto;
  - 320 × 568: pergunta e botões visíveis antes da rolagem, acima da bola central da barra; sem rolagem lateral também em 900 × 1024 e 1440 × 900;
  - folha fechada por Esc, botão Fechar, toque fora, arrasto da pega e Voltar do navegador, sempre limpando o fragmento e destravando a rolagem; foco volta ao planeta;
  - `#movimento` abre direto; recarregar depois de fechar não reabre e não guarda escolhas nem texto;
  - troca rápida (Movimento → próximo → próximo em menos de 100 ms) termina no planeta certo, com o foguete pousado nele;
  - texto editado preservado ao mudar escolhas, com confirmação antes de substituir; texto vazio bloqueia o WhatsApp e mostra o aviso;
  - teclado: Enter abre o planeta, espaço marca, Esc fecha;
  - mapa e lista mostram o mesmo estado; todas as imagens carregaram; console sem erros da página.
- Correções feitas durante a revisão: opções de "Trocar turno" abertas sem toque; primeira tela apertada em 320 × 568; "Próximo planeta" não levava o planeta novo ao alto; dois planetas sumiam no computador com a animação de flutuar (trocada); vibração chamada antes de um toque real.
- Capturas fora do repositório, em `C:\MarcosDev-Originais\espaco-kids-viamao\revisao\` (abertura, mapa, detalhe e revisão em 320, 390, 900 e 1440 px; relatório do otimizador em `otimizacao.json`).

## Refinamento de 22/12/2026

Pedido de Marcos em `C:\MarcosDev-Originais\espaco-kids-viamao\prompt-claude-refinamento.md`.

1. **Céu com profundidade.**
   - Estrelas em três camadas: pequenas fixas, médias e grandes com brilho. Elas piscam pela opacidade, sem filtro na tela toda.
   - Na abertura, uma nebulosa suave e um anel orbital com um brilho pequeno ficam atrás da dupla. A nebulosa muda de cor com o céu (noite, dourado, azul).
   - A plataforma de lançamento ganhou borda e luzes, para não parecer um sexto planeta.
   - As animações da abertura param quando ela sai da tela e respeitam o movimento reduzido.
2. **Pouso visível.**
   - No celular, a chegada acontece no cabeçalho da folha. No computador, a janela fica ao lado do planeta e o voo aparece no mapa.
   - Saiu a espera de 170 ms antes de abrir a folha, e o fundo deixou de ser desfocado.
3. **Proporções.** As ilustrações estavam esticadas: 273 × 468 no computador e 183 × 194 em 390 px. Agora ficam em caixas quadradas com `object-fit: contain`, e a dupla é posicionada pela área real do desenho. Os tamanhos são 217 × 217 em 390 px e 426 × 426 no computador.
4. **Texto para quem organiza a rotina.**
   - Frase emocional, serviço e horário de funcionamento na abertura.
   - "Oficinas, brincadeiras e ajuda com os temas" foi para a dica do mapa.
   - A equipe continua confirmando a disponibilidade por turno (aviso na seção Espaço).
5. **Desfecho da missão.** Pulinho com estrelas na entrada da revisão, controlado por `entrarNaRevisao` em `logica.js` (testado). Não fica preso a `renderizarMissao`.

Correções de acabamento achadas na revisão:
- A nebulosa criava rolagem lateral no celular e uma borda reta no computador. O corte agora é feito em `main`.
- O selo "Ilustração conceitual" encostava na plataforma; foi para baixo da cena.
- A miniatura da folha passou de 76 para 88 px.
- O arco do foguete da folha foi baixado para não sair pelo topo.

Verificações reais desta rodada:
- `node --test tests/*.test.js`: 18 de 18. A base era de 17; o teste novo cobre a comemoração uma vez por conjunto de escolhas.
- `node tests/navegador.mjs`: 52 de 52. O percurso cobriu:
  - escola de manhã, Movimento, capoeira, Sabores e refeições, troca rápida de três planetas, revisão com comemoração e a mensagem do guia;
  - edição com acentos e `&`, troca de turno com o rascunho preservado, confirmação ao atualizar e link decodificado igual ao texto, sem número;
  - recomeçar; exploração sem turno e sem interesses; atalho do WhatsApp com foco no botão; Esc, toque fora e recarregar sem reabrir;
  - movimento reduzido emulado (pouso direto, céu parado, confirmação estática);
  - computador com a janela ao lado e o foguete pousado à vista;
  - 320 × 568, 390 × 844, 900 × 1024 e 1440 × 900 sem rolagem lateral, com botões acima da barra, ilustrações quadradas e console sem erros.
- Capturas em `C:\MarcosDev-Originais\espaco-kids-viamao\revisao\refinamento\`: abertura, mapa, meio do voo e pouso em 390 px e no computador, comemoração, revisão, movimento reduzido e os quatro tamanhos. A da comemoração foi feita no navegador do app, porque o Chrome sem janela não registrou as estrelas pausadas. As capturas anteriores continuam em `revisao\`.

## Limitações e pendências

- Movimento reduzido conferido só por emulação no Chrome; falta um aparelho com a opção ligada.
- Não testado em iPhone ou Android físico nem com leitor de tela real.
- Antes de uma versão oficial, confirmar com a equipe: logo, contato, grade por idade e turno, vagas, refeições, deslocamento, acolhimento e visitas.
- Publicar, enviar ao Espaço Kids ou registrar no CRM dependem de pedido de Marcos.

## Fontes e originais

Leitura em 22/12/2026. Usar as fontes como referência factual e visual.

| Fonte | O que sustenta |
| --- | --- |
| [Perfil público](https://www.instagram.com/espaco_kidsviamao/) | Contraturno inclusivo em Viamão, 4 a 12 anos, segunda a sexta das 7h às 19h. Foguete, globo e letras em blocos. |
| [Quem somos, março de 2025](https://www.instagram.com/espaco_kidsviamao/p/DHH8fQqMkV_/) | Recreação, lazer, oficinas e planejamento pedagógico no turno inverso. A equipe distingue o serviço de uma escola de educação infantil. Astronauta e céu estrelado. |
| [Campanha 2027, outubro de 2026](https://www.instagram.com/espaco_kidsviamao/p/DfALhICxYlc/) | Balé, ritmos, capoeira, culinária, alimentação completa, nutricionista e ajuda com os temas. A campanha não assegura vaga nem grade por turno. |
| [Anúncio de 2024](https://www.instagram.com/espaco_kidsviamao/p/DAkRDY9s7W8/) | Referência histórica. Deixar de fora inglês, violão, kickboxing e atividades manuais até confirmar continuidade. |

Pesquisa privada em `C:\MarcosDev-Originais\espaco-kids-viamao\pesquisa-2026-12-22\README.md`.

Originais das ilustrações (fora do Git): `C:\MarcosDev-Originais\espaco-kids-viamao\images\ilustracoes\` (PNGs do Codex, `pedido.md` e `codex.log`) e `images\preparadas\` (recortadas em 1024 px). As versões do site saíram do otimizador `C:\MarcosOS\tools\image-optimizer` com largura de 640 px. Nenhum arquivo oficial da marca foi usado.

## Revisão independente da prévia local em 22/12/2026

Codex executou os 17 testes Node com sucesso. No Edge com Playwright, a largura do documento estabilizou sem rolagem lateral em 320, 390, 900 e 1440 px. Em 320 × 568 com movimento reduzido emulado, escola de manhã e capoeira produziram mensagem para a tarde. A edição com acento e caracteres especiais foi preservada no link sem destinatário. Nenhuma animação ativa na consulta final. Em 390 × 844, Esc limpou a âncora e devolveu o foco a Movimento. Sem envio, teste físico, leitor de tela ou publicação.

Ajustes recomendados antes da apresentação, ainda sem alteração no site

1. Em styles/main.css, conferir .cena picture e .cena img. Em 1440 × 900, ambas as artes de 640 × 640 foram exibidas em 273 × 468. Preservar a proporção e recompor a dupla dentro da coluna. Conferir também em 390 px, onde mediram 183 × 194.
2. Em styles/main.css (.folha::backdrop) e scripts/main.js (voarPara e abertura do diálogo), manter o pouso legível. Em 390 px o fundo fica desfocado durante a interação. Em 320 px sobra pouca área acima do painel. Experimentar um pouso no próprio cabeçalho sem atrasar as opções.
3. Em index.html, antecipar o horário divulgado na abertura e conferir se os botões continuam visíveis em 320 × 568.

Evidências privadas em `C:\MarcosDev-Originais\espaco-kids-viamao\revisao\codex-*.jpg`. Esta rodada complementa o relato anterior sobre movimento reduzido.

## Compartilhamento

Capa local [Missão Contraturno](assets/images/og-espaco-kids-viamao.jpg) em JPEG de 1200 × 630 px e 126.810 bytes. Composição com Nunito Sans e as ilustrações da própria prévia. Fontes editáveis em `C:\MarcosDev-Originais\espaco-kids-viamao\images\opengraph\` (capa.html e render.cjs). Open Graph e Twitter Card no index.html apontam para o domínio do conceito. Preservados o aviso de prévia e noindex.

Na revisão, a página pública respondeu HTTP 200 ainda sem og:image. A alteração de compartilhamento permanece local. Capa conferida visualmente, dimensões verificadas e 19 testes Node aprovados, incluindo consistência de URL, descrição e imagem. Após publicação autorizada, validar o JPEG público e a prévia nos aplicativos.
