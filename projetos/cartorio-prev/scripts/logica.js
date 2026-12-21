const temas = [
  {
    nome:'Aposentadoria', frase:'Quero me aposentar', icone:'calendar-check',
    pergunta:'Como foi sua trajetória de trabalho?',
    opcoes:['Carteira assinada','Trabalho por conta própria ou MEI','Trabalho rural','Mais de uma modalidade','Ainda não sei informar'],
    dica:'Confira se os empregos e as contribuições aparecem no extrato do INSS (CNIS). Anote os períodos que parecem faltar.',
    itens:['Carteiras de trabalho','Extrato de contribuições (CNIS)']
  },
  {
    nome:'Auxílio-doença', frase:'Preciso me afastar do trabalho', icone:'heart-pulse',
    pergunta:'Em que etapa está o pedido?',
    opcoes:['Ainda não fiz o pedido','Já fiz o pedido','Recebi uma resposta'],
    dica:'O nome atual é benefício por incapacidade temporária. Organize as datas de afastamento e guarde os documentos médicos para a análise individual.',
    itens:['Atestado ou relatório médico, se disponível','Registro das datas de afastamento']
  },
  {
    nome:'BPC/LOAS', frase:'Quero entender o BPC', icone:'hand-heart',
    pergunta:'Como está o Cadastro Único da família?',
    opcoes:['Está atualizado','Preciso atualizar','Ainda não tenho cadastro','Não sei dizer'],
    dica:'O BPC é um benefício assistencial para pessoas idosas ou com deficiência em situação de baixa renda. Confira o Cadastro Único da família no CRAS do município.',
    itens:['Dados do Cadastro Único, se houver','Relação das pessoas da família que moram juntas']
  },
  {
    nome:'Salário-maternidade', frase:'Vou ter ou tive um filho', icone:'baby',
    pergunta:'Qual situação quer entender?',
    opcoes:['Gestação','Nascimento','Adoção ou guarda','Outra situação'],
    dica:'O caminho para pedir o salário-maternidade pode variar conforme o vínculo de trabalho. Anote a situação profissional na época do evento.',
    itens:['Registro do vínculo de trabalho ou das contribuições']
  },
  {
    nome:'Aposentadoria rural', frase:'Trabalhei no campo', icone:'sprout',
    pergunta:'Como foi o trabalho no campo?',
    opcoes:['Em família','Como empregado rural','Também trabalhei na cidade','Outra situação'],
    dica:'Monte uma linha do tempo com os locais, as atividades e os períodos de trabalho rural e urbano. Separe os registros de cada época.',
    itens:['Relação dos períodos de atividade rural','Contratos, notas de produtor ou outros registros disponíveis']
  },
  {
    nome:'Pensão por morte', frase:'Perdi um familiar', icone:'ribbon',
    pergunta:'De que ajuda precisa agora?',
    opcoes:['Entender como começar','Organizar documentos','Conversar sobre um pedido já feito'],
    dica:'Neste momento de perda, você pode começar reunindo os registros que já tem. A equipe poderá orientar sobre como demonstrar o vínculo familiar ou a dependência.',
    itens:['Certidão de óbito, se disponível','Registros do vínculo com a pessoa falecida']
  },
  {
    nome:'Contribuições', frase:'Quero conferir meus pagamentos', icone:'clipboard-list',
    pergunta:'O que deseja conferir?',
    opcoes:['Tempo de contribuição','Um vínculo que não aparece','Pagamentos como MEI ou autônomo','Nunca consultei meu extrato'],
    dica:'No Meu INSS, procure o Extrato de Contribuição (CNIS). Compare os períodos registrados com seus comprovantes e anote as diferenças.',
    itens:['Extrato de contribuições (CNIS)','Carteiras de trabalho ou guias de pagamento']
  },
  {
    nome:'Orientação inicial', frase:'Não sei por onde começar', icone:'messages-square',
    pergunta:'Qual é a sua principal dúvida?',
    opcoes:['Conhecer os benefícios','Entender uma resposta do INSS','Saber quais documentos reunir','Prefiro conversar com a equipe'],
    dica:'Para a primeira conversa, basta explicar o assunto em poucas palavras. Se já recebeu uma resposta do INSS, anote a data e a dúvida que ficou.',
    itens:['Lista de dúvidas para a conversa','Comunicação do INSS, se houver']
  }
];

