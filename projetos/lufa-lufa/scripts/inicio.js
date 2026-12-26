// Roda antes da primeira pintura: quem já entrou pelo barril não vê a entrada piscar,
// e a sala já abre de dia ou de noite, sem mostrar um período antes do outro.
(function () {
  var raiz = document.documentElement;
  var luz = 'auto';
  try {
    var salvo = JSON.parse(window.localStorage.getItem('lufa-lufa:v1'));
    if (salvo && salvo.entrou === true) raiz.classList.add('ja-entrou');
    if (salvo && salvo.prefs && (salvo.prefs.luz === 'dia' || salvo.prefs.luz === 'noite')) luz = salvo.prefs.luz;
  } catch (_) { /* sem armazenamento: começa pela entrada, no automático */ }
  var L = window.LufaLufaDados && window.LufaLufaDados.LUZ;
  var agora = new Date();
  var m = agora.getHours() * 60 + agora.getMinutes();
  var noite = luz === 'noite' || (luz === 'auto' && L && !(m >= L.dia && m < L.noite));
  if (noite) raiz.classList.add('noite');
  raiz.classList.add('com-js');
})();
