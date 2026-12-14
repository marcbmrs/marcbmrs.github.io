// Como cada doce se mexe ao chegar: um gesto curto e discreto. Cada função recebe o elemento do doce e o palco dele.
const CALMO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MOLA = 'cubic-bezier(.34,1.56,.64,1)', SAI = 'cubic-bezier(.2,.8,.2,1)', CAI = 'cubic-bezier(.5,0,.9,.6)';
const Jeitos = {
  migalhas(palco, n, cores, x = 50, y = 78) { if (CALMO) return; for (let i = 0; i < n; i++) { const m = document.createElement('i'); m.className = 'migalha'; const s = 4 + Math.random() * 7; m.style.cssText = `left:${x}%;top:${y}%;width:${s}px;height:${s * 0.8}px;background:${cores[i % cores.length]}`; palco.append(m); const dx = (Math.random() - 0.5) * 190, up = 20 + Math.random() * 70, r = Math.random() * 500 - 250; m.animate([{ transform: 'translate(0,0)', easing: SAI }, { transform: `translate(${dx * 0.6}px,${-up}px) rotate(${r * 0.6}deg)`, offset: 0.4, easing: CAI }, { transform: `translate(${dx}px,30px) rotate(${r}deg)`, offset: 0.85 }, { transform: `translate(${dx}px,30px) rotate(${r}deg)`, opacity: 0 }], { duration: 800 + Math.random() * 400, fill: 'forwards' }).onfinish = () => m.remove(); } },
  // bolo alto: oscila macio, a base parada
  balanca(el) { return el.animate([0, 3.5, -2.5, 1.2, 0].map((g) => ({ transform: `skewX(${g}deg)`, easing: 'ease-in-out' })), { duration: 1000 }); },
  // pudim: um tremor curto
  treme(el) { return el.animate([[1, 1], [1.03, 0.97], [0.98, 1.02], [1.01, 0.99], [1, 1]].map(([x, y]) => ({ transform: `scale(${x},${y})`, easing: 'ease-in-out' })), { duration: 700 }); },
  // doce redondo: rola um pouco e assenta
  rola(el) { return el.animate([[0, 0], [-16, -6], [9, 3.5], [-3, -1], [0, 0]].map(([x, g]) => ({ transform: `translateX(${x}px) rotate(${g}deg)`, easing: 'ease-in-out' })), { duration: 1100 }); },
  // bolinho seco: solta um pouco de farelo
  farelo(el, palco, p) { Som.farelo(); Jeitos.migalhas(palco, 9, p.id === 'empada' ? ['#d9a253', '#c3873c', '#eec98a'] : ['#3b2018', '#5a3123', '#7b4a34']); },
  // macaron: leve, um pulinho
  quica(el) { Som.pop(0.3, 1.2); return el.animate([{ transform: 'none', easing: SAI }, { transform: 'translateY(-34px)', offset: 0.35, easing: CAI }, { transform: 'scale(1.04,.95)', offset: 0.7, easing: SAI }, { transform: 'none' }], { duration: 700 }); },
  // casquinha: estala
  abre(el, palco) { Som.crec(); Jeitos.migalhas(palco, 7, ['#3b2018', '#4a281d'], 50, 45); return el.animate([{ transform: 'none' }, { transform: 'scale(1.04,.95)', offset: 0.3, easing: SAI }, { transform: 'none' }], { duration: 420 }); },
  // bolo pizza visto de cima: uma fatia sai (a fatia é um recorte da mesma foto)
  fatia(el, palco) { if (palco.querySelector('.fatia')) return; const A1 = 61, A2 = 110, M = (A1 + A2) / 2, rad = (g) => g * Math.PI / 180, pt = (g) => `${(50 + 75 * Math.sin(rad(g))).toFixed(1)}% ${(50 - 75 * Math.cos(rad(g))).toFixed(1)}%`; const volta = []; for (let g = A2; g <= A1 + 360; g += 30) volta.push(pt(g)); const f = el.cloneNode(); f.className = 'fatia'; f.style.cssText = `position:absolute;left:${el.offsetLeft}px;top:${el.offsetTop}px;width:${el.offsetWidth}px;height:${el.offsetHeight}px;max-height:none;clip-path:polygon(50% 50%,${pt(A1)},${pt(M)},${pt(A2)})`; el.style.clipPath = `polygon(50% 50%,${volta.join(',')},${pt(A1 + 360)})`; palco.append(f); Som.papel(); const d = el.offsetWidth * 0.15; return f.animate([{ transform: 'none' }, { transform: `translate(${d * Math.sin(rad(M))}px,${-d * Math.cos(rad(M))}px)` }], { duration: CALMO ? 1 : 700, easing: SAI, fill: 'forwards' }); },
  // picolé: uma mordida mostra o recheio (troca pela foto mordida)
  morde(el, palco, p) { if (palco.querySelector('.mordido')) return; const m = el.cloneNode(); m.className = 'mordido'; m.src = el.src.replace('.webp', '-dentro.webp'); m.style.cssText = `position:absolute;left:${el.offsetLeft}px;top:${el.offsetTop}px;width:${el.offsetWidth}px;height:${el.offsetHeight}px;max-height:none`; m.onload = () => { palco.append(m); el.style.opacity = 0; Som.crec(); Jeitos.migalhas(palco, 8, ['#3b2018', '#f3e2b8', '#5a3123'], 62, 18); if (!CALMO) m.animate([{ transform: 'scale(1.05,.96)' }, { transform: 'none' }], { duration: 380, easing: SAI }); }; },
};
