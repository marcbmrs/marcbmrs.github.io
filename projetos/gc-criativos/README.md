# GC Criativos (conceito)

Conceito de site, **não oficial**, para a GC Criativos (`@gc.criativos`), feito para o quadro "Pediu, levou" da Marcos Dev. Não foi encomendado nem aprovado pela loja.

- **Estado:** conceito publicado em 18/12/2026 a pedido de Marcos, para revisão e para o Reel "Pediu, levou". `noindex, nofollow` e aviso de conceito no topo e no rodapé.
- **URL pública:** https://marcosdevweb.com.br/projetos/gc-criativos/
- **Ideia:** o site inteiro é a porta de uma geladeira. Cada parte é um objeto preso nela.

## Partes

A primeira tela diz o que a loja faz (quatro produtos com preço inicial) e pergunta "O que tu quer fazer?". Depois vêm três caminhos, cada um em passos numerados e com um botão só.

| Caminho | Passos |
|---|---|
| Ímãs com as minhas fotos | 1. o que vai nele (fotos, kit pronto ou frase); 2. em que produto (ímã, chaveiro, botton); 3. quantos |
| Lembrancinhas para uma festa | 1. que festa é; 2. quantas pessoas; 3. quando é. Mostra sugestão, total e valor por pessoa |
| Brindes para a minha empresa | 1. para que é; 2. quantos, com tabela de preço por quantidade e espaço para a logo |

**Abertura:** a tela começa dentro da geladeira; a porta fecha, a logo gruda e os quatro produtos chegam. Dura cerca de 2 s, só na primeira visita da sessão, tem "Pular" e não roda com movimento reduzido.

No fim, "Como funciona" e o bloquinho "Meu pedido", que mostra a mensagem pronta para o WhatsApp.

## Dados: o que é real e o que é exemplo

Lidos no Instagram público da loja em 18/12/2026.

- **Reais (catálogo de Natal de 23/11/2026):** ímã 5x5 com cartão (R$ 13 a R$ 10) e mini calendário (R$ 3,00 a R$ 1,80).
- **De exemplo (`ficticio: true` em `scripts/dados.js`):** foto ímã comum, chaveiro e botton. A tela marca "preço de exemplo".
- **Hipóteses:** prazo de produção (10 e 5 dias) e "uma lembrancinha a cada 3 pessoas" na conta por família.
- **WhatsApp:** `LOJA.whatsapp` está vazio de propósito. O botão mostra a mensagem na tela e o link abre o WhatsApp sem destinatário.
- **Logo:** reconstruída em SVG a partir da foto de perfil do Instagram (150 px), com fontes parecidas (Cormorant Garamond, Montserrat, Allura). Não é o arquivo oficial; pedir o original à loja antes de qualquer uso real.
- **Fotos e objetos:** todos gerados por IA. Nenhuma foto de cliente da loja, nenhum rosto.
- **Ajuste de imagem:** toda foto ou logo enviada abre uma janela para arrastar e mudar o tamanho (`abreAjuste` em `scripts/main.js`). O ajuste vale só na tela; a loja recebe a foto pela conversa.
- **Privacidade:** a foto ou logo escolhida fica só no aparelho (`URL.createObjectURL`); nada é enviado.

## Arquivos

- `index.html`, `styles/main.css`
- `scripts/dados.js` (produtos e preços), `scripts/logica.js` (contas e mensagem), `scripts/main.js` (tela)
- `tests/logica.test.js`: `node --test tests/logica.test.js`
- `assets/images/ui/` (peças da porta) e `assets/images/fotos/` (fotos de exemplo)

Originais e script de recorte ficam fora do repositório, em `C:\MarcosDev-Originais\gc-criativos\` (`images/`, `preparar.py`).

## Limites conhecidos

- Peças recortadas saem só em WebP (precisam de transparência); não há AVIF.
- Arrastar ímã só funciona com mouse; no toque a rolagem tem prioridade.
- Não testado em aparelho real nem com leitor de tela.
