(function () {
  const L = Logica, $ = (s) => document.querySelector(s), todos = (s) => [...document.querySelectorAll(s)], IMG = 'assets/images/';
  const cria = (tag, classe, html = '') => { const e = document.createElement(tag); if (classe) e.className = classe; e.innerHTML = html; return e; };
  const zap = (nome, texto) => todos(`[data-zap=${nome}]`).forEach((a) => { a.href = L.link(DADOS.whatsapp, texto); });
  zap('equipe', L.textoEquipe()); zap('casa', L.textoCasa()); zap('aposentado', L.textoServico('Cavalo aposentado', 'um lugar para o meu cavalo aposentado')); zap('iniciacao', L.textoServico('Iniciação de cavalos novos', 'a iniciação de um cavalo novo'));

  /* ---------- aulas: as respostas são varas na areia; tocar numa delas monta o obstáculo ---------- */
  const PERGUNTAS = [['quem', 'Quem vai montar?'], ['nivel', 'Qual a categoria?'], ['quando', 'Quando é melhor?']], COR = ['0%', '50%', '100%'];
  const aula = { quem: null, nivel: null, quando: null }, soltas = $('#escolhas-aula'); let vendoAltura = false; const cavaleiro = $('.cavaleiro'), quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const varas = PERGUNTAS.map(([k], i) => { // de baixo para cima; tocar numa vara montada devolve a pergunta
    const v = cria('button', 'vara', '<span></span>'); v.type = 'button'; v.hidden = true; v.style.setProperty('--y', COR[i]); v.style.setProperty('--n', i);
    v.addEventListener('click', () => { aula[k] = null; vendoAltura = false; cavaleiro.classList.remove('veio'); pinta(); mostra(true); }); $('#obstaculo').append(v); return v;
  });
  const pinta = () => PERGUNTAS.forEach(([k, t], i) => { varas[i].hidden = !aula[k]; varas[i].firstChild.textContent = aula[k] || ''; varas[i].setAttribute('aria-label', `${t} ${aula[k]}. Trocar`); });
  const opcoes = (k) => (vendoAltura ? DADOS.aula.altura : k === 'quando' && aula.nivel === 'Clube do Pônei' ? DADOS.aula.quandoPonei : DADOS.aula[k]);
  function mostra(foco) {
    const i = PERGUNTAS.findIndex(([k]) => !aula[k]); soltas.replaceChildren();
    if (i < 0) soltas.innerHTML = '<p class="pergunta" tabindex="-1">Obstáculo pronto!</p><a class="tronco verde" data-zap="aula" target="_blank" rel="noopener">Pedir um horário</a><p class="miudo">A equipe confirma o horário e o valor na conversa. Para trocar uma resposta, toca na vara dela.</p>';
    else {
      const k = PERGUNTAS[i][0], t = vendoAltura ? 'Qual altura?' : PERGUNTAS[i][1], f = cria('fieldset'), l = cria('legend', 'pergunta'); l.textContent = t; f.append(l); soltas.append(f);
      f.classList.toggle('alturas', vendoAltura); opcoes(k).forEach((r) => { const b = cria('button', 'tronco'); b.type = 'button'; b.textContent = r; b.style.setProperty('--y', COR[i]); b.addEventListener('click', () => {
        if (r === 'Competição') { vendoAltura = true; mostra(true); return; } // quem compete diz a altura antes de a vara encaixar
        const resposta = vendoAltura ? `Competição ${r}` : r; vendoAltura = false; encaixa(i, resposta, b);
      }); f.append(b); });
      soltas.append(cria('p', 'miudo', '<a data-zap="aula" target="_blank" rel="noopener">Prefiro falar direto com a equipe</a>'));
    }
    zap('aula', L.textoAula(aula)); zap('competir', L.textoCompetir(aula.nivel)); if (foco) soltas.querySelector('button, .pergunta').focus({ preventScroll: true });
  }
  function encaixa(i, resposta, b) {
    const de = b.getBoundingClientRect(), v = varas[i]; aula[PERGUNTAS[i][0]] = resposta; if (aula.quando && !opcoes('quando').includes(aula.quando)) aula.quando = null; pinta(); mostra(true);
    const pronto = Object.values(aula).every(Boolean); if (quieto.matches) { cavaleiro.classList.toggle('veio', pronto); return; }
    const para = v.getBoundingClientRect(), x = de.left + de.width / 2 - para.left - para.width / 2, y = de.top + de.height / 2 - para.top - para.height / 2, s = de.width / para.width;
    v.animate([{ transform: `translate(${x}px, ${y}px) scale(${s}) rotate(-1.4deg)` }, { transform: `translate(${x * 0.2}px, -26px) rotate(-5deg)`, offset: 0.62, easing: 'ease-in' }, { transform: 'translateY(3px) rotate(1deg)', offset: 0.85 }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.3, .7, .3, 1)' });
    if (pronto) setTimeout(salta, 520);
  }
  function salta() { // o conjunto vem do fundo da pista e para no alto do salto
    if (!Object.values(aula).every(Boolean)) return;
    const h = $('#obstaculo').offsetHeight, t = (y, s) => `translateY(${y * h}px) scale(${s})`, tempo = 1900; cavaleiro.classList.add('veio');
    cavaleiro.animate([{ transform: t(-0.27, 0.26), opacity: 0 }, { opacity: 1, offset: 0.08 }, { transform: t(0.2, 0.84), offset: 0.74, easing: 'cubic-bezier(.2, .7, .3, 1)' }, { transform: 'none' }], { duration: tempo, easing: 'cubic-bezier(.45, .1, .75, .75)' });
    const passos = Array.from({ length: 9 }, (_, n) => ({ backgroundPositionX: n % 2 ? '50%' : '0%', offset: (n * 0.74) / 9, easing: 'step-end' }));
    cavaleiro.animate([...passos, { backgroundPositionX: '100%', offset: 0.74 }, { backgroundPositionX: '100%' }], { duration: tempo });
  }
  mostra();

  /* ---------- pônei: ele espia da baia; o dia é um laço que vai para a crina ---------- */
  const ponei = { idade: 6, dia: 'Terça a sexta', hora: DADOS.ponei['Terça a sexta'][0] }, bicho = $('#bicho'), laco = $('#laco'), FITA = { 'Terça a sexta': 'laco-semana', Sábado: 'laco-sabado' };
  const ligaPonei = () => { $('#idade').innerHTML = `<b>${ponei.idade}</b> anos`; zap('ponei', L.textoPonei(ponei)); };
  const acena = () => { if (!quieto.matches) bicho.animate([{ rotate: '0deg' }, { rotate: '-3deg', translate: '-1% 3%' }, { rotate: '2deg', translate: '1% -1%' }, { rotate: '-1.5deg', translate: '0 2%' }, { rotate: '0deg' }], { duration: 900, easing: 'ease-in-out' }); };
  const voa = (el, de, fim, tempo) => { // leva um objeto do lugar "de" até onde ele mora, ou dele até "fim"
    const a = el.getBoundingClientRect(), b = de || fim, t = `translate(${b.left + b.width / 2 - a.left - a.width / 2}px, ${b.top + b.height / 2 - a.top - a.height / 2}px) scale(${b.width / a.width})`;
    return el.animate(de ? [{ transform: t }, { transform: 'scale(1.25)', offset: 0.75 }, { transform: 'none' }] : [{ transform: 'none' }, { transform: t, opacity: 1, offset: 0.8 }, { transform: t, opacity: 0 }], { duration: tempo, easing: 'cubic-bezier(.4, .1, .3, 1)' });
  };
  const marca = (pai, vale) => [...pai.children].forEach((x) => x.setAttribute('aria-pressed', x.textContent === vale));
  const penduraHoras = () => {
    $('#horas').replaceChildren(...DADOS.ponei[ponei.dia].map((h) => { const b = cria('button'); b.type = 'button'; b.textContent = h; b.addEventListener('click', () => { ponei.hora = h; marca($('#horas'), h); ligaPonei(); acena(); }); return b; })); marca($('#horas'), ponei.hora);
  };
  Object.keys(DADOS.ponei).forEach((d) => {
    const b = cria('button', '', `<img src="${IMG}${FITA[d]}.webp" alt="" width="300" height="316" loading="lazy"><span>${d}</span>`); b.type = 'button'; $('#dias').append(b);
    b.addEventListener('click', () => {
      if (ponei.dia === d) { acena(); return; }
      const de = b.firstChild.getBoundingClientRect(); ponei.dia = d; ponei.hora = DADOS.ponei[d][0]; marca($('#dias'), d); penduraHoras(); ligaPonei(); laco.src = `${IMG}${FITA[d]}.webp`;
      if (!quieto.matches) voa(laco, de, null, 700).finished.then(acena, () => {});
    });
  });
  marca($('#dias'), ponei.dia); penduraHoras(); ligaPonei();
  todos('[data-idade]').forEach((b) => b.addEventListener('click', () => { ponei.idade = L.lim(ponei.idade + +b.dataset.idade, 2, 14); ligaPonei(); }));
  let comendo = false;
  $('#cenoura').addEventListener('click', () => {
    if (comendo || quieto.matches) return; comendo = true; const r = bicho.getBoundingClientRect(), c = $('#cenoura'), w = r.width * 0.16;
    voa(c.firstChild, null, { left: r.left + r.width * 0.84 - w / 2, top: r.top + r.height * 0.62, width: w, height: 0 }, 800).finished.then(() => { c.classList.add('comida'); acena(); }, () => {}).then(() => setTimeout(() => { c.classList.remove('comida'); comendo = false; }, 2600));
  });
  new IntersectionObserver(([v], o) => { if (v.isIntersecting) { bicho.classList.add('espia'); o.disconnect(); } }, { threshold: 0.45 }).observe(bicho.parentElement);

  /* ---------- estabulagem: rolar a roda faz o dia passar e o cavalo caminhar até a baia ---------- */
  const dia = $('#dia'), roda = $('#roda'), solto = $('#solto'), cena = $('#passeio'), VEL = 0.62, REPOUSO = [4, null, 6]; // VEL em paradas por segundo; na Tarde quem manda é o treino
  let pCavalo = 0, pRoda = 0, andando = 0, ultimo = 0, hora = -1, sono = 0;
  const horas = DADOS.casa.map((c, i) => { const b = cria('button'); b.type = 'button'; b.textContent = c.hora; b.addEventListener('click', () => vaiPara(i)); $('#horas-dia').append(b); return b; });
  const pose = (n, t) => { // t: está no treino, com as poses de galope e salto
    solto.classList.toggle('treina', !!t); solto.style.setProperty('--pula', t ? t.y.toFixed(3) : 0); solto.style.backgroundPositionX = `${((t ? t.pose : n) / 7) * 100}%`;
  };
  const treina = (sentido) => L.treino(L.passeio(pCavalo, 1).x, sentido);
  function conta3(i) {
    if (i === hora) return; hora = i; const c = DADOS.casa[i]; $('#estabulagem').dataset.hora = i; horas.forEach((b, n) => b.setAttribute('aria-pressed', n === i));
    $('#fala').innerHTML = `<h3>${c.titulo}</h3><p>${c.texto}</p>`; dia.setAttribute('aria-valuetext', `${c.hora}: ${c.titulo}`);
  }
  function arruma() {
    const h = cena.clientHeight - 30, m = L.passeio(pCavalo, cena.clientWidth / h), d = roda.offsetWidth, curso = roda.parentElement.clientWidth - d, x = (pRoda / 2) * curso;
    $('#paisagem').style.transform = `translate3d(${(-m.camera * h).toFixed(1)}px, 0, 0)`; solto.style.left = `${(m.x * h).toFixed(1)}px`; solto.style.setProperty('--sobe', L.lim((pCavalo - 1.6) / 0.4).toFixed(3));
    roda.style.transform = `translateX(${x.toFixed(1)}px) rotate(${((x / d) * 114.6).toFixed(1)}deg)`; conta3(Math.round(pCavalo));
  }
  function anda(agora) {
    const dt = Math.min(50, agora - ultimo || 16) / 1000, t = +dia.value, f = t - pCavalo, passo = Math.sign(f) * Math.min(Math.abs(f), VEL * dt); ultimo = agora;
    pCavalo = Math.abs(f) <= VEL * dt ? t : pCavalo + passo; pRoda += (t - pRoda) * (1 - Math.exp(-dt * 14)); if (Math.abs(t - pRoda) < 0.002) pRoda = t; andando = 0;
    if (pCavalo !== t) { solto.classList.toggle('volta', f < 0); pose(((Math.floor(pCavalo * 9) % 4) + 4) % 4, treina(f < 0 ? -1 : 1)); } else repousa();
    arruma(); if (pCavalo !== t || pRoda !== t) andando = requestAnimationFrame(anda); else ultimo = 0;
  }
  function repousa() {
    clearTimeout(sono); if (pCavalo % 1) { pose(5, treina(solto.classList.contains('volta') ? -1 : 1)); return; } // a roda ainda está na mão da pessoa, no meio do caminho
    solto.classList.remove('volta'); pose(REPOUSO[pCavalo], treina(1)); if (pCavalo === 2) sono = setTimeout(() => { if (pCavalo === 2) pose(7); }, 3200);
  }
  const segue = () => { roda.classList.remove('convida'); clearTimeout(sono); if (quieto.matches) { pCavalo = pRoda = Math.round(+dia.value); repousa(); arruma(); } else andando ||= requestAnimationFrame(anda); };
  function vaiPara(i) { dia.value = i; segue(); }
  dia.addEventListener('input', segue); dia.addEventListener('change', () => vaiPara(Math.round(+dia.value)));
  dia.addEventListener('keydown', (e) => { const s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (s) { e.preventDefault(); vaiPara(L.lim(Math.round(+dia.value) + s, 0, 2)); } });
  dia.value = 0; pose(4); arruma(); new ResizeObserver(arruma).observe(cena);
  new IntersectionObserver(([v], o) => { if (v.isIntersecting) { if (+dia.value === 0) roda.classList.add('convida'); o.disconnect(); } }, { threshold: 0.8 }).observe(cena);

  /* ---------- provas: puxar a corda toca o sino, o placar vira e a conquista ganha a sua roseta ---------- */
  const sino = $('#sino'), corda = $('.corda'), badalo = $('.badalo'), numero = $('#numero'), CONQ = DADOS.conquistas; let atual = 0, giroPlacar = 0;
  $('#rosetas').replaceChildren(); // o texto inicial do HTML serve a quem lê sem JavaScript, como buscadores e IAs
  const rosetas = CONQ.map((c, i) => { const b = cria('button', '', `<img src="${IMG}roseta-mini.webp" alt="" width="221" height="360" loading="lazy"><b>${c.numero}</b>`); b.type = 'button'; b.setAttribute('aria-label', `${c.numero} ${c.rotulo}`); b.addEventListener('click', () => conta(i)); $('#rosetas').append(b); return b; });
  const vira = (el, t) => { el.textContent = t; if (!quieto.matches) el.animate([{ transform: 'perspective(400px) rotateX(-85deg)' }, { transform: 'none' }], { duration: 90 }); };
  function conta(i, gira = true) {
    atual = i; clearInterval(giroPlacar); const c = CONQ[i]; let n = 0;
    const fim = () => {
      vira(numero, c.numero); vira($('#rotulo'), c.rotulo); $('#conquista').textContent = c.texto; const nova = !rosetas[i].classList.contains('ganha');
      rosetas.forEach((x, k) => x.setAttribute('aria-pressed', k === i)); rosetas[i].classList.add('ganha'); if (quieto.matches || !gira) return;
      if (nova) rosetas[i].animate([{ transform: 'translateY(-70px) scale(1.7) rotate(14deg)', opacity: 0 }, { transform: 'scale(.94) rotate(-5deg)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 560, easing: 'ease-out' });
      if (nova && rosetas.every((x) => x.classList.contains('ganha'))) rosetas.forEach((x, k) => x.animate([{ rotate: '0deg' }, { rotate: '-12deg', translate: '0 -10px' }, { rotate: '9deg' }, { rotate: '0deg' }], { duration: 800, delay: 620 + k * 110, easing: 'ease-in-out' }));
    };
    if (!gira || quieto.matches) fim(); else giroPlacar = setInterval(() => { if (++n > 6) { clearInterval(giroPlacar); fim(); } else vira(numero, (n * 7 + i) % 10); }, 90);
  }
  function toca_sino(puxou = 0) {
    sino.classList.remove('convida'); corda.style.translate = badalo.style.rotate = ''; conta((atual + 1) % CONQ.length); if (quieto.matches) return;
    badalo.animate([0, 17, -14, 11, -8, 5, -3, 0].map((g) => ({ rotate: `${g}deg` })), { duration: 1700, easing: 'ease-in-out' });
    corda.animate([{ translate: `0 ${puxou}px` }, { translate: `0 ${puxou ? -6 : 22}px`, offset: 0.2 }, { translate: '4px 0', rotate: '-3deg', offset: 0.45 }, { translate: '-3px 0', rotate: '2deg', offset: 0.7 }, { translate: '0 0' }], { duration: 1100, easing: 'ease-out' });
  }
  let pega = null, puxo = 0;
  sino.addEventListener('pointerdown', (e) => { pega = e.clientY; puxo = 0; sino.setPointerCapture(e.pointerId); });
  sino.addEventListener('pointermove', (e) => { if (pega === null) return; puxo = L.lim(e.clientY - pega, 0, 46); corda.style.translate = `0 ${puxo}px`; badalo.style.rotate = `${puxo / 9}deg`; });
  ['pointerup', 'pointercancel'].forEach((n) => sino.addEventListener(n, () => { pega = null; corda.style.translate = badalo.style.rotate = ''; }));
  sino.addEventListener('click', () => { toca_sino(puxo); puxo = 0; }); // o clique vem depois de soltar a corda, e também do teclado
  conta(0, false);
  new IntersectionObserver(([v], o) => { if (v.isIntersecting) { sino.classList.add('convida'); o.disconnect(); } }, { threshold: 0.9 }).observe(sino);

  /* ---------- final: o nome escrito na placa pendura o capacete e entra na mensagem; nada é guardado ---------- */
  const nome = $('#nome'), VAGA = $('#vaga').textContent;
  const grava = () => {
    const n = L.limpaNome(nome.value); $('#suporte').classList.toggle('ocupado', !!n); $('#vaga').textContent = n ? `Esse lugar é teu, ${n}.` : VAGA;
    nome.style.setProperty('--tam', Math.min(12.5, 134 / Math.max(1, nome.value.length)).toFixed(2)); zap('equipe', L.textoEquipe(n));
  };
  nome.addEventListener('input', grava); nome.addEventListener('keydown', (e) => { if (e.key === 'Enter') nome.blur(); }); grava();

  /* ---------- abertura: o Tiago chega, salta e para no alto; o vídeo dá lugar à foto ---------- */
  const chegada = $('#chegada'), parou = () => chegada.classList.add('parou');
  chegada.addEventListener('ended', parou); chegada.addEventListener('error', parou);
  const toca = () => { if (chegada.error) parou(); else chegada.play().catch(parou); }; // vídeo bloqueado: mostra a foto
  const porteira = $('#porteira'); let aberta = false;
  const abre = () => { if (aberta) return; aberta = true; porteira.classList.add('abriu'); setTimeout(toca, 260); setTimeout(() => porteira.remove(), 1200); };
  if (!porteira) toca();
  else if (scrollY > 200) { porteira.remove(); toca(); } // recarregou no meio da página
  else {
    ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach((e) => addEventListener(e, abre, { once: true, passive: true }));
    const pronto = new Promise((ok) => { if (chegada.readyState > 2 || chegada.error) ok(); else ['canplay', 'error'].forEach((e) => chegada.addEventListener(e, ok, { once: true })); setTimeout(ok, 3200); });
    Promise.all([pronto, new Promise((ok) => setTimeout(ok, 1700))]).then(abre); // espera o vídeo, sem prender a pessoa
  }

  /* ao rolar, a foto chega perto do obstáculo */
  const foto = $('.cena'), calmo = matchMedia('(prefers-reduced-motion: reduce)'); let pedido = 0;
  const aproxima = () => { pedido = 0; const k = L.lim(scrollY / innerHeight); foto.style.transform = calmo.matches ? '' : `scale(${(1 + k * 0.22).toFixed(4)})`; };
  addEventListener('scroll', () => { pedido ||= requestAnimationFrame(aproxima); }, { passive: true }); aproxima();

  /* ---------- entre as seções: o cavalinho cruza e salta conforme a rolagem ---------- */
  const passagens = todos('.passagem').map((el) => {
    const c = cria('div', 'cavalinho'), foto = `<img src="${IMG}salto-${el.dataset.salto}.webp" alt="" loading="lazy">`;
    el.innerHTML = foto + foto.replace('<img', '<img class="frente"'); // a cópia da frente mostra só o que fica entre a pessoa e o cavalo
    el.append(c); return { el, c, p: null, sentido: 1, lado: Number(el.dataset.lado), perto: false };
  });
  const desenha = (q) => {
    const u = q.c.offsetWidth / 400, pista = q.el.clientWidth / u, m = L.cavalinho(q.p, pista, q.sentido), x = q.lado > 0 ? m.x : pista - m.x;
    q.c.style.backgroundPositionX = `${(m.pose / 7) * 100}%`; q.c.style.transform = `translate(${(x * u).toFixed(1)}px, ${(-m.y * u).toFixed(1)}px) scaleX(${q.sentido * q.lado})`;
  };
  const alvo = (q) => { const r = q.el.getBoundingClientRect(); return calmo.matches ? 0.5 : L.lim((innerHeight * 0.98 - (r.top + r.height / 2)) / (innerHeight * 0.8)); };
  let galope = 0, antes = 0;
  const galopa = (agora) => {
    const passo = 1 - Math.exp(-Math.min(100, agora - antes || 16) / 95); antes = agora; galope = 0; let segue = false;
    passagens.forEach((q) => {
      if (!q.perto) return; const a = alvo(q), f = a - (q.p ?? a);
      if (Math.abs(f) > 0.012) q.sentido = Math.sign(f);
      if (calmo.matches) q.sentido = 1;
      q.p = q.p === null || Math.abs(f) < 0.001 ? a : q.p + f * passo; segue ||= q.p !== a; desenha(q);
    });
    if (segue) galope = requestAnimationFrame(galopa);
  };
  const chama = () => { galope ||= requestAnimationFrame(galopa); };
  const perto = new IntersectionObserver((vistos) => { vistos.forEach((v) => { const q = passagens.find((x) => x.el === v.target); q.perto = v.isIntersecting; if (!q.perto) q.p = null; }); chama(); }, { rootMargin: '20% 0px' });
  passagens.forEach((q) => perto.observe(q.el)); addEventListener('scroll', chama, { passive: true }); addEventListener('resize', chama); calmo.addEventListener('change', chama);

  /* ---------- o menu mostra em que parte a pessoa está ---------- */
  const menu = new Map(todos('.topo nav a').map((a) => [a.hash.slice(1), a]));
  const olho = new IntersectionObserver((vistos) => vistos.forEach((v) => { const a = menu.get(v.target.id); v.isIntersecting ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }), { rootMargin: '-45% 0px -54% 0px' });
  menu.forEach((_, id) => olho.observe(document.getElementById(id)));
  const topo = document.querySelector('.topo'); // a flâmula só aparece na primeira tela
  new IntersectionObserver(([v]) => topo.classList.toggle('rolou', !v.isIntersecting), { rootMargin: '-25% 0px 0px' }).observe(document.querySelector('.foto'));
})();
