/* Dados públicos da loja usados no conceito, com a fonte de cada um (lidos em 21/12/2026). */
(function (g) {
  'use strict';
  var LOJA = {
    nome: 'Zé Lemos Automóveis',
    rua: 'Rua Doutor Amarante, 780', // bio do Instagram, contato do site e banner de mudança
    cidade: 'Pelotas', uf: 'RS',
    instagram: 'https://www.instagram.com/zelemosautomoveis/',
    site: 'https://www.zelemosautomoveis.com.br/',
    tempo: 'mais de 30 anos', // como diz a bio do Instagram; o site ainda cita mais de 20
    slogan: 'A sua conquista é o nosso motor.', // banner do site da loja
    // WhatsApp fica vazio de propósito: no conceito nada é enviado e o número oficial será confirmado com a loja.
    whatsapp: '',
    leitura: '21/12/2026'
  };
  if (typeof module !== 'undefined') module.exports = LOJA; else g.LOJA = LOJA;
})(this);
