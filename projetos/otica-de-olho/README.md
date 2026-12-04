# Ótica D'Olho — prévia

## Finalidade e estado

Proposta de site interativo para a Ótica D'Olho (Av. Liberdade, 1488, Santa Isabel, Viamão/RS), para apresentar ao titular da loja. Conteúdo baseado no perfil público [@oticadeolho](https://www.instagram.com/oticadeolho/), lido em 02/12/2026.

**Estado: prévia publicada em 04/12/2026 (a pedido do titular da Marcos Dev), fora dos buscadores.** Página marcada com `noindex` e faixa "Prévia de proposta · Marcos Dev". Usa fotos reais do Instagram da loja (baixadas em 03/12/2026 com autorização do titular da Marcos Dev).

URL pública esperada: https://marcosdevweb.com.br/projetos/otica-de-olho/ (via marcbmrs.github.io).

## Direção de comunicação

- Ideia central: **"Seus óculos prontos em até 1 hora"**, a promessa que a loja repete na bio e nos posts, sempre com a ressalva "conforme a grade de lentes disponível".
- Âncoras reais: 8 anos completados em outubro/2026; exame de visão gratuito na compra do óculos completo (encaminhamento); lentes com filtro azul, fotossensíveis, multifocais e Stellest; higienização, ajuste, conferência da lente e acompanhamento na adaptação.
- Visual: turquesa da fachada e do logo (`#17a9a2`), tinta escura e amarelo como destaque. Outfit (títulos) e Inter (texto).

## O que a página faz

Formato de app, no mesmo padrão da Floricultura Lumertz e da Lida Farroupilha: página inicial curta (≈ 2.900 px no celular) e ferramentas em **folhas** que sobem de baixo no celular (fecham arrastando a pega ou tocando fora) e viram janela centralizada no desktop. Barra de abas fixa: Início, Receita, **Minha lente** (botão central), Provador e WhatsApp. Links diretos `#lente`, `#receita` e `#provador` abrem a folha correspondente.

Ordem da página: início (título + nota do Google + relógio + 2 botões) → atalhos (cartão grande com foto para o teste de lente, receita e provador, e os 3 passos numa linha) → chamada animada de joias → vitrine em trilho → catálogo de armações → lentes em trilho → "A loja" em abas (8 anos · Depois da compra · Avaliações) → "Antes de vir" (6 dúvidas em sanfona) → cartão de visita com horários.

- **Título que fica nítido**: ao abrir, o título aparece desfocado e uma lente passa por ele até "colocar o óculos". O botão "Com óculos / Sem óculos" desfoca de novo e deixa o visitante passar a lente com o dedo ou o mouse.
- **Relógio "pronto às"**: calcula, no fuso de Viamão, que horas o óculos pode ficar pronto se a pessoa sair agora (+1 h, arredondado em 5 min, respeitando o fechamento) ou na próxima abertura.
- **Teste de lente em passos** (para quem é → rotina → sugestão, com barra de progresso e botão voltar): sugere lente base (visão simples ou multifocal), tratamentos (antirreflexo, filtro azul, fotossensível), controle de miopia para crianças e o prazo (1 hora ou encomenda). Gera mensagem pronta para o WhatsApp.
- **Leitor de receita**: o visitante digita esférico, cilíndrico e adição e lê, em linguagem simples, se tem miopia, hipermetropia, astigmatismo ou presbiopia, com indicação de lente mais fina para grau alto. Nada é enviado sem o clique no WhatsApp.
- **Vitrine "Armações que passaram por aqui"**: fotos reais (a dona da loja provando os modelos) em trilho horizontal; tocar na foto abre o provador já com o estilo dela (gatinho, retangular, quadrada, redonda, oval). O último cartão pede fotos de outros modelos pelo WhatsApp.
- **Provador de armação**: escolhe o formato do rosto e experimenta 6 estilos desenhados em SVG, com as combinações sugeridas marcadas.
- Fotos também no atalho do teste (fotocromática), na aba "Depois da compra" (lensômetro) e na aba "8 anos" (fachada com os donos).
- **Prova do Google**: nota 4,8 com 25 avaliações no início, no cartão de visita e no topo da aba Avaliações, com link para o Google Maps. A aba mistura trechos de avaliações do Google e comentários do Instagram, só nome e inicial.
- **"Antes de vir"**: respostas curtas para prazo de 1 hora (laboratório próprio e grade de lentes), exame, pagamento, orçamento de outra ótica (botão de WhatsApp com mensagem pronta), armações de marca e ajuste/troca.
- Status aberto/fechado no topo, horários com o dia de hoje destacado, vibração leve ao tocar nas opções (quando o aparelho permite).
- Metadados para compartilhar (`og:image` 1200×630 com a fachada) e dados estruturados `Optician` com endereço, telefone e horários. A nota do Google fica fora dos dados estruturados, porque o Google não aceita avaliação publicada pela própria empresa nesse formato.
- Animações respeitam `prefers-reduced-motion`.
- **Chamada de joias** (`#joias`, logo depois dos atalhos): seção escura com filetes dourados e prateados, leque de 5 fotos de joias que gira sozinho a cada 3 s com reflexo e estrelinhas (toque passa para a próxima; para fora da tela e com `prefers-reduced-motion`), faixa rolante "Para a mãe · Para o amor…" e dois botões: "Achar o presente certo" (`joias/#presente`) e "Ver o catálogo de joias" (`joias/#catalogo`). O rodapé também leva ao subsite.
- **Catálogo de armações** (`#armacoes`, depois da vitrine): 16 modelos ilustrativos gerados por IA (grau e sol; feminino, masculino, unissex e infantil). Filtros por tipo e "Meu rosto é…" (usa a mesma regra do provador), 4 modelos visíveis e "Ver os 16". A ficha mostra formato, material, rostos que valoriza, "Pedir fotos e valor" no WhatsApp (sem preço) e "Experimentar o formato" no provador. Avisa que são modelos ilustrativos.

