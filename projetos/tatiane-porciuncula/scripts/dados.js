// Textos, preços e contatos. Para mudar o site, mexer só aqui.
// Preços: catálogo do WhatsApp (print de 16/12/2026) e post do Instagram de 09/01/2026. Confirmar com ela.
const CLINICA = {
  nome: 'Dra. Tatiane Porciuncula', profissao: 'Enfermeira esteta', coren: null, // pedir a ela: obrigatório (Cofen 554/2017)
  whatsapp: '5551996451788', instagram: 'https://www.instagram.com/dratatianeporciuncula/',
  endereco: 'Av. Dr. Nilo Peçanha, 3245, sala 1007', bairro: 'Chácara das Pedras, Porto Alegre', local: 'Clínica La.Mon',
  mapa: 'https://www.google.com/maps/search/?api=1&query=Cl%C3%ADnica+La.Mon+Av.+Dr.+Nilo+Pe%C3%A7anha+3245+Porto+Alegre',
};

// lente: centro e aproximação do espelhinho da lista. ponto: lugar no desenho do rosto, de 0 a 1. foco: quanto o espelho aproxima.
const CUIDADOS = [
  { id: 'orelha', parte: 'Orelhas', nome: 'Otomodelação', ponto: [0.335, 0.42], lente: [0.368, 0.458, 4.6], foco: 2.1, preco: 1500, parcelas: 10,
    texto: 'Para quem se incomoda com a orelha mais aberta. Fios absorvíveis ajudam a aproximar a orelha da cabeça, sem cirurgia.',
    saber: ['Começa com avaliação do formato da orelha', 'Pode usar anestesia local', 'Tem cuidados em casa nos primeiros dias'] },
  { id: 'testa', parte: 'Testa', nome: 'Botox', ponto: [0.6, 0.205], lente: [0.57, 0.27, 3.4], foco: 1.8, preco: 599,
    texto: 'A toxina botulínica relaxa os músculos que marcam a pele quando a gente franze a testa ou levanta a sobrancelha.',
    saber: ['O efeito aparece aos poucos, em alguns dias', 'É temporário: a pele volta ao que era com o tempo', 'A dose é definida para cada rosto'] },
  { id: 'olheiras', parte: 'Olheiras', nome: 'Preenchimento de olheiras', ponto: [0.565, 0.375], lente: [0.585, 0.325, 4.6], foco: 2, preco: null,
    texto: 'Suaviza a sombra funda abaixo dos olhos, respeitando o desenho do rosto.',
    saber: ['Nem toda olheira é indicada para preencher', 'A avaliação mostra a causa da sombra', 'Pode haver inchaço nos primeiros dias'] },
  { id: 'bochecha', parte: 'Firmeza da pele', nome: 'Bioestimulador de colágeno', ponto: [0.49, 0.49], lente: [0.56, 0.42, 1.9], foco: 1.6, preco: null,
    texto: 'Estimula a pele a produzir o próprio colágeno, para ganhar firmeza e textura com o passar das semanas.',
    saber: ['O resultado é gradual, não é na hora', 'Pode precisar de mais de uma sessão', 'O plano depende da sua pele'] },
  { id: 'sulco', parte: 'Bigode chinês', nome: 'Preenchimento do sulco', ponto: [0.65, 0.452], lente: [0.71, 0.45, 4], foco: 1.9, preco: null,
    texto: 'Ameniza a linha que desce do nariz até o canto da boca.',
    saber: ['Às vezes o melhor ponto para tratar é outro', 'A avaliação olha o rosto inteiro', 'Pode haver inchaço nos primeiros dias'] },
  { id: 'labios', parte: 'Lábios', nome: 'Preenchimento labial', ponto: [0.745, 0.508], lente: [0.722, 0.483, 5], foco: 2, preco: 599,
    texto: 'Define o contorno, hidrata ou dá volume, na medida que combina com você.',
    saber: ['Você decide junto o quanto quer mudar', 'Inchaço nos primeiros dias é comum', 'É temporário e pode ser refeito'] },
];

