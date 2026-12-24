// North Pole OS: o sistema de gestão secreto do Polo Norte.
// Lê e escreve só pelo store central (state.js). Nada do visitante é pedido ou guardado aqui.
import { STAGES, STAGE_LABEL, STAGE_ACTION, SECTORS, GIFTS, giftById, ROUTE, BATCH, totals, lowStock, stockStatus, unread } from './state.js';
import { h, icon, registerIcons, fmt, reduced } from './ui.js';
import { christmas, countdownText, clockText, brasilia } from './time.js';

registerIcons({
  'os-painel': 'M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z',
  'os-pontos': 'M5 11.9v.2M12 11.9v.2M19 11.9v.2',
  'os-chevron': 'M9 6l6 6-6 6',
  'os-externo': 'M14 4h6v6M20 4l-9 9M18 13.5V20H4V6h6.5',
  'os-avancar': 'M5 5.5l8 6.5-8 6.5zM18 5.5v13',
  'os-historico': 'M4.5 12a7.5 7.5 0 1 0 2.3-5.4L4.5 9M4.5 4.5V9H9M12 8v4.5l3 1.8',
  'os-lua': 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',
  'os-xicara': 'M5 10h11v4.5a4.5 4.5 0 0 1-4.5 4.5h-2A4.500 4.500 0 0 1 5 14.500zM16 11.500h1.300a2.300 2.300 0 0 1 0 4.600H16M8.500 4c0 1.200 1 1.600 1 2.800M12.500 4c0 1.200 1 1.600 1 2.800',
  'os-polo': 'M12 3.500v17M12 3.500L9.500 6.200M12 3.500l2.500 2.700M5 8l14 8M19 8L5 16M9.800 18.200L12 16.500l2.200 1.700',
  'os-troca': 'M4 8h13.500M14 4.500L17.500 8 14 11.500M20 16H6.500M10 12.500L6.500 16l3.500 3.500'
});

const VIEWS = [
  { id: 'geral', label: 'Visão geral', short: 'Geral', ic: 'os-painel', sub: 'Indicadores da operação de Natal' },
  { id: 'pedidos', label: 'Pedidos', short: 'Pedidos', ic: 'lista', sub: 'Da cartinha à chaminé' },
  { id: 'estoque', label: 'Estoque', short: 'Estoque', ic: 'caixa', sub: 'Brinquedos, embalagens e cantina' },
  { id: 'duendes', label: 'Duendes', short: 'Duendes', ic: 'duende', sub: 'Equipe, turnos e biscoitos' },
  { id: 'producao', label: 'Produção', ic: 'fabrica', sub: 'Linha de montagem da fábrica' },
  { id: 'logistica', label: 'Logística', ic: 'rota', sub: 'Rota do trenó e entregas' },
  { id: 'renas', label: 'Renas', ic: 'rena', sub: 'Energia, humor e prontidão de voo' }
];
const MORE = ['producao', 'logistica', 'renas'];
const PAUSE_BANNER_VIEWS = ['geral', 'pedidos', 'estoque', 'producao'];
const PAUSED_TEXT = 'Produção interrompida. Todos os duendes estão no intervalo do chocolate quente.';
const STAGE_TONE = { recebido: 'neutro', producao: 'azul', aguardando: 'ouro', embalado: 'agua', pronto: 'ciano', transito: 'lilas', entregue: 'ok' };
const PRIORITY = { normal: 'Normal', alta: 'Alta', urgente: 'Urgente' };
const STATUS_LABEL = { ok: 'Em dia', baixo: 'Baixo', critico: 'Crítico', zerado: 'Zerado' };
const STATUS_TONE = { ok: 'ok', baixo: 'ouro', critico: 'alerta', zerado: 'alerta' };
const AMBIENT = [
  'Uma criança alterou o pedido pela terceira vez.',
  'Departamento de biscoitos solicitou reforço.',
  'Se depender do WhatsApp, esse Natal não sai.',
  'Nenhuma rena foi multada durante esta entrega.',
  'A planilha antiga do Noel foi aposentada com honras.',
  'Um duende pediu aumento em biscoitos. Pedido em análise.',
  'Chaminé de Viamão liberada para pouso.',
  'A Mamãe Noel aprovou o relatório sem pedir alteração.'
];
// Base ilustrativa de pedidos por categoria. "Carinho" fecha a conta com o total recebido.
const CAT_BASE = { 'Pelúcias': 612480, 'Rodas': 701220, 'Esportes': 398115, 'Livros e jogos': 524907 };

const plain = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const dec1 = v => Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const hash = id => [...String(id)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);
const el = (tag, cls, ...kids) => h(tag, { class: cls }, ...kids);

// ---------- Ilustrações originais ----------
function logoMark(cls = '') {
  return h('svg', { class: `os-logo ${cls}`.trim(), viewBox: '0 0 48 48', 'aria-hidden': 'true', focusable: 'false' },
    h('path', { pathLength: 1, d: 'M24 4a20 20 0 1 0 0 40a20 20 0 1 0 0-40z' }),
    h('path', { pathLength: 1, d: 'M24 37V11M19.500 16L24 11l4.500 5' }),
    h('path', { pathLength: 1, d: 'M12.700 17.500l22.600 13M35.300 17.500l-22.600 13' }),
    h('path', { pathLength: 1, d: 'M19.500 34.500L24 31l4.500 3.500' }));
}
const HATS = ['#14B8A6', '#E5484D', '#3DD68C', '#FFD27A', '#60A5FA', '#F472B6'];
const SKINS = ['#F6D2B0', '#E9B88F', '#C98E62', '#FBE0C8'];
function elfAvatar(elf) {
  const n = hash(elf.id);
  const hat = HATS[n % HATS.length], skin = SKINS[(n >> 2) % SKINS.length];
  const asleep = elf.status !== 'ativo';
  return h('svg', { class: 'os-avatar', viewBox: '0 0 48 48', 'aria-hidden': 'true', focusable: 'false' },
    h('circle', { cx: 24, cy: 24, r: 24, fill: '#132E52' }),
    h('path', { d: 'M13.500 27l-7.500-4.500 6.500 10.500zM34.500 27l7.500-4.500-6.500 10.500z', fill: skin }),
    h('circle', { cx: 24, cy: 29, r: 11, fill: skin }),
    h('path', { d: 'M11.500 24.500C13 13.500 20 7.500 35.500 5.500c-2.500 5-1.500 11 1 19z', fill: hat }),
    h('rect', { x: 10.5, y: 21.5, width: 27, height: 5.5, rx: 2.75, fill: '#F5FAFF' }),
    h('circle', { cx: 36, cy: 5.5, r: 3.2, fill: '#F5FAFF' }),
    asleep
      ? h('path', { d: 'M18 30.500c1 .9 2.400.9 3.400 0M26.600 30.500c1 .9 2.400.9 3.400 0', fill: 'none', stroke: '#3B2114', 'stroke-width': 1.4, 'stroke-linecap': 'round' })
      : h('path', { d: 'M19.700 29.200v1.600M28.300 29.200v1.600', fill: 'none', stroke: '#3B2114', 'stroke-width': 2.2, 'stroke-linecap': 'round' }),
    h('path', { d: asleep ? 'M22 35.500h4' : 'M20.500 34c2 2.200 5 2.200 7 0', fill: 'none', stroke: '#3B2114', 'stroke-width': 1.4, 'stroke-linecap': 'round' }),
    h('circle', { cx: 17, cy: 33, r: 2, fill: '#E5484D', opacity: .28 }),
    h('circle', { cx: 31, cy: 33, r: 2, fill: '#E5484D', opacity: .28 }));
}
const COATS = ['#9A6B43', '#B07A4C', '#7E5536', '#C08B5A'];
function reindeerAvatar(r) {
  const n = hash(r.id);
  const coat = COATS[n % COATS.length];
  const nose = r.id === 'estrela' ? '#FFD27A' : n % 3 === 0 ? '#E5484D' : '#2B1A12';
  const tired = !(r.ready && r.energy >= 20);
  return h('svg', { class: 'os-avatar', viewBox: '0 0 48 48', 'aria-hidden': 'true', focusable: 'false' },
    h('circle', { cx: 24, cy: 24, r: 24, fill: '#132E52' }),
    h('path', { d: 'M17 19c-2-3-3-6-2.500-10M15 14l-4.500-3M15.500 11l-1-4.500M31 19c2-3 3-6 2.500-10M33 14l4.500-3M32.500 11l1-4.500', fill: 'none', stroke: '#E7C9A0', 'stroke-width': 2.2, 'stroke-linecap': 'round' }),
    h('path', { d: 'M14.500 23l-6.500-2.500 4.500 7zM33.500 23l6.500-2.500-4.500 7z', fill: coat }),
    h('path', { d: 'M14 25c0-6 4.500-9 10-9s10 3 10 9c0 5-2 7.500-3.500 11-1 2.500-3 5-6.500 5s-5.500-2.500-6.500-5C16 32.500 14 30 14 25z', fill: coat }),
    h('ellipse', { cx: 24, cy: 36.5, rx: 5.6, ry: 4.4, fill: '#E7C9A0' }),
    h('ellipse', { cx: 24, cy: 34.6, rx: 2.6, ry: 1.9, fill: nose }),
    tired
      ? h('path', { d: 'M18.200 27c.9.800 2.100.800 3 0M26.800 27c.9.800 2.100.800 3 0', fill: 'none', stroke: '#2B1A12', 'stroke-width': 1.4, 'stroke-linecap': 'round' })
      : h('path', { d: 'M19.700 25.800v1.700M28.300 25.800v1.700', fill: 'none', stroke: '#2B1A12', 'stroke-width': 2.2, 'stroke-linecap': 'round' }));
}
function santaAvatar() {
  return h('svg', { class: 'os-avatar', viewBox: '0 0 48 48', 'aria-hidden': 'true', focusable: 'false' },
    h('circle', { cx: 24, cy: 24, r: 24, fill: '#132E52' }),
    h('circle', { cx: 24, cy: 25, r: 10.5, fill: '#F6D2B0' }),
    h('path', { d: 'M12 21.500C13 11.500 20 7 30 8c5 .5 8.500 4 9.500 9.500l-4 1c-1-3-3-4.500-5.500-4.500 1.500 2 2.500 4.500 2.800 7.500z', fill: '#C8323F' }),
    h('circle', { cx: 37.6, cy: 19.4, r: 3.2, fill: '#F5FAFF' }),
    h('rect', { x: 10.5, y: 18.6, width: 24, height: 5.4, rx: 2.7, fill: '#F5FAFF' }),
    h('path', { d: 'M12.500 27c0 10 4.500 16 11.500 16s11.500-6 11.500-16c-2 2.500-4.500 3.500-7 3.200-1.500-.2-3-.9-4.500-.9s-3 .7-4.500.9c-2.500.3-5-.7-7-3.200z', fill: '#F5FAFF' }),
    h('path', { d: 'M19.800 26v1.500M28.200 26v1.500', fill: 'none', stroke: '#3B2114', 'stroke-width': 2.1, 'stroke-linecap': 'round' }),
    h('ellipse', { cx: 24, cy: 29.6, rx: 2.1, ry: 1.6, fill: '#E9A98A' }),
    h('path', { d: 'M21.500 34.500c1.600 1.300 3.400 1.300 5 0', fill: 'none', stroke: '#B9C6D8', 'stroke-width': 1.3, 'stroke-linecap': 'round' }));
}

