# Clínica Blanche — prévia

## Finalidade e estado

Proposta de site para a Clínica Blanche (harmonização orofacial, Auxiliadora, Porto Alegre/RS). A clínica não tem site no perfil do Google, enquanto concorrentes patrocinados na mesma busca têm. A prévia vai ser enviada junto com um vídeo curto de apresentação, que será planejado depois.

**Estado: prévia publicada para apresentação (08/12/2026), a pedido de Marcos.** Direção visual "Mármore & Ouro", aprovada por Marcos em 08/12/2026. A página está marcada com `noindex` e tem a faixa "Prévia de proposta · Marcos Dev".

URL pública esperada: https://marcosdevweb.com.br/projetos/clinica-blanche/. O endereço marcbmrs.github.io redireciona para ela. Continua com `noindex`: não aparece no Google, só para quem recebe o link.

## Direção de comunicação

- **Ideia central:** "Não é sobre mudar. É sobre harmonizar." A frase é da própria Dra. Júlia num post de 20/06/2026. A página deixa a pessoa segura para pedir a avaliação, sem vender procedimento.
- **Âncoras reais:**
  - 5,0 no Google com 111 avaliações (nota só como link, fora dos dados estruturados);
  - três anos de clínica (desde setembro de 2023);
  - planejamento individualizado;
  - naturalidade em primeiro lugar;
  - cursos para profissionais (@cursosblanche).
- **Visual:**
  - mármore areia com filetes de ouro, como nos posts da clínica;
  - Cormorant Garamond nos títulos e Jost no texto e no logo reconstruído;
  - ícones de traço fino desenhados em SVG.
- **Assinatura:** o logo "BLAN / CHE" se monta dentro do círculo, um filete de ouro corre entre as linhas e um brilho passa por ele de tempos em tempos. O mármore deriva devagar. As animações param fora da tela e respeitam `prefers-reduced-motion`.
- **Cuidados de publicidade em saúde (CFO):**
  - sem antes e depois;
  - sem promessa de resultado;
  - sem preço;
  - responsável técnica e CRO no rodapé;
  - aviso de que tudo depende de avaliação individual.

  Conferir a regra vigente do CFO antes da versão final.

## O que a página faz

- **Primeira tela:**
  - promessa;
  - "Descobrir o que realçar" e "Agendar pelo WhatsApp";
  - nota do Google;
  - status aberto/fechado no fuso de Porto Alegre.

  Cabe em 320 × 568.
- **Assistente "O que você quer realçar?"** (botão central da barra, atalho `#avaliacao`):
  1. região: lábios, contorno e mandíbula, queixo e perfil, flacidez e queda, o rosto todo ou "ainda não sei";
  2. expectativa;
  3. se já fez algum procedimento.

  O resultado mostra o procedimento de referência, o que "pode entrar na mesma conversa" e dicas para a primeira vez. Termina numa mensagem pronta no WhatsApp. Não é diagnóstico.
- **Procedimentos** em trilho horizontal: preenchimento labial, mento e perfil, contorno facial e mandíbula, fios de sustentação e full face. Cada um abre uma folha com o texto e um botão "Perguntar sobre…".
- **"O jeito Blanche":** três princípios e uma citação, com as palavras dos posts.
- **Abas:**
  - A clínica;
  - Avaliações (link para o Google);
  - Cursos (folha com Introdução à HOF e Only Lips, atalho `#cursos`).
- **"Antes de vir":** sanfona de dúvidas.
- **Cartão de visita:** endereço, semana com o dia de hoje destacado, rotas e Instagram.
- **Barra de abas fixa no celular:** Início, Tratamentos, Avaliação (centro), Cursos e WhatsApp.
- **Folhas:** são `<dialog>` com `showModal()`. Fecham por Esc, toque fora, arrasto da pega ou botão, e o foco volta ao botão que abriu.

## Arquivos principais

- `index.html`: página única, com o JSON-LD `HealthAndBeautyBusiness`.
- `styles/main.css`: identidade, componentes e movimento.
- `scripts/logica.js`: regras puras:
  - dados da clínica;
  - horário e status;
  - procedimentos;
  - assistente;
  - mensagens;
  - links `wa.me`.
