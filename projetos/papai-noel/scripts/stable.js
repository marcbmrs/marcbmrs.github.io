// Estábulo das renas: oito baias, uma ilustração parametrizada por rena e cuidados que
// mudam o estado central (as mesmas renas aparecem na Central do Noel).
import { h, icon, button, registerIcons, loadCss, openScene, toast, burstAt, buzz, reduced, sceneDialog } from './ui.js';

registerIcons({
  'stb-lua': 'M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10zM15 4.500h3.500L15 8h3.500',
  'stb-oculos': 'M3 10.500h18M4.500 10.500v3a3.500 3.500 0 0 0 7 0c0-.8.200-1.500.500-1.500s.500.700.500 1.500a3.500 3.500 0 0 0 7 0v-3',
  'stb-ant': 'M15 6l-6 6 6 6',
  'stb-prox': 'M9 6l6 6-6 6'
});

// ---------- Aparência de cada rena ----------
const LOOK = {
  faisca: { fur: '#A8683A', dark: '#7C4A26', light: '#EBCFA2', collar: '#B91C2B', antler: '#EAD6AC', nose: '#3A1F12', a: { h: 50, s: 30, t: 3 }, mark: 'raio' },
  floquinho: { fur: '#D8B088', dark: '#B58A60', light: '#FFF1DA', collar: '#3F7BD9', antler: '#F3E6C8', nose: '#5A3320', a: { h: 22, s: 14, t: 1 }, mark: 'flocos', young: true },
  cometa: { fur: '#8A5230', dark: '#643A20', light: '#DDB98A', collar: '#FFD27A', antler: '#E0C894', nose: '#24130C', a: { h: 38, s: 44, t: 2 }, mark: 'faixa' },
  canela: { fur: '#B5603A', dark: '#8A4224', light: '#F0CFA4', collar: '#167A56', antler: '#EAD6AC', nose: '#4A2416', a: { h: 46, s: 22, t: 2 }, lashes: true, mark: 'sardas' },
  pipoca: { fur: '#E3C690', dark: '#C09E64', light: '#FFF6E0', collar: '#E8792B', antler: '#F5EBD0', nose: '#6B3F1F', a: { h: 30, s: 26, t: 2 }, mark: 'bochecha' },
  estrela: { fur: '#9C6B48', dark: '#774D30', light: '#E9CFA8', collar: '#102B56', antler: '#EAD6AC', nose: 'gold', a: { h: 44, s: 28, t: 2 }, lashes: true, mark: 'estrela' },
  trovao: { fur: '#6E4428', dark: '#4E2E19', light: '#CFA77A', collar: '#801522', antler: '#D9C08E', nose: '#1C0E08', a: { h: 48, s: 46, t: 3 }, mark: 'sobrancelha' },
  aurora: { fur: '#C0845A', dark: '#99623E', light: '#F6DDB8', collar: '#1B8E66', antler: '#EAD6AC', tip: '#6FE3B4', nose: '#4A2416', a: { h: 52, s: 20, t: 2 }, lashes: true, mark: 'laco' }
};
const lookOf = id => LOOK[id] || LOOK.faisca;
const circle = (cx, cy, r, attrs) => h('circle', { cx, cy, r, ...attrs });

// Chifre esquerdo: uma haste curva com galhos. O direito é o mesmo, espelhado.
function antlerPath({ h: height, s: spread, t: tines }) {
  const bx = 84, by = 60, ex = bx - spread, ey = by - height, cx = bx - spread * 0.1 - 8, cy = by - height * 0.6;
  const at = t => [(1 - t) ** 2 * bx + 2 * (1 - t) * t * cx + t * t * ex, (1 - t) ** 2 * by + 2 * (1 - t) * t * cy + t * t * ey];
  const n = v => Math.round(v * 10) / 10;
  let d = `M${bx} ${by}Q${n(cx)} ${n(cy)} ${n(ex)} ${n(ey)}`;
  for (let i = 0; i < tines; i++) {
    const [x, y] = at(0.34 + i * (0.5 / tines));
    const len = height * (0.34 - i * 0.05);
    const [dx, dy] = i % 2 ? [len * 0.5, -len * 0.85] : [-len * 0.8, -len * 0.55];
    d += `M${n(x)} ${n(y)}l${n(dx)} ${n(dy)}`;
  }
  return { d, tip: [n(ex), n(ey)] };
}

