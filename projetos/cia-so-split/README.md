# Cia Só Split — “De perto”

Demonstração independente criada pela Marcos Dev, na direção “Marca que Ganha Vida” (DR-0019), para a Cia Só Split, de Jackson Mello: instalação e manutenção de ar-condicionado split em Viamão e Porto Alegre. Não é o site oficial, não foi contratada. Publicada em 25/12/2026 como prévia, com `noindex, nofollow`, para Marcos revisar pelo celular.

- **Estado (25/12/2026):** prévia completa e publicada a pedido de Marcos (commit `49da94b` na `main`, só esta pasta). Sem envio ao Jackson e sem registro no CRM.
- **Público:** quem recebe a indicação e quer conferir o trabalho antes de chamar.
- **Ação principal:** falar com o Jackson pelo WhatsApp em um toque.
- **URL pública:** `https://marcosdevweb.com.br/projetos/cia-so-split/` (`marcbmrs.github.io` redireciona para lá; `noindex, nofollow`, fora do sitemap). Conferida no ar em 25/12/2026: página, estilos, scripts, fontes e imagens respondem 200.
- **Contexto e histórico:** [.kora/context/cliente-cia-so-split.md](../../.kora/context/cliente-cia-so-split.md).

## Como abrir

Servir a raiz do repositório (configuração “site-local” do `.claude/launch.json`, ou `python -m http.server` na raiz) e abrir `/projetos/cia-so-split/`. Abrir o `index.html` direto do disco não funciona, porque os scripts são módulos.

| Endereço de apoio | Efeito |
|---|---|
| `?mov=0` | movimento reduzido: estados finais, sem animação |
| `tests/moldura.html?w=390&h=844` | a página num quadro do tamanho pedido (`&ir=servicos` rola até a seção) |
| `tests/moldura.html?w=390&h=844&autoteste=1&mov=0` | roda o roteiro de `tests/autoteste.js` dentro da página |

## A experiência

Página única, curta, pensada primeiro para quem abre pelo WhatsApp.

1. **Primeira tela.** A sala climatizada é a própria capa. No computador o título fica sobre a parede; no celular a foto ocupa o topo e o texto vem logo abaixo. O botão “Ligar o ar” (um pequeno controle no canto da foto) abre a aleta, acende o visor, conta de 27° a 23°, solta um fluxo de ar suave e esfria levemente a luz do ambiente. É opcional: serviço, cidades e contato estão visíveis sem tocar em nada.
2. **De perto.** Uma foto grande de uma instalação completa, com quatro pontos numerados: acabamento, tubulação, unidade externa e drenagem. Tocar num ponto traz o close daquele detalhe e uma legenda curta. Uma linha azul sai do ponto, chega ao close, desce ao lado da legenda e contorna o botão “Perguntar sobre este detalhe”. Também dá para deslizar pelos closes, usar as setas ou o teclado, sem depender dos pontos.
3. **Serviços.** Instalação e manutenção, trocadas por um seletor inspirado na tecla “modo” do controle remoto. Cada um tem foto própria, três itens e botão de orçamento.
4. **Ambientes.** Galeria de deslizar com imagens grandes (quarto, sala de estar, home office). Cada imagem amplia em tela cheia, com aproximação, e tem “Quero algo parecido”.
5. **Contato.** “Falar com Jackson” fica sempre à mão: barra fixa no celular (respeitando a área segura), botão no topo no computador. A folha “Mensagem para o Jackson” deixa escolher serviço, cidade e uma observação, tudo opcional, e mostra a mensagem pronta. Quem veio de um detalhe ou de um ambiente leva essa referência na mensagem.

Avisos fixos: faixa “Demonstração independente · Marcos Dev”, selo “Imagem ilustrativa” em toda imagem grande e rodapé explicando que não é o site oficial e que as imagens foram geradas por IA.

## Decisões de criação