let instance = null;

export function mount(root, { store, exit }) {
  if (instance) unmount(root);
  const cleanups = [];
  const timers = new Set();
  const tweens = new Set();
  const on = (target, type, fn, opts) => { target.addEventListener(type, fn, opts); cleanups.push(() => target.removeEventListener(type, fn, opts)); };
  const every = (ms, fn) => { const id = setInterval(() => { if (!document.hidden) fn(); }, ms); timers.add(id); return id; };
  const later = (ms, fn) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
  const stop = id => { clearTimeout(id); clearInterval(id); timers.delete(id); };

  const ui = { view: 'geral', intro: !reduced(), first: false, query: '', filter: 'todos', noteToasted: false };
  let view = null;      // { el, update(s, t), destroy() }
  let panel = null;     // painel/folha aberto
  let alive = true;
  let seenNote = Math.max(0, ...store.get().notes.map(n => n.id));
  const wide = matchMedia('(min-width: 700px)');

  // ---------- Números com animação curta ----------
  function setNum(node, value, { dec = 0, suffix = '' } = {}) {
    const show = v => { node.textContent = (dec ? dec1(v) : fmt(Math.round(v))) + suffix; };
    if (ui.intro) { node.__v = 0; show(0); return; }
    const from = node.__v;
    if (node.__tw) { if (node.__to === value) return; cancelAnimationFrame(node.__tw.raf); tweens.delete(node.__tw); node.__tw = null; }
    node.__to = value;
    if (from === undefined || from === value || reduced()) { node.__v = value; show(value); return; }
    const t0 = performance.now(), dur = ui.first ? 900 : 520;
    const tw = { raf: 0 };
    const step = now => {
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      node.__v = from + (value - from) * e; show(node.__v);
      if (p < 1) tw.raf = requestAnimationFrame(step);
      else { node.__v = value; show(value); tweens.delete(tw); node.__tw = null; }
    };
    tw.raf = requestAnimationFrame(step); node.__tw = tw; tweens.add(tw);
  }
  const setMeter = (node, v) => node.style.setProperty('--v', String(Math.max(0, Math.min(1, v))));

  // ---------- Peças de interface ----------
  function btn(label, { kind = 'sec', ic, fk, onclick, disabled, small, describedby, cls = '' } = {}) {
    return h('button', { type: 'button', class: `os-btn os-btn-${kind}${small ? ' os-btn-sm' : ''} ${cls}`.trim(), 'data-fk': fk, disabled: !!disabled, 'aria-describedby': describedby, onclick },
      ic && icon(ic), h('span', {}, label));
  }
  const iconBtn = (label, ic, { fk, onclick, cls = '' } = {}) =>
    h('button', { type: 'button', class: `os-iconbtn ${cls}`.trim(), 'aria-label': label, title: label, 'data-fk': fk, onclick }, icon(ic));
  const pill = (text, tone = 'neutro') => h('span', { class: `os-pill os-tone-${tone}` }, h('i', { 'aria-hidden': 'true' }), text);
  function meter(v, tone, label) {
    const m = h('span', { class: `os-meter os-tone-${tone}`, role: 'img', 'aria-label': label }, h('i', {}));
    setMeter(m, v); return m;
  }
  const energyTone = e => e >= 60 ? 'ok' : e >= 30 ? 'ouro' : 'alerta';
  const empty = (ic, title, text) => el('div', 'os-empty', icon(ic), el('b', '', title), el('p', '', text));
  const card = (cls, title, aside, ...kids) => h('section', { class: `os-card ${cls}`.trim() },
    (title || aside) && el('header', 'os-card-head', el('h2', '', title), aside), ...kids);

  // ---------- Avisos dentro do OS ----------
  const toasts = h('div', { class: 'os-toasts', role: 'status', 'aria-live': 'polite' });
  function say(text, kind = 'info', kicker = '') {
    if (!alive) return;
    const ic = { erro: 'alerta', alerta: 'alerta', ok: 'check', ambiente: 'os-polo' }[kind] || 'sino';
    const t = h('div', { class: `os-toast os-toast-${kind}` }, icon(ic), el('div', '', kicker && el('small', '', kicker), el('p', '', text)));
    toasts.prepend(t);
    while (toasts.children.length > (wide.matches ? 3 : 2)) toasts.lastChild.remove();
    later(kind === 'ambiente' ? 5200 : 3600, () => {
      t.classList.add('is-out');
      later(260, () => t.remove());
    });
  }
  // Executa uma ação do store e transforma o resultado em aviso.
  function run(action, okText) {
    ui.noteToasted = false;
    const res = action();
    if (!res.ok) { say(res.error, 'erro'); return res; }
    const text = typeof okText === 'function' ? okText(res) : okText;
    if (text && !ui.noteToasted) say(text, 'ok');
    return res;
  }

  // ---------- Painel lateral / folha ----------
  const layer = el('div', 'os-layer');
  function focusables(node) {
    return [...node.querySelectorAll('button:not([disabled]),a[href],input,select,[tabindex="0"]')].filter(n => n.offsetParent !== null);
  }
  function openPanel({ id, title, kicker = '', kind = 'drawer', render }) {
    const returnTo = panel ? panel.returnTo : document.activeElement;
    if (panel) dropPanel(panel, true);
    const body = el('div', 'os-panel-body');
    const close = iconBtn('Fechar', 'fechar', { onclick: () => closePanel() });
    const titleEl = h('h2', { id: 'os-panel-title' }, title);
    const node = h('section', { class: `os-panel os-panel-${kind}`, role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'os-panel-title', tabindex: '-1', 'data-panel': id },
      el('header', 'os-panel-head', el('div', '', kicker && el('small', '', kicker), titleEl), close), body);
    const scrim = h('div', { class: 'os-scrim', onclick: () => closePanel() });
    node.addEventListener('keydown', e => {
      if (e.key !== 'Tab') return;
      const f = focusables(node); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === node)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    layer.append(scrim, node);
    shell.inert = true;
    const me = { id, node, scrim, body, returnTo, setTitle: t => { titleEl.textContent = t; } };
    me.update = (s, t) => { if (render(body, s, t, me) === false) closePanel(); };
    panel = me;
    me.update(store.get(), totals(store.get()));
    if (panel !== me) return me;
    node.getBoundingClientRect();
    node.classList.add('is-open'); scrim.classList.add('is-open');
    close.focus({ preventScroll: true });
    return me;
  }
  function dropPanel(p, instant) {
    p.node.classList.remove('is-open'); p.scrim.classList.remove('is-open');
    const remove = () => { p.node.remove(); p.scrim.remove(); };
    if (instant || reduced()) remove(); else later(240, remove);
  }
  function closePanel() {
    if (!panel) return;
    const p = panel; panel = null;
    dropPanel(p);
    shell.inert = false;
    const back = p.returnTo?.isConnected ? p.returnTo : (p.returnTo?.dataset?.fk && root.querySelector(`[data-fk="${CSS.escape(p.returnTo.dataset.fk)}"]`)) || main;
    back.focus?.({ preventScroll: true });
  }

  // ---------- Estrutura fixa ----------
  const navButtons = [];
  function navItem(v, variant) {
    const badge = el('em', 'os-badge'); badge.hidden = true;
    const b = h('button', { type: 'button', class: `os-nav-item os-nav-${variant}`, 'data-fk': `nav-${variant}-${v.id}`, onclick: () => go(v.id) },
      icon(v.ic), el('span', '', variant === 'tab' ? v.short : v.label), badge);
    navButtons.push({ id: v.id, b, badge });
    return b;
  }
  const signature = () => el('div', 'os-sign',
    el('p', '', 'Se até o Papai Noel precisou de um sistema para organizar seus pedidos, imagina o que podemos fazer pela sua empresa.'),
    h('a', { class: 'os-sign-link', href: 'https://marcosdevweb.com.br/', target: '_blank', rel: 'noopener' }, el('span', '', 'Conhecer a Marcos Dev'), icon('os-externo')),
    el('small', '', 'Sistema fictício. Projeto conceitual independente da Marcos Dev. Dados ilustrativos.'));
  const brand = () => el('div', 'os-brand', logoMark(), el('div', '', el('b', '', 'North Pole OS'), el('small', '', 'Sistema Integrado de Gestão Natalina')));

  const side = h('aside', { class: 'os-side' },
    brand(),
    h('nav', { class: 'os-nav', 'aria-label': 'Módulos do sistema' }, VIEWS.map(v => navItem(v, 'side'))),
    el('div', 'os-side-foot',
      signature(),
      btn('Restaurar demonstração', { kind: 'ghost', ic: 'repetir', small: true, fk: 'reset-side', onclick: confirmReset })));

  const title = h('h1', { class: 'os-title', tabindex: '-1' });
  const subtitle = el('p', 'os-subtitle');
  const statusText = el('span', '');
  const status = h('div', { class: 'os-status', role: 'status' }, h('i', { 'aria-hidden': 'true' }), statusText);
  const clock = h('time', { class: 'os-clock' });
  const bellBadge = el('em', 'os-badge');
  const bell = h('button', { type: 'button', class: 'os-iconbtn os-bell', 'data-fk': 'bell', onclick: openNotes }, icon('sino'), bellBadge);
  const top = h('header', { class: 'os-top' },
    el('div', 'os-top-mark', logoMark()),
    el('div', 'os-top-titles', el('small', 'os-top-kicker', 'North Pole OS'), title, subtitle),
    status,
    el('div', 'os-top-clock', icon('relogio'), clock, el('small', '', 'Brasília')),
    bell,
    el('div', 'os-profile', santaAvatar(), el('div', '', el('b', '', 'Papai Noel'), el('small', '', 'Diretor de Operações'))),
    h('button', { type: 'button', class: 'os-btn os-btn-sec os-exit', 'data-fk': 'exit', 'aria-label': 'Voltar à vila', onclick: () => exit() }, icon('sair'), el('span', '', 'Voltar à vila')));

  const bannerBtn = btn('Iniciar turno geral', { kind: 'pri', small: true, ic: 'play', fk: 'banner-shift', onclick: () => run(() => store.setAllElves('ativo'), 'Turno iniciado. Ho, ho, ho!') });
  const banner = h('div', { class: 'os-banner', role: 'status' }, icon('os-xicara'), el('p', '', PAUSED_TEXT), bannerBtn);
  banner.hidden = true;
  const main = h('main', { class: 'os-main', tabindex: '-1' });

  const tabMore = h('button', { type: 'button', class: 'os-nav-item os-nav-tab', 'data-fk': 'nav-tab-mais', 'aria-haspopup': 'dialog', onclick: openMore }, icon('os-pontos'), el('span', '', 'Mais'));
  const tabs = h('nav', { class: 'os-tabs', 'aria-label': 'Navegação principal' }, VIEWS.slice(0, 4).map(v => navItem(v, 'tab')), tabMore);

  const shell = el('div', 'os-shell', side, el('div', 'os-col', top, banner, main), tabs);

  // ---------- Visão geral ----------
  function viewGeral() {
    const k = {};
    const num = (key, cls = 'os-num') => (k[key] = el('b', cls));
    const head = (key, label, noteKey) => el('div', 'os-kpi', el('span', 'os-kpi-label', label), num(key), noteKey && (k[noteKey] = el('small', '')));
    const gauge = (key, label, ic, tone) => {
      k[`${key}M`] = h('span', { class: `os-meter os-tone-${tone}`, 'aria-hidden': 'true' }, h('i', {}));
      return el('div', 'os-gauge', el('span', 'os-gauge-label', icon(ic), label), el('div', 'os-gauge-val', num(key, 'os-num-md'), (k[`${key}S`] = el('small', ''))), k[`${key}M`]);
    };

    // Missão
    k.phase = el('span', 'os-mission-phase');
    k.count = el('b', 'os-mission-count');
    k.countNote = el('p', 'os-mission-note');
    k.missionBar = h('span', { class: 'os-meter os-meter-lg os-tone-agua', 'aria-hidden': 'true' }, h('i', {}));
    const mission = h('section', { class: 'os-card os-mission', 'aria-label': 'Status da missão de Natal' },
      el('div', 'os-mission-top', el('span', 'os-kicker', icon('treno'), 'Missão de Natal'), k.phase),
      k.count, k.countNote,
      el('div', 'os-mission-prog',
        el('div', 'os-mission-row', el('span', '', 'Progresso da missão'), num('mission', 'os-num-md')),
        k.missionBar,
        (k.missionSub = el('small', ''))));

    const heads = h('section', { class: 'os-card os-heads', 'aria-label': 'Indicadores principais' },
      head('received', 'Pedidos recebidos', 'receivedN'),
      head('produced', 'Presentes produzidos', 'producedN'),
      head('packed', 'Presentes embalados', 'packedN'),
      head('delivered', 'Entregas realizadas', 'deliveredN'));

    const gauges = h('section', { class: 'os-card os-gauges', 'aria-label': 'Capacidade da operação' },
      gauge('pending', 'Pedidos pendentes', 'relogio', 'ouro'),
      gauge('elves', 'Duendes em atividade', 'duende', 'agua'),
      gauge('reindeer', 'Renas disponíveis', 'rena', 'agua'),
      gauge('capacity', 'Capacidade da fábrica', 'fabrica', 'agua'),
      gauge('magic', 'Nível de magia', 'brilho', 'ouro'),
      gauge('efficiency', 'Eficiência', 'raio', 'ok'));

    // Gráfico de produção por hora
    const W = 600, H = 200, MAXV = 130000;
    const area = h('path', { class: 'os-chart-area', 'vector-effect': 'non-scaling-stroke' });
    const line = h('path', { class: 'os-chart-line', 'vector-effect': 'non-scaling-stroke' });
    const svg = h('svg', { class: 'os-chart-svg', viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' },
      h('defs', {}, h('linearGradient', { id: 'os-grad-area', x1: 0, y1: 0, x2: 0, y2: 1 },
        h('stop', { offset: '0', 'stop-color': '#14B8A6', 'stop-opacity': .34 }), h('stop', { offset: '1', 'stop-color': '#14B8A6', 'stop-opacity': 0 }))),
      [40000, 80000, 120000].map(v => h('line', { class: 'os-chart-grid', x1: 0, x2: W, y1: H - v / MAXV * H, y2: H - v / MAXV * H, 'vector-effect': 'non-scaling-stroke' })),
      area, line);
    const dot = h('i', { class: 'os-chart-dot', 'aria-hidden': 'true' });
    const xs = el('div', 'os-chart-x');
    k.hourNow = el('b', 'os-num-md');
    k.chartDesc = el('p', 'sr');
    const chart = card('os-chart', 'Produção por hora',
      el('div', 'os-chart-now', el('small', '', 'Nesta hora'), k.hourNow),
      k.chartDesc,
      el('div', 'os-chart-plot',
        h('div', { class: 'os-chart-y', 'aria-hidden': 'true' }, el('span', '', '120 mil'), el('span', '', '80 mil'), el('span', '', '40 mil')),
        el('div', 'os-chart-canvas', svg, dot)),
      xs,
      el('p', 'os-foot-note', 'Presentes por hora nas últimas 12 horas. Dados ilustrativos.'));
    function drawChart(s, t) {
      const now = brasilia();
      const pts = [];
      for (let i = 11; i >= 0; i--) {
        const hr = (now.hour - i + 24) % 24;
        pts.push({ hr, v: Math.round(96 + 22 * Math.sin(hr * 0.9) + 9 * Math.cos(hr * 2.3)) * 1000 });
      }
      pts[11].v = 58000 + (t.produced % 10000);
      const X = i => i * W / 11, Y = v => H - Math.min(v, MAXV) / MAXV * H;
      let d = `M0 ${Y(pts[0].v).toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const mx = ((X(i - 1) + X(i)) / 2).toFixed(1);
        d += `C${mx} ${Y(pts[i - 1].v).toFixed(1)} ${mx} ${Y(pts[i].v).toFixed(1)} ${X(i).toFixed(1)} ${Y(pts[i].v).toFixed(1)}`;
      }
      line.setAttribute('d', d);
      area.setAttribute('d', `${d}L${W} ${H}L0 ${H}Z`);
      dot.style.top = `${Y(pts[11].v) / H * 100}%`;
      setNum(k.hourNow, pts[11].v);
      if (xs.dataset.hour !== String(now.hour)) {
        xs.dataset.hour = String(now.hour);
        xs.replaceChildren(...pts.map(p => el('span', '', `${p.hr}h`)));
      }
      k.chartDesc.textContent = `Produção das últimas 12 horas, entre ${fmt(Math.min(...pts.map(p => p.v)))} e ${fmt(Math.max(...pts.map(p => p.v)))} presentes por hora. Nesta hora: ${fmt(pts[11].v)}.`;
    }

    const cats = el('div', 'os-bars');
    const catCard = card('os-cats', 'Pedidos por categoria', null, cats, el('p', 'os-foot-note', 'Base ilustrativa somada aos pedidos da lista.'));
    const catRows = {};
    function drawCats(s, t) {
      const count = {};
      s.orders.forEach(o => { const c = giftById(o.gift).cat; count[c] = (count[c] || 0) + 1; });
      const names = [...new Set(GIFTS.map(g => g.cat))];
      const fixed = Object.values(CAT_BASE).reduce((a, b) => a + b, 0);
      const data = names.map(name => ({ name, v: (CAT_BASE[name] ?? Math.max(0, s.base.received - fixed)) + (count[name] || 0) }));
      const max = Math.max(...data.map(d => d.v));
      data.forEach(d => {
        let r = catRows[d.name];
        if (!r) {
          r = catRows[d.name] = { n: el('b', 'os-num-sm'), p: el('small', ''), m: h('span', { class: 'os-meter os-tone-agua', 'aria-hidden': 'true' }, h('i', {})) };
          cats.append(el('div', 'os-bar', el('span', 'os-bar-label', d.name), el('span', 'os-bar-val', r.n, r.p), r.m));
        }
        setNum(r.n, d.v); r.p.textContent = `${dec1(100 * d.v / t.received)}%`; setMeter(r.m, d.v / max);
      });
    }

    // Funil
    const FUNNEL = [
      ['received', 'Recebidos', null],
      ['produced', 'Produzidos', ['inProduction', 'em produção']],
      ['packed', 'Embalados', ['awaitingPack', 'aguardando embalagem']],
      ['dispatched', 'Despachados', ['ready', 'prontos para despacho']],
      ['delivered', 'Entregues', ['inTransit', 'em trânsito']]
    ];
    const fRefs = {};
    const funnel = card('os-funnel', 'Funil das etapas', null, h('ol', { class: 'os-funnel-list' }, FUNNEL.map(([key, label, gap], i) => {
      const r = fRefs[key] = { n: el('b', 'os-num-sm'), m: h('span', { class: `os-meter os-meter-lg os-tone-${i === 4 ? 'ok' : 'agua'}`, 'aria-hidden': 'true' }, h('i', {})), g: gap && el('b', '') };
      return el('li', '',
        gap && el('div', 'os-funnel-gap', icon('os-chevron'), r.g, ` ${gap[1]}`),
        el('div', 'os-funnel-row', el('span', '', label), r.n), r.m);
    })));

    const alerts = h('ul', { class: 'os-list' });
    const alertCount = el('span', 'os-count');
    const alertCard = card('os-alerts', 'Alertas operacionais', alertCount, alerts);
    function drawAlerts(s) {
      const rows = [];
      lowStock(s).forEach(it => {
        const st = stockStatus(it);
        rows.push({ tone: STATUS_TONE[st], ic: 'caixa', text: `${it.name}: ${fmt(it.qty)} em estoque (mínimo ${fmt(it.min)}).`, to: 'estoque', cta: 'Ver estoque', key: `st-${it.id}` });
      });
      const paused = s.elves.filter(e => e.status !== 'ativo');
      if (paused.length) rows.push({ tone: paused.length === s.elves.length ? 'alerta' : 'ouro', ic: 'os-xicara', to: 'duendes', cta: 'Ver duendes', key: 'elves',
        text: paused.length === s.elves.length ? 'Todos os duendes estão no intervalo do chocolate quente.' : `${paused.length} ${paused.length === 1 ? 'duende em pausa' : 'duendes em pausa'}: ${paused.map(e => e.name).join(', ')}.` });
      s.reindeer.filter(r => r.energy < 40).forEach(r => rows.push({ tone: r.energy < 20 ? 'alerta' : 'ouro', ic: 'rena', to: 'renas', cta: 'Ver renas', key: `re-${r.id}`, text: `${r.name} está com ${r.energy}% de energia. Precisa de cenouras.` }));
      alertCount.textContent = rows.length ? String(rows.length) : '';
      alertCount.hidden = !rows.length;
      alerts.replaceChildren(...(rows.length ? rows.map(r => h('li', { class: `os-alert os-tone-${r.tone}` }, icon(r.ic), el('p', '', r.text),
        h('button', { type: 'button', class: 'os-link', 'data-fk': `alert-${r.key}`, onclick: () => go(r.to) }, r.cta)))
        : [el('li', 'os-list-empty', icon('check'), 'Tudo em ordem. Até o Noel estranhou.')]));
    }

    const feed = h('ul', { class: 'os-list os-feed' });
    const feedCard = card('os-activity', 'Atividades recentes', null, feed);
    function drawFeed(s) {
      feed.replaceChildren(...(s.log.length ? s.log.slice(0, 8).map(l => h('li', { class: `os-feed-item os-tone-${l.kind === 'alerta' ? 'ouro' : l.kind === 'ok' ? 'ok' : 'neutro'}` }, h('i', { 'aria-hidden': 'true' }), el('p', '', l.text)))
        : [el('li', 'os-list-empty', 'Nada aconteceu ainda. Estranho para um dia 24.')]));
    }

    function tick() {
      const c = christmas();
      if (c.phase === 'natal') {
        k.phase.textContent = 'Concluída'; k.phase.dataset.tone = 'ok';
        k.count.textContent = 'Feliz Natal!'; k.countNote.textContent = 'Missão cumprida. As renas já estão de folga.';
      } else if (c.phase === 'missao') {
        k.phase.textContent = 'Em andamento'; k.phase.dataset.tone = 'agua';
        k.count.textContent = countdownText(Math.max(0, c.remaining)); k.countNote.textContent = 'até a meia-noite. O trenó já está no ar.';
      } else {
        k.phase.textContent = 'Contagem regressiva'; k.phase.dataset.tone = 'ouro';
        k.count.textContent = countdownText(Math.max(0, c.remaining)); k.countNote.textContent = `para o Natal de ${c.year}.`;
      }
    }
    const ticker = every(1000, tick);
    tick();

    const node = el('div', 'os-view os-geral', mission, heads, gauges, chart, catCard, funnel, alertCard, feedCard);
    return {
      el: node,
      update(s, t) {
        setNum(k.received, t.received); setNum(k.produced, t.produced); setNum(k.packed, t.packed); setNum(k.delivered, t.delivered);
        k.receivedN.textContent = `${fmt(s.orders.length)} na lista de acompanhamento`;
        k.producedN.textContent = `${fmt(t.inProduction)} na fila da fábrica`;
        k.packedN.textContent = `${fmt(t.awaitingPack)} aguardando embalagem`;
        k.deliveredN.textContent = `${fmt(t.inTransit)} em trânsito agora`;
        setNum(k.mission, t.mission, { dec: 1, suffix: '%' }); setMeter(k.missionBar, t.mission / 100);
        k.missionSub.textContent = `${fmt(t.delivered)} de ${fmt(t.received)} presentes entregues`;
        setNum(k.pending, t.pending); k.pendingS.textContent = 'a entregar'; setMeter(k.pendingM, t.pending / t.received);
        setNum(k.elves, t.elvesActive); k.elvesS.textContent = `de ${fmt(t.teamTotal)}`; setMeter(k.elvesM, t.elvesActive / t.teamTotal);
        setNum(k.reindeer, t.reindeerAvailable); k.reindeerS.textContent = `de ${t.reindeerTotal}`; setMeter(k.reindeerM, t.reindeerAvailable / t.reindeerTotal);
        setNum(k.capacity, t.capacity, { suffix: '%' }); k.capacityS.textContent = t.capacity ? 'em uso' : 'linha parada'; setMeter(k.capacityM, t.capacity / 100);
        setNum(k.magic, t.magic, { suffix: '%' }); k.magicS.textContent = 'média das renas'; setMeter(k.magicM, t.magic / 100);
        setNum(k.efficiency, t.efficiency, { dec: 1, suffix: '%' }); k.efficiencyS.textContent = t.efficiency >= 95 ? 'excelente' : t.efficiency >= 60 ? 'atenção' : 'crítica'; setMeter(k.efficiencyM, t.efficiency / 100);
        FUNNEL.forEach(([key, , gap]) => { const r = fRefs[key]; setNum(r.n, t[key]); setMeter(r.m, t[key] / t.received); if (gap) setNum(r.g, t[gap[0]]); });
        drawChart(s, t); drawCats(s, t); drawAlerts(s); drawFeed(s);
      },
      destroy() { stop(ticker); }
    };
  }

  // ---------- Pedidos ----------
  const elfName = (s, id) => s.elves.find(e => e.id === id)?.name || 'Sem responsável';
  function viewPedidos() {
    const list = h('ul', { class: 'os-orders' });
    const count = el('p', 'os-count-text');
    const search = h('input', { type: 'search', class: 'os-input', id: 'os-order-search', placeholder: 'Buscar pedido, cidade ou presente', autocomplete: 'off', enterkeyhint: 'search', 'aria-label': 'Buscar pedidos' });
    search.value = ui.query;
    search.addEventListener('input', () => { ui.query = search.value; draw(store.get()); });
    const filter = h('select', { class: 'os-select', 'aria-label': 'Filtrar por status' },
      h('option', { value: 'todos' }, 'Todos os status'), STAGES.map(st => h('option', { value: st }, STAGE_LABEL[st])));
    filter.value = ui.filter;
    filter.addEventListener('change', () => { ui.filter = filter.value; draw(store.get()); });
    const headRow = h('div', { class: 'os-orders-head', 'aria-hidden': 'true' }, ['Pedido', 'Para', 'Presente', 'Prioridade', 'Status', 'Responsável', ''].map(t => el('span', '', t)));

    function draw(s) {
      const q = plain(ui.query.trim());
      const rows = s.orders.filter(o => {
        if (ui.filter !== 'todos' && o.stage !== ui.filter) return false;
        if (!q) return true;
        return plain(`${o.id} ${o.nick} ${o.city} ${giftById(o.gift).name} ${elfName(s, o.elf)} ${STAGE_LABEL[o.stage]}`).includes(q);
      });
      count.textContent = rows.length === s.orders.length ? `${rows.length} pedidos em acompanhamento` : `${rows.length} de ${s.orders.length} pedidos`;
      headRow.hidden = !rows.length;
      list.replaceChildren(...(rows.length ? rows.map(o => el('li', '', h('button', { type: 'button', class: 'os-order', 'data-fk': `ord-${o.id}`, onclick: () => openOrder(o.id) },
        el('span', 'os-order-id', `#${o.id}`, o.origin === 'vila' && el('em', 'os-tag', 'Veio da vila')),
        el('span', 'os-order-who', el('b', '', o.nick), el('small', '', o.city)),
        el('span', 'os-order-gift', giftById(o.gift).name),
        h('span', { class: `os-prio os-prio-${o.priority}` }, el('span', 'sr', 'Prioridade '), PRIORITY[o.priority] || o.priority),
        el('span', 'os-order-stage', pill(STAGE_LABEL[o.stage], STAGE_TONE[o.stage])),
        el('span', 'os-order-elf', el('span', 'sr', 'Responsável: '), elfName(s, o.elf)),
        icon('os-chevron', 'os-order-go'))))
        : [el('li', '', empty('busca', 'Nenhum pedido encontrado', 'Nem o Noel achou. Tente outro termo ou limpe o filtro.'))]));
    }
    const node = el('div', 'os-view os-pedidos',
      el('div', 'os-toolbar', h('label', { class: 'os-search' }, icon('busca'), search), filter),
      count, h('section', { class: 'os-card os-table', 'aria-label': 'Lista de pedidos' }, headRow, list));
    return { el: node, update: s => draw(s) };
  }
  function openOrder(id) {
    openPanel({
      id: `order-${id}`, kicker: 'Pedido', title: `#${id}`,
      render(body, s) {
        const o = s.orders.find(x => x.id === id);
        if (!o) return false;
        const gift = giftById(o.gift), cur = STAGES.indexOf(o.stage);
        const action = STAGE_ACTION[o.stage];
        const check = action ? store.canAdvance(id) : null;
        const next = STAGES[cur + 1];
        body.replaceChildren(
          el('div', 'os-detail-top', pill(STAGE_LABEL[o.stage], STAGE_TONE[o.stage]), o.origin === 'vila' && el('em', 'os-tag', 'Veio da vila')),
          h('dl', { class: 'os-dl' },
            el('div', '', el('dt', '', 'Para'), el('dd', '', o.nick)),
            el('div', '', el('dt', '', 'Cidade'), el('dd', '', o.city)),
            el('div', '', el('dt', '', 'Presente'), el('dd', '', gift.name)),
            el('div', '', el('dt', '', 'Categoria'), el('dd', '', gift.cat)),
            el('div', '', el('dt', '', 'Prioridade'), el('dd', '', h('span', { class: `os-prio os-prio-${o.priority}` }, PRIORITY[o.priority] || o.priority))),
            el('div', '', el('dt', '', 'Responsável'), el('dd', '', elfName(s, o.elf)))),
          el('h3', 'os-h3', 'Linha do tempo'),
          h('ol', { class: 'os-timeline' }, STAGES.map((st, i) => {
            const state = i < cur || o.stage === 'entregue' ? 'feito' : i === cur ? 'atual' : 'depois';
            return h('li', { class: `os-step os-step-${state}`, 'aria-current': state === 'atual' ? 'step' : null },
              h('i', { 'aria-hidden': 'true' }, state === 'feito' && icon('check')),
              el('span', '', STAGE_LABEL[st]),
              el('small', '', state === 'feito' ? 'Concluída' : state === 'atual' ? 'Etapa atual' : 'A fazer'));
          })),
          action
            ? el('div', 'os-detail-action',
                btn(action, { kind: 'pri', ic: check.ok ? 'os-avancar' : 'trava', fk: `adv-${id}`, disabled: !check.ok, describedby: 'os-adv-why',
                  onclick: () => run(() => store.advanceOrder(id), r => `Pedido #${id}: ${STAGE_LABEL[r.order.stage].toLowerCase()}.`) }),
                h('p', { class: `os-why${check.ok ? '' : ' is-blocked'}`, id: 'os-adv-why' }, !check.ok && icon('alerta'), check.ok ? `Próxima etapa: ${STAGE_LABEL[next]}.` : check.error))
            : el('div', 'os-detail-done', icon('check'), el('p', '', `Entregue em ${o.city}. Mais um sorriso garantido.`)));
      }
    });
  }

  // ---------- Estoque ----------
  function viewEstoque() {
    const alertBox = el('div', 'os-stock-alert');
    const groups = el('div', 'os-stock-groups');
    function draw(s) {
      const low = lowStock(s);
      alertBox.hidden = !low.length;
      alertBox.replaceChildren(icon('alerta'), el('div', '', el('b', '', low.length === 1 ? '1 item abaixo do mínimo' : `${low.length} itens abaixo do mínimo`), el('p', '', low.map(i => i.name).join(' · '))));
      const cats = [...new Set(Object.values(s.stock).map(i => i.cat))];
      groups.replaceChildren(...cats.map(cat => h('section', { class: 'os-card os-table', 'aria-label': cat },
        el('header', 'os-card-head', el('h2', '', cat), el('span', 'os-count-text', `${Object.values(s.stock).filter(i => i.cat === cat).length} itens`)),
        h('div', { class: 'os-stock-head', 'aria-hidden': 'true' }, ['Item', 'Quantidade', 'Mínimo', 'Consumo', 'Nível', 'Situação', ''].map(t => el('span', '', t))),
        h('ul', { class: 'os-stock' }, Object.entries(s.stock).filter(([, it]) => it.cat === cat).map(([id, it]) => {
          const st = stockStatus(it), toy = it.kind === 'toy', lot = toy ? BATCH.toy : (BATCH[id] || BATCH.material);
          return h('li', { class: `os-stock-row${st === 'ok' ? '' : ' is-low'}` },
            el('span', 'os-stock-name', el('b', '', it.name), el('small', '', `${toy ? 'Produção própria' : 'Reposição'} · lote de ${fmt(lot)}`)),
            el('span', 'os-stock-qty', el('small', '', 'Quantidade'), el('b', 'os-num-sm', fmt(it.qty))),
            el('span', 'os-stock-min', el('small', '', 'Mínimo'), el('span', '', fmt(it.min))),
            el('span', 'os-stock-use', el('small', '', 'Consumo'), el('span', '', `${fmt(it.use)}/h`)),
            h('span', { class: 'os-stock-level' }, h('span', { class: `os-meter os-meter-min os-tone-${STATUS_TONE[st]}`, role: 'img', 'aria-label': `Nível: ${Math.round(100 * it.qty / it.min)}% do mínimo`, style: { '--v': String(Math.min(1, it.qty / (it.min * 4))) } }, h('i', {}))),
            el('span', 'os-stock-status', pill(STATUS_LABEL[st], STATUS_TONE[st])),
            el('span', 'os-stock-actions',
              toy
                ? btn('Produzir lote', { small: true, kind: st === 'ok' ? 'sec' : 'pri', ic: 'engrenagem', fk: `lot-${id}`, onclick: () => run(() => store.produceBatch(id), r => `+${fmt(r.added)} ${it.name.toLowerCase()} produzidos.`) })
                : btn('Repor estoque', { small: true, kind: st === 'ok' ? 'sec' : 'pri', ic: 'mais', fk: `rst-${id}`, onclick: () => run(() => store.restock(id), r => `+${fmt(r.added)} ${it.name.toLowerCase()} no estoque.`) }),
              iconBtn(`Movimentações de ${it.name}`, 'os-historico', { fk: `mov-${id}`, onclick: () => openMoves(id) })));
        })))));
    }
    return { el: el('div', 'os-view os-estoque', alertBox, groups), update: s => draw(s) };
  }
  function openMoves(id) {
    openPanel({
      id: `moves-${id}`, kicker: 'Movimentações', title: store.get().stock[id]?.name || 'Item',
      render(body, s) {
        const it = s.stock[id];
        if (!it) return false;
        const moves = s.moves.filter(m => m.item === id);
        body.replaceChildren(
          el('div', 'os-moves-sum', el('div', '', el('small', '', 'Em estoque'), el('b', 'os-num-md', fmt(it.qty))), el('div', '', el('small', '', 'Mínimo'), el('b', 'os-num-md', fmt(it.min))), el('div', '', el('small', '', 'Consumo'), el('b', 'os-num-md', `${fmt(it.use)}/h`))),
          moves.length
            ? h('ul', { class: 'os-list os-moves' }, moves.map(m => el('li', '', h('b', { class: `os-num-sm ${m.delta >= 0 ? 'is-in' : 'is-out'}` }, `${m.delta >= 0 ? '+' : '−'}${fmt(Math.abs(m.delta))}`), el('span', '', m.why))))
            : empty('os-historico', 'Nenhuma movimentação ainda', 'Este estoque está quietinho. Reponha, produza ou embale um pedido para ver o histórico.'));
      }
    });
  }

  // ---------- Duendes ----------
  function viewDuendes() {
    const sum = el('p', 'os-team-sum');
    const startAll = btn('Iniciar turno geral', { kind: 'pri', ic: 'play', fk: 'all-on', onclick: () => run(() => store.setAllElves('ativo'), 'Turno iniciado. Ho, ho, ho!') });
    const pauseAll = btn('Intervalo geral', { ic: 'os-xicara', fk: 'all-off', onclick: () => run(() => store.setAllElves('pausa')) });
    const grid = h('ul', { class: 'os-people' });
    function draw(s, t) {
      const active = s.elves.filter(e => e.status === 'ativo').length;
      sum.replaceChildren(el('b', '', `${active} de ${s.elves.length}`), ' líderes em serviço · ', el('b', '', fmt(t.elvesActive)), ` de ${fmt(t.teamTotal)} duendes em atividade · `, el('b', '', fmt(s.stock.biscoitos.qty)), ' biscoitos na cantina');
      startAll.disabled = active === s.elves.length;
      pauseAll.disabled = active === 0;
      grid.replaceChildren(...s.elves.map(e => {
        const on = e.status === 'ativo', star = s.employee === e.id;
        const sector = h('select', { class: 'os-select os-select-sm', 'aria-label': `Setor de ${e.name}`, 'data-fk': `sec-${e.id}` }, SECTORS.map(x => h('option', { value: x }, x)));
        sector.value = e.sector;
        sector.addEventListener('change', () => run(() => store.moveElf(e.id, sector.value), `${e.name} agora trabalha em ${sector.value}.`));
        return h('li', { class: `os-person${star ? ' is-star' : ''}${on ? '' : ' is-paused'}` },
          star && el('span', 'os-ribbon', icon('estrela'), 'Funcionário do mês'),
          el('div', 'os-person-head', elfAvatar(e), el('div', '', el('b', '', e.name), el('small', '', e.role)), pill(on ? 'Em serviço' : 'Em pausa', on ? 'ok' : 'ouro')),
          h('dl', { class: 'os-stats' },
            el('div', '', el('dt', '', 'Equipe'), el('dd', '', fmt(e.team))),
            el('div', '', el('dt', '', 'Produtividade'), el('dd', '', `${e.productivity}%`)),
            el('div', '', el('dt', '', 'Tarefas'), el('dd', '', fmt(e.done)))),
          el('div', 'os-energy', el('span', '', 'Energia'), meter(e.energy / 100, energyTone(e.energy), `Energia: ${e.energy}%`), el('b', '', `${e.energy}%`)),
          h('label', { class: 'os-field' }, el('span', '', 'Setor'), sector),
          el('div', 'os-person-actions',
            btn(on ? 'Pausar' : 'Retomar', { small: true, kind: on ? 'sec' : 'pri', ic: on ? 'pausa' : 'play', fk: `tog-${e.id}`, onclick: () => run(() => store.toggleElf(e.id)) }),
            btn('Dar biscoito', { small: true, ic: 'biscoito', fk: `cook-${e.id}`, onclick: () => run(() => store.giveCookie(e.id), `${e.name} ganhou um biscoito. Energia renovada.`) }),
            h('button', { type: 'button', class: `os-iconbtn os-star${star ? ' is-on' : ''}`, 'aria-label': star ? `${e.name} é o funcionário do mês` : `Eleger ${e.name} funcionário do mês`, 'aria-pressed': String(star), title: 'Funcionário do mês', 'data-fk': `star-${e.id}`,
              onclick: () => { if (!star) run(() => store.setEmployee(e.id)); } }, icon('estrela'))));
      }));
    }
    return { el: el('div', 'os-view os-duendes', el('div', 'os-teambar', sum, el('div', 'os-teambar-actions', startAll, pauseAll)), grid), update: draw };
  }

  // ---------- Produção ----------
  function viewProducao() {
    const beltTrack = el('div', 'os-belt-track');
    for (let i = 0; i < 12; i++) beltTrack.append(h('i', { class: `os-crate os-crate-${i % 4}` }, icon(i % 3 === 0 ? 'presente' : 'caixa')));
    const belt = h('div', { class: 'os-belt', 'aria-hidden': 'true' }, beltTrack, el('div', 'os-belt-rollers'));
    const beltState = el('span', 'os-belt-state');
    const stations = h('ol', { class: 'os-stations' });
    const actions = h('ul', { class: 'os-next' });
    const STEPS = [
      { stage: 'recebido', label: 'Produzir próximo pedido', done: 'entrou em produção' },
      { stage: 'producao', label: 'Concluir produção do próximo', done: 'aprovado na qualidade' },
      { stage: 'aguardando', label: 'Embalar próximo', done: 'embalado' },
      { stage: 'embalado', label: 'Liberar próximo para despacho', done: 'liberado para despacho' },
      { stage: 'pronto', label: 'Despachar próximo', done: 'despachado no trenó' }
    ];
    // Primeiro da fila: prioridade mais alta, depois o mais antigo.
    const rank = { urgente: 0, alta: 1, normal: 2 };
    const nextOf = (s, stage) => s.orders.filter(o => o.stage === stage).sort((a, b) => (rank[a.priority] ?? 2) - (rank[b.priority] ?? 2) || a.id - b.id)[0];
    function draw(s, t) {
      const paused = s.elves.every(e => e.status !== 'ativo');
      const inList = st => s.orders.filter(o => o.stage === st).length;
      const low = lowStock(s).length, items = Object.keys(s.stock).length;
      belt.classList.toggle('is-stopped', paused);
      beltState.textContent = paused ? 'Esteira parada' : 'Esteira em movimento';
      beltState.dataset.tone = paused ? 'alerta' : 'ok';
      const data = [
        ['Pedido recebido', 'carta', inList('recebido'), 'na fila da lista', `${fmt(t.received)} recebidos no total`],
        ['Separação de materiais', 'caixa', items - low, `de ${items} itens em dia`, low ? `${low} abaixo do mínimo` : 'Nada em falta', low ? 'ouro' : ''],
        ['Fabricação', 'engrenagem', inList('producao'), 'em fabricação na lista', `${fmt(t.inProduction)} na fila geral`],
        ['Controle de qualidade', 'check', t.produced, 'aprovados', `Eficiência de ${dec1(t.efficiency)}%`],
        ['Embalagem', 'presente', inList('aguardando'), 'aguardando na lista', `${fmt(t.awaitingPack)} na fila geral`],
        ['Expedição', 'treno', inList('embalado') + inList('pronto'), 'prontos na lista', `${fmt(t.ready)} aguardando o trenó`]
      ];
      stations.replaceChildren(...data.map(([label, ic, n, unit, sub, tone], i) => h('li', { class: `os-station${paused ? ' is-stopped' : ''}` },
        el('span', 'os-station-n', String(i + 1)), icon(ic),
        el('h3', '', label),
        el('p', 'os-station-val', el('b', 'os-num-md', fmt(n)), el('span', '', unit)),
        h('small', { class: tone ? `os-tone-${tone}` : '' }, sub))));
      actions.replaceChildren(...STEPS.map(step => {
        const o = nextOf(s, step.stage);
        const check = o ? store.canAdvance(o.id) : { ok: false, error: 'Nenhum pedido aguardando esta etapa.' };
        const whyId = `os-why-${step.stage}`;
        return el('li', `os-next-row${check.ok ? '' : ' is-blocked'}`,
          el('div', 'os-next-info',
            el('b', '', o ? `#${o.id} · ${giftById(o.gift).name}` : 'Fila vazia'),
            h('p', { id: whyId, class: 'os-why' + (o && !check.ok ? ' is-blocked' : '') }, o && !check.ok && icon('alerta'), check.ok ? `${o.nick}, ${o.city} · prioridade ${(PRIORITY[o.priority] || '').toLowerCase()}` : check.error)),
          btn(step.label, { kind: check.ok ? 'pri' : 'sec', ic: check.ok ? 'os-avancar' : 'trava', fk: `next-${step.stage}`, disabled: !check.ok, describedby: whyId,
            onclick: () => run(() => store.advanceOrder(o.id), `Pedido #${o.id} ${step.done}.`) }));
      }));
    }
    const node = el('div', 'os-view os-producao',
      card('os-line', 'Linha de produção', beltState, belt, stations),
      card('os-nextcard', 'Próximas ações', null, actions));
    return { el: node, update: draw };
  }

  // ---------- Logística ----------
  function routeLayout(cols) {
    const big = cols === 5;
    const W = big ? 1000 : 360, padX = big ? 110 : 62, topY = big ? 64 : 40, gapY = big ? 150 : 88;
    const rows = Math.ceil(ROUTE.length / cols);
    const H = topY + (rows - 1) * gapY + (big ? 76 : 52);
    const stepX = (W - 2 * padX) / (cols - 1);
    const pts = ROUTE.map((_, i) => {
      const r = Math.floor(i / cols), c = i % cols;
      return { x: r % 2 === 0 ? padX + c * stepX : W - padX - c * stepX, y: topY + r * gapY };
    });
    const path = n => {
      let d = `M${pts[0].x} ${pts[0].y}`;
      for (let i = 1; i <= n; i++) {
        const a = pts[i - 1], b = pts[i];
        if (a.y === b.y) d += `L${b.x} ${b.y}`;
        else { const r = (b.y - a.y) / 2; d += `A${r} ${r} 0 0 ${Math.floor((i - 1) / cols) % 2 === 0 ? 1 : 0} ${b.x} ${b.y}`; }
      }
      return d;
    };
    return { W, H, pts, path, big };
  }
  function viewLogistica() {
    const L = routeLayout(wide.matches ? 5 : 3), z = L.big ? 1.5 : 1;
    const done = h('path', { class: 'os-route-done' });
    const dots = ROUTE.map((_, i) => h('circle', { class: 'os-route-dot', cx: L.pts[i].x, cy: L.pts[i].y, r: 6 * z }));
    const sleighBob = h('g', { class: 'os-sleigh-bob' },
      h('circle', { class: 'os-sleigh-ring', r: 19 * z }),
      h('circle', { class: 'os-sleigh-disc', r: 15 * z }),
      h('g', { transform: `translate(${-9.6 * z} ${-9.8 * z}) scale(${.8 * z})` }, h('path', { class: 'os-sleigh-ic', d: 'M3 8v5a3 3 0 0 0 3 3h9a4 4 0 0 0 4-4V8M3 8h3.5l2 4H15M5 20h13a3 3 0 0 0 3-3M8 16v4M15 16v4' })));
    const sleigh = h('g', { class: 'os-sleigh' }, sleighBob);
    const svg = h('svg', { class: `os-route-svg${L.big ? ' is-big' : ''}`, viewBox: `0 0 ${L.W} ${L.H}`, 'aria-hidden': 'true', focusable: 'false' },
      h('path', { class: 'os-route-line', d: L.path(ROUTE.length - 1) }), done, dots, sleigh);
    const labels = ROUTE.map((name, i) => h('span', { class: 'os-route-label', style: { left: `${L.pts[i].x / L.W * 100}%`, top: `${(L.pts[i].y + (L.big ? 26 : 15)) / L.H * 100}%` } }, name));
    const mapDesc = el('p', 'sr');
    const map = el('div', 'os-route-map', svg, h('div', { class: 'os-route-labels', 'aria-hidden': 'true' }, labels), mapDesc);
    const routeState = el('span', 'os-belt-state');
    const k = { next: el('b', 'os-num-md'), nextS: el('small', ''), speed: el('b', 'os-num-md'), pend: el('b', 'os-num-md'), done: el('b', 'os-num-md'), deer: el('b', 'os-num-md'), deerS: el('small', '') };
    const stat = (label, ic, ...kids) => el('div', 'os-stat', el('span', 'os-gauge-label', icon(ic), label), ...kids);
    const stats = el('div', 'os-route-stats',
      stat('Próxima parada', 'mapa', k.next, k.nextS),
      stat('Velocidade', 'raio', el('div', 'os-gauge-val', k.speed, el('small', '', 'km/s, ilustrativa'))),
      stat('Entregas pendentes', 'relogio', k.pend, el('small', '', 'em trânsito agora')),
      stat('Entregas concluídas', 'check', k.done, el('small', '', 'desde a decolagem')),
      stat('Condição das renas', 'rena', k.deer, k.deerS, h('button', { type: 'button', class: 'os-link', 'data-fk': 'to-renas', onclick: () => go('renas') }, 'Ver renas')));
    const controls = el('div', 'os-route-actions');
    const dest = h('ul', { class: 'os-list' });
    function draw(s, t) {
      const stopI = Math.min(s.route.stop, ROUTE.length - 1), st = s.route.status;
      const flying = st === 'em-rota';
      done.setAttribute('d', L.path(stopI));
      sleigh.style.transform = `translate(${L.pts[stopI].x}px, ${L.pts[stopI].y}px)`;
      sleigh.classList.toggle('is-flying', flying);
      dots.forEach((d, i) => d.setAttribute('class', `os-route-dot${i < stopI ? ' is-done' : i === stopI ? ' is-here' : ''}`));
      labels.forEach((l, i) => l.classList.toggle('is-here', i === stopI));
      const nextStop = ROUTE[stopI + 1];
      routeState.textContent = st === 'em-rota' ? 'Em rota' : st === 'pausado' ? 'Rota pausada' : 'Trenó no hangar';
      routeState.dataset.tone = st === 'em-rota' ? 'ok' : st === 'pausado' ? 'alerta' : 'ouro';
      mapDesc.textContent = `Rota com ${ROUTE.length} paradas. Posição atual: ${ROUTE[stopI]}. ${nextStop ? `Próxima parada: ${nextStop}.` : 'Última parada alcançada.'}`;
      k.next.textContent = nextStop || 'Fim da rota';
      k.nextS.textContent = `Agora em ${ROUTE[stopI]} · parada ${stopI + 1} de ${ROUTE.length}`;
      const avail = s.reindeer.filter(r => r.ready && r.energy >= 20);
      setNum(k.speed, flying && avail.length ? Math.round(avail.reduce((n, r) => n + r.speed, 0) / avail.length * 12.84) : 0);
      setNum(k.pend, t.inTransit); setNum(k.done, t.delivered);
      k.deer.textContent = `${t.reindeerAvailable} de ${t.reindeerTotal}`;
      k.deerS.textContent = `prontas para voo · magia em ${t.magic}%`;

      const transit = s.orders.filter(o => o.stage === 'transito').sort((a, b) => ROUTE.indexOf(a.city) - ROUTE.indexOf(b.city))[0];
      controls.replaceChildren(
        flying
          ? btn('Pausar rota', { ic: 'pausa', fk: 'route-toggle', onclick: () => run(() => store.setRoute('pausado')) })
          : btn(st === 'pausado' ? 'Retomar rota' : 'Iniciar rota', { kind: 'pri', ic: 'play', fk: 'route-toggle', onclick: () => run(() => store.setRoute('em-rota'), 'Trenó no ar. Segurem os gorros.') }),
        btn('Avançar simulação', { kind: flying ? 'pri' : 'sec', ic: 'os-avancar', fk: 'route-adv', disabled: !flying || stopI >= ROUTE.length - 1,
          onclick: () => run(() => store.advanceRoute(), r => r.delivered ? null : `Trenó chegou em ${r.city}.`) }),
        btn(transit ? `Confirmar entrega em ${transit.city}` : 'Confirmar entrega', { ic: 'check', fk: 'route-deliver', disabled: !transit,
          onclick: () => run(() => store.advanceOrder(transit.id)) }),
        btn('Retornar ao Polo Norte', { kind: 'ghost', ic: 'os-polo', fk: 'route-home', disabled: st === 'parado' && stopI === 0,
          onclick: () => run(() => store.returnToPole(), 'Trenó de volta ao Polo Norte.') }));

      const byCity = new Map();
      s.orders.filter(o => o.stage === 'transito' || o.stage === 'pronto').forEach(o => {
        const c = byCity.get(o.city) || { transit: 0, ready: 0 };
        c[o.stage === 'transito' ? 'transit' : 'ready']++; byCity.set(o.city, c);
      });
      dest.replaceChildren(...(byCity.size ? [...byCity].sort((a, b) => ROUTE.indexOf(a[0]) - ROUTE.indexOf(b[0])).map(([city, c]) => {
        const idx = ROUTE.indexOf(city);
        return el('li', 'os-dest', icon('mapa'), el('div', '', el('b', '', city), el('small', '', idx < 0 ? 'Fora da rota principal' : !c.transit ? 'Aguardando despacho no hangar' : idx <= stopI ? 'Trenó já passou: confirme a entrega' : `Parada ${idx + 1} de ${ROUTE.length}`)),
          el('span', 'os-dest-n', c.transit > 0 && pill(`${c.transit} em trânsito`, 'lilas'), c.ready > 0 && pill(`${c.ready} no hangar`, 'ciano')));
      }) : [el('li', 'os-list-empty', icon('check'), 'Nenhuma entrega a caminho. As chaminés agradecem o descanso.')]));
    }
    const node = el('div', 'os-view os-logistica',
      card('os-routecard', 'Rota do trenó', routeState, map, controls),
      h('section', { class: 'os-card os-routestats', 'aria-label': 'Indicadores da rota' }, stats),
      card('os-destcard', 'Pedidos por destino', null, dest));
    return { el: node, update: draw };
  }

  // ---------- Renas ----------
  function viewRenas() {
    const sum = el('p', 'os-team-sum');
    const restock = btn('Repor cenouras', { ic: 'cenoura', fk: 'carrots', onclick: () => run(() => store.restock('cenouras'), r => `+${r.added} cenouras no estábulo.`) });
    const grid = h('ul', { class: 'os-people' });
    function draw(s, t) {
      sum.replaceChildren(el('b', '', `${t.reindeerAvailable} de ${t.reindeerTotal}`), ' renas prontas para voo · magia em ', el('b', '', `${t.magic}%`), ' · ', el('b', '', fmt(s.stock.cenouras.qty)), ' cenouras no estábulo');
      grid.replaceChildren(...s.reindeer.map(r => {
        const avail = r.ready && r.energy >= 20;
        return h('li', { class: `os-person os-deer${avail ? '' : ' is-paused'}` },
          el('div', 'os-person-head', reindeerAvatar(r), el('div', '', el('b', '', r.name), el('small', '', r.trait)), pill(avail ? 'Disponível' : r.ready ? 'Sem energia' : 'Descansando', avail ? 'ok' : r.ready ? 'alerta' : 'ouro')),
          el('p', 'os-quirk', r.quirk),
          h('dl', { class: 'os-stats' },
            el('div', '', el('dt', '', 'Velocidade'), el('dd', '', `${r.speed}%`)),
            el('div', '', el('dt', '', 'Humor'), h('dd', { class: 'os-mood', role: 'img', 'aria-label': `Humor ${r.mood} de 5` }, [1, 2, 3, 4, 5].map(i => h('i', { class: i <= r.mood ? 'is-on' : '' })))),
            el('div', '', el('dt', '', 'Prato favorito'), el('dd', 'os-food', r.food))),
          el('div', 'os-energy', el('span', '', 'Energia'), meter(r.energy / 100, energyTone(r.energy), `Energia: ${r.energy}%`), el('b', '', `${r.energy}%`)),
          el('div', 'os-person-actions',
            btn('Alimentar', { small: true, ic: 'cenoura', fk: `feed-${r.id}`, onclick: () => run(() => store.feedReindeer(r.id), `${r.name} comeu uma cenoura.`) }),
            r.ready
              ? btn('Descansar', { small: true, ic: 'os-lua', fk: `rest-${r.id}`, onclick: () => run(() => store.restReindeer(r.id), `${r.name} foi descansar no estábulo.`) })
              : btn('Preparar para voo', { small: true, kind: 'pri', ic: 'raio', fk: `rest-${r.id}`, onclick: () => run(() => store.prepareReindeer(r.id), `${r.name} está pronta para o voo.`) })));
      }));
    }
    return { el: el('div', 'os-view os-renas', el('div', 'os-teambar', sum, el('div', 'os-teambar-actions', restock)), grid), update: draw };
  }

  const BUILD = { geral: viewGeral, pedidos: viewPedidos, estoque: viewEstoque, duendes: viewDuendes, producao: viewProducao, logistica: viewLogistica, renas: viewRenas };

  // ---------- Notificações, Mais e restauração ----------
  function openNotes() {
    const fresh = new Set(store.get().notes.filter(n => !n.read).map(n => n.id));
    openPanel({
      id: 'notes', kicker: 'Central de avisos', title: 'Notificações',
      render(body, s) {
        body.replaceChildren(s.notes.length
          ? h('ul', { class: 'os-list os-notes' }, s.notes.map(n => h('li', { class: `os-note os-tone-${n.kind === 'alerta' ? 'alerta' : n.kind === 'ok' ? 'ok' : 'agua'}${fresh.has(n.id) ? ' is-new' : ''}` },
              icon(n.kind === 'alerta' ? 'alerta' : n.kind === 'ok' ? 'check' : 'sino'), el('p', '', n.text), fresh.has(n.id) && el('em', 'os-tag', 'Nova'))))
          : empty('sino', 'Nenhuma notificação', 'Silêncio no Polo Norte. Aproveite, dura pouco.'));
      }
    });
    if (fresh.size) store.readNotes();
  }
  function openMore() {
    openPanel({
      id: 'more', kicker: 'North Pole OS', title: 'Mais módulos', kind: 'sheet',
      render(body) {
        body.replaceChildren(
          h('ul', { class: 'os-more' }, VIEWS.filter(v => MORE.includes(v.id)).map(v => el('li', '', h('button', { type: 'button', class: 'os-more-item', 'aria-current': ui.view === v.id ? 'page' : null, onclick: () => { closePanel(); go(v.id); tabMore.focus({ preventScroll: true }); } },
            el('span', 'os-more-ic', icon(v.ic)), el('span', '', el('b', '', v.label), el('small', '', v.sub)), icon('os-chevron'))))),
          btn('Restaurar demonstração', { ic: 'repetir', fk: 'reset-more', cls: 'os-btn-wide', onclick: confirmReset }),
          signature());
      }
    });
  }
  function confirmReset() {
    openPanel({
      id: 'reset', kicker: 'Confirmação', title: 'Restaurar a demonstração?', kind: 'dialog',
      render(body) {
        body.replaceChildren(
          el('p', 'os-confirm-text', 'Pedidos, estoque, duendes, renas e rota voltam ao estado inicial. As descobertas feitas na vila também recomeçam.'),
          el('div', 'os-confirm-actions',
            btn('Cancelar', { onclick: () => closePanel() }),
            btn('Restaurar', { kind: 'danger', ic: 'repetir', fk: 'reset-ok', onclick: () => {
              closePanel();
              const res = store.reset();
              if (res.ok) say('Demonstração restaurada. Tudo como o Noel deixou.', 'ok'); else say(res.error, 'erro');
            } })));
      }
    });
  }

  // ---------- Navegação e atualização ----------
  function go(id) {
    if (!BUILD[id]) return;
    if (view) { view.destroy?.(); }
    ui.view = id;
    const meta = VIEWS.find(v => v.id === id);
    title.textContent = meta.label; subtitle.textContent = meta.sub;
    view = BUILD[id]();
    main.replaceChildren(view.el);
    main.scrollTop = 0;
    refresh();
  }
  function shellUpdate(s, t) {
    const paused = s.elves.every(e => e.status !== 'ativo');
    status.classList.toggle('is-stopped', paused);
    statusText.textContent = paused ? 'Produção interrompida' : 'Operação em andamento';
    banner.hidden = !(paused && PAUSE_BANNER_VIEWS.includes(ui.view));
    const n = unread(s);
    bellBadge.textContent = n > 9 ? '9+' : String(n); bellBadge.hidden = !n;
    bell.setAttribute('aria-label', n ? `Notificações: ${n} ${n === 1 ? 'não lida' : 'não lidas'}` : 'Notificações');
    const open = s.orders.filter(o => o.stage !== 'entregue').length, low = lowStock(s).length, off = s.elves.filter(e => e.status !== 'ativo').length;
    const badges = { pedidos: [open, 'neutro'], estoque: [low, 'alerta'], duendes: [off, 'ouro'] };
    navButtons.forEach(({ id, b, badge }) => {
      if (ui.view === id) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
      const [v, tone] = badges[id] || [0];
      badge.hidden = !v; badge.textContent = v ? String(v) : ''; if (tone) badge.dataset.tone = tone;
    });
    if (MORE.includes(ui.view)) tabMore.setAttribute('aria-current', 'page'); else tabMore.removeAttribute('aria-current');
  }
  function refresh() {
    if (!alive) return;
    const s = store.get(), t = totals(s);
    const active = document.activeElement;
    const key = root.contains(active) ? active.dataset?.fk : null;
    const inPanel = panel && panel.node.contains(active);
    shellUpdate(s, t);
    view?.update(s, t);
    panel?.update(s, t);
    if (key && !root.contains(document.activeElement)) {
      const again = root.querySelector(`[data-fk="${CSS.escape(key)}"]`);
      if (again && !again.disabled) again.focus({ preventScroll: true });
      else (inPanel && panel ? panel.node : main).focus({ preventScroll: true });
    } else if (inPanel && panel && !panel.node.contains(document.activeElement)) panel.node.focus({ preventScroll: true });
    // Avisa de notificações novas sem interromper.
    const maxId = Math.max(0, ...s.notes.map(n => n.id));
    if (maxId < seenNote) seenNote = maxId;
    if (maxId > seenNote) {
      const news = s.notes.filter(n => n.id > seenNote);
      seenNote = maxId;
      // A faixa de produção interrompida já diz o mesmo: não repete em aviso.
      const show = panel?.id === 'notes' ? [] : news.filter(n => !(n.text === PAUSED_TEXT && !banner.hidden)).slice(0, 2);
      show.reverse().forEach(n => say(n.text, n.kind === 'alerta' ? 'alerta' : n.kind === 'ok' ? 'ok' : 'info'));
      if (news.length) ui.noteToasted = true;
    }
  }
  const tickClock = () => { clock.textContent = clockText(); clock.setAttribute('datetime', new Date().toISOString()); };

  // ---------- Abertura ----------
  function boot() {
    const lines = ['Conectando às renas', `Sincronizando ${fmt(totals(store.get()).received)} pedidos`, 'Acordando os duendes', 'Aquecendo o chocolate quente'];
    const skip = h('button', { type: 'button', class: 'os-boot-skip', onclick: () => finish() }, 'Pular');
    const node = h('div', { class: 'os-boot' },
      el('div', 'os-boot-box',
        logoMark('os-boot-logo'),
        el('p', 'os-boot-name', 'North Pole OS'),
        el('p', 'os-boot-sub', 'Sistema Integrado de Gestão Natalina'),
        h('ul', { class: 'os-boot-lines', 'aria-hidden': 'true' }, lines.map((t, i) => h('li', { style: { '--d': `${280 + i * 350}ms` } }, el('span', '', `${t}…`), el('b', '', 'ok')))),
        h('div', { class: 'os-boot-bar', 'aria-hidden': 'true' }, h('i', {})),
        el('p', 'sr', 'Iniciando o North Pole OS.')),
      skip);
    root.append(node);
    shell.inert = true;
    let finished = false;
    const timer = later(1950, () => finish());
    function finish() {
      if (finished) return; finished = true; bootSkip = null;
      stop(timer);
      shell.inert = !!panel;
      node.classList.add('is-done');
      later(300, () => node.remove());
      ui.intro = false; ui.first = true;
      root.classList.add('is-ready');
      refresh();
      ui.first = false;
      if (root.contains(document.activeElement) || document.activeElement === document.body) main.focus({ preventScroll: true });
    }
    bootSkip = finish;
  }

  // ---------- Montagem ----------
  root.replaceChildren(shell, layer, toasts);
  root.classList.remove('is-ready');
  const unsubscribe = store.subscribe(refresh);
  let bootSkip = null;
  on(document, 'keydown', e => {
    if (e.key !== 'Escape' || root.hidden) return;
    if (bootSkip) bootSkip();
    else if (panel) { e.stopPropagation(); closePanel(); }
  });
  on(document, 'visibilitychange', () => { if (!document.hidden) { tickClock(); refresh(); } });
  const onWide = () => { if (ui.view === 'logistica') go('logistica'); };
  wide.addEventListener('change', onWide); cleanups.push(() => wide.removeEventListener('change', onWide));
  every(30000, tickClock); tickClock();
  let ambientAt = Math.floor(Math.random() * AMBIENT.length);
  every(25000, () => { if (!ui.intro) say(AMBIENT[ambientAt++ % AMBIENT.length], 'ambiente', 'Rádio do Polo Norte'); });

  instance = {
    root,
    destroy() {
      alive = false;
      unsubscribe();
      view?.destroy?.();
      timers.forEach(id => { clearTimeout(id); clearInterval(id); }); timers.clear();
      tweens.forEach(tw => cancelAnimationFrame(tw.raf)); tweens.clear();
      cleanups.forEach(fn => fn());
      root.classList.remove('is-ready');
    }
  };

  go('geral');
  if (ui.intro) boot();
  else { root.classList.add('is-ready'); main.focus({ preventScroll: true }); }
}

export function unmount(root) {
  if (!instance) return;
  const mine = instance; instance = null;
  mine.destroy();
  (root || mine.root)?.replaceChildren();
}
