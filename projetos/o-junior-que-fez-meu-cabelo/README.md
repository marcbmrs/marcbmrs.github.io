# O Junior Que Fez Meu Cabelo — prévia conceitual

## Objetivo

Prévia independente, feita pela Marcos Dev, de como poderia ser um site para o cabeleireiro Júnior, de Viamão (Instagram `@ojuniorquefezmeucabelo`), que não tem site próprio. O conceito foi aprovado por Marcos em 22/12/2026. Um J de cabelo hiper-realista fica no centro, e sete objetos de salão flutuam ao redor:

- **Gota magenta.** Pinta o J de verdade (arrastar até o J, tocar ou Enter) e abre as cores. Há sete tons, com comparar, guardar e voltar ao original.
- **Tesoura e espelho.** Inspirações de corte, marcadas como simulação, com lupa e opção de guardar.
- **Microscópio.** Três vistas ampliadas do fio (superfície, por dentro, ponta dupla), com explicação e "Quero perguntar sobre isso".
- **Frasco.** Escolha de até três objetivos de cuidado; o líquido muda de cor.
- **Livro.** Quem é o Júnior, com base na bio pública, e links conferidos.
- **Cadeira.** Resume as escolhas, faz três perguntas opcionais e monta uma mensagem editável para compartilhar.

Abaixo do J, ao rolar (pedido de Marcos, 22/12/2026):

- **Como é o atendimento:** quatro passos genéricos da visita (conversa, olhar no fio, transformação, cuidado em casa), sem preço nem horário.
- **Transformações:** três antes e depois reais (corte, cor fantasia, platinado), em quadros tirados dos vídeos públicos do Júnior no Instagram, com link para cada post original. Clientes de costas. Uso autorizado: Marcos informou em 22/12/2026 que o Júnior tem a autorização das clientes e a concedeu a ele. Os vídeos e quadros-fonte ficam em `C:\MarcosDev-Originais\o-junior-que-fez-meu-cabelo\images\` (fora do repositório).
- **Dúvidas de cabelo:** seis perguntas frequentes, já com as respostas à mostra, gerais e educativas, sem promessa nem diagnóstico.
- **Vídeos dele:** oito vídeos públicos do canal no YouTube, em grade; tocar na capa troca pela reprodução do YouTube ali mesmo (domínio sem cookies, carrega só no toque). O fundo dos cartões usa as nossas ilustrações do fio, não as miniaturas dele.

## Estado

- **Publicada como conceito** em 22/12/2026, a pedido de Marcos, para revisão no celular. Página com `noindex,nofollow`, selo "Prévia conceitual · Marcos Dev" e aviso no rodapé de que não é o site oficial.
- Júnior não contatado, nada no CRM.
- O link do WhatsApp só compartilha o texto (`https://wa.me/?text=`): não tem número de destino, e nenhum telefone fica no repositório.

## Arquivos principais

- `index.html`: cena, folha (dialog) e as nove ferramentas.
- `styles/main.css`: identidade, cena, objetos flutuantes, folha e responsivo.
- `scripts/logica.js`: regras puras (cores, inspirações, cuidados, mensagem, estado guardado, âncoras).
- `scripts/pintura.js`: pintura do J em canvas. Usa uma tabela de tons por cor sobre a luz original, e o pigmento se espalha pelo cabelo a partir do ponto tocado.
- `scripts/main.js`: abertura, gota, folha com âncoras e histórico, e cada ferramenta.
- `assets/images/`: J, objetos, fios e inspirações em AVIF e WebP (cerca de 1,6 MB no total; a primeira tela usa a versão de 560 px).
- `assets/fonts/`: Gloock (títulos) e Figtree (textos), ambas OFL.
- `tests/logica.test.js`: `node --test tests/logica.test.js`.
- `tests/navegador.mjs`: percurso completo no Chrome sem janela. Os links externos ficam bloqueados.

## Como rodar

Na raiz do repositório:

```powershell
python -m http.server 8145 --bind 127.0.0.1
```

Abrir `http://localhost:8145/projetos/o-junior-que-fez-meu-cabelo/`. Com o servidor no ar, rodar os testes:

```powershell
node --test projetos/o-junior-que-fez-meu-cabelo/tests/logica.test.js
```

```powershell
node projetos/o-junior-que-fez-meu-cabelo/tests/navegador.mjs C:/MarcosDev-Originais/o-junior-que-fez-meu-cabelo/capturas/teste
```

## Fontes e créditos

- **Pesquisa (22/12/2026):** `C:\MarcosDev-Originais\o-junior-que-fez-meu-cabelo\pesquisa-2026-12-22.md`. Fontes: bio, links e publicações públicas do Instagram. Diplomas, local atual do salão e serviços prioritários não foram confirmados. Nenhuma mídia dele foi copiada.
- **Links do livro (conferidos em 22/12/2026):**
  - Instagram;
  - YouTube "O Junior Que Fez Meu Cabelo";
  - Amazon: eBook "Vamos falar sobre Tricologia: Tricologia de A à Z".
- **Imagens:** todas geradas por IA para esta prévia (J, objetos, fios ampliados e inspirações sem rosto). Os originais e os prompts estão em `C:\MarcosDev-Originais\o-junior-que-fez-meu-cabelo\` (`images/` e `ferramentas/gerar.py`). As versões do site são feitas com `ferramentas/preparar.py` e o otimizador local.
- **Textos do microscópio:** educativos e genéricos, sem diagnóstico. Antes de publicar, convém o próprio Júnior revisar.

## URL pública esperada

`https://marcosdevweb.com.br/projetos/o-junior-que-fez-meu-cabelo/` (mesmo padrão dos outros conceitos), quando Marcos autorizar a publicação.

### Contato e ambientes das seções (22/12/2026)

- **WhatsApp direto:** botão redondo na barra de baixo, botão no fecho e envio da cadeira abrem a conversa com o Júnior, com texto pronto e sem envio automático. O número é o público da bio do Instagram dele; Marcos autorizou colocá-lo no repositório em 22/12/2026. Fica em `scripts/logica.js` (`WHATSAPP_JUNIOR`) e nos links do `index.html`.
- **Seções com ambiente próprio:** atendimento em fundo claro (consultório), transformações em chocolate, dúvidas em papel quadriculado de laboratório, vídeos com brilho magenta.
- **Pontes científicas:** quatro animações em SVG entre as seções (hélice de queratina, pontes de enxofre, escala de pH, escamas da cutícula), com legenda curta. Animam só quando estão na tela, ficam paradas com movimento reduzido e são escondidas do leitor de tela.

### Compartilhamento (22/12/2026)

Imagem de compartilhamento escolhida por Marcos entre 3 opções: o J pintado de magenta com a gota e a frase “Que cabelo lindo… quem fez?” (`assets/images/compartilhar-magenta.jpg`, 1200×630, 84 KB). Metatags Open Graph e Twitter completas, com texto alternativo e o aviso de que é uma prévia e não o site oficial. A fonte em PNG e o HTML que gerou a imagem ficam em `C:\MarcosDev-Originais\o-junior-que-fez-meu-cabelo\images\compartilhar\`. O nome do arquivo mudou para o WhatsApp não reaproveitar a prévia antiga guardada.
