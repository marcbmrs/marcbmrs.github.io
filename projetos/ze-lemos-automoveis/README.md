# Zé Lemos Automóveis · conceito "Qual vai ser a tua próxima chave?"

**Conceito independente da Marcos Dev. Não é o site oficial da loja.** A página tem `noindex` e exibe o aviso em todas as telas.

- **Finalidade:** site conceito para o quadro "Pediu, Levou". A loja foi indicada na caixinha do Story. A indicação não confirma encomenda nem parceria.
- **Estado:** feita em 21/12/2026 a partir do briefing aprovado por Marcos. **Primeira versão publicada como conceito em 21/12/2026, a pedido de Marcos ("pode publicar").** A **segunda rodada** (ambiente ilustrado, chaves novas, duelo detalhado, tela cheia de fotos e correções) foi **publicada em 22/12/2026, a pedido de Marcos ("publica pra eu ver")**. A loja não foi contatada, nada foi lançado no CRM e não há vídeo.
- **URL pública:** https://marcosdevweb.com.br/projetos/ze-lemos-automoveis/

## Como abrir

A página precisa de um servidor local, porque as imagens AVIF e WebP e o `localStorage` não funcionam bem abrindo o arquivo direto do disco.

```powershell
python -m http.server 8099 --directory C:\marcbmrs.github.io
```

Abrir `http://localhost:8099/projetos/ze-lemos-automoveis/`. No Claude Code, a configuração `ze-lemos-8099` em `.claude/launch.json` faz o mesmo.

Links diretos para avaliar cada parte:

| Endereço | O que abre |
| --- | --- |
| `#chave-familia` (`primeira`, `estrada`, `picape`, `moto`) | sugestões da chave |
| `#carro-00936` (qualquer código) | ficha com fotos |
| `#chaveiro`, `#duelo`, `#mensagem` | as outras folhas |

Na ficha, tocar numa foto abre a galeria em tela cheia (sem endereço próprio).

## Direção (aprovada por Marcos em 21/12/2026)

A ideia é um balcão de loja: painel de chaves com etiquetas de couro vermelho, argolas de metal, controles e chaves de moto, uma xícara de café na bancada e a cobertura curva da fachada. As cores são vermelho, branco e grafite.

Ela foge dos portões da Classe Veículos, do mirante da D'Kar e da grade genérica de cartões. O ponto de partida é o Zé, que num Reel associa a troca de carro a uma chave nova e convida para um café.

O percurso é um só:

1. **Balcão.** "Qual vai ser a tua próxima chave?", com "Escolher uma chave" e "Ver estoque". O café ("Chega mais, aceita um café?") é um convite que abre e fecha sem travar nada.
2. **Chave.** O toque solta a chave do gancho e as vizinhas balançam. A folha mostra opções reais e diz por que cada uma aparece. O orçamento se ajusta num controle deslizante e fica salvo por chave. Quando sobra algo acima do limite, aparece "Ampliar até R$ X". As chaves são Primeira conquista, Família, Estrada, Picape e Moto (que só mostra motos), mais "Ver todas".
3. **Ficha.** Fotos do mesmo anúncio, com botões de ângulo (Na loja, Frente, Cabine, Caçamba, Painel…), a versão, o ano de fabricação e de modelo e o link para o anúncio original.
4. **Chaveiro.** Guarda e remove chaves neste aparelho (`localStorage`, chave `zelemos-chaves-v1`).
5. **Duelo.** Com duas chaves, compara foto, ano, câmbio, tipo, preço e diferença, sem rolagem lateral. Dá para escolher uma ou ficar com as duas.
6. **Mensagem.** Prévia editável no tom "tu", fechando com "Quando posso passar aí pra conhecer e tomar um café?". Tem botão Copiar. "Abrir no WhatsApp" fica desativado e explica o motivo. Quem já sabe o que quer vai da ficha ("Quero essa") direto para a mensagem com uma chave.

