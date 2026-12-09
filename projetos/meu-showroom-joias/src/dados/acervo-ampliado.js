// Ampliação FICTÍCIA do acervo da demonstração: 75 peças que se somam às 25 de acervo.js.
// Nomes, preços e características são exemplos; as fotos são imagens geradas por IA
// (scripts/fotos/) e não retratam peças reais de nenhuma loja.
//
// Formato compacto: [id, nome, categoria, preço em reais, estilo, tonalidade, coleções,
// destinatários, ocasiões, característica extra ([rótulo, valor]) ou null, descrição].

const D = 'dourado';
const P = 'prateado';
const R = 'rose';

const LINHAS = [
  // ── Colares (13) ──
  ['orv-colar-choker-perolas', 'Choker de Pérolas', 'colar', 249, 'classico', D, ['mare'], ['mae', 'par', 'para-mim'], ['casamento', 'formatura', 'aniversario'], ['Comprimento', '36 cm com extensor de 5 cm'], 'Fio de pérolas sintéticas uniformes, rente ao pescoço. Clássico com um ar atual.'],
  ['orv-colar-veneziana', 'Corrente Veneziana', 'colar', 139, 'delicado', D, ['essenciais'], ['amiga', 'filha', 'para-mim'], ['dia-a-dia', 'aniversario'], ['Comprimento', '45 cm'], 'Corrente veneziana fina e brilhante, base perfeita para pingentes ou para usar sozinha.'],
  ['orv-colar-grumet', 'Corrente Grumet Média', 'colar', 229, 'marcante', D, ['essenciais'], ['para-mim', 'par'], ['dia-a-dia', 'aniversario'], ['Comprimento', '50 cm'], 'Elos grumet achatados com brilho espelhado. Presença na medida certa.'],
  ['orv-colar-coracao-vazado', 'Colar Coração Vazado', 'colar', 159, 'delicado', R, ['brisa'], ['par', 'filha', 'amiga'], ['romantica', 'aniversario'], ['Comprimento', '42 cm com extensor de 5 cm'], 'Pingente de coração vazado e polido em corrente fina. Um carinho para o dia a dia.'],
  ['orv-colar-medalha-sol', 'Colar Medalha Sol', 'colar', 189, 'contemporaneo', D, ['mare'], ['amiga', 'para-mim', 'filha'], ['aniversario', 'dia-a-dia'], ['Comprimento', '45 cm'], 'Medalha redonda com sol gravado em relevo. Luz para a produção inteira.'],
  ['orv-colar-gravatinha', 'Colar Gravatinha Zircônias', 'colar', 319, 'marcante', P, ['gala'], ['par', 'para-mim'], ['casamento', 'formatura'], ['Comprimento', '45 cm + pingente de 8 cm'], 'Colar em Y com fio de zircônias que desce pelo decote. Elegância de festa.'],
  ['orv-colar-camadas-trio', 'Colar Três Camadas', 'colar', 269, 'contemporaneo', D, ['brisa'], ['amiga', 'para-mim', 'filha'], ['aniversario', 'dia-a-dia', 'natal'], ['Comprimento', '40, 45 e 50 cm'], 'Três correntes finas já combinadas em um único fecho. O efeito camadas sem embolar.'],
  ['orv-colar-concha', 'Colar Concha do Mar', 'colar', 149, 'delicado', D, ['mare'], ['filha', 'amiga'], ['dia-a-dia', 'aniversario'], ['Comprimento', '42 cm'], 'Pequena concha texturizada em corrente delicada. Para quem leva o mar consigo.'],
  ['orv-colar-solitario-gota-rose', 'Colar Solitário Rosé', 'colar', 199, 'classico', R, ['gala'], ['par', 'mae'], ['romantica', 'dia-das-maes', 'aniversario'], ['Comprimento', '45 cm'], 'Zircônia rosa lapidada em gota, cravada em garras finas. Discreta e especial.'],
  ['orv-colar-letra-a', 'Colar Inicial Cravejada', 'colar', 179, 'delicado', D, ['essenciais'], ['filha', 'amiga', 'mae', 'para-mim'], ['aniversario', 'dia-das-maes', 'natal'], ['Inicial', 'Letra A (outras letras sob consulta)'], 'Inicial cravejada de pontos de luz em corrente fina. Um presente com nome.'],
  ['orv-colar-aro-rigido', 'Choker Fio Rígido', 'colar', 129, 'contemporaneo', P, [], ['amiga', 'para-mim'], ['dia-a-dia', 'aniversario'], ['Comprimento', 'Aro rígido de 13 cm de diâmetro'], 'Aro rígido e liso que contorna o pescoço. Gráfico e moderno.'],
  ['orv-colar-esmeralda-gala', 'Colar Gota Verde Gala', 'colar', 389, 'marcante', D, ['jardim', 'gala'], ['par', 'mae'], ['casamento', 'romantica'], ['Comprimento', '45 cm'], 'Gota verde esmeralda contornada de zircônias. Cor e brilho para noites marcantes.'],
  ['orv-colar-terco-mini', 'Colar Mini Medalha Fé', 'colar', 119, 'delicado', P, ['essenciais'], ['avo', 'mae', 'filha'], ['natal', 'dia-das-maes', 'aniversario'], ['Comprimento', '45 cm'], 'Pequena medalha oval com relevo delicado. Um símbolo de proteção para levar perto.'],

  // ── Brincos (15) ──
  ['orv-brinco-argola-mini', 'Argolinha Mini', 'brinco', 69, 'delicado', D, ['essenciais'], ['filha', 'amiga', 'colega', 'para-mim'], ['dia-a-dia', 'natal', 'aniversario'], ['Fecho', 'Click'], 'Argola pequena e lisa, para o primeiro ou o segundo furo.'],
  ['orv-brinco-argola-cravejada', 'Argola Cravejada', 'brinco', 159, 'classico', P, ['gala'], ['par', 'amiga', 'mae'], ['formatura', 'aniversario', 'casamento'], ['Fecho', 'Click'], 'Argola média com fileira de zircônias na frente. Brilho para todas as horas.'],
  ['orv-brinco-perola-gota', 'Brinco Pérola Gota', 'brinco', 139, 'classico', D, ['mare'], ['mae', 'avo', 'par'], ['casamento', 'dia-das-maes', 'natal'], ['Fecho', 'Tarraxa'], 'Pérola em gota pendente de uma pequena base polida. Elegante e atemporal.'],
  ['orv-brinco-estrela', 'Brinco Estrelinha', 'brinco', 59, 'delicado', D, ['brisa'], ['filha', 'amiga', 'colega'], ['dia-a-dia', 'natal', 'aniversario'], ['Fecho', 'Tarraxa'], 'Estrela pequena e polida, leve como um ponto de luz no lóbulo.'],
  ['orv-brinco-franja', 'Brinco Franja de Correntes', 'brinco', 199, 'marcante', D, [], ['para-mim', 'amiga'], ['aniversario', 'formatura'], ['Comprimento', '7 cm'], 'Franja de correntes finas que balançam a cada movimento.'],
  ['orv-brinco-flor-zirconia', 'Brinco Flor de Zircônias', 'brinco', 129, 'delicado', P, ['jardim'], ['mae', 'avo', 'filha'], ['dia-das-maes', 'aniversario', 'natal'], ['Fecho', 'Tarraxa'], 'Pequena flor de cinco pétalas cravejadas. Um buquê de luz.'],
  ['orv-brinco-maxi-folha', 'Maxi Brinco Folha', 'brinco', 219, 'marcante', D, ['jardim'], ['para-mim', 'amiga'], ['casamento', 'aniversario'], ['Comprimento', '6 cm'], 'Folha grande e texturizada em ouro escovado. Peça de destaque para produções simples.'],
  ['orv-brinco-ear-cuff-liso', 'Ear Cuff Liso', 'brinco', 79, 'contemporaneo', P, ['essenciais'], ['filha', 'amiga', 'para-mim'], ['dia-a-dia', 'aniversario'], ['Uso', 'Sem furo, ajustável'], 'Aro liso que abraça a cartilagem sem precisar de furo.'],
  ['orv-brinco-trepador', 'Brinco Trepador Cravejado', 'brinco', 149, 'contemporaneo', D, [], ['filha', 'amiga', 'par'], ['formatura', 'aniversario'], ['Fecho', 'Tarraxa'], 'Linha cravejada que sobe pela orelha. Efeito de vários furos com um só.'],
  ['orv-brinco-coracao-rose', 'Brinco Coração Rosé', 'brinco', 89, 'delicado', R, ['brisa'], ['par', 'filha', 'amiga'], ['romantica', 'aniversario', 'natal'], ['Fecho', 'Tarraxa'], 'Coraçãozinho polido em ouro rosé. Doce sem exageros.'],
  ['orv-brinco-chandelier', 'Brinco Chandelier Gala', 'brinco', 349, 'marcante', P, ['gala'], ['par', 'para-mim'], ['casamento', 'formatura'], ['Comprimento', '6,5 cm'], 'Lustre de zircônias em camadas, feito para refletir a luz da festa.'],
  ['orv-brinco-argola-torcida', 'Argola Torcida', 'brinco', 119, 'classico', D, ['essenciais'], ['mae', 'amiga', 'colega'], ['dia-a-dia', 'aniversario', 'natal'], ['Fecho', 'Click'], 'Argola média com textura torcida que pega a luz de vários ângulos.'],
  ['orv-brinco-concha', 'Brinco Concha', 'brinco', 99, 'contemporaneo', D, ['mare'], ['filha', 'amiga'], ['dia-a-dia', 'aniversario'], ['Fecho', 'Tarraxa'], 'Concha em relevo pendente de uma argolinha. Verão o ano inteiro.'],
  ['orv-brinco-quadrado-verde', 'Brinco Quadrado Verde', 'brinco', 139, 'classico', D, ['jardim'], ['mae', 'amiga'], ['aniversario', 'natal'], ['Fecho', 'Tarraxa'], 'Cristal verde lapidado em quadrado com moldura fina.'],
  ['orv-brinco-gota-rose-gala', 'Brinco Gota Rosé', 'brinco', 179, 'classico', R, ['gala'], ['par', 'mae'], ['casamento', 'romantica'], ['Fecho', 'Tarraxa'], 'Gota de zircônia rosa pendente de um ponto de luz.'],

  // ── Anéis (12) ──
  ['orv-anel-meia-alianca', 'Anel Meia Aliança', 'anel', 149, 'classico', P, ['gala'], ['par', 'para-mim'], ['romantica', 'casamento'], ['Aro', '12 a 20'], 'Fileira de zircônias na metade frontal do aro. O brilho clássico das alianças.'],
  ['orv-anel-coracao', 'Anel Coração', 'anel', 99, 'delicado', R, ['brisa'], ['par', 'filha'], ['romantica', 'aniversario'], ['Aro', 'Ajustável'], 'Pequeno coração polido em aro fino ajustável.'],
  ['orv-anel-chevron', 'Anel Chevron', 'anel', 79, 'contemporaneo', D, ['essenciais'], ['amiga', 'para-mim', 'colega'], ['dia-a-dia', 'natal'], ['Aro', '14 a 18'], 'Aro fino em V para combinar com outros anéis.'],
  ['orv-anel-cocktail-verde', 'Anel Coquetel Verde', 'anel', 279, 'marcante', D, ['jardim', 'gala'], ['para-mim', 'mae'], ['casamento', 'aniversario'], ['Aro', '14 a 20'], 'Pedra verde retangular grande com moldura de zircônias. Um anel para ser notado.'],
  ['orv-anel-perola', 'Anel Pérola', 'anel', 119, 'classico', D, ['mare'], ['mae', 'avo'], ['dia-das-maes', 'natal'], ['Aro', 'Ajustável'], 'Pérola sintética sobre aro delicado aberto.'],
  ['orv-anel-signet', 'Anel Chevalier Liso', 'anel', 169, 'marcante', D, [], ['para-mim', 'par'], ['aniversario', 'formatura'], ['Aro', '12 a 22'], 'Chevalier oval polido, pronto para gravação. Peso e personalidade.'],
  ['orv-anel-falange', 'Anel de Falange', 'anel', 49, 'delicado', D, ['brisa'], ['filha', 'amiga', 'colega'], ['dia-a-dia', 'aniversario'], ['Aro', 'Ajustável'], 'Aro finíssimo para usar acima do dedo. Detalhe leve.'],
  ['orv-anel-gota-rose', 'Anel Gota Rosé', 'anel', 159, 'classico', R, ['gala'], ['par', 'mae'], ['romantica', 'dia-das-maes'], ['Aro', '14 a 18'], 'Zircônia rosa em gota cercada por pontos de luz.'],
  ['orv-anel-texturizado', 'Anel Martelado', 'anel', 109, 'contemporaneo', P, ['essenciais'], ['para-mim', 'amiga'], ['dia-a-dia', 'aniversario'], ['Aro', '14 a 20'], 'Aro largo com textura martelada artesanal.'],
  ['orv-anel-estrela-mar', 'Anel Estrela do Mar', 'anel', 89, 'delicado', D, ['mare'], ['filha', 'amiga'], ['dia-a-dia', 'aniversario'], ['Aro', 'Ajustável'], 'Pequena estrela-do-mar texturizada em aro ajustável.'],
  ['orv-anel-duplo', 'Anel Duplo Cravejado', 'anel', 189, 'contemporaneo', D, [], ['para-mim', 'par'], ['aniversario', 'formatura'], ['Aro', '14 a 18'], 'Dois aros unidos, um liso e outro cravejado. Efeito de dois anéis em um.'],
  ['orv-anel-flor', 'Anel Flor Delicada', 'anel', 129, 'delicado', P, ['jardim'], ['mae', 'avo', 'filha'], ['dia-das-maes', 'aniversario'], ['Aro', 'Ajustável'], 'Flor de pétalas cravejadas em aro fino.'],

  // ── Pulseiras (11) ──
  ['orv-pulseira-riviera-rose', 'Pulseira Riviera Rosé', 'pulseira', 259, 'classico', R, ['gala'], ['par', 'mae'], ['casamento', 'romantica'], ['Comprimento', '17 cm com extensor'], 'Fileira contínua de zircônias em ouro rosé. Brilho que não sai de moda.'],
  ['orv-pulseira-bolinhas', 'Pulseira Bolinhas', 'pulseira', 99, 'delicado', D, ['brisa'], ['filha', 'amiga', 'colega'], ['dia-a-dia', 'aniversario', 'natal'], ['Comprimento', '18 cm com extensor'], 'Corrente fina pontuada por bolinhas polidas.'],
  ['orv-pulseira-bracelete-liso', 'Bracelete Liso', 'pulseira', 179, 'contemporaneo', D, ['essenciais'], ['para-mim', 'amiga'], ['dia-a-dia', 'aniversario'], ['Diâmetro', '6 cm, aberto'], 'Bracelete rígido, liso e aberto. Combina com tudo.'],
  ['orv-pulseira-perolas', 'Pulseira de Pérolas', 'pulseira', 149, 'classico', D, ['mare'], ['mae', 'avo', 'par'], ['dia-das-maes', 'casamento', 'natal'], ['Comprimento', '17 cm'], 'Pérolas sintéticas em fio com fecho dourado.'],
  ['orv-pulseira-olho-grego', 'Pulseira Olho Grego', 'pulseira', 89, 'delicado', P, [], ['amiga', 'filha', 'colega'], ['aniversario', 'natal', 'dia-a-dia'], ['Comprimento', '18 cm com extensor'], 'Corrente fina com pequeno olho grego em esmalte azul.'],
  ['orv-pulseira-elos-alongados', 'Pulseira Elos Alongados', 'pulseira', 209, 'marcante', D, ['essenciais'], ['para-mim', 'par'], ['aniversario', 'dia-a-dia'], ['Comprimento', '19 cm'], 'Elos retangulares alongados com brilho espelhado.'],
  ['orv-pulseira-tennis', 'Pulseira Tennis Prata', 'pulseira', 299, 'classico', P, ['gala'], ['par', 'mae'], ['formatura', 'casamento', 'aniversario'], ['Comprimento', '17,5 cm'], 'A clássica tennis, com zircônias redondas em toda a volta.'],
  ['orv-pulseira-berloques', 'Pulseira Berloques', 'pulseira', 239, 'contemporaneo', D, [], ['filha', 'mae', 'amiga'], ['aniversario', 'dia-das-maes', 'natal'], ['Comprimento', '18 cm'], 'Corrente com coração, estrela, cadeado e trevo. Pequenas histórias no pulso.'],
  ['orv-pulseira-escrava-trio', 'Trio de Escravas', 'pulseira', 159, 'contemporaneo', R, ['brisa'], ['amiga', 'filha', 'para-mim'], ['aniversario', 'dia-a-dia'], ['Diâmetro', '6,5 cm'], 'Três braceletes finos em ouro rosé para usar juntos ou separados.'],
  ['orv-pulseira-folhas', 'Pulseira Ramo de Folhas', 'pulseira', 189, 'delicado', D, ['jardim'], ['mae', 'avo', 'amiga'], ['dia-das-maes', 'aniversario'], ['Comprimento', '18 cm com extensor'], 'Pequenas folhas encadeadas como um ramo ao redor do pulso.'],
  ['orv-pulseira-mini-coracao', 'Pulseira Coração Mini', 'pulseira', 59, 'delicado', R, ['brisa'], ['filha', 'amiga', 'colega'], ['aniversario', 'natal', 'dia-a-dia'], ['Comprimento', '17 cm com extensor'], 'Corrente fina com um coraçãozinho central.'],

  // ── Tornozeleiras (8) ──
  ['orv-tornozeleira-conchas', 'Tornozeleira Conchas', 'tornozeleira', 89, 'delicado', D, ['mare'], ['amiga', 'filha', 'para-mim'], ['dia-a-dia', 'aniversario'], ['Comprimento', '23 cm com extensor'], 'Corrente fina com pequenas conchas pendentes. Cara de férias.'],
  ['orv-tornozeleira-bolinhas', 'Tornozeleira Bolinhas', 'tornozeleira', 69, 'delicado', D, ['essenciais'], ['filha', 'amiga', 'colega'], ['dia-a-dia', 'natal'], ['Comprimento', '23 cm com extensor'], 'Corrente com bolinhas polidas espaçadas.'],
  ['orv-tornozeleira-zirconias', 'Tornozeleira Riviera', 'tornozeleira', 149, 'marcante', P, ['gala'], ['para-mim', 'amiga'], ['casamento', 'aniversario'], ['Comprimento', '24 cm com extensor'], 'Fio de zircônias para brilhar até no tornozelo.'],
  ['orv-tornozeleira-estrelas', 'Tornozeleira Estrelas', 'tornozeleira', 79, 'delicado', P, ['mare'], ['filha', 'amiga'], ['dia-a-dia', 'aniversario'], ['Comprimento', '23 cm com extensor'], 'Estrelinhas pendentes em corrente fina prateada.'],
  ['orv-tornozeleira-dupla', 'Tornozeleira Dupla', 'tornozeleira', 99, 'contemporaneo', D, [], ['amiga', 'para-mim'], ['dia-a-dia', 'aniversario'], ['Comprimento', '22 e 24 cm'], 'Duas correntes finas em camadas presas ao mesmo fecho.'],
  ['orv-tornozeleira-perolas', 'Tornozeleira Pérolas', 'tornozeleira', 89, 'classico', D, ['mare'], ['par', 'amiga'], ['casamento', 'romantica'], ['Comprimento', '23 cm com extensor'], 'Pérolas pequenas espaçadas em corrente dourada. Ideal para noivas na praia.'],
  ['orv-tornozeleira-coracao', 'Tornozeleira Coração', 'tornozeleira', 59, 'delicado', R, ['brisa'], ['par', 'filha'], ['romantica', 'aniversario'], ['Comprimento', '23 cm com extensor'], 'Corrente rosé com pingente de coração.'],
  ['orv-tornozeleira-olho-grego', 'Tornozeleira Olho Grego', 'tornozeleira', 69, 'contemporaneo', D, [], ['amiga', 'filha'], ['dia-a-dia', 'aniversario'], ['Comprimento', '23 cm com extensor'], 'Olhinhos gregos em esmalte azul ao longo da corrente.'],

  // ── Piercings (8) ──
  ['orv-piercing-fake-argola', 'Piercing Fake Argola', 'piercing', 39, 'contemporaneo', D, ['essenciais'], ['filha', 'amiga', 'para-mim'], ['dia-a-dia', 'aniversario'], ['Uso', 'Sem furo, de pressão'], 'Argolinha de pressão para cartilagem, sem precisar furar.'],
  ['orv-piercing-helix-estrela', 'Piercing Helix Estrela', 'piercing', 49, 'delicado', D, [], ['filha', 'amiga'], ['dia-a-dia', 'aniversario'], ['Haste', '6 mm, rosca interna'], 'Estrela cravejada para hélix ou tragus.'],
  ['orv-piercing-conch-cravejado', 'Piercing Conch Cravejado', 'piercing', 69, 'marcante', P, ['gala'], ['para-mim', 'amiga'], ['aniversario', 'formatura'], ['Uso', 'Sem furo, ajustável'], 'Aro largo cravejado que abraça a concha da orelha.'],
  ['orv-piercing-tragus-flor', 'Piercing Tragus Flor', 'piercing', 45, 'delicado', D, ['jardim'], ['filha', 'amiga'], ['dia-a-dia', 'aniversario'], ['Haste', '6 mm, rosca interna'], 'Florzinha de zircônias para tragus.'],
  ['orv-piercing-nariz-ponto', 'Piercing Nariz Ponto de Luz', 'piercing', 39, 'delicado', P, ['essenciais'], ['filha', 'para-mim'], ['dia-a-dia'], ['Haste', 'Nostril curvo'], 'Ponto de luz minúsculo para o nariz.'],
  ['orv-piercing-fake-duplo', 'Piercing Fake Duplo', 'piercing', 55, 'contemporaneo', D, [], ['amiga', 'para-mim'], ['dia-a-dia', 'aniversario'], ['Uso', 'Sem furo, de pressão'], 'Duas argolinhas unidas que simulam dois furos.'],
  ['orv-piercing-labret-lua', 'Piercing Lua', 'piercing', 49, 'contemporaneo', R, ['brisa'], ['filha', 'amiga'], ['dia-a-dia', 'aniversario'], ['Haste', '8 mm, rosca interna'], 'Meia-lua delicada em ouro rosé para cartilagem.'],
  ['orv-piercing-helix-cascata', 'Piercing Helix Cascata', 'piercing', 65, 'marcante', D, [], ['para-mim', 'amiga'], ['aniversario', 'formatura'], ['Haste', '6 mm'], 'Pequena cascata de correntinhas pendentes para hélix.'],

  // ── Pingentes (8) ──
  ['orv-pingente-coracao-cadeado', 'Pingente Cadeado Coração', 'pingente', 89, 'contemporaneo', D, [], ['par', 'amiga', 'filha'], ['romantica', 'aniversario'], ['Tamanho', '1,5 cm'], 'Cadeado em forma de coração para colocar na sua corrente favorita.'],
  ['orv-pingente-medalha-oval', 'Pingente Medalha Oval', 'pingente', 99, 'classico', D, ['essenciais'], ['mae', 'avo', 'filha'], ['natal', 'dia-das-maes'], ['Tamanho', '2 cm'], 'Medalha oval com moldura trabalhada e relevo suave.'],
  ['orv-pingente-trevo', 'Pingente Trevo', 'pingente', 79, 'delicado', P, [], ['amiga', 'colega', 'filha'], ['aniversario', 'formatura', 'natal'], ['Tamanho', '1,2 cm'], 'Trevo de quatro folhas para dar sorte em qualquer corrente.'],
  ['orv-pingente-perola-barroca', 'Pingente Pérola Barroca', 'pingente', 119, 'contemporaneo', D, ['mare'], ['mae', 'para-mim'], ['aniversario', 'dia-das-maes'], ['Tamanho', '2 cm'], 'Pérola de formato irregular em capa dourada. Cada uma é única.'],
  ['orv-pingente-estrela-guia', 'Pingente Estrela Guia', 'pingente', 109, 'delicado', D, ['brisa'], ['filha', 'amiga'], ['formatura', 'aniversario'], ['Tamanho', '1,5 cm'], 'Estrela de oito pontas com zircônia central. Para quem está começando algo novo.'],
  ['orv-pingente-mae-filha', 'Pingente Mãe e Filha', 'pingente', 129, 'delicado', R, [], ['mae', 'filha'], ['dia-das-maes', 'aniversario'], ['Tamanho', '1,8 cm'], 'Dois corações entrelaçados em ouro rosé.'],
  ['orv-pingente-gota-azul', 'Pingente Gota Azul', 'pingente', 139, 'classico', P, ['gala'], ['par', 'mae'], ['romantica', 'aniversario'], ['Tamanho', '1,6 cm'], 'Cristal azul em gota com moldura de pontos de luz.'],
  ['orv-pingente-concha', 'Pingente Concha', 'pingente', 69, 'delicado', D, ['mare'], ['filha', 'amiga'], ['dia-a-dia', 'aniversario'], ['Tamanho', '1,5 cm'], 'Concha texturizada para pendurar em corrente ou pulseira.'],
];

export const PECAS_AMPLIADAS = Object.freeze(
  LINHAS.map(([id, nome, categoria, reais, estilo, tonalidade, colecoes, destinatarios, ocasioes, extra, descricao]) => ({
    id,
    nome,
    descricao,
    precoCentavos: reais * 100,
    categoria,
    colecoes,
    atributos: { estilo, tonalidade },
    caracteristicas: extra ? [{ rotulo: extra[0], valor: extra[1], confirmado: true }] : [],
    presente: { destinatarios, ocasioes },
  })),
);
