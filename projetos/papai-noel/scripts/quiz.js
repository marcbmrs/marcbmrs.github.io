// Casa do Papai Noel: a lista dos comportados e o certificado compartilhável.
import { h, icon, button, openScene, loadCss, toast, burstAt, buzz, reduced, wait, downloadCanvas, shareCanvas, loadImage, published } from './ui.js';
import { pick, score, verdict, cleanName } from './quiz-logic.js';
import { christmas } from './time.js';

const SITE_URL = 'https://marcosdevweb.com.br/projetos/papai-noel/';
const LISTED = ['Aurora', 'Benício', 'Cecília', 'Davi', 'Estela', 'Francisco', 'Helena', 'Joaquim', 'Lívia', 'Miguel', 'Nina', 'Otávio', 'Pietra', 'Ravi', 'Sofia', 'Theo', 'Valentina', 'Zeca'];

export async function open(ctx, { name: initial = '' } = {}) {
  await loadCss('styles/scenes.css');
  let name = initial;
  openScene({
    id: 'casa', theme: 'pergaminho', title: 'Casa do Papai Noel', kicker: 'Lista dos comportados',
    render(body, api) { start(body, api); }
  });

  // ---------- 1. Nome ----------
  function start(body, api) {
    const input = h('input', { type: 'text', name: 'apelido', maxlength: 18, autocomplete: 'off', autocapitalize: 'words', enterkeyhint: 'go', value: name, placeholder: 'Como chamam você?', 'aria-describedby': 'quiz-erro' });
    const error = h('span', { class: 'erro', id: 'quiz-erro', role: 'alert' });
    const form = h('form', { class: 'sheet scroll quiz-start', novalidate: true, onsubmit: e => {
      e.preventDefault();
      name = cleanName(input.value);
      if (!name) { error.textContent = 'O Papai Noel precisa de um nome para procurar na lista.'; input.focus(); return; }
      buzz();
      api.step((b, a) => ask(b, a, pick(), []));
    } },
      seal(),
      h('h3', {}, 'Será que você entrou na lista dos comportados?'),
      h('p', {}, 'O Papai Noel deixou cinco perguntas sobre a mesa. Responda com sinceridade: os duendes conferem tudo.'),
      h('label', { class: 'field' }, h('span', {}, 'Seu primeiro nome ou apelido'), input, error),
      button('Abrir a lista', { type: 'submit', kind: 'wide', icon: 'lista' }),
      h('p', { class: 'note' }, 'É uma brincadeira. Seu nome fica só neste aparelho e aparece no certificado.')
    );
    body.append(form);
  }

  // ---------- 2. Perguntas, uma de cada vez ----------
  function ask(body, api, questions, answers) {
    const i = answers.length, q = questions[i];
    const sheet = h('div', { class: 'sheet scroll quiz-q' },
      h('div', { class: 'quiz-progress', role: 'img', 'aria-label': `Pergunta ${i + 1} de ${questions.length}` },
        ...questions.map((_, k) => h('i', { class: k < i ? 'done' : k === i ? 'now' : '' }))),
      h('p', { class: 'quiz-count' }, `Pergunta ${i + 1} de ${questions.length}`),
      h('h3', {}, q.q),
      h('div', { class: 'quiz-answers' }, ...q.a.map((text, k) => {
        const b = h('button', { type: 'button', class: 'quiz-a', style: { '--i': k }, onclick: async () => {
          if (sheet.dataset.locked) return;
          sheet.dataset.locked = '1';
          b.classList.add('chosen'); buzz();
          burstAt(b, { count: 8, spread: 50 });
          await wait(reduced() ? 0 : 420);
          const next = [...answers, k];
          api.step((bb, a) => (next.length === questions.length ? analyse(bb, a, questions, next) : ask(bb, a, questions, next)));
        } }, h('span', { class: 'quiz-letter' }, 'ABC'[k]), h('span', {}, text));
        return b;
      }))
    );
    body.append(sheet);
  }

  // ---------- 3. Análise ----------
  async function analyse(body, api, questions, answers) {
    const percent = score(answers);
    const lines = ['Consultando os duendes…', ...questions.filter((_, i) => answers[i] > 0).slice(0, 2).map(q => q.clue), 'Conferindo as evidências…'];
    const status = h('p', { class: 'quiz-status', role: 'status' }, lines[0]);
    const names = [...LISTED.slice(0, 9), name, ...LISTED.slice(9)];
    const roll = h('ul', { class: 'quiz-roll', 'aria-hidden': 'true' }, ...names.map(n => h('li', { class: n === name ? 'me' : '' }, n)));
    const sheet = h('div', { class: 'sheet scroll quiz-scan' },
      h('h3', {}, `Procurando “${name}” na lista…`),
      h('div', { class: 'quiz-window' }, roll, h('i', { class: 'quiz-lens' })),
      status,
      h('div', { class: 'quiz-cane', 'aria-hidden': 'true' }, h('i'))
    );
    body.append(sheet);
    let alive = true;
    api.onCleanup(() => { alive = false; });
    if (!reduced()) {
      for (let i = 1; i < lines.length; i++) {
        await wait(1050);
        if (!alive) return;
        status.textContent = lines[i];
      }
      await wait(1100);
      if (!alive) return;
    }
    api.step((b, a) => result(b, a, percent));
  }

  // ---------- 4. Certificado ----------
  async function result(body, api, percent) {
    const v = verdict(percent);
    const holder = h('div', { class: 'cert-holder' }, h('p', { class: 'quiz-status' }, 'O Papai Noel está assinando…'));
    const live = h('p', { class: 'sr', role: 'status' }, `${name}: ${percent}% comportado. ${v.title}. ${v.line} Presente liberado!`);
    const actions = h('div', { class: 'actions cert-actions' });
    body.append(h('div', { class: 'cert-wrap' }, holder, live, actions));
    let canvas;
    try { canvas = await drawCertificate(name, percent, v); } catch (error) { console.error(error); }
    if (!canvas) { holder.replaceChildren(h('p', { class: 'quiz-status' }, 'Não deu para desenhar o certificado neste aparelho. Mas pode comemorar: presente liberado!')); }
    else {
      canvas.className = 'cert';
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', `Certificado oficial do Polo Norte de ${name}: ${percent}% comportado, ${v.title}. Presente liberado.`);
      holder.replaceChildren(canvas);
      setTimeout(() => burstAt(canvas, { count: 26, spread: 170 }), reduced() ? 0 : 520);
      buzz(30);
    }
    const file = 'certificado-polo-norte';
    const text = `Entrei na lista dos comportados do Papai Noel com ${percent}%! Descubra a sua nota na Vila do Papai Noel:`;
    actions.append(
      canvas && button('Baixar certificado', { icon: 'baixar', kind: 'wide', onclick: async () => { await downloadCanvas(canvas, file); toast('Certificado salvo. Formato de Stories, 1080 × 1920.', 'ok'); } }),
      canvas && navigator.canShare && button('Compartilhar', { icon: 'compartilhar', kind: 'alt wide', onclick: async () => { if (!(await shareCanvas(canvas, file, published ? `${text} ${SITE_URL}` : text))) toast('Este aparelho não compartilha imagens direto. Baixe o certificado e publique.', 'info'); } }),
      published
        ? h('a', { class: 'btn alt wide', href: `https://wa.me/?text=${encodeURIComponent(`${text} ${SITE_URL}`)}`, target: '_blank', rel: 'noopener' }, icon('whatsapp'), h('span', {}, 'Desafiar alguém no WhatsApp'))
        : h('p', { class: 'note light' }, 'Prévia local: o convite pelo WhatsApp aparece quando o site estiver publicado.'),
      button('Refazer o teste', { icon: 'repetir', kind: 'ghost wide', onclick: () => api.step(start) }),
      button('Montar um presente na fábrica', { icon: 'presente', kind: 'ghost wide', onclick: () => ctx.go('fabrica') })
    );
  }
}