- `scripts/main.js`: interações.
- `tests/logica.test.js` e `tests/dados-estruturados.test.js`: rodar na pasta do projeto com `node --test tests/logica.test.js tests/dados-estruturados.test.js`.
- `assets/images/marmore.svg`: mármore com veios dourados gerado em SVG, numa peça única sem repetição (ilustrativo, não é foto).
- `assets/images/letreiro-blanche-{640,960}w.{avif,webp}`: foto real do letreiro, usada em "Conheça a Blanche".
- `assets/images/consultorio-equipe-{640,960}w.{avif,webp}`: foto real da turma de Introdução à HOF, recortada acima dos certificados para não expor nomes de alunos. Usada na folha de cursos.
- `assets/images/espaco-*.{avif,webp}`: cinco fotos do espaço (entrada, recepção, sala de espera, consultório e sala de procedimentos), recortadas das colagens do destaque "Clínica" (stories de 2023, 640 px). Ficam no trilho "O espaço".
- `assets/images/og-clinica-blanche.jpg`: imagem de compartilhamento (1200 × 630), montada com a foto do letreiro.
- `assets/icons/favicon.svg`: selo BLAN/CHE reconstruído.

## Fontes e originais

Consultas feitas em 08/12/2026:

- Instagram @blancheclinica: bio, destaques e posts de 2026, inclusive os da @juliaviero e da @cursosblanche que aparecem no perfil;
- linktr.ee/clinicablanche;
- perfil do Google: endereço, horário de segunda a sábado das 9h às 20h e nota 5,0 com 111 avaliações.

Outros pontos:

- Os textos dos procedimentos parafraseiam as legendas dos posts. Nada foi inventado: não há preços, depoimentos nem métricas.
- O logo foi reconstruído em texto (Jost). É preciso pedir o arquivo oficial à clínica.
- Fotos baixadas do Instagram público da clínica em 08/12/2026, com aprovação de Marcos:
  - post "3 anos de Blanche" (@blancheclinica, 18/09/2026), que mostra o letreiro;
  - post da turma de HOF (@cursosblanche, 20/09/2026).

  Os arquivos baixados ficam em `C:\MarcosDev-Originais\clinica-blanche\images\instagram-candidatos\`. As versões preparadas e a og:image ficam em `images\`, e o relatório do otimizador está em `otimizacao.json`. Com login de Marcos, foram baixadas em alta: letreiro com 2700 px e turma com 1184 px.
- Fotos descartadas:
  - artes gráficas do post de 2023, uma delas com foto de banco de imagens;
  - turma de novembro de 2026, que tem nomes legíveis nos certificados.
- Com login de Marcos, foi aberto o destaque "Clínica" (outubro de 2023). Abrir os stories mostra à clínica que o perfil de Marcos os viu, e isso foi aprovado por ele. Dele saíram as fotos do espaço. As colagens originais estão em `instagram-candidatos/espaco-story-*.jpg` e os recortes em `images/espaco-*.jpg`.
- O letreiro da entrada mostra o logo oficial: um monograma "B" dourado sobre "BLANCHE". O selo em texto da prévia é só uma aproximação.

## Pendências antes da versão final

1. **Confirmar o WhatsApp de agendamento.**
   - O Linktree usa (51) 99327-5560, e é esse que a página usa.
   - O Google mostra (51) 99539-4589, que está no JSON-LD como telefone.
2. **Fotos atuais do espaço em alta.** As de agora são de 2023, em 640 px. Pedir à clínica. A foto do letreiro marca @drajuliana_lima e @juliaviero; confirmar com a clínica antes de nomear alguém.
3. **Arquivo oficial do logo.**
4. **Revisar com a clínica:**
   - a lista de procedimentos;
   - o nome completo da responsável técnica;
   - as próximas turmas dos cursos.
5. **Conferir as regras de publicidade do CFO** antes de publicar.
