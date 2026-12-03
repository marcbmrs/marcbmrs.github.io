/* Dados públicos do Instagram @lidafarroupilha, consultados em 02/12/2026.
   Preços são os publicados nas artes dos posts (jul. a nov./2026): servem de referência,
   o valor final é combinado no WhatsApp. */
(function (raiz, fabrica) {
  const d = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = d;
  else raiz.LidaDados = d;
})(typeof self !== 'undefined' ? self : this, function () {
  const contato = {
    // PENDENTE: número do WhatsApp em E.164, só dígitos (ex.: 55519XXXXXXXX).
    // Enquanto vazio, os botões abrem o link de QR da bio e a mensagem é copiada.
    whatsappNumero: '',
    whatsappPerfil: 'https://wa.me/qr/ZHWVPLAIYWWRI1',
    instagram: 'https://www.instagram.com/lidafarroupilha/',
    tiktok: 'https://www.tiktok.com/@lidafarroupilha',
    cidade: 'Porto Alegre, RS'
  };

  const ig = (c) => 'https://www.instagram.com/lidafarroupilha/p/' + c + '/';

  // categoria: campo (churrasco e lida), grosa (aço reaproveitado), adaga, pequena
  // aco/cabo apontam para "materiais" abaixo, de onde saem os benefícios de cada peça.
  // descricao: o que se vê na foto e o que a legenda do post diz. Sem promessas além disso.
  const facas = [
    { id: 'faca-gaucha-grosa', nome: 'Faca gaúcha de lâmina de grosa', img: 'faca-gaucha-grosa', categoria: 'grosa', aco: 'grosa', cabo: 'zamak', polegadas: 8, extras: ['Bainha de couro'], preco: 280, vendida: false, post: ig('DdXJxy9PE64'),
      descricao: 'A grosa vira lâmina e mantém os dentes marcados no aço. Cabo escuro com ponteira e guarnição de metal trabalhado.' },
    { id: 'faca-grosa-7-polegadas', nome: 'Faca em lâmina de grosa', img: 'faca-grosa-7-polegadas', categoria: 'grosa', aco: 'grosa', cabo: 'madeira', polegadas: 7.8, extras: ['Bainha de couro'], preco: 250, vendida: false, post: ig('DbljlsJOPiG'),
      descricao: 'Trabalho diferenciado: lâmina de 7,8" tirada de uma grosa, com a textura da lima à mostra, e cabo de madeira.' },
    { id: 'faca-osso-zamak', nome: 'Faca cabo de osso e zamak', img: 'faca-osso-zamak', categoria: 'campo', aco: 'carbono', cabo: 'osso', polegadas: 9, extras: ['Detalhes em zamak', 'Bainha de couro'], preco: 220, vendida: false, post: ig('DdXKYdtPOTl'),
      descricao: 'Lâmina longa de aço carbono com cabo claro de osso entre peças de zamak. Uma faca de churrasco com cara de tradição.' },
    { id: 'faca-madeira-torcida', nome: 'Faca cabo de madeira torcida', img: 'faca-madeira-torcida', categoria: 'campo', aco: 'carbono', cabo: 'madeira-torcida', polegadas: 9, extras: ['Bainha de couro'], preco: 220, vendida: false, post: ig('DdUuYo0vwN3'),
      descricao: 'Lâmina de 9" com acabamento forjado e cabo de madeira torcida, que enche a mão.' },
    { id: 'faca-osso-torcido-abridor', nome: 'Faca cabo de osso torcido', img: 'faca-osso-torcido-abridor', categoria: 'campo', aco: 'carbono', cabo: 'osso-torcido', polegadas: 8, extras: ['Abridor de garrafas', 'Bainha de couro'], preco: 220, vendida: false, post: ig('DdUuCSVP4EB'),
      descricao: 'Faca de 8" com cabo de osso torcido e abridor de garrafas na lâmina: serve a carne e abre a cerveja.' },
    { id: 'faca-cabo-perolado', nome: 'Faca cabo perolado', img: 'faca-cabo-perolado', categoria: 'campo', aco: 'inox', cabo: 'perolado', polegadas: 9, extras: ['Bainha de couro'], preco: 220, vendida: false, post: ig('DcykSkiuOy8'),
      descricao: 'Lâmina de inox de 9", fina e brilhante, com cabo perolado. Boa escolha para presente.' },
    { id: 'faca-madeira-de-lei', nome: 'Faca em madeira de lei', img: 'faca-madeira-de-lei', categoria: 'campo', aco: 'carbono', cabo: 'madeira', polegadas: 9, extras: ['Bainha de couro'], preco: 170, vendida: false, post: ig('Dbbx5ZfOEgP'),
      descricao: 'A faca de lida no jeito mais direto: aço carbono de 9", cabo de madeira de lei e bainha de couro trabalhada.' },
    { id: 'adaga-cabo-osso', nome: 'Adaga com cabo de osso', img: 'adaga-cabo-osso', categoria: 'adaga', aco: 'carbono', cabo: 'osso', polegadas: 10, extras: ['Dois fios'], preco: 180, vendida: false, post: ig('Db9RZ82uyN4'),
      descricao: 'Adaga de 10" e dois fios, com cabo de osso e pomo em argola. Peça de tradição e de coleção.' },
    { id: 'faca-skinner', nome: 'Faca Skinner', img: 'faca-skinner', categoria: 'pequena', aco: 'carbono', cabo: 'madeira', polegadas: 4, extras: ['Gancho na ponta', 'Bainha'], preco: 130, vendida: false, post: ig('DccMdjHuJRL'),
      descricao: 'Curta, de barriga larga e com gancho na ponta. Feita para carnear e esfolar com controle.' },
    { id: 'faca-lacador', nome: 'Faca Laçador', img: 'faca-lacador', categoria: 'campo', aco: 'carbono', cabo: 'zamak', polegadas: 8, extras: ['Bainha de couro'], preco: 220, vendida: true, post: ig('DdsMeOnu0WA'),
      descricao: 'Lâmina larga de 8" e cabo de metal trabalhado. Uma homenagem ao laçador na cintura.' },
    { id: 'faca-cruz-missioneira-verde', nome: 'Faca Cruz Missioneira verde', img: 'faca-cruz-missioneira-verde', categoria: 'campo', aco: 'carbono', cabo: 'missioneira', polegadas: 9, extras: ['Bainha de couro'], preco: 220, vendida: true, post: ig('DbbwJejOGKo'),
      descricao: 'Cabo verde com a Cruz Missioneira e lâmina de 9" com a marca LF. Uma faca com o Rio Grande no cabo.' },
    { id: 'faca-flor-de-liz-roxa', nome: 'Faca Flor de Liz roxa', img: 'faca-flor-de-liz-roxa', categoria: 'campo', aco: 'carbono', cabo: null, polegadas: 8, extras: ['Ponteira trabalhada', 'Bainha de couro'], preco: 220, vendida: true, post: ig('Dbbxu60OgyA'),
      descricao: 'Cabo colorido com ponteira trabalhada em flor de lis e lâmina forjada de 8" com a marca LF.' },
    { id: 'faca-madeira-torcida-8-fios', nome: 'Faca madeira torcida e 8 fios', img: 'faca-madeira-torcida-8-fios', categoria: 'campo', aco: 'carbono', cabo: 'madeira-torcida', polegadas: 8, extras: ['Bainha de couro'], preco: 220, vendida: true, post: ig('DbbxgOvuooZ'),
      descricao: 'Cabo de madeira torcida e lâmina de 8" de aço carbono com marcas da forja.' },
    { id: 'faca-cabo-osso-torcido', nome: 'Faca cabo de osso torcido', img: 'faca-cabo-osso-torcido', categoria: 'campo', aco: 'carbono', cabo: 'osso-torcido', polegadas: 8, extras: ['Bainha de couro'], preco: 220, vendida: true, post: ig('DbbxPsIuVQH'),
      descricao: 'Lâmina larga de 8" e cabo de osso torcido. Clássica para o churrasco.' },
    { id: 'faca-javalizeira', nome: 'Faca Javalizeira', img: 'faca-javalizeira', categoria: 'campo', aco: 'carbono', cabo: 'zamak', polegadas: 10, extras: ['Bainha de couro cru'], preco: 220, vendida: true, post: ig('DbyxQiqvgZk'),
      descricao: 'Comprida e pontuda, com 10" de aço carbono e cabo de zamak com cavalo em relevo. Feita no capricho para a caça.' },
    { id: 'faca-madeira-roxinho', nome: 'Faca em madeira roxinho', img: 'faca-madeira-roxinho', categoria: 'campo', aco: 'carbono', cabo: 'roxinho', polegadas: 9, extras: ['Bainha de couro'], preco: 170, vendida: true, post: ig('DbbyJ_COX3T'),
      descricao: 'Lâmina de 9" com sulcos decorativos e cabo de roxinho, de cor avermelhada natural.' },
    { id: 'faca-osso-6-polegadas', nome: 'Faca cabo de osso 6"', img: 'faca-osso-6-polegadas', categoria: 'pequena', aco: 'carbono', cabo: 'osso', polegadas: 6, extras: ['Bainha de couro'], preco: 160, vendida: true, post: ig('DbyxnZ-vx9q'),
      descricao: 'Tamanho bom de levar na cintura todo dia: 6" de aço carbono com cabo de osso.' },
    { id: 'faca-roxinho-6-polegadas', nome: 'Faca cabo de roxinho 6"', img: 'faca-roxinho-6-polegadas', categoria: 'pequena', aco: 'carbono', cabo: 'roxinho', polegadas: 6, extras: ['Bainha de couro'], preco: 140, vendida: true, post: ig('DbyxdITvKeB'),
      descricao: 'Compacta, de 6", com fio marcado pela forja e cabo de roxinho.' }
  ];

  // Características gerais de cada material. Texto genérico, valem para qualquer peça.
  const materiais = {
    aco: {
      carbono: { rotulo: 'Aço carbono', beneficios: ['Fácil de afiar, até na chaira', 'Pega e segura bem o fio no corte da carne'], cuidado: 'Lavar, secar logo e passar um fio de óleo. O aço carbono escurece com o uso (pátina) e pode manchar se ficar úmido.' },
      inox: { rotulo: 'Inox', beneficios: ['Resiste melhor à ferrugem e à umidade', 'Pouca manutenção no dia a dia'], cuidado: 'Lavar e secar. Quando o corte cair, uma passada na pedra resolve.' },
      grosa: { rotulo: 'Lâmina de grosa', beneficios: ['Aço de lima, pensado para ser duro', 'Peça única: a textura da grosa fica na lâmina'], cuidado: 'Mesmo cuidado do aço carbono: secar depois de usar e passar óleo de vez em quando.' }
    },
    cabo: {
      osso: 'Cabo de osso: firme na mão e com visual campeiro clássico',
      'osso-torcido': 'Osso torcido: o relevo ajuda na pegada',
      'madeira-torcida': 'Madeira torcida: pegada segura e desenho marcante',
      madeira: 'Cabo de madeira: leve e confortável',
      roxinho: 'Roxinho: madeira densa, de cor avermelhada natural',
      perolado: 'Cabo perolado: brilho de peça para presentear',
      zamak: 'Metal trabalhado no cabo: peça que vira enfeite de parede',
      missioneira: 'Cruz Missioneira: o símbolo do Rio Grande no cabo'
    }
  };

  const filtros = [
    { id: 'todas', rotulo: 'Todas' },
    { id: 'campo', rotulo: 'Churrasco e lida' },
    { id: 'grosa', rotulo: 'Lâmina de grosa' },
    { id: 'adaga', rotulo: 'Adagas' },
    { id: 'pequena', rotulo: 'Até 6 polegadas' },
    { id: 'disponiveis', rotulo: 'Sem marca de vendida' }
  ];

  // Peças feitas sob encomenda, mostradas em vídeo no Instagram.
  // video: nome do arquivo em assets/media/ (sem extensão), ex.: 'faca-unha-de-onca' -> faca-unha-de-onca.mp4.
  // Vazio enquanto os donos não mandarem o vídeo original e autorizarem o uso: o cartão abre o post no Instagram.
  const daForja = [
    { nome: 'Faca Unha de Onça', texto: 'Modelo tradicional no meio campeiro e militar, desenvolvido a pedido de cliente.', img: 'faca-unha-de-onca', video: '', url: 'https://www.instagram.com/lidafarroupilha/reel/De-N4t-PwmN/' },
    { nome: 'Língua de Chimango', texto: 'Com cabo da Cruz Missioneira.', img: 'lingua-chimango-cruz-missioneira', video: '', url: 'https://www.instagram.com/lidafarroupilha/reel/DeiIy6vOfue/' },
    { nome: 'Faca de Tesoura "Corneta"', texto: 'Prática e ágil para a lida do dia a dia ou para aquele churrasco especial.', img: 'faca-tesoura-corneta', video: '', url: 'https://www.instagram.com/lidafarroupilha/reel/DfIjDmHvaOm/' },
    { nome: 'Adaga de 10 polegadas', texto: 'Envio para todo o Brasil.', img: 'adaga-10-polegadas', video: '', url: 'https://www.instagram.com/lidafarroupilha/reel/Db9RzBKuK8h/' },
    { nome: 'Adaga com lâmina de grosa', texto: 'O desenho da grosa fica marcado no aço.', img: 'adaga-lamina-grosa', video: '', url: 'https://www.instagram.com/lidafarroupilha/reel/DcZc-WyP7rM/' },
    { nome: 'Língua de Chimango, cabo de osso', texto: 'Combinação que ficou boa demais.', img: 'lingua-chimango-cabo-osso', video: '', url: 'https://www.instagram.com/lidafarroupilha/reel/Db8zajfhvUk/' },
    { nome: 'Skinner', texto: 'Bah, ficou padrão!', img: 'skinner-reel', video: '', url: 'https://www.instagram.com/lidafarroupilha/reel/DccK3teON9J/' },
    { nome: 'Cadela baia aprovou', texto: 'Essa cadela baia sabe das coisas.', img: 'faca-e-cadela-baia', video: '', url: 'https://www.instagram.com/lidafarroupilha/reel/DcW5iZFPjJF/' }
  ];

  // Opções do montador. Nada aqui gera preço: o orçamento sai na conversa.
  const montador = {
    lamina: [
      { id: 'tradicional', rotulo: 'Tradicional campeira', dica: 'A faca de todo dia: churrasco, campo e galpão.' },
      { id: 'chimango', rotulo: 'Língua de chimango', dica: 'Lâmina estreita e comprida, ponta fina.' },
      { id: 'javalizeira', rotulo: 'Javalizeira', dica: 'Comprida e pontuda, feita para a caça.' },
      { id: 'adaga', rotulo: 'Adaga', dica: 'Dois fios e guarda.' },
      { id: 'skinner', rotulo: 'Skinner', dica: 'Curta, de barriga larga, para carnear e esfolar.' },
      { id: 'unha', rotulo: 'Unha de onça', dica: 'Lâmina larga com furo para o dedo.' }
    ],
    // Ficha de cada aço, mostrada na hora da escolha. Características gerais do material,
    // não medição das peças da LF: o aço e o acabamento de cada faca se confirmam na conversa.
    aco: [
      { id: 'carbono', rotulo: 'Aço carbono', resumo: 'O aço tradicional das facas campeiras.',
        ficha: { afiar: 'Fácil, até na chaira', umidade: 'Pede cuidado: secar e passar óleo', visual: 'Escurece com o uso e ganha pátina' },
        escolhaSe: 'quer uma faca de trabalho, simples de manter no fio.' },
      { id: 'inox', rotulo: 'Inox', resumo: 'Aço que convive melhor com a umidade.',
        ficha: { afiar: 'Pede um pouco mais de pedra', umidade: 'Resiste melhor à ferrugem', visual: 'Fica brilhante por mais tempo' },
        escolhaSe: 'quer pouca manutenção ou vai usar perto da pia e da água.' },
      { id: 'grosa', rotulo: 'Lâmina de grosa', resumo: 'Lima de ferreiro reaproveitada e forjada de novo.',
        ficha: { afiar: 'Aço duro: afiar na pedra, com calma', umidade: 'Mesmo cuidado do aço carbono', visual: 'Pode manter a textura da grosa' },
        escolhaSe: 'quer uma peça única, com história no próprio aço.' },
      { id: 'tosquia', rotulo: 'Tesoura de tosquia', resumo: 'Lâmina de tesoura de tosquiar ovelha, reaproveitada.',
        ficha: { afiar: 'Depende da tesoura de origem', umidade: 'Secar depois do uso e passar óleo', visual: 'Peça de reaproveitamento, com cara de galpão' },
        escolhaSe: 'quer uma faca com a memória da lida com ovelha. Depende de a LF ter a tesoura.' }
    ],
    cabo: [
      { id: 'osso', rotulo: 'Osso', dica: 'Firme na mão, com visual campeiro clássico.' },
      { id: 'osso-torcido', rotulo: 'Osso torcido', dica: 'O relevo ajuda na pegada.' },
      { id: 'madeira-torcida', rotulo: 'Madeira torcida', dica: 'Pegada segura e desenho marcante.' },
      { id: 'roxinho', rotulo: 'Madeira roxinho', dica: 'Madeira densa, de cor avermelhada natural.' },
      { id: 'imbuia', rotulo: 'Imbuia com zamak', dica: 'Madeira escura com detalhes de metal trabalhado.' },
      { id: 'perolado', rotulo: 'Perolado', dica: 'Brilho de peça para presentear.' },
      { id: 'missioneira', rotulo: 'Cruz Missioneira', dica: 'O símbolo do Rio Grande no cabo.' }
    ],
    polegadas: { min: 4, max: 12, padrao: 8 }
  };

  // "Vai dar de presente?": para quem, para quê e quanto. As sugestões saem do catálogo
  // (logica.sugerirPresente); "base" é o ponto de partida no montador para cada uso.
  const presente = {
    perfis: [
      { id: 'pai', rotulo: 'Pai ou avô', sub: 'Tradição para levar na cintura', msg: 'de presente para meu pai ou avô' },
      { id: 'assador', rotulo: 'Assador da família', sub: 'O dono da churrasqueira', msg: 'de presente para o assador da família', objetivo: 'churrasco' },
      { id: 'campeiro', rotulo: 'Quem vive no campo', sub: 'Faca para a lida de todo dia', msg: 'de presente para quem vive no campo', objetivo: 'lida' },
      { id: 'cacador', rotulo: 'Caçador', sub: 'Para carnear e esfolar', msg: 'de presente para um caçador', objetivo: 'caca' },
      { id: 'colecionador', rotulo: 'Colecionador', sub: 'Peça para guardar e mostrar', msg: 'de presente para um colecionador', objetivo: 'colecao' },
      { id: 'eu', rotulo: 'Para mim', sub: 'Escolher do meu jeito', msg: 'para mim' }
    ],
    objetivos: [
      { id: 'churrasco', rotulo: 'Churrasco', sub: 'Cortar e servir a carne', msg: 'para churrasco',
        base: { lamina: 'tradicional', polegadas: 8, aco: 'inox', cabo: 'osso-torcido', bainha: true } },
      { id: 'lida', rotulo: 'Lida no campo', sub: 'Faca de trabalho, de todo dia', msg: 'para a lida no campo',
        base: { lamina: 'tradicional', polegadas: 9, aco: 'carbono', cabo: 'madeira-torcida', bainha: true } },
      { id: 'cintura', rotulo: 'Levar na cintura', sub: 'Tamanho prático, até 6"', msg: 'para levar na cintura',
        base: { lamina: 'tradicional', polegadas: 6, aco: 'carbono', cabo: 'osso', bainha: true } },
      { id: 'caca', rotulo: 'Caça e carneação', sub: 'Esfolar, carnear e caçar', msg: 'para caça e carneação',
        base: { lamina: 'skinner', polegadas: 4.5, aco: 'carbono', cabo: 'roxinho', bainha: true } },
      { id: 'colecao', rotulo: 'Coleção e enfeite', sub: 'Peça de mostrar, com história', msg: 'para coleção',
        base: { lamina: 'adaga', polegadas: 10, aco: 'grosa', cabo: 'missioneira', bainha: false } }
    ],
    faixas: [
      { id: 'ate170', rotulo: 'Até R$ 170', max: 170 },
      { id: 'ate230', rotulo: 'Até R$ 230', max: 230 },
      { id: 'livre', rotulo: 'Sem limite definido', max: 0 }
    ]
  };

  return { contato, facas, materiais, filtros, daForja, montador, presente };
});
