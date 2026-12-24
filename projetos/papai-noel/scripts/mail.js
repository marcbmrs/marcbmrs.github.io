// Correio do Polo Norte: a cartinha é escrita na própria folha, selada numa cerimônia curta
// e pode virar imagem ou impressão. O texto nunca sai deste aparelho nem vai para o estado.
import { h, icon, button, loadCss, openScene, toast, burstAt, buzz, reduced, downloadCanvas } from './ui.js';

export const LIMITS = { name: 24, message: 400, wish: 80 };
export const MAX_STICKERS = 4;

export const PAPERS = [
  { id: 'classico', label: 'Clássico', bg: '#FFF4DC', ink: '#2B1A12', accent: '#801522', line: '#C69240' },
  { id: 'flocos', label: 'Flocos', bg: '#E6F0FC', ink: '#0F2748', accent: '#102B56', line: '#6F97CF' },
  { id: 'pinheiros', label: 'Pinheiros', bg: '#E9F4EA', ink: '#0F3328', accent: '#104638', line: '#167A56' },
  { id: 'bengalas', label: 'Bengalas', bg: '#FFF7F3', ink: '#3A1418', accent: '#B91C2B', line: '#B91C2B' }
];
const paperById = id => PAPERS.find(p => p.id === id) || PAPERS[0];

// ---------- Funções puras (testadas em tests/mail.test.js) ----------
export const normalize = text => String(text ?? '').replace(/\r\n?/g, '\n');

export function validate(draft) {
  const errors = {};
  const name = normalize(draft.name).trim();
  const message = normalize(draft.message).trim();
  const wish = normalize(draft.wish).trim();
  if (!name) errors.name = 'Assine com seu primeiro nome ou apelido.';
  else if (name.length > LIMITS.name) errors.name = `O nome pode ter até ${LIMITS.name} caracteres.`;
  if (!message) errors.message = 'Conte alguma coisa ao Papai Noel antes de selar.';
  else if (message.length > LIMITS.message) errors.message = `A mensagem pode ter até ${LIMITS.message} caracteres.`;
  if (wish.length > LIMITS.wish) errors.wish = `O pedido pode ter até ${LIMITS.wish} caracteres.`;
  return errors;
}

// Quebra de linha manual para o canvas. measure(texto) devolve a largura em pixels.
export function wrapLines(text, maxWidth, measure) {
  const lines = [];
  for (const paragraph of normalize(text).split('\n')) {
    if (!paragraph.trim()) { lines.push(''); continue; }
    let line = '';
    for (const word of paragraph.split(/[ \t]+/).filter(Boolean)) {
      const attempt = line ? `${line} ${word}` : word;
      if (measure(attempt) <= maxWidth) { line = attempt; continue; }
      if (line) lines.push(line);
      line = '';
      // Palavra maior que a linha: quebra por caractere (por ponto de código, para não partir emoji).
      for (const ch of Array.from(word)) {
        if (line && measure(line + ch) > maxWidth) { lines.push(line); line = ch; }
        else line += ch;
      }
    }
    lines.push(line);
  }
  return lines;
}

export function toggleSticker(slots, id) {
  const next = slots.slice();
  const at = next.indexOf(id);
  if (at >= 0) { next[at] = null; return { slots: next, changed: 'removed', slot: at }; }
  const free = next.indexOf(null);
  if (free < 0) return { slots: next, changed: 'full', slot: -1 };
  next[free] = id;
  return { slots: next, changed: 'added', slot: free };
}

