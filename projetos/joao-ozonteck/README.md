# João · Ozonteck — “A oportunidade está nas suas mãos”

Prévia de conceito, criada pela Marcos Dev dentro da direção “Marca que Ganha Vida” (DR-0019), para o João, revendedor independente de produtos Ozonteck. Não é o site oficial da Ozonteck, não foi contratada e não está publicada.

- **Estado (25/12/2026):** prévia evoluída para apresentação e recrutamento e **publicada a pedido de Marcos** para revisão no celular, em `https://marcosdevweb.com.br/projetos/joao-ozonteck/` (commit `5d122fe` na `main`, feito a partir de `C:\MarcosDev-Originais\joao-ozonteck\publicacao`). Continua com `noindex, nofollow`, WhatsApp e cadastro desativados. Sem contato com o João e sem registro no CRM. As linhas de índice em `.kora/binding.md`, `.kora/trabalho/README.md` e `projetos/README.md` ainda estão só na cópia local.
- **Objetivo principal:** levar quem se interessa pela revenda a conversar com o João sobre entrar na equipe dele.
- **Objetivo secundário:** levar quem quer comprar (principalmente perfumes) a pedir as opções para ele.
- **URL pública esperada, se um dia for publicada:** `https://marcosdevweb.com.br/projetos/joao-ozonteck/` (hoje com `noindex, nofollow`).
- **Contexto e histórico:** [.kora/context/cliente-joao-ozonteck.md](../../.kora/context/cliente-joao-ozonteck.md).

## Como abrir

Servir a raiz do repositório e abrir `http://localhost:8766/projetos/joao-ozonteck/` (configuração “site-local” do `.claude/launch.json`, ou `python -m http.server 8766` na raiz). Abrir o `index.html` direto do disco não funciona, porque os scripts são módulos.

Parâmetros de apoio (só para revisão e teste):

| Parâmetro | Efeito |
|---|---|
| `?mov=0` | movimento reduzido: estados finais sem animação |
| `?abrir=1` | já entra com a caixa aberta |
| `?captura=og` | composição usada na arte de compartilhamento |
| `?autoteste=1` | roda as verificações de `tests/autoteste.js` dentro da página |
| `?sem3d=1` | simula um aparelho sem WebGL (a página segue sem a cena 3D) |

## A experiência

Uma tela só, do tamanho do aparelho, com barra inferior de cinco abas (no computador a barra vira uma pílula no topo). Atrás de tudo há um único palco 3D; cada aba move a câmera para outro cenário, sem recarregar e sem rolagem longa.

1. **Início.** Caixa verde-esmeralda fechada, com luz na fresta. Abre por toque, por arrasto da tampa para cima, pelo teclado ou pelo botão “Pular animação”. A tampa gira em dobradiça própria, os produtos sobem de dentro e aparecem os dois caminhos de “Como você quer começar?”, com o da equipe em destaque. Os dois atalhos também existem antes de abrir.
2. **Produtos.** Prateleira giratória com seis categorias (Perfumaria, Cosméticos, Cuidados capilares, Cuidados pessoais, Bem-estar, Nutracêuticos), trocadas por abas, setas ou deslize. “Descubra sua fragrância” faz três perguntas e mostra uma família olfativa com os elementos aromáticos em volta do frasco. O botão final abre a mensagem para o João já com o perfil.
3. **Equipe.** Três partes.
   - **Como funciona:** rede de conexões em cinco passos (“Você começa revendendo.” até “Você pode receber bonificações conforme o plano.”), com rótulos presos aos pontos 3D. Quantidade fixa de pontos, sem cálculo.
   - **Ganhos:** três caminhos. *Venda direta* explica a diferença entre custo e venda e a conta do dobro (100% sobre o custo, 50% da venda), com atalho para a calculadora. *Primeiras compras* e *Recompras* mostram, nível a nível, o percentual do plano sobre os pontos; no palco, anéis em volta de “Você” acendem o nível tocado e ligam um pulso até o centro. “Condições para receber” lista as regras de elegibilidade.
   - **Seu apoio:** “Você não precisa começar sozinho.” Dez benefícios com ícone, separados em “Com o João” e “Pela Ozonteck”; cada um abre uma explicação curta.
