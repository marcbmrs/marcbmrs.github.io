// A vila como interface: composição responsiva das ilustrações, camadas de movimento,
// placas de madeira sobre os edifícios, segredos e a porta da passagem secreta.
import { $, $$, h, icon, button, openScene, toast, burst, burstAt, buzz, reduced, setCalm, wait } from './ui.js';
import { PLACES, SECRETS } from './state.js';
import { startSky } from './particles.js';

// Coordenadas em % da ilustração. v = arte vertical (863×1822), h = arte horizontal (1672×941).
const ART = {
  v: {
    ratio: 863 / 1822, star: [50.1, 40.5], starSize: 15,
    spots: {
      fabrica: { hit: [2, 29, 43, 16.5], sign: [23, 46.4] },
      casa: { hit: [60, 27, 39, 17], sign: [80, 44.8] },
      arvore: { hit: [29, 44.5, 42, 19], sign: [50, 64.6] },
      correio: { hit: [61, 65, 38, 16.5], sign: [80, 82.4] },
      treno: { hit: [0.5, 68.5, 22, 10.5], sign: [12, 80] },
      renas: { hit: [22.5, 70, 19, 9], sign: [32.5, 80] }
    },
    eggs: { lua: [95.2, 13.3, 12], chamine: [21.2, 30.4, 9], janela: [86, 33, 9], cachoeira: [90.4, 48.6, 12], duende: [13, 62.6, 11], boneco: [63, 61, 9], biscoito: [57.5, 70, 4.6] },
    smoke: [[21.2, 29.7], [26.4, 30.9], [72.1, 32.6], [84.6, 66.6]],
    glows: [[13, 37.8, 17], [19, 42.6, 10], [76.5, 39.4, 12], [86.5, 38.4, 11], [72.5, 73.8, 10], [90.5, 73.8, 10], [50, 52.5, 46]],
    dims: [[77, 38.6, 16, 5.5], [86, 36, 9, 8]],
    tree: { top: 44.2, rows: 4, step: 3.9, half: 5.2, grow: 3.5 },
    aurora: 30, moon: [95.2, 13.3]
  },
  h: {
    ratio: 1672 / 941, star: [49.95, 28.6], starSize: 7,
    spots: {
      fabrica: { hit: [3.5, 23, 30, 40], sign: [17.5, 65] },
      casa: { hit: [66, 16, 30.5, 38], sign: [81, 56.5] },
      arvore: { hit: [41, 33.5, 18, 36], sign: [50, 71.5] },
      correio: { hit: [69.5, 58, 24, 33], sign: [80.5, 90.5] },
      treno: { hit: [6.5, 66, 15, 23], sign: [13.5, 90] },
      renas: { hit: [21.5, 69, 12, 20], sign: [27.5, 90] }
    },
    eggs: { lua: [94.3, 9.4, 7], chamine: [16.9, 26.5, 4.5], janela: [84.7, 31, 4.5], cachoeira: [94.3, 61, 6], duende: [37.5, 83, 5], boneco: [60, 82.5, 5.5], biscoito: [52.5, 80.6, 2.2] },
    smoke: [[16.9, 24.6], [20.6, 27.6], [72.7, 31.2], [85, 60.4]],
    glows: [[10.8, 46.5, 9], [14.2, 58.5, 6], [77.5, 42, 7], [88, 42.5, 7], [72.6, 77.5, 6], [88.6, 76.8, 6], [50, 48, 22]],
    dims: [[78, 41, 9, 9], [84.7, 37, 5, 14]],
    tree: { top: 35.5, rows: 4, step: 6.6, half: 2.3, grow: 1.6 },
    aurora: 34, moon: [94.3, 9.4]
  }
};
const LABEL = { casa: 'Casa do Noel', fabrica: 'Fábrica', correio: 'Correio', arvore: 'Presentes', treno: 'Trenó', renas: 'Renas' };
const DESC = {
  casa: 'Descubra se você entrou na lista dos comportados',
  fabrica: 'Monte e embrulhe um presente',
  correio: 'Escreva sua cartinha para o Papai Noel',
  arvore: 'Mande um presente virtual para alguém',
  treno: 'Acompanhe o trenó pelo mundo',
  renas: 'Conheça e cuide das renas'
};
const ICON = { casa: 'casa', fabrica: 'fabrica', correio: 'carta', arvore: 'presente', treno: 'treno', renas: 'rena' };
const EGG_LABEL = { lua: 'Lua cheia', chamine: 'Chaminé da fábrica', janela: 'Torre do relógio', cachoeira: 'Cachoeira', duende: 'Monte de neve', boneco: 'Boneco de neve', biscoito: 'Biscoito escondido' };
const EGG_TEXT = {
  lua: 'O trenó passou voando na frente da lua!',
  chamine: 'A chaminé soltou uma baforada de chocolate quente.',
  janela: 'Alguém apagou a luz da torre. Shhh…',
  cachoeira: 'A cachoeira respingou magia.',
  duende: 'Um duende estava de olho em você!',
  boneco: 'Epa! O nariz do boneco de neve fugiu.',
  biscoito: 'Nhac! Um biscoito a menos no estoque.'
};
const WHATSAPP = 'https://wa.me/5551980109047?text=' + encodeURIComponent('Oi, Marcos! Vi a Vila do Papai Noel e quero dar vida à minha marca.');
const SITE = 'https://marcosdevweb.com.br/';

