// Mede a saída para o WhatsApp somente após a escolha explícita do visitante.
(function () {
  const R = window.Rublesque;
  const painel = document.querySelector('[data-consent-panel]');
  if (!R || !painel) return;

  const chave = 'rublesque_ads_consent_v1';
  const tagId = 'AW-18621181098';
  const destino = `${tagId}/RkoHCJ6osccdEKrZoq9F`;
  const abrir = document.querySelector('[data-consent-open]');
  const aceitar = painel.querySelector('[data-consent-accept]');
  const recusar = painel.querySelector('[data-consent-reject]');
  let tagCarregada = false;
  let escolha = null;

  try { escolha = localStorage.getItem(chave); } catch (_) { /* Navegação privada. */ }
  if (escolha !== 'granted' && escolha !== 'denied') escolha = null;

  function mostrar(visivel) {
    painel.hidden = !visivel;
    abrir.setAttribute('aria-expanded', String(visivel));
  }

  function carregarTag() {
    if (tagCarregada) return;
    tagCarregada = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      ad_storage: 'denied', ad_user_data: 'denied',
      ad_personalization: 'denied', analytics_storage: 'denied',
    });
    window.gtag('consent', 'update', {
      ad_storage: 'granted', ad_user_data: 'granted',
      ad_personalization: 'denied', analytics_storage: 'denied',
    });
    window.gtag('js', new Date());
    window.gtag('config', tagId);
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${tagId}`;
    document.head.appendChild(script);
  }

  function escolher(valor) {
    const revogou = escolha === 'granted' && valor === 'denied';
    escolha = valor;
    try { localStorage.setItem(chave, valor); } catch (_) { /* Escolha vale nesta visita. */ }
    mostrar(false);
    if (valor === 'granted') carregarTag();
    if (revogou) {
      window.gtag('consent', 'update', {
        ad_storage: 'denied', ad_user_data: 'denied',
        ad_personalization: 'denied', analytics_storage: 'denied',
      });
      window.location.reload(); // Remove a tag já carregada da página atual.
    }
  }

  abrir.addEventListener('click', () => mostrar(painel.hidden));
  aceitar.addEventListener('click', () => escolher('granted'));
  recusar.addEventListener('click', () => escolher('denied'));
  if (escolha === 'granted') carregarTag();
  else if (!escolha) mostrar(true);

  document.addEventListener('click', (evento) => {
    if (escolha !== 'granted') return;
    const link = evento.target.closest('a[data-whats], a[data-enviar]');
    if (!link) return;
    const url = new URL(link.href);
    if (url.hostname !== 'wa.me' || url.pathname !== `/${R.WHATSAPP}`) return;
    // Mede o clique de saída; o site não sabe se a mensagem foi enviada.
    window.gtag('event', 'conversion', { send_to: destino });
  });
})();
