# Rublesque Climatização — prévia

## Finalidade e estado

Landing page de proposta para a Rublesque Climatização, de Ricardo Rublesque: higienização e instalação de ar-condicionado split, **somente em Porto Alegre**. É a página de destino dos anúncios do Google e do botão do Perfil do Google.

**Estado: publicada em 07/12/2026 em https://rublesque.marcosdevweb.com.br/** (GitHub Pages, repositório `marcbmrs/rublesque-climatizacao`). Esta pasta é a fonte, com os testes; o repositório de produção só recebe a cópia dos arquivos do site. Como atualizar: ver `.kora/context/hostinger-production-map.md`.

URL de produção: **https://rublesque.marcosdevweb.com.br/** (GitHub Pages, com DNS CNAME na Hostinger). Usada nos anúncios do Google e no Perfil do Google. A cópia em `marcosdevweb.com.br/projetos/rublesque-climatizacao/` (GitHub Pages) aponta o `canonical` para o subdomínio.

### ⚠ Pendências antes de publicar

1. **WhatsApp**: único número do site é `5551996016834` ((51) 99601-6834), definido por Marcos em 07/12/2026. Fica só em `scripts/logica.js` (`WHATSAPP`) e nos `href` de reserva do `index.html`; um teste garante que batem e que o número antigo do perfil (98648-1584) não volta.
2. **Preços e oferta**: Marcos pediu "de R$ 249 por R$ 179". Como o Ricardo sempre cobrou R$ 179 (confirmado por Marcos em 07/12/2026), o "de R$ 249" seria preço de referência falso (CDC, art. 37) e motivo de reprovação no Google Ads; Claude não montou o preço riscado. A página mostra **R$ 179 até 20/12 e "a partir de 21/12: R$ 249"**. ⚠ Só publicar se o Ricardo realmente for cobrar R$ 249 a partir de 21/12; se não for, tirar a linha "a partir de". Confirmar também se o valor é por aparelho e o que a instalação de R$ 797,90 inclui (valor definido por Marcos em 07/12/2026). "Agendamentos limitados" é só texto, sem contador de vagas inventado. Um teste impede preço riscado na página.
3. **Horários**: não informados. Por isso o topo mostra "Porto Alegre · hora marcada" no lugar do status aberto/fechado do padrão de app (DR-0014). Quando houver horário, aplicar a mesma lógica da Ótica D'Olho.
4. **Boné**: nas fotos de "durante" e "depois" Ricardo usa um boné com a marca de outra empresa. Serve para a prévia; para a versão final, pedir fotos novas.

## Direção

- Ideia central: **"ar limpo, com prova"**. A sujeira real (água da lavagem, serpentina, filtro com mofo) aparece só como prova; o resto é limpo e claro.
- Tom gaúcho e direto, com "tu", preço à vista e sem promessa exagerada.
- Identidade aprovada (Caminho A): marinho `#0B2A4A`, azul-limpo `#1769D6`, menta `#2CC4A3` (sempre com texto escuro por cima), gelo `#EEF6FB`, âmbar `#875C16` só nas etiquetas de sujeira. Archivo 800 nos títulos e Inter no texto.

## O que a página faz

Formato de app (DR-0014): página curta (≈ 3.750 px em 390 px de largura) e barra de abas fixa no celular: Início, Serviços, **Orçamento** (botão central), Fotos e WhatsApp. No desktop a barra some e a folha vira janela centralizada.

Ordem: início (título, preços, 2 botões, foto do Ricardo) → "Olha o que sai do teu ar" (3 fotos de sujeira em trilho) → "No mesmo quarto, no mesmo dia" (durante e depois) → avaliações (escondida) → serviços (higienização em 3 passos com foto; instalação com 3 fotos (Ricardo instalando a condensadora em destaque)) → 3 dúvidas em sanfona → chamada final.

