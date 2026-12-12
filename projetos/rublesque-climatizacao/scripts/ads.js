// Registra a saída para o WhatsApp com a preferência de cookies aplicada pela tag no head.
(function () {
  const R = window.Rublesque;
  const painel = document.querySelector('[data-consent-panel]');
  if (!R || !painel) return;

  const chave = 'rublesque_ads_consent_v1';
  const destino = 'AW-18621181098/RkoHCJ6osccdEKrZoq9F';
  const abrir = document.querySelector('[data-consent-open]');
  const aceitar = painel.querySelector('[data-consent-accept]');
  const recusar = painel.querySelector('[data-consent-reject]');
  let escolha = null;

  try { escolha = localStorage.getItem(chave); } catch (_) { /* Navegação privada. */ }
  if (escolha !== 'granted' && escolha !== 'denied') escolha = null;

  function mostrar(visivel) {
    painel.hidden = !visivel;
    abrir.setAttribute('aria-expanded', String(visivel));
  }

  function escolher(valor) {
    escolha = valor;
    window.gtag('consent', 'update', {
      ad_storage: valor, ad_user_data: valor,
      ad_personalization: 'denied', analytics_storage: 'denied',
    });
    try { localStorage.setItem(chave, valor); } catch (_) { /* Escolha vale nesta visita. */ }
    mostrar(false);
  }

  abrir.addEventListener('click', () => mostrar(painel.hidden));
  aceitar.addEventListener('click', () => escolher('granted'));
  recusar.addEventListener('click', () => escolher('denied'));
  if (!escolha) mostrar(true);

  document.addEventListener('click', (evento) => {
    const link = evento.target.closest('a[data-whats], a[data-enviar]');
    if (!link) return;
    const url = new URL(link.href);
    if (url.hostname !== 'wa.me' || url.pathname !== `/${R.WHATSAPP}`) return;
    // Mede o clique de saída; o site não sabe se a mensagem foi enviada.
    window.gtag('event', 'conversion', { send_to: destino });
  });
})();