Não há promessa de crédito, troca ou avaliação, nem horário, nota ou status de loja aberta.

## Arquivos

| Caminho | Papel |
| --- | --- |
| `index.html` | estrutura, metadados, JSON-LD (`AutoDealer`, só nome, endereço e Instagram), salão em `picture` por `media`, quadro de chaves, xícara, folha da tela cheia, sprite SVG dos ícones |
| `styles/main.css` | cena do balcão (salão, vidro perfurado, moldura de metal, luz do alto à esquerda), chaves, folhas inferiores (janela centralizada a partir de 700 px), duelo, tela cheia, abas fixas, telas baixas, movimento reduzido |
| `scripts/estoque.js` | amostra de 20 anúncios, **gerada** por `C:\MarcosDev-Originais\ze-lemos-automoveis\preparar.py dados` (não editar à mão) |
| `scripts/dados.js` | dados da loja usados na página (sem telefone) |
| `scripts/logica.js` | regras puras: chaves, teto, filtros, duelo, mensagem, persistência |
| `scripts/main.js` | tela: chaves ilustradas, voo da chave, som opcional, folhas, duelo, tela cheia com aproximação, mensagem com recado, foco, rotas por endereço |
| `tests/logica.test.js` | 18 testes das regras |
| `tests/dados-estruturados.test.js` | 6 testes: noindex, aviso, JSON-LD sem dados inventados, sem link real de WhatsApp, imagem de compartilhar, fotos existentes, imagens do ambiente (existem, abertura sem espera, sem PNG) |
| `assets/images/ambiente/` | salão (retrato 480w/940w, largo 960w/1600w), chave de couro e de moto (240w/480w, com alfa), xícara (240w/480w, com alfa), em AVIF e WebP. **Ilustrações geradas por IA, não são fotos da loja** |
| `assets/images/estoque/` | 83 fotos em 360w e 600w, AVIF e WebP |
| `assets/images/loja-fachada-toro-*` | fachada com a Toro (foto 00936/01) |
| `assets/images/compartilhar.jpg` | 1200×630, captura da primeira tela com o aviso de conceito |
| `assets/icons/favicon.svg` | argola com etiqueta |

## Fontes e originais