const orientacoes = [
  ['Compare as datas de entrada e saída de cada emprego com as da carteira.', 'Separe as guias pagas por conta própria.', 'Identifique os anos de atividade no campo.', 'Separe cada período pelo tipo de trabalho.', 'Comece pelo emprego mais antigo que conseguir lembrar.'],
  ['Pergunte como iniciar o pedido.', 'Tenha o protocolo em mãos para consultar o andamento.', 'Separe a resposta para entender o próximo passo.'],
  ['Tenha à mão a data da última atualização.', 'Anote o que mudou desde a última atualização.', 'Pergunte ao CRAS como fazer a inscrição.', 'Comece verificando se a família já tem cadastro.'],
  ['Anote a data prevista para o parto.', 'Separe a certidão de nascimento, se disponível.', 'Confira a data do termo de guarda ou adoção.', 'Pergunte quais registros se aplicam ao seu caso.'],
  ['Anote quem trabalhava com você.', 'Localize os registros dos empregadores rurais.', 'Diferencie os períodos no campo dos períodos na cidade.', 'Descreva como a atividade era exercida.'],
  ['Pergunte quais são as primeiras etapas do pedido.', 'Separe os documentos por pessoa.', 'Tenha o protocolo do pedido por perto.'],
  ['Anote os períodos que deseja conferir.', 'Identifique a empresa e as datas do vínculo ausente.', 'Localize as guias dos meses que quer conferir.', 'Peça ajuda para localizar o extrato sem compartilhar sua senha.'],
  ['Conte o que motivou sua busca.', 'Guarde a comunicação recebida.', 'Pergunte o que precisa ter em mãos antes da consulta.', 'Você pode ir direto à mensagem abaixo.']
];

function lista(id, opcao) {
  const itens = [...temas[id].itens];
  if (id !== 7) itens.unshift('Documento de identificação com foto');
  if (id === 0 && opcao === 1) itens.push('Guias de contribuição pagas');
  if (id === 0 && opcao === 2) itens.push('Registros de atividade rural');
  if (id === 1 && opcao > 0) itens.push('Protocolo ou resposta do INSS');
  if (id === 3) {
    const extra = ['Atestado, se houver','Certidão de nascimento','Termo de guarda ou adoção'];
    if (extra[opcao]) itens.push(extra[opcao]);
  }
  if (id === 5 && opcao === 2) itens.push('Protocolo do pedido');
  return itens;
}

function mensagem(id, familiar, opcao) {
  const tema = temas[id];
  const assunto = id === 7 ? ' inicial' : tema ? ' sobre ' + tema.nome.toLowerCase().replace('bpc/loas','BPC/LOAS') : ' previdenciária';
  const detalhe = tema && opcao != null && ![1,2,3,5].includes(id)
    ? ' Assunto da conversa: ' + tema.opcoes[opcao] + '.' : '';
  return 'Olá, Cartório Prev! ' + (familiar ? 'Estou ajudando um familiar e gostaria' : 'Gostaria') +
    ' de orientação' + assunto + '.' + detalhe + ' Como funciona o atendimento?';
}

function whatsapp(texto) {
  return 'https://wa.me/?text=' + encodeURIComponent(texto.trim());
}

// Estrada: a ordem em que os temas aparecem ao rolar, do primeiro trabalho ao presente.
const marcos = [
  {id:0, cena:'Carteira de trabalho antiga', rotulo:'Aposentadoria'},
  {id:6, cena:'Calendário e comprovantes', rotulo:'Contribuições'},
  {id:3, cena:'Bebê no colo', rotulo:'Salário-maternidade'},
  {id:2, cena:'Família reunida', rotulo:'BPC/LOAS'},
  {id:1, cena:'Pessoa em recuperação', rotulo:'Afastamento do trabalho'},
  {id:4, cena:'Plantação ao amanhecer', rotulo:'Trabalho rural'},
  {id:5, cena:'Álbum de família', rotulo:'Pensão por morte'},
  {id:7, cena:'Placa na bifurcação', rotulo:'Não sei por onde começar'}
];
// Medidas da ilustração, em unidades do desenho. O horizonte fica em y = 20.
const CENA = {largura:390, altura:1420, ceu:110, inicio:20, primeiro:150, passo:140, fim:1200};
const amplitude = y => Math.min(80, 14 + y * .1);
const centro = y => 195 + amplitude(y) * Math.cos(Math.PI * (y - CENA.primeiro) / CENA.passo);
const largura = y => 7 + 100 * Math.pow(Math.max(y, 0) / CENA.altura, 1.15);
function posicaoMarco(i) {
  const y = CENA.primeiro + CENA.passo * i;
  const lado = centro(y) > 195 ? -1 : 1;            // o marco fica do lado oposto à curva
  return {x: 195 + lado * 90, y, lado, escala: .82 + .22 * y / CENA.altura};
}
// Pasta: quantas folhas já entraram em cada tela do guia.
function pasta(view, estado = {}) {
  if (view === 'list') {
    const n = estado.marcados || 0, total = estado.total || 0;
    return {folhas: total && n === total ? 3 : Math.min(2, n), rotulo: n + '/' + total};
  }
  const etapas = {topics:0, who:1, question:2, result:3};
  if (view in etapas) return {folhas: etapas[view], rotulo: view === 'result' ? 'ok' : ''};
  if (view === 'contact') return {folhas: estado.opcao != null ? 3 : estado.id != null ? 1 : 0, rotulo:''};
  return {folhas:0, rotulo:''};
}

if (typeof module !== 'undefined') module.exports = { temas, orientacoes, lista, mensagem, whatsapp, marcos, CENA, centro, largura, posicaoMarco, pasta };
