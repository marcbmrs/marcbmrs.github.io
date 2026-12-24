// Ponto de entrada: liga o estado central, a vila e o carregamento sob demanda de cada lugar.
import { createStore } from './state.js';
import { initScene, loadCss, toast, closeScene, $ } from './ui.js';
import { decode } from './codec.js';

let storage = null;
try { storage = window.localStorage; storage.getItem('x'); } catch { storage = null; }
const store = createStore(storage);

// Cada lugar da vila é um módulo carregado só quando o visitante entra.
const PLACES = {
  casa: () => import('./quiz.js'),
  fabrica: () => import('./gifts.js'),
  arvore: () => import('./gifts.js').then(m => ({ open: m.openTree })),
  correio: () => import('./mail.js'),
  treno: () => import('./tracker.js'),
  renas: () => import('./stable.js')
};

let village = null;
const ctx = {
  store,
  // Abre um lugar pelo id. Usado pelo mapa, pela lista acessível e pelos atalhos entre cenas.
  async go(place, options = {}) {
    const load = PLACES[place];
    if (!load) return;
    try {
      const mod = await load();
      store.visit(place);
      await mod.open(ctx, options);
    } catch (error) {
      console.error(error);
      toast('Os duendes tropeçaram nos fios. Tente de novo.', 'erro');
    }
  },
  // Abre o North Pole OS em tela cheia (depois da passagem secreta).
  async openOS() {
    closeScene();
    const [mod] = await Promise.all([import('./dashboard.js'), loadCss('styles/dashboard.css')]);
    const root = $('#os');
    root.hidden = false;
    document.documentElement.classList.add('in-os');
    village?.pause(true);
    mod.mount(root, {
      store,
      exit() {
        mod.unmount?.(root);
        root.hidden = true;
        root.replaceChildren();
        document.documentElement.classList.remove('in-os');
        village?.pause(false);
        village?.afterOS();
      }
    });
  },
  // Faz o trenó cruzar o céu da vila (usado pelo rastreador ao chegar no destino).
  flySleigh: () => village?.flySleigh(),
  village: () => village
};

initScene();

const params = new URLSearchParams(location.search);
const gift = decode(location.hash);

import('./village.js').then(async mod => {
  village = mod.init(ctx, { skipIntro: !!gift || params.has('cena') || params.has('os') });
  if (gift) {
    const gifts = await import('./gifts.js');
    gifts.openReceived(ctx, gift);
  } else if (params.has('os')) {
    ctx.openOS();
  } else if (PLACES[params.get('cena')]) {
    ctx.go(params.get('cena'));
  }
});

// Um presente colado na barra de endereço com a página já aberta.
addEventListener('hashchange', async () => {
  const data = decode(location.hash);
  if (!data) return;
  const gifts = await import('./gifts.js');
  gifts.openReceived(ctx, data);
});
