'use strict';
// Movimento da pagina (estilos em styles/movimento.css). Nada aqui e necessario para ler ou usar o site.
(() => {
  const calmo = matchMedia('(prefers-reduced-motion:reduce)');
  const raiz = document.documentElement, um = s => document.querySelector(s), todos = s => [...document.querySelectorAll(s)];
  if (calmo.matches || !('IntersectionObserver' in window)) return;
  const quieto = () => raiz.classList.contains('quieto');

  // Entradas: cada elemento aparece uma vez. Os que chegam juntos entram em sequencia.
  const alvos = todos('.abre>*,#tratamentos li,#tratamentos .origem,.passos li,.perguntas,#duvidas>div>*,#duvidas li,#mariana>div>*,#cursos li,.aula');
  const entra = new IntersectionObserver(vistos => {
    let i = 0;
    for (const v of vistos) if (v.isIntersecting) { v.target.style.setProperty('--i', Math.min(i++, 5)); v.target.classList.add('on'); entra.unobserve(v.target); }
  }, { rootMargin: '0px 0px -9% 0px', threshold: .06 });
  // Quem ja ficou para tras (link direto, voltar do navegador) ou recebe foco aparece na hora.
  const mostra = el => { el.classList.add('on'); entra.unobserve(el); };
  addEventListener('focusin', e => { const el = e.target.closest?.('.r:not(.on)'); if (el) mostra(el); });
  todos('.ic :is(path,circle,ellipse):not([stroke-dasharray])').forEach(p => p.setAttribute('pathLength', 1));
  todos('#duvidas li').forEach((li, n) => li.style.setProperty('--n', n));
  for (const el of alvos) { el.classList.add('r'); if (el.getBoundingClientRect().bottom < 0) mostra(el); else entra.observe(el); }

  // Giros da escultura: baixam perto da tela e so tocam enquanto aparecem. O quadro e desenhado em um canvas,
  // porque varios <video> visiveis derrubavam a rolagem do Chrome para 30 quadros por segundo.
  const desenha = v => {
    if (!v.requestVideoFrameCallback) { v.addEventListener('playing', () => v.classList.add('toca'), { once: true }); return; }
    const c = Object.assign(document.createElement('canvas'), { width: 480, height: 600, ariaHidden: 'true' }), tinta = c.getContext('2d', { alpha: false });
    const pinta = () => { tinta.drawImage(v, 0, 0, 480, 600); if (!c.isConnected && v.parentElement) v.parentElement.append(c); v.requestVideoFrameCallback(pinta); };
    v.requestVideoFrameCallback(pinta);
  };
  const economia = navigator.connection?.saveData;
  const giros = new IntersectionObserver(vistos => {
    for (const { target: fig, isIntersecting } of vistos) {
      let v = fig.querySelector('video');
      if (isIntersecting && !v) {
        v = document.createElement('video');
        v.muted = v.loop = v.playsInline = true; v.disablePictureInPicture = true;
        v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
        desenha(v);
        v.src = 'assets/media/giro-' + fig.dataset.giro + '.mp4';
        fig.append(v);
      }
      if (!v) continue;
      fig.dataset.visto = isIntersecting;
      if (isIntersecting && !quieto()) v.play().catch(() => {}); else v.pause();
    }
  }, { rootMargin: '4% 0px' });
  for (const fig of todos('.fig')) {
    const nome = fig.querySelector('img').getAttribute('src').match(/tratamento-(\w+)/)[1];
    if (nome === 'corpo') fig.querySelector('img').classList.add('solto');
    else if (!economia) { fig.dataset.giro = nome; giros.observe(fig); }
  }

  // Abertura: o retrato acompanha a rolagem e, de leve, o cursor.
  const hero = um('.hero'), retrato = um('.portrait'), tracos = um('.traces');
  let mx = 0, my = 0, x = 0, y = 0, pedido = 0, naTela = true;
  const quadro = () => {
    pedido = 0; x += (mx - x) * .07; y += (my - y) * .07;
    retrato.style.translate = `${(x * 7).toFixed(2)}px ${(y * 5 + scrollY * .1).toFixed(2)}px`;
    tracos.style.translate = `${(x * 4).toFixed(2)}px ${(y * 3).toFixed(2)}px`;
    if (Math.abs(mx - x) + Math.abs(my - y) > .004) pede();
  };
  const pede = () => { if (!pedido && naTela) pedido = requestAnimationFrame(quadro); };
  addEventListener('scroll', pede, { passive: true });
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    hero.addEventListener('pointermove', e => { if (quieto()) return; const r = hero.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = (e.clientY - r.top) / r.height * 2 - 1; pede(); });
    hero.addEventListener('pointerleave', () => { mx = my = 0; pede(); });
  }

  // Os pontos se apresentam em duas voltas e param no nome que ja ficava visivel.
  const pinos = todos('.pin'), ordem = [1, 0, 2, 3];
  let passo = 0, relogio = 0;
  const vez = () => {
    if (!naTela || quieto() || document.hidden || um('dialog[open]')) return;
    pinos.forEach((p, i) => p.classList.toggle('vez', i === ordem[passo % 4]));
    if (passo++ >= 8) { clearInterval(relogio); retrato.classList.remove('passeio'); pinos.forEach(p => p.classList.remove('vez')); }
  };
  setTimeout(() => { retrato.classList.add('passeio'); vez(); relogio = setInterval(vez, 2600); }, 2400);
  new IntersectionObserver(([v]) => { naTela = v.isIntersecting; if (naTela) pede(); }).observe(hero);

  // Menu acompanha a secao lida.
  const elos = todos('header nav a');
  const lendo = new IntersectionObserver(vistos => { for (const v of vistos) if (v.isIntersecting) elos.forEach(a => a.classList.toggle('aqui', a.hash === '#' + v.target.id)); }, { rootMargin: '-45% 0px -50% 0px' });
  todos('main>section').forEach(s => lendo.observe(s));

  // Pausar animacoes
  const botao = um('#quieto');
  botao.onclick = () => {
    const parado = raiz.classList.toggle('quieto');
    botao.textContent = parado ? 'Retomar animações' : 'Pausar animações';
    mx = my = 0;
    todos('.fig video').forEach(v => { if (parado) v.pause(); else if (v.parentElement.dataset.visto === 'true') v.play().catch(() => {}); });
  };
  calmo.addEventListener('change', () => { if (calmo.matches) { raiz.classList.remove('mov'); todos('.fig :is(video,canvas)').forEach(v => v.remove()); giros.disconnect(); clearInterval(relogio); } });
  raiz.classList.add('mov');
})();