export function init(ctx, { skipIntro = false } = {}) {
  const { store } = ctx;
  const vila = $('#vila'), world = $('#world'), ambient = $('#ambient'), spots = $('#spots'), eggs = $('#eggs');
  const portrait = matchMedia('(max-aspect-ratio: 19/20)');
  let art = null, key = '';
  const sky = startSky($('#sky'));

  // ---------- Composição: a ilustração nunca deforma; o que sobra vira céu ----------
  function layout() {
    const vw = innerWidth, vh = innerHeight;
    const next = portrait.matches ? 'v' : 'h';
    const a = ART[next];
    let w, hgt, x, y, gap = 0;
    if (next === 'v') {
      w = Math.max(vw, vh * a.ratio); hgt = w / a.ratio;
      // Quando o corte esconderia lua ou correio, a arte encolhe e as laterais viram desfoque.
      // A lua precisa ficar abaixo dos botões do topo e a placa do correio acima da barra de baixo.
      const hmax = (vh - 149) / 0.691;
      if (hgt > hmax) { hgt = hmax; w = hgt * a.ratio; }
      y = Math.max(vh - hgt, Math.min(0, vh - 79 - hgt * 0.824));
      x = (vw - w) / 2;
    } else {
      w = Math.max(vw, Math.min(vh * a.ratio, vw * 1.1)); hgt = w / a.ratio;
      x = (vw - w) / 2;
      if (hgt >= vh) y = -(hgt - vh) * 0.42; else { gap = vh - hgt; y = gap; }
    }
    world.style.width = `${w}px`; world.style.height = `${hgt}px`;
    world.style.setProperty('--wx', `${x}px`); world.style.setProperty('--wy', `${y}px`);
    vila.style.setProperty('--gap', `${gap}px`);
    vila.classList.toggle('has-gap', gap > 8);
    vila.classList.toggle('has-sides', w < vw - 2);
    sky.resize(gap);
    if (next !== key) { key = next; art = a; vila.dataset.art = next; build(); }
  }

  // ---------- Camadas de vida sobre a ilustração ----------
  const pos = (x, y) => ({ left: `${x}%`, top: `${y}%` });
  function build() {
    ambient.replaceChildren(
      h('i', { class: 'aurora', style: { height: `${art.aurora}%` } }),
      ...art.glows.map(([x, y, s], i) => h('i', { class: `glow${i === art.glows.length - 1 ? ' glow-tree' : ''}`, style: { ...pos(x, y), width: `${s}%`, '--d': `${-(i * 1.7) % 5}s` } })),
      ...art.dims.map(([x, y, w, hh]) => h('i', { class: 'dim', style: { ...pos(x, y), width: `${w}%`, height: `${hh}%` } })),
      ...art.smoke.flatMap(([x, y], i) => [0, 1, 2].map(k => h('i', { class: 'smoke', style: { ...pos(x, y), '--d': `${-(k * 2.3 + i * 0.9)}s` } }))),
      ...treeLights()
    );
    buildSpots();
    buildEggs();
  }
  function treeLights() {
    const { top, rows, step, half, grow } = art.tree, cx = art.star[0], out = [];
    const colors = ['#FFD27A', '#FFF4DC', '#FF8A8A', '#9BE8C4'];
    for (let r = 0; r < rows; r++) {
      const n = 4 + r * 2, hw = half + r * grow, y = top + r * step;
      for (let i = 0; i < n; i++) {
        const t = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
        out.push(h('i', { class: 'bulb', style: { ...pos(cx + t * hw, y + (1 - t * t) * step * 0.34), '--c': colors[(i + r) % 4], '--d': `${-((i * 0.37 + r * 0.61) % 2.4)}s` } }));
      }
    }
    return out;
  }

  // ---------- Lugares: o próprio desenho é o botão; a placa de madeira nomeia ----------
  function buildSpots() {
    const visited = store.get().visited;
    spots.replaceChildren(
      ...PLACES.map((id, i) => {
        const { hit: [x, y, w, hh], sign: [sx, sy] } = art.spots[id];
        const done = visited.includes(id);
        const b = h('button', {
          type: 'button', class: `spot${done ? ' done' : ''}`, dataset: { place: id }, 'aria-label': `${LABEL[id]}: ${DESC[id]}${done ? ' (já visitado)' : ''}`,
          style: { left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${hh}%`, '--i': i, '--sx': `${((sx - x) / w) * 100}%`, '--sy': `${((sy - y) / hh) * 100}%` },
          onclick: () => enter(id, b)
        },
          h('span', { class: 'spot-light' }),
          h('span', { class: 'spot-sign' }, icon(ICON[id]), h('b', {}, LABEL[id]), h('i', { class: 'spot-check' }, icon('check')))
        );
        return b;
      }),
      starButton()
    );
  }
  function starButton() {
    const [x, y] = art.star;
    return h('button', {
      type: 'button', id: 'star', class: `star${store.get().passage ? ' found' : ''}`, 'aria-label': 'Estrela dourada no topo da árvore',
      style: { ...pos(x, y), width: `${art.starSize}%` }, onclick: openPassage
    }, h('span', { class: 'star-rays' }), h('span', { class: 'star-halo' }), h('span', { class: 'star-core' }), ...[0, 1, 2, 3].map(i => h('span', { class: 'star-mote', style: { '--i': i } })));
  }

  let busy = false;
  async function enter(id, el) {
    if (busy || vila.dataset.phase !== 'explore') return;
    busy = true;
    buzz();
    el.classList.add('lit');
    const r = el.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height * 0.55, { count: 12, spread: 70 });
    await camera(r.left + r.width / 2, r.top + r.height / 2, 1.9, 420);
    await ctx.go(id, { from: el });
    el.classList.remove('lit');
    camera(0, 0, 1, 0);
    busy = false;
  }
  // Aproxima a "câmera" de um ponto da janela. Zoom 1 devolve o enquadramento geral.
  function camera(cx, cy, zoom, ms) {
    if (zoom === 1) { world.style.setProperty('--zoom', 1); return Promise.resolve(); }
    if (reduced()) return Promise.resolve();
    const r = world.getBoundingClientRect();
    world.style.transformOrigin = `${((cx - r.left) / r.width) * 100}% ${((cy - r.top) / r.height) * 100}%`;
    world.style.setProperty('--zoom-ms', `${ms}ms`);
    world.style.setProperty('--zoom', zoom);
    return wait(ms * 0.8);
  }

  // ---------- Segredos ----------
  const EGG_ART = {
    duende: () => h('svg', { viewBox: '0 0 60 64', class: 'egg-art elf' },
      h('g', { class: 'elf-body' },
        h('path', { d: 'M12 34c2-16 12-26 34-30-4 8-2 14 4 22z', fill: '#167A56' }),
        h('circle', { cx: 46, cy: 5, r: 4.5, fill: '#FFD27A' }),
        h('path', { d: 'M10 32h40v8H10z', fill: '#B91C2B' }),
        h('path', { d: 'M9 44l-7-6 8-1zM51 44l7-6-8-1z', fill: '#EFC29A' }),
        h('ellipse', { cx: 30, cy: 48, rx: 20, ry: 14, fill: '#F6CFA6' }),
        h('circle', { cx: 23, cy: 46, r: 2.4, fill: '#2B1A12' }), h('circle', { cx: 37, cy: 46, r: 2.4, fill: '#2B1A12' }),
        h('circle', { cx: 18, cy: 51, r: 3.5, fill: '#F29C8F', opacity: .7 }), h('circle', { cx: 42, cy: 51, r: 3.5, fill: '#F29C8F', opacity: .7 }),
        h('path', { d: 'M25 53q5 4 10 0', fill: 'none', stroke: '#2B1A12', 'stroke-width': 1.8, 'stroke-linecap': 'round' })
      ),
      h('path', { class: 'elf-snow', d: 'M0 64V52c8-9 18-11 30-8 12-4 22-1 30 8v12z', fill: '#F5FAFF' })
    ),
    boneco: () => h('svg', { viewBox: '0 0 60 84', class: 'egg-art snowman' },
      h('defs', {}, h('radialGradient', { id: 'neve-g', cx: '35%', cy: '30%', r: '80%' }, h('stop', { offset: 0, 'stop-color': '#fff' }), h('stop', { offset: .7, 'stop-color': '#dbe8f8' }), h('stop', { offset: 1, 'stop-color': '#a9bfdd' }))),
      h('ellipse', { cx: 30, cy: 80, rx: 22, ry: 4, fill: '#0a1b3855' }),
      h('circle', { cx: 30, cy: 60, r: 20, fill: 'url(#neve-g)' }),
      h('circle', { cx: 30, cy: 32, r: 14, fill: 'url(#neve-g)' }),
      h('path', { d: 'M17 40q13 7 26 0l1 5q-14 7-28 0z', fill: '#B91C2B' }), h('path', { d: 'M36 44l4 14-7-1z', fill: '#801522' }),
      h('path', { d: 'M18 19h24l-3-13H21z', fill: '#16213a' }), h('path', { d: 'M13 19h34v3.500H13z', fill: '#16213a' }), h('path', { d: 'M20.200 15h19.600v3H20.200z', fill: '#B91C2B' }),
      h('circle', { cx: 25, cy: 29, r: 1.8, fill: '#16213a' }), h('circle', { cx: 35, cy: 29, r: 1.8, fill: '#16213a' }),
      h('path', { d: 'M24 37q6 4 12 0', fill: 'none', stroke: '#16213a', 'stroke-width': 1.5, 'stroke-linecap': 'round', 'stroke-dasharray': '.5 3' }),
      h('circle', { cx: 30, cy: 54, r: 1.8, fill: '#16213a' }), h('circle', { cx: 30, cy: 63, r: 1.8, fill: '#16213a' }),
      h('path', { class: 'nose', d: 'M30 31l13 3-13 2.500z', fill: '#F28C28' })
    ),
    biscoito: () => h('svg', { viewBox: '0 0 40 40', class: 'egg-art cookie' },
      h('circle', { cx: 20, cy: 21, r: 16, fill: '#7a4a1e' }), h('circle', { cx: 20, cy: 19, r: 16, fill: '#C98A4B' }),
      h('circle', { cx: 13, cy: 14, r: 2.6, fill: '#5a3214' }), h('circle', { cx: 25, cy: 12, r: 2.200, fill: '#5a3214' }), h('circle', { cx: 27, cy: 23, r: 2.800, fill: '#5a3214' }), h('circle', { cx: 15, cy: 26, r: 2.300, fill: '#5a3214' }), h('circle', { cx: 20, cy: 19, r: 1.800, fill: '#FFF4DC' })
    )
  };
  function buildEggs() {
    const found = store.get().secrets;
    eggs.replaceChildren(...SECRETS.map((id, k) => {
      const [x, y, s] = art.eggs[id];
      const b = h('button', {
        type: 'button', class: `egg egg-${id}${found.includes(id) ? ' found' : ''}`, 'aria-label': `Segredo: ${EGG_LABEL[id]}`,
        style: { ...pos(x, y), width: `${s}%`, '--k': k }, onclick: () => egg(id, b)
      }, EGG_ART[id]?.());
      return b;
    }));
  }
  const EGG_FX = {
    lua: () => flySleigh(),
    chamine: el => puff(el, 7),
    janela: () => world.classList.toggle('lights-off'),
    cachoeira: el => { burstAt(el, { count: 22, colors: ['#BDE7FF', '#F5FAFF', '#9BE8C4'], spread: 80 }); ambient.classList.add('aurora-flash'); setTimeout(() => ambient.classList.remove('aurora-flash'), 2400); },
    duende: el => { el.classList.add('pop'); setTimeout(() => el.classList.remove('pop'), 2600); },
    boneco: el => { el.classList.add('sneeze'); setTimeout(() => el.classList.remove('sneeze'), 3200); },
    biscoito: el => { burstAt(el, { count: 14, colors: ['#C98A4B', '#7a4a1e', '#FFF4DC'], spread: 46 }); el.classList.add('eaten'); }
  };
  function egg(id, el) {
    if (vila.dataset.phase !== 'explore') return;
    buzz(8);
    EGG_FX[id](el);
    const res = store.findSecret(id);
    if (res.ok) {
      el.classList.add('found');
      const all = res.found === res.total;
      toast(`${EGG_TEXT[id]} ${all ? 'Você encontrou todos os 7 segredos da vila!' : `Segredo ${res.found} de ${res.total}.`}`, 'ok');
      if (all) celebrate();
      hud();
    } else if (id !== 'biscoito') toast(EGG_TEXT[id]);
  }
  function puff(el, n) {
    if (reduced()) return;
    const r = el.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const p = h('i', { class: 'puff', style: { left: `${r.left + r.width / 2}px`, top: `${r.top + r.height * 0.3}px` } });
      document.body.append(p);
      p.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: .9 }, { transform: `translate(${-50 + (Math.random() * 160 - 40)}%, ${-260 - Math.random() * 220}%) scale(${1.6 + Math.random()})`, opacity: 0 }],
        { duration: 1500 + i * 130, delay: i * 90, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' }).finished.then(() => p.remove());
    }
  }
  function celebrate() {
    for (let i = 0; i < 5; i++) setTimeout(() => burst(innerWidth * (0.15 + Math.random() * 0.7), innerHeight * (0.2 + Math.random() * 0.4), { count: 20, spread: 120 }), i * 220);
  }

  // O trenó cruza o céu. Usado pela lua, pelo rastreador e na abertura.
  let flying = false;
  function flySleigh() {
    if (flying) return;
    if (reduced()) { toast('O trenó passou voando pelo céu da vila.'); return; }
    flying = true;
    const s = h('div', { class: 'flyer', 'aria-hidden': 'true' }, sleighArt(), ...[0, 1, 2, 3, 4, 5].map(i => h('i', { style: { '--i': i } })));
    vila.append(s);
    const w = innerWidth, top = Math.max(60, innerHeight * 0.13);
    s.animate([
      { transform: `translate(${w + 80}px, ${top + 70}px) rotate(-7deg) scale(.7)` },
      { transform: `translate(${w * 0.5}px, ${top - 10}px) rotate(-3deg) scale(1)`, offset: .5 },
      { transform: `translate(-320px, ${top + 40}px) rotate(5deg) scale(.8)` }
    ], { duration: 4200, easing: 'cubic-bezier(.4,.1,.5,.95)' }).finished.then(() => { s.remove(); flying = false; });
  }
  function sleighArt() {
    const deer = x => h('g', { transform: `translate(${x} 0)` },
      h('path', { d: 'M4 22c6-5 16-5 22-1l5-7 4 1-3 8c-1 4-5 5-9 5H9c-3 0-5-2-5-6z' }),
      h('path', { d: 'M34 14l5-3 3 2-4 4zM36 11l-1-7M35 7l-4-3M36 8l4-4', 'stroke-width': 1.6, stroke: 'currentColor', fill: 'none', 'stroke-linecap': 'round' }),
      h('path', { d: 'M8 26l-6 9M12 27l-1 9M24 27l5 8M27 25l9 5', 'stroke-width': 2.200, stroke: 'currentColor', fill: 'none', 'stroke-linecap': 'round' })
    );
    return h('svg', { viewBox: '0 0 260 60', class: 'flyer-art' },
      h('g', { transform: 'translate(250 0) scale(-1 1)' },
        h('path', { d: 'M6 20c0 14 8 22 22 22h44c10 0 16-6 16-16V14h-8c-2 9-8 14-18 14H40c-6 0-10-6-10-14H18c-4 0-12 1-12 6z' }),
        h('path', { d: 'M10 50h78c8 0 12-4 12-10', fill: 'none', stroke: 'currentColor', 'stroke-width': 3, 'stroke-linecap': 'round' }),
        h('path', { d: 'M40 16c0-8 6-12 13-12s12 5 12 12zM50 3l-6-3', fill: 'currentColor', stroke: 'currentColor', 'stroke-width': 2 }),
        h('path', { d: 'M88 24c30-2 60 0 150 0', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.200 }),
        deer(104), deer(152), deer(200)
      )
    );
  }

  // ---------- Barra superior e inferior ----------
  function hud() {
    const s = store.get();
    $('#progress').replaceChildren(
      h('span', { class: 'lamps', 'aria-hidden': 'true' }, ...PLACES.map(id => h('i', { class: s.visited.includes(id) ? 'on' : '' }))),
      h('span', {}, h('b', {}, `${s.visited.length} de ${PLACES.length}`), ' lugares')
    );
    $('#hint').replaceChildren(icon(s.passage ? 'chave' : 'trava'), h('span', {}, s.passage ? 'Central do Noel' : 'Passagem secreta'));
    $('#hint').setAttribute('aria-label', s.passage ? 'Entrar na Central do Noel' : 'Pistas da passagem secreta');
    $$('.spot', spots).forEach(el => el.classList.toggle('done', s.visited.includes(el.dataset.place)));
    $('#star')?.classList.toggle('found', s.passage);
  }
  $('#calm').replaceChildren(icon('floco'));
  $('#help').replaceChildren(icon('ajuda'));
  $('#scene-back').replaceChildren(icon('seta'), h('span', {}, 'Vila'));
  $('#calm').addEventListener('click', e => {
    const on = e.currentTarget.getAttribute('aria-pressed') !== 'true';
    e.currentTarget.setAttribute('aria-pressed', on);
    setCalm(!on);
    sky.setEnabled(on);
    toast(on ? 'Neve e movimento ligados.' : 'Neve e movimento desligados.');
  });
  $('#help').addEventListener('click', () => guide('ajuda'));
  $('#progress').addEventListener('click', () => guide('lugares'));
  $('#hint').addEventListener('click', () => (store.get().passage ? openPassage() : guide('pista')));

  // ---------- Guia da vila: caminho alternativo, acessível, a todos os destinos ----------
  let hintLevel = 0;
  function guide(focus) {
    openScene({
      id: 'guia', theme: 'pergaminho', title: 'Guia da vila', kicker: 'Polo Norte',
      render(body, api) {
        const s = store.get();
        const go = id => { api.close(); ctx.go(id); };
        const hintBox = h('div', { class: 'guia-pista', id: 'guia-pista' });
        const drawHint = () => {
          hintBox.replaceChildren(
            h('h3', {}, 'A passagem secreta'),
            s.passage
              ? h('p', {}, 'Você já encontrou. A estrela continua aberta para você.')
              : h('p', { class: 'riddle' }, hintLevel === 0 ? 'Dizem que existe uma porta que ninguém vê.' : hintLevel === 1 ? '“Vejo a vila lá do alto. Não sou a lua e tenho o pinheiro inteiro aos meus pés.”' : '“Nem tudo que brilha na árvore serve apenas de enfeite.”'),
            h('div', { class: 'actions' },
              s.passage ? button('Entrar na Central do Noel', { kind: 'gold', icon: 'chave', onclick: () => { api.close(); openPassage(); } })
                : hintLevel < 2 ? button(hintLevel === 0 ? 'Quero uma pista' : 'Outra pista', { kind: 'alt', icon: 'pista', onclick: () => { hintLevel++; store.flag('hintUsed'); drawHint(); } })
                  : button('Mostrar onde fica', { kind: 'gold', icon: 'estrela', onclick: () => { api.close(); pointStar(); } })
            )
          );
        };
        if (focus === 'pista' && hintLevel === 0) hintLevel = 1;
        drawHint();
        body.append(h('div', { class: 'sheet guia' },
          focus === 'ajuda' && h('p', { class: 'guia-lead' }, 'Toque nos prédios, no trenó e nas renas para entrar. Olhe com calma: há 7 segredos espalhados pela vila e uma passagem que quase ninguém encontra.'),
          h('h3', {}, 'Lugares'),
          h('ul', { class: 'guia-lista' }, ...PLACES.map(id => h('li', {}, h('button', { type: 'button', class: 'guia-item', onclick: () => go(id) },
            icon(ICON[id]), h('span', {}, h('b', {}, LABEL[id]), h('small', {}, DESC[id])), s.visited.includes(id) ? h('i', { class: 'ok', 'aria-label': 'visitado' }, icon('check')) : icon('seta', 'vai'))))),
          h('p', { class: 'guia-segredos' }, icon('brilho'), `Você encontrou ${s.secrets.length} de ${SECRETS.length} segredos da vila.`),
          hintBox,
          signature()
        ));
        if (focus === 'pista') requestAnimationFrame(() => hintBox.scrollIntoView({ block: 'center' }));
      }
    });
  }
  function signature(variant) {
    return h('div', { class: 'assinatura' },
      h('p', { class: 'assinatura-frase' }, variant === 'os' ? 'Se até o Papai Noel precisou de um sistema para organizar seus pedidos, imagina o que podemos fazer pela sua empresa.' : 'Até a magia do Natal pode ganhar vida na internet.'),
      h('p', {}, 'Experiência criada pela ', h('b', {}, 'Marcos Dev'), '. Criamos sites interativos e sistemas sob medida para transformar a experiência dos seus clientes e organizar o seu negócio.'),
      h('div', { class: 'actions' },
        h('a', { class: 'btn', href: WHATSAPP, target: '_blank', rel: 'noopener' }, icon('whatsapp'), h('span', {}, 'Quero dar vida à minha marca')),
        h('a', { class: 'btn ghost', href: SITE, target: '_blank', rel: 'noopener' }, h('span', {}, 'Conhecer a Marcos Dev'))),
      h('p', { class: 'note' }, 'Projeto conceitual independente da Marcos Dev. Experiência fictícia de Natal: pedidos, entregas e personagens são de faz de conta.')
    );
  }
  function pointStar() {
    const star = $('#star');
    star.classList.add('call');
    star.focus({ preventScroll: true });
    toast('Olhe para o topo da árvore…');
    setTimeout(() => star.classList.remove('call'), 6000);
  }

  // ---------- Passagem secreta ----------
  let passageBusy = false;
  async function openPassage() {
    if (passageBusy || vila.dataset.phase !== 'explore') return;
    passageBusy = true;
    buzz(20);
    const star = $('#star');
    const mod = await import('./secret.js');
    await mod.play({ ctx, star, world, camera, signature });
    camera(0, 0, 1, 0);
    hud();
    passageBusy = false;
  }

  // ---------- Abertura ----------
  function start(fast) {
    if (vila.dataset.phase === 'explore') return;
    vila.dataset.phase = fast ? 'explore' : 'entering';
    store.flag('intro');
    if (!fast) {
      setTimeout(() => { vila.dataset.phase = 'explore'; }, reduced() ? 0 : 1700);
      if (!reduced()) setTimeout(flySleigh, 2300);
    }
  }
  $('#enter').addEventListener('click', e => { burstAt(e.currentTarget, { count: 22, spread: 130 }); buzz(); start(false); });

  // ---------- Ciclo de vida ----------
  let paused = false;
  const sync = () => sky.setRunning(!paused && !document.hidden && !document.documentElement.classList.contains('in-scene'));
  document.addEventListener('visibilitychange', sync);
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  let raf = 0;
  const relayout = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(layout); };
  addEventListener('resize', relayout);
  portrait.addEventListener('change', relayout);
  store.subscribe(hud);

  layout();
  hud();
  if (reduced()) { $('#calm').setAttribute('aria-pressed', 'false'); sky.setEnabled(false); }
  if (skipIntro) start(true);
  sync();

  return {
    pause(value) { paused = value; vila.inert = value; sync(); },
    flySleigh,
    // Ao sair do sistema, a assinatura da Marcos Dev fecha a história.
    afterOS() {
      openScene({
        id: 'fim', theme: 'arvore', title: 'De volta à vila', kicker: 'Fim do turno',
        render(body, api) {
          body.append(h('div', { class: 'sheet guia' }, signature('os'), h('div', { class: 'actions' }, button('Continuar explorando', { kind: 'alt', onclick: () => api.close() }))));
        }
      });
    }
  };
}
