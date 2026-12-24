// Camada de interface compartilhada: construção segura de DOM, ícones, cenas, avisos e efeitos curtos.

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const fmt = n => Number(n).toLocaleString('pt-BR');
export const published = location.protocol === 'https:' && !/^(localhost|127\.|\[::1\])/.test(location.hostname);

const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
let calm = false; // escolha do visitante no controle de neve e movimento
export const reduced = () => motionQuery.matches || calm;
export function setCalm(value) { calm = !!value; document.documentElement.classList.toggle('calm', reduced()); }
motionQuery.addEventListener?.('change', () => setCalm(calm));

// h('button', { class: 'btn', onclick: fn, 'aria-label': 'x' }, 'Texto', outroNó)
// Strings viram texto, nunca HTML. É o único jeito de montar interface com dados do visitante.
const SVG_NS = 'http://www.w3.org/2000/svg';
const SVG_TAGS = new Set(['svg', 'path', 'circle', 'g', 'rect', 'line', 'polyline', 'polygon', 'ellipse', 'defs', 'linearGradient', 'radialGradient', 'stop', 'use', 'text', 'clipPath', 'mask']);
export function h(tag, props = {}, ...kids) {
  const el = SVG_TAGS.has(tag) ? document.createElementNS(SVG_NS, tag) : document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.setAttribute('class', v);
    else if (k === 'style' && typeof v === 'object') for (const [p, val] of Object.entries(v)) el.style.setProperty(p, val);
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k in el && !SVG_TAGS.has(tag) && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  append(el, kids);
  return el;
}
export function append(el, kids) {
  for (const kid of kids.flat(Infinity)) {
    if (kid == null || kid === false) continue;
    el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return el;
}
export function clear(el) { el.replaceChildren(); return el; }

// ---------- Ícones: traço de 1.8 em grade de 24, desenhados para este projeto ----------
const ICONS = {
  seta: 'M19 12H5M11 6l-6 6 6 6',
  fechar: 'M6 6l12 12M18 6L6 18',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  mais: 'M12 5v14M5 12h14',
  ajuda: 'M9.2 9.2a2.9 2.9 0 1 1 4.6 2.4c-1 .7-1.8 1.4-1.8 2.7M12 17.6v.2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
  floco: 'M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5M4.4 11l3.4-.9-.9-3.4M19.6 13l-3.4.9.9 3.4M4.4 13l3.4.9-.9 3.4M19.6 11l-3.4-.9.9-3.4',
  estrela: 'M12 2.6l2.7 6.2 6.7.6-5.1 4.4 1.6 6.6L12 16.9l-5.9 3.5 1.6-6.6-5.1-4.4 6.7-.6z',
  brilho: 'M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7zM19 16.5c.2 1.6 1 2.3 2.5 2.5-1.5.2-2.3 1-2.5 2.5-.2-1.5-1-2.3-2.5-2.5 1.5-.2 2.3-1 2.5-2.5z',
  casa: 'M3.5 11.5L12 4l8.5 7.5M6 10v9.5h12V10M10 19.5v-5h4v5M15.5 6.8V4.5h2v4',
  fabrica: 'M3 20V10l5 3.2V10l5 3.2V6.5h3.2L17 20M19 20V4h1.5M3 20h18M7 16.5h2M12 16.5h2',
  carta: 'M3.5 6.5h17v11h-17zM3.5 7l8.5 6.2L20.5 7',
  presente: 'M4 10.5h16v9.5H4zM3 7h18v3.5H3zM12 7v13M12 7c-1.2-3.4-5-3.4-5-1.2C7 7 9.5 7 12 7zM12 7c1.2-3.4 5-3.4 5-1.2C17 7 14.5 7 12 7z',
  treno: 'M3 8v5a3 3 0 0 0 3 3h9a4 4 0 0 0 4-4V8M3 8h3.5l2 4H15M5 20h13a3 3 0 0 0 3-3M8 16v4M15 16v4',
  rena: 'M8 21v-5.5M15.5 21v-5.5M6.5 11h8.2a3 3 0 0 1 3 3v1.5H6.5zM6.5 11V8.8a2.3 2.3 0 0 1 2.3-2.3M6.5 8.5L4 9.6M7.8 6.5V3M7.8 4.8L5.6 3.4M7.8 4.8L10 3.4',
  pinheiro: 'M12 3l4.5 6h-2.4l4 5.5h-2.7l3.6 5H5l3.6-5H5.9l4-5.5H7.5zM12 19.5V22',
  trava: 'M6.5 11h11v9h-11zM8.8 11V8a3.2 3.2 0 0 1 6.4 0v3M12 14.6v2.2',
  chave: 'M14.5 9.5a4 4 0 1 0-3.7 2.5L4 18.8V21h2.6l.2-1.9 2-.2.2-2 1.8-.2 2-2.1',
  pista: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1 1.3 1 2.2h5.2c0-.9.3-1.6 1-2.2A6 6 0 0 0 12 3z',
  baixar: 'M12 4v11M7.5 11l4.5 4.5 4.5-4.5M4.5 19.5h15',
  compartilhar: 'M8.2 11L15.8 6.8M8.2 13l7.6 4.2M6 14.6a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2zM18 8.4a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2zM18 20.8a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2z',
  copiar: 'M9 9h10.5v11.5H9zM5 15.5V4h10',
  repetir: 'M4.5 12a7.5 7.5 0 0 1 13-5.1L19.5 9M19.5 4.5V9H15M19.5 12a7.5 7.5 0 0 1-13 5.1L4.5 15M4.5 19.5V15H9',
  imprimir: 'M7 8.5V4h10v4.5M7 17.5H4.5v-9h15v9H17M7 14.5h10V20H7z',
  mapa: 'M12 21c4-4.6 6-8 6-11a6 6 0 0 0-12 0c0 3 2 6.4 6 11zM12 12.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4z',
  relogio: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.5V12l3 2',
  coracao: 'M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.6 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z',
  cenoura: 'M14.5 9.5c2 2 .5 5-3 8S5 21 4 20s-.5-4 2.500-7.500 6-5 8-3zM14.5 9.500l3-3M16 5l1.500 1.500L19 5M19 8l-1.500-1.500',
  biscoito: 'M12 21a9 9 0 1 1 8.800-10.900 3 3 0 0 1-3.600-3.300A3 3 0 0 1 13.500 3.200M9 10v.2M14 13v.2M9.500 15.500v.2',
  raio: 'M13 3L5.500 13.500H11L10 21l8-11h-5.500z',
  whatsapp: 'M4 20l1.300-4.300A8 8 0 1 1 8.500 19zM9 8.500c0 3.500 3 6.500 6.500 6.500l1-1.800-2.200-1-1 .9c-1-.4-2-1.400-2.400-2.400l.9-1-1-2.200z',
  tela: 'M3.500 5h17v11.500h-17zM9 20h6M12 16.500V20',
  volume: 'M4 10v4h3.500L12 18V6L7.500 10zM15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11',
  lista: 'M8.500 6.500h11M8.500 12h11M8.500 17.500h11M4.500 6.500h.2M4.500 12h.2M4.500 17.500h.2',
  caixa: 'M3.500 8L12 3.500 20.500 8v8.500L12 21l-8.500-4.500zM3.500 8L12 12.500 20.500 8M12 12.500V21',
  duende: 'M5 14c1-6 4-9.500 11-11-1 3 0 5 2 7M5 14h13.500M7 14v2a5 5 0 0 0 10 0v-2M17.500 4.500v.2',
  engrenagem: 'M12 15.200a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400zM12 2.800v2.400M12 18.800v2.400M2.800 12h2.400M18.800 12h2.400M5.500 5.500l1.700 1.700M16.800 16.800l1.700 1.700M5.500 18.500l1.700-1.700M16.800 7.200l1.700-1.700',
  grafico: 'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6',
  sino: 'M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 20.500a2 2 0 0 0 4 0',
  rota: 'M6 20.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM18 8.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM8.500 18H14a3.500 3.500 0 0 0 0-7h-4a3.500 3.500 0 0 1 0-7h5.500',
  pausa: 'M8.500 5v14M15.500 5v14',
  play: 'M7 4.500l12 7.500-12 7.500z',
  busca: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500L20 20',
  menu: 'M4 7h16M4 12h16M4 17h16',
  sair: 'M10 4.500H5v15h5M9.500 12h10M16 8l4 4-4 4',
  alerta: 'M12 4l9 15.500H3zM12 10v4.500M12 17.200v.2',
  globo: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.500 2.500 3.800 5.500 3.800 9s-1.300 6.500-3.800 9c-2.500-2.500-3.800-5.500-3.800-9S9.500 5.500 12 3z'
};
export function registerIcons(map) { Object.assign(ICONS, map); }
export function icon(name, cls = '') {
  const svg = h('svg', { class: `ic ${cls}`.trim(), viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' });
  svg.append(h('path', { d: ICONS[name] || ICONS.brilho }));
  return svg;
}

// Botão padrão do universo da vila. kind: '' (esmalte vermelho), 'alt' (verde pinheiro), 'ghost', 'gold'.
export function button(label, { kind = '', icon: ic, onclick, type = 'button', ...rest } = {}) {
  return h('button', { type, class: `btn ${kind}`.trim(), onclick, ...rest }, ic && icon(ic), h('span', {}, label));
}

// ---------- Carregamento sob demanda de folhas de estilo ----------
const sheets = new Map();
export function loadCss(href) {
  if (!sheets.has(href)) {
    sheets.set(href, new Promise(resolve => {
      const link = h('link', { rel: 'stylesheet', href });
      link.onload = link.onerror = () => resolve();
      document.head.append(link);
    }));
  }
  return sheets.get(href);
}

// ---------- Cena: cada lugar da vila abre uma cena em tela cheia dentro de um <dialog> ----------
let sceneCleanups = [];
let sceneOnClose = null;
function runCleanups() { sceneCleanups.splice(0).forEach(fn => { try { fn(); } catch { /* segue */ } }); }

export function sceneDialog() { return $('#scene'); }
/**
 * Abre (ou troca) a cena atual.
 * theme: 'pergaminho' | 'oficina' | 'papel' | 'noite' | 'estabulo' | 'arvore'
 * render(body, api): monta o conteúdo. api.onCleanup(fn) registra limpeza de temporizadores e animações.
 */
export function openScene({ id, theme = 'pergaminho', title, kicker = '', render, onClose }) {
  const dialog = sceneDialog();
  runCleanups();
  sceneOnClose = onClose || null;
  dialog.dataset.scene = id;
  dialog.dataset.theme = theme;
  $('#scene-title').textContent = title;
  $('#scene-kicker').textContent = kicker;
  const body = clear($('#scene-body'));
  body.scrollTop = 0;
  const api = {
    body,
    close: () => dialog.close(),
    setTitle(t, k) { $('#scene-title').textContent = t; if (k != null) $('#scene-kicker').textContent = k; },
    onCleanup(fn) { sceneCleanups.push(fn); },
    // Troca o conteúdo sem fechar a cena (passos de um fluxo). Limpa o que o passo anterior registrou.
    step(fn) { runCleanups(); clear(body); body.scrollTop = 0; fn(body, api); focusFirst(); }
  };
  render(body, api);
  if (!dialog.open) dialog.showModal();
  focusFirst();
  document.documentElement.classList.add('in-scene');
  return api;
}
function focusFirst() {
  const title = $('#scene-title');
  title.setAttribute('tabindex', '-1');
  title.focus({ preventScroll: true });
}
export function closeScene() { const d = sceneDialog(); if (d.open) d.close(); }

export function initScene() {
  const dialog = sceneDialog();
  $('#scene-back').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    runCleanups();
    clear($('#scene-body'));
    document.documentElement.classList.remove('in-scene');
    const fn = sceneOnClose; sceneOnClose = null;
    fn?.();
  });
}

// ---------- Aviso curto (toast), anunciado para leitores de tela ----------
let toastTimer;
export function toast(text, kind = 'info') {
  const host = sceneDialog().open ? $('#scene-toast') : $('#toast');
  host.textContent = text;
  host.dataset.kind = kind;
  host.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => host.classList.remove('show'), 3200);
}

