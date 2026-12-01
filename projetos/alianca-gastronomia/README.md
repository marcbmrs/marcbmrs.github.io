# Aliança Gastronomia — prévia

## Finalidade e estado

Protótipo de site institucional para a Aliança Gastronomia, em Imigrante/RS. Usa informações públicas do [Instagram](https://www.instagram.com/aliancagastronomia_/) e do [cardápio Qualyjet](https://qualyjet.app.br/alianca_gastronomia/) consultadas em 30/11/2026. O pedido continua na Qualyjet. **Estado: prévia publicada em 01/12/2026 a pedido do titular, fora dos buscadores (`noindex`). Aprovação do proprietário pendente.** Link: https://marcosdevweb.com.br/projetos/alianca-gastronomia/

## Arquivos principais

- `index.html`: página única. Mobile primeiro, com barra de atalhos na zona do polegar.
- `styles/main.css`: layout, movimento e versão para movimento reduzido.
- `scripts/dados.js`: cardápio e horários públicos (sem preços, de propósito).
- `scripts/logica.js`: regras puras (aberto/fechado, busca, lista, gestos).
- `scripts/burger-arte.js`: desenha cada burger pelas camadas descritas no cardápio.
- `scripts/main.js`: abertura, baralho, sorteio, painel, lista e cena do logo.
- `assets/icons/`: logo vetorial, símbolo e favicon.
- `assets/images/`: derivados AVIF/WebP otimizados de três fotos publicadas no Instagram da marca.
- `tests/logica.test.js`: `node --test tests/logica.test.js`.
- Originais preservados fora do repositório em `C:\MarcosDev-Originaislianca-gastronomia\images\`.

Para atualizar cardápio ou horários, editar `scripts/dados.js`. A tabela de horários visível também está em `index.html`. Fonte carregada do Google Fonts (Bricolage Grotesque).

## Logo

Redesenho vetorial a partir da imagem pública do logo no cardápio Qualyjet, separado em peças para animação. O dourado foi aproximado por um degradê. Não é o arquivo oficial: precisa da aprovação do proprietário ou da troca pelo original.

## Fontes das fotos

- Hambúrguer Aliança: https://www.instagram.com/p/DPKSRspknQ-/
- Combo com produtos e marca: https://www.instagram.com/p/DKxsN9nsHE8/
- Fachada com letreiro: https://www.instagram.com/p/DU8dcINDWV-/

As fotos são usadas apenas nesta prévia. Confirmar com o proprietário a autorização e, se possível, obter os arquivos originais para a versão final.

## Pendências antes da versão final

1. Confirmar canal de reservas e contato direto (em vermelho na página) e validar os horários, copiados do cardápio Qualyjet em 30/11/2026.
2. Confirmar endereço, descrição dos produtos, texto institucional e links de pedido.
3. Aprovar o redesenho do logo ou receber o arquivo original; receber fotos autorizadas em melhor qualidade.
4. Revisar domínio, hospedagem e titularidade no nome do cliente.
5. Aprovação expressa do proprietário para conteúdo e publicação.

A prévia usa o GitHub Pages deste repositório. Para a operação comercial, a hospedagem de produção será definida com o cliente.