- **Oferta "Black Friday Natalina"** (`scripts/logica.js`, `PROMO`): selo no topo, cartão escuro com "Até 20/12 · R$ 179 · A partir de 21/12: R$ 249", "Agendamentos limitados" e **contador regressivo** (dias, horas, min, seg) até 20/12 às 23h59 no horário de Brasília, também repetido na chamada final. O contador usa o relógio do aparelho de quem visita e, quando zera, recarrega a página já sem a oferta. Ícone da oferta: floco de neve (Natal + ar gelado), desenhado em SVG dentro do `index.html` (`#i-floco`). Também aparece no cartão de higienização, na chamada final, no orçamento e na mensagem do WhatsApp. **Depois de 20/12 às 23h59 a oferta some sozinha** e a higienização passa a R$ 249; para mudar prazo ou valores, alterar só `PROMO` e `SERVICOS`.
- **Fotos ampliáveis**: as 11 fotos de serviço (sujeira, durante/depois, passos e instalação) abrem num visor em tela cheia, na versão de 960 px, com contador, legenda, setas, teclado (← →), deslizar com o dedo para trocar e puxar para baixo para fechar. No celular, o trilho "Olha o que sai do teu ar" ficou com cartões maiores (80% da tela), pontinhos de posição e o aviso "Toque numa foto para ver grande".
- **O que é limpo** (texto do Ricardo, 08/12/2026, adaptado ao tom da página): no cartão da higienização, a linha "O que é limpo: filtros, serpentina, turbina (o ventilador) e bandeja de drenagem" (`data-limpeza`), e a dúvida "Pra que serve higienizar?" com os benefícios em linguagem de "ajuda a", sem promessa de saúde.
- **Nota do Google** (12/12/2026): link "5,0 ★ 16 avaliações no Google" abaixo do texto inicial. Número atualizado à mão, em dois lugares do `index.html` (início e seção `#avaliacoes`); um teste confere se batem. O perfil também tem avaliação de serviço que não é de ar-condicionado. Não vai para os dados estruturados: o Google não dá estrelas a avaliações da empresa no próprio site.
- **Seção de avaliações** (`#avaliacoes`, escondida com `hidden`): só publicar texto de cliente que autorizou e cujo serviço foi em ar-condicionado. Nomes não entram no repositório antes disso. Para ativar, tirar o `hidden` e pôr os cartões na lista, com o texto igual ao do Google: `<li class="avaliacao"><span class="avaliacao__estrelas" role="img" aria-label="5 de 5 estrelas">★★★★★</span><blockquote>Texto</blockquote><p class="avaliacao__autor">Nome<small>Avaliação no Google</small></p></li>`.
- **Aviso de cookies**: faixa baixa com pergunta, "Não" e "Sim" com o mesmo peso, e o texto completo em "Saber mais". Não deve cobrir o preço nem o contador.
- **Assinatura**: o ícone do logo (split com três linhas de vento) fica sobre a foto principal, com o vento "soprando" em loop. Para com `prefers-reduced-motion`.
- **Assistente de orçamento** (folha): serviço → quantidade (1 a 6) → sinais que a pessoa nota (só na higienização: cheiro, gela menos, pinga, rinite, mais de 1 ano) → bairro opcional. Mostra a estimativa (`2 × R$ 179 = R$ 358`) e quanto seria a partir de 21/12 (`R$ 498`) e monta a mensagem para o WhatsApp. Os botões "Quero higienizar" e "Quero instalar" abrem a folha com o serviço já marcado. Nada é enviado sem o toque no botão.
- **Medição do Google Ads**: `index.html` carrega uma única tag `AW-18621181098` com Consent Mode avançado. O padrão é negar cookies de anúncios, exceto quando há permissão anterior salva. `scripts/ads.js` registra o evento `Clique no WhatsApp (site)` ao clicar no WhatsApp único do Ricardo, inclusive pelo orçamento, e atualiza a preferência no aviso e no rodapé. Sem permissão, o Google pode receber sinais sem cookies para modelagem, sem identificar ou atribuir cada contato individualmente. O evento mede o clique para abrir o WhatsApp, não o envio da mensagem nem uma venda.
- **Para o Google achar e mostrar bem a página**: `robots` liberado, `canonical` no subdomínio, `robots.txt` e `sitemap.xml` no repositório de produção. Dados estruturados em dois blocos: `WebSite` (nome do site nos resultados) e `HVACBusiness` (nome, telefone único, área Porto Alegre, fundador, logo PNG 512 px e serviços em `knowsAbout`). Sem horário, preço, nota ou avaliações até haver dado confirmado. Open Graph e Twitter Card com a mesma imagem 1200 × 630. Ícones: `favicon.svg`, `icone-192.png` e `apple-touch-icon.png` (180 px, fundo cheio para o iPhone).
- `og:image` 1200 × 630 com o logo, a frase e a foto do Ricardo.
- O vídeo `serpentina-higienizacao-video-02` foi testado e descartado: borrado demais, desvalorizava a página.

## Arquivos

- `index.html` — página.
- `styles/main.css` — estilos, celular primeiro (quebras em 600 e 900 px).
- `scripts/logica.js` — regras puras: número do WhatsApp, preços, cálculo da estimativa e mensagem.
- `scripts/main.js` — folha, assistente e links do WhatsApp.
- `scripts/ads.js` — consentimento e evento de clique no WhatsApp para o Google Ads.
- `tests/logica.test.js`, `tests/dados-estruturados.test.js`, `tests/ads.test.js` e `tests/avaliacoes.test.js` — rodar na pasta do projeto: `node --test tests/*.test.js`.
- `assets/images/` — fotos em AVIF e WebP (480 px na página, 960 px no visor; o manifold só tem 900 px no original) e `og-rublesque-climatizacao.jpg` com a oferta (refazer depois de 20/12).
- `assets/icons/` — `favicon.svg` (ícone do logo), PNGs gerados dele (`icone-192.png`, `apple-touch-icon.png`, `logo-rublesque-512.png` para os dados estruturados) e o logo horizontal claro e escuro, com texto em curvas.

## Fontes

- **Fotos**: originais enviados pelo Ricardo em `C:\MarcosDev-Originais\climatizacao-ricardo\images\`. Esta pasta não segue o nome do projeto (`rublesque-climatizacao`) porque já existia antes da escolha do nome e guarda também vídeos e identidade do cliente.
- **Recortes**: os recortes usados na página estão em `landing\fontes\`, e as versões web foram geradas pelo `C:\MarcosOS\tools\image-optimizer` (relatório em `landing\otimizacao.json`).
- **Identidade e logo**: `C:\MarcosDev-Originais\climatizacao-ricardo\identidade\final\`.
- **Contexto do cliente e registro de atividades**: `.kora/context/cliente-climatizacao.md`.