## Subsite de joias (`joias/`)

A loja vende joias, mas não tem catálogo: hoje manda foto e preço peça por peça pelo WhatsApp (constatado pelo titular da Marcos Dev em 04/12/2026). O subsite mostra como isso pode virar uma vitrine com ajuda para presente, no formato de app do Lumertz.

**As peças, as fotos e os valores são EXEMPLOS.** São 21 peças fictícias, com fotos de produto geradas por IA (Codex) em dourado, prateado e rosé, para montar a proposta até a loja enviar fotos e preços reais. Nenhuma delas é produto da loja. Desde 04/12/2026, a pedido do titular da Marcos Dev, a página se comporta como a loja final: cada peça é tratada como produto à venda, com preço e pedido de compra pelo WhatsApp. O aviso de exemplo fica só na faixa do topo e no rodapé.

URL esperada: https://marcosdevweb.com.br/projetos/otica-de-olho/joias/

- **Início**: conjunto gota azul em destaque, com reflexo que segue o dedo ou o mouse e troca entre dourado, prateado e rosé.
- **"Para quem é?"**: bolhas (meu amor, mãe, amiga, filha, avó, para ele) que abrem o assistente já no segundo passo.
- **Presente certo** (folha, botão central): para quem → jeito dela/dele (delicado, clássico, marcante ou "não sei") → impressão (carinho, surpreender, inesquecível). Mostra a sugestão principal, uma opção mais em conta, uma para impressionar com a diferença de preço, "complete o conjunto" e uma dica (anel precisa de aro; brinco e colar não).
- **Catálogo** (`#catalogo`, aba "Catálogo" na barra): categorias com foto e contagem (Todas, Brincos, Colares, Pulseiras, Anéis, Conjuntos, Para ele), "Ver em" que recolore tudo no metal escolhido, faixas de preço (até R$ 100, R$ 100–200, acima de R$ 200), ordenação (destaques, menor e maior preço) e contador de peças. Sem filtro mostra 6 peças e "Ver todas". O cartão mostra tipo, preço e os metais disponíveis; o coração guarda direto na seleção.
- **Acabamento de joalheria**: filetes finos dourados e prateados na barra do topo, no fim do início, na moldura da vitrine, sob os títulos (fio que passa do ouro à prata), entre as seções (filete de ouro com losango de prata) e nas bordas dos cartões.
- **Galeria da peça**: quando a peça tem mais fotos, elas passam com o dedo no cartão do catálogo e na ficha (pontos e contador "2/3"; setas no computador). Hoje 6 peças têm fotos extras: detalhe e na caixinha de presente (o colar coração só tem a da caixinha, porque o detalhe gerado ficou diferente da peça e foi descartado).
- **Ficha da peça**: foto grande com galeria, troca de metal, letra do pingente (colar com inicial), aro para anéis com atalho para o medidor, "complete o conjunto" e botão "Quero comprar", que manda ao WhatsApp a peça, o metal, o preço e a pergunta de disponibilidade, pagamento e retirada.
- **Medidor de aro**: pelo diâmetro de um anel dela ou pela volta do barbante; aro aproximado = circunferência interna em mm − 40, com aviso de que a loja confirma. Se veio de um anel, volta para a ficha com o aro escolhido.
- **Combina com os óculos dela?**: escolhe a cor da armação (dourada, prateada, preta, tartaruga, transparente, colorida) e sugere o metal e peças. É o diferencial de vender joia numa ótica.
- **Dicas**: cartas que viram (aro, brinco e colar não erram, dourado ou prateado, cuidados, cartão).
- **Seleção**: fica salva no aparelho; embalagem para presente, mensagem do cartão e total; "Enviar pedido pelo WhatsApp" manda o pedido de compra com cada peça, preço e total numa mensagem só.

## Arquivos principais