// Orientações gerais, escritas por nós a partir das fontes do README. A Tatiane precisa revisar tudo antes de publicar.
const ZELOS = [
  { id: 'botox', nome: 'Botox', cuidados: ['testa'],
    antes: ['Conte se tem doença dos músculos ou dos nervos, ou dificuldade para engolir', 'Avise se está grávida ou amamentando', 'Leve a lista dos remédios que toma. Não pare nenhum por conta própria'],
    depois: ['Fique sem deitar por 4 horas', 'Não esfregue nem massageie o local por 24 horas', 'Deixe o treino pesado para o dia seguinte'],
    alerta: 'Dificuldade para engolir, falar ou respirar, visão dupla ou fraqueza, mesmo dias ou semanas depois.' },
  { id: 'preenchimento', nome: 'Preenchimento', cuidados: ['olheiras', 'sulco', 'labios'],
    antes: ['Conte se tem alergia, inclusive a anestésico, ou problema de coagulação', 'Com espinha, ferida ou infecção no local, remarque', 'Avise se está grávida ou amamentando, ou se já teve queloide'],
    depois: ['Inchaço e roxo são comuns e costumam passar em dias ou poucas semanas', 'Não aperte nem massageie sem orientação', 'Siga os prazos que a Tatiane passar para treino, calor e maquiagem'],
    alerta: 'Dor fora do comum, pele branca, cinza ou azulada, ou qualquer mudança na visão. É urgente, não espere passar.' },
  { id: 'bioestimulador', nome: 'Bioestimulador', cuidados: ['bochecha'],
    antes: ['Conte as alergias e as doenças que trata', 'Avise se está grávida ou amamentando, ou se já teve queloide', 'Diga quais produtos já aplicou no rosto'],
    depois: ['Pergunte se o seu produto pede massagem em casa. Isso muda de um para outro', 'Evite sol enquanto estiver vermelho ou inchado', 'Tenha calma: o resultado aparece ao longo das semanas'],
    alerta: 'Caroço que aparece ou cresce, dor forte, ou pele branca, cinza ou azulada perto da aplicação.' },
  { id: 'otomodelacao', nome: 'Otomodelação', cuidados: ['orelha'],
    antes: ['Conte se já teve queloide, alergia a anestésico ou cirurgia na orelha', 'Com ferida ou infecção na orelha, remarque', 'Pergunte como vão ser os primeiros dias antes de marcar compromisso'],
    depois: ['Não puxe nem dobre a orelha', 'A Tatiane define o tempo de faixa, de dormir de lado e de voltar ao esporte', 'Vá ao retorno, mesmo se estiver tudo bem'],
    alerta: 'Dor que aumenta, calor, pus, febre, ou fio aparecendo na pele.' },
];

const DUVIDAS = [
  ['Preciso fazer avaliação antes?', 'Sim. É na avaliação que a Tatiane olha o seu rosto, ouve o que incomoda você e diz o que faz sentido, inclusive quando não vale a pena fazer.'],
  ['O que eu devo contar na avaliação?', 'Conte se está grávida ou amamentando, se tem alergia ou alguma doença, que remédios toma e quais procedimentos já fez. Isso pode mudar ou adiar o cuidado.'],
  ['Quanto tempo dura o resultado?', 'Depende do procedimento, do produto e do corpo de cada pessoa. Botox e preenchimento são temporários. Na avaliação você recebe a previsão para o seu caso.'],
  ['Por que não tem foto de antes e depois?', 'Porque cada rosto responde de um jeito, e a imagem de quem confia no cuidado merece respeito. Aqui, o espelho é seu.'],
];
if (typeof module !== 'undefined') module.exports = { CLINICA, CUIDADOS, ZELOS, DUVIDAS };