function seal() {
  return h('div', { class: 'wax', 'aria-hidden': 'true' }, icon('floco'));
}

// ---------- Desenho do certificado: 1080 × 1920, formato de Stories ----------
const W = 1080, H = 1920;
async function drawCertificate(name, percent, v) {
  await Promise.all(['400 100px Gloock', '400 100px "Great Vibes"', '800 40px Nunito', '600 40px Nunito'].map(f => document.fonts.load(f, 'Papai Noel 87%'))).catch(() => {});
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const c = canvas.getContext('2d');
  const year = christmas().year;
  const serif = 'Gloock, Georgia, serif', sans = 'Nunito, "Segoe UI", sans-serif', script = '"Great Vibes", cursive';

  // Noite polar e a vila ao fundo
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#050f26'); sky.addColorStop(0.5, '#0b2148'); sky.addColorStop(1, '#081B38');
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  try {
    const art = await loadImage('assets/images/vila-vertical-863w.webp');
    const scale = W / art.naturalWidth, ah = art.naturalHeight * scale;
    c.drawImage(art, 0, H - ah * 0.62, W, ah);            // mostra a árvore e a praça no rodapé
    const fade = c.createLinearGradient(0, H - ah * 0.62, 0, H - ah * 0.62 + 760);
    fade.addColorStop(0, '#081B38'); fade.addColorStop(0.55, 'rgba(8,27,56,.86)'); fade.addColorStop(1, 'rgba(8,27,56,0)');
    c.fillStyle = fade; c.fillRect(0, H - ah * 0.62 - 2, W, 764);
    const top = c.createLinearGradient(0, 0, 0, 500);
    top.addColorStop(0, '#050f26'); top.addColorStop(1, 'rgba(5,15,38,0)');
    c.fillStyle = top; c.fillRect(0, 0, W, 500);
  } catch { /* sem a ilustração, o céu segura a composição */ }
  // Aurora e estrelas
  for (const [x, col] of [[180, 'rgba(39,232,154,.20)'], [860, 'rgba(63,216,255,.14)']]) {
    const g = c.createRadialGradient(x, 120, 10, x, 120, 520);
    g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, 0, W, 700);
  }
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  c.fillStyle = '#F5FAFF';
  for (let i = 0; i < 90; i++) { c.globalAlpha = 0.25 + rnd() * 0.7; c.beginPath(); c.arc(rnd() * W, rnd() * 330, 0.8 + rnd() * 2.2, 0, 6.3); c.fill(); }
  c.globalAlpha = 1;

  // Pergaminho
  const px = 84, py = 150, pw = W - px * 2, ph = 1530;
  c.save();
  c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 60; c.shadowOffsetY = 26;
  round(c, px, py, pw, ph, 30); c.fillStyle = '#FFF4DC'; c.fill();
  c.restore();
  const paper = c.createRadialGradient(W / 2, py + ph * 0.45, 120, W / 2, py + ph * 0.5, 900);
  paper.addColorStop(0, '#FFFBEF'); paper.addColorStop(0.7, '#FFF4DC'); paper.addColorStop(1, '#EBCF9A');
  round(c, px, py, pw, ph, 30); c.fillStyle = paper; c.fill();
  c.strokeStyle = '#C69240'; c.lineWidth = 5; round(c, px + 22, py + 22, pw - 44, ph - 44, 18); c.stroke();
  c.lineWidth = 1.6; round(c, px + 36, py + 36, pw - 72, ph - 72, 10); c.stroke();
  for (const [cx, cy] of [[px + 22, py + 22], [px + pw - 22, py + 22], [px + 22, py + ph - 22], [px + pw - 22, py + ph - 22]]) corner(c, cx, cy);

  const center = (text, y, font, color, spacing = 0, max = pw - 150) => {
    c.font = font; c.fillStyle = color; c.textAlign = 'center';
    if ('letterSpacing' in c) c.letterSpacing = `${spacing}px`;
    c.fillText(text, W / 2 + spacing / 2, y, max);
    if ('letterSpacing' in c) c.letterSpacing = '0px';
  };
  flake(c, W / 2, py + 108, 34, '#C69240', 4);
  center('POLO NORTE', py + 196, `800 30px ${sans}`, '#8A5A1A', 12);
  center('Certificado Oficial', py + 312, `400 118px ${script}`, '#801522');
  center(`LISTA DOS COMPORTADOS · NATAL ${year}`, py + 372, `800 25px ${sans}`, '#8A5A1A', 5);
  rule(c, py + 410);
  center('Certificamos que', py + 468, `italic 600 32px ${sans}`, '#6b5140');
  let size = 112; c.font = `400 ${size}px ${serif}`;
  while (c.measureText(name).width > pw - 190 && size > 54) { size -= 4; c.font = `400 ${size}px ${serif}`; }
  center(name, py + 584, `400 ${size}px ${serif}`, '#2B1A12');
  center('é', py + 646, `italic 600 32px ${sans}`, '#6b5140');
  // Pontuação em destaque
  c.save();
  c.shadowColor = 'rgba(198,146,64,.55)'; c.shadowOffsetY = 7; c.shadowBlur = 0;
  center(`${percent}%`, py + 876, `400 268px ${serif}`, '#B91C2B');
  c.restore();
  center('COMPORTADO', py + 944, `800 40px ${sans}`, '#801522', 18);
  // Carimbo
  c.save();
  c.translate(W / 2, py + 1046); c.rotate(-0.045);
  c.font = `800 37px ${sans}`;
  if ('letterSpacing' in c) c.letterSpacing = '4px';
  const sw = Math.min(pw - 190, c.measureText(v.stamp).width + 78);
  c.strokeStyle = '#167A56'; c.lineWidth = 5; round(c, -sw / 2, -42, sw, 84, 12); c.stroke();
  c.lineWidth = 1.6; round(c, -sw / 2 + 9, -33, sw - 18, 66, 7); c.stroke();
  c.fillStyle = '#167A56'; c.textAlign = 'center'; c.fillText(v.stamp, 2, 14, sw - 44);
  if ('letterSpacing' in c) c.letterSpacing = '0px';
  c.restore();
  // Frase do veredito
  c.font = `italic 600 33px ${sans}`; c.fillStyle = '#4a3526'; c.textAlign = 'center';
  wrap(c, `“${v.line}”`, pw - 170).forEach((line, i) => c.fillText(line, W / 2, py + 1140 + i * 44));
  // Faixa: presente liberado
  const by = py + 1262;
  c.fillStyle = '#801522'; ribbon(c, W / 2, by, 640, 82, 30); c.fill();
  c.fillStyle = '#B91C2B'; round(c, W / 2 - 290, by - 46, 580, 92, 8); c.fill();
  c.strokeStyle = '#FFD27A'; c.lineWidth = 2; round(c, W / 2 - 280, by - 36, 560, 72, 5); c.stroke();
  center('PRESENTE LIBERADO!', by + 15, `800 41px ${sans}`, '#FFF4DC', 5, 520);

  // Assinatura e selo dentro do pergaminho
  const sy = py + 1408;
  c.textAlign = 'left'; c.font = `400 96px ${script}`; c.fillStyle = '#2B1A12';
  c.fillText('Papai Noel', px + 92, sy);
  c.strokeStyle = '#C69240'; c.lineWidth = 2; c.beginPath(); c.moveTo(px + 86, sy + 26); c.lineTo(px + 520, sy + 26); c.stroke();
  c.font = `800 21px ${sans}`; c.fillStyle = '#8A5A1A';
  if ('letterSpacing' in c) c.letterSpacing = '4px';
  c.fillText('DIRETOR-GERAL DO POLO NORTE', px + 88, sy + 62);
  if ('letterSpacing' in c) c.letterSpacing = '0px';
  goldSeal(c, px + pw - 190, py + ph - 150, 96);

  // Rodapé discreto
  c.fillStyle = 'rgba(5,15,38,.72)'; c.fillRect(0, H - 96, W, 96);
  c.textAlign = 'center'; c.font = `800 25px ${sans}`; c.fillStyle = '#FFF4DC';
  c.fillText('A Vila do Papai Noel', W / 2, H - 54);
  c.font = `600 21px ${sans}`; c.fillStyle = 'rgba(245,250,255,.78)';
  c.fillText('Brincadeira de Natal criada pela Marcos Dev · marcosdevweb.com.br', W / 2, H - 22);
  return canvas;
}
function round(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }
function rule(c, y) {
  c.strokeStyle = '#C69240'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(W / 2 - 250, y); c.lineTo(W / 2 - 26, y); c.moveTo(W / 2 + 26, y); c.lineTo(W / 2 + 250, y); c.stroke();
  c.fillStyle = '#C69240'; c.save(); c.translate(W / 2, y); c.rotate(Math.PI / 4); c.fillRect(-8, -8, 16, 16); c.restore();
}
function corner(c, x, y) {
  c.fillStyle = '#FFF4DC'; c.beginPath(); c.arc(x, y, 30, 0, 6.3); c.fill();
  c.strokeStyle = '#C69240'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 21, 0, 6.3); c.stroke();
  flake(c, x, y, 12, '#B91C2B', 2.6);
}
function flake(c, x, y, r, color, width) {
  c.save(); c.translate(x, y); c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    c.rotate(Math.PI / 3);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r);
    c.moveTo(0, -r * 0.6); c.lineTo(-r * 0.26, -r * 0.86); c.moveTo(0, -r * 0.6); c.lineTo(r * 0.26, -r * 0.86); c.stroke();
  }
  c.restore();
}
function ribbon(c, cx, y, w, h, notch) {
  c.beginPath();
  c.moveTo(cx - w / 2, y - h / 2 + 14); c.lineTo(cx + w / 2, y - h / 2 + 14); c.lineTo(cx + w / 2 - notch, y + 14); c.lineTo(cx + w / 2, y + h / 2 + 14);
  c.lineTo(cx - w / 2, y + h / 2 + 14); c.lineTo(cx - w / 2 + notch, y + 14); c.closePath();
}
function goldSeal(c, x, y, r) {
  c.save();
  c.fillStyle = '#801522';
  for (const dx of [-1, 1]) { c.beginPath(); c.moveTo(x + dx * 8, y + r * 0.4); c.lineTo(x + dx * 74, y + r * 1.78); c.lineTo(x + dx * 40, y + r * 1.6); c.lineTo(x + dx * 22, y + r * 1.86); c.lineTo(x - dx * 10, y + r * 0.5); c.fill(); }
  c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 22; c.shadowOffsetY = 8;
  c.beginPath();
  for (let i = 0; i < 48; i++) { const a = (i / 48) * 6.2832, rr = r * (i % 2 ? 0.93 : 1.03); c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath();
  const g = c.createRadialGradient(x - r * 0.3, y - r * 0.35, 6, x, y, r * 1.1);
  g.addColorStop(0, '#FFF1C4'); g.addColorStop(0.45, '#FFD27A'); g.addColorStop(1, '#B07A28');
  c.fillStyle = g; c.fill();
  c.restore();
  c.strokeStyle = '#8A5A1A'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r * 0.78, 0, 6.3); c.stroke();
  flake(c, x, y - 6, r * 0.42, '#8A5A1A', 5);
  c.font = '800 17px Nunito, sans-serif'; c.fillStyle = '#6b4310'; c.textAlign = 'center';
  c.fillText('POLO NORTE', x, y + r * 0.62);
}
function wrap(c, text, max) {
  const lines = []; let line = '';
  for (const word of text.split(' ')) {
    const test = line ? `${line} ${word}` : word;
    if (c.measureText(test).width > max && line) { lines.push(line); line = word; } else line = test;
  }
  if (line) lines.push(line);
  return lines.slice(0, 2);
}
