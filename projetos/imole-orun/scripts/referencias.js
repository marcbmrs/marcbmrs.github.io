// Conteúdo das quatro tradições. Fonte e estado de validação em .kora/context/guia-tradicoes.md.
// Batuque e as cores da Quimbanda vieram da loja. O restante é pesquisa em validação.
const GERAL = 'Preto e branco · Preto e vermelho · Vermelho e dourado'
const tradicoes = [
  {
    id: 'batuque', nome: 'Batuque', validado: true,
    intro: 'Religião de matriz africana formada no Rio Grande do Sul, organizada em nações como Oyó, Jeje, Ijexá, Nagô e Cabinda. O mensageiro é o Orixá Bará.',
    grupos: [['Orixás', [
      ['Bará', {Cores: 'Vermelho', Símbolos: 'Chave, correntes', Animais: 'Rato, galo vermelho'}],
      ['Ogum', {Cores: 'Verde e vermelho', Símbolos: 'Espada, bigorna, escudo', Animais: 'Cavalo, serpente'}],
      ['Oiá (Iansã)', {Cores: 'Branco e vermelho ou marrom', Símbolos: 'Espada, taça, eruxin, raios', Animais: 'Borboleta, búfalo'}],
      ['Xangô', {Cores: 'Branco e vermelho', Símbolos: 'Machado de dois lados, balança, livro', Animais: 'Leão'}],
      ['Odé', {Cores: 'Azul-marinho com branco', Símbolos: 'Arco e flecha', Animais: 'Porcos'}],
      ['Otim', {Cores: 'Azul-marinho com rosa', Símbolos: 'Arco e flecha, bodoque', Animais: 'Porcos'}],
      ['Obá', {Cores: 'Rosa', Símbolos: 'Espada, timão de navio', Animais: 'Galinha-d’angola'}],
      ['Ossain', {Cores: 'Verde', Símbolos: 'Tesoura ou muleta', Animais: 'Tartaruga'}],
      ['Xapanã', {Cores: 'Preto e vermelho, roxo', Símbolos: 'Vassoura', Animais: 'Mosca'}],
      ['Xangô Ibeji', {Cores: 'Branco, vermelho e colorido', Símbolos: 'Machado de dois lados, doces, balança', Animais: 'Macaco, leão filhote'}],
      ['Oxum Ibeji', {Cores: 'Amarelo e colorido', Símbolos: 'Espelho, doces, coração', Animais: 'Abelha, aranha'}],
      ['Oxum', {Cores: 'Amarelo', Símbolos: 'Espelho, coração, vidro de mel', Animais: 'Abelha, aranha'}],
      ['Oxum Doko', {Cores: 'Amarelo queimado', Símbolos: 'Espelho, coração, vidro de mel', Animais: 'Abelha, aranha'}],
      ['Iemanjá', {Cores: 'Azul fraco, azul e branco', Símbolos: 'Âncora, conchas, estrela-do-mar', Animais: 'Peixe'}],
      ['Oxalá', {Cores: 'Branco', Símbolos: 'Apaxorô, pombo branco', Animais: 'Pombo branco, caracol'}],
      ['Orunmilaia', {Cores: 'Branco e preto', Símbolos: 'Apaxorô, olhos', Animais: 'Caracol'}],
      ['Nãnã', {Cores: 'Lilás', Símbolos: 'Ibiri', Animais: 'Não informado'}]
    ]]]
  },
  {
    id: 'candomble', nome: 'Candomblé',
    intro: 'Formado na Bahia, com três nações principais: Ketu (orixás), Jeje (voduns) e Angola (inquices). Este guia usa a nomenclatura Ketu, a mais difundida.',
    grupos: [['Orixás', [
      ['Exu', {Cores: 'Preto e vermelho', Símbolos: 'Ogó (bastão), tridente, chave', Dia: 'Segunda-feira', Saudação: 'Laroiê'}],
      ['Ogum', {Cores: 'Azul-escuro, às vezes verde', Símbolos: 'Espada, ferramentas de ferro', Dia: 'Terça-feira', Saudação: 'Ogunhê'}],
      ['Oxóssi', {Cores: 'Azul-turquesa ou verde', Símbolos: 'Ofá (arco e flecha), eruquerê', Dia: 'Quinta-feira', Saudação: 'Okê Arô'}],
      ['Ossaim', {Cores: 'Verde e branco', Símbolos: 'Haste de ferro com pássaro, folhas', Dia: 'Quinta-feira', Saudação: 'Ewê ô'}],
      ['Omolu (Obaluaiê)', {Cores: 'Preto, branco e vermelho', Símbolos: 'Xaxará, palha-da-costa', Dia: 'Segunda-feira', Saudação: 'Atotô'}],
      ['Oxumarê', {Cores: 'Amarelo e verde', Símbolos: 'Serpente, arco-íris', Dia: 'Terça-feira', Saudação: 'Arroboboi'}],
      ['Nanã', {Cores: 'Lilás ou roxo e branco', Símbolos: 'Ibiri', Dia: 'Terça-feira', Saudação: 'Saluba'}],
      ['Xangô', {Cores: 'Vermelho e branco, ou marrom', Símbolos: 'Oxê (machado de duas lâminas)', Dia: 'Quarta-feira', Saudação: 'Kaô Kabiecilê'}],
      ['Iansã (Oiá)', {Cores: 'Vermelho, marrom ou coral', Símbolos: 'Eruexim, espada, raio', Dia: 'Quarta-feira', Saudação: 'Eparrei'}],
      ['Obá', {Cores: 'Vermelho e amarelo', Símbolos: 'Espada e escudo', Dia: 'Quarta-feira', Saudação: 'Obá Xirê'}],
      ['Oxum', {Cores: 'Amarelo-ouro', Símbolos: 'Abebê (leque-espelho)', Dia: 'Sábado', Saudação: 'Ora iê iê ô'}],
      ['Logunedé', {Cores: 'Azul-turquesa e amarelo', Símbolos: 'Ofá e abebê', Dia: 'Quinta-feira', Saudação: 'Loci Loci Logun'}],
      ['Iemanjá', {Cores: 'Branco e azul-claro', Símbolos: 'Abebê prateado, conchas', Dia: 'Sábado', Saudação: 'Odoyá'}],
      ['Euá', {Cores: 'Vermelho e amarelo, ou rosa', Símbolos: 'Arpão, serpente', Dia: 'Sábado', Saudação: 'Ri Ró'}],
      ['Ibeji', {Cores: 'Colorido', Símbolos: 'Brinquedos, doces', Dia: 'Domingo'}],
      ['Oxalá', {Cores: 'Branco', Símbolos: 'Opaxorô (cajado), mão de pilão', Dia: 'Sexta-feira', Saudação: 'Epa Babá'}]
    ]]]
  },
  {
    id: 'umbanda', nome: 'Umbanda',
    intro: 'Religião brasileira que reúne elementos africanos, indígenas, católicos e espíritas. Organiza-se em linhas regidas por Orixás, com guias como Caboclos e Pretos-Velhos.',
    grupos: [
      ['Orixás', [
        ['Oxalá', {Cores: 'Branco', Símbolos: 'Pomba, estrela, cruz', Sincretismo: 'Jesus Cristo'}],
        ['Iemanjá', {Cores: 'Azul-claro, branco e prata', Símbolos: 'Estrela-do-mar, conchas, âncora', Sincretismo: 'Nossa Senhora dos Navegantes'}],
        ['Oxum', {Cores: 'Azul, amarelo ou rosa', Símbolos: 'Coração, espelho, cachoeira', Sincretismo: 'Nossa Senhora Aparecida ou da Conceição'}],
        ['Ogum', {Cores: 'Vermelho, vermelho e branco', Símbolos: 'Espada, lança, escudo', Sincretismo: 'São Jorge'}],
        ['Oxóssi', {Cores: 'Verde', Símbolos: 'Arco e flecha', Sincretismo: 'São Sebastião'}],
        ['Xangô', {Cores: 'Marrom', Símbolos: 'Machado, balança, pedra', Sincretismo: 'São Jerônimo ou São João Batista'}],
        ['Iansã', {Cores: 'Amarelo ou coral', Símbolos: 'Raio, espada, taça', Sincretismo: 'Santa Bárbara'}],
        ['Obaluaê (Omolu)', {Cores: 'Preto e branco', Símbolos: 'Cruz, palha', Sincretismo: 'São Lázaro ou São Roque'}],
        ['Nanã', {Cores: 'Roxo ou lilás', Símbolos: 'Ibiri, chuva', Sincretismo: 'Sant’Ana'}],
        ['Ibeji (Crianças)', {Cores: 'Rosa e azul-claro', Símbolos: 'Doces, brinquedos', Sincretismo: 'São Cosme e São Damião'}]
      ]],
      ['Linhas de trabalho', [
        ['Caboclos', {Cores: 'Verde, verde e branco', Símbolos: 'Cocar, penas, arco e flecha', 'Quem são': 'Espíritos de indígenas'}],
        ['Pretos-Velhos', {Cores: 'Preto e branco', Símbolos: 'Cachimbo, rosário, cruz, banquinho', 'Quem são': 'Espíritos de africanos escravizados'}],
        ['Crianças (Erês)', {Cores: 'Rosa e azul-claro, colorido', Símbolos: 'Doces, brinquedos, chupeta', 'Quem são': 'Espíritos infantis'}],
        ['Baianos', {Cores: 'Amarelo, colorido', Símbolos: 'Coco, chapéu de palha ou couro', 'Quem são': 'Povo do Nordeste'}],
        ['Boiadeiros', {Cores: 'Marrom, colorido', Símbolos: 'Laço, berrante, chapéu de couro', 'Quem são': 'Vaqueiros e tropeiros'}],
        ['Marinheiros', {Cores: 'Azul e branco', Símbolos: 'Âncora, quepe, leme', 'Quem são': 'Povo do mar'}],
        ['Ciganos', {Cores: 'Colorido, dourado', Símbolos: 'Moedas, baralho, leque, lenço, ferradura', 'Quem são': 'Povo cigano'}],
        ['Malandros', {Cores: 'Branco e vermelho, preto', Símbolos: 'Chapéu panamá, gravata vermelha, baralho, dados', 'Quem são': 'Zé Pelintra e sua linha'}],
        ['Exus e Pombagiras', {Cores: 'Preto e vermelho', Símbolos: 'Tridente, capa, rosa', 'Quem são': 'Linha da esquerda. Ver Quimbanda'}]
      ]]
    ]
  },
  {
    id: 'quimbanda', nome: 'Quimbanda',
    intro: 'Culto dedicado a Exus e Pombagiras, com forte presença no Rio Grande do Sul. É separado do Batuque, embora muitas casas pratiquem os dois.',
    nota: 'Algumas peças de Exus com 7 no nome trazem esse número como detalhe. Confira a peça individualmente.',
    grupos: [
      ['Regra de cores', [
        ['Cores gerais', {Cores: GERAL}]
      ]],
      ['Exus e Pombagiras', [
        ['Tranca Ruas', {Cores: GERAL, Símbolos: 'Chave, tridente, capa'}],
        ['Sete Encruzilhadas', {Cores: GERAL, Símbolos: 'Tridente, coroa, número 7'}],
        ['Tiriri', {Cores: GERAL, Símbolos: 'Tridente, capa'}],
        ['Marabô', {Cores: GERAL, Símbolos: 'Tridente, taça, charuto'}],
        ['Exu Caveira', {Cores: GERAL, Símbolos: 'Caveira, cruz, capa preta'}],
        ['Exu Veludo', {Cores: GERAL, Símbolos: 'Capa, cartola'}],
        ['Exu Pantera', {Cores: 'Preto e verde', Símbolos: 'Pantera'}],
        ['Zé Pelintra', {Cores: 'A definir pela loja', Símbolos: 'Chapéu panamá, bengala, gravata'}],
        ['Maria Padilha', {Cores: GERAL, Símbolos: 'Rosa vermelha, taça, leque, coroa'}],
        ['Maria Mulambo', {Cores: 'Preto e roxo', Símbolos: 'Rosa, leque, saia'}],
        ['Maria Quitéria', {Cores: GERAL, Símbolos: 'Punhal, rosa'}],
        ['Sete Saias', {Cores: GERAL, Símbolos: 'Saia de sete camadas, número 7'}],
        ['Rosa Caveira', {Cores: GERAL, Símbolos: 'Rosa e caveira'}],
        ['Pombagira Cigana', {Cores: GERAL, Símbolos: 'Moedas, leque, lenço, baralho'}],
        ['Menina da Praia', {Cores: 'Preto e azul', Símbolos: 'Conchas, mar'}]
      ]],
      ['Sete Reinos', [
        ['Reino das Encruzilhadas', {Domínio: 'Cruzamentos de ruas e caminhos', Entidades: 'Sete Encruzilhadas, Tranca Ruas, Tiriri'}],
        ['Reino dos Cruzeiros', {Domínio: 'Cruzeiros e cruzes de caminho', Entidades: 'Exu Meia-Noite, Sete Cruzeiros'}],
        ['Reino das Matas', {Domínio: 'Florestas e ervas', Entidades: 'Exu das Matas, Exu Pantera'}],
        ['Reino da Calunga', {Domínio: 'Cemitério', Entidades: 'Exu Caveira, Tatá Caveira, Rosa Caveira'}],
        ['Reino das Almas', {Domínio: 'Espíritos dos mortos, hospitais', Entidades: 'Tranca Ruas das Almas, Exu Sete Catacumbas'}],
        ['Reino da Lira', {Domínio: 'Noite, música, cabarés', Entidades: 'Maria Padilha, Zé Pelintra, Exu Sete Liras'}],
        ['Reino da Praia', {Domínio: 'Mar e beira d’água', Entidades: 'Exu Maré, Menina da Praia'}]
      ]]
    ]
  }
]