4. **Começar.** Quatro partes.
   - **Simular:** “Quanto você pode ganhar revendendo?” Controle de 0 a 100 perfumes por mês, atalhos 10, 30, 50 e 100, lucro bruto em destaque, custo, faturamento e resultado após despesas, e “Personalizar simulação” (custo, preço e despesas). No palco, uma vitrine de dez frascos enche conforme a quantidade. O aviso de simulação fica sempre dentro do cartão de resultados. “Quero começar com o João” abre a mensagem pronta.
   - **Kit:** caixa de início explorável item a item.
   - **Valores:** “Quanto preciso para começar?”, com quatro condições marcadas “A confirmar” e o botão “Consultar kits disponíveis com o João”.
   - **Jornada:** seis etapas em sequência progressiva (as anteriores ficam marcadas).
5. **Contato.** Dois caminhos, cada um com a mensagem pronta do briefing, mais atalhos para simular e consultar kits. A folha mostra o texto, permite copiar e mantém WhatsApp e cadastro desativados.

Avisos fixos e discretos: “Prévia de conceito desenvolvida pela Marcos Dev.” e “Apresentação independente. Imagens e condições comerciais ilustrativas.”

## Decisões de criação e de técnica

- **Cena híbrida: caixa em 3D, produtos em foto.** A caixa é um modelo 3D (three.js r170, já usado no repositório), para a tampa abrir de verdade e responder ao dedo; ela é vestida com texturas fotográficas (papel com relevo de linho, emblema em folha prateada na tampa e na frente, forro de camurça) e projeta sombra real. Os produtos começaram como modelos desenhados e, a pedido de Marcos em 25/12/2026, passaram a ser fotos genéricas com fundo transparente, sempre de frente para a câmera e posicionadas em profundidade na cena. Ganho: aparência de foto de campanha. Custo: os produtos não giram mais sobre o próprio eixo. Se uma foto falhar ao carregar, entra o modelo desenhado.
- **Um palco, três cenários.** Caixa, prateleira e rede ficam em pontos diferentes do mesmo mundo. A câmera se enquadra no espaço livre que o HTML reserva (`[data-alvo]`), então o 3D nunca fica embaixo do texto.
- **Tudo tem equivalente em HTML.** Cada ação do 3D (abrir, trocar categoria, escolher item, avançar passo) tem botão acessível por teclado e leitor de tela. Se o WebGL falhar, a página continua utilizável com fundo estático.
- **Sem framework e sem dependência externa.** HTML, CSS e módulos JavaScript. Fontes e three.js ficam na pasta do projeto; nenhuma chamada a servidores de terceiros, nenhum cookie, nenhum formulário.
- **Movimento.** Respeita `prefers-reduced-motion`. Não há áudio. A vibração curta na abertura só ocorre após toque e onde o aparelho permite.
- **Responsabilidade comercial.** Sem promessa de renda, renda típica, projeção anual, depoimentos, contadores, urgência ou alegação de saúde. “Cadastro gratuito” aparece sempre com o aviso de que há compra de produtos. Os valores citados no vídeo recebido não aparecem na página.
- **Números só em dois lugares, e separados.** A calculadora usa um exemplo fictício (custo R$ 30, venda R$ 60) marcado como “Exemplo fictício”, e só calcula a venda direta de quem está simulando. Os percentuais do plano vêm do Manual de Negócios oficial e aparecem sempre como “dos pontos”: a página não converte pontos em reais, não soma níveis e não multiplica por número de pessoas. Nada disso depende de quantas pessoas alguém cadastra.
- **Vitrine em HTML, não em 3D.** Os frascos da calculadora são dez cópias da mesma foto, preenchidas por recorte em CSS. Fica leve em celular intermediário e funciona sem WebGL; a caixa 3D vira pano de fundo esmaecido nessa aba.

