# O Percurso: site oficial da Tiago Rodrigues Equestrian Team

Site da TR, equipe de hipismo de Porto Alegre. Nasceu como conceito da Marcos Dev e virou o **site oficial** em 19/12/2026, quando a equipe contratou (informado por Marcos). Sem avisos de prévia e liberado para o Google.

- **Estado:** site oficial. URL: `https://trequestrianteam.com.br/`, na Hostinger (plano Unlimited de Marcos). O endereço antigo, `https://marcosdevweb.com.br/projetos/tr-equestrian-team/`, leva ao domínio por uma linha no começo do `index.html` (só age nos endereços antigos). Cópia em `marcbmrs/trequestrianteam`.
- **Ideia:** site de rolagem normal, em 2D. Abre com o Tiago chegando a galope, saltando e parando no alto, no centro; depois cada seção usa uma parte do mesmo obstáculo, com uma interação pequena.
  - **Aulas, as varas:** as respostas são varas que montam o obstáculo e a mensagem.
  - **Clube do Pônei, a baia:** idade, dia e horário, pendurados na meia-porta.
  - **Estabulagem, a roda:** rola pelo dia do cavalo: piquete, treino na pista e cocheira.
  - **Provas, sino e placar:** cada toque do sino mostra uma conquista e entrega uma roseta.
- **Elementos realistas:** varas, postes, três obstáculos e as 8 poses do cavalinho são imagens criadas por IA (Codex) tendo o obstáculo real da equipe como modelo; a areia vem da cena da abertura. Recorte e tamanhos: `C:/MarcosDev-Originais/tr-equestrian-team/elementos.py`; originais em `images/j`.
- **Primeira tela:** a areia da foto continua até embaixo, com o título sobre ela e os dois botões como varas deitadas no chão. O menu é uma vara pintada presa no topo, com o logo numa flâmula que se recolhe ao rolar. No celular o botão de contato fica só nas seções e no rodapé.
- **Quadro da estabulagem:** tábua azul com o que está incluído, cavalo aposentado e iniciação de cavalos novos, os dois últimos com WhatsApp próprio. Lista passada por Marcos em 19/12/2026.
- **Primeira aula:** as respostas são varas na areia; tocar numa delas encaixa a vara no obstáculo e mostra a próxima pergunta. Com as três, um conjunto genérico vem do fundo da pista, para no alto do salto, e aparece "Pedir um horário" com a mensagem pronta. Tocar numa vara montada troca a resposta. A segunda vara é a categoria: Clube do Pônei (pergunta terça a sexta ou sábado), Iniciante ou Competição, que abre as alturas de 0,60 m a 1,30 m.
- **Categoria nas mensagens:** aula, Clube do Pônei, Estabulagem e Competição saem com a linha "Categoria:", para a equipe organizar as turmas. A mensagem geral do final não leva categoria.
- **Clube do Pônei:** o pônei espia de dentro da baia e as escolhas ficam penduradas na meia-porta: idade na ferradura, dia em laços (o escolhido vai para a crina dele) e horário em plaquinhas. A cenoura é só brincadeira: ele come e acena.
- **Estabulagem:** arrastar a roda (ou tocar em Manhã, Tarde, Noite) faz o dia passar e o cavalo sair do piquete, galopar, saltar o obstáculo na pista ao ar livre e ir para a cocheira, onde deita e dorme. Não existe mais picadeiro coberto (Marcos, 19/12/2026). Cena e poses do treino: `treino.py`, originais em `images/r`. As cenas são ilustrativas, não são fotos do lugar.
- **Dia de prova:** puxar a corda (ou tocar no sino) vira o placar para a próxima conquista; tocar numa roseta vai direto nela. A pista à noite é cena ilustrativa. Sem som.
- **Final, quarto de selas:** o nome escrito na placa de latão pendura o capacete e entra na mensagem do WhatsApp. O nome não é guardado nem enviado a lugar nenhum pelo site.
- **Porteira:** ao entrar, seis varas se encaixam com o logo no meio e abrem para a pista; só então o vídeo do Tiago começa. Cerca de 2,5 s, sem som. Toque, tecla ou rolagem pula. Não aparece em link direto para uma seção, nem para quem pede menos movimento.
- **Entre as seções, o cavalinho:** um conjunto em 2D cruza a tela e salta conforme a rolagem, com um obstáculo por passagem (X baixinho, muro de tijolos com roda, duplo com bandeira), alternando o lado de onde ele vem. Rolando para cima ele vira e volta. Quem pede menos movimento vê ele parado no alto. Regra em `Logica.cavalinho`, desenho dos obstáculos em `scripts/main.js`, poses em `assets/images/cavalinho.webp` (ilustração feita com IA; original e `cavalinho.py` em `C:\MarcosDev-Originais\tr-equestrian-team\`, pasta `images\i`).
- A primeira versão, em 3D e com jeito de jogo, foi recusada por Marcos em 16/12/2026. Cópia em `C:\MarcosDev-Originais\tr-equestrian-team\versao-3d\`.

## O que é real
Lido no Instagram público `@trequestrianteam` em 16/12/2026: serviços, horários do Clube do Pônei (post de dezembro de 2025), estrutura e conquistas (números da própria equipe). Logo: foto de perfil pública, só 150 px; pedir o arquivo original.

**Abertura:** `assets/media/tiago-chegada.mp4` (2,8 s, sem som, toca uma vez) e depois a foto `tiago-salto.webp`. O movimento é o real do vídeo da equipe (`/reel/DHqc8hLuZ1n/`, a legenda identifica o Tiago), em câmera lenta. A pista, o obstáculo e a foto final foram restaurados com IA a partir dos quadros reais; o rosto é pequeno no vídeo e foi em parte reconstruído com outra foto dele. Quem pede menos movimento no aparelho, ou tem o vídeo bloqueado, vê só a foto. As outras imagens são ilustrativas, feitas com IA, e não mostram a estrutura real: trocar por fotos da equipe quando ela enviar.

**Contato (passado por Marcos em 19/12/2026):** WhatsApp, e-mail, endereço e CNPJ ficam no final da página. Todos os botões abrem o WhatsApp da equipe; o número mora em `scripts/dados.js` e se repete nos links do `index.html` (um teste confere). **Fora do site, por falta de confirmação:** preços.

## Arquivos
- `index.html`, `styles/main.css`. `scripts/dados.js`: textos e fatos. `scripts/logica.js`: mensagens e passeios dos cavalos. `scripts/main.js`: interações.
- Originais das imagens em `C:\MarcosDev-Originais\tr-equestrian-team\images\` (`g` e `h`: abertura; `f`: seções). A montagem da abertura usa `estabiliza.py`, `fundo.py`, `base.py`, `segmenta.py` e `compoe.py`, nessa ordem, na pasta acima.

## Conferir
`node --test tests/*.test.js`
