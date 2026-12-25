// Roda antes da primeira pintura: quem já entrou pelo barril não vê a entrada piscar.
(function () {
  try {
    var salvo = JSON.parse(window.localStorage.getItem('lufa-lufa:v1'));
    if (salvo && salvo.entrou === true) document.documentElement.classList.add('ja-entrou');
  } catch (_) { /* sem armazenamento: começa pela entrada */ }
  document.documentElement.classList.add('com-js');
})();
