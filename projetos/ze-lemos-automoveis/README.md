# Zé Lemos Automóveis · conceito "Qual vai ser a tua próxima chave?"

**Conceito independente da Marcos Dev. Não é o site oficial da loja.** A página tem `noindex` e exibe o aviso em todas as telas.

- **Finalidade:** site conceito para o quadro "Pediu, Levou". A loja foi indicada na caixinha do Story. A indicação não confirma encomenda nem parceria.
- **Estado:** feita em 21/12/2026 a partir do briefing aprovado por Marcos. **Publicada como conceito em 21/12/2026, a pedido de Marcos ("pode publicar").** A loja não foi contatada, nada foi lançado no CRM e não há vídeo.
- **URL pública:** https://marcosdevweb.com.br/projetos/ze-lemos-automoveis/

## Como abrir

A página precisa de um servidor local, porque as imagens AVIF e WebP e o `localStorage` não funcionam bem abrindo o arquivo direto do disco.

```powershell
python -m http.server 8099 --directory C:\marcbmrs.github.io
```

Abrir `http://localhost:8099/projetos/ze-lemos-automoveis/`. No Claude Code, a configuração `ze-lemos-8099` em `.claude/launch.json` faz o mesmo.

Links diretos para avaliar cada parte:

| Endereço | O que abre |
| --- | --- |
| `#chave-familia` (`primeira`, `estrada`, `picape`, `moto`) | sugestões da chave |
| `#carro-00936` (qualquer código) | ficha com fotos |
| `#chaveiro`, `#duelo`, `#mensagem` | as outras folhas |

## Direção (aprovada por Marcos em 21/12/2026)

A ideia é um balcão de loja: painel de chaves com etiquetas de couro vermelho, argolas de metal, controles e chaves de moto, uma xícara de café na bancada e a cobertura curva da fachada. As cores são vermelho, branco e grafite.

Ela foge dos portões da Classe Veículos, do mirante da D'Kar e da grade genérica de cartões. O ponto de partida é o Zé, que num Reel associa a troca de carro a uma chave nova e convida para um café.

O percurso é um só:

1. **Balcão.** "Qual vai ser a tua próxima chave?", com "Escolher uma chave" e "Ver estoque". O café ("Chega mais, aceita um café?") é um convite que abre e fecha sem travar nada.
2. **Chave.** O toque solta a chave do gancho e as vizinhas balançam. A folha mostra opções reais e diz por que cada uma aparece. O orçamento se ajusta num controle deslizante e fica salvo por chave. Quando sobra algo acima do limite, aparece "Ampliar até R$ X". As chaves são Primeira conquista, Família, Estrada, Picape e Moto (que só mostra motos), mais "Ver todas".
3. **Ficha.** Fotos do mesmo anúncio, com botões de ângulo (Na loja, Frente, Cabine, Caçamba, Painel…), a versão, o ano de fabricação e de modelo e o link para o anúncio original.
4. **Chaveiro.** Guarda e remove chaves neste aparelho (`localStorage`, chave `zelemos-chaves-v1`).
5. **Duelo.** Com duas chaves, compara foto, ano, câmbio, tipo, preço e diferença, sem rolagem lateral. Dá para escolher uma ou ficar com as duas.
6. **Mensagem.** Prévia editável no tom "tu", fechando com "Quando posso passar aí pra conhecer e tomar um café?". Tem botão Copiar. "Abrir no WhatsApp" fica desativado e explica o motivo. Quem já sabe o que quer vai da ficha ("Quero essa") direto para a mensagem com uma chave.

Não há promessa de crédito, troca ou avaliação, nem horário, nota ou status de loja aberta.

## Arquivos

| Caminho | Papel |
| --- | --- |
| `index.html` | estrutura, metadados, JSON-LD (`AutoDealer`, só nome, endereço e Instagram), sprite SVG |
| `styles/main.css` | cena do balcão, chaves, folhas inferiores (janela centralizada a partir de 700 px), abas fixas, movimento reduzido |
| `scripts/estoque.js` | amostra de 20 anúncios, **gerada** por `C:\MarcosDev-Originais\ze-lemos-automoveis\preparar.py dados` (não editar à mão) |
| `scripts/dados.js` | dados da loja usados na página (sem telefone) |
| `scripts/logica.js` | regras puras: chaves, teto, filtros, duelo, mensagem, persistência |
| `scripts/main.js` | tela: desenho das chaves em SVG, animações, folhas, foco, rotas por endereço |
| `tests/logica.test.js` | 13 testes das regras |
| `tests/dados-estruturados.test.js` | 5 testes: noindex, aviso, JSON-LD sem dados inventados, sem link real de WhatsApp, imagem de compartilhar, fotos existentes |
| `assets/images/estoque/` | 83 fotos em 360w e 600w, AVIF e WebP |
| `assets/images/loja-fachada-toro-*` | fachada com a Toro (foto 00936/01) |
| `assets/images/compartilhar.jpg` | 1200×630, captura da primeira tela com o aviso de conceito |
| `assets/icons/favicon.svg` | argola com etiqueta |