function mark(look) {
  const gold = '#FFD27A';
  switch (look.mark) {
    case 'raio': return h('path', { d: 'M104 66l-9 10h6l-4 9 10-11h-6z', fill: gold });
    case 'flocos': return h('g', { fill: '#fff' }, circle(91, 76, 2.6), circle(103, 70, 3), circle(111, 79, 2.2), circle(98, 82, 1.8));
    case 'faixa': return h('path', { d: 'M95 60q5 14 1 30h8q-4-16 1-30z', fill: look.light });
    case 'sardas': return h('g', { fill: look.dark }, circle(65, 109, 1.7), circle(70, 114, 1.7), circle(63, 115, 1.4), circle(135, 109, 1.7), circle(130, 114, 1.7), circle(137, 115, 1.4));
    case 'estrela': return h('path', { d: 'M100 66l2.600 5.400 5.900.7-4.300 4 1.100 5.900-5.300-2.900-5.300 2.900 1.100-5.900-4.300-4 5.900-.7z', fill: gold });
    case 'sobrancelha': return h('g', { fill: 'none', stroke: '#2B1A12', 'stroke-width': 4.5, 'stroke-linecap': 'round' }, h('path', { d: 'M70 80l17 4' }), h('path', { d: 'M130 80l-17 4' }));
    case 'laco': return h('g', { fill: look.tip }, h('path', { d: 'M140 70l-13-8v16zM140 70l13-8v16z' }), circle(140, 70, 4.2, { fill: '#1B8E66' }));
    default: return null;
  }
}