## Arquivos principais

| Arquivo | Papel |
|---|---|
| `index.html` | estrutura das cinco telas, barra de abas e folha de mensagem |
| `styles/main.css` | identidade (preto-esverdeado, esmeralda, prata; EB Garamond e Manrope) e responsividade |
| `scripts/config.js` | **dados editáveis**: nome, papel, foto, WhatsApp, link de cadastro, exemplo da calculadora, percentuais do plano, kits, pontuação, condições, avisos |
| `scripts/catalogo.js` | categorias, famílias olfativas, perguntas, rede, benefícios, jornada, textos de “Como funcionam os ganhos”, itens do kit, nomes das imagens |
| `scripts/logica.js` | regras puras: sugestão de fragrância, mensagens, validação de número e de link, exibição de valores, conta da simulação, leitura de valores digitados, percentuais por nível |
| `scripts/produtos3d.js` | materiais, caixa, tabela de fotos de produto (`FOTOS_PRODUTO`), modelos de reserva e elementos aromáticos |
| `scripts/cena.js` | palco, luz, câmera, animações e toque no 3D |
| `scripts/main.js` | liga a interface à cena |
| `scripts/vendor/three-0.170.0.module.min.js` | three.js (licença MIT) |
| `tests/` | testes de lógica, de página e de navegador |
| `GUIA-CODEX-IMAGENS.md` | o que existe de imagem, o que falta e os pedidos prontos |

### Como preencher os dados reais

Tudo em `scripts/config.js`:

- `contatos.whatsapp`: só dígitos no formato internacional (55 + DDD + número). Número inválido é ignorado.
- `contatos.linkCadastro`: endereço `https` oficial com a indicação do João.
- `condicoes[]`: preencher `valor` e marcar `confirmado: true` somente no que ele confirmar; pôr a data em `condicoesConferidasEm`. Sem as duas coisas, a tela mostra “A confirmar”.
- `representante.foto` e `fotoAlt`: foto autorizada (ver guia de imagens).
- `previa: false` só com autorização de Marcos. Enquanto for `true`, WhatsApp e cadastro ficam desativados mesmo com os dados preenchidos.

O arquivo separa três tipos de dado, cada um com seu bloco comentado:

| Bloco | O que é | Como atualizar |
|---|---|---|
| `simulacao` | exemplo **fictício** da calculadora | trocar `custoUnitario` e `precoRevenda` pela tabela confirmada pelo João; só então pôr `ilustrativa: false` e a data em `tabelaConferidaEm`. Sem as duas coisas o selo continua “Exemplo fictício”. O aviso de que não há garantia de ganhos nunca sai |
| `plano` | percentuais do Manual de Negócios, sobre pontos | conferir a cada nova versão do manual; `confirmadoPeloJoao: true` tira o “ainda não confirmados” do aviso. Não existe campo de conversão de pontos em reais de propósito |
| `kits`, `pontuacao`, `condicoes`, `contatos`, `representante.foto` | dados comerciais do João | preencher com `confirmado: true` só no que ele confirmar. `kits` e `pontuacao` ainda não aparecem na interface: ao recebê-los, ligar na aba “Valores” |

Os testes travam valores, contatos e a marcação de exemplo fictício durante a prévia e precisam ser atualizados junto com os dados reais.

## Materiais e fontes

