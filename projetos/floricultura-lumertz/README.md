# Floricultura Lumertz — prévia

## Finalidade e estado

Proposta de novo site para a Floricultura Lumertz (Porto Alegre, Alvorada e Viamão/RS), feita para ser apresentada ao proprietário pelo WhatsApp. Reaproveita todo o conteúdo público de https://lumertz.net/ (catálogo, preços, fotos, história, políticas e lojas) coletado em 02/12/2026, com comunicação mais emocional e foco no celular.

**Estado: prévia publicada no GitHub Pages em 02/12/2026 para apresentação. Aprovação do proprietário pendente.** Página marcada com `noindex` e faixa "Prévia de proposta · Marcos Dev".

URL pública: https://marcosdevweb.com.br/projetos/floricultura-lumertz/ (o endereço marcbmrs.github.io redireciona para ele). Imagem de compartilhamento: `assets/images/og-floricultura-lumertz.jpg` (1200×630), montada com os recortes reais; fonte em `C:\MarcosDev-Originais\floricultura-lumertz\images\og\`.

## Direção de comunicação

- Ideia central: "Diga o que sente com flores". Uma floricultura de família que há mais de 30 anos ajuda a dizer o que se sente, com flores escolhidas a dedo.
- Âncoras reais: desde 1994, flores da Cooperativa Veiling Holambra, entrega no mesmo dia (conforme horário), mensagem junto, três lojas.
- Visual: creme e papel com vermelho como acento (não como fundo de promoção), Fraunces para títulos e Nunito (fonte que o site atual já usa) para o texto.

## O que a página faz

A página funciona como um app de presente: a maioria das pessoas não sabe o que dar, então a página ajuda a escolher e conduz a escolha para presentes mais completos.

- **Assistente "Presente ideal"** (tela cheia no celular): para quem é → momento → impressão desejada. Mostra uma sugestão principal, uma opção "mais em conta" e o bloco "Quer deixar inesquecível?" com a diferença de preço (ancoragem bom/melhor/ótimo). Perfis com contexto próprio (bebê, formatura, homenagem) pulam a pergunta de momento e restringem as categorias (coroas só para homenagem, nada de pelúcia ou vermelho no luto).
- **Aumento de ticket médio, sem inventar dados**: "Versão maior" do mesmo formato (+10% a +80% no preço); "Complete o presente" com cartões, chocolates, pelúcia, espumante e sacola escolhidos conforme o perfil; botão fixo com o total ("Adicionar presente · 3 itens · R$ …"); seções "Presente completo" (kits) e "Para impressionar" (os mais marcantes do catálogo); "Que tal um mimo junto?" na sacola.
- Início em formato de app: status ao vivo (aberto/fechado), turno de entrega ainda disponível hoje (fuso de Porto Alegre), bolhas "Para quem é?" e cartão do assistente com recortes de produto flutuando.
- Catálogo completo (272 produtos) com busca sem acento, categorias com contagem, ordenação e ofertas.
- Sacola que monta o pedido (cidade, bairro, turno, mensagem do cartão) e envia pronto ao WhatsApp da loja escolhida.
- Escolha de cidade no topo: todos os botões de WhatsApp passam a apontar para a loja certa.
- Barra inferior com botão central "Presente ideal", folhas que fecham com gesto de arrastar, vibração leve ao adicionar e animação até a sacola.
- História com linha do tempo, Holambra, depoimentos do site atual, abas das lojas e dúvidas frequentes.
- Animações respeitam `prefers-reduced-motion`. No desktop (≥ 960 px) as folhas viram janelas centralizadas.

Nenhum selo de "mais vendido", avaliação ou métrica foi criado: as sugestões vêm só das categorias, nomes e preços reais do catálogo.

## Arquivos principais

- `index.html`: página única, mobile primeiro.
- `styles/main.css`: layout, componentes e movimento.
- `scripts/catalogo.js`: catálogo gerado da Store API pública do WooCommerce de lumertz.net (nome, preço, preço "de", categorias, descrição curta, imagem).
- `scripts/logica.js`: regras puras (horário, turnos, filtros, preços, sacola, mensagens, links `wa.me`, perfis do assistente, trio de sugestões, versão maior e complementos).
- `scripts/main.js`: interações.
- `tests/logica.test.js`: `node --test tests/logica.test.js` (regras, integridade do catálogo e referências de arquivos).
- `assets/images/`: destaques AVIF/WebP (480/960/1440w), recortes `recorte-*-480w` com fundo transparente e `catalogo/` com uma imagem de 400w por produto.
- `assets/icons/favicon.png`: símbolo da marca.

## Fontes e originais

- Originais (fotos completas, JSON da API, páginas e relatórios de otimização) ficam fora do repositório em `C:\MarcosDev-Originais\floricultura-lumertz\`.
- O logo foi recortado do PNG público (que tinha fundo branco) para versão transparente em vermelho. Pedir o arquivo vetorial oficial.
- Os recortes de produto (`recorte-*`) foram feitos com o Codex CLI a partir das fotos reais; entradas, saídas e ferramentas ficam em `C:\MarcosDev-Originais\floricultura-lumertz\images\recortes\`.
- Números de WhatsApp e telefones são os oficiais de cada loja, conforme o rodapé do site atual.

## Pendências antes da versão final

1. Aprovação do proprietário para textos, fotos e publicação.
2. Confirmar condição da "entrega grátis até 10 km" e frete fora dela.
3. Definir se o pedido continua só pelo WhatsApp ou se o novo site integra pagamento (o site atual usa WooCommerce + Mercado Pago).
4. Gerar imagens de produto em resolução maior para a folha de produto (hoje usa a de 400w).
5. Feriados não são conhecidos pela página: a confirmação final de entrega é sempre da loja.
6. Catálogo é uma foto de 02/12/2026; na versão final ele precisa vir de uma fonte atualizável.
