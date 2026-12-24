// Rastreador do Papai Noel: globo em Canvas 2D, rota de grande círculo, radar regional e painel da missão.
// Tudo é simulação: nenhuma posição real, nenhum dado do visitante, nenhuma chamada de rede.
import { h, icon, button, loadCss, openScene, toast, burst, reduced, fmt, sceneDialog } from './ui.js';
import { totals } from './state.js';
import { christmas } from './time.js';
import {
  RAD, GRID_STEP, landPoints, toVec, slerp, angleBetween, buildRoute, buildTimeline, locate, ease,
  regionXY, REGION, clockMessage, fuelFromMagic, reindeerText, CITIES, METRO, DESTINATIONS, DEFAULT_DESTINATION
} from './geo.js';

const TRENO_PATH = 'M3 8v5a3 3 0 0 0 3 3h9a4 4 0 0 0 4-4V8M3 8h3.5l2 4H15M5 20h13a3 3 0 0 0 3-3M8 16v4M15 16v4';
const LIGHT = (() => { const v = [-0.5, 0.48, 0.72], n = Math.hypot(...v); return v.map(x => x / n); })();
const LAND_COLORS = [['#2C6480', '#63B7AC', '#B9F0DC'], ['#5C7CA8', '#BFD6F0', '#FFFFFF']];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wrap180 = d => ((((d + 180) % 360) + 360) % 360) - 180;

// Linhas de latitude e longitude do globo (calculadas uma vez).
let graticule = null;
function graticuleLines() {
  if (graticule) return graticule;
  graticule = [];
  for (let lat = -60; lat <= 60; lat += 30) {
    const line = [];
    for (let lon = -180; lon <= 180; lon += 6) line.push(toVec(lon, lat));
    graticule.push(line);
  }
  for (let lon = -180; lon < 180; lon += 30) {
    const line = [];
    for (let lat = -84; lat <= 84; lat += 6) line.push(toVec(lon, lat));
    graticule.push(line);
  }
  return graticule;
}

export async function open(ctx, options = {}) {
  await loadCss('styles/tracker.css');
  const year = christmas().year;
  openScene({
    id: 'treno', theme: 'noite', title: 'Rastreador do Papai Noel', kicker: `Missão Natal ${year} · simulação`,
    render: (body, api) => render(body, api, ctx, options)
  });
}