- **Conceito.** “De perto”, da direção já registrada em `C:\MarcosDev-Originais\cia-so-split\direcao-claude.md`: quem chega por indicação quer ver capricho, e capricho se prova no detalhe.
- **A linha azul tem função.** É o único elemento decorativo recorrente e sempre liga duas coisas: o ar ao aparelho, o ponto ao close, o close à conversa. No contato ela reaparece como duas correntes de ar e o botão ganha um contorno.
- **Controle remoto: usado só onde ajuda.** Como navegação da página ele esconderia ações (avaliação da direção). Ficou em dois lugares pequenos e literais: o botão de ligar na primeira tela e o seletor “modo” dos serviços.
- **Fotos em vez de desenho.** A primeira versão usava ilustrações vetoriais; a pedido de Marcos, em 25/12/2026, passaram a ser fotografias geradas por IA pelo Codex CLI. Por parecerem reais, todas levam o selo de imagem ilustrativa.
- **Rótulo estável.** O contato diz sempre “Falar com Jackson”. O contexto (detalhe, ambiente, serviço) vai na mensagem, não no rótulo.
- **Identidade.** Azul intenso, azul-claro, branco, prata e grafite, como pedido no briefing. Manrope nos títulos e textos, com EB Garamond itálico só na segunda linha dos títulos. O símbolo de três ondas é um desenho provisório: **o cartão comercial citado no briefing não estava nas pastas do projeto**, então a marca não foi reproduzida.
- **Sem dependências.** HTML, CSS e módulos JavaScript próprios. Fontes locais. Nenhuma chamada a terceiros, nenhum cookie, nenhum dado guardado.

## Arquivos principais

| Arquivo | Papel |
|---|---|
| `index.html` | estrutura, textos, posição dos pontos e do aparelho |
| `styles/main.css` | identidade e responsividade |
| `scripts/config.js` | **dados editáveis**: `previa`, nome do responsável e WhatsApp |
| `scripts/logica.js` | regras puras: mensagem, link, validação do número, limpeza do texto digitado, curva da linha |
| `scripts/main.js` | interações |
| `tests/` | testes de lógica, de página e de navegador |
| `GUIA-IMAGENS.md` | o que cada imagem é, como trocar por fotos reais e os pedidos usados |

### Como ativar o contato real

Em `scripts/config.js`: preencher `whatsapp` só com dígitos no formato internacional (55 + DDD + número) e passar `previa` para `false`. Com isso “Falar com Jackson” abre o WhatsApp direto e “Abrir no WhatsApp” leva a mensagem montada. Enquanto `previa` for `true`, nada é aberto, mesmo com número preenchido. Confirmar o destino com o Jackson antes, e só com autorização de Marcos. Dois testes travam esse estado e precisam ser atualizados junto.

### Como trocar as imagens

Ver [GUIA-IMAGENS.md](GUIA-IMAGENS.md). Em resumo: gerar AVIF e WebP com o mesmo nome, ajustar no `index.html` a posição dos pontos (`--x` e `--y`, em % da imagem) e, na primeira tela, a posição do aparelho (`data-aparelho`, `data-saida`, `data-visor`, em fração da imagem).

## Materiais e fontes

