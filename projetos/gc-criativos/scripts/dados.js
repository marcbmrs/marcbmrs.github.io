// Dados da GC Criativos. Fonte e data de cada preço no README. `ficticio: true` = valor de exemplo, só para o conceito.
const LOJA = { nome: 'GC Criativos', frase: 'Lembranças feitas para tocar o coração.', whatsapp: '' }; // sem número: o conceito não manda mensagem para a loja
// faixas: [quantidade mínima, preço por unidade]
const PRODUTOS = {
  ima: { nome: 'Foto ímã 5 x 5 cm', um: 'ímã', varios: 'ímãs', faixas: [[1, 9], [3, 8.5], [6, 8], [9, 7.5], [12, 7]], ficticio: true },
  chaveiro: { nome: 'Chaveiro com foto e espelho', um: 'chaveiro', varios: 'chaveiros', faixas: [[1, 15], [3, 14], [6, 13], [10, 12]], ficticio: true },
  botton: { nome: 'Botton quadrado com alfinete', um: 'botton', varios: 'bottons', faixas: [[1, 6], [10, 5], [25, 4.5], [50, 4]], ficticio: true },
  imaCartao: { nome: 'Ímã com cartão de mensagem', um: 'lembrancinha', varios: 'lembrancinhas', faixas: [[1, 13], [3, 12.5], [6, 12], [9, 11], [12, 10]], ficticio: false },
  calendario: { nome: 'Mini calendário de geladeira com logo', um: 'calendário', varios: 'calendários', faixas: [[10, 3], [25, 2.5], [50, 2.2], [100, 1.8]], ficticio: false },
};
const FESTAS = {
  aniversario: { nome: 'Aniversário', produto: 'imaCartao', ideia: 'Ímã com a foto do aniversariante e cartão de "obrigado por vir".' },
  casamento: { nome: 'Casamento', produto: 'imaCartao', ideia: 'Ímã com a foto do casal e a data, no cartão de agradecimento.' },
  batizado: { nome: 'Batizado', produto: 'imaCartao', ideia: 'Ímã com a foto do bebê e uma mensagem no cartão.' },
  cha: { nome: 'Chá revelação', produto: 'botton', ideia: 'Botton para cada convidado mostrar o palpite: menino ou menina.' },
  formatura: { nome: 'Formatura', produto: 'chaveiro', ideia: 'Chaveiro com a foto do formando e espelho atrás.' },
};
const EMPRESAS = {
  cliente: { nome: 'Brinde para cliente', produto: 'calendario', ideia: 'Calendário de geladeira com a tua logo: o cliente vê a marca o ano inteiro.' },
  equipe: { nome: 'Equipe em campanha', produto: 'botton', ideia: 'Botton com a campanha para a equipe usar: Black Friday, inauguração, evento.' },
  funcionario: { nome: 'Lembrança para funcionário', produto: 'imaCartao', ideia: 'Ímã com a foto do time e um cartão de agradecimento.' },
};
const KITS = {
  bebe: { nome: '12 meses do bebê', produto: 'ima', qtd: 12, ideia: 'Um ímã para cada mês do primeiro ano.' },
  pet: { nome: 'Meu pet', produto: 'ima', qtd: 3, ideia: 'Três fotos do teu bicho na geladeira.' },
  viagem: { nome: 'Viagem', produto: 'ima', qtd: 6, ideia: 'Seis lugares que tu não quer esquecer.' },
};
const PASSOS = ['Escolhe as fotos e o produto.', 'Manda o pedido no WhatsApp.', 'Recebe a arte para aprovar.', 'A Gabi produz e envia.'];
const PRAZO = { folga: 10, minimo: 5 }; // dias de exemplo, a confirmar com a loja
const PESSOAS_POR_FAMILIA = 3; // hipótese de trabalho, avisada na tela
if (typeof module !== 'undefined') module.exports = { LOJA, PRODUTOS, FESTAS, EMPRESAS, KITS, PASSOS, PRAZO, PESSOAS_POR_FAMILIA };