// ---------- Adesivos: uma única descrição serve ao SVG da tela e ao canvas da imagem ----------
const circ = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0z`;
const STICKERS = [
  { id: 'estrela', label: 'Estrela', shapes: [
    { d: 'M24 4l6 12.6 13.8 1.7-10.2 9.5 2.7 13.7L24 34.8 11.700 41.500l2.700-13.700L4.200 18.300 18 16.600z', fill: '#FFD27A' },
    { d: circ(20, 22, 1.6) + circ(28, 22, 1.6), fill: '#6B3F1F' },
    { d: 'M20.500 27q3.500 3 7 0', fill: 'none', stroke: '#6B3F1F', sw: 1.6 }
  ] },
  { id: 'pinheiro', label: 'Pinheiro', shapes: [
    { d: 'M21 38h6v7h-6z', fill: '#7A4A2B' },
    { d: 'M24 5l8.500 11h-4.500l8 10.500h-5.500L39.500 39h-31l9-12.500H12L20 16h-4.500z', fill: '#167A56' },
    { d: 'M15.500 16h17M12 26.500h24', fill: 'none', stroke: '#F5FAFF', sw: 2 },
    { d: circ(20, 22, 2) + circ(30, 33, 2.2), fill: '#B91C2B' },
    { d: circ(28, 21, 1.8) + circ(18, 33, 2), fill: '#FFD27A' },
    { d: 'M24 1.500l1.300 2.700 3 .4-2.200 2 .6 3-2.700-1.500-2.700 1.500.6-3-2.200-2 3-.4z', fill: '#FFD27A' }
  ] },
  { id: 'presente', label: 'Presente', shapes: [
    { d: 'M8 21h32v22H8z', fill: '#B91C2B' },
    { d: 'M5.500 13.500h37v8.500h-37z', fill: '#801522' },
    { d: 'M20.500 13.500h7V43h-7z', fill: '#FFD27A' },
    { d: 'M24 13.500c-2.500-8-12.500-9-12-3.500.3 3.200 6 3.500 12 3.500zM24 13.500c2.500-8 12.500-9 12-3.500-.3 3.200-6 3.500-12 3.500z', fill: '#FFD27A' },
    { d: 'M24 13.500c-1.500-4-6-5.500-7-3.500M24 13.500c1.500-4 6-5.500 7-3.500', fill: 'none', stroke: '#C69240', sw: 1.4 }
  ] },
  { id: 'floco', label: 'Floco de neve', shapes: [
    { d: circ(24, 24, 20), fill: '#102B56' },
    { d: 'M24 9.500v29M11.400 16.800l25.200 14.400M11.400 31.200l25.200-14.400M20.500 11.500L24 15l3.500-3.500M20.500 36.500L24 33l3.500 3.500M11.300 22l4.800-1.300-1.300-4.800M36.700 26l-4.800 1.300 1.300 4.800M11.300 26l4.800 1.300-1.300 4.800M36.700 22l-4.800-1.300 1.300-4.800', fill: 'none', stroke: '#F5FAFF', sw: 2.2 }
  ] },
  { id: 'rena', label: 'Rena', shapes: [
    { d: 'M17 17c-1.500-4.500-4.500-6.500-9-7M12.500 12.200V6M31 17c1.500-4.500 4.500-6.500 9-7M35.500 12.200V6', fill: 'none', stroke: '#C69240', sw: 3 },
    { d: 'M12 18c-4-1-7 0-8.500 3 3 2 6.500 2 9 0zM36 18c4-1 7 0 8.500 3-3 2-6.500 2-9 0z', fill: '#8A5230' },
    { d: 'M24 14c8.500 0 13 6 13 13 0 4.500-2.500 7.500-4.500 9.500-1.500 4.500-4.500 7.500-8.500 7.500s-7-3-8.500-7.500c-2-2-4.500-5-4.500-9.500 0-7 4.500-13 13-13z', fill: '#A8683A' },
    { d: 'M24 29c5 0 8 3 8 7.500S28.500 44 24 44s-8-3-8-7.500 3-7.500 8-7.500z', fill: '#E8CFA0' },
    { d: circ(24, 33, 4), fill: '#B91C2B' },
    { d: circ(22.700, 31.800, 1.1), fill: '#FFF4DC' },
    { d: circ(18.500, 25, 2) + circ(29.500, 25, 2), fill: '#2B1A12' }
  ] },
  { id: 'boneco', label: 'Boneco de neve', shapes: [
    { d: circ(24, 33, 12), fill: '#F5FAFF', stroke: '#9DB7D8', sw: 1.2 },
    { d: circ(24, 16.500, 8.500), fill: '#F5FAFF', stroke: '#9DB7D8', sw: 1.2 },
    { d: 'M14.500 9.500h19v2.500h-19zM17.500 2.500h13v7h-13z', fill: '#102B56' },
    { d: 'M17.500 7.500h13v2h-13z', fill: '#B91C2B' },
    { d: 'M15.500 22.500c5 3 12 3 17 0l1 3.500c-2 1-4 1.800-6 2.200l1.500 7-4 .8-1.500-7.300c-3 .2-6.500-.7-9-2.200z', fill: '#B91C2B' },
    { d: circ(21, 15.500, 1.3) + circ(27, 15.500, 1.3) + circ(24, 35, 1.4) + circ(24, 40, 1.4), fill: '#2B1A12' },
    { d: 'M24 17.500l6.500 1.800L24 20.500z', fill: '#E8792B' }
  ] }
];
const stickerById = id => STICKERS.find(s => s.id === id);
const SLOT_TILT = [-9, 8, 7, -8];

function stickerSvg(id, cls = '') {
  const s = stickerById(id);
  const outline = s.shapes.map(sh => h('path', { d: sh.d, fill: '#fff', stroke: '#fff', 'stroke-width': 5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
  const art = s.shapes.map(sh => h('path', { d: sh.d, fill: sh.fill || 'none', stroke: sh.stroke || 'none', 'stroke-width': sh.sw || 0, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
  return h('svg', { class: `mail-stk-art ${cls}`.trim(), viewBox: '-3 -3 54 54', 'aria-hidden': 'true', focusable: 'false' }, h('g', {}, outline), h('g', {}, art));
}

// ---------- Rascunho: vive só na memória desta página ----------
const blankDraft = paper => ({ name: '', message: '', wish: '', paper: paper || 'classico', stickers: [null, null, null, null] });
let draft = blankDraft();

export async function open(ctx) {
  await loadCss('styles/mail.css');
  openScene({
    id: 'correio', theme: 'papel', title: 'Correio do Polo Norte', kicker: 'Cartinhas para o Noel',
    render: (body, api) => renderForm(body, api, ctx)
  });
}

// ---------- Objetos de mesa ----------
function quillArt() {
  return h('svg', { class: 'mail-quill', viewBox: '0 0 96 110', 'aria-hidden': 'true', focusable: 'false' },
    // pena
    h('g', { class: 'mail-quill-pen' },
      h('path', { d: 'M38 84C30 56 40 22 76 4c6 26-6 58-34 78z', fill: '#F5FAFF' }),
      h('path', { d: 'M38 84C30 56 40 22 76 4c-18 22-28 48-34 78z', fill: '#D5E4F5' }),
      h('path', { d: 'M76 4C58 28 46 56 36 92', fill: 'none', stroke: '#C69240', 'stroke-width': 2.2, 'stroke-linecap': 'round' }),
      h('path', { d: 'M50 40l-9 2M56 28l-9 1M46 54l-8 3M62 34l8-6M56 48l9-5M50 62l8-5', fill: 'none', stroke: '#9DB7D8', 'stroke-width': 1.4, 'stroke-linecap': 'round' })),
    // tinteiro
    h('ellipse', { cx: 40, cy: 103, rx: 30, ry: 5, fill: '#00000040' }),
    h('path', { d: 'M18 78c0-6 6-9 10-9h24c4 0 10 3 10 9v16c0 5-4 9-9 9H27c-5 0-9-4-9-9z', fill: '#102B56' }),
    h('path', { d: 'M24 80c0-3 3-5 6-5h5v22h-5c-3 0-6-2-6-5z', fill: '#ffffff26' }),
    h('path', { d: 'M28 62h24v9H28z', fill: '#081B38' }),
    h('path', { d: 'M26 60h28v4H26z', fill: '#C69240' }),
    h('path', { d: 'M27 84h26v9H27z', fill: '#FFF4DC' }),
    h('path', { d: 'M31 88.500h18', fill: 'none', stroke: '#801522', 'stroke-width': 1.6, 'stroke-linecap': 'round' }));
}

function sealArt(cls = '') {
  // Selo de cera do Polo Norte: floco dourado em cera vermelha.
  return h('svg', { class: `mail-seal-art ${cls}`.trim(), viewBox: '0 0 60 60', 'aria-hidden': 'true', focusable: 'false' },
    h('path', { d: 'M30 3c5 0 7 4 12 5s9 1 11 6-1 8 0 13 5 8 3 13-7 5-10 9-3 9-8 10-8-3-13-3-9 3-13 0-3-8-6-12-8-6-7-11 5-7 6-12-1-10 4-13 8 0 13-2 4-3 8-3z', fill: '#B91C2B' }),
    h('circle', { cx: 30, cy: 30, r: 18, fill: '#801522' }),
    h('circle', { cx: 30, cy: 30, r: 18, fill: 'none', stroke: '#FFD27A', 'stroke-width': 1.2, 'stroke-dasharray': '1.500 3' }),
    h('path', { d: 'M30 16v28M17.900 23l24.200 14M17.900 37l24.200-14M26.500 18.500L30 22l3.500-3.500M26.500 41.500L30 38l3.500 3.500', fill: 'none', stroke: '#FFD27A', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    h('path', { d: 'M15 14c3-3 7-5 11-5', fill: 'none', stroke: '#ffffff66', 'stroke-width': 2.4, 'stroke-linecap': 'round' }));
}

function mailboxArt() {
  return h('svg', { class: 'mail-box-art', viewBox: '0 0 130 180', 'aria-hidden': 'true', focusable: 'false' },
    h('ellipse', { cx: 55, cy: 172, rx: 46, ry: 8, fill: '#F5FAFF' }),
    h('path', { d: 'M49 104h12v66H49z', fill: '#5B3620' }),
    h('path', { d: 'M49 104h5v66h-5z', fill: '#7A4A2B' }),
    h('g', { class: 'mail-box-flag' },
      h('path', { d: 'M92 52h4v46h-4z', fill: '#C69240' }),
      h('path', { d: 'M96 52h20l-5 8 5 8H96z', fill: '#FFD27A' }),
      h('circle', { cx: 94, cy: 96, r: 5, fill: '#FFD27A', stroke: '#8A5A1A', 'stroke-width': 1.5 })),
    h('g', { class: 'mail-box-body' },
      h('path', { d: 'M14 108V56a41 41 0 0 1 82 0v52z', fill: '#B91C2B' }),
      h('path', { d: 'M14 108V56a41 41 0 0 1 20-35c-6 9-8 20-8 35v52z', fill: '#D2303F' }),
      h('path', { d: 'M76 21a41 41 0 0 1 20 35v52H84V56c0-15-2-26-8-35z', fill: '#801522' }),
      h('path', { d: 'M14 100h82v8H14z', fill: '#801522' }),
      h('path', { d: 'M14 108V56a41 41 0 0 1 82 0v52z', fill: 'none', stroke: '#FFD27A', 'stroke-width': 2 }),
      h('rect', { class: 'mail-box-slot', x: 31, y: 50, width: 48, height: 9, rx: 4.5, fill: '#2A0A0E', stroke: '#FFD27A', 'stroke-width': 1.5 }),
      h('rect', { x: 31, y: 70, width: 48, height: 20, rx: 3, fill: '#FFD27A', stroke: '#8A5A1A', 'stroke-width': 1.2 }),
      h('text', { x: 55, y: 79.500, 'text-anchor': 'middle', 'font-size': 7, 'font-weight': 900, fill: '#3A1F0C', 'font-family': 'Nunito, sans-serif', 'letter-spacing': '.6' }, 'CORREIO'),
      h('text', { x: 55, y: 87, 'text-anchor': 'middle', 'font-size': 5.6, 'font-weight': 800, fill: '#3A1F0C', 'font-family': 'Nunito, sans-serif', 'letter-spacing': '.5' }, 'POLO NORTE'),
      h('path', { d: 'M12 44C14 22 32 9 55 9s41 13 43 35c-6-5-10 2-16-2s-9-4-14 0-9-5-15-2-9 6-14 1-9 6-14 2-8-3-13 1z', fill: '#F5FAFF' })));
}

// ---------- Folha ----------
function stickerOnSheet(id, slot, fresh) {
  const el = h('span', { class: `mail-stk${fresh ? ' is-new' : ''}`, dataset: { slot: String(slot) }, style: { '--tilt': `${SLOT_TILT[slot]}deg` }, 'aria-hidden': 'true' }, stickerSvg(id));
  return el;
}
function syncStickers(sheet, slots, freshSlot = -1) {
  sheet.querySelectorAll('.mail-stk').forEach(el => {
    const slot = Number(el.dataset.slot);
    if (slots[slot] == null || el.dataset.id !== slots[slot]) el.remove();
  });
  slots.forEach((id, slot) => {
    if (id == null || sheet.querySelector(`.mail-stk[data-slot="${slot}"]`)) return;
    const el = stickerOnSheet(id, slot, slot === freshSlot);
    el.dataset.id = id;
    sheet.append(el);
  });
}

function renderForm(body, api, ctx) {
  let sealing = false;
  const fields = {};
  const sheet = h('form', { class: 'mail-paper mail-sheet', novalidate: true, dataset: { paper: draft.paper }, 'aria-labelledby': 'mail-titulo' });

  // Um campo "na folha": rótulo discreto, contador e erro ligados por aria-describedby.
  const field = (key, { label, hint, control, cls = '' }) => {
    const id = `mail-${key}`;
    const count = h('small', { id: `${id}-conta`, class: 'mail-count' });
    const error = h('span', { id: `${id}-erro`, class: 'mail-err', 'aria-live': 'polite' });
    control.id = id;
    control.setAttribute('aria-describedby', `${id}-erro ${id}-conta`);
    control.setAttribute('maxlength', LIMITS[key]);
    control.value = draft[key];
    const refresh = () => {
      const n = control.value.length;
      count.textContent = `${n}/${LIMITS[key]}`;
      count.classList.toggle('is-near', n >= LIMITS[key] * 0.9);
    };
    control.addEventListener('input', () => {
      draft[key] = control.value;
      refresh();
      if (control.getAttribute('aria-invalid') === 'true' && !validate(draft)[key]) setError(key, '');
      if (control.tagName === 'TEXTAREA') grow(control);
    });
    refresh();
    fields[key] = { control, error };
    return h('div', { class: `mail-f ${cls}`.trim() },
      h('label', { class: 'mail-lab', for: id }, h('span', {}, label, hint && h('em', {}, ` ${hint}`)), count),
      control, error);
  };
  const setError = (key, text) => {
    const f = fields[key];
    f.error.textContent = text || '';
    if (text) f.control.setAttribute('aria-invalid', 'true'); else f.control.removeAttribute('aria-invalid');
  };
  const grow = ta => { ta.style.height = 'auto'; ta.style.height = `${ta.scrollHeight + 2}px`; };

  const message = h('textarea', { class: 'mail-text', rows: 5, required: true, autocomplete: 'off', placeholder: 'Este ano eu…' });
  const wish = h('input', { class: 'mail-line', type: 'text', autocomplete: 'off', placeholder: 'Uma surpresa' });
  const name = h('input', { class: 'mail-line mail-sign', type: 'text', required: true, autocomplete: 'off', autocapitalize: 'words', spellcheck: false, placeholder: 'Seu nome' });

  sheet.append(
    h('h3', { id: 'mail-titulo', class: 'mail-title' }, 'Escreva sua cartinha para o Papai Noel'),
    h('p', { class: 'mail-dear', 'aria-hidden': 'true' }, 'Querido Papai Noel,'),
    field('message', { label: 'Sua mensagem', control: message }),
    field('wish', { label: 'Meu pedido de Natal', hint: '(se quiser)', control: wish }),
    h('div', { class: 'mail-signrow' },
      h('div', { class: 'mail-signcol' },
        h('p', { class: 'mail-bye', 'aria-hidden': 'true' }, 'Com carinho,'),
        field('name', { label: 'Primeiro nome ou apelido', control: name })),
      quillArt())
  );
  syncStickers(sheet, draft.stickers);

  // Bandeja da mesa: papéis e adesivos.
  const papers = h('div', { class: 'mail-papers', role: 'radiogroup', 'aria-label': 'Modelo de papel' },
    PAPERS.map(p => h('label', { class: 'mail-swatch' },
      h('input', { class: 'sr', type: 'radio', name: 'mail-papel', value: p.id, checked: p.id === draft.paper,
        onchange: () => { draft.paper = p.id; sheet.dataset.paper = p.id; } }),
      h('span', { class: 'mail-swatch-art mail-paper', dataset: { paper: p.id }, 'aria-hidden': 'true' }, h('i', {}), h('i', {}), h('i', {})),
      h('span', { class: 'mail-swatch-name' }, p.label))));

  const stickerButtons = STICKERS.map(s => h('button', {
    type: 'button', class: 'mail-pick', 'aria-pressed': String(draft.stickers.includes(s.id)), 'aria-label': `Adesivo ${s.label.toLowerCase()}`,
    onclick: e => {
      const result = toggleSticker(draft.stickers, s.id);
      if (result.changed === 'full') { toast(`Cabem até ${MAX_STICKERS} adesivos. Toque em um colado para descolar.`, 'info'); return; }
      draft.stickers = result.slots;
      e.currentTarget.setAttribute('aria-pressed', String(result.changed === 'added'));
      syncStickers(sheet, draft.stickers, result.changed === 'added' ? result.slot : -1);
      stickerCount.textContent = `${draft.stickers.filter(Boolean).length} de ${MAX_STICKERS}`;
      buzz(8);
    }
  }, stickerSvg(s.id)));
  const stickerCount = h('small', { class: 'mail-tray-count', 'aria-live': 'polite' }, `${draft.stickers.filter(Boolean).length} de ${MAX_STICKERS}`);

  const tray = h('section', { class: 'mail-tray', 'aria-label': 'Papel e adesivos' },
    h('p', { class: 'mail-tray-h' }, 'Papel de carta'),
    papers,
    h('p', { class: 'mail-tray-h' }, h('span', {}, 'Adesivos'), stickerCount),
    h('div', { class: 'mail-picks', role: 'group', 'aria-label': 'Adesivos para colar na folha' }, stickerButtons));

  const submit = button('Selar a cartinha', { icon: 'carta', type: 'submit', kind: 'wide big' });
  submit.setAttribute('form', 'mail-form');
  sheet.id = 'mail-form';

  sheet.addEventListener('submit', e => {
    e.preventDefault();
    if (sealing) return;
    const errors = validate(draft);
    for (const key of Object.keys(fields)) setError(key, errors[key]);
    const first = ['message', 'wish', 'name'].find(k => errors[k]);
    if (first) {
      fields[first].control.focus();
      toast('Falta um detalhe na cartinha.', 'erro');
      return;
    }
    const result = ctx.store.registerLetter();
    if (!result.ok) { toast(result.error, 'erro'); return; }
    sealing = true;
    const letter = {
      name: normalize(draft.name).trim(), message: normalize(draft.message).trim(), wish: normalize(draft.wish).trim(),
      paper: draft.paper, stickers: draft.stickers.slice()
    };
    draft = blankDraft(draft.paper);
    if (reduced()) api.step(b => renderResult(b, api, ctx, letter));
    else api.step(b => renderCeremony(b, api, ctx, letter));
  });

  body.append(h('div', { class: 'mail' },
    tray,
    sheet,
    h('p', { class: 'mail-warn' }, icon('trava'), h('span', {}, 'A carta é de brincadeira e fica só neste aparelho. Não escreva endereço, telefone, escola ou idade.')),
    h('div', { class: 'mail-go' }, submit)));
  grow(message);
}

// ---------- Cerimônia do selo (~3,5 s) ----------
const EASE_OUT = 'cubic-bezier(.16,.84,.3,1)';
const EASE_IO = 'cubic-bezier(.5,0,.2,1)';
const SPRING = 'cubic-bezier(.34,1.56,.64,1)';

function envelope({ closed = false } = {}) {
  const back = h('i', { class: 'mail-env-back' });
  const front = h('i', { class: 'mail-env-front' });
  const flap = h('i', { class: 'mail-env-flap' }, h('i', { class: 'mail-env-shade' }));
  const seal = h('span', { class: 'mail-seal' }, sealArt());
  const env = h('div', { class: `mail-env${closed ? ' is-closed' : ''}`, 'aria-hidden': 'true' }, back, flap, front, seal);
  return { env, back, front, flap, seal };
}

function renderCeremony(body, api, ctx, letter) {
  let alive = true;
  const anims = [];
  const timers = [];
  api.onCleanup(() => { alive = false; timers.forEach(clearTimeout); anims.forEach(a => { try { a.cancel(); } catch { /* já terminou */ } }); });
  const play = (el, frames, options) => {
    const a = el.animate(frames, { fill: 'forwards', easing: EASE_OUT, ...options });
    anims.push(a);
    return a.finished.then(() => alive, () => false);
  };
  const pause = ms => new Promise(resolve => timers.push(setTimeout(resolve, ms)));
  const finish = () => { if (alive) api.step(b => renderResult(b, api, ctx, letter)); };

  const panel = (cls, kids) => h('div', { class: `mail-fold-p ${cls}` }, kids, h('i', { class: 'mail-fold-shade' }));
  const top = panel('is-top', h('span', { class: 'mail-fold-dear' }, 'Querido Papai Noel,'));
  const mid = panel('is-mid');
  const bot = panel('is-bot', h('span', { class: 'mail-fold-sign' }, letter.name));
  const fold = h('div', { class: 'mail-fold' }, h('div', { class: 'mail-fold-in mail-paper', dataset: { paper: letter.paper } }, mid, bot, top));
  const { env, back, front, flap, seal } = envelope();
  env.insertBefore(fold, front);
  const box = h('div', { class: 'mail-box' }, mailboxArt());
  const caption = h('p', { class: 'mail-cap', role: 'status', 'aria-live': 'polite' });
  const say = text => { caption.textContent = text; };

  body.append(h('div', { class: 'mail mail-ceremony' },
    h('div', { class: 'mail-stage', 'aria-hidden': 'true' }, env, box),
    caption,
    h('div', { class: 'mail-skip' }, button('Pular animação', { kind: 'ghost', onclick: finish }))));

  const flag = box.querySelector('.mail-box-flag');
  const boxBody = box.querySelector('.mail-box-body');
  const slot = box.querySelector('.mail-box-slot');

  (async () => {
    await pause(150);
    if (!alive) return;
    say('Dobrando a cartinha…');
    // 1. A folha respira (antecipação) e dobra em três.
    play(fold, [{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-6px) scale(1.035)', offset: 0.45 }, { transform: 'translateY(0) scale(1)' }], { duration: 300 });
    play(bot.firstChild, [{ opacity: 1 }, { opacity: 0 }], { duration: 180, delay: 80 });
    play(top.firstChild, [{ opacity: 1 }, { opacity: 0 }], { duration: 180, delay: 290 });
    play(bot.lastChild, [{ opacity: 0 }, { opacity: 0.16 }], { duration: 400, delay: 80 });
    play(bot, [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(178deg)' }], { duration: 400, delay: 80, easing: EASE_IO });
    play(top.lastChild, [{ opacity: 0 }, { opacity: 0.1 }], { duration: 400, delay: 290 });
    if (!await play(top, [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(-178deg)' }], { duration: 400, delay: 290, easing: EASE_IO })) return;

    // 2. O envelope sobe por baixo.
    for (const part of [back, front]) play(part, [{ opacity: 0, transform: 'translateY(34px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 320 });
    if (!await play(flap, [{ opacity: 0, transform: 'translateY(34px) rotateX(180deg)' }, { opacity: 1, transform: 'translateY(0) rotateX(180deg)' }], { duration: 320 })) return;

    // 3. A carta sobe um nada e escorrega para dentro.
    const drop = env.getBoundingClientRect().top + env.offsetHeight * 0.22 - mid.getBoundingClientRect().top;
    if (!await play(fold, [{ transform: 'translateY(0)' }, { transform: 'translateY(-12px)', offset: 0.28, easing: 'ease-out' }, { transform: `translateY(${drop}px)` }], { duration: 460, easing: 'ease-in' })) return;

    // 4. A aba fecha.
    say('Fechando o envelope…');
    flap.style.zIndex = '3';
    play(flap.firstChild, [{ opacity: 0.22 }, { opacity: 0 }], { duration: 320 });
    if (!await play(flap, [{ transform: 'rotateX(180deg)' }, { transform: 'rotateX(0deg)' }], { duration: 320, easing: EASE_IO })) return;

    // 5. O selo do Polo Norte carimba e o envelope treme.
    if (!await play(seal, [
      { opacity: 0, transform: 'translate(-50%,-50%) scale(2.6) rotate(-28deg)' },
      { opacity: 1, transform: 'translate(-50%,-50%) scale(.86) rotate(4deg)', offset: 0.72 },
      { opacity: 1, transform: 'translate(-50%,-50%) scale(1) rotate(0deg)' }
    ], { duration: 300, easing: 'cubic-bezier(.6,0,.9,.5)' })) return;
    burstAt(seal, { count: 14, spread: 70 });
    buzz(18);
    say('Selada com o selo do Polo Norte!');
    if (!await play(env, [
      { transform: 'translate(0,0) rotate(0deg)' }, { transform: 'translate(-3px,2px) rotate(-1.4deg)' },
      { transform: 'translate(3px,-1px) rotate(1.1deg)' }, { transform: 'translate(-2px,1px) rotate(-.5deg)' }, { transform: 'translate(0,0) rotate(0deg)' }
    ], { duration: 260, easing: 'linear' })) return;

    // 6. Voo em arco até a fenda da caixa de correio.
    const from = env.getBoundingClientRect();
    const to = slot.getBoundingClientRect();
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
    const lift = Math.min(dy, 0) - 46;
    if (!await play(env, [
      { transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1, easing: 'ease-out' },
      { transform: `translate(${-dx * 0.07}px, 10px) scale(1.04,.95) rotate(5deg)`, opacity: 1, offset: 0.2, easing: 'cubic-bezier(.4,0,.6,1)' },
      { transform: `translate(${dx * 0.55}px, ${lift}px) scale(.56) rotate(-12deg)`, opacity: 1, offset: 0.66, easing: 'ease-in' },
      { transform: `translate(${dx}px, ${dy}px) scale(.2,.12) rotate(4deg)`, opacity: 1, offset: 0.94 },
      { transform: `translate(${dx}px, ${dy + 4}px) scale(.16,.04) rotate(0deg)`, opacity: 0 }
    ], { duration: 720, easing: 'linear' })) return;

    // 7. A caixa engole a carta e a bandeirinha levanta.
    say('A caminho do Papai Noel!');
    play(boxBody, [{ transform: 'scale(1,1)' }, { transform: 'scale(1.05,.93)', offset: 0.3 }, { transform: 'scale(.97,1.05)', offset: 0.62 }, { transform: 'scale(1,1)' }], { duration: 380 });
    play(flag, [{ transform: 'rotate(90deg)' }, { transform: 'rotate(0deg)' }], { duration: 420, easing: SPRING });
    burstAt(slot, { count: 18, spread: 80 });
    buzz(12);
    await pause(480);
    finish();
  })();
}

// ---------- Resultado ----------
function letterView(letter) {
  const sheet = h('article', { class: 'mail-paper mail-letter', dataset: { paper: letter.paper }, 'aria-label': 'Sua cartinha' },
    h('p', { class: 'mail-dear' }, 'Querido Papai Noel,'),
    h('p', { class: 'mail-letter-text' }, letter.message),
    letter.wish && h('p', { class: 'mail-letter-wish' }, h('b', {}, 'Meu pedido de Natal: '), letter.wish),
    h('div', { class: 'mail-letter-end' },
      h('div', {}, h('p', { class: 'mail-bye' }, 'Com carinho,'), h('p', { class: 'mail-letter-name' }, letter.name)),
      h('span', { class: 'mail-postmark', 'aria-hidden': 'true' }, postmarkArt())),
    h('p', { class: 'mail-letter-foot' }, 'A Vila do Papai Noel · Marcos Dev'));
  syncStickers(sheet, letter.stickers);
  return sheet;
}

function postmarkArt() {
  return h('svg', { viewBox: '0 0 120 120', focusable: 'false' },
    h('circle', { cx: 60, cy: 60, r: 54, fill: 'none', stroke: 'currentColor', 'stroke-width': 3 }),
    h('circle', { cx: 60, cy: 60, r: 46, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.5, 'stroke-dasharray': '2 4' }),
    h('text', { x: 60, y: 44, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 900, fill: 'currentColor', 'font-family': 'Nunito, sans-serif', 'letter-spacing': '1.5' }, 'CORREIO'),
    h('path', { d: 'M60 50l3 6.300 6.900.8-5.100 4.700 1.400 6.800-6.200-3.400-6.200 3.400 1.400-6.800-5.100-4.700 6.900-.8z', fill: 'currentColor' }),
    h('text', { x: 60, y: 86, 'text-anchor': 'middle', 'font-size': 9.5, 'font-weight': 900, fill: 'currentColor', 'font-family': 'Nunito, sans-serif', 'letter-spacing': '.4' }, 'DO POLO NORTE'));
}

function renderResult(body, api, ctx, letter) {
  let busy = false;
  const { env } = envelope({ closed: true });
  const done = h('h3', { class: 'mail-done-title', role: 'status', 'aria-live': 'polite' });
  const timer = setTimeout(() => { done.textContent = 'Sua cartinha foi selada com magia natalina!'; }, 40);
  api.onCleanup(() => clearTimeout(timer));

  const save = button('Salvar a carta como imagem', { icon: 'baixar', kind: 'gold', onclick: async () => {
    if (busy) return;
    busy = true;
    try {
      const canvas = await drawLetter(letter);
      await downloadCanvas(canvas, 'cartinha-para-o-papai-noel');
      toast('Imagem salva. Guarde com carinho!', 'ok');
    } catch (error) {
      console.error(error);
      toast('Não deu para criar a imagem agora. Tente de novo.', 'erro');
    } finally { busy = false; }
  } });

  body.append(h('div', { class: 'mail mail-result' },
    h('div', { class: 'mail-done' },
      h('div', { class: 'mail-done-env' }, env),
      h('div', {}, done, h('p', { class: 'mail-done-sub' }, 'O Correio do Polo Norte já levou para a triagem dos duendes.'))),
    letterView(letter),
    h('div', { class: 'actions mail-actions' },
      save,
      h('div', { class: 'mail-actions-2' },
        button('Imprimir', { icon: 'imprimir', kind: 'alt', onclick: () => window.print() }),
        button('Escrever outra', { icon: 'repetir', kind: 'alt', onclick: () => api.step(b => renderForm(b, api, ctx)) })),
      button('Voltar à vila', { icon: 'seta', kind: 'ghost mail-back', onclick: () => api.close() }))));
  if (!reduced()) requestAnimationFrame(() => { if (env.isConnected) burstAt(env, { count: 12, spread: 60 }); });
}

// ---------- Imagem 1080×1350 desenhada no canvas (só fillText, nunca HTML) ----------
const W = 1080;
const H = 1350;
const FONT_TEXT = 'Nunito, "Segoe UI", system-ui, sans-serif';
const FONT_SCRIPT = '"Great Vibes", "Brush Script MT", cursive';

function drawSticker(g, id, x, y, size, tilt) {
  const s = stickerById(id);
  if (!s) return;
  g.save();
  g.translate(x + size / 2, y + size / 2);
  g.rotate(tilt * Math.PI / 180);
  g.scale(size / 48, size / 48);
  g.translate(-24, -24);
  g.lineJoin = 'round'; g.lineCap = 'round';
  g.shadowColor = '#00000033'; g.shadowBlur = 14; g.shadowOffsetY = 5;
  for (const sh of s.shapes) { const p = new Path2D(sh.d); g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineWidth = 5; g.fill(p); g.stroke(p); }
  g.shadowColor = 'transparent';
  for (const sh of s.shapes) {
    const p = new Path2D(sh.d);
    if (sh.fill && sh.fill !== 'none') { g.fillStyle = sh.fill; g.fill(p); }
    if (sh.stroke) { g.strokeStyle = sh.stroke; g.lineWidth = sh.sw || 1; g.stroke(p); }
  }
  g.restore();
}

function drawPaper(g, paper) {
  g.fillStyle = paper.bg;
  g.fillRect(0, 0, W, H);
  if (paper.id === 'classico') {
    const glow = g.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 900);
    glow.addColorStop(0, '#FFFBEF00'); glow.addColorStop(1, '#C6924040');
    g.fillStyle = glow; g.fillRect(0, 0, W, H);
    g.strokeStyle = paper.line; g.lineWidth = 4; g.strokeRect(34, 34, W - 68, H - 68);
    g.lineWidth = 1.5; g.strokeRect(46, 46, W - 92, H - 92);
  } else if (paper.id === 'flocos') {
    g.save();
    g.strokeStyle = paper.line; g.globalAlpha = 0.3; g.lineWidth = 4; g.lineCap = 'round';
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 26; i++) {
      const x = 60 + rnd() * (W - 120), y = 60 + rnd() * (H - 120), r = 14 + rnd() * 22;
      g.save(); g.translate(x, y); g.rotate(rnd());
      for (let k = 0; k < 3; k++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.stroke(); }
      g.restore();
    }
    g.restore();
    g.strokeStyle = paper.accent; g.lineWidth = 4; g.strokeRect(34, 34, W - 68, H - 68);
  } else if (paper.id === 'pinheiros') {
    g.save();
    g.fillStyle = paper.line; g.globalAlpha = 0.28;
    for (let x = 40; x < W - 40; x += 92) {
      const tall = (x / 92) % 2 ? 150 : 112;
      const base = H - 44;
      g.beginPath(); g.moveTo(x + 46, base - tall); g.lineTo(x + 88, base); g.lineTo(x + 4, base); g.closePath(); g.fill();
    }
    g.restore();
    g.strokeStyle = paper.line; g.lineWidth = 4; g.strokeRect(34, 34, W - 68, H - 68);
  } else {
    g.save();
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H);
    g.fillStyle = paper.line;
    for (let k = -H; k < W + H; k += 56) {
      g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 28, 0); g.lineTo(k + 28 - H, H); g.lineTo(k - H, H); g.closePath(); g.fill();
    }
    g.restore();
    g.fillStyle = paper.bg; g.fillRect(30, 30, W - 60, H - 60);
    g.strokeStyle = '#80152255'; g.lineWidth = 2; g.strokeRect(30, 30, W - 60, H - 60);
  }
}

function drawPostmark(g, cx, cy, color) {
  g.save();
  g.translate(cx, cy); g.rotate(-0.2);
  g.globalAlpha = 0.72; g.strokeStyle = color; g.fillStyle = color;
  g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 92, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 2; g.setLineDash([4, 7]); g.beginPath(); g.arc(0, 0, 78, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = `900 24px ${FONT_TEXT}`; g.fillText('CORREIO', 0, -28);
  g.font = `900 16px ${FONT_TEXT}`; g.fillText('DO POLO NORTE', 0, 44);
  g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 8 : 19; g.lineTo(Math.cos(a) * r, Math.sin(a) * r + 2); }
  g.closePath(); g.fill();
  g.restore();
}

export async function drawLetter(letter) {
  try {
    await Promise.all([document.fonts.load(`84px ${FONT_SCRIPT}`), document.fonts.load(`600 38px ${FONT_TEXT}`), document.fonts.load(`900 24px ${FONT_TEXT}`)]);
    await document.fonts.ready;
  } catch { /* segue com as fontes do sistema */ }
  const paper = paperById(letter.paper);
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext('2d');
  drawPaper(g, paper);

  const left = 112, right = W - 112, width = right - left;
  const measure = text => g.measureText(text).width;
  g.textBaseline = 'alphabetic'; g.textAlign = 'left';

  // Rodapé e fecho: posições fixas, de baixo para cima.
  g.fillStyle = paper.ink; g.globalAlpha = 0.62;
  g.font = `800 24px ${FONT_TEXT}`; g.textAlign = 'center';
  g.fillText('A Vila do Papai Noel · Marcos Dev', W / 2, H - 78);
  g.globalAlpha = 1; g.textAlign = 'left';

  drawPostmark(g, 800, 1024, paper.accent);

  g.fillStyle = paper.ink;
  g.font = `italic 600 32px ${FONT_TEXT}`;
  g.fillText('Com carinho,', left, 968);
  g.fillStyle = paper.accent;
  let nameSize = 84;
  do { g.font = `${nameSize}px ${FONT_SCRIPT}`; nameSize -= 4; } while (measure(letter.name) > 520 && nameSize > 36);
  g.fillText(letter.name, left, 1050);

  // Cabeçalho em caligrafia.
  g.fillStyle = paper.accent;
  g.font = `88px ${FONT_SCRIPT}`;
  g.fillText('Querido Papai Noel,', left, 310);

  // Pedido (opcional): reserva o espaço e entra logo depois da mensagem.
  const label = 'Meu pedido de Natal: ';
  const wishLh = 42;
  let wishLines = [];
  let bottom = 896;
  if (letter.wish) {
    g.font = `800 30px ${FONT_TEXT}`;
    wishLines = wrapLines(label + letter.wish, width, measure);
    bottom -= (wishLines.length - 1) * wishLh + 72;
  }

  // Mensagem: reduz o corpo até caber entre o cabeçalho e o pedido.
  const topY = 384;
  let size = 40, lines = [], lh = 0;
  for (; size >= 20; size -= 2) {
    g.font = `600 ${size}px ${FONT_TEXT}`;
    lh = Math.round(size * 1.42);
    lines = wrapLines(letter.message, width, measure);
    if (topY + (lines.length - 1) * lh <= bottom) break;
  }
  const fit = Math.max(1, Math.floor((bottom - topY) / lh) + 1);
  if (lines.length > fit) { lines = lines.slice(0, fit); lines[fit - 1] = `${lines[fit - 1].slice(0, -1)}…`; }
  g.fillStyle = paper.ink;
  lines.forEach((line, i) => g.fillText(line, left, topY + i * lh));

  let y = topY + (lines.length - 1) * lh + 72;
  wishLines.forEach((line, i) => {
    if (i === 0 && line.startsWith(label.trim())) {
      g.font = `800 30px ${FONT_TEXT}`; g.fillStyle = paper.accent; g.fillText(label, left, y);
      const off = measure(label);
      g.font = `600 30px ${FONT_TEXT}`; g.fillStyle = paper.ink;
      g.fillText(line.slice(label.length), left + off, y);
    } else { g.font = `600 30px ${FONT_TEXT}`; g.fillStyle = paper.ink; g.fillText(line, left, y); }
    y += wishLh;
  });

  // Adesivos nos cantos.
  const S = 150, M = 62;
  const spots = [[M, M], [W - M - S, M], [M, H - M - S - 26], [W - M - S, H - M - S - 26]];
  letter.stickers.forEach((id, slot) => { if (id) drawSticker(g, id, spots[slot][0], spots[slot][1], S, SLOT_TILT[slot]); });
  return canvas;
}