| Material | Origem | Onde está |
|---|---|---|
| Briefing, contexto comercial e conceito | mensagem de Marcos em 25/12/2026 | contexto da KORA |
| Direção “De perto” | consulta anterior, revisada | `C:\MarcosDev-Originais\cia-so-split\` (fora do repositório) |
| 11 fotografias (sala, varanda, quatro closes, três ambientes, dois serviços) | geradas por IA pelo Codex CLI em 25/12/2026; ilustrativas, sem marca nem texto | originais PNG em `C:\MarcosDev-Originais\cia-so-split\images\a\` e `b\`; derivados AVIF/WebP de 768 e 1280 px em `assets/images/` |
| Arte de compartilhamento 1200 × 630 | composição própria sobre a foto da sala | `assets/images/og-cia-so-split-v1.jpg`; fonte em `images\og\` |
| Fontes Manrope e EB Garamond | Google Fonts, licença OFL | `assets/fonts/` |
| Capturas das telas | geradas pelos testes | `C:\MarcosDev-Originais\cia-so-split\images\capturas\` |

Nenhuma foto, logotipo, telefone ou texto do Jackson foi usado. Não houve acesso a nenhuma presença digital anterior dele.

### O que é real e o que é exemplo

- **Real, vindo do briefing:** nome da empresa e do responsável, os dois serviços, as duas cidades.
- **Exemplo, a confirmar com o Jackson:** as quatro legendas dos detalhes, os três itens de cada serviço e as frases dos ambientes. Descrevem boa prática de instalação, não uma promessa já validada por ele.
- **Ilustrativo:** todas as imagens e o símbolo.
- **Ausente de propósito:** preços, garantias, anos de experiência, número de clientes, marcas, certificações, avaliações e depoimentos.

## Verificações (25/12/2026)

Comando, a partir desta pasta:

```
node --test tests/logica.test.js tests/pagina.test.js tests/navegador.test.js
```

Resultado da última execução: **31 testes, 30 aprovados, 0 falhas, 1 pulado** (o de capturas, que só roda com `CAPTURAS=<pasta>` e foi executado à parte, com sucesso).

- **Lógica (11):** mensagens, valores desconhecidos ignorados, texto digitado tratado como texto e limitado a 240 caracteres, número em E.164, link `wa.me`, contato travado na prévia, trilhos, contagem do visor, curva da linha e linhas de ar.
- **Página (10):** `noindex, nofollow`, sem canonical, Open Graph com arte 1200 × 630, estrutura, pontos e detalhes na mesma ordem e posição, selos de imagem ilustrativa, lista de termos proibidos (preço, garantia, certificação, marcas), nenhum número ou link de contato, nenhum recurso externo, nenhum `innerHTML`, imagens em AVIF e WebP com dimensões declaradas e abaixo de 160 KB, rótulos de acessibilidade.
- **Navegador (9 + capturas):** Chrome sem interface percorre a página inteira em 320 × 568, 360 × 800, 390 × 844, 430 × 932, 768 × 1024, 1366 × 768, 1440 × 900, 844 × 390 (celular deitado) e 683 × 384 (equivalente a zoom de 200%), com cerca de 58 conferências por tamanho: sem rolagem horizontal, título e contato na primeira tela, nada sob a barra fixa, ligar e desligar o ar, os quatro pontos, setas e teclado, abas dos serviços, galeria, imagem ampliada, folha de mensagem, simulação sem envio, foco devolvido ao fechar, alvos de toque de 44 px, imagens e ausência de recursos de fora.
- **Verificador do ciclo de sites:** `python .kora/tools/verificar-site.py projetos/cia-so-split/index.html interno` respondeu OK.
- **Conferência visual no navegador do app:** primeira tela em celular e computador, ar ligado, pontos e linha, folha de mensagem e as cinco seções. Console sem erros.

### Ficha de reavaliação (etapa: conceito interno)

Referências comparadas: Ótica D’Olho (ação na primeira tela) e O Junior Que Fez Meu Cabelo (interação que só pertence ao negócio). Diferença própria: a foto da instalação é a interface.

| Área | Peso | Critérios | Evidência |
|---|---:|---|---|
| Mobile | 25 | 5 + 5 | contato e título na primeira tela em 320 e 390; nove tamanhos sem cortes |
| Atendimento | 20 | 5 + 5 | mensagem montada de ponta a ponta com simulação declarada; editar, remover referência e fechar sem perda |
| Clareza e marca | 15 | 5 + 3 | quem atende, o quê e onde; identidade própria, mas imagens e símbolo ainda ilustrativos |
| Acessibilidade | 10 | 5 + 3 | teclado, foco e nomes conferidos por teste; contraste e zoom de 200% conferidos em emulação, sem leitor de tela real |
| Desempenho | 10 | 5 + 3 | AVIF/WebP, fontes locais, sem erros de console; sem medição em aparelho |
| Segurança | 10 | 5 + 5 | nenhum dado privado, entrada tratada como texto, sem terceiros |
| Busca e compartilhamento | 10 | 5 + 5 | noindex, fora do sitemap, arte local pronta |

Nota: **95/100** para a etapa de conceito interno. A decisão de mostrar ou publicar é de Marcos.

### Limites conhecidos

- **Não testado em aparelho físico** (iPhone/Safari e Android). Os tamanhos foram emulados.
- **Imagens geradas por IA.** Os closes combinam com a foto da varanda, mas não são recortes dela; olhando com atenção há pequenas diferenças (formato da canaleta, do suporte). Fotos reais resolvem.
- **A aleta que abre é um efeito sobre a foto**, posicionado em porcentagem. Trocar a imagem exige reposicionar.
- **Sem leitor de tela real e sem Lighthouse** nesta rodada.
- **Marca provisória.** Sem o cartão, cores e símbolo são uma aproximação.
- `og:url` e `og:image` apontam para `marcbmrs.github.io`. O endereço redireciona para `marcosdevweb.com.br`; antes de enviar o link ao Jackson, apontar para o domínio final e conferir o cartão de compartilhamento.

## Pendências

Pedir ao Jackson, antes de qualquer uso real:

1. Arquivo do logotipo ou o cartão comercial, para acertar marca e cores.
2. Número de WhatsApp de atendimento.
3. Fotos reais: para até três trabalhos (ao menos uma instalação nova), o ambiente pronto na horizontal, close da tubulação ou canaleta, close do dreno e close da unidade externa com o suporte. Com bairro, tipo de serviço e autorização do cliente.
4. Validação das legendas dos detalhes e dos itens de cada serviço. Há outros serviços a incluir?
5. Cidades e bairros atendidos, e horário de atendimento, se quiser mostrar.
6. A situação da presença digital anterior (o que era, onde estava), para investigar sem tocar em nada.

Decisões de Marcos: mostrar ou não a prévia ao Jackson e manter ou não a página no ar.
