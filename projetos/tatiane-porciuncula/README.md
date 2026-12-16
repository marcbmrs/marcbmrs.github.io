# Dra. Tatiane Porciuncula (conceito)

Conceito de site da Marcos Dev para uma enfermeira esteta de Porto Alegre. **Não é o site oficial.** Fica fora do Google (`noindex`).

- **Estado:** conceito publicado em 16/12/2026, a pedido de Marcos, para apresentar a ela. URL: `https://marcosdevweb.com.br/projetos/tatiane-porciuncula/`.
- **Ideia:** "o espelho dourado". As portas verdes se abrem, o ouro líquido escorre do espelho e um rosto se desenha em traço de ouro. Cada ponto de luz é um cuidado: o espelho aproxima, explica e leva ao WhatsApp.

## Antes de virar site oficial
- Número do Coren (obrigatório pela Resolução Cofen 554/2017) em `CLINICA.coren`, título registrado e consentimento dela.
- Confirmar local de atendimento, horários, lista de cuidados e preços. Fontes atuais: catálogo do WhatsApp (16/12/2026) e post de 09/01/2026.
- Ela precisa revisar os textos sobre os procedimentos. Foram escritos por nós, de forma geral.
- Não usar foto de paciente nem antes e depois, não prometer resultado. Um teste procura palavras proibidas.

## Orientações de antes e depois (`ZELOS` em `scripts/dados.js`)
Texto geral, escrito por nós. **A profissional precisa revisar linha por linha**, e a página avisa isso. Bases consultadas em 16/12/2026, parte só pelo resumo da busca:
- Botox: [guia do medicamento da FDA](https://www.fda.gov/media/77359/download), [Mayo Clinic](https://www.mayoclinic.org/tests-procedures/botox/about/pac-20384658), [Cleveland Clinic](https://my.clevelandclinic.org/health/treatments/8312-botulinum-toxin-injections). Os prazos variam: não deitar de 2 a 4 h, não massagear de 12 a 72 h, sem esforço por 24 h.
- Preenchimento: [FDA](https://www.fda.gov/medical-devices/aesthetic-cosmetic-devices/dermal-fillers-soft-tissue-fillers) (página lida).
- Bioestimulador: só clínicas; a massagem depende do produto, por isso o site manda perguntar.
- Otomodelação com fios: não achamos prazo confiável de faixa, sono ou esporte; o site diz que ela define.

## Arquivos
- `scripts/dados.js`: textos, preços, contatos e lugar dos pontos. `scripts/logica.js`: preço, mensagem e listas. `scripts/espelho.js`: vidro em WebGL (sem WebGL, mostra `rosto-fixo.webp`). `scripts/main.js`: tela. `scripts/som.js`: sons do navegador. `scripts/rolagem.js`: tudo o que se mexe com a rolagem (ouro enchendo, espelhinhos, bordas líquidas, orquídea, portas do fim). Com "movimento reduzido" ele não roda e a página já aparece completa.
- `assets/images/`: geradas por `C:\MarcosDev-Originais\tatiane-porciuncula\preparar.py`. `rosto.webp` guarda três mapas (traço, ordem do desenho e brilho); não editar à mão. As imagens foram feitas por IA.

- `assets/icons/logo.svg`: monograma TP com o espelho no P, escolhido por Marcos em 16/12/2026. Kit completo (logos, PDF, foto de perfil e capas de destaque) em `C:\MarcosDev-Originais\tatiane-porciuncula\logo\kit\`.

## Conferir
`node --test tests/*.test.js`. `#cuidados` no endereço pula a abertura.
