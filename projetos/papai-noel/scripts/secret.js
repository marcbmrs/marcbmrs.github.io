// A grande passagem secreta: a estrela vira uma porta e a vila encantada dá lugar à central tecnológica.
import { $, h, icon, button, loadCss, reduced, wait, buzz } from './ui.js';

const NS = 'http://www.w3.org/2000/svg';
function sigil() {
  const svg = h('svg', { class: 'psg-sigil', viewBox: '0 0 120 120', 'aria-hidden': 'true' });
  const add = (tag, attrs) => { const el = document.createElementNS(NS, tag); for (const k in attrs) el.setAttribute(k, attrs[k]); el.setAttribute('pathLength', 1); svg.append(el); return el; };
  add('circle', { class: 'ring r1', cx: 60, cy: 60, r: 54 });
  add('circle', { class: 'ring r2', cx: 60, cy: 60, r: 46 });
  add('path', { class: 'flake', d: 'M60 22v76M27 41l66 38M27 79l66-38M49 30l11 11 11-11M49 90l11-11 11 11M26 54l15 4-4 15M94 66l-15-4 4-15M26 66l15-4-4-15M94 54l-15 4 4 15' });
  add('path', { class: 'key', d: 'M60 50a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM60 64v14M60 72h6M60 77h4' });
  return svg;
}
function fingerprint() {
  return h('svg', { class: 'psg-finger', viewBox: '0 0 64 64', 'aria-hidden': 'true' },
    ...['M14 40c-2-14 6-26 18-26s20 12 18 26', 'M20 46c-3-14 2-24 12-24s15 10 12 26', 'M26 52c-2-12-1-22 6-22s8 10 6 24', 'M32 38v18', 'M10 30c2-8 8-16 22-18M54 32c-1-6-4-11-8-14'].map(d => h('path', { d })),
    h('line', { class: 'scan', x1: 6, x2: 58, y1: 32, y2: 32 })
  );
}