// ---------- Explosão curta de partículas douradas em coordenadas da janela ----------
const GOLD = ['#FFD27A', '#FFF4DC', '#F5FAFF', '#C69240'];
export function burst(x, y, { count = 16, colors = GOLD, spread = 90, root } = {}) {
  if (reduced()) return;
  const host = root || (sceneDialog().open ? sceneDialog() : document.body);
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + Math.random() * 0.6;
    const d = spread * (0.45 + Math.random() * 0.75);
    const size = 4 + Math.random() * 6;
    const p = h('i', { class: 'spark', 'aria-hidden': 'true', style: { left: `${x}px`, top: `${y}px`, width: `${size}px`, height: `${size}px`, background: colors[i % colors.length] } });
    frag.append(p);
    p.animate(
      [{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
       { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d + 30}px)) scale(0)`, opacity: 0 }],
      { duration: 650 + Math.random() * 450, easing: 'cubic-bezier(.16,.84,.3,1)', fill: 'forwards' }
    ).finished.then(() => p.remove(), () => p.remove());
  }
  host.append(frag);
}
export function burstAt(el, options) {
  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, options);
}
export function buzz(ms = 12) {
  if (reduced() || navigator.userActivation?.hasBeenActive === false) return;
  try { navigator.vibrate?.(ms); } catch { /* sem vibração */ }
}

// ---------- Imagens geradas no navegador ----------
export function canvasBlob(canvas) { return new Promise(resolve => canvas.toBlob(resolve, 'image/png')); }
export async function downloadCanvas(canvas, filename) {
  const blob = await canvasBlob(canvas);
  const url = URL.createObjectURL(blob);
  const a = h('a', { href: url, download: `${filename}.png` });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
// Compartilhamento nativo com arquivo. Devolve false quando o aparelho não oferece.
export async function shareCanvas(canvas, filename, text) {
  try {
    const blob = await canvasBlob(canvas);
    const file = new File([blob], `${filename}.png`, { type: 'image/png' });
    if (!navigator.canShare?.({ files: [file] })) return false;
    await navigator.share({ files: [file], text });
    return true;
  } catch (error) {
    return error?.name === 'AbortError';
  }
}
export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}
export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
