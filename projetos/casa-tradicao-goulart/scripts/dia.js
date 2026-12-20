// "Um dia na Casa": a rolagem faz o tempo passar. Cada cena tem seu progresso (0 a 1)
// e cada peça marcada com data-t="de ate" recebe --t, o próprio avanço dentro dessa faixa.
import { situacao } from './logica.js';

// suave: entra e sai devagar; volta: passa um pouco do ponto e assenta (pousar, cair)
function suave(x) { return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; }
function volta(x) { const c = 1.5; return x <= 0 ? 0 : 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; }
const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cenas = [...document.querySelectorAll('.cena')].map((el) => ({
  el,
  h0: +el.dataset.h0, h1: +el.dataset.h1,
  pecas: [...el.querySelectorAll('[data-t]')].map((p) => { const [a, b] = p.dataset.t.split(' ').map(Number); return { p, a, b, t: -1, e: p.dataset.e === 'volta' ? volta : suave }; }),
  p: -1,
}));

// céu: sol que atravessa o dia, nuvens de dia e estrelas e lua à noite
for (const el of document.querySelectorAll('.cena')) {
  const ceu = el.querySelector('.ceu'), noite = el.dataset.cena === 'salao';
  ceu.insertAdjacentHTML('beforeend', `<b class="sol"></b>${noite ? '<b class="lua"></b><span class="estrelas"></span>' : '<span class="nuvem n1"></span><span class="nuvem n2"></span><span class="nuvem n3"></span>'}`);
}
const limita = (x) => Math.min(1, Math.max(0, x));
function pinta(c, p) {
  if (Math.abs(p - c.p) < 0.0005) return;
  c.p = p;
  const h = c.h0 + (c.h1 - c.h0) * p;
  c.el.style.setProperty('--p', p.toFixed(4));
  c.el.style.setProperty('--hh', `${((h % 12) * 30).toFixed(1)}deg`);
  c.el.style.setProperty('--mm', `${((h % 1) * 360).toFixed(1)}deg`);
  c.el.style.setProperty('--dia', limita((h - 6) / 13.5).toFixed(4));
  for (const k of c.pecas) {
    const t = k.e(limita((p - k.a) / (k.b - k.a)));
    if (Math.abs(t - k.t) > 0.001) { k.t = t; k.p.style.setProperty('--t', t.toFixed(3)); }
  }
}

// quando a cena aparece na tela, tudo anda até o lugar uma vez só, em ~3 s
const DURA = 3200;
function anima(c) {
  const t0 = performance.now();
  const passo = (agora) => { const p = limita((agora - t0) / DURA); pinta(c, p); if (p < 1) requestAnimationFrame(passo); };
  requestAnimationFrame(passo);
}
if (reduzido || !('IntersectionObserver' in window)) for (const c of cenas) pinta(c, 1);
else {
  const olho = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) { olho.unobserve(e.target); anima(cenas.find((x) => x.el === e.target)); }
  }, { threshold: 0.35 });
  for (const c of cenas) { pinta(c, 0); olho.observe(c.el); }
}

/* prateleira colonial: tocar num pote mostra o que é */
const etiqueta = document.getElementById('etiqueta');
for (const pote of document.querySelectorAll('.pote')) {
  const mostra = () => {
    document.querySelectorAll('.pote.tocado').forEach((x) => x.classList.remove('tocado'));
    pote.classList.add('tocado'); etiqueta.textContent = pote.dataset.nome;
  };
  pote.addEventListener('click', mostra);
  pote.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mostra(); } });
}

/* plaquinha: aberto agora, pelo horário de Brasília */
const estado = document.getElementById('estado');
function atualiza() {
  const s = situacao(new Date());
  estado.innerHTML = `<b>${s.texto}</b><span>${s.detalhe} · todos os dias, das 7h30 às 21h</span>`;
  estado.classList.toggle('aberto', s.aberto);
}
atualiza(); setInterval(atualiza, 60000);
