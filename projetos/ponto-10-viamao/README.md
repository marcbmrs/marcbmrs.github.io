# Ponto 10 Viamão: o provador (conceito)

## Evolução do provador em 20/12/2026

Versão local para revisão, sem publicação. O objetivo foi preservar o camarim e permitir experimentar, comparar e escolher peças no celular sem sobrepor a navegação. A auditoria original no fim deste documento descreve o estado anterior.

- Em `index.html`, `styles/main.css` e `scripts/main.js`, a entrada aceita botão ou arrasto horizontal. Ao entrar no celular, “Ver loja” leva à arara e a sacola vai para o topo. O total fica no fluxo da página. As categorias têm ícones e as peças têm aproximação breve e ficha com foto maior. O botão de compra abre a escolha de tamanhos antes da sacola.
- Em `scripts/logica.js`, o resumo separa o valor do conjunto, o adicional de itens ainda ausentes da sacola e a previsão de cupom sem duplicação. “Meu orçamento” sugere combinações do catálogo até R$ 30, R$ 50, R$ 75 ou R$ 100. O limite orienta sem bloquear. Quando só cabe uma peça, ela pode ser sugerida sozinha. Conferir disponibilidade e tamanho com a loja.
- O coração guarda até três combinações no navegador. “Meus looks” permite comparar, provar, remover e compartilhar nomes, valores estimados e links dos posts originais pelo menu do aparelho ou WhatsApp. Não gera foto nem link público do protótipo. O armazenamento depende das permissões do navegador.
- Verificação local com `node --check scripts/main.js` e `node --test tests/logica.test.js` (20 aprovados). No Chrome, entrada e provador em 320 × 568, 360 × 640 e 390 × 844, conferência adicional em 768 × 1024 e 1440 × 900. Testados arrasto, troca, orçamento de R$ 50, excedente, persistência, comparação, remoção, ficha, escolha de dois tamanhos e sacola parcial. Sem erros no console consultado. Sem envio externo.
- Reuso de dialog, CSS, SVG e mídias do projeto, sem biblioteca adicional. Arquivos JS de produção somados passaram de 55.175 a 64.363 bytes em disco. Os 78 WebP permaneceram iguais. Não foi medido desempenho de rede ou fluidez em aparelho. Pendentes testes físicos no navegador do Instagram, zoom, movimento reduzido e envio real de compartilhamento.
- Cópia original fora do repositório em `C:\MarcosDev-Originais\ponto-10-viamao\antes-mobile-20261220-203539\`.

## Finalidade e estado

Conceito de site, não oficial, feito pela Marcos Dev para a Ponto 10, loja popular de roupas com duas unidades em Viamão (Santa Isabel e Centro). Ideia escolhida por Marcos em 18/12/2026: **o provador**. Protótipo local, não publicado, sem contato nem autorização da loja. Tem `noindex` e aviso de conceito no topo e no rodapé.

URL pública esperada, se Marcos decidir publicar: `https://marcbmrs.github.io/projetos/ponto-10-viamao/` (ou o mesmo caminho em `marcosdevweb.com.br`).

## Direção de comunicação

- Ideia central: "Teu look cabe no bolso". A promessa real da loja é "de R$ 10 a R$ 35", e a frase dela é "Corre pra Ponto Dez!".
- Âncoras reais: peças, tamanhos e preços das legendas dos posts; os dois endereços; a nota do Google da loja Santa Isabel; o "Natal Premiado" (um cupom a cada R$ 100, sorteio em 28/12).
- Visual: azul-marinho e amarelo do logo, veludo, latão dourado e luz de camarim. Animação de assinatura: a cortina corre e as lâmpadas do espelho acendem.

## O que a página faz

- **Provador** (aba central): escolhe para quem (mulher, homem, criança), o tipo de peça e prova no manequim. Peça inteira tira a de cima e a de baixo. Escolhe o tamanho e põe o look todo na sacola. A barra mostra quanto falta para o cupom do Natal Premiado e some depois de 27/12.
- **Compra no celular**: depois de abrir, o espelho divide a tela com as categorias e as miniaturas; deslizar no espelho (ou as setas) troca a peça; tocar na peça do espelho abre tamanho e preço e põe só ela na sacola; o rodapé do provador mostra o total do look e o botão de compra. Na arara, "Sacola" abre a escolha de tamanho num toque. A sacola marca o que está sem tamanho.
- **Animações**: cortina e luzes, peça entrando pelo lado do deslize, lampejo no espelho, peça voando até a sacola, total contando, papel picado ao ganhar cupom, cabides balançando ao aparecer. Tudo desliga com "reduzir movimento" do aparelho.
- **Arara**: as 35 peças com etiqueta de preço, filtro por tipo (feminino, plus size, masculino, infantil, calçados) e por preço. "Provar" leva ao provador; "Sacola" põe direto.
- **Presente sem erro**: nome de quem vai ganhar (opcional), para quem, tamanho (ou "não sei") e quanto gastar → a caixa abre com três ideias que existem naquele tamanho (peça principal, mais em conta e um combo). "Provar" leva ao provador; "É esse!" põe na sacola e na **lista de Natal**, que guarda um presente por pessoa. A mensagem do WhatsApp avisa a loja que é presente e pergunta se embrulham (não afirma que embrulham).
- **Lojas**: status aberta/fechada no fuso de Viamão, horário dos próximos 7 dias com o de hoje em destaque, mapa e WhatsApp de cada loja.
- **Sacola**: tamanho e quantidade por peça, escolha da loja e mensagem pronta no WhatsApp da loja escolhida. Fica guardada no aparelho.
- Atalhos: `#arara`, `#presente`, `#lojas`, `#arara-plus` (ou outro filtro); `?data=2026-12-28&hora=10` simula outro dia.

