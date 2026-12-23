# MB Transportes

Conceito independente de 23/12/2026, com noindex e publicação autorizada em `https://marcosdevweb.com.br/projetos/mb-transportes/`.

O cartão enviado por Marcos orientou cores, região, serviços, meios de pagamento e destino do WhatsApp. Original privado em `C:\MarcosDev-Originais\mb-transportes\images\cartao.jpg`. Marca redesenhada e caminhão ilustrativo em `assets/images/frete.svg`. Manrope local com licença em assets/fonts.

Abrir index.html. O formulário único permite escolher pequeno frete ou mudança, informar rota e itens e revisar a mensagem. scripts/main.js monta o link real apenas na revisão. Sem envio automático, armazenamento do pedido ou cálculo de preço. Estilos em styles/main.css.

Com Playwright disponível e Chrome instalado, rodar `node --test tests/site.test.js` nesta pasta. Teste aprovado e capturas revisadas em 320, 390, 900 e 1440 px. Capturas na pasta privada do projeto. Sem teste físico ou envio. Confirmar contato, pagamentos e aprovação do responsável antes de uso oficial.

A abertura com a marca e o caminhão dura 1,45 s, uma vez por sessão na aba. Respeita movimento reduzido e links diretos. Apenas o indicador da abertura fica em sessionStorage.

## Compartilhamento

Capa Open Graph e Twitter Card em assets/images/og-fretes.jpg (1200 × 630). A composição reutiliza a arte do site. Fontes privadas em C:\MarcosDev-Originais\mb-transportes\images\capa.html e render.cjs.
