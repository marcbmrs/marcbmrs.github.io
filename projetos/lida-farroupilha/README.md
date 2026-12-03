# Lida Farroupilha Facas — prévia

## Finalidade e estado

Proposta de site para a Lida Farroupilha, fabricação e conserto de facas artesanais em Porto Alegre/RS, com entrega em todo o Brasil. Linguagem campeira, foco em mostrar a qualidade das peças e levar a conversa para o WhatsApp.

Conteúdo, fotos e preços vêm do [Instagram @lidafarroupilha](https://www.instagram.com/lidafarroupilha/), consultado em 02/12/2026 (45 posts).

**Estado: prévia local, não publicada.** Fora dos buscadores (`noindex`). Precisa da aprovação do dono antes de qualquer publicação.

URL esperada no GitHub Pages: `https://marcbmrs.github.io/projetos/lida-farroupilha/`

## O que tem na página

- Abertura com duas facas que se cruzam e um corte que revela a página (só na primeira visita da sessão).
- Hero com brasas animadas em canvas, reflexo de aço na foto e o logo do perfil como selo. No celular, marca, proposta e os dois botões ("Ver facas e preços" e "Montar a minha") cabem na primeira tela, inclusive em 320 × 568.
- Cartão interativo "Não sabe qual faca dar de presente?": leque com três fotos da vitrine que se abre ao passar o mouse (e uma vez sozinho no celular, quando aparece na tela) e acompanha o ponteiro. Um toque em qualquer parte do cartão abre o assistente. Abaixo, atalhos "Ou começa por quem vai ganhar". No assistente, o visitante escolhe para quem é (pai ou avô, assador, quem vive no campo, caçador, colecionador, para mim), para que vai usar e a faixa de valor. O painel sugere uma faca da vitrine (disponíveis primeiro), mostra outras que combinam e oferece uma base pronta para o montador, já com "Para presente" na observação. A mensagem do WhatsApp leva para quem é, o uso e a faixa. Mesma ideia do "Presente ideal" da Floricultura Lumertz.
- Vitrine com 18 facas publicadas, filtros, ordenação por preço e estado da peça ("Publicada à venda" ou "Vendida"). No desktop, cartões com etiqueta de preço, descrição e benefício. No celular, lista de uma coluna com foto, estado, nome, preço de referência e material; os detalhes ficam no painel.
- Detalhe de cada faca com preço em destaque, "Por que vale a pena" (benefícios do aço, do cabo e dos extras, com aviso de que são características gerais do material), uso sugerido e "Como cuidar". No celular abre como painel de baixo e fecha arrastando.
- Coração para separar facas. A lista fica salva no aparelho e vira uma única mensagem de orçamento no WhatsApp.
- No celular: barra de abas fixa (Início, Facas, Montar, Separadas, WhatsApp), filtros e ordenação numa linha presa ao topo, prévia do montador compacta e seções em carrossel lateral.
- "Do fogo à bainha": faca em SVG forjada em cinco etapas (fogo, martelo com faíscas, têmpera, fio e cabo, bainha). No desktop as etapas seguem a rolagem; no celular a seção tem cerca de 410 px, com botões de etapa e avanço automático enquanto está na tela. Com movimento reduzido, não há avanço automático.
- "Monte a tua": o visitante escolhe lâmina, tamanho, aço, cabo e bainha, vê o desenho mudar e manda a escolha pelo WhatsApp. Não calcula preço. Ao escolher o aço, aparece uma ficha com resumo, afiar, umidade, visual e "escolhe se", para entender a diferença entre carbono, inox, grosa e tesoura de tosquia; cada cabo também tem uma dica curta.
- Aço reaproveitado (grosa, tesoura de tosquia, lâmina antiga), vídeos sob encomenda, conserto, passos e contato.
- Vídeos sob encomenda: quando a peça tem vídeo no site, o cartão abre um painel que toca o vídeo sem som e em loop (o controle liga o som), com "Ver no Instagram" e "Quero uma parecida". Sem vídeo, o cartão abre o post no Instagram. Ao fechar, o vídeo para e o download é interrompido.
- Tudo respeita `prefers-reduced-motion`.

## Arquivos principais

- `index.html`: página única.
- `styles/main.css`: identidade (carvão, couro, brasa, aço), layout e animações.
- `scripts/dados.js`: contato, catálogo (com descrição de cada faca), materiais e seus benefícios, vídeos e opções do montador. **Editar aqui para atualizar preços, textos e peças.**
- `scripts/logica.js`: regras puras (filtros, ordem, benefícios, uso indicado, lista de separadas, mensagens, link do WhatsApp).
- `scripts/faca-arte.js`: gera o SVG da faca a partir das escolhas.
- `scripts/main.js`: interações.
- `assets/icons/`: favicon (48 px) e ícone de tela inicial (180 px) em PNG, recortados do centro do logo do perfil (fogo, bigorna e LF).
- `assets/images/`: derivados AVIF/WebP das fotos do Instagram (480, 680/720, 960, 1600) e do logo do perfil (`logo-lida-farroupilha-128w/320w/640w`).
- `assets/images/og-lida-farroupilha.jpg`: prévia de link (Open Graph, 1200 × 630), montada com fotos reais e o logo; fonte e PNG em `C:\MarcosDev-Originais\lida-farroupilha\images\og\`.
- `tests/logica.test.js`: `node --test tests/logica.test.js`.

Originais fora do repositório em `C:\MarcosDev-Originais\lida-farroupilha\`:
- `images/instagram/`: as 45 imagens dos posts, como vieram do Instagram;
- `images/recortes-site/`: recortes usados no site (sem as molduras com texto);
- `images/logo-perfil-instagram-1080.jpg`: logo publicado no perfil, 1080 × 1080 (cópia do Instagram, não arquivo matriz);
- `images/recortes-logo/`: cópia usada para gerar os derivados e o recorte do ícone;
- `otimizacao-logo.json`: relatório da otimização do logo;
- `instagram-posts.json`: lista dos posts com link e legenda.

Fontes do Google Fonts: Fraunces, Barlow e Barlow Condensed.

## Pendências antes da versão final

1. **WhatsApp:** a bio só tem o link de QR `wa.me/qr/ZHWVPLAIYWWRI1`, que não aceita mensagem pronta. Hoje, antes de sair do site, abre uma folha que mostra a mensagem e explica que ela precisa ser colada; o botão "Copiar e abrir WhatsApp" copia o texto e abre esse link. Com o número em E.164 (`55` + DDD + número) em `contato.whatsappNumero` (`scripts/dados.js`), os botões passam a abrir a conversa já com o texto.
2. **Preços e disponibilidade:** valores publicados entre julho e novembro de 2026, mostrados como referência sujeita a confirmação. Confirmar quais seguem valendo e quais peças estão disponíveis. Peças vendidas aparecem só como referência para conversar sobre "uma parecida"; o site não promete reprodução exata.
3. **Logo:** o site usa derivados da imagem do perfil (1080 px), não um arquivo oficial. O emblema SVG redesenhado foi retirado. Pedir o arquivo matriz (vetor ou PNG em alta) e confirmar se o recorte do favicon (fogo, bigorna e LF) pode ser usado.
4. **Fotos:** usadas do Instagram só para a prévia. Pedir autorização e, se possível, os originais em melhor qualidade.
5. Revisar com o dono as descrições e os benefícios por material (`materiais` em `scripts/dados.js`): são características gerais de aço carbono, inox, grosa e cabos, não testes das peças.
6. Confirmar o texto do processo ("Do fogo à bainha") com o dono: descreve a forja de forma geral, não o método exato da LF.
7. Confirmar com os donos: a tira "Facas sob encomenda", a frase da bainha ("quando combinada") e as opções do montador (unha de onça, tesoura de tosquia), tiradas dos posts.
8. Revisar com os donos as fichas dos aços e as dicas de cabo do montador, as sugestões do presente (quais facas combinam com cada uso e as bases do montador) e se a tesoura de tosquia segue sendo uma opção.
9. Domínio, hospedagem e aprovação expressa do dono para publicar.

## Revisão de 02/12/2026 (celular primeiro)

- Primeira tela do celular reorganizada; desktop com título menor, para os botões aparecerem sem rolar em 1280 × 800.
- Vitrine móvel em lista; filtros, ordenação e opções do montador com alvos de toque de 44 px.
- Barras presas alinhadas ao topo de 56 px; `scroll-padding` evita que foco e âncoras fiquem sob o topo ou a barra de abas.
- Aviso (toast) virou popover: aparece por cima de painéis abertos.
- Textos revistos: sem "garante", sem "faz igual", benefícios do inox e da grosa mais cautelosos e mensagens que perguntam disponibilidade e valor.
- Testes: `node --test tests/logica.test.js` (14 testes nesta revisão; 18 com o presente e as fichas de aço, incluindo textos proibidos, arquivos citados no HTML, ausência de JPEG no projeto e o fallback do WhatsApp).

## Revisão de 03/12/2026 (aço e presente)

- Montador: ficha do aço escolhido (características gerais, não teste das peças) e dica do cabo.
- Nova seção "Vai dar uma faca de presente?" com assistente em três perguntas; link "Presente" no menu do desktop.
- Regras em `scripts/logica.js` (`combina`, `sugerirPresente`, `contarPresente`, `mensagemPresente`); textos e bases em `presente`, em `scripts/dados.js`.
- Validado no navegador em 375, 320 e 1280 px: perguntas, resultado, folha do WhatsApp (sem enviar), "Montar com essa base" e troca de aço por toque.
- Cartão interativo do presente com leque de fotos; abrir o cartão leva à primeira pergunta do assistente. Movimento desligado com `prefers-reduced-motion`.
- Prévia de link para WhatsApp e redes (Open Graph) com URL pública `https://marcosdevweb.com.br/projetos/lida-farroupilha/`.

## Como colocar os vídeos no site

Só com os vídeos originais enviados pelos donos e a autorização de uso. Não baixar do Instagram.

1. Guardar o original em `C:\MarcosDev-Originais\lida-farroupilha\videos\` (fora do repositório).
2. Gerar a versão do site, vertical 720 px, H.264, com início rápido (alvo de 1 a 3 MB; o teste barra acima de 8 MB):

   ```powershell
   ffmpeg -i "C:\MarcosDev-Originais\lida-farroupilha\videos\ORIGINAL.mp4" -vf "scale=720:-2" -c:v libx264 -crf 27 -preset slow -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 96k "assets\media\faca-unha-de-onca.mp4"
   ```

3. Em `scripts/dados.js`, no item de `daForja`, preencher `video: 'faca-unha-de-onca'` (mesmo nome do arquivo, sem extensão).
4. Rodar `node --test tests/logica.test.js` e abrir o vídeo no celular antes de publicar.