function render(body, api, ctx, options) {
  const land = landPoints();
  const lines = graticuleLines();
  let alive = true;

  // ---------- Estado da viagem ----------
  let destId = DESTINATIONS.includes(options?.destino) ? options.destino : DEFAULT_DESTINATION;
  let stops = [], timeline = null, samples = [], metroStart = -1;
  let mode = 'idle';           // idle | flying | paused | arrived
  let progress = 0;
  let pos = locate(0, [0, 1]);
  let lastReached = -1;
  let arrivedAt = 0;
  let radarOn = false;
  const timers = new Set();
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (alive) fn(); }, ms); timers.add(id); return id; };

  // ---------- Câmera ----------
  const cam = { lon: -38, lat: 34, vLon: 0, vLat: 0, kick: 0 };
  let idleLon = cam.lon;
  let dragging = false, userUntil = 0, lastPX = 0, lastPY = 0;
  const view = { w: 0, h: 0, cx: 0, cy: 0, R: 0, dpr: 1, grads: null };
  let sl = 0, cl = 1, sp = 0, cp = 1;
  let px = 0, py = 0, pz = 0;   // saída de project()

  // ---------- Partículas e trenó ----------
  const sparks = [];
  let sparkClock = 0;
  const sleigh = { vec: toVec(0, 90), lift: 0, angle: -0.35, visible: true };
  const stars = Array.from({ length: 70 }, (_, i) => ({ x: (i * 0.6180339) % 1, y: (i * 0.3819660 + (i % 7) * 0.031) % 1, r: 0.5 + ((i * 7) % 5) * 0.18, ph: i * 1.7 }));

  // ---------- DOM ----------
  const canvas = h('canvas', { class: 'trk-globe', role: 'img', tabindex: '0', 'aria-label': 'Globo terrestre com a rota do trenó.' });
  const g = canvas.getContext('2d');
  const spinBtn = (dir, label) => h('button', {
    type: 'button', class: `trk-spin trk-spin-${dir < 0 ? 'l' : 'r'}`, 'aria-label': label,
    onclick: () => { cam.kick += dir * 32; userUntil = performance.now() + 3000; if (reduced()) { cam.lon = wrap180(cam.lon + cam.kick); cam.kick = 0; renderStatic(); } else schedule(); }
  }, icon('seta'), h('span', {}, 'girar'));

  // Radar regional
  const metroXY = Object.fromEntries(METRO.map(id => [id, regionXY(CITIES[id].lon, CITIES[id].lat)]));
  const LABEL = { canoas: [-11, 4, 'end'], cachoeirinha: [0, -11, 'middle'], gravatai: [0, -11, 'middle'], alvorada: [11, 4, 'start'], 'porto-alegre': [11, 5, 'start'], viamao: [11, 4, 'start'] };
  const radarLinks = h('g', { class: 'trk-r-links' });
  const radarCities = h('g', {});
  const radarSleigh = h('g', { class: 'trk-r-sleigh', transform: 'translate(-40 -40)' },
    h('circle', { r: 13, class: 'trk-r-halo' }),
    h('g', { transform: 'translate(-8.4 -8.6) scale(.7)' }, h('path', { d: TRENO_PATH })));
  const radarSvg = h('svg', { class: 'trk-r-map', viewBox: `0 0 ${REGION.w} ${REGION.h}`, 'aria-hidden': 'true', focusable: 'false', preserveAspectRatio: 'xMidYMid meet' },
    h('g', { class: 'trk-r-rings' }, ...[34, 68, 102, 136].map(r => h('circle', { cx: 150, cy: 116, r }))),
    h('path', { class: 'trk-r-grid', d: 'M150 0V210M0 116H300M50 0V210M250 0V210M0 46H300M0 186H300' }),
    h('path', { class: 'trk-r-water', d: 'M0 92C18 96 38 108 48 124C50 134 50 142 53 152C60 170 72 190 66 210H0Z' }),
    h('path', { class: 'trk-r-river', d: 'M300 98C250 90 205 90 172 91C130 92 96 100 48 120' }),
    h('text', { class: 'trk-r-lake', x: 9, y: 178 }, 'Guaíba'),
    radarLinks, radarCities, radarSleigh);
  const radar = h('div', { class: 'trk-radar' },
    h('div', { class: 'trk-r-sweep', 'aria-hidden': 'true' }),
    radarSvg,
    h('p', { class: 'trk-r-title' }, h('b', {}, 'Radar regional'), ' Grande Porto Alegre · RS'));

  const stage = h('div', { class: 'trk-stage' },
    canvas,
    h('p', { class: 'trk-seal' }, icon('globo'), h('span', {}, 'Simulação natalina ', h('i', {}, '· '), h('span', {}, 'posições ilustrativas'))),
    spinBtn(-1, 'Girar o globo para a esquerda'), spinBtn(1, 'Girar o globo para a direita'),
    radar);

  // Painel
  const clockEl = h('p', { class: 'trk-clock' });
  const nextLabel = h('span', { class: 'trk-label' }, 'Próxima parada');
  const nextEl = h('strong', { class: 'trk-next-name' });
  const statusEl = h('p', { class: 'trk-status', role: 'status', 'aria-live': 'polite' });
  const trackFill = h('i', { class: 'trk-track-fill' });
  const trackSleigh = h('i', { class: 'trk-track-sleigh' }, icon('treno'));
  const trackStops = h('div', { class: 'trk-track-stops' });
  const trackFrom = h('span', {}, 'Polo Norte');
  const trackTo = h('span', {});
  const track = h('div', { class: 'trk-track', role: 'progressbar', 'aria-label': 'Progresso da viagem', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '0' },
    h('div', { class: 'trk-track-rail' }, trackFill, trackStops, trackSleigh),
    h('div', { class: 'trk-track-ends', 'aria-hidden': 'true' }, trackFrom, trackTo));

  const select = h('select', { id: 'trk-dest', class: 'trk-select', onchange: () => setDestination(select.value, true) },
    h('optgroup', { label: 'Região de Porto Alegre' }, ...DESTINATIONS.filter(id => CITIES[id].metro).map(id => h('option', { value: id }, CITIES[id].name))),
    h('optgroup', { label: 'Outras cidades' }, ...DESTINATIONS.filter(id => !CITIES[id].metro).map(id => h('option', { value: id }, CITIES[id].name))));
  select.value = destId;
  const playBtn = button('Iniciar viagem', { kind: 'gold', icon: 'play', class: 'btn gold trk-play', onclick: togglePlay });
  const resetBtn = button('Recomeçar', { kind: 'ghost', icon: 'repetir', class: 'btn ghost trk-reset', 'aria-label': 'Recomeçar a viagem', onclick: () => restart(true) });
  const controls = h('div', { class: 'trk-controls' },
    h('label', { class: 'trk-dest', for: 'trk-dest' }, h('span', { class: 'trk-label' }, 'Destino'), h('span', { class: 'trk-select-wrap' }, icon('mapa'), select)),
    h('div', { class: 'trk-buttons' }, playBtn, resetBtn));

  const arrCity = h('em', {});
  const arrPrep = document.createTextNode('');
  const arrTitle = h('h3', { class: 'trk-arr-title', tabindex: '-1' }, 'O Papai Noel chegou ', arrPrep, ' ', arrCity, '!');
  const arrival = h('div', { class: 'trk-arrival', hidden: true },
    h('p', { class: 'trk-arr-kicker' }, icon('estrela'), 'Missão cumprida'),
    arrTitle,
    h('p', { class: 'trk-arr-quip' }, 'Nenhuma rena foi multada durante esta entrega.'),
    h('div', { class: 'trk-arr-actions' },
      button('Ver o trenó passar na vila', { kind: 'gold', icon: 'treno', onclick: () => { api.close(); ctx.flySleigh?.(); } }),
      h('div', { class: 'trk-buttons' },
        button('Recomeçar', { kind: 'ghost', icon: 'repetir', onclick: () => restart(true) }),
        button('Conhecer as renas', { kind: 'alt', icon: 'rena', onclick: () => ctx.go('renas') }))));

  const speedEl = h('b', {}, '0');
  const giftsEl = h('b', {}, '');
  const fuelEl = h('b', {}, '');
  const fuelBar = h('i', {});
  const deerEl = h('b', {}, '');
  const deerNote = h('small', {}, '');
  const stat = (name, label, ...value) => h('div', { class: `trk-stat trk-stat-${name}` }, h('dt', {}, icon(name === 'speed' ? 'raio' : name === 'gifts' ? 'presente' : name === 'fuel' ? 'brilho' : 'rena'), label), h('dd', {}, ...value));
  const stats = h('dl', { class: 'trk-stats' },
    stat('speed', 'Velocidade', speedEl, h('small', {}, 'km/h')),
    stat('gifts', 'Presentes entregues', giftsEl),
    stat('fuel', 'Combustível', fuelEl, h('small', {}, 'de magia natalina'), h('span', { class: 'trk-meter', 'aria-hidden': 'true' }, fuelBar)),
    stat('deer', 'Renas', deerEl, deerNote));

  const live = h('div', { class: 'trk-live' },
    h('div', { class: 'trk-next' }, nextLabel, nextEl), statusEl, track);
  const titleEl = h('h3', { id: 'trk-mission', class: 'trk-title' }, `Missão Natal ${christmas().year}`);
  const panel = h('section', { class: 'trk-panel', 'aria-labelledby': 'trk-mission' },
    h('div', { class: 'trk-head' }, titleEl, clockEl),
    live, controls, arrival, stats,
    h('p', { class: 'trk-quip' }, 'Movido a magia, cenouras e chocolate quente.'));

  body.append(h('div', { class: 'trk' }, stage, panel));
  const dialog = sceneDialog();
  dialog.dataset.wide = '';

  // ---------- Leituras do estado central ----------
  let base = { delivered: 0, pending: 0, fuel: 0, deer: 8 };
  function readStore() {
    const t = totals(ctx.store.get());
    base = { delivered: t.delivered, pending: Math.max(0, t.received - t.delivered), fuel: fuelFromMagic(t.magic), deer: t.reindeerAvailable, deerTotal: t.reindeerTotal };
    const d = reindeerText(t.reindeerAvailable, t.reindeerTotal);
    deerEl.textContent = d.value; deerNote.textContent = d.note;
    hud(true);
  }
  let hudAt = 0, shownSpeed = -1, shownGifts = -1, shownFuel = -1, shownTrack = -1;
  function hud(force) {
    const now = performance.now();
    const p = Math.round(progress * 1000) / 10;
    if (p !== shownTrack) {
      shownTrack = p;
      trackFill.style.transform = `scaleX(${progress})`;
      trackSleigh.style.left = `${p}%`;
    }
    if (!force && now - hudAt < 240) return;
    hudAt = now;
    let speed = 0;
    if (mode === 'flying') {
      const inMetro = metroStart > 0 && pos.leg >= metroStart;
      speed = inMetro ? 2140 + Math.round(Math.sin(now / 420) * 9) * 10 : 12480 + Math.round(Math.sin(now / 700) * 14 + Math.sin(now / 230) * 6) * 10;
    }
    if (speed !== shownSpeed) { shownSpeed = speed; speedEl.textContent = fmt(speed); }
    const gifts = base.delivered + Math.round(base.pending * progress);
    if (gifts !== shownGifts) { shownGifts = gifts; giftsEl.textContent = fmt(gifts); }
    const fuel = Math.max(0, base.fuel - Math.round(progress * 4));
    if (fuel !== shownFuel) { shownFuel = fuel; fuelEl.textContent = `${fuel}%`; fuelBar.style.transform = `scaleX(${fuel / 100})`; }
  }

  function tickClock() {
    const c = christmas();
    const m = clockMessage(c);
    clockEl.replaceChildren(m.lead, m.value ? ' ' : '', m.value ? h('b', {}, m.value) : '', m.tail ? ' ' + m.tail : '');
    clockEl.dataset.phase = c.phase;
    const title = `Missão Natal ${c.year}`;
    if (titleEl.textContent !== title) titleEl.textContent = title;
  }

  // ---------- Rota ----------
  function setDestination(id, announce) {
    destId = DESTINATIONS.includes(id) ? id : DEFAULT_DESTINATION;
    stops = buildRoute(destId);
    timeline = buildTimeline(stops);
    metroStart = stops.findIndex(s => s.metro);
    // Amostras da rota (linha pontilhada), com a altura do voo em cada ponto.
    samples = [];
    for (let i = 0; i < stops.length - 1; i++) {
      const a = stops[i].vec, b = stops[i + 1].vec;
      const w = angleBetween(a, b);
      const n = Math.max(1, Math.ceil(w / (2.6 * RAD)));
      const lift = legLift(w);
      for (let k = 1; k < n; k++) {
        const t = k / n, v = slerp(a, b, t);
        samples.push({ v, leg: i, t, s: 1 + lift * Math.sin(Math.PI * t) });
      }
    }
    // Trilho de progresso
    trackStops.replaceChildren(...stops.map((s, i) => h('i', { class: `trk-dot${i === stops.length - 1 ? ' trk-dot-end' : ''}${s.metro ? ' trk-dot-metro' : ''}`, style: { left: `${timeline.cum[i] * 100}%` } })));
    trackTo.textContent = stops.at(-1).name;
    // Radar: ligações e cidades na ordem da visita
    const order = stops.filter(s => s.metro);
    radarLinks.replaceChildren(...order.slice(1).map((s, i) => {
      const [x1, y1] = metroXY[order[i].id], [x2, y2] = metroXY[s.id];
      return h('line', { x1, y1, x2, y2 });
    }));
    radarCities.replaceChildren(...order.map((s, i) => {
      const [x, y] = metroXY[s.id], [dx, dy, anchor] = LABEL[s.id];
      return h('g', { class: `trk-r-city${i === order.length - 1 ? ' trk-r-dest' : ''}`, transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` },
        h('circle', { r: 9, class: 'trk-r-pulse' }), h('circle', { r: 4.2, class: 'trk-r-dot' }),
        h('text', { x: dx, y: dy, 'text-anchor': anchor }, s.name));
    }));
    restart(false);
    if (announce) setStatus(`Novo destino: ${stops.at(-1).name}. Rota recalculada com ${stops.length - 1} trechos.`);
  }
  const legLift = w => 0.11 * Math.min(1, w / 0.9);

  function restart(focus) {
    timers.forEach(clearTimeout); timers.clear();
    mode = 'idle'; progress = 0; arrivedAt = 0; lastReached = -1;
    sparks.length = 0;
    idleLon = cam.lon;
    arrival.hidden = true; live.hidden = false; controls.hidden = false;
    setRadar(false);
    stage.classList.remove('trk-arrived');
    updateFlight(true);
    setPlay();
    setStatus(`Pronto para decolar. Destino: ${stops.at(-1).name}.`);
    if (focus) playBtn.focus({ preventScroll: true });
    kickRender();
  }

  function setPlay() {
    const flying = mode === 'flying';
    playBtn.replaceChildren(icon(flying ? 'pausa' : 'play'), h('span', {}, flying ? 'Pausar' : mode === 'paused' ? 'Continuar viagem' : 'Iniciar viagem'));
  }
  function setStatus(text) { if (statusEl.textContent !== text) statusEl.textContent = text; }

  function togglePlay() {
    if (mode === 'flying') {
      mode = 'paused';
      setStatus(`Viagem pausada entre ${stops[pos.reached].name} e ${stops[pos.next].name}.`);
    } else if (mode === 'idle' || mode === 'paused') {
      if (base.deer <= 0) { toast('Nenhuma rena pronta para voo. Passe no estábulo e prepare a equipe.', 'erro'); return; }
      const first = mode === 'idle';
      mode = 'flying';
      userUntil = 0;
      setStatus(first ? `Decolagem autorizada! Próxima parada: ${stops[1].name}.` : `Viagem retomada. Próxima parada: ${stops[pos.next].name}.`);
    }
    setPlay(); describe(); hud(true); kickRender();
  }

  // Atualiza tudo o que depende do progresso. Textos só mudam quando muda a parada.
  function updateFlight(force) {
    pos = locate(progress, timeline.cum);
    const a = stops[pos.leg].vec, b = stops[pos.leg + 1].vec;
    const e = ease(pos.t);
    const w = angleBetween(a, b);
    sleigh.vec = slerp(a, b, e);
    sleigh.lift = legLift(w) * Math.sin(Math.PI * e);
    sleigh.ahead = slerp(a, b, Math.min(1, e + 0.03));
    sleigh.aheadLift = legLift(w) * Math.sin(Math.PI * Math.min(1, e + 0.03));
    sleigh.moving = pos.t > 0 && pos.t < 1;

    if (pos.reached !== lastReached || force) {
      const passed = lastReached >= 0 && pos.reached > lastReached && !pos.done;
      lastReached = pos.reached;
      nextEl.textContent = stops[pos.next].name;
      track.setAttribute('aria-valuenow', String(Math.round(timeline.cum[pos.reached] * 100)));
      track.setAttribute('aria-valuetext', `Parada ${pos.reached + 1} de ${stops.length}: ${stops[pos.reached].name}`);
      const dots = trackStops.children;
      for (let i = 0; i < dots.length; i++) dots[i].classList.toggle('trk-dot-on', i <= pos.reached && (progress > 0 || i === 0));
      const cities = radarCities.children, links = radarLinks.children;
      for (let i = 0; i < cities.length; i++) cities[i].classList.toggle('trk-r-on', metroStart >= 0 && pos.reached >= metroStart + i);
      for (let i = 0; i < links.length; i++) links[i].classList.toggle('trk-r-on', pos.reached >= metroStart + i + 1);
      if (passed) {
        const here = stops[pos.reached], next = stops[pos.next];
        setStatus(here.metro ? `Presentes entregues em ${here.name}. Próxima parada: ${next.name}.` : `O trenó passou por ${here.name}. Próxima parada: ${next.name}.`);
      }
      describe();
    }
    // Radar regional: entra quando o trenó se aproxima da primeira cidade da região.
    if (metroStart > 0 && mode !== 'arrived') {
      setRadar(progress > 0 && (pos.leg >= metroStart || (pos.leg === metroStart - 1 && pos.t > 0.62)));
      if (radarOn) placeRadarSleigh(e);
    }
  }

  function placeRadarSleigh(e) {
    let x, y;
    if (pos.leg < metroStart) {
      const [bx, by] = metroXY[stops[metroStart].id];
      const k = ease(clamp((pos.t - 0.62) / 0.38, 0, 1));
      x = 318 + (bx - 318) * k; y = -24 + (by + 24) * k;
    } else {
      const [ax, ay] = metroXY[stops[pos.leg].id], [bx, by] = metroXY[stops[pos.leg + 1].id];
      x = ax + (bx - ax) * e; y = ay + (by - ay) * e - Math.sin(Math.PI * e) * 15 - (reduced() ? 16 : 0);
    }
    radarSleigh.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
  }
  function setRadar(on) {
    if (on === radarOn) return;
    radarOn = on;
    radar.classList.toggle('trk-radar-on', on);
    if (on) setStatus(`O trenó entrou no Rio Grande do Sul. Radar regional ligado: próxima parada, ${stops[pos.next].name}.`);
  }

  function describe() {
    const dest = stops.at(-1).name;
    const where = mode === 'arrived' ? `O trenó chegou em ${dest}`
      : progress <= 0 ? 'O trenó está no Polo Norte'
      : `O trenó está entre ${stops[pos.reached].name} e ${stops[pos.next].name}`;
    canvas.setAttribute('aria-label', `Globo terrestre com a rota do trenó, do Polo Norte até ${dest}, em ${stops.length} paradas. ${where}. Use as setas do teclado ou os botões Girar para mover o globo.`);
  }

  function arrive() {
    mode = 'arrived'; progress = 1;
    updateFlight(true);
    hud(true);
    const dest = stops.at(-1);
    setStatus(`O Papai Noel chegou ${dest.prep} ${dest.name}! Missão cumprida.`);
    arrPrep.textContent = dest.prep; arrCity.textContent = dest.name;
    describe();
    const finish = () => {
      setRadar(false);
      arrivedAt = performance.now();
      stage.classList.add('trk-arrived');
      live.hidden = true; controls.hidden = true; arrival.hidden = false;
      arrTitle.focus({ preventScroll: true });
      body.scrollTop = 0;
      later(() => {
        project(dest.vec, 1);
        const r = canvas.getBoundingClientRect();
        const x = pz > 0 ? r.left + px : r.left + r.width / 2, y = pz > 0 ? r.top + py : r.top + r.height / 2;
        burst(x, y, { count: 28, spread: 130 });
      }, reduced() ? 0 : 520);
      kickRender();
    };
    if (radarOn && !reduced()) later(finish, 1500); else finish();
  }

  // ---------- Projeção ortográfica ----------
  function setCamera() {
    sl = Math.sin(cam.lon * RAD); cl = Math.cos(cam.lon * RAD);
    sp = Math.sin(cam.lat * RAD); cp = Math.cos(cam.lat * RAD);
  }
  function project(v, scale) {
    const x1 = v[0] * cl - v[2] * sl, z1 = v[0] * sl + v[2] * cl;
    const y2 = v[1] * cp - z1 * sp;
    pz = v[1] * sp + z1 * cp;
    px = view.cx + view.R * x1 * scale; py = view.cy - view.R * y2 * scale;
  }

  function resize(w, hh) {
    if (!w || !hh) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    view.w = w; view.h = hh; view.dpr = dpr;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(hh * dpr);
    view.R = Math.max(40, Math.min(w, hh) * 0.5 - Math.max(12, Math.min(w, hh) * 0.065));
    view.cx = w / 2; view.cy = hh / 2;
    const { cx, cy, R } = view;
    const ocean = g.createRadialGradient(cx + LIGHT[0] * R * 0.55, cy - LIGHT[1] * R * 0.55, R * 0.05, cx, cy, R);
    ocean.addColorStop(0, '#2459A6'); ocean.addColorStop(0.45, '#143C7A'); ocean.addColorStop(0.85, '#0A2452'); ocean.addColorStop(1, '#071938');
    const night = g.createRadialGradient(cx + LIGHT[0] * R * 0.7, cy - LIGHT[1] * R * 0.7, R * 0.5, cx + LIGHT[0] * R * 0.3, cy - LIGHT[1] * R * 0.3, R * 1.55);
    night.addColorStop(0, 'rgba(3,9,24,0)'); night.addColorStop(0.55, 'rgba(3,9,24,.38)'); night.addColorStop(1, 'rgba(3,9,24,.78)');
    const glow = g.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.24);
    glow.addColorStop(0, 'rgba(120,190,255,.0)'); glow.addColorStop(0.3, 'rgba(120,190,255,.42)'); glow.addColorStop(0.55, 'rgba(96,170,255,.14)'); glow.addColorStop(1, 'rgba(96,170,255,0)');
    const aurora = g.createRadialGradient(cx - R * 0.2, cy - R * 0.62, R * 0.5, cx - R * 0.2, cy - R * 0.62, R * 0.98);
    aurora.addColorStop(0, 'rgba(111,227,180,0)'); aurora.addColorStop(0.62, 'rgba(111,227,180,.30)'); aurora.addColorStop(1, 'rgba(111,227,180,0)');
    const rim = g.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    rim.addColorStop(0, 'rgba(210,235,255,.85)'); rim.addColorStop(0.5, 'rgba(150,200,255,.3)'); rim.addColorStop(1, 'rgba(120,170,255,.06)');
    view.grads = { ocean, night, glow, aurora, rim };
  }

  // ---------- Desenho ----------
  function draw(now) {
    const { w, h: H, cx, cy, R, dpr, grads } = view;
    if (!grads) return;
    setCamera();
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, H);
    const still = reduced();
    const T = still ? 0 : now / 1000;

    // Estrelas
    g.fillStyle = '#F5FAFF';
    for (const s of stars) {
      g.globalAlpha = 0.22 + 0.3 * (0.5 + 0.5 * Math.sin(T * 1.3 + s.ph));
      g.beginPath(); g.arc(s.x * w, s.y * H, s.r, 0, 6.2832); g.fill();
    }
    g.globalAlpha = 1;

    // Atmosfera e oceano
    g.fillStyle = grads.glow; g.beginPath(); g.arc(cx, cy, R * 1.24, 0, 6.2832); g.fill();
    g.fillStyle = grads.aurora; g.beginPath(); g.arc(cx - R * 0.2, cy - R * 0.62, R * 0.98, 0, 6.2832); g.fill();
    g.fillStyle = grads.ocean; g.beginPath(); g.arc(cx, cy, R, 0, 6.2832); g.fill();

    // Meridianos e paralelos
    g.strokeStyle = 'rgba(170,205,255,.11)'; g.lineWidth = 1; g.beginPath();
    for (const line of lines) {
      let pen = false;
      for (const v of line) {
        project(v, 1);
        if (pz > 0) { if (pen) g.lineTo(px, py); else g.moveTo(px, py); pen = true; } else pen = false;
      }
    }
    g.stroke();

    // Continentes: malha de pontos luminosos, agrupados por cor
    const paths = [new Path2D(), new Path2D(), new Path2D(), new Path2D(), new Path2D(), new Path2D()];
    const xyz = land.xyz, kinds = land.kind;
    const dot = clamp(R * GRID_STEP * RAD * 0.36, 0.9, 3.4);
    for (let i = 0, j = 0; i < land.count; i++, j += 3) {
      const vx = xyz[j], vy = xyz[j + 1], vz = xyz[j + 2];
      const x1 = vx * cl - vz * sl, z1 = vx * sl + vz * cl;
      const z2 = vy * sp + z1 * cp;
      if (z2 <= 0.03) continue;
      const y2 = vy * cp - z1 * sp;
      const lit = x1 * LIGHT[0] + y2 * LIGHT[1] + z2 * LIGHT[2];
      const p = paths[kinds[i] * 3 + (lit > 0.62 ? 2 : lit > 0.25 ? 1 : 0)];
      const sx = cx + R * x1, sy = cy - R * y2, r = dot * (0.5 + 0.5 * z2);
      p.moveTo(sx + r, sy); p.arc(sx, sy, r, 0, 6.2832);
    }
    for (let k = 0; k < 6; k++) { g.fillStyle = LAND_COLORS[k / 3 | 0][k % 3]; g.fill(paths[k]); }

    // Lado noturno e brilho da borda
    g.fillStyle = grads.night; g.beginPath(); g.arc(cx, cy, R, 0, 6.2832); g.fill();
    g.strokeStyle = grads.rim; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, R - 0.5, 0, 6.2832); g.stroke();

    // Rota pontilhada: dourado vivo no que já foi percorrido
    const curLeg = pos.leg, curT = ease(pos.t);
    const done = new Path2D(), todo = new Path2D();
    const rr = clamp(R * 0.0085, 0.9, 1.9);
    for (const s of samples) {
      project(s.v, s.s);
      if (pz <= 0.02) continue;
      const gone = progress > 0 && (s.leg < curLeg || (s.leg === curLeg && s.t <= curT));
      const p = gone ? done : todo, r = gone ? rr * 1.25 : rr;
      p.moveTo(px + r, py); p.arc(px, py, r, 0, 6.2832);
    }
    g.fillStyle = 'rgba(255,210,122,.42)'; g.fill(todo);
    g.fillStyle = '#FFD98F'; g.fill(done);

    // Vila no Polo Norte
    project(stops[0].vec, 1);
    if (pz > 0) {
      const pulse = 0.5 + 0.5 * Math.sin(T * 2.6);
      const halo = R * (0.07 + 0.035 * pulse);
      const gr = g.createRadialGradient(px, py, 0, px, py, halo);
      gr.addColorStop(0, 'rgba(255,226,163,.9)'); gr.addColorStop(0.4, 'rgba(255,210,122,.35)'); gr.addColorStop(1, 'rgba(255,210,122,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(px, py, halo, 0, 6.2832); g.fill();
      star(px, py, clamp(R * 0.034, 3.2, 7), '#FFE9B8');
    }

    // Paradas
    const fs = clamp(R * 0.075, 11, 15);
    g.font = `800 ${fs}px Nunito, "Segoe UI", system-ui, sans-serif`;
    g.textBaseline = 'middle';
    const last = stops.length - 1;
    const labels = [];
    for (let i = 1; i <= last; i++) {
      const s = stops[i];
      if (s.metro && i !== last && metroStart !== i) continue;   // a região aparece como um ponto só no globo
      if (s.metro && i !== last && stops[last].metro) continue;
      project(s.vec, 1);
      if (pz <= 0.06) continue;
      const reached = pos.reached >= i && progress > 0;
      const r = clamp(R * 0.017, 2.2, 4) * (i === last ? 1.35 : 1);
      g.beginPath(); g.arc(px, py, r + 2, 0, 6.2832); g.fillStyle = 'rgba(4,13,31,.7)'; g.fill();
      g.beginPath(); g.arc(px, py, r, 0, 6.2832);
      if (reached) { g.fillStyle = '#FFD27A'; g.fill(); } else { g.strokeStyle = i === last ? '#FFD27A' : 'rgba(255,226,163,.85)'; g.lineWidth = 1.4; g.stroke(); }
      if (i === last && mode !== 'arrived') {
        g.strokeStyle = `rgba(255,210,122,${0.5 - 0.3 * Math.sin(T * 3)})`; g.lineWidth = 1.2;
        g.beginPath(); g.arc(px, py, r + 4 + 1.5 * Math.sin(T * 3), 0, 6.2832); g.stroke();
      }
      const show = i === last || i === pos.next || (i === pos.reached && progress > 0);
      if (show && pz > 0.18) labels.push({ x: px, y: py, text: s.name, main: i === last, r });
    }
    if (pos.reached === 0 || pos.next === 0 || mode === 'idle') {
      project(stops[0].vec, 1);
      if (pz > 0.1) labels.push({ x: px, y: py, text: 'Polo Norte', main: false, r: 5 });
    }

    // Chegada: anéis de luz no destino
    if (mode === 'arrived' && arrivedAt) {
      project(stops[last].vec, 1);
      if (pz > 0) {
        const el = (now - arrivedAt) / 1000;
        g.lineWidth = 2;
        if (!still) for (let k = 0; k < 3; k++) {
          const e = (el < 2.6 ? el - k * 0.34 : (el - 2.6) % 2.8 - k * 2.8) / 1.6;
          if (e <= 0 || e >= 1) continue;
          const eo = 1 - (1 - e) * (1 - e);
          g.strokeStyle = `rgba(255,226,163,${(1 - e) * 0.9})`;
          g.beginPath(); g.arc(px, py, R * (0.05 + 0.5 * eo), 0, 6.2832); g.stroke();
        }
        const halo = R * (0.26 + (still ? 0 : 0.03 * Math.sin(T * 2.2)));
        const gr = g.createRadialGradient(px, py, 0, px, py, halo);
        gr.addColorStop(0, 'rgba(255,233,184,.75)'); gr.addColorStop(0.35, 'rgba(255,210,122,.3)'); gr.addColorStop(1, 'rgba(255,210,122,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(px, py, halo, 0, 6.2832); g.fill();
        g.strokeStyle = 'rgba(255,226,163,.8)'; g.lineWidth = 1.5;
        g.beginPath(); g.arc(px, py, R * 0.085, 0, 6.2832); g.stroke();
      }
    }

    // Rastro
    for (const s of sparks) {
      project(s.v, s.s);
      if (pz <= 0) continue;
      const k = 1 - s.age / s.life;
      g.globalAlpha = k * 0.9;
      g.fillStyle = s.c;
      g.beginPath(); g.arc(px + s.dx * (1 - k), py + s.dy * (1 - k), 0.6 + k * clamp(R * 0.011, 1.2, 2.4), 0, 6.2832); g.fill();
    }
    g.globalAlpha = 1;

    // Nomes das paradas (por cima de tudo, menos do trenó)
    g.lineJoin = 'round'; g.lineWidth = 3.5; g.strokeStyle = 'rgba(4,13,31,.9)';
    project(sleigh.vec, 1 + sleigh.lift);
    const slx = px, sly = py, slz = pz, sls = clamp(R * 0.0125, 1.15, 2.1);
    let stacked = 0;
    for (const l of labels) {
      const tw = g.measureText(l.text).width;
      const near = slz > 0 && Math.hypot(l.x - slx, l.y - sly) < 30 * sls;
      const right = l.x + l.r + 7 + tw < w - 4;
      let tx = right ? l.x + l.r + 7 : l.x - l.r - 7 - tw;
      let ty = clamp(l.y, fs * 0.7, H - fs * 0.7);
      if (near) { tx = slx - tw / 2; ty = clamp(sly + 15 * sls + fs * (0.6 + 1.1 * stacked++), fs * 0.7, H - fs * 0.7); }
      g.strokeText(l.text, clamp(tx, 4, w - tw - 4), ty);
      g.fillStyle = l.main ? '#FFE2A3' : '#F5FAFF';
      g.fillText(l.text, clamp(tx, 4, w - tw - 4), ty);
    }

    // Trenó
    project(sleigh.vec, 1 + sleigh.lift);
    const sx = px, sy = py, sz = pz;
    if (sz > -0.02) {
      if (sleigh.moving && sleigh.ahead) {
        project(sleigh.ahead, 1 + sleigh.aheadLift);
        const dx = px - sx, dy = py - sy;
        if (dx * dx + dy * dy > 0.02) sleigh.angle = Math.atan2(dy, dx);
      } else if (!sleigh.moving) sleigh.angle = Math.cos(sleigh.angle) < 0 ? Math.PI + 0.3 : -0.3;
      const bob = still || !sleigh.moving ? 0 : Math.sin(T * 7) * 1.1;
      drawSleigh(sx, sy + bob - (sleigh.moving ? 0 : clamp(R * 0.07, 7, 14)), sleigh.angle, clamp(R * 0.0125, 1.15, 2.1));
    }
  }

  function star(x, y, r, color) {
    g.fillStyle = color; g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI / 4) * i - Math.PI / 2, k = i % 2 ? r * 0.42 : r;
      g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
    }
    g.closePath(); g.fill();
  }

  // Silhueta do trenó com duas renas, desenhada apontando para +x.
  function drawSleigh(x, y, angle, s) {
    g.save();
    g.translate(x, y); g.rotate(angle);
    if (Math.cos(angle) < 0) g.scale(1, -1);
    g.scale(s, s);
    g.lineCap = 'round'; g.lineJoin = 'round';
    const body = () => {
      // Trenó
      g.beginPath(); g.moveTo(-17, -6.5); g.bezierCurveTo(-18.5, 1.5, -15, 3, -8, 3); g.lineTo(-4.5, 3); g.bezierCurveTo(-3, 0.5, -4, -2, -6.5, -2.6); g.lineTo(-10.5, -2.6); g.bezierCurveTo(-11.5, -5, -14, -7.5, -17, -6.5); g.closePath();
    };
    const deer = cx => {
      g.beginPath(); g.ellipse(cx, 0, 3.4, 1.75, 0, 0, 6.2832);
      g.moveTo(cx + 4.9, -2.6); g.arc(cx + 3.8, -2.6, 1.25, 0, 6.2832);
      g.closePath();
    };
    const lines = () => {
      g.beginPath();
      g.moveTo(-18.5, 5.4); g.lineTo(-5, 5.4); g.quadraticCurveTo(-1.8, 5.4, -1.6, 2.2);      // esqui
      g.moveTo(-14, 3); g.lineTo(-14, 5.4); g.moveTo(-7.5, 3); g.lineTo(-7.5, 5.4);
      g.moveTo(-5.5, -1.4); g.lineTo(15, -0.6);                                                 // rédeas
      for (const cx of [4.5, 13.5]) {
        g.moveTo(cx - 2.2, 1.2); g.lineTo(cx - 3.8, 4.6); g.moveTo(cx + 2.2, 1.2); g.lineTo(cx + 3.9, 4.4);   // pernas em galope
        g.moveTo(cx + 3.6, -3.7); g.lineTo(cx + 2.6, -6.2); g.moveTo(cx + 3.1, -5); g.lineTo(cx + 4.6, -6);   // galhada
      }
    };
    // Contorno escuro para destacar sobre os pontos do mapa
    g.strokeStyle = 'rgba(4,13,31,.85)'; g.lineWidth = 3.2;
    lines(); g.stroke(); body(); g.stroke(); deer(4.5); g.stroke(); deer(13.5); g.stroke();
    g.strokeStyle = '#FFE2A3'; g.lineWidth = 1.1; lines(); g.stroke();
    g.fillStyle = '#D2303F'; body(); g.fill(); g.strokeStyle = '#FFD27A'; g.lineWidth = 0.9; g.stroke();
    g.fillStyle = '#F2D6A8'; deer(4.5); g.fill(); deer(13.5); g.fill();
    g.fillStyle = '#F5FAFF'; g.beginPath(); g.arc(-11.5, -6.4, 2.1, 0, 6.2832); g.fill();          // Noel
    g.fillStyle = '#D2303F'; g.beginPath(); g.moveTo(-13.6, -7.2); g.lineTo(-11.2, -11); g.lineTo(-9.5, -7.4); g.closePath(); g.fill();
    g.fillStyle = '#FFD27A'; g.beginPath(); g.arc(18.6, -2.4, 0.95, 0, 6.2832); g.fill();          // focinho que brilha
    g.restore();
  }

  // ---------- Laço único de animação ----------
  let raf = 0, lastFrame = 0, stepTimer = 0;
  function frame(now) {
    raf = 0;
    if (!alive) return;
    const dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    if (mode === 'flying') {
      progress = Math.min(1, progress + dt / timeline.duration);
      updateFlight(false);
      if (sleigh.moving) {
        sparkClock += dt;
        while (sparkClock > 0.055) {
          sparkClock -= 0.055;
          if (sparks.length < 34) sparks.push({ v: sleigh.vec, s: 1 + sleigh.lift, age: 0, life: 0.7 + Math.random() * 0.5, dx: (Math.random() - 0.5) * 12, dy: 4 + Math.random() * 9, c: Math.random() < 0.3 ? '#FFF4DC' : '#FFD27A' });
        }
      }
      hud(false);
      if (progress >= 1) arrive();
    }
    for (let i = sparks.length - 1; i >= 0; i--) { sparks[i].age += dt; if (sparks[i].age >= sparks[i].life) sparks.splice(i, 1); }
    moveCamera(dt, now);
    draw(now);
    schedule();
  }
  function moveCamera(dt, now) {
    if (cam.kick) { const step = cam.kick * (1 - Math.exp(-dt * 7)); cam.lon = wrap180(cam.lon + step); cam.kick -= step; if (Math.abs(cam.kick) < 0.05) cam.kick = 0; }
    if (dragging) return;
    if (now < userUntil) {
      cam.lon = wrap180(cam.lon + cam.vLon * dt); cam.lat = clamp(cam.lat + cam.vLat * dt, -70, 70);
      const f = Math.exp(-dt * 3.2); cam.vLon *= f; cam.vLat *= f;
      idleLon = cam.lon;
      return;
    }
    let tLon, tLat, k = 2.4;
    if (mode === 'idle') { idleLon = wrap180(idleLon + dt * 7); tLon = idleLon; tLat = 34; k = 3; }
    else {
      const v = sleigh.vec;
      const lat = Math.asin(clamp(v[1], -1, 1)) / RAD;
      tLon = lat > 86 ? cam.lon : Math.atan2(v[0], v[2]) / RAD;
      tLat = clamp(lat * 0.78, -42, 56);
    }
    const a = 1 - Math.exp(-dt * k);
    cam.lon = wrap180(cam.lon + wrap180(tLon - cam.lon) * a);
    cam.lat += (tLat - cam.lat) * a;
  }
  function schedule() {
    if (!alive || document.hidden) return;
    if (reduced()) {
      // Movimento reduzido: sem laço contínuo. A viagem avança de parada em parada.
      if (mode === 'flying' && !stepTimer) stepTimer = setTimeout(step, 1150);
      return;
    }
    if (!raf) { if (!lastFrame) lastFrame = performance.now(); raf = requestAnimationFrame(frame); }
  }
  function step() {
    stepTimer = 0;
    if (!alive || mode !== 'flying') return;
    if (!reduced()) { lastFrame = performance.now(); schedule(); return; }
    progress = timeline.cum[Math.min(timeline.cum.length - 1, pos.reached + 1)];
    updateFlight(false); hud(true);
    if (progress >= 1) arrive();
    renderStatic();
    schedule();
  }
  // Quadro estático (movimento reduzido): câmera direto no alvo, um desenho só.
  function renderStatic() {
    if (!alive) return;
    if (!dragging && performance.now() >= userUntil) {
      if (mode === 'idle') { cam.lat = 34; }
      else {
        const v = sleigh.vec, lat = Math.asin(clamp(v[1], -1, 1)) / RAD;
        if (lat <= 86) cam.lon = Math.atan2(v[0], v[2]) / RAD;
        cam.lat = clamp(lat * 0.78, -42, 56);
      }
    }
    sparks.length = 0;
    draw(performance.now());
  }
  function kickRender() { if (reduced()) { renderStatic(); schedule(); } else { lastFrame = performance.now(); schedule(); } }

  // ---------- Interação com o globo ----------
  const onDown = e => {
    if (e.button > 0) return;
    dragging = true; lastPX = e.clientX; lastPY = e.clientY; cam.vLon = cam.vLat = 0; cam.kick = 0;
    try { canvas.setPointerCapture(e.pointerId); } catch { /* ponteiro já solto */ }
    canvas.classList.add('trk-grabbing');
  };
  let moveAt = 0;
  const onMove = e => {
    if (!dragging) return;
    const k = 1 / (view.R * RAD), dx = e.clientX - lastPX, dy = e.clientY - lastPY;
    lastPX = e.clientX; lastPY = e.clientY;
    const now = performance.now(), dt = Math.max(0.008, (now - moveAt) / 1000); moveAt = now;
    cam.lon = wrap180(cam.lon - dx * k); cam.lat = clamp(cam.lat + dy * k, -70, 70);
    cam.vLon = clamp((-dx * k) / dt, -220, 220) * 0.6; cam.vLat = clamp((dy * k) / dt, -160, 160) * 0.4;
    userUntil = now + 3000;
    if (reduced()) renderStatic();
  };
  const onUp = () => {
    if (!dragging) return;
    dragging = false; userUntil = performance.now() + 3000;
    if (performance.now() - moveAt > 90) cam.vLon = cam.vLat = 0;
    canvas.classList.remove('trk-grabbing');
    if (reduced()) later(renderStatic, 3050);
  };
  const onKey = e => {
    const d = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }[e.key];
    if (!d) return;
    e.preventDefault();
    cam.vLon = cam.vLat = 0;
    cam.lat = clamp(cam.lat + d[1], -70, 70);
    userUntil = performance.now() + 3000;
    if (reduced()) { cam.lon = wrap180(cam.lon + d[0]); renderStatic(); } else { cam.kick += d[0]; schedule(); }
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  canvas.addEventListener('keydown', onKey);

  const onVisible = () => { if (!document.hidden) { lastFrame = performance.now(); kickRender(); } };
  document.addEventListener('visibilitychange', onVisible);
  const observer = new ResizeObserver(entries => {
    const r = entries[0].contentRect;
    resize(Math.round(r.width), Math.round(r.height));
    if (reduced()) renderStatic(); else if (!raf) draw(performance.now());
  });
  observer.observe(stage);
  const unsubscribe = ctx.store.subscribe(readStore);
  const clockTimer = setInterval(tickClock, 1000);
  // As fontes podem chegar depois do primeiro quadro estático.
  document.fonts?.ready?.then(() => { if (alive && reduced()) renderStatic(); });

  api.onCleanup(() => {
    alive = false;
    cancelAnimationFrame(raf); raf = 0;
    clearTimeout(stepTimer); clearInterval(clockTimer);
    timers.forEach(clearTimeout); timers.clear();
    observer.disconnect(); unsubscribe();
    document.removeEventListener('visibilitychange', onVisible);
    canvas.removeEventListener('pointerdown', onDown);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerup', onUp);
    canvas.removeEventListener('pointercancel', onUp);
    canvas.removeEventListener('keydown', onKey);
    delete dialog.dataset.wide;
    sparks.length = 0;
  });

  // ---------- Partida ----------
  setCamera();
  setDestination(destId, false);
  readStore();
  tickClock();
  const box = stage.getBoundingClientRect();
  resize(Math.round(box.width), Math.round(box.height));
  kickRender();

  // Gancho de inspeção usado só pelos testes de navegador locais.
  if (new URLSearchParams(location.search).has('trk-debug')) {
    window.__trk = {
      state: () => ({ mode, progress, reached: pos.reached, radarOn, raf: !!raf, sparks: sparks.length, points: land.count, duration: timeline.duration, cam: { ...cam } }),
      seek: p => { progress = clamp(p, 0, 0.9999); updateFlight(true); hud(true); kickRender(); }
    };
    api.onCleanup(() => { delete window.__trk; });
  }
}
