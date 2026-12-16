// Tudo o que se mexe com a rolagem. O CSS já nasce no estado final: sem este arquivo, ou com movimento reduzido, a página fica completa.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const $ = (s) => document.querySelector(s), todos = (s) => [...document.querySelectorAll(s)], { fase, lente, meio } = Logica;
  const raiz = document.documentElement, corpo = document.body, vidro = $('#vidro'), topo = $('#espelho'), grande = $('#lupa i'), local = $('#local'), passos = $('#passos'), flor = $('.orquidea');
  raiz.classList.add('rola');
  const linhas = todos('#menu li').map((li, i) => ({ li, vidro: li.querySelector('.mini i'), alvo: CUIDADOS[i].lente }));
  const titulos = todos('main h2'), etapas = todos('#passos li'), riscos = todos('#lista-duvidas details'), ondas = todos('.onda-ouro').map((svg) => ({ svg, cheio: svg.children[0], fio: svg.children[1], cima: svg.classList.contains('cima') }));
  let antes = scrollY, forca = 0, rodando = false, mudou = true, apontada = -1, vista = null;

  /* a borda entre as partes é ouro líquido: balança conforme a velocidade da rolagem e acalma sozinha */
  function ondular(o, t, larg) {
    const alt = 44, n = 24; let d = '';
    for (let i = 0; i <= n; i++) {
      const x = i / n, h = forca * (0.5 + 0.28 * Math.sin(x * 9 + t * 3.1) + 0.22 * Math.sin(x * 17 - t * 4.3)), y = o.cima ? alt - 1.5 - h : 1.5 + h;
      d += `${i ? 'L' : 'M'}${(x * larg).toFixed(1)} ${y.toFixed(2)}`;
    }
    o.fio.setAttribute('d', d); o.cheio.setAttribute('d', `${d}L${larg} ${o.cima ? alt : 0}L0 ${o.cima ? alt : 0}Z`);
  }
  function quadro(agora) {
    const vh = innerHeight, y = scrollY, veloc = y - antes; antes = y;
    forca += (Math.min(Math.abs(veloc) * 0.9, 34) - forca) * (Math.abs(veloc) * 0.9 > forca ? 0.25 : 0.05); if (forca < 0.15) forca = 0;
    // primeiro mede tudo, depois escreve
    const rL = linhas.map((l) => l.li.getBoundingClientRect()), rT = titulos.map((h) => h.getBoundingClientRect()), rD = riscos.map((d) => d.getBoundingClientRect().top), rE = etapas.map((e) => e.getBoundingClientRect().top);
    const rP = local.getBoundingClientRect().top, rC = passos.getBoundingClientRect(), fimDaPagina = raiz.scrollHeight - vh - y, rO = ondas.map((o) => o.svg.getBoundingClientRect()), alto = topo.offsetHeight;

    // 1. saindo do espelho, o ouro volta a encher o vidro
    const saida = Math.min(y / alto, 1), ouro = fase(saida, 0.1, 0.72); if (saida < 1 || vidro.dataset.fora !== '1') { topo.style.setProperty('--saida', saida.toFixed(4)); vidro.dataset.fora = saida < 1 ? 0 : 1; }
    if (mudou && saida < 1) { Espelho.encher(ouro); vidro.classList.toggle('enchendo', ouro > 0.04); if (ouro > 0.04) corpo.classList.add('rolou'); }
    // 2. cada cuidado tem um espelhinho que aproxima quando a linha sobe
    linhas.forEach((l, i) => { if (rL[i].bottom < -50 || rL[i].top > vh + 50) return; const k = fase(rL[i].top, vh * 0.92, vh * 0.5); l.li.style.setProperty('--p', k.toFixed(3)); l.vidro.style.transform = lente(meio([0.5, 0.46, 1.25], l.alvo, k)); });
    if (grande.offsetParent && rL[0].top < vh && rL.at(-1).bottom > 0) {
      const centros = rL.map((r) => r.top + r.height / 2), m = vh * 0.5; let alvo;
      if (apontada >= 0) alvo = linhas[apontada].alvo;
      else { let i = centros.findIndex((c) => c > m); if (i === -1) alvo = linhas.at(-1).alvo; else if (i === 0) alvo = meio([0.5, 0.46, 1.25], linhas[0].alvo, fase(centros[0], vh * 0.85, m)); else alvo = meio(linhas[i - 1].alvo, linhas[i].alvo, fase(m, centros[i - 1], centros[i])); }
      vista = vista ? meio(vista, alvo, 0.14, true) : alvo; grande.style.transform = lente(vista);
      if (Math.hypot(vista[0] - alvo[0], vista[1] - alvo[1], (vista[2] - alvo[2]) / 4) > 0.002) mudou = true; else mudou = false;
    } else mudou = false;
    // 3. um brilho de ouro atravessa cada título
    titulos.forEach((h, i) => { if (rT[i].bottom > -20 && rT[i].top < vh + 20) h.style.setProperty('--b', fase(rT[i].top, vh * 0.95, vh * 0.42).toFixed(3)); });
    // 4. a orquídea se endireita e a gota desce pelo fio
    if (rC.top < vh * 1.3 && rC.bottom > -300) flor.style.setProperty('--flor', fase(rC.top, vh, vh * 0.2).toFixed(3));
    etapas.forEach((e, i) => e.classList.toggle('feito', rE[i] + 16 < vh * 0.72));
    riscos.forEach((d, i) => { if (rD[i] < vh + 20) d.style.setProperty('--p', fase(rD[i], vh, vh * 0.72).toFixed(3)); });
    // 5. no fim, as portas abrem para o endereço; em tela alta, termina de abrir no fim da página
    const ate = Math.max(vh * 0.3, rP - fimDaPagina + 30); local.style.setProperty('--abre', (local.contains(document.activeElement) ? 1 : fase(rP, Math.max(vh * 0.8, ate + 120), ate)).toFixed(3));
    ondas.forEach((o, i) => { if (rO[i].bottom > -10 && rO[i].top < vh + 10) ondular(o, agora / 1000, rO[i].width); });
    if (veloc || forca || mudou) requestAnimationFrame(quadro); else rodando = false;
  }
  const acordar = () => { mudou = true; if (!rodando) { rodando = true; requestAnimationFrame(quadro); } };
  addEventListener('scroll', acordar, { passive: true }); addEventListener('resize', acordar); local.addEventListener('focusin', acordar); $('#lista-duvidas').addEventListener('toggle', acordar, true);
  if (matchMedia('(hover: hover)').matches) linhas.forEach((l, i) => { l.li.addEventListener('pointerenter', () => { apontada = i; acordar(); }); l.li.addEventListener('pointerleave', () => { apontada = -1; acordar(); }); });
  document.fonts?.ready.then(acordar); acordar();
})();