## Fontes e originais

Os originais privados ficam fora do repositório, em `C:\MarcosDev-Originais\ze-lemos-automoveis\`:
- `pesquisa-2026-12-21\` traz o estoque, as fotos, a marca e o README da pesquisa. A pasta não é alterada.
- `selecao-fotos.py` e `preparar.py` selecionam as fotos e geram `estoque.js`.
- `tamanho-cheio.mjs` gera as versões 600w das fotos em pé.
- `capturas\` guarda as capturas desta prévia.

As fotos são do site da loja, abastecido pelo Sistema Olho de Gato, e foram lidas em 21/12/2026. A página só usa versões otimizadas, sem link direto para o site da loja. As placas dos carros da loja já vêm cobertas pela capa. Três fotos de moto em que aparecia placa foram trocadas. Nenhuma foto mostra pessoas.

A marca foi redesenhada em SVG com o nome e um traço de carro. A faixa do logo original, que tem contato, não foi copiada. O endereço é Rua Doutor Amarante, 780, como na bio, no site e no banner. O endereço do mapa do Linktree não foi usado. "Mais de 30 anos" aparece atribuído à bio, porque o site diz "mais de 20". O slogan vem do banner da loja.

## Dados omitidos de propósito

Quando um campo do anúncio não fecha com o modelo, ele não aparece e a ficha avisa que falta confirmar com a loja. A lista fica na pasta privada (`anuncios-a-confirmar.md`), fora do repositório.

## Verificação executada em 21/12/2026

- `node --test tests/logica.test.js tests/dados-estruturados.test.js` → **18 passaram, 0 falharam.** Cobrem: filtro de motos, teto de preço e "ampliar", comparação com diferença zero (Corolla × Fit, R$ 66.900), 208 só ao ampliar para R$ 68.900, remoção de favorito, mensagem sem a chave descartada e persistência com limpeza de códigos inválidos.
- No navegador do Claude Code, com servidor próprio na porta 8099:
  - **390×844:** fluxo completo. Chave Família, ampliar o teto, guardar Corolla e Fit, recarregar a página (as chaves continuam), duelo com "Diferença: R$ 0", "Quero ver as duas", tirar o Fit da mensagem (sobra só o Corolla) e Copiar ("Copiado!").
  - **Moto:** só aparecem Meteor, BMW e Tiger, e a Ducati surge ao ampliar.
  - **320×568:** sem rolagem lateral na página nem no duelo.
  - **Desktop 1366×800 e 1200×630:** duas colunas e estoque em 4 colunas.
  - **Teclado:** Enter na chave abre as sugestões. Esc fecha uma folha por vez e devolve o foco a quem abriu (botão da ficha, chave do painel ou café). A chave volta ao gancho.
  - **Console:** sem erros. Todas as imagens e scripts responderam 200.
- **Correções feitas durante o teste:**
  - O espaço da ficha usava o mesmo marcador dos botões "Ver fotos", e a ficha abria vazia.
  - O foco caía no início da página ao fechar uma folha.
  - Trocar o endereço sem recarregar não abria a folha.
  - O fechar da ficha ficava sem contraste sobre a foto.
- Ajuste em 21/12, a pedido de Marcos: a galeria da ficha segue a proporção das fotos de cada veículo. A Toro tem fotos deitadas e os outros 19 têm fotos em pé. Assim não há faixas pretas nem corte. Quando a foto em pé não cabe na altura (60% da tela no celular, 58% no desktop), a galeria fica mais estreita e centralizada. Conferido em 390×844, 320×568 e 1366×800.
- Capturas em `C:\MarcosDev-Originais\ze-lemos-automoveis\capturas\`.

## Limites e pendências

- **Movimento reduzido** não foi testado no navegador, porque a ferramenta não simula essa preferência. Está no código: o CSS desliga as animações, e o JS não balança, não solta e não faz a etiqueta voar quando `prefers-reduced-motion` está ativo. Vale abrir num celular com "reduzir movimento" ligado.
- Um **leitor de tela real** (TalkBack ou VoiceOver) não foi testado.
- **Número da loja:** não há WhatsApp na página. Para uma versão oficial, confirmar com a loja qual número usar. A loja divulga mais de um número, e eles não devem ser misturados.
- **Amostra estática:** 20 anúncios lidos em 21/12. Preço e disponibilidade podem ter mudado.
- Quando o Esc fecha uma folha aberta direto pelo endereço (sem toque antes), o Chrome pode fechar duas folhas empilhadas de uma vez. É comportamento do navegador.
- **Próximo passo:** Reel, abordagem da loja ou novos ajustes publicados só com pedido explícito de Marcos.
