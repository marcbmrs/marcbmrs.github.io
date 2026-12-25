# João · Ozonteck (revendedor independente)

Contato que revende produtos da Ozonteck Internacional (vendas diretas e marketing de relacionamento), sobretudo perfumes. Quer formar equipe de revendedores pelo link de indicação dele e, em segundo plano, vender ao consumidor. Prospecção: não é cliente, nada foi contratado e nenhuma imagem, logo ou foto foi autorizada. A prévia é uma iniciativa individual dele, não o site oficial da empresa.

- Projeto: [projetos/joao-ozonteck](../../projetos/joao-ozonteck/README.md). Conceito “A oportunidade está nas suas mãos”, na direção “Marca que Ganha Vida” (DR-0019).
- Pesquisa do Codex (vídeo de apresentação, transcrição, quadros e pontos a confirmar): `C:\MarcosDev-Originais\joao-ozontec\` (grafia antiga da pasta, sem o k).
- Originais do projeto, pedidos de imagem, arte de compartilhamento e capturas: `C:\MarcosDev-Originais\joao-ozonteck\images\`.
- Dados de contato e negociação pertencem ao CRM, não a este repositório.

## O que é real e o que é ilustrativo

- Real, vindo do briefing de Marcos: primeiro nome, os dois objetivos, a prioridade para a equipe, a oferta de suporte e a predominância de perfumes.
- Citado como “segundo a apresentação recebida”, sem verificação de vigência: cadastro gratuito, primeira compra de produtos, ativação mensal e escolha livre dos itens. Os valores do vídeo (material de 2025) não aparecem na página.
- Ilustrativo (caixa em 3D; produtos e elementos aromáticos em fotos geradas por IA, genéricas e sem marca): caixa, frascos, potes, rótulos, elementos aromáticos, rede de conexões e arte de compartilhamento. Nenhuma embalagem oficial foi reproduzida. O símbolo de três círculos é só inspirado no universo da marca.

## Limites adotados (responsabilidade comercial)

- Sem promessa de renda, renda típica, projeção anual, prêmios, viagens ou carros. Sem alegação de saúde, mesmo as que o vídeo faz.
- Desde a evolução de 25/12/2026 (pedido de Marcos) existem duas exceções controladas à regra antiga de “sem valores nem percentuais”:
  - **Calculadora de revenda** com valores fictícios (custo R$ 30, venda R$ 60), sempre com o selo “Exemplo fictício” e o aviso permanente de que não há garantia de ganhos. Mostra só venda direta do próprio revendedor.
  - **Percentuais do plano** lidos no Manual de Negócios oficial (primeira compra 20% no 1º nível e 5% do 2º ao 5º; recompra 12, 8, 8, 4, 4, 4, 6, 6 e 8% do 1º ao 9º, os três últimos com qualificação Ozon Silver, Gold e Platinum). Sempre “dos pontos”, nunca em reais, nunca somados, nunca multiplicados por número de pessoas, e marcados como não confirmados pelo João.
- A rede é educativa, com quantidade fixa de pontos. Os anéis de níveis têm um ponto por nível: não representam pessoas nem crescimento.
- “Cadastro gratuito” vem sempre junto do aviso de que há compra inicial e pode haver compra mensal.
- WhatsApp e link de cadastro ficam desativados enquanto `previa` for verdadeiro em `scripts/config.js`, mesmo que alguém preencha os dados. Nada é enviado nem cadastrado.

## Pendências com o João (antes de qualquer uso real)

1. Número de WhatsApp e link oficial de cadastro com a indicação dele.
2. Valores e regras vigentes: primeira compra mínima, ativação mensal (quando se aplica) e se a escolha de produtos é livre.
   - Tabela atual de perfumes de 17 ml e 100 ml com custo, preço ao consumidor e pontos, para a calculadora deixar de ser fictícia.
   - Kits de entrada vigentes (itens, valor, pontos) e como a primeira compra conta para a ativação.
   - Confirmação por escrito de que os percentuais do manual seguem valendo e de como pontos viram reais (o vídeo sugere valor da compra; o manual fala em pontos).
3. Autorização e regras da empresa para uso do nome e da marca Ozonteck por revendedor independente.
4. Foto dele autorizada e como prefere ser apresentado (nome completo ou só o primeiro nome, cidade).
5. Como funciona o suporte na prática (grupo, encontros, materiais) para descrever sem inventar.
6. Quais linhas e fragrâncias ele realmente vende e se há catálogo oficial com imagens que ele possa usar.

## Decisões

- 25/12/2026: Marcos pediu a prévia local completa com direção criativa e técnica do Claude Code, sem publicar, sem push, sem mensagens e sem CRM.
- 25/12/2026 (Claude Code): caixa e produtos em 3D de verdade (three.js já usado no repositório) em vez de imagens em camadas, para a tampa abrir com perspectiva real e os produtos serem peças independentes com a mesma luz. Fotos geradas por IA só nos elementos aromáticos.

## Registro de atividades

- 25/12/2026 (Codex): análise do vídeo recebido, transcrição e pontos a confirmar em `C:\MarcosDev-Originais\joao-ozontec\README.md`.
- 25/12/2026 (Claude Code): prévia local criada em `projetos/joao-ozonteck/`. Cinco telas em formato de app (Início, Produtos, Equipe, Começar, Contato) sobre um palco 3D único: caixa que abre por toque ou arrasto, prateleira giratória de seis categorias, “Descubra sua fragrância” com elementos aromáticos em volta do frasco, rede de conexões em cinco passos, kit explorável, investimento com condições “A confirmar”, jornada em seis etapas e mensagens prontas com cópia. Dez imagens de elementos aromáticos pedidas ao Codex CLI (`images/a/pedido.md`). As dez imagens chegaram com transparência real e estão em `assets/images/aroma-*-384w.webp`. 32 testes aprovados (nove tamanhos de tela) e 24 capturas em `images/capturas/`; detalhes e limites no README do projeto. Não publicado, sem commit, sem contato com o João e sem CRM.
  - **Para o Codex:** não refazer a página. Nome, foto, WhatsApp, link de cadastro, valores e avisos ficam só em `projetos/joao-ozonteck/scripts/config.js`; categorias, perguntas, rede, jornada e nomes das imagens em `scripts/catalogo.js`. Ao receber os dados do João, preencher `config.js`, marcar `confirmado: true` apenas nas condições que ele confirmar, pôr a data em `condicoesConferidasEm` e só mudar `previa` para `false` com autorização de Marcos. Rodar `node --test tests/logica.test.js tests/pagina.test.js tests/navegador.test.js` depois de qualquer alteração: dois testes travam valores e contatos enquanto for prévia e precisam ser atualizados junto com os dados reais. Novas imagens seguem [GUIA-CODEX-IMAGENS.md](../../projetos/joao-ozonteck/GUIA-CODEX-IMAGENS.md). Cadastro no CRM e abordagem comercial continuam com o Codex e com Marcos.
- 25/12/2026 (Claude Code): a pedido de Marcos, a fonte dos títulos passou de Cormorant Garamond para EB Garamond (o circunflexo de “você” saía alto e estreito). Arte de compartilhamento e capturas refeitas; 32 testes aprovados. Sem commit.
- 25/12/2026 (Claude Code): Marcos pediu mais realismo e aprovou o caminho híbrido. A caixa segue em 3D, agora com textura de papel; os produtos passaram a ser 17 fotos genéricas com transparência (Codex CLI, pedidos em `images/b1` e `images/b2`), em `assets/images/prod-*.webp`. Arte de compartilhamento e capturas refeitas; 33 testes aprovados. Sem commit.
  - **Para o Codex:** novos produtos entram pela tabela `FOTOS_PRODUTO` de `scripts/produtos3d.js`, seguindo o Lote B do guia de imagens. Não trocar por embalagem oficial sem autorização registrada.
- 25/12/2026 (Claude Code): a pedido de Marcos, a caixa também ficou mais realista: texturas fotográficas de papel, emblema em folha prateada e forro (Codex CLI, pedido em `images/c`), em `assets/images/tex-*.webp`, e sombra real. Arte de compartilhamento e capturas refeitas; 34 testes aprovados. Sem commit.
- 25/12/2026 (Claude Code): a pedido de Marcos, arestas e cantos da caixa arredondados (base e tampa reconstruídas como peças únicas). Capturas e arte de compartilhamento refeitas; 34 testes aprovados. Sem commit.
- 25/12/2026 (Claude Code): a pedido de Marcos, a prévia evoluiu para ferramenta de apresentação e recrutamento, sem reconstruir o que existia. Entraram: calculadora de revenda com valores fictícios e vitrine de frascos (aba Começar → Simular), “Como funcionam os ganhos” com venda direta, primeiras compras e recompras por nível e anéis 3D (aba Equipe → Ganhos), dez benefícios separados entre João e empresa, “Quanto preciso para começar?”, jornada nas seis etapas do briefing e novas chamadas. Percentuais conferidos no Manual de Negócios oficial (texto extraído do PDF). 48 testes aprovados, incluindo roteiro sem WebGL; capturas em `images/capturas-v2`. Continua local, com `noindex`, WhatsApp e cadastro desativados. Sem commit. Aguardando revisão de Marcos.
  - **Para o Codex:** os números moram só em `projetos/joao-ozonteck/scripts/config.js`, em três blocos que não se misturam: `simulacao` (fictício, `ilustrativa: true`), `plano` (percentuais do manual, sobre pontos) e os dados do João (`kits`, `pontuacao`, `condicoes`, `contatos`). Não criar conversão de pontos em reais, não somar níveis, não calcular por número de pessoas e não tirar o aviso “Não há garantia de ganhos”. Ao receber a tabela do João, trocar custo e preço em `simulacao`, e só então marcar `ilustrativa: false` com a data. Os testes de `tests/logica.test.js` travam essa separação: atualizar junto.