function reindeerArt(r) {
  const look = lookOf(r.id);
  const golden = look.nose === 'gold';
  const eyeR = look.young ? 9.8 : 8.8;
  const { d: antD, tip } = antlerPath(look.a);
  const antler = () => h('g', {},
    h('path', { d: antD, fill: 'none', stroke: look.antler, 'stroke-width': look.young ? 6 : 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    look.tip && circle(tip[0], tip[1], 4.5, { fill: look.tip }));
  const ear = () => h('g', {},
    h('path', { d: 'M60 82c-13-12-30-11-38-3 7 13 24 17 38 9z', fill: look.dark }),
    h('path', { d: 'M54 83c-9-6-19-6-25-2 6 7 16 9 25 5z', fill: '#E9A58C' }));
  const mirror = node => h('g', { transform: 'translate(200 0) scale(-1 1)' }, node);
  const noseFill = golden ? `url(#stb-nariz-${r.id})` : look.nose;

  return h('svg', { class: 'stb-art', viewBox: '0 0 200 200', 'aria-hidden': 'true', focusable: 'false' },
    golden && h('defs', {}, h('radialGradient', { id: `stb-nariz-${r.id}`, cx: '38%', cy: '32%', r: '75%' },
      h('stop', { offset: '0', 'stop-color': '#FFFBE0' }), h('stop', { offset: '.55', 'stop-color': '#FFD27A' }), h('stop', { offset: '1', 'stop-color': '#C69240' }))),
    // corpo
    h('g', { class: 'stb-r-body' },
      h('path', { d: 'M62 200c0-34 12-58 38-58s38 24 38 58z', fill: look.fur }),
      h('path', { d: 'M82 200c0-22 6-36 18-36s18 14 18 36z', fill: look.light }),
      h('g', { class: 'stb-r-harness' },
        h('path', { d: 'M72 168l-14 32h13l11-26zM128 168l14 32h-13l-11-26z', fill: '#B91C2B' }),
        circle(69, 186, 2.6, { fill: '#FFD27A' }), circle(131, 186, 2.6, { fill: '#FFD27A' })),
      h('path', { d: 'M69 160q31 15 62 0l4 12q-35 17-70 0z', fill: look.collar }),
      h('path', { d: 'M67.500 166q32.500 16 65 0', fill: 'none', stroke: '#ffffff59', 'stroke-width': 1.6, 'stroke-dasharray': '3 4', 'stroke-linecap': 'round' }),
      h('g', { class: 'stb-r-bell' },
        circle(100, 184, 9.5, { fill: '#FFD27A', stroke: '#8A5A1A', 'stroke-width': 1.6 }),
        h('path', { d: 'M92 184h16M100 184v8', fill: 'none', stroke: '#8A5A1A', 'stroke-width': 1.8, 'stroke-linecap': 'round' }),
        circle(96.500, 180, 2, { fill: '#FFFBE0' }))),
    // cabeça
    h('g', { class: 'stb-r-head' },
      antler(), mirror(antler()),
      ear(), mirror(ear()),
      h('path', { d: 'M100 52c28 0 46 20 46 44 0 16-8 26-16 34-6 14-16 22-30 22s-24-8-30-22c-8-8-16-18-16-34 0-24 18-44 46-44z', fill: look.fur }),
      h('path', { d: 'M100 52c28 0 46 20 46 44 0 6-1 11-3 15 0-26-16-46-43-46s-43 20-43 46c-2-4-3-9-3-15 0-24 18-44 46-44z', fill: '#ffffff1f' }),
      h('g', { class: 'stb-r-mark' }, mark(look)),
      h('g', { class: 'stb-r-cheeks', fill: '#E86A5C', opacity: look.mark === 'bochecha' ? 0.6 : 0.32 }, h('ellipse', { cx: 66, cy: 112, rx: 8, ry: 5.5 }), h('ellipse', { cx: 134, cy: 112, rx: 8, ry: 5.5 })),
      h('g', { class: 'stb-r-muzzle' },
        h('ellipse', { cx: 100, cy: 127, rx: 27, ry: 22, fill: look.light }),
        h('g', { class: 'stb-r-jaw' }, h('path', { d: 'M90 134q10 9 20 0', fill: 'none', stroke: '#3A1F12', 'stroke-width': 3, 'stroke-linecap': 'round' })),
        golden && circle(100, 114, 20, { class: 'stb-r-glow', fill: '#FFD27A', opacity: 0.35 }),
        h('ellipse', { cx: 100, cy: 114, rx: 12.5, ry: 9, fill: noseFill }),
        h('ellipse', { cx: 95.500, cy: 110.500, rx: 3.6, ry: 2.2, fill: '#ffffffb3' })),
      h('g', { class: 'stb-r-open' },
        circle(80, 94, eyeR, { fill: '#24130C' }), circle(120, 94, eyeR, { fill: '#24130C' }),
        circle(77.500, 91, 2.6, { fill: '#fff' }), circle(117.500, 91, 2.6, { fill: '#fff' }),
        circle(82.500, 97, 1.2, { fill: '#ffffffb3' }), circle(122.500, 97, 1.2, { fill: '#ffffffb3' })),
      h('g', { class: 'stb-r-lids', fill: look.fur },
        h('path', { transform: 'rotate(-12 80 94)', d: `M${80 - eyeR - 1.5} 93a${eyeR + 1.5} ${eyeR + 1.5} 0 0 1 ${eyeR * 2 + 3} 0z` }),
        h('path', { transform: 'rotate(12 120 94)', d: `M${120 - eyeR - 1.5} 93a${eyeR + 1.5} ${eyeR + 1.5} 0 0 1 ${eyeR * 2 + 3} 0z` })),
      look.lashes && h('g', { class: 'stb-r-lashes', fill: 'none', stroke: '#24130C', 'stroke-width': 2.2, 'stroke-linecap': 'round' },
        h('path', { d: 'M72.500 90l-5-3M74 86l-3.500-4.500M127.500 90l5-3M126 86l3.500-4.500' })),
      h('g', { class: 'stb-r-shut', fill: 'none', stroke: '#24130C', 'stroke-width': 3.2, 'stroke-linecap': 'round' },
        h('path', { d: 'M72.500 95q7.500 6.500 15 0' }), h('path', { d: 'M112.500 95q7.500 6.500 15 0' })),
      h('g', { class: 'stb-r-goggles' },
        h('path', { d: 'M56 76q10-16 22-18M144 76q-10-16-22-18', fill: 'none', stroke: '#5B3620', 'stroke-width': 5.5, 'stroke-linecap': 'round' }),
        h('path', { d: 'M94 60h12', stroke: '#8A5A1A', 'stroke-width': 4, 'stroke-linecap': 'round' }),
        circle(84, 60, 11.5, { fill: '#8FD0F2', stroke: '#C69240', 'stroke-width': 4 }),
        circle(116, 60, 11.5, { fill: '#8FD0F2', stroke: '#C69240', 'stroke-width': 4 }),
        h('path', { d: 'M78 57q3-4 8-4M110 57q3-4 8-4', fill: 'none', stroke: '#fff', 'stroke-width': 2.2, 'stroke-linecap': 'round' }))));
}

// ---------- Peças pequenas ----------
const carrotArt = (cls = '') => h('svg', { class: `stb-carrot ${cls}`.trim(), viewBox: '0 0 48 48', 'aria-hidden': 'true', focusable: 'false' },
  h('path', { d: 'M31 15c-2-5 0-9 4-11 1 3 0 6-2 8 3-2 7-2 10 0-2 3-6 4-9 3 3 1 5 4 5 7-4 0-7-2-8-5z', fill: '#167A56' }),
  h('path', { d: 'M33 15c5 5 2 12-7 20S8 45 5 43s0-12 8-21 15-12 20-7z', fill: '#E8792B' }),
  h('path', { d: 'M20 22l4 4M14 30l4 3M26 19l3 3', fill: 'none', stroke: '#B5541A', 'stroke-width': 1.8, 'stroke-linecap': 'round' }),
  h('path', { d: 'M27 16c-5 1-11 6-15 12', fill: 'none', stroke: '#ffffff73', 'stroke-width': 2, 'stroke-linecap': 'round' }));
const heartArt = () => h('svg', { class: 'stb-heart', viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' },
  h('path', { d: 'M12 20.500S4 15.500 4 9.800A4.300 4.300 0 0 1 12 7.600a4.300 4.300 0 0 1 8 2.200c0 5.700-8 10.700-8 10.700z', fill: '#E84A5F', stroke: '#fff', 'stroke-width': 1.6, 'stroke-linejoin': 'round' }));
const bellArt = on => h('svg', { class: `stb-mood-i${on ? ' is-on' : ''}`, viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' },
  h('path', { d: 'M12 3.500c-1.200 0-2 .8-2 2-3 1-4.500 3.500-4.500 7V16L4 18.500h16L18.500 16v-3.500c0-3.500-1.500-6-4.500-7 0-1.200-.8-2-2-2z' }),
  circle(12, 20.200, 1.8));

const EASE_OUT = 'cubic-bezier(.16,.84,.3,1)';
const SPRING = 'cubic-bezier(.34,1.56,.64,1)';
let lastIndex = 0;

export async function open(ctx) {
  await loadCss('styles/stable.css');
  openScene({
    id: 'renas', theme: 'estabulo', title: 'Estábulo das renas', kicker: 'Equipe de voo',
    render: (body, api) => render(body, api, ctx)
  });
}

function render(body, api, ctx) {
  const { store } = ctx;
  const dialog = sceneDialog();
  dialog.dataset.wide = '';
  let alive = true;
  const timers = new Set();
  const anims = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (alive) fn(); }, ms); timers.add(t); };
  const play = (el, frames, options) => {
    const a = el.animate(frames, { easing: EASE_OUT, ...options });
    anims.add(a);
    const done = () => anims.delete(a);
    return a.finished.then(done, done);
  };

  const live = h('p', { class: 'sr', role: 'status', 'aria-live': 'polite' });
  const say = text => { live.textContent = ''; later(() => { live.textContent = text; }, 30); };

  // ---------- Cocho ----------
  const troughCount = h('b', {});
  const trough = h('p', { class: 'stb-trough' }, carrotArt(), h('span', {}, 'Cenouras no cocho: ', troughCount));

  // ---------- Baias ----------
  const stalls = new Map();
  const makeStall = r => {
    const art = reindeerArt(r);
    const fx = h('div', { class: 'stb-fx', 'aria-hidden': 'true' });
    const state = h('span', { class: 'stb-state' });
    const petButton = h('button', { type: 'button', class: 'stb-rena', 'aria-label': `Fazer carinho em ${r.name}`, onclick: () => pet(r.id) }, art);
    const energyFill = h('i', { class: 'stb-bar-fill' });
    const energyNum = h('b', {});
    const energy = h('div', { class: 'stb-bar', role: 'meter', 'aria-label': `Energia de ${r.name}`, 'aria-valuemin': 0, 'aria-valuemax': 100 }, energyFill);
    const speedTicks = Array.from({ length: 10 }, () => h('i', {}));
    const speedNum = h('b', {});
    const speed = h('div', { class: 'stb-speed', role: 'meter', 'aria-label': `Velocidade de ${r.name}`, 'aria-valuemin': 0, 'aria-valuemax': 100 }, speedTicks);
    const mood = h('div', { class: 'stb-mood', role: 'img' });
    const facts = h('dl', { class: 'stb-facts' },
      h('div', {}, h('dt', {}, 'Característica'), h('dd', {}, r.trait)),
      h('div', {}, h('dt', {}, 'Curiosidade'), h('dd', {}, r.quirk)),
      h('div', {}, h('dt', {}, 'Comida preferida'), h('dd', {}, r.food)));
    const el = h('li', { class: 'stb-stall', dataset: { id: r.id }, 'aria-label': r.name },
      h('h3', { class: 'stb-name' }, r.name),
      h('div', { class: 'stb-bay' },
        h('i', { class: 'stb-lamp', 'aria-hidden': 'true' }),
        petButton, fx,
        h('div', { class: 'stb-door' }, state)),
      h('div', { class: 'stb-acts' },
        button('Dar cenoura', { icon: 'cenoura', kind: 'gold', onclick: () => feed(r.id) }),
        button('Fazer carinho', { icon: 'coracao', onclick: () => pet(r.id) }),
        button('Preparar para o voo', { icon: 'stb-oculos', kind: 'alt', onclick: () => prepare(r.id) }),
        button('Descansar', { icon: 'stb-lua', kind: 'stb-night', onclick: () => rest(r.id) })),
      h('div', { class: 'stb-meters' },
        h('div', { class: 'stb-meter' }, h('span', { class: 'stb-meter-l' }, 'Energia', energyNum), energy),
        h('div', { class: 'stb-meter' }, h('span', { class: 'stb-meter-l' }, 'Velocidade', speedNum), speed),
        h('div', { class: 'stb-meter stb-meter-mood' }, h('span', { class: 'stb-meter-l' }, 'Humor'), mood)),
      facts);
    const stall = { el, art, fx, state, energy, energyFill, energyNum, speed, speedTicks, speedNum, mood, shown: null, tween: 0 };
    stalls.set(r.id, stall);
    return el;
  };

  const setEnergyNumber = (stall, to, delay = 0) => {
    const from = stall.shown == null ? to : stall.shown;
    stall.shown = to;
    const token = ++stall.tween;
    if (from === to || reduced()) { stall.energyNum.textContent = `${to}%`; return; }
    const start = performance.now() + delay;
    const tick = now => {
      if (!alive || token !== stall.tween) return;
      const t = Math.min(1, Math.max(0, (now - start) / 700));
      stall.energyNum.textContent = `${Math.round(from + (to - from) * (1 - (1 - t) ** 3))}%`;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const paintStall = (r, { delay = 0 } = {}) => {
    const s = stalls.get(r.id);
    if (!s) return;
    s.el.classList.toggle('is-ready', !!r.ready);
    s.el.classList.toggle('is-low', r.energy < 40);
    s.state.textContent = r.ready ? 'Pronta para o voo' : 'Descansando';
    s.energyFill.style.transitionDelay = delay ? `${delay}ms` : '';
    s.energyFill.style.transform = `scaleX(${Math.max(0.02, r.energy / 100)})`;
    s.energy.setAttribute('aria-valuenow', r.energy);
    s.energy.setAttribute('aria-valuetext', `${r.energy}%`);
    setEnergyNumber(s, r.energy, delay);
    const lit = Math.round(r.speed / 10);
    s.speedTicks.forEach((tick, i) => tick.classList.toggle('is-on', i < lit));
    s.speed.setAttribute('aria-valuenow', r.speed);
    s.speedNum.textContent = String(r.speed);
    if (s.mood.dataset.value !== String(r.mood)) {
      const before = Number(s.mood.dataset.value || r.mood);
      s.mood.dataset.value = String(r.mood);
      s.mood.setAttribute('aria-label', `Humor: ${r.mood} de 5`);
      s.mood.replaceChildren(...Array.from({ length: 5 }, (_, i) => {
        const bell = bellArt(i < r.mood);
        if (i < r.mood && i >= before) bell.classList.add('is-new');
        return bell;
      }));
    }
  };

  // ---------- Rodapé ----------
  const summary = h('p', { class: 'stb-summary', 'aria-live': 'polite' });
  const paintAll = (state, options = {}) => {
    troughCount.textContent = String(state.stock.cenouras.qty);
    trough.classList.toggle('is-empty', state.stock.cenouras.qty < 1);
    state.reindeer.forEach(r => paintStall(r, r.id === options.id ? options : {}));
    const ready = state.reindeer.filter(r => r.ready).length;
    summary.replaceChildren(h('b', {}, String(ready)), ` de ${state.reindeer.length} prontas para decolar`);
  };

  // ---------- Efeitos ----------
  const flash = (stall, cls, ms) => { stall.art.classList.add(cls); later(() => stall.art.classList.remove(cls), ms); };
  const spawn = (stall, node, frames, options) => {
    stall.fx.append(node);
    play(node, frames, { fill: 'forwards', ...options }).then(() => node.remove());
  };
  const pointIn = (stall, selector) => {
    const box = stall.fx.getBoundingClientRect();
    const r = stall.art.querySelector(selector).getBoundingClientRect();
    return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top, box];
  };

  let pendingDelay = null; // { id, delay }: a barra espera a cenoura chegar
  const act = (id, method, onOk, delay = 0) => {
    pendingDelay = { id, delay };
    const result = store[method](id);
    pendingDelay = null;
    if (!result.ok) { toast(result.error, 'erro'); buzz(30); const s = stalls.get(id); if (s && !reduced()) play(s.art, [{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(0)' }], { duration: 300, easing: 'linear' }); return; }
    buzz(10);
    onOk(stalls.get(id), result.reindeer);
  };

  function feed(id) {
    act(id, 'feedReindeer', (s, r) => {
      say(`${r.name} comeu uma cenoura. Energia em ${r.energy}%.`);
      if (reduced()) return;
      const [mx, my, box] = pointIn(s, '.stb-r-jaw');
      const sx = box.width * 0.84, sy = box.height * 0.9;
      const carrot = h('span', { class: 'stb-fly', style: { left: `${sx}px`, top: `${sy}px` } }, carrotArt());
      const dx = mx - sx, dy = my - sy;
      spawn(s, carrot, [
        { transform: 'translate(-50%,-50%) scale(.5) rotate(40deg)', opacity: 0 },
        { transform: 'translate(-50%,-50%) translate(8px,6px) scale(1.15) rotate(20deg)', opacity: 1, offset: 0.16, easing: 'ease-out' },
        { transform: `translate(-50%,-50%) translate(${dx * 0.5}px,${dy - 34}px) scale(1) rotate(-30deg)`, opacity: 1, offset: 0.6, easing: 'ease-in' },
        { transform: `translate(-50%,-50%) translate(${dx}px,${dy}px) scale(.55) rotate(-70deg)`, opacity: 1, offset: 0.9 },
        { transform: `translate(-50%,-50%) translate(${dx}px,${dy}px) scale(.1) rotate(-80deg)`, opacity: 0 }
      ], { duration: 640, easing: 'linear' });
      later(() => { flash(s, 'is-chewing', 900); burstAt(s.art.querySelector('.stb-r-jaw'), { count: 7, spread: 34, colors: ['#E8792B', '#FFD27A', '#F2A65A'] }); }, 560);
    }, reduced() ? 0 : 600);
  }

  function pet(id) {
    act(id, 'petReindeer', (s, r) => {
      say(`${r.name} adorou o carinho. Humor em ${r.mood} de 5.`);
      if (reduced()) return;
      flash(s, 'is-pet', 1100);
      const [hx, hy] = pointIn(s, '.stb-r-mark');
      [-34, 4, 38].forEach((off, i) => {
        const heart = h('span', { class: 'stb-fly', style: { left: `${hx + off}px`, top: `${hy - 6}px` } }, heartArt());
        const drift = (i - 1) * 14;
        spawn(s, heart, [
          { transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 },
          { transform: `translate(-50%,-50%) translate(${drift * 0.3}px,-16px) scale(1.15)`, opacity: 1, offset: 0.25 },
          { transform: `translate(-50%,-50%) translate(${drift}px,-64px) scale(.8)`, opacity: 0 }
        ], { duration: 950, delay: i * 110 });
      });
    });
  }

  function prepare(id) {
    act(id, 'prepareReindeer', (s, r) => {
      say(`${r.name} está pronta para o voo.`);
      if (reduced()) return;
      play(s.art.querySelector('.stb-r-goggles'), [
        { transform: 'translateY(-46px) rotate(-8deg)', opacity: 0 },
        { transform: 'translateY(4px) rotate(2deg)', opacity: 1, offset: 0.7 },
        { transform: 'translateY(0) rotate(0deg)', opacity: 1 }
      ], { duration: 460, easing: SPRING });
      play(s.art.querySelector('.stb-r-harness'), [{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 300 });
      const bell = s.art.querySelector('.stb-r-bell');
      later(() => {
        play(bell, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(24deg)' }, { transform: 'rotate(-18deg)' }, { transform: 'rotate(11deg)' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(0deg)' }], { duration: 800, easing: 'ease-in-out' });
        burstAt(bell, { count: 10, spread: 46 });
      }, 300);
      play(s.state, [{ transform: 'scale(.8)' }, { transform: 'scale(1)' }], { duration: 380, easing: SPRING });
    });
  }

  function rest(id) {
    act(id, 'restReindeer', (s, r) => {
      say(`${r.name} foi descansar. Energia em ${r.energy}%.`);
      if (reduced()) return;
      flash(s, 'is-rest', 1500);
      const [hx, hy] = pointIn(s, '.stb-r-mark');
      ['z', 'Z', 'Z'].forEach((letter, i) => {
        const z = h('span', { class: 'stb-fly stb-z', style: { left: `${hx + 44 + i * 12}px`, top: `${hy - 8 - i * 10}px`, 'font-size': `${1.3 + i * 0.4}rem` } }, letter);
        spawn(s, z, [
          { transform: 'translate(-50%,-50%) translate(-8px,10px) scale(.4)', opacity: 0 },
          { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: 0.3 },
          { transform: 'translate(-50%,-50%) translate(12px,-34px) scale(1.1)', opacity: 0 }
        ], { duration: 1100, delay: i * 200 });
      });
      play(s.state, [{ transform: 'scale(.8)' }, { transform: 'scale(1)' }], { duration: 380, easing: SPRING });
    });
  }

  // ---------- Carrossel ----------
  const first = store.get();
  const track = h('ul', { class: 'stb-track', role: 'list', 'aria-label': 'Baias das renas' }, first.reindeer.map(makeStall));
  const items = [...track.children];
  const dots = h('div', { class: 'stb-dots', 'aria-hidden': 'true' }, items.map(() => h('i', {})));
  const where = h('p', { class: 'stb-where', 'aria-live': 'polite' });
  let index = Math.min(lastIndex, items.length - 1);
  const prev = h('button', { type: 'button', class: 'stb-nav-b', 'aria-label': 'Rena anterior', onclick: () => goTo(index - 1) }, icon('stb-ant'));
  const next = h('button', { type: 'button', class: 'stb-nav-b', 'aria-label': 'Próxima rena', onclick: () => goTo(index + 1) }, icon('stb-prox'));
  const paintNav = () => {
    [...dots.children].forEach((dot, i) => dot.classList.toggle('is-on', i === index));
    const name = first.reindeer[index]?.name || '';
    const text = `${index + 1} de ${items.length} · ${name}`;
    if (where.textContent !== text) where.textContent = text;
    prev.disabled = index === 0;
    next.disabled = index === items.length - 1;
    lastIndex = index;
  };
  const leftFor = i => items[i].offsetLeft - (track.clientWidth - items[i].offsetWidth) / 2;
  function goTo(i, instant = false) {
    index = Math.max(0, Math.min(items.length - 1, i));
    track.scrollTo({ left: leftFor(index), behavior: instant || reduced() ? 'auto' : 'smooth' });
    paintNav();
  }
  let ticking = false;
  track.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      if (!alive || track.scrollWidth <= track.clientWidth + 4) return;
      const mid = track.scrollLeft + track.clientWidth / 2;
      let best = 0, dist = Infinity;
      items.forEach((item, i) => { const d = Math.abs(item.offsetLeft + item.offsetWidth / 2 - mid); if (d < dist) { dist = d; best = i; } });
      if (best !== index) { index = best; paintNav(); }
    });
  }, { passive: true });

  body.append(h('div', { class: 'stb' },
    h('div', { class: 'stb-top' }, trough, h('div', { class: 'stb-nav' }, prev, h('div', { class: 'stb-nav-mid' }, where, dots), next)),
    track,
    h('footer', { class: 'stb-foot' },
      summary,
      button('Acompanhar o trenó', { icon: 'treno', kind: 'wide', onclick: () => ctx.go('treno') }),
      h('p', { class: 'stb-hint' }, 'O que você faz aqui aparece na Central do Noel.')),
    live));

  paintAll(first);
  paintNav();
  requestAnimationFrame(() => { if (alive && index > 0) goTo(index, true); });

  const unsubscribe = store.subscribe(state => { if (alive) paintAll(state, pendingDelay || {}); });
  api.onCleanup(() => {
    alive = false;
    unsubscribe();
    timers.forEach(clearTimeout); timers.clear();
    anims.forEach(a => { try { a.cancel(); } catch { /* já terminou */ } }); anims.clear();
    delete dialog.dataset.wide;
  });
}