Os originais privados ficam fora do repositório, em `C:\MarcosDev-Originais\ze-lemos-automoveis\`:
- `pesquisa-2026-12-21\` traz o estoque, as fotos, a marca e o README da pesquisa. A pasta não é alterada.
- `selecao-fotos.py` e `preparar.py` selecionam as fotos e geram `estoque.js`.
- `tamanho-cheio.mjs` gera as versões 600w das fotos em pé.
- `capturas\` guarda as capturas desta prévia, e `capturas\rodada-2\` as da segunda rodada.
- `images\ambiente\` traz os cinco PNG gerados por IA. `images\ambiente-recortes\` traz os recortes usados no otimizador (chaves 848×1420, xícara 1416×984) e os relatórios `otimizacao-ambiente-*.json` ficam na pasta do projeto privado. Os PNG não entram no repositório.

As fotos são do site da loja, abastecido pelo Sistema Olho de Gato, e foram lidas em 21/12/2026. A página só usa versões otimizadas, sem link direto para o site da loja. As placas dos carros da loja já vêm cobertas pela capa. Três fotos de moto em que aparecia placa foram trocadas. Nenhuma foto mostra pessoas.

A marca foi redesenhada em SVG com o nome e um traço de carro. A faixa do logo original, que tem contato, não foi copiada. O endereço é Rua Doutor Amarante, 780, como na bio, no site e no banner. O endereço do mapa do Linktree não foi usado. "Mais de 30 anos" aparece atribuído à bio, porque o site diz "mais de 20". O slogan vem do banner da loja.

## Dados omitidos de propósito

Quando um campo do anúncio não fecha com o modelo, ele não aparece e a ficha avisa que falta confirmar com a loja. A lista fica na pasta privada (`anuncios-a-confirmar.md`), fora do repositório.

## Verificação executada em 21/12/2026

- `node --test tests/logica.test.js tests/dados-estruturados.test.js` → **18 passaram, 0 falharam.** Cobrem: filtro de motos, teto de preço e "ampliar", comparação com diferença zero (Corolla × Fit, R$ 66.900), 208 só ao ampliar para R$ 68.900, remoção de favorito, mensagem sem a chave descartada e persistência com limpeza de códigos inválidos.
- No navegador do Claude Code, com servidor próprio na porta 8099:
  - **390×844:** fluxo completo. Chave Família, ampliar o teto, guardar Corolla e Fit, recarregar a página (as chaves continuam), duelo com "Diferença: R$ 0", "Quero ver as duas", tirar o Fit da mensagem (sobra só o Corolla) e Copiar ("Copiado!").
  - **Moto:** só aparecem Meteor, BMW e Tiger, e a Ducati surge ao ampliar.
  - **320×568:** sem rolagem lateral na página nem no duelo.
  - **Desktop 1366×800 e 1200×630:** duas colunas e estoque em 4 colunas.
  - **Teclado:** Enter na chave abre as sugestões. Esc fecha uma folha por vez e devolve o foco a quem abriu (botão da ficha, chave do painel ou café). A chave volta ao gancho.
  - **Console:** sem erros. Todas as imagens e scripts responderam 200.
- **Correções feitas durante o teste:**
  - O espaço da ficha usava o mesmo marcador dos botões "Ver fotos", e a ficha abria vazia.
  - O foco caía no início da página ao fechar uma folha.
  - Trocar o endereço sem recarregar não abria a folha.
  - O fechar da ficha ficava sem contraste sobre a foto.
- Ajuste em 21/12, a pedido de Marcos: a galeria da ficha segue a proporção das fotos de cada veículo. A Toro tem fotos deitadas e os outros 19 têm fotos em pé. Assim não há faixas pretas nem corte. Quando a foto em pé não cabe na altura (60% da tela no celular, 58% no desktop), a galeria fica mais estreita e centralizada. Conferido em 390×844, 320×568 e 1366×800.
- Capturas em `C:\MarcosDev-Originais\ze-lemos-automoveis\capturas\`.

## Limites e pendências

- **Movimento reduzido** não foi testado no navegador, porque a ferramenta não simula essa preferência. Está no código: o CSS desliga as animações, e o JS não balança, não solta e não faz a etiqueta voar quando `prefers-reduced-motion` está ativo. Vale abrir num celular com "reduzir movimento" ligado.
- Um **leitor de tela real** (TalkBack ou VoiceOver) não foi testado.
- **Número da loja:** não há WhatsApp na página. Para uma versão oficial, confirmar com a loja qual número usar. A loja divulga mais de um número, e eles não devem ser misturados.
- **Amostra estática:** 20 anúncios lidos em 21/12. Preço e disponibilidade podem ter mudado.
- ~~Esc fechando duas folhas empilhadas no Chrome~~: resolvido na segunda rodada (o Esc fecha só a de cima).
- **Próximo passo:** Reel, abordagem da loja ou novos ajustes publicados só com pedido explícito de Marcos.

## Revisão de UX por Codex em 21/12/2026

Escopo local, sem alteração funcional. A URL indicada acima respondeu HTTP 404 do GitHub Pages no Chrome e no curl durante a revisão. Revalidar antes de compartilhar. O registro anterior de publicação pode refletir uma implantação em andamento.

18 testes Node passaram. Chrome com movimento reduzido em 320×568, 390×844, 768×1024 e 1440×900 sem estouro horizontal na abertura. Em 390×844, Família → ampliar → guardar Corolla e Fit → recarregar → duelo com diferença zero → mensagem editável. Ficha da Toro conferida. Capturas privadas em C:\MarcosDev-Originais\ze-lemos-automoveis\audit-*.jpg. Sem teste em aparelho físico.

- scripts/main.js, renderMensagem e data-tirar. Acrescentar “Posso ir sábado?” e remover o Fit apaga a pergunta. Preservar o trecho livre e testar a regressão.
- scripts/main.js, sugestões. Ao guardar duas chaves, oferecer comparação direta na própria lista. A ampliação anunciada em 68.900 ajusta o teto para 69 mil. Alinhar texto e valor aplicado.
- index.html e styles/main.css. Em 320×568, a barra inferior cobre o início das chaves. Compactar a introdução preservando o aviso de conceito. Em desktop, aproximar o painel da altura do título.
- No duelo, explicitar diferenças relevantes com base nos dados disponíveis. Avaliar “Mesmo preço. Fit 2016 ou Corolla 2014?” em vez de repetir valores.

### Preparação da segunda rodada

Marcos aprovou a direção de melhoria. Cinco imagens conceituais geradas por IA em `C:\MarcosDev-Originais\ze-lemos-automoveis\images\ambiente\`. Briefing privado em `claude-segunda-rodada.md` na pasta pai de images. Alfa verificado nas chaves e xícara, prova de escala em Chrome a 320 px. Integração pendente. Em nova consulta, a URL pública da versão anterior retornou HTTP 200 e título do conceito após o 404 da revisão.

## Segunda rodada (Claude Code, 21/12/2026), publicada em 22/12/2026

Pedido de Marcos: executar o briefing `claude-segunda-rodada.md` do Codex, elevar o realismo, preservar o que já funciona, priorizar o celular e **não publicar ainda**.

**Ambiente.** O fundo da primeira tela é o salão ilustrado. No celular entra a versão em retrato, presa ao pé da tela: o balcão escuro com o fio vermelho da própria ilustração vira o balcão da cena, e o teto escuro se funde ao fundo. A partir de 960 px entra a versão larga, com o texto sobre a parede escura. O navegador só baixa a versão da tela (`picture` com `media`). O quadro de chaves é vidro fumê perfurado, com moldura de metal escovado, parafusos, placa e sombra para baixo e à direita (luz do alto à esquerda). Os arcos, os pilares vermelhos e os carros aparecem pelo vidro. A xícara fica no balcão, com sombra de contato e vapor discreto. O convite do café perdeu o ícone para não repetir a xícara. O endereço saiu da primeira tela e continua na seção da loja. O rodapé avisa que salão, chaves e xícara são ilustrações e que a marca na xícara é uma interpretação.

**Chaves.** As chaves ilustradas (couro com controle, e couro com chave de moto só na Moto) giram a partir do gancho, com pino de latão desenhado em CSS. O número fica gravado no couro e o nome vai em legenda horizontal abaixo, com 14 px, sem encolher. Cada chave continua sendo um botão com nome acessível.

**Toque na chave.** A folha abre na hora, sem espera. Uma cópia da chave sai do gancho, sobe com leve giro e pousa no cabeçalho das sugestões. Enquanto isso, a chave some do gancho e as vizinhas tilintam. Ao fechar, ela volta balançando e o foco volta para ela. A primeira sugestão aparece grande, com a foto real do anúncio, preço e motivo. Quando nada cabe no limite, não aparece foto nenhuma. Com movimento reduzido, não há voo nem balanço.

**Som.** O botão no canto do quadro liga um tilintar curto, sintetizado no navegador. Começa desligado e fica salvo no aparelho.

**Sugestões.** Fotos maiores (cerca de 42% da largura, a primeira em largura total). Ao guardar a segunda chave pela lista, aparece "Comparar agora" logo abaixo do carro. Ao voltar de uma ficha, a lista continua no mesmo filtro, limite e altura.

**Orçamento.** A faixa anda de R$ 100 em R$ 100. "Ampliar até R$ 68.900" aplica exatamente R$ 68.900. Antes, aplicava R$ 69 mil.

**Duelo.** Faixa de destaque "Mesmo preço" quando os preços empatam (Corolla 00878 × Fit 00853, R$ 66.900 cada). Tabela com ano, carroceria, câmbio e preço, marcando o que difere, mais "Modelo mais novo". Botões "Por fora" e "Por dentro" trocam as fotos dos dois. Quando falta foto de dentro, a página avisa em vez de inventar. Os itens dos anúncios aparecem em três grupos (nos dois, só num, só no outro), com o aviso de que um item ausente no anúncio não prova que o veículo não o tenha. "Copiar resumo" e "Compartilhar" (quando o aparelho permite) só agem com o toque. Com mais de duas chaves, os botões do topo escolhem o par.

**Ficha.** Tocar numa foto abre a tela cheia: deslize, setas na tela e no teclado, "Aproximar" (ou duplo toque, ou + e −) em 2x com rolagem para mover, Esc para sair. O foco volta à foto, e a ficha fica na foto em que a pessoa parou.

**Mensagem.** A lista gerada e o recado livre ficaram separados. Tirar um veículo não apaga o recado.

**Esc.** Fecha só a folha de cima, mesmo quando o Chrome tentaria fechar duas folhas empilhadas.

### Verificação da segunda rodada

- `node --test tests/logica.test.js tests/dados-estruturados.test.js` → **24 passaram, 0 falharam.** Novos testes:
  - "Ampliar" aplica exatamente o limite prometido;
  - o recado "Posso ir sábado?" sobrevive à remoção do Fit;
  - duelo Corolla × Fit: anos, carroceria, mesmo preço, Fit mais novo, itens em comum e só num, fotos de dentro, resumo;
  - moto sem foto de dentro;
  - preferência de som desligada por padrão;
  - imagens do ambiente: existem, a abertura não espera e não há PNG.
- No navegador do Claude Code, porta 8099:
  - **390×844:**
    - chave Estrada e chave Família: voo até o cabeçalho e foto em destaque;
    - guardar C3 e Tucson: "Comparar agora";
    - "Ampliar até R$ 68.900": a faixa ficou em 68.900, a saída mostra "R$ 68.900" e o valor foi salvo;
    - duelo Corolla × Fit: "Mesmo preço", "Por dentro" com as duas cabines, tabela e itens;
    - mensagem: com "Posso ir sábado?" e o Fit removido, a prévia e a cópia têm o Corolla e a pergunta, sem o Fit; Copiar mostrou "Copiado!";
    - tela cheia do Corolla: seta até 4/4, Aproximar, Esc fecha só a tela cheia e devolve o foco à foto;
    - Moto: só Meteor, BMW e Tiger, com a chave de moto;
    - som liga, salva e desliga.
  - **320×568:**
    - o aviso ocupa 2 linhas;
    - a primeira fileira de chaves, com os nomes, termina em 448 px, e a barra começa em 496 px;
    - sem rolagem lateral.
  - **768×1024 e 1440×900:** salão visível pelo vidro. No desktop, o título fica em 2 linhas ao lado do painel e a xícara sobre o balcão da ilustração.
  - **Movimento reduzido:** simulado no script (a ferramenta não simula a preferência no CSS):
    - a folha abre sem voo;
    - ao fechar, o foco volta para a chave Picape;
    - o hash é limpo.

    O CSS continua desligando as animações nessa preferência.
  - **Console:** sem erros.
  - **Peso da abertura em 390** (sem fontes do Google): cerca de 735 KB, contra cerca de 667 KB antes, ou 10% a mais. O salão em 940w AVIF tem 43 KB, as duas chaves 24 KB e a xícara 7 KB. O resto são as fotos do estoque que o navegador já adianta.
- Capturas em `C:\MarcosDev-Originais\ze-lemos-automoveis\capturas\rodada-2\`.

### Limites da segunda rodada

- **Faróis:** não foram feitos. A posição dos faróis em cada foto não é conhecida, e um brilho fora do lugar pareceria falso. O briefing pede o efeito só quando a posição é conhecida.
- O painel do navegador ficou oculto durante parte do teste. Nesse estado, o navegador adia as animações e a rolagem suave. Os resultados finais foram conferidos com capturas, e vale olhar o voo da chave num celular de verdade.
- O desfoque do salão atrás do vidro foi tentado e retirado: no Chrome ele apagava o salão inteiro.
- Leitor de tela real e aparelho físico: não testados.
- Publicada em 22/12/2026 a pedido de Marcos. Avaliação em celular real ainda pendente.


### Revisão Codex da segunda rodada

Prévia local revisada no Chrome. O script público respondeu 200 sem o campo msg-recado da rodada 2. Nenhuma publicação feita na revisão. Capturas privadas em C:\MarcosDev-Originais\ze-lemos-automoveis\audit-r2-*.jpg.

- 24 testes Node passaram. Abertura sem estouro lateral em 320×568, 390×844, 768×1024 e 1440×900. Em 375×667 a segunda fileira exige rolagem. Em 320 a primeira fileira já é legível. Movimento normal amostrado na chave Moto e reduzido no fluxo Família. Sem teste em celular físico ou avaliação sonora.
- Teto de 68.900 aplicado exatamente. Corolla e Fit guardados, comparação direta e cabines lado a lado funcionando. Ao tirar o Fit, a pergunta personalizada foi preservada. Sugestão editorial para evitar duas perguntas seguidas sobre visita.
- Pendente em scripts/main.js. Família → guardar Corolla e Fit → Comparar agora → fechar duelo por X ou Esc. Volta às sugestões, mas mantém #duelo e joga foco no X. Recarregar reabre o duelo. Restaurar rota e foco do convite, testar os dois fechamentos.
- Acabamento sugerido. Diferenciar o total da última etiqueta da sequência numérica, trazer a xícara ao convite móvel e destacar ano e carroceria no resumo de preço empatado. Sem alteração funcional nesta revisão.

### Correção pós-publicação (22/12/2026)

Pendência anotada pelo Codex: com as sugestões abertas, "Comparar agora" → fechar o duelo (X ou Esc) deixava `#duelo` no endereço e jogava o foco no X, e recarregar reabria o duelo. Agora o endereço volta para a folha que ficou por cima (`#chave-familia`), o convite "Comparar agora" continua na lista e recebe o foco de volta, e recarregar reabre as sugestões. Conferido no navegador com o X e com o Esc por teclado real. Testes 24/24 e console sem erros. Publicada em 22/12/2026 a pedido de Marcos ("pode publicar a correção").