| Material | Origem | Onde está |
|---|---|---|
| Briefing e objetivos | mensagem de Marcos em 25/12/2026 | contexto da KORA |
| Vídeo de apresentação, transcrição e pontos a confirmar | análise do Codex | `C:\MarcosDev-Originais\joao-ozontec\` (fora do repositório) |
| Caixa, rede, estúdio | modelos 3D feitos para este projeto | `scripts/produtos3d.js`, `scripts/cena.js` |
| Texturas da caixa (papel, emblema, forro) | geradas por IA pelo Codex CLI em 25/12/2026, pedido em `images\c\pedido.md`; recortadas e ajustadas de tom | `assets/images/tex-*.webp` |
| Produtos (17 fotos) | geradas por IA pelo Codex CLI em 25/12/2026, pedidos em `images\b1\pedido.md` e `images\b2\pedido.md`; genéricas, sem texto nem marca, ilustrativas | `assets/images/prod-*.webp` |
| Elementos aromáticos (10 imagens) | geradas por IA pelo Codex CLI em 25/12/2026, pedido em `images\a\pedido.md`; ilustrativas | `assets/images/aroma-*-384w.webp` |
| Arte de compartilhamento 1200 × 630 | captura da própria cena 3D | `assets/images/og-joao-ozonteck-v1.jpg` (original em `C:\MarcosDev-Originais\joao-ozonteck\images\`) |
| Fontes EB Garamond e Manrope | Google Fonts, licença OFL | `assets/fonts/` |
| Capturas das telas | geradas pelos testes | `C:\MarcosDev-Originais\joao-ozonteck\images\capturas\` (versão anterior) e `capturas-v2\` (evolução) |
| Percentuais e regras do plano | Manual de Negócios publicado no portal da empresa (`grupoozonteck.com`), lido em 25/12/2026: ativação mensal (§ 7), primeira compra (§ 9.1), recompra (§ 9.3), venda direta (§ 9.6) | `scripts/config.js`, bloco `plano` |
| Pesquisa de ganhos | Codex, 25/12/2026 | `C:\MarcosDev-Originais\joao-ozonteck\pesquisa-ganhos-2026-12-25.md` (fora do repositório) |

Nenhum logotipo, embalagem, foto de produto ou foto de pessoa da Ozonteck ou do João foi usado. O símbolo de três círculos na tampa é um desenho próprio.

## Evolução para apresentação e recrutamento (25/12/2026)

Pedido de Marcos: transformar a prévia em ferramenta de apresentação da equipe, preservando identidade, caixa 3D, produtos em foto, prateleira, teste de fragrância, rede, cinco abas e navegação de aplicativo. Nada foi reconstruído; as telas “Equipe” e “Começar” ganharam abas internas.

**O que entrou**

1. Calculadora de revenda com valores fictícios, vitrine de frascos, personalização e aviso permanente.
2. “Como funcionam os ganhos”: venda direta, primeiras compras e recompras, com níveis exploráveis e anéis 3D.
3. Sequência da rede com os cinco textos do briefing.
4. Dez benefícios interativos, separando o que é do João e o que é da empresa.
5. “Quanto preciso para começar?” com as condições ainda “A confirmar” e o botão de consultar kits.
6. Jornada nas seis etapas pedidas, em sequência progressiva.
7. Chamadas distribuídas: Quero fazer parte da equipe (principal), Simular meus ganhos, Conhecer os produtos, Entender como funciona, Falar com o João, Consultar os kits.
8. Configuração centralizada e separada em fictício, manual oficial e dados do João.

**Conferência com o manual oficial.** O PDF foi lido por extração de texto. Batem com o briefing: primeira compra com 20% no 1º nível e 5% do 2º ao 5º, “sobre os pontos gerados”; recompra com 12, 8, 8, 4, 4, 4, 6, 6 e 8% do 1º ao 9º, os três últimos exigindo Ozon Silver, Gold e Platinum; bônus só para quem está com a ativação mensal em dia, sem retroatividade. Pontos de atenção, todos tratados na página como “a confirmar com o João”:

- A tabela de recompra do manual não repete a expressão “sobre pontos”; a base vem do glossário (“todos os cálculos são gerados a partir da pontuação”). O vídeo recebido sugere valor da compra. Pedir confirmação por escrito.
- O manual diz que a bonificação indireta pode chegar a nove níveis, mas só dá percentuais de primeira compra até o 5º. A página para no 5º.
- O manual fala em “margem de 100%” na venda direta. A página explica como 100% de acréscimo sobre o custo e 50% de margem sobre a venda, e avisa que nem todo produto permite.
- Não há regra de conversão de pontos em reais no manual. A página não converte.
- O valor da ativação mensal e as faixas de compra das qualificações existem no manual, mas não foram para a tela: ficam “A confirmar”.

**Testes atualizados.** Os testes antigos proibiam qualquer valor ou percentual. Agora permitem números só no bloco `simulacao` (marcado como fictício) e no bloco `plano` (sobre pontos), e continuam barrando valores comerciais não confirmados, promessa de renda, projeção anual e alegação de saúde no restante.

## Verificações (25/12/2026)

A fonte dos títulos passou de Cormorant Garamond para EB Garamond a pedido de Marcos, porque o circunflexo de “você” saía alto e estreito. Os testes, as capturas e a arte de compartilhamento abaixo já são da versão com a fonte nova.

Comando, a partir desta pasta:

```
node --test tests/logica.test.js tests/pagina.test.js tests/navegador.test.js
```

Resultado da última execução, já com a evolução: **48 testes, 48 aprovados, 0 falhas**.

- **Lógica (26):** além do que já existia (navegação, prateleira, 125 combinações do teste de fragrância, mensagens, WhatsApp e link, contatos travados, valores só quando confirmados), a simulação em 0, 10, 30, 50 e 100 unidades, valores personalizados, despesas adicionais, cenários de prejuízo, moeda no formato brasileiro, bloqueio de entradas inválidas, vitrine, separação entre valores fictícios e dados oficiais, mensagem da simulação, percentuais do plano por nível e textos sem promessa de renda.
- **Página (10):** `noindex`, Open Graph, cinco telas e um único `h1`, nenhum contato inventado, nenhum formulário (os únicos campos são os quatro da calculadora, sem nome, sem envio e sem armazenamento), nenhum recurso externo, bloco da simulação delimitado com aviso permanente, nenhum valor ou percentual fixo no HTML, as seis chamadas presentes, arquivos e imagens leves.
- **Navegador (12):** Chrome sem interface percorre a experiência inteira em nove tamanhos, com mais de 100 conferências por tamanho: tudo o que já era conferido, mais ganhos e níveis (percentuais, qualificações, nunca em reais, anéis 3D), benefícios, calculadora (0, 10, 30, 50, 100, limite, vitrine, aviso permanente, lucro em destaque), personalização (valores próprios, despesas, entradas inválidas, prejuízo), calculadora → contato com a mensagem do briefing, consulta de kits e jornada progressiva. Dois testes repetem o roteiro **sem WebGL** (360 × 800 e 1366 × 768). O último gera as capturas. Tamanhos: 320 × 568, 360 × 800, 390 × 844, 430 × 932, 768 × 1024, 1366 × 768, 1440 × 900, 844 × 390 e 683 × 384.
- **Verificador do ciclo de sites:** `python .kora/tools/verificar-site.py projetos/joao-ozonteck/index.html interno` respondeu OK.
- **Conferência visual no navegador do app:** abertura com animação real, arrasto curto (mantém fechada) e longo (abre), as cinco telas em celular e em 1366 px, resultado do teste de fragrância com as fotos dos elementos, uso por teclado com foco visível. Console sem erros da página.

Capturas da evolução (34 imagens, 17 etapas em 390 × 844 e em 1366 × 768, mais `resumo-celular-v2.png` e `resumo-computador-v2.png`): `C:\MarcosDev-Originais\joao-ozonteck\images\capturas-v2\`. As 24 capturas anteriores seguem em `capturas\`.

### Ficha de qualidade

| Critério | Situação |
|---|---|
| Celular primeiro, sem rolagem horizontal | conferido por teste em nove tamanhos |
| Caminho de contato | presente em todas as telas; envio desativado por ser prévia |
| Acessibilidade | equivalentes em HTML para todo o 3D, foco visível, movimento reduzido; sem teste com leitor de tela real |
| Segurança e privacidade | sem formulário, sem cookie, sem terceiros, sem dado pessoal; o que se digita na calculadora fica só na tela |
| Peso | página, estilos e scripts próprios ≈ 130 KB; three.js 692 KB (carregado depois do texto); fontes 117 KB; fotos de produto 262 KB; texturas da caixa 303 KB; imagens de aroma 287 KB sob demanda |
| Compartilhamento | arte própria 1200 × 630 |
| Indexação | bloqueada (`noindex, nofollow`) |

### Limites conhecidos

- **Não testado em aparelho físico.** Faltam iPhone/Safari, Android intermediário e toque real no arrasto da tampa. Com os produtos em foto, a cena ficou mais leve do que na versão com vidro calculado.
- **Produtos genéricos.** As fotos foram geradas por IA e não representam embalagens oficiais; por serem imagens planas, não giram, e vistas de cima (caixa de início) ficam como peças em pé voltadas para a câmera. A caixa é um modelo 3D com texturas fotográficas e arestas arredondadas (base e tampa são peças únicas, raio de 0,04 em `criarCaixa`); o grão do papel na frente fica um pouco diferente do das laterais. Com autorização e imagens do catálogo, as fotos podem ser trocadas pelas reais.
- **Ordem de foco pelo teclado** não foi reinspecionada à mão depois do último ajuste (o foco agora vai para a tela ao trocar de aba); os testes automáticos de foco passaram.
- **Sem leitor de tela real** e sem medição de desempenho (Lighthouse) nesta rodada.
- **Teste de fragrância** sugere famílias olfativas, não perfumes do catálogo.
- **Calculadora fictícia.** Custo e preço não são da tabela da empresa. Ela não considera estoque parado, frete, impostos nem a compra mensal de ativação, a não ser que a pessoa lance como despesa.
- **Plano não confirmado pelo João.** Os percentuais vêm do manual lido em 25/12/2026; notas técnicas posteriores do escritório virtual não foram vistas.
- **Tela de 320 × 568:** depois de abrir a caixa, os atalhos “Simular meus ganhos” e “Entender como funciona” ficam logo abaixo dos dois caminhos, ao rolar o painel.
- **Benefícios** descritos de forma genérica: formato do grupo, frequência do acompanhamento e conteúdo dos treinamentos ainda não foram confirmados.
- **Sem WebGL** a página funciona inteira, mas o palco mostra só o fundo em degradê (a vitrine da calculadora aparece normalmente).

## Pendências

Informações a pedir ao João antes de qualquer uso real:

1. Número de WhatsApp para contato.
2. Link oficial de cadastro com a indicação dele.
3. Valores e regras vigentes: primeira compra mínima, ativação mensal e quando ela se aplica, e se a escolha dos produtos é livre.
4. Se a Ozonteck permite que um revendedor use o nome e a marca em página própria, e com quais regras.
5. Foto dele autorizada, e como quer ser apresentado (nome, cidade).
6. Como é o apoio na prática (grupo, encontros, materiais), para descrever sem inventar.
7. Quais linhas e fragrâncias ele realmente vende e se pode usar imagens do catálogo oficial.
8. Composição real de um primeiro pedido, se quiser mostrar um kit de verdade.
9. Tabela atual dos perfumes de 17 ml e 100 ml: custo para o revendedor, preço ao consumidor e pontos de cada um (para a calculadora deixar de ser fictícia).
10. Kits de entrada vigentes (itens, valor e pontos) e se a primeira compra já vale como ativação do mês.
11. Valor e regra atuais da ativação mensal, e a partir de que dia vale para o mês seguinte.
12. Confirmação por escrito de que os percentuais do manual continuam valendo, se incidem sobre pontos ou sobre o valor da compra, e como os pontos viram reais (com um exemplo de extrato sem dados pessoais, se possível).
13. Como ele realmente acompanha a equipe: grupo, frequência, materiais e o que ele quer prometer de suporte.
14. Se a empresa aprova que um revendedor apresente o plano e simulações em página própria.

Decisões de Marcos: apresentar ou não a prévia, publicar ou não, e se as famílias olfativas do teste devem ser ligadas a perfumes reais do catálogo.

## Revisão local do Codex · 25/12/2026

A prévia continua local. O contato encaminhou material sobre a empresa. Esta revisão não incluiu envio ao contato. Executei a suíte com CAPTURAS em C:\MarcosDev-Originais\joao-ozonteck\revisao-codex\. Foram 34/34 testes, incluindo nove tamanhos de tela e 24 capturas em 390 e 1366 px. O roteiro usa mov=0, portanto não mede a cadência normal nem simula o gesto físico completo.

- Em scripts/main.js, comecarRede troca textos a cada 1,5 s. Recomendo manter a animação dos pontos e permitir que a pessoa avance o texto no próprio ritmo. Em 390 × 844, o botão de equipe fica abaixo da área visível do painel na etapa 05. Considerar ação fixa no painel e destacar o suporte do João antes da formação de uma nova rede.
- Risco observado no código de scripts/main.js e styles/main.css. Se a cena falhar, o canvas é ocultado e falta uma imagem alternativa para a caixa. Os testes aceitam ausência da cena. O teste adicional com WebGL desativado foi bloqueado pela revisão automática. Sem verificação em aparelho físico.
- O verificador local de prévia apontou og:url e og:image em index.html para revisão frente ao CNAME marcosdevweb.com.br da main. A arte existe. Alinhar as URLs antes da publicação e conferir o cartão publicado. WhatsApp e cadastro desativados, custos por confirmar. Sem mudança de interface, publicação ou CRM.

## Pesquisa comercial · 25/12/2026

Fontes, divergências com o vídeo e orientação para a aba Começar em C:/MarcosDev-Originais/joao-ozonteck/pesquisa-ganhos-2026-12-25.md. Validar tabela, pontuação, regras de ativação, autorização publicitária e link do representante antes de divulgação. A pesquisa não alterou a experiência nem autorizou publicação.

## Revisão da calculadora pelo Codex

Na versão com simulador, passaram 36 testes de lógica e página e 11 percursos no Chrome (nove tamanhos e dois cenários sem WebGL). Verificação estática da prévia aprovada com o domínio do CNAME. Capturas adicionais em `C:/MarcosDev-Originais/joao-ozonteck/revisao-calculadora/`. Revisão em navegador, sem aparelho físico.

- Antes da correção em `scripts/logica.js`, função `lerValor`, despesas digitadas como `1.200` viravam `1,20` ao sair do campo. Com 30 vendas no exemplo, o resultado mudava de prejuízo para lucro.

## Atualização da prévia

O simulador aceita milhares com ponto e mantém decimais com vírgula ou ponto. Mostra a média de vendas em 30 dias e prioriza o saldo quando há despesas. O painel móvel foi compactado e o saldo acompanha os campos de edição. A equipe avança por toque nos números ou em Próximo passo, sem cronômetro. Os cartões de apoio no celular separam ícone e título.

Teste de regressão em `tests/logica.test.js` para a equivalência entre `1200`, `1.200` e `1.200,00`. Verificações de interface em `tests/autoteste.js` para avanço manual, meta diária e prejuízo em destaque. A prévia mantém dados ilustrativos, noindex e contato desativado.
