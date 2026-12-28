/* Severo Garage V6 · bancada, gestos, folhas e mapa. Regras em logica.js. Nada é enviado: o pedido acontece no site da loja. */
(() => {
  const G = window.Garagem;
  const $ = s => document.querySelector(s);
  const cena = $('.cena'), burger = $('#burger'), caixa = $('.maquinas'), etiquetas = $('.etiquetas');
  const bancada = $('.bancada'), letreiro = $('.letreiro'), dialogo = $('dialog'), conteudo = $('#conteudo');
  const reduz = matchMedia('(prefers-reduced-motion: reduce)');
  const N = G.MODELOS.length;
  const lerp = (a, b, t) => a + (b - a) * t;
  const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const suave = t => t * t * (3 - 2 * t);
  const icone = n => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
  /* duas larguras por peça: a maior só baixa em tela densa ou grande */
  const foto = (g, extra = '', tamanho = '160px') => {
    const nome = g.arq.replace(/-\d+w$/, '');
    const lista = x => `assets/images/${nome}-${g.w}w.${x} ${g.w}w, assets/images/${nome}-${g.w * 2}w.${x} ${g.w * 2}w`;
    return `<picture><source type="image/avif" srcset="${lista('avif')}" sizes="${tamanho}"><img src="assets/images/${g.arq}.webp" srcset="${lista('webp')}" sizes="${tamanho}" width="${g.w}" height="${g.h}" alt="" draggable="false" decoding="async"${extra}></picture>`;
  };

  /* estado: p = abertura (0 montado, 1 aberto) · pos = máquina em foco (contínuo, dá a volta) */
  const e = { p: 0, alvoP: 0, vP: 0, pos: 0, alvoPos: 0, vPos: 0, fome: 2, gosto: null, levando: null, mexeu: false };
  let medidas = null, quadro = 0, ultimo = 0, arrasto = null, engole = false, estavaAberto = false;

  /* ---------- montagem do DOM ---------- */
  const maquinas = G.MODELOS.map((m, i) => {
    const pilha = G.empilhar(m.id);
    const el = document.createElement('div');
    el.className = 'maquina';
    el.innerHTML = '<i class="chao"></i>' + pilha.camadas.map((c, k) =>
      (k ? `<i class="sombra" style="z-index:${k * 2 - 1};--i:${k}"></i>` : '') +
      `<div class="camada" style="width:${c.larg * 100}%;z-index:${k * 2};--i:${k}">${foto(c, ` style="transform:scaleY(${c.achat})"`, '(min-width:900px) 480px, 78vw')}</div>`).join('');
    caixa.append(el);
    const lis = pilha.camadas.map((c, k) => {
      const li = document.createElement('li');
      li.innerHTML = `<span><b>${String(k + 1).padStart(2, '0')}</b>${c.nome}</span>`;
      etiquetas.append(li);
      return li;
    });
    return { m, i, pilha, el, lis, camadas: [...el.querySelectorAll('.camada')], sombras: [...el.querySelectorAll('.sombra')] };
  });
  $('.modelos').innerHTML = G.MODELOS.map((m, i) => `<button data-modelo="${i}" aria-pressed="false">${m.nome}</button>`).join('');
  const botoesModelo = [...document.querySelectorAll('[data-modelo]')];
  const atual = () => G.ciclo(Math.round(e.alvoPos), N);

  /* ---------- medidas e desenho ---------- */
  function medir() {
    const A = cena.clientHeight, Lc = cena.clientWidth;
    const yFechado = Math.round(A * 0.77), yAberto = A - 66;
    const maior = Math.max(...maquinas.map(q => q.pilha.alturaFechada));
    const L = Math.round(Math.min(Lc * 0.78, 480, (yFechado - Math.max(26, A * 0.07)) / maior));
    for (const q of maquinas) {
      const rotulo = Lc >= 700 ? 250 : 150;
      q.escAberta = Math.min(1, (yAberto - 4) / (q.pilha.alturaAberta * L), Lc >= 700 ? 1 : (Lc - rotulo - 14) / L);
      const meia = q.escAberta * L / 2;
      q.xAberto = Math.min(Lc / 2, Math.max(8 + meia, Lc - rotulo - meia));
      q.el.style.width = L + 'px';
    }
    medidas = { A, Lc, L, yFechado, yAberto };
    cena.style.setProperty('--chao', (yFechado + 24) + 'px');
  }

  function desenhar() {
    const { A, Lc, L, yFechado, yAberto } = medidas;
    const p = e.p, t = suave(limita(p));
    const chao = lerp(yFechado, yAberto, t);
    bancada.style.transform = `translate3d(0,${chao}px,0)`;
    letreiro.style.transform = `translate3d(0,${t * A * 0.05}px,0) scale(${1 + t * 0.04})`;
    for (const q of maquinas) {
      let rel = G.ciclo(q.i - e.pos + N / 2, N) - N / 2;
      const longe = Math.abs(rel);
      if (longe > 1.05) { q.el.style.visibility = 'hidden'; for (const li of q.lis) li.style.opacity = 0; continue; }
      q.el.style.visibility = '';
      const esc = lerp(1, q.escAberta, t) * (1 - 0.16 * Math.min(1, longe));
      const cx = lerp(Lc / 2, q.xAberto, t) + rel * Lc * 0.92;
      const base = chao + 24;
      q.el.style.transform = `translate3d(${cx - L / 2}px,${base}px,0) scale(${esc})`;
      q.el.style.opacity = 1 - 0.45 * Math.min(1, longe);
      const n = q.camadas.length;
      q.pilha.camadas.forEach((c, k) => {
        /* de cima para baixo: a tampa sai primeiro, cada peça com seu atraso */
        const atraso = 0.3 * (1 - k / (n - 1));
        const cru = p * (1 + atraso) - atraso;
        const ek = cru < 0 ? cru * 0.5 : cru > 1 ? 1 + (cru - 1) * 0.5 : suave(cru);
        const y = c.y0 + (c.y1 - c.y0) * ek;
        const giro = (k % 2 ? 1 : -1) * 2.2 * Math.sin(Math.PI * limita(ek)) * (k ? 1 : 0);
        q.camadas[k].style.transform = `translate3d(-50%,${-y * L}px,0) rotate(${giro}deg)`;
        if (k) {
          const anterior = q.pilha.camadas[k - 1];
          const ea = limita(ek);
          const ys = anterior.y0 + (anterior.y1 - anterior.y0) * limita((p * (1 + 0.3 * (1 - (k - 1) / (n - 1))) - 0.3 * (1 - (k - 1) / (n - 1))));
          const s = q.sombras[k - 1];
          s.style.transform = `translate3d(0,${-(ys + anterior.alt * 0.5) * L}px,0) scale(${lerp(1, 0.86, ea)})`;
          s.style.opacity = lerp(0.75, 0.3, ea);
        }
        const li = q.lis[k];
        const visivel = limita((limita(ek) - 0.55) / 0.4) * limita(1 - longe * 3);
        li.style.opacity = visivel;
        if (visivel > 0) {
          const lx = cx + c.larg * L * esc / 2 + 6 + rel * 0;
          const ly = base - (y + c.alt * 0.42) * L * esc;
          li.style.transform = `translate3d(${lx + (1 - visivel) * 14}px,${ly}px,0) translateY(-50%)`;
          li.style.maxWidth = Math.max(70, Lc - lx - 6) + 'px';
        }
      });
    }
  }

  /* ---------- mola ---------- */
  function passo(agora) {
    const dt = Math.min(0.032, (agora - ultimo) / 1000 || 0.016);
    ultimo = agora;
    let parado = true;
    if (!(arrasto && arrasto.eixo === 'y')) {
      e.vP += ((e.alvoP - e.p) * 190 - e.vP * 17) * dt;
      e.p += e.vP * dt;
      if (Math.abs(e.alvoP - e.p) > 0.0008 || Math.abs(e.vP) > 0.01) parado = false; else { e.p = e.alvoP; e.vP = 0; }
    } else parado = false;
    if (!(arrasto && arrasto.eixo === 'x')) {
      e.vPos += ((e.alvoPos - e.pos) * 150 - e.vPos * 21) * dt;
      e.pos += e.vPos * dt;
      if (Math.abs(e.alvoPos - e.pos) > 0.0008 || Math.abs(e.vPos) > 0.01) parado = false; else { e.pos = e.alvoPos; e.vPos = 0; }
    } else parado = false;
    desenhar();
    if (parado) { quadro = 0; assentou(); } else quadro = requestAnimationFrame(passo);
  }
  function animar() {
    if (reduz.matches) { e.p = e.alvoP; e.pos = e.alvoPos; e.vP = e.vPos = 0; desenhar(); assentou(); return; }
    if (!quadro) { ultimo = performance.now(); quadro = requestAnimationFrame(passo); }
  }
  /* a máquina pronta cresce um instante e a luz bate nela */
  function brilho() {
    maquinas[atual()].el.animate([{ scale: 1 }, { scale: 1.045 }, { scale: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
    $('.clarao').animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }], { duration: 520 });
    if (navigator.vibrate) try { navigator.vibrate(12); } catch (_) {}
  }
  function assentou() {
    if (e.alvoP === 0 && estavaAberto && !reduz.matches) brilho();
    estavaAberto = e.alvoP === 1;
  }

  /* ---------- ações ---------- */
  function abrir(valor) {
    e.alvoP = valor ? 1 : 0;
    e.mexeu = true;
    atualizarFicha();
    animar();
  }
  function mostrar(indice, sentido) {
    const de = atual();
    let passoPos = sentido || 0;
    if (!sentido) { passoPos = G.ciclo(indice - de, N); if (passoPos > N / 2) passoPos -= N; }
    e.alvoPos = Math.round(e.alvoPos) + passoPos;
    e.mexeu = true;
    atualizarFicha();
    animar();
  }
  function atualizarFicha() {
    const i = atual(), q = maquinas[i], aberto = e.alvoP === 1;
    cena.classList.toggle('aberta', aberto);
    botoesModelo.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    if ($('#modelo').textContent !== q.m.nome) {
      $('#modelo').textContent = q.m.nome; $('#descricao').textContent = q.m.desc;
      $('#pecas').innerHTML = q.pilha.camadas.map(c => `<li>${c.nome}</li>`).join('');
    }
    $('#verbo').textContent = aberto ? 'Montar' : 'Desmontar';
    burger.setAttribute('aria-expanded', aberto);
    burger.setAttribute('aria-label', aberto
      ? `${q.m.nome} aberto, da base ao topo: ${q.pilha.camadas.map(c => c.nome).join(', ')}. Montar de novo`
      : `${q.m.nome} montado. Abrir as camadas`);
    $('.dica span').textContent = aberto ? 'Desliza pra comparar' : 'Puxa pra ver as camadas';
    if (window.Mapa && !e.levando) window.Mapa.definirCarro(q.m.id);
  }

  /* ---------- gesto: o movimento acompanha o dedo ---------- */
  burger.addEventListener('pointerdown', ev => {
    if (ev.button) return;
    arrasto = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, p0: e.p, pos0: e.pos, eixo: null, ux: ev.clientX, uy: ev.clientY, ut: ev.timeStamp, vx: 0, vy: 0 };
    engole = false;
    try { burger.setPointerCapture(ev.pointerId); } catch (_) {}
  });
  burger.addEventListener('pointermove', ev => {
    if (!arrasto || ev.pointerId !== arrasto.id) return;
    const dx = ev.clientX - arrasto.x, dy = ev.clientY - arrasto.y;
    if (!arrasto.eixo) {
      if (Math.hypot(dx, dy) < 8) return;
      arrasto.eixo = Math.abs(dy) >= Math.abs(dx) ? 'y' : 'x';
      e.mexeu = true;
    }
    const dt = Math.max(1, ev.timeStamp - arrasto.ut);
    arrasto.vx = lerp(arrasto.vx, (ev.clientX - arrasto.ux) / dt, 0.5);
    arrasto.vy = lerp(arrasto.vy, (ev.clientY - arrasto.uy) / dt, 0.5);
    arrasto.ux = ev.clientX; arrasto.uy = ev.clientY; arrasto.ut = ev.timeStamp;
    if (reduz.matches) return;
    if (arrasto.eixo === 'y') {
      let p = arrasto.p0 - dy / (medidas.A * 0.5);
      if (p < 0) p *= 0.3; else if (p > 1) p = 1 + (p - 1) * 0.3;
      e.p = p; e.vP = 0;
    } else {
      e.pos = arrasto.pos0 - dx / (medidas.Lc * 0.92); e.vPos = 0;
    }
    animar();
  });
  function soltar(ev, cancelado) {
    if (!arrasto || (ev && ev.pointerId !== arrasto.id)) return;
    const a = arrasto;
    arrasto = null;
    if (!a.eixo) return;
    engole = true;
    setTimeout(() => { engole = false; }, 350);
    const dx = (ev ? ev.clientX : a.x) - a.x, dy = (ev ? ev.clientY : a.y) - a.y;
    if (a.eixo === 'y') {
      const para = cancelado ? a.p0 > 0.5 : reduz.matches ? (Math.abs(dy) > 24 ? dy < 0 : e.alvoP === 1) : e.p - a.vy * 0.25 > 0.5;
      e.vP = reduz.matches ? 0 : limita(-a.vy * 1000 / (medidas.A * 0.5), -6, 6);
      abrir(para);
    } else {
      const base = Math.round(a.pos0);
      let salto = cancelado ? 0 : reduz.matches ? (Math.abs(dx) > 24 ? -Math.sign(dx) : 0) : Math.round(e.pos - a.vx * 0.3) - base;
      salto = limita(salto, -1, 1);
      e.vPos = reduz.matches ? 0 : limita(-a.vx * 1000 / (medidas.Lc * 0.92), -6, 6);
      e.alvoPos = base + salto;
      atualizarFicha();
      animar();
    }
  }
  burger.addEventListener('pointerup', ev => soltar(ev, false));
  burger.addEventListener('pointercancel', ev => soltar(ev, true));
  burger.addEventListener('click', () => { if (engole) { engole = false; return; } abrir(e.alvoP !== 1); });
  burger.addEventListener('keydown', ev => {
    const k = ev.key;
    if (k === 'ArrowLeft') mostrar(0, -1); else if (k === 'ArrowRight') mostrar(0, 1);
    else if (k === 'ArrowUp') abrir(true); else if (k === 'ArrowDown') abrir(false);
    else return;
    ev.preventDefault();
  });

  /* ---------- folhas ---------- */
  function folha(titulo, html) {
    $('#titulo').textContent = titulo;
    conteudo.innerHTML = html;
    if (!dialogo.open) dialogo.showModal();
    dialogo.scrollTop = 0;
    $('#titulo').focus({ preventScroll: true });
  }
  const botao = (ir, texto, tipo = 'linha', dica = '') => `<button class="${tipo}" data-ir="${ir}">${texto}${dica ? `<span>${dica}</span>` : ''}</button>`;
  function miniatura(id) {
    const pilha = G.empilhar(id);
    return `<div class="mini" aria-hidden="true" style="--a:${pilha.alturaFechada.toFixed(3)}">` + pilha.camadas.map(c =>
      foto(c).replace('<picture>', `<picture style="--y:${c.y0.toFixed(3)};--g:${c.larg};--s:${c.achat}">`)).join('') + '</div>';
  }
  const nomeAtual = () => G.MODELOS[atual()].nome;

  $('#lista').innerHTML = G.MODELOS.map((m,i) =>
    `<button data-ver="${i}">${miniatura(m.id)}<strong>${m.nome}</strong><span>${m.desc}</span><b>Ver na bancada ↑</b></button>`).join('');
  function marcarSecao() {
    const passou = id => $('#' + id).getBoundingClientRect().top < innerHeight * .55;
    const id = passou('lojas') || innerHeight + scrollY >= document.documentElement.scrollHeight - 2 ? 'lojas' :
      passou('historia') ? 'historia' : passou('cardapio') ? 'cardapio' : 'inicio';
    for (const button of document.querySelectorAll('.abas button')) {
      if (button.dataset.ir === id) button.setAttribute('aria-current','location');
      else button.removeAttribute('aria-current');
    }
  }
  window.addEventListener('scroll',marcarSecao,{passive:true});

  /* ---------- Estrada da Fome: o mapa é carregado só quando chega perto da tela ---------- */
  $('#placas').innerHTML = G.GARAGENS.map(g =>
    `<button class="placa${g.tipo === 'entrega' ? ' entrega' : ''}" data-garagem="${g.id}" data-nome="${g.nome}" aria-haspopup="dialog" aria-label="${g.nome} · ${g.tipo === 'entrega' ? 'entrega pela loja de Lajeado' : g.lojas.length > 1 ? g.lojas.length + ' garagens com pedido online' : 'pedido online'}"><span>${g.nome}</span></button>`).join('');
  $('#roteiro').innerHTML = G.GARAGENS.map(g => `<button data-garagem="${g.id}">${g.nome}<span>${g.tipo === 'entrega' ? 'entrega por Lajeado' : g.lojas.length > 1 ? g.lojas.length + ' garagens' : 'pedido online'}</span></button>`).join('');
  let pedidoMapa = null, naGaragem = false;
  window.Estrada = {
    reduz: () => reduz.matches,
    modelo: () => e.levando || G.MODELOS[atual()].id,
    nomeModelo: () => G.modelo(e.levando || G.MODELOS[atual()].id).nome,
    aoChegar: id => garagem(id),
    aoDirigir() { if (dialogo.open) dialogo.close(); },
    aoFicarPronto() {}
  };
  function carregarMapa() {
    if (pedidoMapa) return pedidoMapa;
    pedidoMapa = ['rota', 'mundo', 'mapa'].reduce((antes, nome) => antes.then(() => new Promise((ok, erro) => {
      const el = document.createElement('script');
      el.src = `scripts/${nome}.js`; el.onload = ok; el.onerror = erro;
      document.head.append(el);
    })), Promise.resolve()).catch(() => { $('#palco').classList.add('sem-mapa'); });
    return pedidoMapa;
  }
  const mapaPronto = () => !!(window.Mapa && window.Mapa.estado().pronto);
  if ('IntersectionObserver' in window) new IntersectionObserver((v, o) => { if (v[0].isIntersecting) { carregarMapa(); o.disconnect(); } }, { rootMargin: '900px 0px' }).observe($('#lojas'));
  else carregarMapa();

  function carona() {
    const m = e.levando && G.modelo(e.levando), el = $('#carona');
    el.hidden = !m;
    $('#convite').hidden = !!m;
    el.innerHTML = m ? miniatura(m.id) + `<p>Teu <b>${m.nome}</b> tá pronto pra estrada. Toca numa garagem ou dirige até ela.</p><button class="redondo" data-ir="soltar" aria-label="Tirar o ${m.nome} da escolha">${icone('fechar')}</button>` : '';
    if (window.Mapa) window.Mapa.definirCarro(window.Estrada.modelo());
  }
  function garagem(id) {
    const d = G.destino(id, e.levando);
    naGaragem = true;
    dialogo.classList.add('garagem');
    folha(d.titulo, `<p class="passo">${d.rotulo}</p><p>${d.texto}</p>` +
      d.links.map((l, i) => `<a class="linha${d.links.length === 1 ? ' forte' : ''}" href="${l.url}" target="_blank" rel="noopener noreferrer">${l.rotulo}${d.links.length > 1 ? `<span>${l.dica} ↗</span>` : ' ↗'}</a>`).join('') +
      `<p class="nada">${d.aviso}</p>` + botao('fechar', 'Voltar pra estrada', 'contorno'));
  }
  dialogo.addEventListener('close', () => {
    dialogo.classList.remove('garagem');
    if (naGaragem && window.Mapa) window.Mapa.sair();
    naGaragem = false;
  });

  /* ---------- do burger para a estrada: a embalagem fecha e a página desce até o mapa ---------- */
  let embalando = 0;
  const irAoMapa = jeito => scrollTo({ top: scrollY + $('#lojas').getBoundingClientRect().top, behavior: jeito });
  function pegarEstrada() {
    carregarMapa();
    const descer = () => { irAoMapa(reduz.matches ? 'auto' : 'smooth'); $('#titulo-estrada').focus({ preventScroll: true }); if (window.Mapa) window.Mapa.acordar(); };
    clearTimeout(embalando);
    if (reduz.matches || scrollY > 60 || dialogo.open) { if (dialogo.open) dialogo.close(); cena.classList.remove('embalando'); return descer(); }
    const espera = e.alvoP > 0.02 || e.p > 0.05 ? 380 : 0;
    if (espera) abrir(false);
    embalando = setTimeout(() => {
      const maq = maquinas[atual()].el;
      cena.classList.add('embalando');
      maq.animate([{ translate: '0 0', scale: 1, opacity: 1 }, { translate: '0 9%', scale: 0.6, opacity: 1, offset: 0.55 }, { translate: '0 9%', scale: 0.6, opacity: 0, offset: 0.62 }, { translate: '0 9%', scale: 0.6, opacity: 0 }], { duration: 1150, easing: 'cubic-bezier(.4,0,.3,1)' });
      embalando = setTimeout(descer, 820);
      setTimeout(() => cena.classList.remove('embalando'), 1150);
    }, espera);
  }

  /* ---------- abertura: o portão sobe e o burger cai peça por peça na bancada ---------- */
  const partida = $('.partida'), primeira = maquinas[0];
  let entrou = false;
  function entrada() {
    if (entrou) return;
    entrou = true;
    primeira.el.classList.replace('antes', 'entrada');
    const fim = 140 + (primeira.camadas.length - 1) * 110 + 640;
    setTimeout(() => { if (!e.mexeu) brilho(); }, fim - 60);
    setTimeout(() => primeira.el.classList.remove('entrada'), fim + 120);
    /* uma espiada curta ensina o gesto, sem bloquear nada */
    setTimeout(() => { if (!e.mexeu && !dialogo.open && scrollY < 40) { e.alvoP = 0.16; animar(); setTimeout(() => { if (!e.mexeu) { e.alvoP = 0; animar(); } }, 420); } }, fim + 900);
  }
  if (location.hash || reduz.matches) { partida.remove(); entrou = true; }
  else {
    primeira.el.classList.add('antes');
    setTimeout(entrada, 980);
    partida.onanimationend = ev => { if (ev.target === partida) partida.remove(); };
    $('#pular').onclick = () => { partida.remove(); entrada(); };
  }

  const telas = {
    sobre() {
      folha('Sobre a prévia', `<p>Uma experiência <strong>independente da Marcos Dev</strong>, inspirada na Severo Garage. Puxa o burger pra cima pra abrir as camadas e desliza pro lado pra comparar as máquinas.</p>
        <p>As receitas são ilustrativas e a maquete mostra só parte da rede, com cidades fora de escala. O pedido acontece no site de cada loja, fora daqui. As imagens dos ingredientes foram geradas por IA para este protótipo e não são fotos oficiais. Não use estas informações para avaliar alergias.</p>` +
        botao('fome', 'Medir minha fome', 'primario') + botao('fechar', 'Voltar à bancada', 'contorno'));
    },
    fome() {
      const riscos = Array.from({ length: 13 }, (_, k) => {
        const a = Math.PI * (1 - k / 12), r1 = k % 2 ? 82 : 78;
        return `<line class="risco" x1="${(120 + r1 * Math.cos(a)).toFixed(1)}" y1="${(125 - r1 * Math.sin(a)).toFixed(1)}" x2="${(120 + 88 * Math.cos(a)).toFixed(1)}" y2="${(125 - 88 * Math.sin(a)).toFixed(1)}"/>`;
      }).join('');
      folha('Qual é a tua fome?', `<p class="passo">1 de 2 · Gira o ponteiro</p>
        <div class="velocimetro"><svg viewBox="0 0 240 140" aria-hidden="true">
          <path class="arco" stroke="#fff9ef66" d="M20 125A100 100 0 0 1 68.5 39.3"/>
          <path class="arco" stroke="#A74A10" d="M72 37.3A100 100 0 0 1 168 37.3"/>
          <path class="arco" stroke="#FFC329" d="M171.5 39.3A100 100 0 0 1 220 125"/>
          ${riscos}
          <g class="ponteiro"><path d="M116 125 120 44 124 125z"/></g>
          <circle cx="120" cy="125" r="11" fill="#FFF9EF"/><circle cx="120" cy="125" r="4" fill="#151515"/>
        </svg></div>
        <output class="leitura" for="nivel"></output>
        <input type="range" id="nivel" aria-label="Nível de fome" min="1" max="3" step="1" value="${e.fome}">
        <div class="niveis" aria-hidden="true"><span>Pouca</span><span>Média</span><span>Muita</span></div>` +
        botao('gosto', 'Acelerar ' + icone('seta'), 'primario'));
      const nivel = $('#nivel'), mostrador = $('.velocimetro');
      const ajustar = () => {
        e.fome = Number(nivel.value);
        $('.ponteiro').style.setProperty('--giro', (e.fome - 2) * 60 + 'deg');
        $('.leitura').textContent = G.FOMES[e.fome - 1];
        nivel.setAttribute('aria-valuetext', G.FOMES[e.fome - 1]);
      };
      const girar = ev => {
        const r = mostrador.getBoundingClientRect();
        const ang = Math.atan2(ev.clientX - (r.left + r.width / 2), Math.max(1, r.top + r.height * 125 / 140 - ev.clientY)) * 180 / Math.PI;
        nivel.value = String(limita(2 + Math.round(ang / 60), 1, 3));
        ajustar();
      };
      nivel.oninput = ajustar;
      mostrador.onpointerdown = ev => { try { mostrador.setPointerCapture(ev.pointerId); } catch (_) {} girar(ev); };
      mostrador.onpointermove = ev => { if (ev.buttons || ev.pointerType === 'touch') girar(ev); };
      ajustar();
    },
    gosto() {
      folha('O que tu curte?', '<p class="passo">2 de 2 · Escolhe o que mais te dá vontade</p>' +
        G.GOSTOS.map(g => `<button class="linha" data-gosto="${g.id}">${g.nome}<span>${g.dica}${foto(G.INGREDIENTES[g.peca])}</span></button>`).join('') +
        botao('fome', 'Voltar', 'contorno'));
    },
    resultado() {
      const r = G.recomendar(e.fome, e.gosto);
      mostrar(G.MODELOS.findIndex(m => m.id === r.id));
      abrir(false);
      folha(`Deu ${r.nome}!`, miniatura(r.id) +
        `<ul class="porque"><li>Tua fome · <b>${r.fome}</b></li><li>Teu gosto · <b>${r.gosto}</b></li><li>${r.porque}${r.extra ? ' ' + r.extra : ''}</li></ul>` +
        botao('ver', 'Ver na bancada', 'primario') + botao('querer', 'Quero esse', 'contorno') + botao('fome', 'Refazer o teste', 'linha'));
    },
    ver() { dialogo.close(); if (!reduz.matches) setTimeout(() => abrir(true), 380); },
    querer() {
      e.levando = G.MODELOS[atual()].id;
      carona();
      pegarEstrada();
    },
    soltar() { e.levando = null; carona(); $('#titulo-estrada').focus({ preventScroll: true }); },
    enquadrar() { if (window.Mapa) window.Mapa.enquadrar(); },
    luz() {
      if (!window.Mapa) return;
      const noite = window.Mapa.luz(), b = $('#luz');
      b.setAttribute('aria-pressed', noite);
      b.setAttribute('aria-label', noite ? 'Noite ligada. Trocar para dia' : 'Dia ligado. Trocar para noite');
      b.querySelector('use').setAttribute('href', noite ? '#i-lua' : '#i-sol');
    },
    inicio() { if (dialogo.open) dialogo.close(); window.scrollTo(0,0); },
    cardapio() { $('#cardapio').scrollIntoView(); },
    historia() { $('#historia').scrollIntoView(); },
    lojas() { if (dialogo.open) dialogo.close(); carregarMapa(); irAoMapa('auto'); },
    fechar() { dialogo.close(); },
    alternar() { abrir(e.alvoP !== 1); },
    anterior() { mostrar(0, -1); },
    proxima() { mostrar(0, 1); }
  };

  document.addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b || b === burger) return;
    const d = b.dataset;
    if (d.ver !== undefined) {
      mostrar(Number(d.ver));
      telas.inicio();
      burger.focus({preventScroll:true});
    } else if (d.modelo) mostrar(Number(d.modelo));
    else if (d.gosto) { e.gosto = d.gosto; telas.resultado(); }
    else if (d.garagem) { if (mapaPronto()) window.Mapa.ir(d.garagem); else garagem(d.garagem); }
    else if (d.ir && telas[d.ir]) telas[d.ir]();
  });
  dialogo.addEventListener('click', ev => { if (ev.target === dialogo) dialogo.close(); });

  /* ---------- partida ---------- */
  new ResizeObserver(() => { medir(); desenhar(); }).observe(cena);
  medir();
  atualizarFicha();
  desenhar();
  /* os carros da história chegam rodando quando a seção aparece */
  const frota = $('.frota');
  if (reduz.matches || !('IntersectionObserver' in window)) frota.classList.add('chegou');
  else new IntersectionObserver((v, o) => { if (v[0].isIntersecting) { frota.classList.add('chegou'); o.disconnect(); } }, { threshold: .35 }).observe(frota);
  if (location.hash === '#lojas') carregarMapa();
  window.__garagem = { carregarMapa,  estado: e, abrir, mostrar, entrada };
})();