export async function play({ ctx, star, camera }) {
  await loadCss('styles/passage.css');
  const dlg = $('#passage');
  const calm = reduced();
  const r = star.getBoundingClientRect();
  const sx = r.left + r.width / 2, sy = r.top + r.height / 2;
  let alive = true, entering = false;
  const live = () => alive && dlg.open;

  dlg.style.setProperty('--sx', `${sx}px`);
  dlg.style.setProperty('--sy', `${sy}px`);
  const stage = h('div', { class: 'psg-stage' });
  const emblem = sigil();
  const card = h('div', { class: 'psg-card' });
  const skip = h('button', { type: 'button', class: 'psg-skip', onclick: () => finishIntro() }, 'Pular');
  dlg.replaceChildren(h('div', { class: 'psg-dark' }), h('div', { class: 'psg-vault' }, h('i', { class: 'psg-grid' }), h('i', { class: 'psg-beam' })), stage, emblem, card, skip);
  dlg.dataset.phase = 'flare';
  dlg.showModal();
  star.classList.add('flare');

  const done = new Promise(resolve => dlg.addEventListener('close', () => {
    alive = false;
    star.classList.remove('flare');
    dlg.replaceChildren();
    delete dlg.dataset.phase;
    resolve();
    if (entering) ctx.openOS();
  }, { once: true }));

  function showCard() {
    ctx.store.flag('passage');
    dlg.dataset.phase = 'card';
    card.replaceChildren(
      h('p', { class: 'psg-kicker' }, 'Acesso nível Noel'),
      h('h2', { id: 'psg-title', tabindex: -1 }, 'Você encontrou a passagem secreta!'),
      h('p', { class: 'psg-text' }, 'Nem todo mundo sabe disso, mas existe uma operação inteira por trás da magia do Natal.'),
      h('div', { class: 'psg-actions' },
        h('button', { type: 'button', class: 'psg-btn', onclick: auth }, icon('chave'), h('span', {}, 'Entrar na Central do Noel')),
        h('button', { type: 'button', class: 'psg-btn ghost', onclick: () => dlg.close() }, h('span', {}, 'Voltar à vila')))
    );
    skip.hidden = true;
    $('#psg-title').focus({ preventScroll: true });
  }
  function finishIntro() { if (dlg.dataset.phase !== 'card' && dlg.dataset.phase !== 'auth') { stage.replaceChildren(); showCard(); } }

  // Identificação cenográfica: ninguém digita nada, é só o ritual de entrada.
  async function auth() {
    if (calm) { entering = true; dlg.close(); return; }
    dlg.dataset.phase = 'auth';
    buzz(15);
    const user = h('b', { class: 'psg-type' }), code = h('b', { class: 'psg-type' });
    const status = h('p', { class: 'psg-status', role: 'status' }, 'Aguardando identificação…');
    const finger = fingerprint();
    card.replaceChildren(
      h('p', { class: 'psg-kicker' }, 'Central de Operações do Polo Norte'),
      h('h2', { id: 'psg-title', tabindex: -1 }, 'Acesso reservado aos duendes autorizados'),
      h('div', { class: 'psg-form' },
        h('div', { class: 'psg-row' }, h('small', {}, 'Usuário'), user),
        h('div', { class: 'psg-row' }, h('small', {}, 'Código'), code),
        h('div', { class: 'psg-row finger' }, h('small', {}, 'Digital mágica'), finger)),
      status,
      h('p', { class: 'psg-fine' }, 'Encenação natalina: você não precisa digitar nada.'),
      h('div', { class: 'psg-actions' }, h('button', { type: 'button', class: 'psg-btn ghost', onclick: () => { entering = true; dlg.close(); } }, h('span', {}, 'Pular')))
    );
    $('#psg-title').focus({ preventScroll: true });
    const type = async (el, text, mask) => { for (const ch of text) { if (!live()) return; el.textContent += mask ? '•' : ch; await wait(70 + Math.random() * 50); } el.classList.add('ok'); };
    await wait(350);
    await type(user, 'papai.noel');
    await wait(200);
    await type(code, '1225', true);
    if (!live()) return;
    status.textContent = 'Lendo a digital mágica…';
    finger.classList.add('scanning');
    await wait(1250);
    if (!live()) return;
    finger.classList.remove('scanning'); finger.classList.add('ok');
    status.textContent = 'Identidade confirmada. Bem-vindo, Papai Noel.';
    status.classList.add('ok');
    buzz(30);
    await wait(900);
    if (!live()) return;
    entering = true;
    dlg.dataset.phase = 'leave';
    await wait(380);
    dlg.close();
  }

  if (calm) { dlg.dataset.phase = 'open'; showCard(); return done; }

  // 1. A estrela brilha e a vila escurece. 2. A magia converge. 3. A câmera se aproxima.
  camera(sx, sy, 2.3, 2100);
  const far = Math.hypot(innerWidth, innerHeight) * 0.55;
  for (let i = 0; i < 30; i++) {
    const a = Math.random() * Math.PI * 2, d = far * (0.55 + Math.random() * 0.5);
    const p = h('i', { class: 'psg-spark', style: { left: `${sx}px`, top: `${sy}px` } });
    stage.append(p);
    p.animate([
      { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px) scale(${0.4 + Math.random()})`, opacity: 0 },
      { opacity: 1, offset: 0.25 },
      { transform: 'translate(0,0) scale(.2)', opacity: 0.9 }
    ], { duration: 1000 + Math.random() * 500, delay: 250 + Math.random() * 800, easing: 'cubic-bezier(.6,0,.9,.4)', fill: 'both' });
  }
  await wait(1500); if (!live()) return done;
  // 4 e 5. Surge o símbolo secreto do Polo Norte.
  dlg.dataset.phase = 'sigil'; buzz(10);
  await wait(1150); if (!live()) return done;
  // 6 a 8. A entrada se abre e a estética muda: do encanto para a central tecnológica.
  dlg.dataset.phase = 'open'; buzz(25);
  await wait(950); if (!live()) return done;
  if (dlg.dataset.phase === 'open') { stage.replaceChildren(); showCard(); }
  return done;
}