## Arquivos principais

- `index.html`: estrutura, JSON-LD (`ClothingStore` das duas lojas, sem nota do Google) e logo redesenhado em SVG.
- `styles/main.css`: visual, celular primeiro; a partir de 960 px o provador vira duas colunas.
- `scripts/logica.js`: regras puras (tamanhos, horário, cupom, look, sacola, mensagem, presente). Testes em `tests/logica.test.js`: `node --test tests/logica.test.js`.
- `scripts/pecas.js`: as peças. Para trocar preço ou nome, mexer só aqui.
- `scripts/dados.js`: lojas, horários, promoção e looks iniciais.
- `scripts/medidas.js`: gerado. Não editar à mão.
- `scripts/main.js`: a tela.

## Fontes e originais

- Peças, tamanhos e preços: legendas dos posts de `@pontodezviamao` de 10 a 18/12/2026, lidas em 18/12/2026. O código de cada post fica em `pecas.js` (campo `post`), e a página tem o link "Ver o post da loja".
- Lojas: bios do Instagram e Google Maps, lidos em 18/12/2026. Horário normal (segunda a sábado, 9h às 19h) foi tirado do Google; domingo comum fechado é suposição a confirmar. Horários especiais de dezembro: post fixado de `@pontodezviamao`, aplicados às duas lojas (a do Centro não foi conferida).
- WhatsApp: Santa Isabel `5551993899407` (link da bio); Centro `5551993851980` (telefone do Google). Nenhuma mensagem de teste foi enviada.
- **Imagens das peças**: recriadas pelo Codex a partir da foto de cada post, no estilo manequim invisível e sem modelo. São ilustrativas; o rodapé avisa. Ficaram de fora peças com personagens de marcas (Minnie, Stitch, Hello Kitty, heróis) e fotos de criança.
- O post do calção de futebol não mostra o calção: a imagem é genérica. Trocar por foto da peça antes de uso real.
- "Crocs" da legenda virou "Babuche com botton", para não usar marca de terceiro.
- Cenário (fundo, espelho, cortina, varão, suporte, sacola, etiqueta, cupom): gerado pelo Codex, ilustrativo.
- Logo: redesenhado em SVG a partir da foto de perfil (150 px). Pedir o arquivo oficial à loja antes de qualquer uso real.
- Originais fora do repositório: `C:\MarcosDev-Originais\ponto-10-viamao\` (`posts/` com as fotos e `posts.json`, `selecao.json`, `codex/` com pedidos e resultados, `preparar.py` que gera as imagens do site e `scripts/medidas.js`).


## Revisão mobile de 20/12/2026

Auditoria do protótipo local para entrada pelo Instagram. No Chrome foram conferidos o provador em 360 × 640 e 390 × 844, a apresentação em 768 × 1024 e 1440 × 900, a navegação móvel para Arara, Presente e Lojas e a sacola até a seleção de tamanho e unidade. Nenhuma mensagem foi enviada. Os 17 testes de lógica passaram. Não houve teste em aparelho físico nem no navegador interno do Instagram.

1. **Prioridade alta** — Em 360 × 640 com peça guardada, a barra de sacola chegou a cobrir a chamada de abertura no topo da página. Com o provador aberto, há posições em que a barra cobre parte das categorias ou miniaturas. Testar ocultar a barra com a cortina fechada e reservar espaço no provador para uma ação inferior única.
2. **Clareza do total** — Vestido de R$ 20 na sacola e babuche de R$ 30 no espelho resultam em R$ 30 na barra porque `barraCompra()` soma apenas peças novas. Separar o total do look do valor a adicionar. Tornar explícita a opção de combinar tamanho com a loja antes da reserva.
3. **Descoberta** — Em 390 × 844 a categoria Calçado fica fora da área inicial e o babuche ocupa uma fração pequena do espelho. Testar categorias curtas sempre visíveis e detalhe ampliado da peça ativa com volta ao conjunto. Preservar cortina, iluminação, deslize e identidade azul e amarela.

Registro anterior à implementação acima. Arquivos considerados na revisão — `index.html`, `styles/main.css` e `scripts/main.js`. Revalidar com sacola vazia e preenchida, rolagem, troca de categoria, total e tamanho em Android e iPhone. Nenhuma mudança de interface ou publicação nesta revisão.

## Continuidade para agentes

Este README é o ponto de entrada deste projeto. Para localizar registros relacionados e lacunas conhecidas, consulte o [índice de trabalho da Marcos Dev](../../.kora/trabalho/README.md). Ao retomar o projeto, confira o estado atual no repositório e no ambiente dono antes de tratar estados históricos como atuais.