- `index.html`: página única, mobile primeiro.
- `styles/main.css`: layout, componentes e movimento.
- `scripts/logica.js`: regras puras (horário, "pronto às", teste de lente, leitor de receita, rostos e armações, links `wa.me`).
- `scripts/main.js`: interações.
- `tests/logica.test.js` e `tests/joias.test.js`: `node --test tests/logica.test.js tests/joias.test.js`.
- `joias/index.html`, `styles/joias.css` (usa `main.css` como base), `scripts/joias-logica.js` (catálogo de exemplo e regras puras) e `scripts/joias.js` (interações).
- `assets/icons/favicon.svg`.
- `assets/images/icones/`: 38 ícones ilustrados (160w, AVIF/WebP com transparência) que substituem os emojis nas duas páginas, mais as 6 armações coloridas (240w).
- `assets/images/joias/`: 63 fotos de exemplo (21 peças × 3 metais, 480w) e 33 fotos extras da galeria (`<peça>-<metal>-detalhe` e `-caixa`).
- `assets/images/armacoes/`: 16 fotos ilustrativas do catálogo de armações (480w), geradas por IA.
- `assets/images/`: 11 fotos da loja em AVIF/WebP (480w e 960w quando o original permite), geradas com `C:\MarcosOS\tools\image-optimizer`.

## Fontes e originais

- Fotos originais do Instagram em `C:\MarcosDev-Originais\otica-de-olho\images\instagram\`; cortes 4:5/quadrados usados no site em `...\images\site\`; relatório em `...\images\otimizacao.json`. Os cortes só removem textos sobrepostos dos posts; nenhum produto foi editado ou gerado.
- `conferencia-lentes` e `armacao-verde-na-mao` só existem em 480w porque os originais do Instagram são pequenos (640 e 720 px).
- Ícones e fotos de joias foram gerados por IA com o Codex CLI em 04/12/2026: não são produtos nem fotos da loja. Originais em PNG, folhas de contato e relatórios estão em `C:\MarcosDev-Originais\otica-de-olho\images\codex\`; `site-icones\` e `site-joias\` guardam os arquivos escolhidos. As 6 cores de armação de "Combina com os óculos dela?" também foram geradas (mesmo modelo, só a cor muda), recortadas juntas em `site-armacoes\` e publicadas em 240w. Ficou como desenho só o provador de rosto/armação, porque muda conforme a escolha. O favicon é um redesenho em SVG do logo do perfil, não gerado por IA.
- O logo no topo é uma reconstrução em SVG/texto do logo do perfil. Pedir o arquivo oficial.
- WhatsApp `5551998667380` e horários conforme a bio do Instagram.
- Perfil do Google "Ótica D' Olho Santa Isabel" lido em 04/12/2026: 4,8 com 25 avaliações, CEP 94480-500. Laboratório próprio, pagamento facilitado, orçamento coberto e "pronto em menos de 1 hora" vêm de avaliações de clientes. Os trechos citados têm só correções de acentuação. Uma avaliação negativa de 4 anos atrás (demora na troca de armação) não foi usada e vale conversar com o dono sobre ela.
- `og-otica-de-olho.jpg` foi recortada da foto da fachada em `...\images\site\fachada-8-anos.jpg`.
- Dado da Stellest (67% quando usada 12 h/dia) é o que a loja publicou citando a Essilor; conferir a fonte oficial antes da versão final.

## Pendências antes da versão final

1. Aprovação do titular para textos e publicação.
2. As pessoas nas fotos (casal da fachada e a moça que prova as armações) são os donos da loja, confirmado pelo titular da Marcos Dev em 03/12/2026. Confirmar com eles o uso das fotos do Instagram e pedir os arquivos em resolução original.
3. Confirmar regras do exame gratuito, garantia e quais lentes entram na pronta entrega de 1 hora. Confirmar que o laboratório é próprio (citado por cliente), formas de pagamento e parcelamento, e as marcas trabalhadas, para trocar os textos genéricos de "Antes de vir".
4. Confirmar autorização para usar os comentários do Instagram e os trechos das avaliações do Google como depoimentos, e atualizar a nota e o número de avaliações antes de publicar.
5. Feriados não são conhecidos pela página.
6. Armações: trocar os 16 modelos ilustrativos por fotos reais das armações da loja (com marca, cor e, se o dono quiser, faixa de preço) e confirmar quais marcas podem aparecer.
7. Joias: trocar o catálogo de exemplo pelas fotos e preços reais que a loja enviar (originais em `C:\MarcosDev-Originais\otica-de-olho\images\joias\`). Confirmar tipos de metal (prata 925, semijoia, folheado), se faz embalagem para presente, gravação de letra e ajuste de aro, e a faixa de preços para recalibrar as faixas do assistente (hoje até R$ 110, R$ 110–220 e acima) e do catálogo (até R$ 100, R$ 100–200 e acima).
