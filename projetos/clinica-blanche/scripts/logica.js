/* Regras puras, sem DOM. Testadas em tests/logica.test.js */
(function (raiz, fabrica) {
  const l = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = l;
  else raiz.BlancheLogica = l;
})(typeof self !== 'undefined' ? self : this, function () {
  const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const DIAS_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  // Dados públicos consultados em 08/12/2026: Instagram @blancheclinica, linktr.ee/clinicablanche e perfil do Google.
  const CLINICA = {
    nome: 'Clínica Blanche',
    lema: 'saúde • bem-estar • beleza',
    endereco: 'Rua Eudoro Berlink, 646, sala 1001',
    enderecoSchema: 'Rua Eudoro Berlink, 646/1001',
    bairro: 'Auxiliadora',
    cidade: 'Porto Alegre',
    uf: 'RS',
    cep: '90450-030',
    // WhatsApp do botão "Contato Whatsapp" do Linktree. O Google mostra outro número (telefone).
    whatsapp: '5551993275560',
    telefone: '(51) 99539-4589',
    instagram: 'https://www.instagram.com/blancheclinica/',
    instagramCursos: 'https://www.instagram.com/cursosblanche/',
    mapa: 'https://maps.app.goo.gl/C8BUHmqSTRpNM8hn7',
    avaliacoes: 'https://www.google.com/maps/search/?api=1&query=Cl%C3%ADnica%20Blanche%20Rua%20Eudoro%20Berlink%20646%20Porto%20Alegre',
    nota: '5,0',
    totalAvaliacoes: 111,
    responsavel: 'Dra. Júlia Viero',
    cro: 'CRO/RS 21044',
    desde: 2023
  };

  // Perfil do Google: segunda a sábado, 9h às 20h. Domingo fechado.
  const HORARIO = [null, [540, 1200], [540, 1200], [540, 1200], [540, 1200], [540, 1200], [540, 1200]];

  const hora = (m) => Math.floor(m / 60) + 'h' + (m % 60 ? String(m % 60).padStart(2, '0') : '');

  // Sempre no fuso da clínica, não no do aparelho de quem visita.
  function agoraNaClinica(data) {
    const p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(data).forEach((x) => { p[x.type] = x.value; });
    return { dia: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), min: Number(p.hour) * 60 + Number(p.minute) };
  }

  function statusClinica(data) {
    const { dia, min } = agoraNaClinica(data);
    const hoje = HORARIO[dia];
    if (hoje && min >= hoje[0] && min < hoje[1]) return { aberto: true, texto: 'Aberto agora · até ' + hora(hoje[1]) };
    if (hoje && min < hoje[0]) return { aberto: false, texto: 'Fechado · abre hoje às ' + hora(hoje[0]) };
    for (let i = 1; i <= 7; i++) {
      const d = (dia + i) % 7;
      if (HORARIO[d]) return { aberto: false, texto: 'Fechado · abre ' + (i === 1 ? 'amanhã' : DIAS[d]) + ' às ' + hora(HORARIO[d][0]) };
    }
    return { aberto: false, texto: 'Fechado' };
  }

  // Semana começando na segunda, com o dia de hoje marcado.
  function semana(data) {
    const { dia } = agoraNaClinica(data);
    return [1, 2, 3, 4, 5, 6, 0].map((d) => ({
      dia: DIAS_CURTOS[d],
      horas: HORARIO[d] ? hora(HORARIO[d][0]) + ' às ' + hora(HORARIO[d][1]) : 'Fechado',
      hoje: d === dia
    }));
  }

  // Procedimentos que a própria clínica e a Dra. Júlia mostram nos posts (2026). Textos com as palavras delas.
  const PROCEDIMENTOS = [
    {
      id: 'labios', nome: 'Preenchimento labial', icone: 'labios',
      curto: 'Contorno e volume na medida do seu rosto.',
      texto: 'O lábio é pensado junto com o resto do rosto: proporção, contorno e volume na medida certa, sem perder a naturalidade.',
      pontos: ['Avaliação das proporções do rosto', 'Planejamento do contorno e do volume', 'Naturalidade em primeiro lugar']
    },
    {
      id: 'mento', nome: 'Mento e perfil', icone: 'perfil',
      curto: 'Equilíbrio entre lábios, queixo e perfil.',
      texto: 'Pequenos ajustes no queixo (mento) podem equilibrar o perfil e a harmonia do rosto como um todo.',
      pontos: ['Análise do perfil', 'Equilíbrio entre lábios e queixo', 'Ajustes pequenos, diferença grande']
    },
    {
      id: 'contorno', nome: 'Contorno facial e mandíbula', icone: 'contorno',
      curto: 'Linha da mandíbula mais definida e harmoniosa.',
      texto: 'Um contorno mais definido e uma linha da mandíbula harmoniosa valorizam os seus traços, sem mudar quem você é.',
      pontos: ['Diagnóstico do contorno', 'Planejamento individualizado', 'Valoriza o que já existe']
    },
    {
      id: 'fios', nome: 'Fios de sustentação', icone: 'fios',
      curto: 'Reposicionar, suavizando queda facial e flacidez.',
      texto: 'O objetivo não é transformar, é reposicionar: os fios de sustentação ajudam a suavizar os efeitos de queda facial e flacidez de forma natural.',
      pontos: ['Reposicionamento dos tecidos', 'Suaviza queda e flacidez', 'Resultado natural']
    },
    {
      id: 'full-face', nome: 'Full face', icone: 'rosto',
      curto: 'O rosto planejado como um todo.',
      texto: 'Um planejamento para o rosto inteiro: reposicionar e harmonizar as estruturas, suavizar sinais do envelhecimento e trazer um aspecto descansado. Rejuvenescer sem mudar a essência.',
      pontos: ['Planejamento do rosto inteiro', 'Aspecto mais descansado', 'Rejuvenescer sem mudar a essência']
    }
  ];

  // Assistente "O que você quer realçar?": região → expectativa → experiência.
  const REGIOES = [
    { id: 'labios', nome: 'Lábios', icone: 'labios', procedimento: 'labios', combina: ['mento'] },
    { id: 'contorno', nome: 'Contorno e mandíbula', icone: 'contorno', procedimento: 'contorno', combina: ['mento'] },
    { id: 'perfil', nome: 'Queixo e perfil', icone: 'perfil', procedimento: 'mento', combina: ['labios'] },
    { id: 'flacidez', nome: 'Flacidez e queda', icone: 'fios', procedimento: 'fios', combina: ['full-face'] },
    { id: 'rosto', nome: 'O rosto todo', icone: 'rosto', procedimento: 'full-face', combina: ['fios'] },
    { id: 'nao-sei', nome: 'Ainda não sei', icone: 'duvida', procedimento: null, combina: [] }
  ];

  const OBJETIVOS = [
    { id: 'natural', nome: 'Algo bem natural', frase: 'quero algo bem natural' },
    { id: 'definicao', nome: 'Mais definição', frase: 'quero mais definição' },
    { id: 'descansado', nome: 'Aparência mais descansada', frase: 'quero uma aparência mais descansada' },
    { id: 'opiniao', nome: 'Só quero uma opinião', frase: 'quero uma opinião profissional' }
  ];

  const EXPERIENCIAS = [
    { id: 'primeira', nome: 'É minha primeira vez', frase: 'é a minha primeira vez' },
    { id: 'ja-fiz', nome: 'Já fiz antes', frase: 'já fiz procedimento antes' }
  ];

  const porId = (lista, id) => lista.find((x) => x.id === id) || null;

  // Não é diagnóstico: só organiza o que costuma entrar na conversa da avaliação.
  function resultadoAvaliacao(regiaoId, objetivoId, experienciaId) {
    const regiao = porId(REGIOES, regiaoId);
    const objetivo = porId(OBJETIVOS, objetivoId);
    const experiencia = porId(EXPERIENCIAS, experienciaId);
    if (!regiao || !objetivo || !experiencia) return null;
    const principal = regiao.procedimento ? porId(PROCEDIMENTOS, regiao.procedimento) : null;
    const combina = regiao.combina.map((id) => porId(PROCEDIMENTOS, id)).filter(Boolean);
    let titulo;
    if (!principal) titulo = 'Uma avaliação completa do rosto';
    else titulo = principal.nome;
    const dicas = [];
    if (experiencia.id === 'primeira') dicas.push('Na primeira vez, a avaliação serve para tirar dúvidas e entender o que faz sentido para você, sem compromisso de fazer algo no mesmo dia.');
    else dicas.push('Conte o que já fez e quando: isso ajuda a planejar o próximo passo com segurança.');
    if (objetivo.id === 'opiniao' || !principal) dicas.push('Você não precisa chegar sabendo o procedimento. O planejamento é individualizado e começa por um bom diagnóstico.');
    else dicas.push('A indicação final é sempre da avaliação: cada rosto pede um planejamento próprio.');
    return { regiao, objetivo, experiencia, titulo, principal, combina, dicas, mensagem: mensagemAvaliacao(regiao, objetivo, experiencia) };
  }

  function mensagemAvaliacao(regiao, objetivo, experiencia) {
    const sobre = regiao.id === 'nao-sei' ? 'ainda não sei qual procedimento' : (regiao.id === 'rosto' ? 'o rosto como um todo' : regiao.nome.toLowerCase());
    return 'Olá, Clínica Blanche! Vim pelo site e gostaria de agendar uma avaliação.\n' +
      '• Sobre: ' + sobre + '\n' +
      '• O que espero: ' + objetivo.frase + '\n' +
      '• ' + experiencia.frase.charAt(0).toUpperCase() + experiencia.frase.slice(1) + '\n' +
      'Quais horários vocês têm?';
  }

  function mensagemProcedimento(id) {
    const p = porId(PROCEDIMENTOS, id);
    if (!p) return mensagemGeral();
    return 'Olá, Clínica Blanche! Vim pelo site e queria saber mais sobre ' + p.nome.toLowerCase() + '. Como funciona a avaliação?';
  }

  // Cursos da @cursosblanche (agenda de out–nov/2026). Datas futuras não são conhecidas: a pessoa pergunta.
  const CURSOS = [
    { id: 'introducao-hof', nome: 'Introdução à Harmonização Orofacial', texto: 'Formação introdutória em HOF para profissionais que querem dar os primeiros passos na área.' },
    { id: 'only-lips', nome: 'Only Lips', texto: 'Curso focado em lábios.' }
  ];

  function mensagemCurso(id) {
    const c = porId(CURSOS, id);
    const nome = c ? c.nome : 'os cursos da Blanche';
    return 'Olá! Vim pelo site da Clínica Blanche e tenho interesse no curso ' + nome + '. Quando é a próxima turma?';
  }

  function mensagemGeral() {
    return 'Olá, Clínica Blanche! Vim pelo site e gostaria de agendar uma avaliação.';
  }

  function linkWhatsApp(texto) {
    return 'https://wa.me/' + CLINICA.whatsapp + '?text=' + encodeURIComponent(texto || mensagemGeral());
  }

  return {
    CLINICA, HORARIO, PROCEDIMENTOS, REGIOES, OBJETIVOS, EXPERIENCIAS, CURSOS,
    agoraNaClinica, statusClinica, semana, resultadoAvaliacao, mensagemAvaliacao,
    mensagemProcedimento, mensagemCurso, mensagemGeral, linkWhatsApp, hora
  };
});