### Abertura da marca (22/12/2026)

Pedido de Marcos: "abertura breve de o máximo 3 segundos com a Logo dele". São **2,8 s**, toda em CSS (`.entrada`, no fim de `styles/main.css`), com a marca redesenhada para o conceito:
1. O teto vermelho do carro se desenha.
2. "ZÉ LEMOS" sobe, com um brilho passando.
3. "AUTOMÓVEIS" se fecha no lugar.
4. O fio vermelho do balcão se abre.
5. A cortina some enquanto as chaves começam a balançar.

Regras:
- Aparece uma vez por visita (`sessionStorage`, `zl-entrada`).
- Não aparece em link direto com `#` nem com movimento reduzido.
- Um toque ou qualquer tecla pula a abertura.
- Ela some sozinha mesmo sem JavaScript, e um limite de 3,6 s a tira se a aba ficar em segundo plano.
- O aviso de conceito fica visível durante a abertura.

Verificação:
- Teste novo garante: até 3 s, aviso presente, regras de pular.
- Testes: 25 de 25 passando.
- Quadros conferidos em 390×844 com a animação pausada em 0,5 s, 1 s, 1,95 s e 2,5 s.
- Toque pula. Segunda visita sem abertura. Console sem erros.
- Captura em `capturas\rodada-2\abertura-390-quadro-1950ms.png`.
- Falta ver o ritmo num celular real.

Publicada em 22/12/2026 a pedido de Marcos ("pode publicar a abertura").
